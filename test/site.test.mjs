import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { render } from '../scripts/build.mjs';
import { preview } from '../scripts/preview.mjs';

test('self-contained page, matching script hashes, all nine navigation views', () => {
  const html = render();
  assert.equal(render(), html);
  assert.equal(html.match(/<button data-mode=/g).length,9);
  assert.equal(html.match(/url\(data:image\/webp;base64,/g).length,11);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|<iframe|url\(['"]?https?:/i);
  assert.ok(html.includes("connect-src 'none'"));
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g));
  assert.equal(scripts.length,2);
  for (const [,script] of scripts) {
    assert.ok(html.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  }
});

test('local development server serves only the page and accepts no form posts', async t => {
  const server=preview(true).listen(0,'127.0.0.1');
  t.after(() => server.close());
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  assert.equal(await (await fetch(url)).text(), render());
  assert.equal((await fetch(url+'/index.html',{method:'HEAD'})).status,200);
  assert.equal((await fetch(url+'/package.json')).status,404);
  assert.equal((await fetch(url+'/',{method:'POST'})).status,405);
});
