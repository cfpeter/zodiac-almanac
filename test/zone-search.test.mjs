import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {read} from '../scripts/build.mjs';

const {rows,filterZones,civilResolver}=runInNewContext([
 read('model/astronomy.js'),read('model/birth.js'),read('app/places.js'),read('app/zone-search.js'),
 "const localZone='America/Los_Angeles'; ({rows:zoneIndex(),filterZones,civilResolver})"
].join('\n'));
const find=query=>Array.from(filterZones(rows,query),r=>r.id);

test('search countries, aliases and cities without losing regional choices',()=>{
 assert.deepEqual(find('Armenia'),['Asia/Yerevan']);
 assert.deepEqual(find('UK'),['Europe/London']);
 assert.deepEqual(find('São Paulo'),['America/Sao_Paulo']);
 assert.deepEqual(find('America/New_York'),['America/New_York']);
 assert.deepEqual(find('unknownzzz'),[]);
 assert.ok(find('India').includes('Asia/Kolkata'));
 for(const query of ['United States','USA','US']){
  assert.ok(find(query).includes('America/New_York'));
  assert.ok(find(query).includes('America/Los_Angeles'))
 }
});
test('a regional search result resolves a historical birth time using its zone',()=>{
 const [id]=find('yerevan');
 assert.equal(civilResolver('2000-01-01',id)(720)[0].t,Date.UTC(2000,0,1,8));
 assert.equal(civilResolver('2024-03-10',find('Los Angeles')[0])(150).length,0)
});
