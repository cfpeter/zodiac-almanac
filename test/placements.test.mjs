import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {engineSource,modelSource,read} from '../scripts/build.mjs';
const {natalFor,placementReading,placementCards,signs,bodies}=runInNewContext([
 engineSource(),'const A=Astronomy;',modelSource(),read('app/placement-cards.js'),
 '({natalFor,placementReading,placementCards,signs,bodies})'
].join('\n'),{setTimeout});
const ids=[0,1,3];
test('one calculated sign still yields three distinct roles and reflections',()=>{
 const ps=natalFor(Date.UTC(1993,2,23,12),null).ps;
 const cards=ids.map(i=>placementReading(i,ps[i]));
 assert.ok(ids.every(i=>ps[i].s===0));
 for(const key of ['label','strength','reflection','role','position','tradition']){
  assert.equal(new Set(cards.map(c=>c[key])).size,3)
 }
 assert.match(cards[2].position,/Venus.*Aries/);
 assert.match(cards[2].tradition,/Taurus and Libra.*Mars/);
 assert.doesNotMatch(cards[2].strength,/Libra|match/);
 assert.doesNotMatch(placementCards(ps),/undefined|NaN/);
});
test('all signs use the measured placement, separately from rulership',()=>{
 const seen=new Set();
 for(let d=0;d<730&&seen.size<36;d+=2){
  const ps=natalFor(Date.UTC(2000,0,d+1,12),null).ps;
  for(const i of ids){
   const p=ps[i],r=placementReading(i,p);
   assert.ok(r.position.includes(signs[p.s])&&r.position.includes(p.deg)&&r.position.includes(bodies[i]));
   assert.ok(r.strength&&r.reflection&&r.role);
   seen.add(r.strength)
  }
 }
 assert.equal(seen.size,36);
});
test('missing or uncertain placements do not create readings or degrees',()=>{
 for(const i of ids)for(const p of [undefined,null,{s:0},{s:2,x:NaN,deg:'0°'}])assert.equal(placementReading(i,p),null);
 assert.doesNotMatch(placementCards(null),/°|undefined|rulership|Aries/);
});
