import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { engineSource, modelSource } from '../scripts/build.mjs';

const {
  choices, parts, civilResolver, coords, untimed, natalFor, plDates, cnMatch,
  awSearch, position, bodies, signs, plGoals, plRead, plRuns, plNearest
} = runInNewContext(engineSource() + '\nconst A=Astronomy;\n' + modelSource() +
    '\n({choices,parts,civilResolver,coords,untimed,natalFor,plDates,cnMatch,awSearch,' +
    'position,bodies,signs,plGoals,plRead,plRuns,plNearest})', { setTimeout });

test('Los Angeles DST gap, overlap and daily sampling', () => {
  assert.equal(choices('2026-03-08','02:30').length, 0);
  const repeat = choices('2026-11-01','01:30');
  assert.deepEqual(Array.from(repeat), [Date.UTC(2026,10,1,8,30), Date.UTC(2026,10,1,9,30)]);
  const days = plDates(Date.UTC(2026,2,7,10,30), 3);
  assert.deepEqual(Array.from(days, d => parts(d.t).time), ['02:30','03:30','02:30']);
  assert.equal(plDates(repeat[1],1)[0].t, repeat[1]);
});

test('birth inputs with unknown time, unknown place and high latitudes', () => {
  assert.equal(civilResolver('2026-03-08','America/Los_Angeles','')(150).length,0);
  assert.equal(civilResolver('2026-11-01','America/Los_Angeles','')(90).length,2);
  const unknown = untimed(civilResolver('2000-01-01','UTC',''));
  assert.equal(unknown.ps, undefined);
  assert.equal(unknown.possible.length, 10);
  assert.throws(() => coords('91','30'));
  const when = Date.UTC(2000,0,1,12);
  for (const location of [null, [70,20], [-70,20]]) {
    const chart = natalFor(when,location);
    assert.equal(chart.rising,null);
    assert.equal(chart.houseBase,null);
  }
  assert.equal(natalFor(when,[51.4779,0]).ps[0].s,9);
});

test('a sign alone never creates an exact contact', () => {
  assert.equal(cnMatch(359,0,null,3),null);
  assert.equal(cnMatch(359,0,0,3).orb,1);
  assert.equal(cnMatch(359,0,30,3),null);
  assert.equal(cnMatch(17+17/60,3,15+13/60,3).orb.toFixed(2),'2.07');
});

test('window timing with a synthetic 90° crossing at noon UTC', async () => {
  const start=Date.UTC(2027,0,1), hour=3600000;
  const hits=await awSearch({start,end:start+24*hour,lunar:true,targets:[90],limit:3},
    t=>78+(t-start)/hour,()=>true);
  assert.equal(hits.length,1);
  const [w]=hits;
  for (const [actual,h] of [[w.from,9],[w.exact[0],12],[w.until,15]]) {
    assert.ok(Math.abs(actual-(start+h*hour))<10);
  }
});

test('90 days across all 12 signs, six activities and one timed chart', () => {
const ds=plDates(Date.parse('2027-01-04T18:00Z'),90);
const t=Date.parse('2000-01-01T00:00Z'),nat=bodies.map((_,i)=>position(i,t));
function hit(x,y){
 const z=Math.abs(x-y),ang=z>180?360-z:z;
 for(let [a,v] of [[0,0],[60,1],[90,-1],[120,1],[180,-1]]) if(Math.abs(ang-a)<=3) return {orb:Math.abs(ang-a),v,target:a};
}
let n=0,runs=0;
for(const d of ds)for(const [i,p] of d.ps.entries())assert.equal(p.x,position(i,d.t).x);
for(const birth of [null,nat])for(const s of (birth?[nat[0].s]:signs.map((_,i)=>i))){
 const days=ds.map(({ps})=>({readings:plGoals.map((g,idx)=>{
  const actual=plRead(ps,s,idx,birth),all=[];
  const values=g.ids.map((i,k)=>{
    for(const j of g.ids.slice(k+1)){const m=hit(ps[i].x,ps[j].x);if(m)all.push(m)}
    const close=(birth||[]).map(p=>hit(p.x,ps[i].x)).filter(Boolean).sort((a,b)=>a.orb-b.orb)[0];
    assert.equal(actual.votes[k].natal?.target,close?.target);
    return close?close.v:[1,0,1,-1,1,0,-1,0,1,-1,1,0][(ps[i].s-s+12)%12]
  });
  const pair=all.sort((a,b)=>a.orb-b.orb)[0];if(pair)values.push(pair.v);
  assert.equal(pair?.target,actual.pair?.target);
  const count=values.filter(x=>x>0).length,sum=values.reduce((a,b)=>a+b,0);
  assert.equal(actual.label,sum<0?2:sum>0&&count>=2?0:1);
  n++;return actual
 })}));
 plGoals.forEach((g,i)=>{
  const marks=days.map(d=>d.readings[i].label).join('');
  plRuns(days,i).forEach((r,j)=>{
   const seq=Array.from(marks.matchAll(new RegExp(j+'+','g'))).sort((a,b)=>b[0].length-a[0].length);
   assert.equal(r.size,seq[0]?.[0]?.length||0);
   assert.equal(r.from,seq[0]?.index??-1);
   assert.equal(r.count,marks.split(String(j)).length-1);
   runs++;
  })
 })
}
for(const [a,b,k] of [[359,2,0],[2,65,60],[2,65.01,undefined],[17+17/60,105+13/60,90],[0,117,120],[2,185,180]]){
 const x=plNearest(0,[{x:a}],[{x:b}],[0]);assert.equal(x?.target,k);
 if(k===90)assert.equal(x.orb.toFixed(2),'2.07')
}
assert.equal(n, 7020);
assert.equal(runs, 234);
});
