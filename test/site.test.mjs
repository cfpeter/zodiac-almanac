import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { render } from '../scripts/build.mjs';
import { preview } from '../scripts/preview.mjs';

test('self-contained page, matching script hashes, three dashboard and nine full views', () => {
  const html = render();
  assert.equal(render(), html);
  assert.equal(html.match(/<button data-mode=/g).length,12);
  assert.equal(html.match(/url\(data:image\/webp;base64,/g).length,11);
  assert.equal(html.match(/url\(data:image\/png;base64,/g).length,1);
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

test('section takeaways precede each reading and optional sky tools', () => {
  const html = render();
  const at = id => html.indexOf('id="' + id + '"');
  for (const id of ['planner','birthView','eventsView','jungView','dashboard','allsigns','legacy']) {
    assert.ok(at('sectionBrief') < at(id) && at(id) < at('skyShelf'), id);
  }
  assert.ok(at('plTable') < at('plDay') && at('plDay') < at('plSummary'));
  assert.ok(at('skyShelf') < at('plReturn') && at('plReturn') < at('spaceMap'));
  for (const id of ['spaceMap','placements','readingDetails','planetList','eventDetails','birthCross']) {
    assert.match(html, new RegExp('<details [^>]*id="' + id + '"[^>]*>'));
    assert.equal(html.split('id="' + id + '"').length, 2, id);
  }
});

test('the business planner is on the simple dashboard and Compatibility is in Full Almanac',()=>{
 const [simple,full]=render().split('<div id="classic" hidden>');
 const buttons=part=>[...part.match(/<nav[^>]*>(.*?)<\/nav>/s)[1].matchAll(/<button [^>]*>([^<]+)<\/button>/g)].map(m=>m[1]);
 assert.deepEqual(buttons(simple),['Today','Birth chart','Opportunities','Full almanac ↗']);
 assert.ok(buttons(full).includes('Compatibility'));
 assert.ok(buttons(full).includes('Pair signs'));
 assert.ok(!buttons(full).includes('Opportunities'));
 assert.equal(full.split('id="planner"').length,2);
 assert.equal(full.split('id="compatibility"').length,2);
});
