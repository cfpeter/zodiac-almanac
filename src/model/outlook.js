// Calendar arithmetic in the device zone. Clamp month ends before splitting a plan.
function shiftDate(date,days=0,months=0){
 const y=date.getFullYear(),m=date.getMonth()+months;
 return new Date(y,m,Math.min(date.getDate(),new Date(y,m+1,0).getDate())+days,12)
}
const skyCache=new Map();
function dailySky(date){
 const t=+shiftDate(date);
 if(!skyCache.has(t))skyCache.set(t,plBodies.map(i=>plPosition(i,t)));
 return skyCache.get(t)
}
// A smooth symbolic scale for ease, tension and emphasis around major angles.
function signals(x,y){
 const angle=Math.abs(diff(x,y));
 const strength=a=>Math.round(90*Math.exp(-(((angle-a)/24)**2)));
 return [Math.max(strength(60),strength(120)),Math.max(strength(90),strength(180)),strength(0)]
}
const strongest=values=>values.indexOf(Math.max(...values));

function outlook(date,s,natal){
 const sky=dailySky(date);
 const readings=sky.map((p,i)=>{
  const target=natal?natal[i].x:s*30+15;
  const own=signals(p.x,target);
  const moon=signals(sky[1].x,natal?natal[i].x:target);
  return own.map((v,j)=>Math.round(10+.65*v+.35*moon[j]))
 });
 const scores=[0,1,2].map(j=>Math.round(readings.reduce((sum,row)=>sum+row[j],0)/readings.length));
 const strengths=lifeScores(readings);
 return {date,sign:s,sky,scores,kind:strongest(scores),strengths,life:strengths.map(strongest),
  topic:houseIndex(sky[1].s,s)}
}
function forecastPlan(start,months,natal){
 const used=new Set();
 const periods=[];
 for(let quarter=0,from=start;quarter<4;quarter++){
  const end=shiftDate(start,0,months);
  const length=Math.round((end-start)/oneDay);
  const until=months===12?shiftDate(start,0,(quarter+1)*3):shiftDate(start,Math.round(length*(quarter+1)/4));
  const days=[];
  for(let d=from;d<until;d=shiftDate(d,1))days.push(outlook(d,natal[0].s,natal));
  const totals=[0,1,2].map(j=>days.reduce((sum,d)=>sum+d.scores[j],0));
  const kind=strongest(totals);
  // Highlight different areas of life when several dates fit the theme.
  const ranked=days.toSorted((a,b)=>b.scores[kind]-a.scores[kind]);
  const peak=ranked.find(d=>!used.has(d.topic))||ranked[0];
  used.add(peak.topic);
  periods.push({from,last:days.at(-1).date,kind,peak});
  from=until
 }
 return periods
}
function matchesFor(s,start,months){
 const samples=[];
 for(let d=start;d<shiftDate(start,0,months);d=shiftDate(d,1)){
  const sky=dailySky(d);
  samples.push({d,values:signs.map((_,i)=>[2,3].reduce((a,k)=>{
   const [easy,hard,focus]=signals(sky[k].x,30*i+15);
   return a+easy-hard+focus/2
  },0))})
 }
 return signs.map((name,i)=>{
  const gap=dist(s,i);
  const base=[55,25,80,35,90,20,50][gap];
  const days=samples.map(({d,values})=>({d,value:Math.min(values[s],values[i])}));
  const peak=days.reduce((a,b)=>a.value>b.value?a:b,{value:-Infinity});
  const average=days.reduce((sum,x)=>sum+x.value,0)/(days.length||1);
  return {name,i,gap,peak,score:base+average+(months && i===timedTrine(s)?5:0)}
 }).sort((a,b)=>b.score-a.score)
}
// Preserve the existing five-point trine adjustment only in timed rankings.
function timedTrine(s){
 return (s+(s%3===1?8:4))%12
}

// Use the same chart-relative daily readings as Today, over a local calendar period.
function chartPeriod(date,unit,natal){
 const year=date.getFullYear(),annual=unit==='year';
 const first=new Date(year,annual?0:date.getMonth(),1,12);
 const end=shiftDate(first,0,annual?12:1);
 const days=[];
 for(let d=first;d<end;d=shiftDate(d,1))days.push(outlook(d,natal[0].s,natal));
 const areas=lifeAreas.map((_,i)=>periodThemes(days,i));
 return {first,last:days.at(-1).date,total:days.length,areas}
}
function oppositeSign(s){return (s+6)%12}

// Primary day and night rulers from the Dorothean triplicity table (OPA,
// September 2023, Table 1). Include both without assigning a birth sect.
// Counting cross-links is an app heuristic, not a traditional predictive score.
const elementRulers=[['Sun','Jupiter'],['Venus','Moon'],['Saturn','Mercury'],['Venus','Mars']];
function rulerLinks(s,i){
 return [[s,i],[i,s]].filter(([a,b])=>elementRulers[b%4].includes(bodies[ruling[a]]))
}
function traditionalSuggestions(s){
 const candidates=signs.map((_,i)=>i).filter(i=>activeTone(s,i)===0);
 const links=candidates.map(i=>rulerLinks(s,i).length);
 const top=Math.max(...links);
 return candidates.filter((i,k)=>links[k]===top)
}
function pairingGroups(s,start,months){
 const matches=matchesFor(s,start,months);
 const opposite=oppositeSign(s),ids=traditionalSuggestions(s);
 return {
  featured:ids.map(i=>matches.find(m=>m.i===i)),
  opposite:matches.find(m=>m.i===opposite),
  others:matches.filter(m=>m.i!==opposite&&!ids.includes(m.i))
 }
}
