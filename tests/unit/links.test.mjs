// Asset integrity: every local src/href a page references must resolve to a
// real file in the repo. Catches broken images, dead stylesheets, moved scripts,
// and internal navigation pointing at pages that no longer exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, read, exists, attrValues, isLocalAsset } from './helpers.mjs';

function cleanRef(ref) {
  // Drop query string and fragment before resolving on disk.
  return ref.split('#')[0].split('?')[0];
}

for (const page of PAGES) {
  test(`${page}: all local asset references resolve to existing files`, () => {
    const html = read(page);
    const refs = [...attrValues(html, 'src'), ...attrValues(html, 'href')]
      .filter(isLocalAsset)
      .map(cleanRef)
      .filter((r) => r.length > 0);

    const broken = [];
    for (const ref of new Set(refs)) {
      if (!exists(ref)) broken.push(ref);
    }
    assert.deepEqual(broken, [], `${page} has broken local references: ${broken.join(', ')}`);
  });
}

test('every local page-to-page link targets a known page', () => {
  for (const page of PAGES) {
    const hrefs = attrValues(read(page), 'href')
      .filter(isLocalAsset)
      .map(cleanRef)
      .filter((h) => h.endsWith('.html'));
    for (const href of hrefs) {
      assert.ok(exists(href), `${page} links to non-existent page: ${href}`);
    }
  }
});
