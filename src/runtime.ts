import { redactText, redactValue } from "./redact.js";
import { isMutation, ToolError, type CatalogTool, type JsonObject, type ToolEffect } from "./types.js";
import { executeDirect } from "./executor/direct.js";
import { executeReport } from "./executor/reports.js";
import { executeUpload } from "./executor/uploads.js";
import type { ToolContext } from "./context.js";
import { workflowHandlers } from "./workflows/handlers.js";

export type { ToolContext } from "./context.js";
export { isJsonObject, requireClient } from "./context.js";

export type ToolOutput = {
  content: [{ type: "text"; text: string }];
  isError?: boolean;
};

export async function runTool(tool: CatalogTool, args: Record<string, unknown>, ctx: ToolContext): Promise<ToolOutput> {
  try {
    assertConfirmed(tool, args);
    const value = await dispatch(tool, args, ctx);
    const includeSensitive = args.include_sensitive_details === true;
    return textResult(redactValue(value, includeSensitive));
  } catch (error) {
    return failureResult(error, tool.effect);
  }
}

async function dispatch(tool: CatalogTool, args: Record<string, unknown>, ctx: ToolContext): Promise<unknown> {
  if (tool.kind === "direct") {
    return executeDirect(tool, args, ctx);
  }
  if (tool.kind === "report") {
    return executeReport(tool, args, ctx);
  }
  if (tool.kind === "upload" || tool.kind === "upload_batch") {
    return executeUpload(tool, args, ctx);
  }
  const handler = workflowHandlers[tool.name];
  if (!handler) {
    throw new ToolError({
      ok: false,
      message: `${tool.name} is not implemented.`,
      retrySafe: false,
    });
  }
  return handler(args, ctx);
}

export function assertConfirmed(tool: CatalogTool, args: Record<string, unknown>): void {
  if (tool.effect === "destructive" && args.confirm !== true) {
    throw new ToolError({
      ok: false,
      message: `${tool.name} is destructive. Pass confirm=true to execute it. No request was sent.`,
      write_outcome: "rejected",
      operationCommitState: "rejected",
      retrySafe: true,
    });
  }
  for (const field of tool.fields) {
    const role = field.bindings.find((binding) => binding.source === "local")?.localRole ?? "";
    if (/deprecated/i.test(role) && args[field.name] != null) {
      throw new ToolError({
        ok: false,
        message: `${field.name} is deprecated and was rejected before any request.`,
        write_outcome: "rejected",
        operationCommitState: "rejected",
        retrySafe: true,
      });
    }
    if (!field.name.startsWith("confirm_")) {
      continue;
    }
    const targetName = field.name.slice("confirm_".length);
    const targetField = tool.fields.find((item) => item.name === targetName);
    if (!targetField) {
      continue;
    }
    if (typeof args[field.name] !== "string" || args[field.name] !== args[targetName]) {
      throw new ToolError({
        ok: false,
        message: `${field.name} must exactly equal ${targetName} before this request is sent. No request was sent.`,
        write_outcome: "rejected",
        operationCommitState: "rejected",
        retrySafe: true,
      });
    }
  }
}

export function textResult(value: unknown, isError = false): ToolOutput {
  let text = redactText(JSON.stringify(value, null, 2) ?? "null");
  if (text.length > 180_000) {
    text = `${text.slice(0, 180_000)}\n…response truncated`;
  }
  return { content: [{ type: "text", text }], isError: isError || undefined };
}

export function failureResult(error: unknown, effect: ToolEffect): ToolOutput {
  if (error instanceof ToolError) {
    return textResult(error.payload, true);
  }
  const message = redactText(error instanceof Error ? error.message : String(error));
  const payload: JsonObject = { ok: false, message, retrySafe: false };
  if (isMutation(effect)) {
    payload.write_outcome = "unknown";
    payload.operationCommitState = "unknown";
    payload.message = `${message} The mutation outcome is unknown. Inspect the exact target before retrying.`;
  }
  return textResult(payload, true);
}
