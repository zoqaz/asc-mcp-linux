const PEM_PATTERN = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g;

export function redactText(text: string): string {
  return text.replace(PEM_PATTERN, "[redacted private key]");
}

export function redactValue(value: unknown, includeSensitive = false): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, includeSensitive));
  }
  if (!value || typeof value !== "object") {
    return value;
  }
  const output: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (/password|privateKey|secret/i.test(key)) {
      output[key] = "[redacted]";
      continue;
    }
    if (!includeSensitive && (key === "assetToken" || key === "uploadOperations")) {
      output[key] = "[redacted]";
      continue;
    }
    output[key] = redactValue(child, includeSensitive);
  }
  return output;
}
