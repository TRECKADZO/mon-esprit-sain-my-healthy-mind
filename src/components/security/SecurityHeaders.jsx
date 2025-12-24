import { useEffect } from "react";

/**
 * Apply security headers and policies client-side
 * Note: Server-side headers are preferred but this adds defense-in-depth
 */
export default function SecurityHeaders() {
  useEffect(() => {
    // Content Security Policy (via meta tag)
    const cspMeta = document.createElement('meta');
    cspMeta.httpEquiv = "Content-Security-Policy";
    cspMeta.content = `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      img-src 'self' data: https: blob:;
      connect-src 'self' https://*.base44.com wss://*.base44.com;
      frame-ancestors 'none';
      base-uri 'self';
      form-action 'self';
    `.replace(/\s+/g, ' ').trim();
    document.head.appendChild(cspMeta);

    // Referrer Policy
    const referrerMeta = document.createElement('meta');
    referrerMeta.name = "referrer";
    referrerMeta.content = "strict-origin-when-cross-origin";
    document.head.appendChild(referrerMeta);

    // Permissions Policy
    const permissionsMeta = document.createElement('meta');
    permissionsMeta.httpEquiv = "Permissions-Policy";
    permissionsMeta.content = "geolocation=(), microphone=(), camera=()";
    document.head.appendChild(permissionsMeta);

    // Prevent clickjacking
    if (window.self !== window.top) {
      window.top.location = window.self.location;
    }

    return () => {
      document.head.removeChild(cspMeta);
      document.head.removeChild(referrerMeta);
      document.head.removeChild(permissionsMeta);
    };
  }, []);

  return null;
}