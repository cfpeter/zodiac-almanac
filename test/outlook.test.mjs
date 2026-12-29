import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {engineSource,modelSource} from '../scripts/build.mjs';
const {outlook,forecastPlan,matchesFor,shiftDate,natalFor,chartPeriod,oppositeSign,pairingGroups,signs,rulerLinks}=runInNewContext(
 engineSource()+'\nconst A=Astronomy;\n'+modelSource()+
 '\n({outlook,forecastPlan,matchesFor,shiftDate,natalFor,chartPeriod,oppositeSign,pairingGroups,signs,rulerLinks})',{setTimeout});
const start=new Date(2028,0,31,12);
test('eight daily readings for every sign with bounded strengths and eight areas',()=>{
 for(let i=0;i<12;i++){
  const days=Array.from({length:8},(_,k)=>outlook(shiftDate(start,k),i));
  assert.ok(new Set(days.map(d=>d.scores.join())).size>1);
  for(const d of days){
   assert.equal(d.life.length,8);
   assert.ok(d.scores.every(v=>v>=0&&v<=100));
   assert.equal(d.scores[d.kind],Math.max(...d.scores));
  }
 }
});
test('chart plans cover complete rolling periods from month end',()=>{
 const ps=natalFor(Date.UTC(1990,3,5,18),null).ps;
 for(const n of [1,2,12]){
  const plan=forecastPlan(start,n,ps);
  assert.equal(plan.length,4);
  let next=start;
  for(const {from,last,peak} of plan){
   assert.equal(+from,+next);
   assert.ok(peak.date>=from&&peak.date<=last);
   next=shiftDate(last,1);
  }
  assert.equal(+next,+shiftDate(start,0,n));
  assert.ok(new Set(plan.map(d=>d.peak.topic)).size>=3)
 }
 assert.equal(shiftDate(start,0,1).getDate(),29);
 assert.notDeepEqual(outlook(start,0,ps).scores,outlook(start,0).scores)
});
test('lasting matches and all forecast horizons',()=>{
 assert.deepEqual(Array.from(matchesFor(0,start,0).slice(0,2),m=>m.name),['Leo','Sagittarius']);
 for(const n of [1,2,3,12]){
  const matches=matchesFor(0,start,n);
  assert.equal(new Set(matches.map(m=>m.name)).size,12);
  assert.ok(matches.every(m=>m.peak.d>=start&&m.peak.d<shiftDate(start,0,n)))
 }
});
test('undated same-element options are equally weighted and independent of the current date',()=>{
 for(let s=0;s<12;s++){
  const ranked=matchesFor(s,start,0);
  assert.deepEqual(Array.from(ranked.slice(0,2),m=>m.gap),[4,4]);
  assert.equal(ranked[0].score,ranked[1].score);
  assert.deepEqual(ranked,matchesFor(s,shiftDate(start,0,12),0))
 }
});
test('calendar readings count the actual daily natal themes, including leap day',()=>{
 const ps=natalFor(Date.UTC(1990,3,5,18),null).ps;
 const date=new Date(2028,1,16,12);
 for(const [unit,total] of [['month',29],['year',366]]){
  const result=chartPeriod(date,unit,ps);
  assert.equal(result.total,total);
  assert.equal(result.first.getDate(),1);
  assert.equal(result.first.getMonth(),unit==='month'?1:0);
  assert.equal(result.last.getDate(),unit==='month'?29:31);
  const counts=Array.from({length:8},()=>[0,0,0]);
  for(let i=0;i<total;i++){
   outlook(shiftDate(result.first,i),ps[0].s,ps).life.forEach((kind,k)=>counts[k][kind]++)
  }
  assert.equal(result.areas.length,8);
  result.areas.forEach(({tied,count},i)=>{
   assert.equal(count,Math.max(...counts[i]));
   assert.deepEqual(Array.from(tied),[0,1,2].filter(k=>counts[i][k]===count))
  });
 }
 const second=natalFor(Date.UTC(1985,3,5,18),null).ps;
 assert.equal(ps[0].s,second[0].s);
 assert.notDeepEqual(chartPeriod(date,'month',ps).areas,chartPeriod(date,'month',second).areas)
});
test('opposite signs are reciprocal and distinct from the selected sign',()=>{
 for(let s=0;s<12;s++){
  const other=oppositeSign(s);
  assert.equal(Math.abs(other-s),6);
  assert.equal(oppositeSign(other),s);
  assert.notEqual(s,other)
 }
});
test('traditional and opposite cards cover all six axes both ways',()=>{

 const pairs=[['Aries','Libra'],['Taurus','Scorpio'],['Gemini','Sagittarius'],
  ['Cancer','Capricorn'],['Leo','Aquarius'],['Virgo','Pisces']];
 for(const [a,b] of pairs){
  for(const [name,opposite] of [[a,b],[b,a]]){
   const s=signs.indexOf(name);
   assert.equal(signs[oppositeSign(s)],opposite);
   const cards=pairingGroups(s,start,0);
   assert.ok(cards.others.some(m=>m.name===name));
   assert.equal(cards.opposite.name,opposite);
  }
 }
});

test('all periods preserve each pairing and every top tie across both aspect types',()=>{
 const expected=['Leo Sagittarius','Cancer','Aquarius','Taurus','Sagittarius','Taurus Cancer',
  'Gemini Aquarius','Cancer Pisces','Leo','Taurus','Gemini','Taurus Scorpio'];
 for(const period of [0,1,2,3,12])for(let s=0;s<12;s++){
  const {featured,opposite,others}=pairingGroups(s,start,period);
  assert.equal(featured.map(m=>m.name).join(' '),expected[s]);
  assert.equal(opposite.i,(s+6)%12);
  assert.ok(others.some(m=>m.i===s));
  const highest=Math.max(...[2,4,8,10].map(k=>rulerLinks(s,(s+k)%12).length));
  for(const m of featured){
   assert.ok([2,4].includes(m.gap));
   assert.equal(rulerLinks(s,m.i).length,highest)
  }
  assert.ok(others.filter(m=>[2,4].includes(m.gap)).every(m=>rulerLinks(s,m.i).length<highest));
  const complete=[...featured,opposite,...others].sort((a,b)=>a.i-b.i);
  assert.deepEqual(complete.map(m=>m.name),Array.from(signs));
  if(period)assert.deepEqual(complete,Array.from(matchesFor(s,start,period)).sort((a,b)=>a.i-b.i));
 }
});
test('Leo and Sagittarius have reciprocal Sun and Jupiter links, Aquarius is opposite Leo',()=>{
 assert.deepEqual(Array.from(rulerLinks(4,8),pair=>Array.from(pair)),[[4,8],[8,4]]);
 assert.equal(signs[oppositeSign(4)],'Aquarius')
});
