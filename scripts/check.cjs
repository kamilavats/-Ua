const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const website = path.resolve(__dirname, '../public');
const html = fs.readFileSync(path.join(website, 'index.html'), 'utf8');
assert.match(html, /<html lang="uk"/);
assert.match(html, /name="viewport"/);
assert.match(html, /id="heroVideo"/);
assert.match(html, /hl=uk&amp;gl=ua/);
const references = new Set([...html.matchAll(/\b(?:src|href|poster)="([^"#]+)"/g)].map(match => match[1]));
for (const ref of references) {
  if (/^(?:[a-z]+:|\/\/)/i.test(ref)) continue;
  const local = path.resolve(website, ref);
  assert.ok(local.startsWith(website + path.sep), ref);
  assert.ok(fs.statSync(local).isFile(), ref);
  if (ref.endsWith('.js') && !ref.startsWith('assets/vendor/')) execFileSync(process.execPath, ['--check', local]);
}
for (const [, source] of html.matchAll(/<script>([\s\S]+?)<\/script>/g)) {
  execFileSync(process.execPath, ['--check'], {input:source});
}
console.log('HTML, локальні посилання та синтаксис JavaScript перевірено');
