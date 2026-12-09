import { readFileSync } from "node:fs";
import { createPrivateKey, type KeyObject } from "node:crypto";
import { ToolError } from "./types.js";

export type KeySource = "path" | "pem" | "base64";

export type AppConfig = {
  keyId: string;
  issuerId: string;
  keySource: KeySource;
  ignoredSources: KeySource[];
  vendorNumber?: string;
  apiBase: string;
  privateKeyPem: string;
  privateKey: KeyObject;
};

export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const keyId = required(env.ASC_KEY_ID, "ASC_KEY_ID");
  const issuerId = required(env.ASC_ISSUER_ID, "ASC_ISSUER_ID");
  if (!/^[A-Za-z0-9]{8,32}$/.test(keyId)) {
    throw configError("ASC_KEY_ID must be 8-32 letters or digits.");
  }
  if (!/^[0-9a-fA-F-]{32,36}$/.test(issuerId)) {
    throw configError("ASC_ISSUER_ID must be the team issuer UUID from App Store Connect.");
  }

  const present: KeySource[] = [];
  if (env.ASC_PRIVATE_KEY_PATH?.trim()) present.push("path");
  if (env.ASC_PRIVATE_KEY?.trim()) present.push("pem");
  if (env.ASC_PRIVATE_KEY_BASE64?.trim()) present.push("base64");
  if (present.length === 0) {
    throw configError(
      "Set one of ASC_PRIVATE_KEY_PATH, ASC_PRIVATE_KEY, or ASC_PRIVATE_KEY_BASE64.",
    );
  }
  const keySource = present[0];
  const ignoredSources = present.slice(1);
  const privateKeyPem = readPem(env, keySource);
  let privateKey: KeyObject;
  try {
    privateKey = createPrivateKey(privateKeyPem);
  } catch {
    throw configError("The App Store Connect private key could not be parsed as a PKCS#8 PEM.");
  }
  if (privateKey.asymmetricKeyType !== "ec") {
    throw configError("The App Store Connect private key must be an EC key, not another algorithm.");
  }
  const curve = privateKey.asymmetricKeyDetails?.namedCurve;
  if (curve && curve !== "prime256v1") {
    throw configError(`The private key curve must be P-256 (prime256v1). Received ${curve}.`);
  }

  const apiBase = (env.ASC_API_BASE?.trim() || "https://api.appstoreconnect.apple.com").replace(/\/$/, "");
  let parsed: URL;
  try {
    parsed = new URL(apiBase);
  } catch {
    throw configError("ASC_API_BASE is not a valid URL.");
  }
  if (parsed.protocol !== "https:" && parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
    throw configError("ASC_API_BASE must be https, except for a local test server.");
  }

  return {
    keyId,
    issuerId,
    keySource,
    ignoredSources,
    vendorNumber: env.ASC_VENDOR_NUMBER?.trim() || undefined,
    apiBase,
    privateKeyPem,
    privateKey,
  };
}

function required(value: string | undefined, name: string): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw configError(`${name} is required.`);
  }
  return trimmed;
}

function readPem(env: NodeJS.ProcessEnv, source: KeySource): string {
  if (source === "path") {
    try {
      return normalizePem(readFileSync(env.ASC_PRIVATE_KEY_PATH as string, "utf8"));
    } catch {
      throw configError("ASC_PRIVATE_KEY_PATH could not be read.");
    }
  }
  if (source === "pem") {
    return normalizePem(env.ASC_PRIVATE_KEY as string);
  }
  let decoded: string;
  try {
    decoded = Buffer.from(env.ASC_PRIVATE_KEY_BASE64 as string, "base64").toString("utf8");
  } catch {
    throw configError("ASC_PRIVATE_KEY_BASE64 could not be decoded.");
  }
  if (!decoded.includes("PRIVATE KEY")) {
    throw configError("ASC_PRIVATE_KEY_BASE64 did not decode to a PEM private key.");
  }
  return normalizePem(decoded);
}

function normalizePem(value: string): string {
  const trimmed = value.trim();
  if (trimmed.includes("\\n") && !trimmed.includes("\n")) {
    return trimmed.replace(/\\n/g, "\n");
  }
  return trimmed;
}

function configError(message: string): ToolError {
  return new ToolError({
    ok: false,
    message,
    code: "configuration",
    retrySafe: false,
  });
}
