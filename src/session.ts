import { inspectToken, publicKeyFromPrivate } from "./auth/jwt.js";
import type { ToolContext } from "./context.js";
import { loadConfig, type AppConfig } from "./config.js";
import { createClient, type HttpTransport } from "./http/client.js";
import { isJsonObject } from "./context.js";
import { redactText } from "./redact.js";
import { ToolError, type JsonObject } from "./types.js";
import type { AscClient } from "./http/client.js";

export function contextFromEnv(env: NodeJS.ProcessEnv, transport?: HttpTransport): ToolContext {
  try {
    const config = loadConfig(env);
    return contextFromParts(config, createClient(config, transport));
  } catch (error) {
    const startupError = error instanceof ToolError
      ? error
      : new ToolError({ ok: false, message: redactText(error instanceof Error ? error.message : String(error)), code: "configuration", retrySafe: false });
    return {
      client: null,
      clientBase: "https://api.appstoreconnect.apple.com",
      startupError,
      describeAuth: () => {
        throw startupError;
      },
      liveCheck: async () => {
        throw startupError;
      },
    };
  }
}

export function contextFromParts(config: AppConfig, client: AscClient): ToolContext {
  return {
    client,
    clientBase: config.apiBase,
    vendorNumber: config.vendorNumber,
    describeAuth: () => describeAuth(config, client),
    liveCheck: () => listApps(client),
  };
}

function describeAuth(config: AppConfig, client: AscClient): JsonObject {
  const token = client.signer.getToken();
  const inspection = inspectToken(token, publicKeyFromPrivate(config.privateKey), {
    keyId: config.keyId,
    issuerId: config.issuerId,
    privateKey: config.privateKey,
  });
  return {
    configured: true,
    keyId: config.keyId,
    issuerId: config.issuerId,
    keySource: config.keySource,
    ignoredKeySources: config.ignoredSources,
    vendorNumberConfigured: Boolean(config.vendorNumber),
    apiBase: config.apiBase,
    token: {
      signed: true,
      algorithm: inspection.algorithm,
      audience: inspection.audience,
      lifetimeSeconds: inspection.lifetimeSeconds,
      expiresInSeconds: inspection.expiresInSeconds,
      cached: client.signer.status().cached,
    },
  };
}

async function listApps(client: AscClient): Promise<JsonObject> {
  const result = await client.call({
    method: "GET",
    path: "/v1/apps",
    query: new URLSearchParams({ limit: "1" }),
    mutation: false,
  });
  const data = isJsonObject(result.json) && Array.isArray(result.json.data) ? result.json.data : [];
  return {
    ok: true,
    endpoint: "GET /v1/apps?limit=1",
    appCount: data.length,
    apps: data.filter(isJsonObject).map((app) => {
      const attributes = isJsonObject(app.attributes) ? app.attributes : {};
      return {
        id: app.id ?? null,
        name: attributes.name ?? null,
        bundleId: attributes.bundleId ?? null,
      };
    }),
  };
}
