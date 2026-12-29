import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {engineSource,modelSource} from '../scripts/build.mjs';
const {skyAt}=runInNewContext(engineSource()+'\nconst A=Astronomy;\n'+modelSource()+'\n({skyAt})',{setTimeout,Date});
test('equinox sky puts the noon Sun overhead near the equator and below at midnight',()=>{
 const noon=skyAt(new Date('2026-03-20T12:00Z'),0,0);
 const night=skyAt(new Date('2026-03-21T00:00Z'),0,0);
 assert.ok(noon.objects[0].altitude>85);
 assert.ok(night.objects[0].altitude< -85);
 assert.equal(noon.objects.filter(o=>o.star).length,8);
 for(const o of noon.objects){
  assert.ok(Math.abs(Math.hypot(o.x,o.y)-(1-o.altitude/90))<1e-8);
  assert.ok(o.azimuth>=0&&o.azimuth<360)
 }
});
test('location changes the horizon while time controls lunar illumination and phase',()=>{
 const t=new Date('2026-12-29T01:42Z');
 const la=skyAt(t,34,-118), london=skyAt(t,51,0);
 assert.notEqual(la.objects[4].altitude,london.objects[4].altitude);
 assert.equal(la.lit,london.lit);
 assert.ok(la.lit>0&&la.lit<100);
 assert.ok(+la.nextDate>+t&&la.nextDate-t<9*86400000);
 assert.equal(la.nextName,'Last quarter');
 assert.notEqual(la.lit,skyAt(new Date(+t+86400000),34,-118).lit)
});
