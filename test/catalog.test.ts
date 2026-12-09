import { gzipSync } from "node:zlib";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildJsonBody } from "../src/jsonapi/body.js";
import { createClient } from "../src/http/client.js";
import { contextFromParts } from "../src/session.js";
import { runTool } from "../src/runtime.js";
import { allTools } from "../src/tools.js";
import { loadConfig } from "../src/config.js";
import { jsonResponse, MockTransport, testConfig, testKeyPair } from "./helpers.js";

const tools = allTools();
const tool = (name: string) => {
  const found = tools.find((item) => item.name === name);
  if (!found) throw new Error(`missing tool ${name}`);
  return found;
};

describe("tool catalog", () => {
  it("uses the version localization endpoint and keeps app info name fields", () => {
    for (const item of tools) {
      const path = item.operation?.path ?? "";
      expect(path).not.toContain("/v1/apps/{id}/appStoreVersionLocalizations");
    }
    expect(tool("app_store_version_localizations_list").operation?.path)
      .toBe("/v1/appStoreVersions/{id}/appStoreVersionLocalizations");
    expect(tool("app_info_update_localization").description).toContain("subtitle");
    expect(tool("apps_create_localization").description).toContain("POST /v1/appStoreVersionLocalizations");
    expect(new Set(tools.map((item) => item.name)).size).toBe(tools.length);
    expect(tools.length).toBeGreaterThan(450);
  });

  it("builds app info and version localization documents", () => {
    expect(buildJsonBody(tool("app_info_create_localization"), {
      info_id: "info1",
      locale: "en-US",
      name: "Example",
      subtitle: "Train",
      privacy_policy_url: "https://example.com/privacy",
    })).toEqual({
      data: {
        type: "appInfoLocalizations",
        attributes: {
          locale: "en-US",
          name: "Example",
          subtitle: "Train",
          privacyPolicyUrl: "https://example.com/privacy",
        },
        relationships: { appInfo: { data: { type: "appInfos", id: "info1" } } },
      },
    });

    expect(buildJsonBody(tool("apps_create_localization"), {
      version_id: "ver1",
      locale: "en-US",
      description: "A training log",
      keywords: "workout,gym",
      promotional_text: "New blocks",
      whats_new: "Notes",
      support_url: "https://example.com/support",
      marketing_url: "https://example.com",
    })).toMatchObject({
      data: {
        type: "appStoreVersionLocalizations",
        attributes: {
          locale: "en-US",
          description: "A training log",
          keywords: "workout,gym",
          promotionalText: "New blocks",
          whatsNew: "Notes",
          supportUrl: "https://example.com/support",
          marketingUrl: "https://example.com",
        },
        relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: "ver1" } } },
      },
    });
  });

  it("wraps TestFlight relationship ids with the Apple resource type", () => {
    expect(buildJsonBody(tool("beta_groups_add_testers"), { group_id: "group1", tester_ids: ["t1", "t2"] })).toEqual({
      data: [
        { type: "betaTesters", id: "t1" },
        { type: "betaTesters", id: "t2" },
      ],
    });
    expect(buildJsonBody(tool("app_versions_attach_build"), { version_id: "ver1", build_id: "build1" })).toEqual({
      data: { type: "builds", id: "build1" },
    });
  });
});

describe("mutating safety", () => {
  it("does not send a destructive call without confirm, and rejects a mismatched id", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport(() => jsonResponse(204, {}));
    const ctx = contextFromParts(config, createClient(config, transport, { sleep: async () => undefined }));
    const deleteTool = tool("screenshots_delete");
    const blocked = await runTool(deleteTool, { screenshot_id: "shot1" }, ctx);
    expect(blocked.isError).toBe(true);
    expect(blocked.content[0].text).toContain("confirm=true");
    expect(transport.calls).toHaveLength(0);

    const mismatched = await runTool(deleteTool, {
      screenshot_id: "shot1",
      confirm_screenshot_id: "shot2",
      confirm: true,
    }, ctx);
    expect(mismatched.isError).toBe(true);
    expect(mismatched.content[0].text).toContain("confirm_screenshot_id");
    expect(transport.calls).toHaveLength(0);
  });

  it("marks a 201 response that is not the expected resource as committed_unverified", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport(() => jsonResponse(201, { data: { type: "other" } }));
    const ctx = contextFromParts(config, createClient(config, transport, { sleep: async () => undefined }));
    const result = await runTool(tool("apps_create_localization"), {
      version_id: "ver1",
      locale: "en-US",
      description: "Hello",
    }, ctx);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("committed_unverified");
    expect(transport.calls).toHaveLength(1);
  });
});

