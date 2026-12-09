import { createHash } from "node:crypto";
import { realpath, readFile, stat } from "node:fs/promises";
import { basename } from "node:path";
import { assertSafeId } from "../jsonapi/body.js";
import { isJsonObject, requireClient, type ToolContext } from "../context.js";
import { ToolError, type CatalogTool, type JsonObject, type UploadSpec } from "../types.js";

const MAX_BYTES = 500 * 1024 * 1024;

export async function executeUpload(tool: CatalogTool, args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const spec = tool.upload;
  if (!spec) {
    throw new ToolError({ ok: false, message: `${tool.name} is missing upload instructions.`, retrySafe: false });
  }
  if (spec.fileArg === "file_paths") {
    return uploadBatch(spec, args, ctx);
  }
  const filePath = requiredString(args[spec.fileArg], spec.fileArg);
  const uploaded = await uploadOne(spec, args, filePath, ctx);
  return {
    ok: true,
    write_outcome: "committed",
    operationCommitState: "committed",
    retrySafe: false,
    ...uploaded,
  };
}

async function uploadBatch(spec: UploadSpec, args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const paths = asPaths(args.file_paths);
  const completed: JsonObject[] = [];
  for (const filePath of paths) {
    try {
      completed.push(await uploadOne(spec, args, filePath, ctx));
    } catch (error) {
      const failure = error instanceof ToolError ? error.payload : { message: String(error) };
      if (completed.length === 0) {
        throw error;
      }
      throw new ToolError({
        ok: false,
        message: "Batch upload stopped after a file failed. Do not retry files that already committed.",
        write_outcome: "committed_unverified",
        operationCommitState: "committed_unverified",
        retrySafe: false,
        completed,
        failure,
      });
    }
  }
  return {
    ok: true,
    write_outcome: "committed",
    operationCommitState: "committed",
    retrySafe: false,
    count: completed.length,
    files: completed,
  };
}

async function uploadOne(spec: UploadSpec, args: Record<string, unknown>, filePath: string, ctx: ToolContext): Promise<JsonObject> {
  const parentId = requiredString(args[spec.parentArg], spec.parentArg);
  assertSafeId(parentId, spec.parentArg);
  const file = await readUpload(filePath);
  const client = requireClient(ctx);
  const attributes: JsonObject = {
    fileName: file.fileName,
    fileSize: file.fileSize,
  };
  for (const extra of spec.extraAttributes) {
    if (args[extra.name] !== undefined) {
      const key = extra.pointer.split("/").filter(Boolean).at(-1);
      if (key) {
        attributes[key] = args[extra.name];
      }
    }
  }
  let reservation: CallJson;
  try {
    reservation = await client.call({
      method: "POST",
      path: spec.reservePath,
      json: {
        data: {
          type: spec.reserveType,
          attributes,
          relationships: {
            [spec.parentRel]: { data: { type: spec.parentType, id: parentId } },
          },
        },
      },
      mutation: true,
    });
  } catch (error) {
    throw error;
  }
  const reserved = resourceData(reservation.json);
  if (!reserved) {
    throw unverified("Apple reserved an upload but did not return a resource id.", undefined);
  }
  const operations = uploadOperations(reservation.json);
  try {
    if (operations.length === 0) {
      throw new ToolError({
        ok: false,
        message: "Apple did not return upload operations for the reservation.",
        write_outcome: "rejected",
        retrySafe: false,
      });
    }
    for (const operation of operations) {
      await putPart(ctx, file.bytes, operation);
    }
    const committed = await client.call({
      method: "PATCH",
      path: spec.commitPath.replace("{id}", encodeURIComponent(reserved.id)),
      json: {
        data: {
          type: spec.commitType,
          id: reserved.id,
          attributes: {
            uploaded: true,
            sourceFileChecksum: file.checksum,
          },
        },
      },
      mutation: true,
    });
    const committedResource = resourceData(committed.json);
    if (!committedResource || committedResource.id !== reserved.id) {
      throw unverified("The commit response did not match the reserved asset.", reserved.id);
    }
    return {
      id: reserved.id,
      type: spec.commitType,
      fileName: file.fileName,
      fileSize: file.fileSize,
      sourceFileChecksum: file.checksum,
      assetDeliveryState: isJsonObject(committedResource.attributes) ? committedResource.attributes.assetDeliveryState ?? null : null,
    };
  } catch (error) {
    const rolledBack = await rollback(ctx, spec, reserved.id);
    if (rolledBack) {
      const message = error instanceof ToolError ? error.payload.message : String(error);
      throw new ToolError({
        ok: false,
        message: `Upload failed and the reservation was deleted. ${String(message)}`,
        write_outcome: "rejected",
        operationCommitState: "rejected",
        retrySafe: true,
        reservation_id: reserved.id,
      });
    }
    throw unverified(
      error instanceof Error ? error.message : "Upload failed and the reservation could not be deleted.",
      reserved.id,
    );
  }
}

