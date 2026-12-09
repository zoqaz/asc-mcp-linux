#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { contextFromEnv } from "./session.js";
import { createMcpServer } from "./server.js";
import { allTools, selectTools, toolsByWorker } from "./tools.js";
import { runTool } from "./runtime.js";

type Cli = { command: string; workers?: string; readOnly: boolean };

async function main(): Promise<void> {
  const cli = parseArgs(process.argv.slice(2));
  const workers = cli.workers || process.env.ASC_WORKERS;
  const readOnly = cli.readOnly || process.env.ASC_READ_ONLY === "1";
  const tools = selectTools(allTools(), { workers, readOnly });
  if (cli.command === "help") {
    process.stdout.write(helpText());
    return;
  }
  if (cli.command === "tools") {
    process.stdout.write(renderTools(tools));
    return;
  }
  const ctx = contextFromEnv(process.env);
  if (cli.command === "doctor") {
    const doctor = tools.find((tool) => tool.name === "asc_doctor") ?? allTools().find((tool) => tool.name === "asc_doctor");
    if (!doctor) {
      throw new Error("asc_doctor is not available.");
    }
    const result = await runTool(doctor, {}, ctx);
    process.stdout.write(`${result.content[0].text}\n`);
    process.exitCode = result.isError || result.content[0].text.includes('"ok": false') ? 1 : 0;
    return;
  }
  if (cli.command !== "serve") {
    process.stderr.write(`Unknown command ${cli.command}.\n${helpText()}`);
    process.exitCode = 1;
    return;
  }
  const server = createMcpServer(tools, ctx);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function parseArgs(argv: string[]): Cli {
  let workers: string | undefined;
  let readOnly = false;
  const positional: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--read-only") {
      readOnly = true;
    } else if (arg === "--workers") {
      workers = argv[index + 1] ?? "";
      index += 1;
    } else if (arg.startsWith("--workers=")) {
      workers = arg.slice("--workers=".length);
    } else if (arg === "--help" || arg === "-h") {
      positional.push("help");
    } else {
      positional.push(arg);
    }
  }
  return { command: positional[0] ?? "serve", workers, readOnly };
}

function renderTools(tools: ReturnType<typeof allTools>): string {
  const grouped = toolsByWorker(tools);
  const lines = [`# App Store Connect MCP tools (${tools.length})`, ""];
  for (const worker of [...grouped.keys()].sort()) {
    const items = grouped.get(worker) ?? [];
    lines.push(`## ${worker} (${items.length})`, "");
    for (const tool of items) {
      const endpoint = tool.operation ? `${tool.operation.method.toUpperCase()} ${tool.operation.path}` : tool.kind;
      lines.push(`- \`${tool.name}\` — ${tool.effect}; ${endpoint}`);
      lines.push(`  ${tool.description}`);
    }
    lines.push("");
  }
  return `${lines.join("\n")}\n`;
}

function helpText(): string {
  return `asc-mcp-linux

Commands:
  serve     Start the stdio MCP server (default)
  doctor    Validate the team key and list one page of apps
  tools     Print the enabled tool catalog
  help      Show this help

Options:
  --workers apps,versions,screenshots   Limit domains. builds also enables build_beta and build_processing.
  --read-only                            Hide mutating tools

Environment:
  ASC_KEY_ID, ASC_ISSUER_ID, and one of ASC_PRIVATE_KEY_PATH, ASC_PRIVATE_KEY, ASC_PRIVATE_KEY_BASE64
  ASC_VENDOR_NUMBER, ASC_WORKERS, ASC_READ_ONLY=1
`;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
