// Shared PDF drawing helpers built on pdf-lib (server side).
// Coordinates are expressed from the top of the page so layouts read top-down.

export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;

const EXTRA_ALLOWED = new Set([
  0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026, 0x20ac, 0x2122,
]);

// Standard PDF fonts only encode WinAnsi: drop anything outside it so user
// supplied text (names, notes) can never break PDF generation.
export function toPdfText(value) {
  let out = '';
  for (const char of String(value ?? '')) {
    const code = char.codePointAt(0);
    out += code <= 0xff || EXTRA_ALLOWED.has(code) ? char : ' ';
  }
  return out.replace(/[ \t]+/g, ' ').trim();
}

export function hexColor(hex) {
  const clean = String(hex).replace('#', '');
  return {
    type: 'RGB',
    red: parseInt(clean.slice(0, 2), 16) / 255,
    green: parseInt(clean.slice(2, 4), 16) / 255,
    blue: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

export function wrapText(value, font, size, maxWidth) {
  const words = toPdfText(value).split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export function drawText(page, value, { x, top, font, size, color, align = 'left' }) {
  const content = toPdfText(value);
  const width = font.widthOfTextAtSize(content, size);
  const drawX = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  page.drawText(content, { x: drawX, y: PAGE_HEIGHT - top, size, font, color });
  return drawX + width;
}

export function drawParagraph(page, value, { x, top, font, size, color, maxWidth, lineHeight }) {
  const lines = wrapText(value, font, size, maxWidth);
  lines.forEach((line, index) => {
    page.drawText(line, { x, y: PAGE_HEIGHT - top - index * lineHeight, size, font, color });
  });
  return top + lines.length * lineHeight;
}

export function drawBox(page, { x, top, width, height, color }) {
  page.drawRectangle({ x, y: PAGE_HEIGHT - top - height, width, height, color });
}

export function drawRule(page, { x, top, width, color, thickness = 1 }) {
  page.drawLine({
    start: { x, y: PAGE_HEIGHT - top },
    end: { x: x + width, y: PAGE_HEIGHT - top },
    color,
    thickness,
  });
}