async function putPart(ctx: ToolContext, bytes: Buffer, operation: UploadOperation): Promise<void> {
  if (!operation.url || (operation.method !== "PUT" && operation.method !== "POST")) {
    throw new ToolError({ ok: false, message: "Apple returned an upload operation without a PUT URL.", retrySafe: false });
  }
  assertUploadHost(operation.url, ctx.clientBase);
  const offset = operation.offset ?? 0;
  const length = operation.length ?? bytes.length - offset;
  const slice = bytes.subarray(offset, offset + length);
  const headers: Record<string, string> = {};
  for (const header of operation.requestHeaders ?? []) {
    if (header.name && header.value && header.name.toLowerCase() !== "authorization") {
      headers[header.name] = header.value;
    }
  }
  const client = requireClient(ctx);
  const response = await client.call({
    method: operation.method,
    path: operation.url,
    rawBody: Buffer.from(slice),
    headers,
    auth: false,
    mutation: true,
    redirect: "manual",
    timeoutMs: 120_000,
    accept: "*/*",
  });
  if (response.status < 200 || response.status >= 300) {
    throw new ToolError({
      ok: false,
      message: `Upload part failed with HTTP ${response.status}.`,
      status: response.status,
      retrySafe: false,
    });
  }
}

async function rollback(ctx: ToolContext, spec: UploadSpec, id: string): Promise<boolean> {
  try {
    const client = requireClient(ctx);
    await client.call({
      method: "DELETE",
      path: spec.deletePath.replace("{id}", encodeURIComponent(id)),
      mutation: true,
    });
    return true;
  } catch {
    return false;
  }
}

export function assertUploadHost(url: string, apiBase: string): void {
  const host = new URL(url).hostname.toLowerCase();
  const apiHost = new URL(apiBase).hostname.toLowerCase();
  const allowed = host === apiHost
    || host === "localhost"
    || host === "127.0.0.1"
    || host === "apple.com"
    || host.endsWith(".apple.com")
    || host.endsWith(".mzstatic.com")
    || host.endsWith(".icloud.com")
    || host.endsWith(".cdn-apple.com");
  if (!allowed) {
    throw new ToolError({
      ok: false,
      message: `Refusing to upload to unexpected host ${host}.`,
      write_outcome: "rejected",
      operationCommitState: "rejected",
      retrySafe: true,
    });
  }
}

async function readUpload(filePath: string): Promise<{ bytes: Buffer; fileName: string; fileSize: number; checksum: string }> {
  if (!filePath.startsWith("/")) {
    throw rejected("file_path must be an absolute path.");
  }
  const resolved = await realpath(filePath);
  const info = await stat(resolved);
  if (!info.isFile()) {
    throw rejected("file_path must be a regular file.");
  }
  if (info.size <= 0 || info.size > MAX_BYTES) {
    throw rejected(`file_path must be between 1 byte and ${MAX_BYTES} bytes.`);
  }
  const bytes = await readFile(resolved);
  return {
    bytes,
    fileName: basename(resolved),
    fileSize: bytes.length,
    checksum: createHash("md5").update(bytes).digest("hex"),
  };
}

function uploadOperations(json: unknown): UploadOperation[] {
  const data = resourceData(json);
  const attributes = data && isJsonObject(data.attributes) ? data.attributes : undefined;
  const operations = attributes && Array.isArray(attributes.uploadOperations) ? attributes.uploadOperations : [];
  return operations
    .filter(isJsonObject)
    .map((operation) => ({
      method: typeof operation.method === "string" ? operation.method.toUpperCase() : undefined,
      url: typeof operation.url === "string" ? operation.url : undefined,
      offset: typeof operation.offset === "number" ? operation.offset : undefined,
      length: typeof operation.length === "number" ? operation.length : undefined,
      requestHeaders: Array.isArray(operation.requestHeaders)
        ? operation.requestHeaders.filter(isJsonObject).map((header) => ({
          name: typeof header.name === "string" ? header.name : "",
          value: typeof header.value === "string" ? header.value : "",
        }))
        : [],
    }))
    .sort((left, right) => (left.offset ?? 0) - (right.offset ?? 0));
}

type UploadOperation = {
  method?: string;
  url?: string;
  offset?: number;
  length?: number;
  requestHeaders?: { name: string; value: string }[];
};

type CallJson = { json: unknown };

function resourceData(json: unknown): (JsonObject & { id: string }) | undefined {
  if (!isJsonObject(json) || !isJsonObject(json.data) || typeof json.data.id !== "string") {
    return undefined;
  }
  return json.data as JsonObject & { id: string };
}

function asPaths(value: unknown): string[] {
  const paths = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : null;
  if (!paths || paths.some((item) => typeof item !== "string") || paths.length === 0) {
    throw rejected("file_paths must be a list of absolute paths.");
  }
  return paths.map((item) => item.trim()).filter((item) => item.length > 0);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw rejected(`${field} is required.`);
  }
  return value.trim();
}

function rejected(message: string): ToolError {
  return new ToolError({ ok: false, message, write_outcome: "rejected", operationCommitState: "rejected", retrySafe: true });
}

function unverified(message: string, id: string | undefined): ToolError {
  return new ToolError({
    ok: false,
    message: `${message} The asset outcome is committed_unverified. Inspect id ${id ?? "(unknown)"} before retrying.`,
    write_outcome: "committed_unverified",
    operationCommitState: "committed_unverified",
    retrySafe: false,
    id: id ?? null,
  });
}