describe("reports and uploads", () => {
  it("gunzips a sales report and parses the TSV", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const tsv = "Apple Identifier\tUnits\tDeveloper Proceeds\n123\t4\t1.5\n999\t2\t0.5\n";
    const transport = new MockTransport((request) => {
      expect(request.url).toContain("/v1/salesReports");
      expect(request.url).toContain("filter%5BreportType%5D=SALES");
      expect(request.url).toContain("filter%5BvendorNumber%5D=80000000");
      return {
        status: 200,
        headers: { "content-type": "application/a-gzip" },
        body: gzipSync(Buffer.from(tsv)),
      };
    });
    const ctx = contextFromParts(config, createClient(config, transport, { sleep: async () => undefined }));
    const result = await runTool(tool("analytics_sales_report"), {
      report_type: "SALES",
      report_sub_type: "SUMMARY",
      frequency: "DAILY",
      report_date: "2026-12-01",
      version: "1_0",
      app_id: "123",
      summary_only: true,
    }, ctx);
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text) as { rowCount: number; totals: { Units: number } };
    expect(parsed.rowCount).toBe(1);
    expect(parsed.totals.Units).toBe(4);
  });

  it("reserves a screenshot, uploads the bytes, and commits the MD5 checksum", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const directory = await mkdtemp(join(tmpdir(), "asc-upload-"));
    const filePath = join(directory, "shot.png");
    const bytes = Buffer.from("png-bytes");
    await writeFile(filePath, bytes);
    const checksum = createHash("md5").update(bytes).digest("hex");
    const transport = new MockTransport((request) => {
      if (request.method === "POST") {
        return jsonResponse(201, {
          data: {
            type: "appScreenshots",
            id: "shot1",
            attributes: {
              uploadOperations: [{
                method: "PUT",
                url: "https://127.0.0.1/upload",
                offset: 0,
                length: bytes.length,
                requestHeaders: [{ name: "Content-Type", value: "image/png" }],
              }],
            },
          },
        });
      }
      if (request.method === "PUT") {
        expect(request.body?.equals(bytes)).toBe(true);
        expect(request.headers.authorization).toBeUndefined();
        expect(request.headers["Content-Type"] ?? request.headers["content-type"]).toBe("image/png");
        return { status: 200, headers: {}, body: Buffer.alloc(0) };
      }
      const commit = JSON.parse(request.body?.toString("utf8") ?? "{}") as {
        data: { attributes: { uploaded: boolean; sourceFileChecksum: string }; id: string };
      };
      expect(commit.data.id).toBe("shot1");
      expect(commit.data.attributes).toEqual({ uploaded: true, sourceFileChecksum: checksum });
      return jsonResponse(200, { data: { type: "appScreenshots", id: "shot1", attributes: { assetDeliveryState: { state: "COMPLETE" } } } });
    });
    const ctx = contextFromParts(config, createClient(config, transport, { sleep: async () => undefined }));
    const result = await runTool(tool("screenshots_upload"), { set_id: "set1", file_path: filePath }, ctx);
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toContain(checksum);
    expect(result.content[0].text).not.toContain("https://127.0.0.1/upload");
    expect(transport.calls.map((call) => call.method)).toEqual(["POST", "PUT", "PATCH"]);
  });
});

describe("doctor", () => {
  it("rejects a missing key without echoing key material", () => {
    expect(() => loadConfig({ ASC_PRIVATE_KEY: "SUPERSECRETKEYMATERIAL" })).toThrowError(/ASC_KEY_ID/);
    try {
      loadConfig({
        ASC_KEY_ID: "TESTKEY123",
        ASC_ISSUER_ID: "11111111-1111-1111-1111-111111111111",
        ASC_PRIVATE_KEY: "SUPERSECRETKEYMATERIAL",
      });
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain("SUPERSECRETKEYMATERIAL");
    }
  });

  it("checks config and lists apps without returning the key or token", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport(() => jsonResponse(200, {
      data: [{ type: "apps", id: "app1", attributes: { name: "Example", bundleId: "com.example.app" } }],
    }));
    const client = createClient(config, transport, { sleep: async () => undefined });
    const token = client.signer.getToken();
    const ctx = contextFromParts(config, client);
    const result = await runTool(tool("asc_doctor"), {}, ctx);
    expect(result.isError).toBeUndefined();
    const text = result.content[0].text;
    expect(text).toContain("Example");
    expect(text).toContain("ES256");
    expect(text).not.toContain(token);
    expect(text).not.toContain("BEGIN PRIVATE KEY");
    expect(text).not.toContain(pem.slice(30, 60));
  });
});
