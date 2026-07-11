// Checks on the site's own JavaScript and the contact form contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { join } from 'node:path';
import { ROOT, read, exists } from './helpers.mjs';

const OWN_SCRIPTS = ['js/main.js', 'mail/contact.js'];

test('site JavaScript files exist', () => {
  for (const s of OWN_SCRIPTS) {
    assert.ok(exists(s), `missing script: ${s}`);
  }
});

test('site JavaScript parses without syntax errors', () => {
  for (const s of OWN_SCRIPTS) {
    const code = read(s);
    // vm.Script throws SyntaxError on malformed source without executing it.
    assert.doesNotThrow(() => new vm.Script(code, { filename: s }), `${s} has a syntax error`);
  }
});

test('main.js wires the core interactive behaviours', () => {
  const code = read('js/main.js');
  assert.match(code, /back-to-top/, 'main.js missing back-to-top handler');
  assert.match(code, /counterUp/, 'main.js missing counter-up init');
  assert.match(code, /owlCarousel/, 'main.js missing carousel init');
});

test('contact.js posts to the contact endpoint and validates the form', () => {
  const code = read('mail/contact.js');
  assert.match(code, /contact\.php/, 'contact.js missing POST target');
  assert.match(code, /jqBootstrapValidation/, 'contact.js missing validation wiring');
  // The four fields the backend expects must all be collected.
  for (const field of ['name', 'email', 'subject', 'message']) {
    assert.match(code, new RegExp(`#${field}\\b`), `contact.js does not read #${field}`);
  }
});

test('contact.html exposes the required form fields and submit button', () => {
  const html = read('contact.html');
  assert.match(html, /id="contactForm"/, 'contact form id missing');
  for (const field of ['name', 'email', 'subject', 'message']) {
    assert.match(html, new RegExp(`id="${field}"`), `contact form missing #${field}`);
  }
  assert.match(html, /id="sendMessageButton"/, 'contact form missing submit button');
  // Every field the backend consumes must be marked required for validation.
  const requiredCount = (html.match(/required="required"/g) || []).length;
  assert.ok(requiredCount >= 4, `expected >=4 required fields, found ${requiredCount}`);
});

test('node can statically check the site scripts (node --check)', () => {
  for (const s of OWN_SCRIPTS) {
    assert.doesNotThrow(
      () => execFileSync(process.execPath, ['--check', join(ROOT, s)], { stdio: 'pipe' }),
      `${s} failed node --check`,
    );
  }
});
