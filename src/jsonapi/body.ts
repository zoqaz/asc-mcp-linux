import type { CatalogTool } from "../types.js";
import { ToolError } from "../types.js";

type Assignment = { pointer: string; value: unknown };

export function buildJsonBody(tool: CatalogTool, args: Record<string, unknown>): unknown | undefined {
  if (tool.linkage) {
    return buildLinkage(tool, args);
  }
  const operation = tool.operation;
  if (!operation) {
    return undefined;
  }
  const assignments: Assignment[] = [];
  for (const fixed of operation.fixed) {
    assignments.push({ pointer: fixed.pointer, value: fixed.value });
  }
  for (const derived of operation.derived) {
    if (derived.from.length !== 1) {
      throw rejected(`Cannot build ${tool.name}: derived value ${derived.pointer} needs a single argument.`);
    }
    const source = derived.from[0];
    if (args[source] !== undefined) {
      assignments.push({ pointer: derived.pointer, value: args[source] });
    }
  }
  for (const field of tool.fields) {
    if (args[field.name] === undefined) {
      continue;
    }
    for (const binding of field.bindings) {
      if (binding.source === "body") {
        assignments.push({ pointer: binding.pointer, value: args[field.name] });
      }
    }
  }
  if (assignments.length === 0) {
    return undefined;
  }
  return applyAssignments(assignments);
}

export function buildQuery(tool: CatalogTool, args: Record<string, unknown>): URLSearchParams {
  const params = new URLSearchParams();
  const overridden = new Set<string>();
  for (const field of tool.fields) {
    const value = args[field.name];
    if (value === undefined || value === null || value === "") {
      continue;
    }
    for (const binding of field.bindings) {
      if (binding.source === "query") {
        overridden.add(binding.appleName);
        params.append(binding.appleName, renderQueryValue(value));
      }
    }
  }
  for (const fixed of tool.operation?.fixedQuery ?? []) {
    if (overridden.has(fixed.appleName) || fixed.value === undefined || fixed.value === null) {
      continue;
    }
    params.append(fixed.appleName, renderQueryValue(fixed.value));
  }
  return params;
}

export function buildPath(tool: CatalogTool, args: Record<string, unknown>): string {
  let path = tool.operation?.path ?? "";
  for (const field of tool.fields) {
    for (const binding of field.bindings) {
      if (binding.source !== "path") {
        continue;
      }
      const value = args[field.name];
      if (typeof value !== "string" || value.trim() === "") {
        throw rejected(`Missing path parameter ${field.name}.`);
      }
      assertSafeId(value, field.name);
      path = path.replace(`{${binding.appleName}}`, encodeURIComponent(value));
    }
  }
  if (path.includes("{")) {
    throw rejected(`Unresolved path template ${path}.`);
  }
  return path;
}

