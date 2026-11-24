// Ouvre uniquement des URL http(s) ou des chemins de l'app.
// Un `javascript:` / `data:` stocké dans un enregistrement ne peut donc plus
// s'exécuter dans une fenêtre héritant de l'origine de l'app.
export function safeExternalUrl(value) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed, window.location.origin);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch (_) {
    // URL invalide : refusée
  }
  return null;
}

export function openExternalUrl(value) {
  const safe = safeExternalUrl(value);
  if (!safe) return false;
  window.open(safe, "_blank", "noopener,noreferrer");
  return true;
}