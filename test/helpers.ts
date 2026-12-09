import { generateKeyPairSync, type KeyObject } from "node:crypto";
import { loadConfig, type AppConfig } from "../src/config.js";
import type { HttpRequest, HttpResponse, HttpTransport } from "../src/http/client.js";

export function testKeyPair(): { pem: string; publicKey: KeyObject } {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const exported = privateKey.export({ type: "pkcs8", format: "pem" });
  const pem = typeof exported === "string" ? exported : exported.toString("utf8");
  return { pem, publicKey };
}

export function testConfig(pem: string, extra: NodeJS.ProcessEnv = {}): AppConfig {
  return loadConfig({
    ASC_KEY_ID: "TESTKEY123",
    ASC_ISSUER_ID: "11111111-1111-1111-1111-111111111111",
    ASC_PRIVATE_KEY: pem,
    ASC_VENDOR_NUMBER: "80000000",
    ASC_API_BASE: "https://api.appstoreconnect.apple.com",
    ...extra,
  });
}

export class MockTransport implements HttpTransport {
  readonly calls: HttpRequest[] = [];

  constructor(private readonly handler: (request: HttpRequest) => HttpResponse | Promise<HttpResponse>) {}

  async request(request: HttpRequest): Promise<HttpResponse> {
    this.calls.push(request);
    return this.handler(request);
  }
}

export function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): HttpResponse {
  return {
    status,
    headers: { "content-type": "application/json", ...headers },
    body: Buffer.from(JSON.stringify(body)),
  };
}
