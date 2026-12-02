const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script id="github-pages-redirect">([\s\S]*?)<\/script>/);
assert.ok(script, 'GitHub Pages redirect script must exist');
const target = 'https://script.google.com/macros/s/AKfycbxKams2HS3MI_EHPXtdAb-krjeOn0bph2UdAna6nK7gHHGkNf56NIw_BW3O9d0fyIjn/exec';

function redirect(hostname, pathname, hash = '') {
  let destination;
  const location = { hostname, pathname, hash, replace(value) { destination = value; } };
  vm.runInNewContext(script[1], { window: { location } });
  return destination;
}

test('GitHub Pages opens the Apps Script deployment and retains the menu fragment', () => {
  assert.equal(redirect('omyardiana135-sudo.github.io', '/wms-spk-apps/'), target);
  assert.equal(redirect('omyardiana135-sudo.github.io', '/wms-spk-apps/index.html', '#menu=account'), target + '#menu=account');
});

test('Apps Script and unrelated pages are not redirected', () => {
  assert.equal(redirect('script.googleusercontent.com', '/userCodeAppPanel'), undefined);
  assert.equal(redirect('localhost', '/wms-spk-apps/'), undefined);
  assert.equal(redirect('omyardiana135-sudo.github.io', '/another-app/'), undefined);
});
