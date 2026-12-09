import { buildJsonBody, buildPath, buildQuery, pathPattern } from "../jsonapi/body.js";
import { isJsonObject, requireClient, type ToolContext } from "../context.js";
import { ToolError, type CatalogTool, type JsonObject, type WriteOutcome } from "../types.js";

export async function executeDirect(tool: CatalogTool, args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const operation = tool.operation;
  if (!operation) {
    throw new ToolError({ ok: false, message: `${tool.name} has no Apple operation.`, retrySafe: false });
  }
  const client = requireClient(ctx);
  const mutation = operation.method !== "get" && operation.method !== "head";
  const firstUrl = continuationUrl(tool, args, ctx);
  const query = firstUrl ? undefined : buildQuery(tool, args);
  const path = firstUrl ?? buildPath(tool, args);
  const json = mutation ? buildJsonBody(tool, args) : undefined;
  const pages: unknown[] = [];
  let status = 0;
  let next: string | undefined;
  const limit = Math.min(Math.max(numberArg(args.follow_pages, 1), 1), 10);
  let url: string | undefined = path;
  for (let page = 0; page < limit && url; page += 1) {
    const result = await client.call({
      method: page === 0 && !firstUrl ? operation.method : "get",
      path: url,
      query: page === 0 ? query : undefined,
      json: page === 0 ? json : undefined,
      mutation: page === 0 && mutation,
    });
    status = result.status;
    if (page === 0 && mutation) {
      verifyMutation(tool, args, result.status, result.json);
    }
    pages.push(result.json ?? (result.status === 204 ? { status: 204 } : {}));
    next = readNext(result.json);
    url = next && page + 1 < limit ? assertNext(tool, next, ctx) : undefined;
  }
  const body = mergePages(pages);
  const meta: JsonObject = {
    ok: true,
    status,
    operation: operation.operationId ?? null,
    method: operation.method.toUpperCase(),
    path: operation.path,
    pages: pages.length,
    next_url: next ?? null,
  };
  if (mutation) {
    meta.write_outcome = "committed" satisfies WriteOutcome;
    meta.operationCommitState = "committed";
    meta.retrySafe = false;
  }
  return { ...body, _meta: meta };
}

function continuationUrl(tool: CatalogTool, args: Record<string, unknown>, ctx: ToolContext): string | undefined {
  const next = args.next_url;
  if (next === undefined || next === null || next === "") {
    return undefined;
  }
  if (typeof next !== "string") {
    throw rejected("next_url must be a string.");
  }
  return assertNext(tool, next, ctx);
}

function assertNext(tool: CatalogTool, next: string, ctx: ToolContext): string {
  let parsed: URL;
  try {
    parsed = new URL(next);
  } catch {
    throw rejected("next_url is not a URL.");
  }
  const base = new URL(ctx.clientBase);
  if (parsed.protocol !== "https:" && parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
    throw rejected("next_url must use https.");
  }
  if (parsed.hostname !== base.hostname) {
    throw rejected("next_url must stay on the App Store Connect API host.");
  }
  const pattern = pathPattern(tool.operation?.path ?? "/");
  if (!pattern.test(parsed.pathname)) {
    throw rejected(`next_url path does not match ${tool.operation?.path}.`);
  }
  return parsed.toString();
}

function verifyMutation(tool: CatalogTool, args: Record<string, unknown>, status: number, json: unknown): void {
  if (status === 204 || status === 202) {
    return;
  }
  const path = tool.operation?.path ?? "";
  if (path.includes("/relationships/")) {
    return;
  }
  const expectedType = tool.operation?.fixed.find((item) => item.pointer === "/data/type")?.value;
  const expectedId = pathId(tool, args);
  if (!isJsonObject(json)) {
    throw unverified(tool, "Apple returned a success status without a JSON:API document.");
  }
  const data = json.data;
  if (!isJsonObject(data)) {
    throw unverified(tool, "Apple's success document did not contain a resource.");
  }
  if (typeof data.id !== "string" || data.id.length === 0) {
    throw unverified(tool, "Apple's success document did not contain a resource id.");
  }
  if (typeof expectedType === "string" && data.type !== expectedType) {
    throw unverified(tool, `Apple returned resource type ${String(data.type)} instead of ${expectedType}.`);
  }
  if (tool.operation?.method === "patch" && expectedId && data.id !== expectedId) {
    throw unverified(tool, "Apple returned a different resource id than the one that was updated.");
  }
}

function pathId(tool: CatalogTool, args: Record<string, unknown>): string | undefined {
  for (const field of tool.fields) {
    for (const binding of field.bindings) {
      const value = args[field.name];
      if (binding.source === "path" && binding.appleName === "id" && typeof value === "string") {
        return value;
      }
    }
  }
  return undefined;
}

function mergePages(pages: unknown[]): JsonObject {
  if (pages.length === 1 && isJsonObject(pages[0])) {
    return { ...pages[0] };
  }
  const data: unknown[] = [];
  const included: unknown[] = [];
  let links: unknown;
  for (const page of pages) {
    if (!isJsonObject(page)) {
      continue;
    }
    if (Array.isArray(page.data)) {
      data.push(...page.data);
    }
    if (Array.isArray(page.included)) {
      included.push(...page.included);
    }
    links = page.links;
  }
  const merged: JsonObject = { data };
  if (included.length > 0) {
    merged.included = included;
  }
  if (links) {
    merged.links = links;
  }
  return merged;
}

function readNext(json: unknown): string | undefined {
  if (!isJsonObject(json) || !isJsonObject(json.links)) {
    return undefined;
  }
  return typeof json.links.next === "string" ? json.links.next : undefined;
}

function numberArg(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

function rejected(message: string): ToolError {
  return new ToolError({
    ok: false,
    message,
    write_outcome: "rejected",
    operationCommitState: "rejected",
    retrySafe: true,
  });
}

function unverified(tool: CatalogTool, detail: string): ToolError {
  return new ToolError({
    ok: false,
    message: `${tool.name} was accepted by Apple, but the result is committed_unverified. ${detail} Inspect the target before retrying.`,
    write_outcome: "committed_unverified",
    operationCommitState: "committed_unverified",
    retrySafe: false,
  });
}

