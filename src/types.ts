export type FieldBinding =
  | { source: "query"; appleName: string }
  | { source: "path"; appleName: string }
  | { source: "body"; pointer: string }
  | { source: "local"; localRole?: string };

export type CatalogField = {
  name: string;
  bindings: FieldBinding[];
  required?: boolean;
};

export type CatalogOperation = {
  method: string;
  path: string;
  operationId?: string;
  fixed: { pointer: string; value: unknown }[];
  fixedQuery: { appleName: string; value: unknown }[];
  derived: { pointer: string; from: string[] }[];
};

export type UploadSpec = {
  reservePath: string;
  reserveType: string;
  parentArg: string;
  parentRel: string;
  parentType: string;
  commitPath: string;
  commitType: string;
  deletePath: string;
  fileArg: string;
  extraAttributes: { name: string; pointer: string }[];
};

export type ToolKind = "direct" | "report" | "upload" | "upload_batch" | "workflow";
export type ToolEffect = "read" | "write" | "destructive" | "local";
export type WriteOutcome = "rejected" | "unknown" | "committed_unverified" | "committed";

export type CatalogTool = {
  name: string;
  worker: string;
  kind: ToolKind;
  effect: ToolEffect;
  description: string;
  operation?: CatalogOperation;
  fields: CatalogField[];
  linkage?: { type: string; mode: "one" | "many" };
  allowClear?: boolean;
  upload?: UploadSpec;
};

export type Catalog = {
  source: {
    derivedFrom: string;
    license: string;
    copyright: string;
    note: string;
  };
  tools: CatalogTool[];
};

export type JsonObject = Record<string, unknown>;

export class ToolError extends Error {
  readonly payload: JsonObject;

  constructor(payload: JsonObject) {
    super(typeof payload.message === "string" ? payload.message : "App Store Connect request failed");
    this.name = "ToolError";
    this.payload = payload;
  }
}

export function isMutation(effect: ToolEffect): boolean {
  return effect === "write" || effect === "destructive";
}
