import type { AscClient } from "./http/client.js";
import { ToolError, type JsonObject } from "./types.js";

export type ToolContext = {
  client: AscClient | null;
  clientBase: string;
  vendorNumber?: string;
  startupError?: ToolError;
  describeAuth: () => JsonObject;
  liveCheck: () => Promise<JsonObject>;
};

export function requireClient(ctx: ToolContext): AscClient {
  if (ctx.startupError) {
    throw ctx.startupError;
  }
  if (!ctx.client) {
    throw new ToolError({
      ok: false,
      message: "App Store Connect is not configured.",
      code: "configuration",
      retrySafe: false,
    });
  }
  return ctx.client;
}

export function isJsonObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
