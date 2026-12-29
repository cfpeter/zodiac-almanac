import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {engineSource,modelSource,read} from '../scripts/build.mjs';

const api=runInNewContext([engineSource(),'const A=Astronomy;',modelSource(),read('app/life.js'),
 '({lifeAreas,outlook,signals,chartPeriod,periodThemes,recordedInstant,natalFor,reflections,themesByArea})'].join('\n'),{Date,setTimeout});
const sample=api.natalFor(Date.UTC(1990,3,5,17,30),null).ps;
const day=new Date(2028,1,29,12);
test('all life areas follow the original Moon weighting, with distinct personal and sign references',()=>{
 const expected={Life:[0],Relationships:[2,6],Love:[3,4],Friendship:[2,5],Money:[2],Health:[6],Business:[5],Happiness:[3]};
 for(const ps of [null,sample]){
  const result=api.outlook(day,0,ps);
  assert.equal(api.lifeAreas.length,8);
  for(const [index,{name,ids}] of api.lifeAreas.entries()){
   assert.deepEqual([...ids],expected[name]);
   assert.equal(api.reflections[name].length,3);
   for(const [k,value] of result.strengths[index].entries()){
    const scores=expected[name].map(i=>{
     const ref=ps?ps[i].x:15;
     return Math.round(10+.65*api.signals(result.sky[i].x,ref)[k]+.35*api.signals(result.sky[1].x,ref)[k])
    });
    assert.equal(value,scores.reduce((a,b)=>a+b)/scores.length);
    for(const unit of api.reflections[name])assert.ok(unit[k].length>0);
    assert.ok(api.themesByArea[name][k])
   }
  }
 }
 assert.notDeepEqual(api.outlook(day,0).strengths,api.outlook(day,0,sample).strengths)
});
test('unknown, skipped and repeated birth times never use a guessed instant',()=>{
 for(const args of [['','12:00','UTC'],['2000-01-01','','UTC'],['2000-01-01','12:00',''],['2001-02-29','12:00','UTC'],['2024-03-10','02:30','America/Los_Angeles']]){
  assert.throws(()=>api.recordedInstant(...args))
 }
 const args=['2024-11-03','01:30','America/Los_Angeles'];
 const options=api.recordedInstant(...args).choices;
 assert.equal(options.length,2);
 for(const [i,c] of options.entries())assert.equal(api.recordedInstant(...args,String(c.t)).t,Date.UTC(2024,10,3,8+i,30));
 assert.equal(api.recordedInstant('2000-01-01','00:00','UTC').t,Date.UTC(2000,0,1))
});
test('monthly and yearly counts and runs stay in bounds across DST and calendar boundaries',()=>{
 for(const [y,m,unit,total] of [[2027,1,'month',28],[2028,1,'month',29],[2026,2,'month',31],[2026,10,'month',30],[2026,11,'year',365],[2028,0,'year',366]]){
  const r=api.chartPeriod(new Date(y,m,1,12),unit,sample);
  assert.equal(r.total,total);
  for(const a of r.areas){
   assert.equal(a.counts.reduce((v,n)=>v+n),total);
   for(const k of a.tied){
    const run=a.runs[k];
    assert.ok(run.start>=r.first&&run.end<=r.last);
    assert.equal(Math.round((run.end-run.start)/86400000)+1,run.length);
    assert.ok(run.length<=a.count)
   }
  }
 }
 const tie=api.periodThemes([0,1,1,0].map((k,date)=>({date,life:[k]})),0);
 assert.deepEqual([...tie.tied],[0,1]);
 assert.equal(tie.runs[1].length,2)
});
