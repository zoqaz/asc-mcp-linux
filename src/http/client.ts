import { gunzipSync } from "node:zlib";
import { JwtSigner } from "../auth/jwt.js";
import type { AppConfig } from "../config.js";
import { redactText } from "../redact.js";
import { ToolError, type JsonObject, type WriteOutcome } from "../types.js";

export type HttpRequest = {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: Buffer;
  timeoutMs?: number;
  redirect?: "follow" | "manual" | "error";
};

export type HttpResponse = {
  status: number;
  headers: Record<string, string>;
  body: Buffer;
};

export interface HttpTransport {
  request(request: HttpRequest): Promise<HttpResponse>;
}

export class FetchTransport implements HttpTransport {
  async request(request: HttpRequest): Promise<HttpResponse> {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body ? new Uint8Array(request.body) : undefined,
      redirect: request.redirect ?? "follow",
      signal: AbortSignal.timeout(request.timeoutMs ?? 60_000),
    });
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    return {
      status: response.status,
      headers,
      body: Buffer.from(await response.arrayBuffer()),
    };
  }
}

export type CallOptions = {
  method: string;
  path: string;
  query?: URLSearchParams;
  json?: unknown;
  rawBody?: Buffer;
  headers?: Record<string, string>;
  accept?: string;
  mutation: boolean;
  auth?: boolean;
  timeoutMs?: number;
  redirect?: "follow" | "manual" | "error";
  retryStatuses?: number[];
};

export type CallResult = {
  status: number;
  headers: Record<string, string>;
  body: Buffer;
  json: unknown;
};

const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

export class AscClient {
  readonly signer: JwtSigner;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly maxRetries: number;

  constructor(
    private readonly config: AppConfig,
    private readonly transport: HttpTransport,
    options?: { sleep?: (ms: number) => Promise<void>; maxRetries?: number; now?: () => number },
  ) {
    this.signer = new JwtSigner({
      keyId: config.keyId,
      issuerId: config.issuerId,
      privateKey: config.privateKey,
      now: options?.now,
    });
    this.sleep = options?.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.maxRetries = options?.maxRetries ?? 4;
  }

  async call(options: CallOptions): Promise<CallResult> {
    const url = this.resolveUrl(options.path, options.query);
    let lastError: ToolError | undefined;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      let response: HttpResponse;
      try {
        response = await this.transport.request({
          method: options.method,
          url,
          headers: this.headers(options),
          body: this.encodeBody(options),
          timeoutMs: options.timeoutMs,
          redirect: options.redirect,
        });
      } catch (error) {
        lastError = this.networkError(error, options.mutation);
        if (options.mutation || attempt === this.maxRetries) {
          throw lastError;
        }
        await this.sleep(backoff(attempt));
        continue;
      }
      if (response.status >= 300 && response.status < 400) {
        throw this.httpError(response, options.mutation);
      }
      const retryable = this.shouldRetry(response.status, options);
      if (retryable && attempt < this.maxRetries) {
        await this.sleep(backoff(attempt, response.headers["retry-after"]));
        continue;
      }
      const decoded = decodeBody(response);
      if (response.status >= 400) {
        throw this.httpError({ ...response, body: decoded.body }, options.mutation, decoded.json);
      }
      return { status: response.status, headers: decoded.headers, body: decoded.body, json: decoded.json };
    }
    throw lastError ?? new ToolError({ ok: false, message: "Request failed.", retrySafe: false });
  }

  private resolveUrl(path: string, query?: URLSearchParams): string {
    const url = path.startsWith("http://") || path.startsWith("https://")
      ? new URL(path)
      : new URL(path, `${this.config.apiBase}/`);
    if (query) {
      for (const [key, value] of query.entries()) {
        url.searchParams.append(key, value);
      }
    }
    return url.toString();
  }

  private headers(options: CallOptions): Record<string, string> {
    const headers: Record<string, string> = {
      accept: options.accept ?? "application/json",
      "user-agent": "asc-mcp-linux/1.0.0",
      ...options.headers,
    };
    if (options.auth !== false) {
      headers.authorization = `Bearer ${this.signer.getToken()}`;
    }
    if (options.json !== undefined) {
      headers["content-type"] = "application/json";
    }
    return headers;
  }

  private encodeBody(options: CallOptions): Buffer | undefined {
    if (options.rawBody) {
      return options.rawBody;
    }
    if (options.json === undefined) {
      return undefined;
    }
    return Buffer.from(JSON.stringify(options.json));
  }

  private shouldRetry(status: number, options: CallOptions): boolean {
    if (status === 429) {
      return true;
    }
    const extra = options.retryStatuses ?? [];
    if (extra.includes(status)) {
      return true;
    }
    if (options.mutation) {
      return false;
    }
    return options.method === "GET" && RETRYABLE.has(status);
  }

  private networkError(error: unknown, mutation: boolean): ToolError {
    const reason = redactText(error instanceof Error ? error.message : String(error));
    const payload: JsonObject = {
      ok: false,
      status: undefined,
      message: mutation
        ? `The request failed before Apple confirmed the result (${reason}). The mutation outcome is unknown. Inspect the exact target before retrying.`
        : `Network error talking to App Store Connect: ${reason}`,
      retrySafe: false,
    };
    if (mutation) {
      payload.write_outcome = "unknown" satisfies WriteOutcome;
      payload.operationCommitState = "unknown";
    }
    return new ToolError(payload);
  }

  private httpError(response: HttpResponse, mutation: boolean, parsed?: unknown): ToolError {
    const decoded = parsed === undefined ? decodeBody(response) : { json: parsed, body: response.body, headers: response.headers };
    const formatted = formatAppleErrors(response.status, decoded.json);
    const outcome = outcomeFor(response.status, mutation);
    const unknown = outcome.write_outcome === "unknown";
    const payload: JsonObject = {
      ok: false,
      status: response.status,
      message: unknown
        ? `${formatted.message} The mutation outcome is unknown. Inspect the exact target before retrying.`
        : formatted.message,
      errors: formatted.errors,
      retrySafe: outcome.retrySafe,
    };
    if (mutation && outcome.write_outcome) {
      payload.write_outcome = outcome.write_outcome;
      payload.operationCommitState = outcome.write_outcome;
    }
    return new ToolError(payload);
  }
}

