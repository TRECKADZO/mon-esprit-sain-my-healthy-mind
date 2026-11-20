import { base44 } from "@/api/base44Client";

// Logs the user out and always lands on the presentation page ("/").
export function logoutToLanding() {
  try {
    window.localStorage.removeItem("base44_access_token");
    window.localStorage.removeItem("token");
  } catch (e) {
    // storage unavailable: the platform logout below still runs
  }

  const origin = window.location.origin;
  const landingUrl = origin && origin !== "null" ? `${origin}/` : "/";

  // If the platform logout redirect does not take over (embedded preview,
  // native shell), go to the presentation page ourselves.
  const fallback = window.setTimeout(() => window.location.replace("/"), 1200);
  window.addEventListener("pagehide", () => window.clearTimeout(fallback), { once: true });

  base44.auth.logout(landingUrl);
}