export function pathPattern(template: string): RegExp {
  const pieces = template.split(/\{[^}]+\}/).map((piece) => piece.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${pieces.join("[^/]+")}$`);
}

export function assertSafeId(value: string, field: string): void {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value)) {
    throw rejected(`${field} contains unsupported characters.`);
  }
}

export function asIdList(value: unknown, field: string): string[] {
  const values = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : null;
  if (!values || values.some((item) => typeof item !== "string")) {
    throw rejected(`${field} must be a list of ids.`);
  }
  const ids = values.map((item) => item.trim()).filter((item) => item.length > 0);
  if (ids.length === 0) {
    throw rejected(`${field} must contain at least one id.`);
  }
  for (const id of ids) {
    assertSafeId(id, field);
  }
  return ids;
}

function buildLinkage(tool: CatalogTool, args: Record<string, unknown>): unknown {
  const linkage = tool.linkage;
  if (!linkage) {
    return undefined;
  }
  if (tool.allowClear && args.clear === true) {
    return { data: null };
  }
  if (linkage.mode === "many") {
    const field = tool.fields.find((item) => item.bindings.some((binding) => binding.source === "body" && binding.pointer === "/data"));
    if (!field) {
      throw rejected(`${tool.name} is missing its relationship id list.`);
    }
    const ids = asIdList(args[field.name], field.name);
    return { data: ids.map((id) => ({ type: linkage.type, id })) };
  }
  const field = tool.fields.find((item) => item.bindings.some((binding) => binding.source === "body" && binding.pointer === "/data/id"));
  const relationshipId = field ? args[field.name] : undefined;
  if (!field || typeof relationshipId !== "string") {
    throw rejected(`${tool.name} is missing its relationship id.`);
  }
  assertSafeId(relationshipId, field.name);
  return { data: { type: linkage.type, id: relationshipId } };
}

function applyAssignments(assignments: Assignment[]): unknown {
  const root: Record<string, unknown> = {};
  const scalars: Assignment[] = [];
  for (const assignment of assignments) {
    if (assignment.pointer.includes("*") && !Array.isArray(assignment.value)) {
      scalars.push(assignment);
      continue;
    }
    assign(root, assignment.pointer, assignment.value);
  }
  for (const assignment of scalars) {
    broadcast(root, assignment.pointer, assignment.value);
  }
  return root;
}

function assign(root: Record<string, unknown>, pointer: string, value: unknown): void {
  const parts = pointer.split("/").filter((part) => part.length > 0);
  if (parts.filter((part) => part === "*").length > 1) {
    throw rejected(`Unsupported repeated wildcard in ${pointer}.`);
  }
  const star = parts.indexOf("*");
  if (star === -1) {
    setPath(root, parts, value);
    return;
  }
  if (!Array.isArray(value)) {
    throw rejected(`Expected an array for ${pointer}.`);
  }
  value.forEach((item, index) => {
    setPath(root, parts.map((part, partIndex) => (partIndex === star ? String(index) : part)), item);
  });
}

function broadcast(root: Record<string, unknown>, pointer: string, value: unknown): void {
  const parts = pointer.split("/").filter((part) => part.length > 0);
  const star = parts.indexOf("*");
  const parent = getPath(root, parts.slice(0, star));
  const length = Array.isArray(parent) && parent.length > 0 ? parent.length : 1;
  for (let index = 0; index < length; index += 1) {
    setPath(root, parts.map((part, partIndex) => (partIndex === star ? String(index) : part)), value);
  }
}

function setPath(root: Record<string, unknown>, parts: string[], value: unknown): void {
  let current: unknown = root;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    const last = index === parts.length - 1;
    const key = numeric(part);
    if (last) {
      write(current, key ?? part, value);
      return;
    }
    const nextIsIndex = numeric(parts[index + 1]) !== null;
    const existing = read(current, key ?? part);
    if (existing === undefined) {
      const created = nextIsIndex ? [] : {};
      write(current, key ?? part, created);
      current = created;
    } else {
      current = existing;
    }
  }
}

function getPath(root: unknown, parts: string[]): unknown {
  let current = root;
  for (const part of parts) {
    if (!current || typeof current !== "object") {
      return undefined;
    }
    const key = numeric(part);
    current = Array.isArray(current) ? current[key ?? -1] : (current as Record<string, unknown>)[part];
  }
  return current;
}

function write(target: unknown, key: number | string, value: unknown): void {
  if (typeof key === "number") {
    if (!Array.isArray(target)) {
      throw rejected("Cannot write an array index onto an object.");
    }
    target[key] = value;
    return;
  }
  if (!target || typeof target !== "object" || Array.isArray(target)) {
    throw rejected("Cannot write a property onto a list.");
  }
  (target as Record<string, unknown>)[key] = value;
}

function read(target: unknown, key: number | string): unknown {
  if (typeof key === "number") {
    return Array.isArray(target) ? target[key] : undefined;
  }
  if (!target || typeof target !== "object" || Array.isArray(target)) {
    return undefined;
  }
  return (target as Record<string, unknown>)[key];
}

function numeric(value: string): number | null {
  return /^[0-9]+$/.test(value) ? Number(value) : null;
}

function renderQueryValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(",");
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  return String(value);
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
