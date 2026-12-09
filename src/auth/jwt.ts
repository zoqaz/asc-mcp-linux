import { createPublicKey, sign, verify, type KeyObject } from "node:crypto";

const AUDIENCE = "appstoreconnect-v1";
const DEFAULT_TTL_SECONDS = 19 * 60;
const DEFAULT_LEEWAY_SECONDS = 90;

export type JwtConfig = {
  keyId: string;
  issuerId: string;
  privateKey: KeyObject;
  now?: () => number;
  ttlSeconds?: number;
  leewaySeconds?: number;
};

export type TokenInspection = {
  algorithm: "ES256";
  keyId: string;
  issuerId: string;
  audience: string;
  issuedAt: number;
  expiresAt: number;
  expiresInSeconds: number;
  lifetimeSeconds: number;
};

export class JwtSigner {
  private cached: { token: string; exp: number } | undefined;
  private readonly now: () => number;
  private readonly ttlSeconds: number;
  private readonly leewaySeconds: number;

  constructor(private readonly config: JwtConfig) {
    this.now = config.now ?? (() => Math.floor(Date.now() / 1000));
    this.ttlSeconds = config.ttlSeconds ?? DEFAULT_TTL_SECONDS;
    this.leewaySeconds = config.leewaySeconds ?? DEFAULT_LEEWAY_SECONDS;
    if (this.ttlSeconds <= 0 || this.ttlSeconds > 20 * 60) {
      throw new Error("JWT lifetime must be greater than 0 and at most 20 minutes.");
    }
  }

  getToken(): string {
    const now = this.now();
    if (this.cached && this.cached.exp - now > this.leewaySeconds) {
      return this.cached.token;
    }
    const issuedAt = now;
    const expiresAt = issuedAt + this.ttlSeconds;
    const header = { alg: "ES256", kid: this.config.keyId, typ: "JWT" };
    const payload = {
      iss: this.config.issuerId,
      iat: issuedAt,
      exp: expiresAt,
      aud: AUDIENCE,
    };
    const signingInput = `${base64url(Buffer.from(JSON.stringify(header)))}.${base64url(Buffer.from(JSON.stringify(payload)))}`;
    const signature = sign("sha256", Buffer.from(signingInput), {
      key: this.config.privateKey,
      dsaEncoding: "ieee-p1363",
    });
    const token = `${signingInput}.${base64url(signature)}`;
    this.cached = { token, exp: expiresAt };
    return token;
  }

  /** Status only. The token string is never returned. */
  status(): { cached: boolean; expiresInSeconds: number | null } {
    if (!this.cached) {
      return { cached: false, expiresInSeconds: null };
    }
    return { cached: true, expiresInSeconds: this.cached.exp - this.now() };
  }

  clear(): void {
    this.cached = undefined;
  }
}

export function inspectToken(token: string, publicKey: KeyObject, expected: JwtConfig, now = Math.floor(Date.now() / 1000)): TokenInspection {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    throw new Error("Malformed JWT.");
  }
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = JSON.parse(Buffer.from(encodedHeader, "base64url").toString("utf8")) as {
    alg?: string;
    kid?: string;
    typ?: string;
  };
  if (header.alg !== "ES256" || header.typ !== "JWT" || header.kid !== expected.keyId) {
    throw new Error("JWT header does not match the App Store Connect key.");
  }
  const valid = verify(
    "sha256",
    Buffer.from(`${encodedHeader}.${encodedPayload}`),
    { key: publicKey, dsaEncoding: "ieee-p1363" },
    Buffer.from(encodedSignature, "base64url"),
  );
  if (!valid) {
    throw new Error("JWT signature verification failed.");
  }
  const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as {
    iss?: string;
    iat?: number;
    exp?: number;
    aud?: string;
  };
  if (payload.iss !== expected.issuerId || payload.aud !== AUDIENCE) {
    throw new Error("JWT claims do not match the App Store Connect issuer or audience.");
  }
  if (typeof payload.iat !== "number" || typeof payload.exp !== "number" || payload.exp <= payload.iat) {
    throw new Error("JWT timestamps are invalid.");
  }
  if (payload.exp - payload.iat > 20 * 60) {
    throw new Error("JWT lifetime exceeds Apple's 20 minute maximum.");
  }
  return {
    algorithm: "ES256",
    keyId: header.kid,
    issuerId: payload.iss,
    audience: payload.aud,
    issuedAt: payload.iat,
    expiresAt: payload.exp,
    expiresInSeconds: payload.exp - now,
    lifetimeSeconds: payload.exp - payload.iat,
  };
}

export function publicKeyFromPrivate(privateKey: KeyObject): KeyObject {
  return createPublicKey(privateKey);
}

function base64url(value: Buffer): string {
  return value.toString("base64url");
}
