/**
 * SSRF Protection — validates that a URL is safe to fetch.
 * Blocks private IPs (RFC 1918), loopback, link-local (cloud metadata),
 * non-HTTP protocols, and well-known internal hostnames.
 * Optionally enforces a domain allowlist.
 */
export function validateSafeUrl(urlStr: string, allowedDomains?: string[]): URL {
  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch {
    throw new Error("Invalid URL format");
  }

  // Only allow http/https protocols
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Protocol not allowed: ${parsed.protocol}`);
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");

  // Check IPv4 literals
  const ipv4 = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);

    if (a === 0) throw new Error("Blocked: 0.0.0.0/8");
    if (a === 10) throw new Error("Blocked: private IP 10.0.0.0/8");
    if (a === 127) throw new Error("Blocked: loopback 127.0.0.0/8");
    if (a === 169 && b === 254) throw new Error("Blocked: link-local 169.254.0.0/16");
    if (a === 172 && b >= 16 && b <= 31) throw new Error("Blocked: private IP 172.16.0.0/12");
    if (a === 192 && b === 168) throw new Error("Blocked: private IP 192.168.0.0/16");
  }

  // Block IPv6 loopback
  if (hostname === "::1" || hostname === "0:0:0:0:0:0:0:1") {
    throw new Error("Blocked: IPv6 loopback");
  }

  // Block well-known internal hostnames
  const blockedHostnames = ["localhost", "metadata.google.internal", "metadata"];
  if (blockedHostnames.includes(hostname)) {
    throw new Error("Blocked: internal hostname");
  }

  // Enforce domain allowlist if provided
  if (allowedDomains && allowedDomains.length > 0) {
    const isAllowed = allowedDomains.some(
      (domain) => hostname === domain || hostname.endsWith("." + domain)
    );
    if (!isAllowed) {
      throw new Error(`Blocked: domain ${hostname} not in allowlist`);
    }
  }

  return parsed;
}