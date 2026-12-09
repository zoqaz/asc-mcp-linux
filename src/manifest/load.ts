import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Catalog } from "../types.js";

let cached: Catalog | undefined;

export function loadCatalog(): Catalog {
  if (cached) {
    return cached;
  }
  const path = join(dirname(fileURLToPath(import.meta.url)), "catalog.json");
  cached = JSON.parse(readFileSync(path, "utf8")) as Catalog;
  return cached;
}