export function createClient(
  config: AppConfig,
  transport: HttpTransport = new FetchTransport(),
  options?: { sleep?: (ms: number) => Promise<void>; maxRetries?: number; now?: () => number },
): AscClient {
  return new AscClient(config, transport, options);
}

export function formatAppleErrors(status: number, body: unknown): { message: string; errors: unknown[] } {
  const errors = isJsonObject(body) && Array.isArray(body.errors) ? body.errors : [];
  if (errors.length === 0) {
    const fallback = typeof body === "string" && body.trim() ? `: ${body.trim().slice(0, 300)}` : "";
    return { message: `Apple API ${status}${fallback}`, errors: [] };
  }
  const parts = errors.map((error) => {
    if (!isJsonObject(error)) {
      return String(error);
    }
    const code = typeof error.code === "string" ? ` ${error.code}` : "";
    const title = typeof error.title === "string" ? error.title : "Error";
    const detail = typeof error.detail === "string" ? ` — ${error.detail}` : "";
    const source = isJsonObject(error.source) ? error.source : undefined;
    const pointer = typeof source?.pointer === "string" ? ` (pointer ${source.pointer})` : "";
    const parameter = typeof source?.parameter === "string" ? ` (parameter ${source.parameter})` : "";
    return `${title}${code}${detail}${pointer}${parameter}`;
  });
  return { message: `Apple API ${status}: ${parts.join("; ")}`, errors };
}

function outcomeFor(status: number, mutation: boolean): { write_outcome?: WriteOutcome; retrySafe: boolean } {
  if (!mutation) {
    return { retrySafe: status === 429 || status >= 500 };
  }
  if (status === 408 || status >= 500) {
    return { write_outcome: "unknown", retrySafe: false };
  }
  if (status === 429) {
    return { write_outcome: "rejected", retrySafe: true };
  }
  return { write_outcome: "rejected", retrySafe: false };
}

function decodeBody(response: HttpResponse): { body: Buffer; json: unknown; headers: Record<string, string> } {
  let body = response.body;
  const encoding = response.headers["content-encoding"] ?? "";
  const type = response.headers["content-type"] ?? "";
  const gzipMagic = body.length >= 2 && body[0] === 0x1f && body[1] === 0x8b;
  if (gzipMagic || /gzip/i.test(encoding) || /gzip/i.test(type)) {
    try {
      body = Buffer.from(gunzipSync(body));
    } catch {
      // Leave the original bytes when the payload is not gzip.
    }
  }
  let json: unknown;
  const text = body.toString("utf8");
  const looksJson = /json/i.test(type) || text.startsWith("{") || text.startsWith("[");
  if (looksJson && text.trim()) {
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      json = undefined;
    }
  }
  return { body, json, headers: response.headers };
}

function backoff(attempt: number, retryAfter?: string): number {
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return Math.min(Math.max(seconds, 0) * 1000, 60_000);
    }
    const date = Date.parse(retryAfter);
    if (!Number.isNaN(date)) {
      return Math.min(Math.max(date - Date.now(), 0), 60_000);
    }
  }
  return Math.min(400 * 2 ** attempt, 8_000);
}

function isJsonObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
