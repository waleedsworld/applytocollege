import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

// Every top-level HTML page shipped by the site.
export const PAGES = [
  'index.html',
  'about.html',
  'service.html',
  'pricing.html',
  'blog.html',
  'single.html',
  'contact.html',
];

export function read(relPath) {
  return readFileSync(join(ROOT, relPath), 'utf8');
}

export function exists(relPath) {
  return existsSync(join(ROOT, relPath));
}

// Extract the values of a given HTML attribute across a document, e.g. src/href.
export function attrValues(html, attr) {
  const re = new RegExp(`${attr}\\s*=\\s*"([^"]*)"`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null) out.push(m[1]);
  return out;
}

// Keep only references that point at local files (skip CDN, mailto, anchors, tel).
export function isLocalAsset(ref) {
  if (!ref) return false;
  if (/^(https?:)?\/\//i.test(ref)) return false; // absolute / protocol-relative URL
  if (/^(mailto:|tel:|javascript:|data:)/i.test(ref)) return false;
  if (ref.startsWith('#')) return false;
  return true;
}
