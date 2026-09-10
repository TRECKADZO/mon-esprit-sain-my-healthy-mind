/**
 * Escapes a string for safe interpolation into HTML content.
 * Converts &, <, >, ", ' to their corresponding HTML entities.
 * Returns an empty string for null/undefined input.
 */
export function escapeHtml(str: string | null | undefined): string {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}