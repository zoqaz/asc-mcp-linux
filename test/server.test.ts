import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { createClient } from "../src/http/client.js";
import { contextFromParts } from "../src/session.js";
import { createMcpServer } from "../src/server.js";
import { allTools, selectTools } from "../src/tools.js";
import { jsonResponse, MockTransport, testConfig, testKeyPair } from "./helpers.js";

describe("MCP server", () => {
  it("lists tools and follows a page of apps over stdio-equivalent transports", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport((request) => {
      if (request.url.includes("cursor=2")) {
        return jsonResponse(200, { data: [{ type: "apps", id: "app-2", attributes: { name: "Second" } }], links: {} });
      }
      return jsonResponse(200, {
        data: [{ type: "apps", id: "app-1", attributes: { name: "Example" } }],
        links: { next: "https://api.appstoreconnect.apple.com/v1/apps?cursor=2" },
      });
    });
    const tools = selectTools(allTools(), { workers: "apps,auth" });
    const server = createMcpServer(tools, contextFromParts(config, createClient(config, transport, { sleep: async () => undefined })));
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(clientTransport);

    const listed = await client.listTools();
    const names = listed.tools.map((item) => item.name);
    expect(names).toContain("apps_list");
    expect(names).toContain("asc_doctor");
    expect(names).toContain("apps_search");
    expect(listed.tools.find((item) => item.name === "screenshots_delete")?.annotations?.destructiveHint).toBeUndefined();
    const appsList = listed.tools.find((item) => item.name === "apps_list");
    expect(appsList?.annotations?.readOnlyHint).toBe(true);
    expect(appsList?.description).toContain("GET /v1/apps");

    const result = await client.callTool({
      name: "apps_list",
      arguments: { follow_pages: 2 },
    });
    expect(result.isError).toBeUndefined();
    const text = JSON.stringify(result.content);
    expect(text).toContain("app-1");
    expect(text).toContain("app-2");
    await client.close();
    await server.close();
  });
});
