import { describe, expect, it } from "vitest";
import { inspectToken, JwtSigner, publicKeyFromPrivate } from "../src/auth/jwt.js";
import { testConfig, testKeyPair } from "./helpers.js";

describe("ES256 App Store Connect JWT", () => {
  it("signs a short-lived token that verifies against the generated P-256 key", () => {
    const { pem, publicKey } = testKeyPair();
    const config = testConfig(pem);
    let now = 1_700_000_000;
    const signer = new JwtSigner({
      keyId: config.keyId,
      issuerId: config.issuerId,
      privateKey: config.privateKey,
      now: () => now,
    });

    const token = signer.getToken();
    expect(signer.getToken()).toBe(token);
    const inspected = inspectToken(token, publicKey, {
      keyId: config.keyId,
      issuerId: config.issuerId,
      privateKey: config.privateKey,
    }, now);

    expect(inspected.algorithm).toBe("ES256");
    expect(inspected.keyId).toBe("TESTKEY123");
    expect(inspected.issuerId).toBe(config.issuerId);
    expect(inspected.audience).toBe("appstoreconnect-v1");
    expect(inspected.lifetimeSeconds).toBeLessThanOrEqual(20 * 60);
    expect(inspected.lifetimeSeconds).toBe(19 * 60);
    expect(token.split(".")).toHaveLength(3);
    expect(JSON.parse(Buffer.from(token.split(".")[0], "base64url").toString("utf8"))).toMatchObject({
      alg: "ES256",
      kid: "TESTKEY123",
      typ: "JWT",
    });

    now += 19 * 60 - 30;
    expect(signer.getToken()).not.toBe(token);
    expect(publicKeyFromPrivate(config.privateKey).asymmetricKeyType).toBe("ec");
  });
});
