// Structural checks on the shipped HTML pages: they exist, carry the brand,
// expose the shared navigation, and load the site's own JavaScript.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, read, exists, attrValues, isLocalAsset } from './helpers.mjs';

test('all expected pages exist on disk', () => {
  for (const page of PAGES) {
    assert.ok(exists(page), `missing page: ${page}`);
  }
});

test('every page has a non-empty <title> that mentions the brand', () => {
  for (const page of PAGES) {
    const html = read(page);
    const m = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(m, `${page} has no <title>`);
    assert.ok(m[1].trim().length > 0, `${page} title is empty`);
    assert.match(m[1], /ApplyToCollege/i, `${page} title missing brand: ${m[1]}`);
  }
});

test('every page declares a UTF-8 charset and responsive viewport', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<meta[^>]+charset/i, `${page} missing charset meta`);
    assert.match(html, /name="viewport"/i, `${page} missing viewport meta`);
  }
});

test('every page links to all other core pages via the shared navbar', () => {
  const navTargets = ['index.html', 'about.html', 'service.html', 'blog.html', 'contact.html'];
  for (const page of PAGES) {
    const hrefs = new Set(attrValues(read(page), 'href'));
    for (const target of navTargets) {
      assert.ok(hrefs.has(target), `${page} navbar missing link to ${target}`);
    }
  }
});

test('every page loads the site JavaScript bundle (js/main.js)', () => {
  for (const page of PAGES) {
    const srcs = attrValues(read(page), 'src');
    assert.ok(
      srcs.some((s) => s.includes('js/main.js')),
      `${page} does not load js/main.js`,
    );
  }
});

test('every page includes a back-to-top control wired in main.js', () => {
  for (const page of PAGES) {
    assert.match(read(page), /back-to-top/, `${page} missing .back-to-top element`);
  }
});

test('no page references the original DotCom template brand in visible copy', () => {
  // The site was rebranded away from the free "DotCom" template.
  for (const page of PAGES) {
    const html = read(page);
    assert.doesNotMatch(html, /<title>[^<]*DotCom/i, `${page} still shows DotCom in <title>`);
  }
});

test('local asset references are well-formed (no accidental absolute filesystem paths)', () => {
  for (const page of PAGES) {
    const html = read(page);
    const refs = [...attrValues(html, 'src'), ...attrValues(html, 'href')].filter(isLocalAsset);
    for (const ref of refs) {
      assert.ok(!ref.startsWith('/Users'), `${page} references absolute local path: ${ref}`);
      assert.ok(!ref.includes('\\'), `${page} uses backslash in path: ${ref}`);
    }
  }
});
