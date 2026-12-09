import { buildQuery } from "../jsonapi/body.js";
import { isJsonObject, requireClient, type ToolContext } from "../context.js";
import { ToolError, type CatalogTool, type JsonObject } from "../types.js";

export async function executeReport(
  tool: CatalogTool,
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<JsonObject> {
  const vendor = stringArg(args.vendor_number) ?? ctx.vendorNumber;
  if (!vendor) {
    throw rejected("vendor_number is required, or set ASC_VENDOR_NUMBER.");
  }
  const requestArgs = { ...args, vendor_number: vendor };
  requireReportArgs(tool, requestArgs);
  const client = requireClient(ctx);
  const result = await client.call({
    method: "GET",
    path: tool.operation?.path ?? "/v1/salesReports",
    query: buildQuery(tool, requestArgs),
    accept: "application/a-gzip, application/json",
    mutation: false,
  });
  if (isJsonObject(result.json) && Array.isArray(result.json.errors)) {
    throw new ToolError({ ok: false, message: "Apple returned an error document instead of a report.", errors: result.json.errors, retrySafe: false });
  }
  const text = result.body.toString("utf8");
  if (text.trim().startsWith("{")) {
    throw new ToolError({
      ok: false,
      message: "Apple returned JSON instead of a gzip TSV report. Check the report filters.",
      body: result.json ?? text.slice(0, 500),
      retrySafe: false,
    });
  }
  const parsed = parseTsv(text);
  const filtered = stringArg(args.app_id)
    ? parsed.rows.filter((row) => Object.values(row).includes(stringArg(args.app_id) as string))
    : parsed.rows;
  const limit = positiveInt(args.limit);
  const rows = limit ? filtered.slice(0, limit) : filtered;
  const totals = summarizeRows(filtered);
  const summaryOnly = args.summary_only === true;
  return {
    ok: true,
    path: tool.operation?.path,
    vendor_number: vendor,
    headers: parsed.headers,
    rowCount: filtered.length,
    truncated: Boolean(limit && filtered.length > rows.length),
    totals,
    rows: summaryOnly ? undefined : rows,
  };
}

export function parseTsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.length > 0);
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }
  const headers = lines[0].split("\t");
  const rows = lines.slice(1).map((line) => {
    const cells = line.split("\t");
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = cells[index] ?? "";
    });
    return row;
  });
  return { headers, rows };
}

export function summarizeRows(rows: Record<string, string>[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (!/^-?\d+(\.\d+)?$/.test(value)) {
        continue;
      }
      totals[key] = (totals[key] ?? 0) + Number(value);
    }
  }
  return totals;
}

function requireReportArgs(tool: CatalogTool, args: Record<string, unknown>): void {
  const required = tool.operation?.path === "/v1/financeReports"
    ? ["report_type", "report_date", "region_code", "vendor_number"]
    : ["report_type", "report_sub_type", "frequency", "report_date", "version", "vendor_number"];
  const missing = required.filter((name) => !stringArg(args[name]));
  if (missing.length > 0) {
    throw rejected(`Missing report parameters: ${missing.join(", ")}.`);
  }
}

function stringArg(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function positiveInt(value: unknown): number | undefined {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(parsed) || parsed < 1) {
    return undefined;
  }
  return parsed;
}

function rejected(message: string): ToolError {
  return new ToolError({ ok: false, message, write_outcome: "rejected", operationCommitState: "rejected", retrySafe: true });
}
