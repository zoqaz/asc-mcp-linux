import { z, type ZodType } from "zod";
import type { CatalogField, CatalogTool } from "../types.js";

const ID_LISTS = new Set([
  "states",
  "platforms",
  "ratings",
  "territories",
  "names",
  "categories",
  "granularities",
  "processing_dates",
  "display_types",
  "preview_types",
  "access_types",
  "screenshot_ids",
  "preview_ids",
  "file_paths",
  "keyword_ids",
  "territory_ids",
  "version_ids",
  "version_strings",
]);

export function inputShape(tool: CatalogTool): Record<string, ZodType> {
  const shape: Record<string, ZodType> = {};
  for (const field of tool.fields) {
    shape[field.name] = fieldSchema(field, tool);
  }
  if (tool.effect === "destructive" && !shape.confirm) {
    shape.confirm = z.literal(true).describe("Must be true. The operation is irreversible and is not sent until this is set.");
  }
  if (tool.kind === "direct" && tool.operation?.method === "get" && !shape.follow_pages) {
    shape.follow_pages = z.number().int().min(1).max(10).optional().describe("Follow links.next this many pages, including the first. Maximum 10.");
  }
  return shape;
}

function fieldSchema(field: CatalogField, tool: CatalogTool): ZodType {
  let schema = baseSchema(field.name);
  const body = field.bindings.some((binding) => binding.source === "body");
  if (body) {
    schema = schema.nullable();
  }
  const role = field.bindings.find((binding) => binding.source === "local")?.localRole;
  if (role) {
    schema = schema.describe(role.slice(0, 280));
  }
  if (!isRequired(field, tool)) {
    schema = schema.optional();
  }
  return schema;
}

function isRequired(field: CatalogField, tool: CatalogTool): boolean {
  if (field.required) {
    return true;
  }
  if (field.bindings.some((binding) => binding.source === "path")) {
    return true;
  }
  if (field.name.startsWith("confirm_")) {
    return true;
  }
  if (tool.upload && (field.name === tool.upload.parentArg || field.name === tool.upload.fileArg)) {
    return true;
  }
  return false;
}

function baseSchema(name: string): ZodType {
  if (name === "limit" || name.endsWith("_limit") || name === "max_pages" || name === "max_log_chars" || name === "follow_pages") {
    return z.union([z.number(), z.string()]);
  }
  if (
    name === "summary_only" ||
    name === "clear" ||
    name.startsWith("has_") ||
    name.startsWith("is_") ||
    name.startsWith("supports_") ||
    name.startsWith("include_") ||
    name.endsWith("_enabled") ||
    name === "downloadable" ||
    name === "uses_idfa" ||
    name === "demo_account_required" ||
    name === "submitted" ||
    name === "resolved" ||
    name === "removed"
  ) {
    return z.boolean();
  }
  if (name.endsWith("_ids") || name.endsWith("_types") || ID_LISTS.has(name)) {
    return z.union([z.string(), z.array(z.string())]);
  }
  return z.string();
}

export function annotations(tool: CatalogTool): {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
} {
  const readOnly = tool.effect === "read" || tool.effect === "local";
  return {
    readOnlyHint: readOnly,
    destructiveHint: tool.effect === "destructive",
    idempotentHint: tool.operation?.method === "get" || tool.operation?.method === "put",
    openWorldHint: tool.effect !== "local",
  };
}
