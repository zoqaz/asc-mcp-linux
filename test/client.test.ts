import { describe, expect, it } from "vitest";
import { createClient } from "../src/http/client.js";
import { ToolError } from "../src/types.js";
import { jsonResponse, MockTransport, testConfig, testKeyPair } from "./helpers.js";

describe("App Store Connect HTTP client", () => {
  it("retries 429 with Retry-After backoff and then returns the JSON body", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    let attempts = 0;
    const transport = new MockTransport((request) => {
      attempts += 1;
      expect(request.headers.authorization?.startsWith("Bearer ")).toBe(true);
      expect(request.headers.authorization).not.toContain("PRIVATE KEY");
      if (attempts === 1) {
        return jsonResponse(429, { errors: [{ title: "Rate limited", code: "RATE_LIMIT" }] }, { "retry-after": "0" });
      }
      return jsonResponse(200, { data: [{ type: "apps", id: "app-1" }] });
    });
    const delays: number[] = [];
    const client = createClient(config, transport, { sleep: async (ms) => { delays.push(ms); }, maxRetries: 4 });
    const result = await client.call({ method: "GET", path: "/v1/apps", mutation: false });
    expect(result.status).toBe(200);
    expect(attempts).toBe(2);
    expect(delays).toEqual([0]);
    expect(result.json).toEqual({ data: [{ type: "apps", id: "app-1" }] });
  });

  it("formats JSON:API errors and rejects mutations without retrying 4xx", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport(() => jsonResponse(409, {
      errors: [{
        status: "409",
        code: "ENTITY_ERROR",
        title: "The provided entity is not valid",
        detail: "Name is too long",
        source: { pointer: "/data/attributes/name" },
      }],
    }));
    const client = createClient(config, transport, { sleep: async () => undefined, maxRetries: 4 });
    await expect(client.call({ method: "POST", path: "/v1/appInfoLocalizations", json: { data: {} }, mutation: true }))
      .rejects.toMatchObject({
        payload: {
          write_outcome: "rejected",
          operationCommitState: "rejected",
          retrySafe: false,
          status: 409,
        },
      });
    expect(transport.calls).toHaveLength(1);
    try {
      await client.call({ method: "POST", path: "/v1/appInfoLocalizations", json: {}, mutation: true });
    } catch (error) {
      expect(error).toBeInstanceOf(ToolError);
      expect((error as ToolError).message).toContain("ENTITY_ERROR");
      expect((error as ToolError).message).toContain("Name is too long");
      expect((error as ToolError).message).toContain("/data/attributes/name");
      expect((error as ToolError).message).not.toContain("Bearer");
    }
  });

  it("reports an unknown mutation outcome when the socket fails before a response", async () => {
    const { pem } = testKeyPair();
    const config = testConfig(pem);
    const transport = new MockTransport(() => {
      throw new Error("socket hang up");
    });
    const client = createClient(config, transport, { sleep: async () => undefined, maxRetries: 2 });
    await expect(client.call({ method: "POST", path: "/v1/appStoreVersions", json: {}, mutation: true }))
      .rejects.toMatchObject({
        payload: { write_outcome: "unknown", operationCommitState: "unknown", retrySafe: false },
      });
    expect(transport.calls).toHaveLength(1);
  });
});
