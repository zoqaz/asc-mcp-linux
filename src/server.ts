import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolContext } from "./context.js";
import { annotations, inputShape } from "./executor/schema.js";
import { runTool } from "./runtime.js";
import type { CatalogTool } from "./types.js";

export const SERVER_VERSION = "1.0.0";

export function createMcpServer(tools: CatalogTool[], ctx: ToolContext): McpServer {
  const server = new McpServer({ name: "app-store-connect", version: SERVER_VERSION });
  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: inputShape(tool),
        annotations: annotations(tool),
      },
      async (args) => runTool(tool, args as Record<string, unknown>, ctx),
    );
  }
  return server;
}
