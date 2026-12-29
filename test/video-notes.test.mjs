import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {engineSource,modelSource,read,render} from '../scripts/build.mjs';

// Exercise the same selectors and readings as the manual study panel.
const fields={};
const $=s=>fields[s]??={value:0};
const api=runInNewContext([
 engineSource(),'const A=Astronomy;',modelSource(),read('app/reflection.js').split('const shadowNav=')[0],
 read('app/meanings.js'),'studySetup();',
 '({elementPair,moonDetail,rxInfo,lensInfo,emptyTwelfth,learnedHouse,videoKeys,videoPluto,videoRising,shadowStories,signs,bodies,ruling})'
].join('\n'),{$,all:()=>[$('#studyPlanet')],opt:()=>'',glyph:()=>''});
const study=(name,i)=>{$('#'+name).value=i;$('#studyPlanet').onchange()};
const recorded=s=>s.includes('Sky Man Astrology');
test('manual examples separate five recorded Node houses from seven extensions and include Pluto 8',()=>{
 for(let h=0;h<12;h++){
  study('nodeHouse',h);
  assert.equal(recorded($('#nodeOutput').innerHTML),h<5);
  assert.match($('#nodeOutput').innerHTML,new RegExp('Opposite house '+((h+6)%12+1)+' ·'));
  study('plutoHouse',h);
  assert.ok($('#plutoOutput').innerHTML.includes(api.videoPluto[h]));
  assert.ok(api.learnedHouse(9,h,true).includes(api.videoPluto[h]));
  assert.equal(recorded(api.learnedHouse(9,h,false)),false);
 }
 assert.equal(api.videoPluto[7],'Emotional defenses');
 assert.doesNotMatch(render(),/Pluto house 8|Almanac extension for house 8/);
});
test('all signs preserve shadow pairs and rising lenses, nine Moon readings and four element combinations',()=>{
 assert.equal(api.shadowStories.length,12);
 assert.equal(new Set(api.videoRising).size,12);
 for(let s=0;s<12;s++){
  assert.ok(api.lensInfo(s,0).includes(api.videoRising[s]));
  assert.equal(recorded(api.moonDetail(s)),s%4!==3);
  assert.doesNotMatch(api.moonDetail(s),/undefined/);
  for(let b=0;b<12;b++){
   const pair=[s%4,b%4].sort().join('');
   assert.equal(recorded(api.elementPair(s,b)),['01','03','12','23'].includes(pair))
  }
 }
});
test('empty house ruler is conditional, each planet has a key and six natal retrogrades have examples',()=>{
 for(let s=0;s<12;s++){
  const ruler=api.ruling[(s+11)%12];
  assert.ok(api.emptyTwelfth(s,false).includes(api.bodies[ruler]));
  assert.ok(api.emptyTwelfth(s,false).includes(api.videoKeys[ruler].toLowerCase()));
  assert.equal(api.emptyTwelfth(s,true),'')
 }
 assert.equal(api.emptyTwelfth(null,false),'');
 assert.equal(api.learnedHouse(9,null,true),'');
 for(let i=0;i<10;i++){
  assert.ok(api.learnedHouse(i,11,true).includes(api.videoKeys[i]));
  if(i>=2){
   assert.equal(recorded(api.rxInfo(i,true)),[2,3,4,5,6,9].includes(i));
   assert.equal(recorded(api.rxInfo(i,false)),false)
  }
 }
});
