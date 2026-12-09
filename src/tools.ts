import { loadCatalog } from "./manifest/load.js";
import type { CatalogTool } from "./types.js";
import { workflowTools } from "./workflows/catalog.js";

export function allTools(): CatalogTool[] {
  const catalog = loadCatalog();
  const names = new Set(catalog.tools.map((tool) => tool.name));
  return [...catalog.tools, ...workflowTools.filter((tool) => !names.has(tool.name))];
}

export function parseWorkers(value: string | undefined): Set<string> | null {
  if (!value || !value.trim() || value.trim() === "all") {
    return null;
  }
  const workers = new Set(value.split(",").map((item) => item.trim()).filter((item) => item.length > 0));
  if (workers.has("builds")) {
    workers.add("build_beta");
    workers.add("build_processing");
  }
  workers.add("auth");
  return workers;
}

export function selectTools(tools: CatalogTool[], options: { workers?: string; readOnly?: boolean }): CatalogTool[] {
  const workers = parseWorkers(options.workers);
  return tools.filter((tool) => {
    if (workers && !workers.has(tool.worker)) {
      return false;
    }
    if (options.readOnly && tool.effect !== "read" && tool.effect !== "local") {
      return false;
    }
    return true;
  });
}

export function toolsByWorker(tools: CatalogTool[]): Map<string, CatalogTool[]> {
  const grouped = new Map<string, CatalogTool[]>();
  for (const tool of tools) {
    const list = grouped.get(tool.worker) ?? [];
    list.push(tool);
    grouped.set(tool.worker, list);
  }
  return grouped;
}
