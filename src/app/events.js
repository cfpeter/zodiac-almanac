 const aspectText={
  0:['Conjunction','The two themes come together. What single action could serve both?'],
  60:['Sextile','Look for a small opening. What could you offer or ask for to get things started?'],
  90:['Square','The two themes can compete. Which needs your attention first, and which can wait?'],
  120:['Trine','The two themes can work together. Where could an existing strength make something easier?'],
  180:['Opposition','Look for two different needs. What agreement would give each one room?']
 };
 const needs=['what you want to be known for','how you feel','what you say','what you value in a relationship','how you take action','what you want to learn','what you can commit to','what you’d like to change','what you imagine','what you can control'];
 const lunar=$('#lunar');
 let currentEvents=[],eventIndex=0,eventKey='',dayCrossings=[];
 function scanDay(date){
  const start=choices(date,'00:00')[0];
  if(!Number.isFinite(start))throw Error('day');
  const end=start+oneDay+(parts(start+oneDay).date===date?3600000:parts(start+oneDay).time==='01:00'?-3600000:0);
  const crossings=[],sampleAt=t=>bodies.map((_,i)=>lon(i,t));
  let before=sampleAt(start-1);
  function crossing(i,j,angle,t0,t1){
   const value=v=>diff(v[i]-(j===null?0:v[j]),angle),a0=value(before),a1=value(after);
   if((a0<0)===(a1<0)||Math.abs(a0-a1)>5)return;
   while(t1-t0>1){
    const mid=Math.floor((t1+t0)/2);
    const val=diff(lon(i,mid)-(j===null?0:lon(j,mid)),angle);
    if((val<0)===(a0<0))t0=mid;else t1=mid;
   }
   if(t1>=start&&t1<end)crossings.push({i,j,t:t1,angle:Math.abs(angle),from:Math.floor(before[i]/30),to:Math.floor(after[i]/30)})
  }
  let after;
  for(let t=start-1;t<end;t+=3600000){
   const next=Math.min(t+3600000,end);
   after=sampleAt(next);
   for(let i=0;i<bodies.length;i++){
    if(Math.floor(before[i]/30)!==Math.floor(after[i]/30))crossing(i,null,Math.round(before[i]/30)*30,t,next);
    for(let j=i+1;j<bodies.length;j++)for(const angle of [0,60,-60,90,-90,120,-120,180])crossing(i,j,angle,t,next);
   }
   before=after
  }
  return crossings.sort((x,y)=>x.t-y.t)
 }
 function nearestPair(){
  let pick={gap:361};
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
   if(!lunar.checked&&(i===1||j===1))continue;
   const separation=Math.abs(diff(sky[i].x,sky[j].x));
   for(const angle of [0,60,90,120,180]){
    const gap=Math.abs(separation-angle);if(gap<pick.gap)pick={i,j,angle,t:instant,gap,separation}
   }
  }
  return pick
 }
 const eventLabel=ev=>ev.j===null?bodies[ev.i]+' enters '+signs[ev.to]:bodies[ev.i]+' &amp; '+bodies[ev.j];
 const isNear=ev=>ev.gap!=null;
 const eventSubtitle=ev=>ev.j===null?signs[ev.from]+' → '+signs[ev.to]:(isNear(ev)?'Closest to ':'')+aspectText[ev.angle][0]+' · '+ev.angle+'°';
 function showEvents(a){
  const key=parts(instant).date;
  $('#eventDay').textContent=shortdate(instant)+', '+Number(key.slice(0,4));
  $('#backEvent').disabled=key===day.min;$('#nextEvent').disabled=key===day.max;
  if(eventKey!==key){
   try{dayCrossings=scanDay(key)}catch(err){eventKey='';currentEvents=[];$('#moments').textContent='Unable to scan this date.';$('#eventRead').replaceChildren();$('#eventCompare').replaceChildren();return}
   eventKey=key;eventIndex=-1
  }
  currentEvents=dayCrossings.filter(e=>lunar.checked||e.i!==1&&e.j!==1);
  if(!currentEvents.length)currentEvents=[nearestPair()];
  if(eventIndex<0||eventIndex>=currentEvents.length)eventIndex=Math.max(0,currentEvents.findIndex(e=>e.i!==1&&e.j!==1));
  $('#moments').innerHTML=(isNear(currentEvents[0])?'<p>No exact crossings with these settings. Here’s the nearest angle at the selected time.</p>':'')+currentEvents.map((ev,m)=>'<button data-ev="'+m+'" aria-pressed="'+(eventIndex===m)+'"><span class="evPics">'+pic(ev.i)+(ev.j===null?'':pic(ev.j))+'</span><span><b>'+eventLabel(ev)+'</b><small>'+eventSubtitle(ev)+'</small></span><small>'+clockFmt.format(ev.t)+'</small></button>').join('');
  readEvent(a)
 }
 function readEvent(a){
  const ev=currentEvents[eventIndex],{i,j,t,angle}=ev,ingress=j===null;
  eventBrief(ev,a);
  const objects=ingress?[i]:[i,j];
  const ps=objects.map(u=>position(u,t));
  if(ingress)ps[0].s=ev.to;
  const sectors=ingress?[ev.from,ev.to]:ps.map(p=>p.s);
  const [x,y]=sectors;
  const names=ingress?['Before','After']:objects.map(u=>bodies[u]);
  const primary=activeTone(y,a),otherTone=activeTone(x,a);
  const h=(y-a+12)%12,oldH=(x-a+12)%12;
  const explanation=ingress?'<p><b>'+eventSubtitle(ev)+'</b> · '+bodies[i]+' crosses a sign boundary. This is a change of sign, so there is no two-body angle or orb.</p><p>Try viewing '+themes[i][0].toLowerCase()+' through '+signStyle[x]+', then through '+signStyle[y]+'. Which approach fits the situation now? What might be worth keeping from the other?</p>':aspectReading(i,j,ps,angle,!isNear(ev));
  const common=ingress||x===y;
  const matching=signs.filter((_,z)=>sectors.includes(z)).join(' and ');
  const strong=signs.filter((_,z)=>sectors.some(s=>activeTone(s,z)===1)).join(', ');
  const signPrompt=ingress?'The emphasis shifts from '+areas[oldH][0].toLowerCase()+' to '+areas[h][0].toLowerCase()+'.':common?'Both point to '+areas[h][0].toLowerCase()+'.':'Compare '+areas[oldH][0].toLowerCase()+' with '+areas[h][0].toLowerCase()+'.';
  const suggestion=i===3&&j===4&&angle===0&&a===0&&h===9?'Before volunteering to lead a project, ask your collaborator what they want from it. Agree on who gets credit and who takes the first step.':areas[h][1];
  $('#eventRead').innerHTML='<div class="kicker">'+(isNear(ev)?'Selected time':'Event time')+' · '+human.format(t)+'</div><small>'+cityName(city.value)+' · '+otherTime(t)+'</small><h2>'+eventLabel(ev)+'</h2>'+aspectPositions(objects,ps)+explanation+'<div class="callout"><div class="hrow"><h3>For '+signs[a]+'</h3>'+(ingress?pill(otherTone)+' → '+pill(primary):otherTone===primary?pill(primary):'<span>'+bodies[i]+' '+pill(otherTone)+'</span><span>'+bodies[j]+' '+pill(primary)+'</span>')+'</div><p class="caption">Whole-sign comparison · Solar '+(x===y?'house '+(h+1):'houses '+(oldH+1)+' and '+(h+1))+' counted from '+signs[a]+'.</p><p>'+signPrompt+' '+suggestion+'</p></div><button class="openforecast" id="eventJump">View sky at this time</button>';
  $('#eventRead').insertAdjacentHTML('beforeend','<details class="study"><summary>Explore the placements at this time</summary>'+objects.map((u,n)=>blend(u,ps[n].s,(ps[n].s-a+12)%12,false)+(u===1?moonDetail(ps[n].s):'')+(ps[n].rx?rxInfo(u,false):'')+signFold(ps[n].s)).join('')+'</details>');
  $('#eventJump').onclick=()=>{mode=2;body.value=i;live=false;eventName='';update(t);window.scrollTo(0,0)};
  $('#eventCompare').innerHTML='<h2>Which signs stand out?</h2><p><b>Focus</b> · '+(ingress?signs[y]:matching)+(ingress?' is the new sign.':'.')+' <b>Tension</b> · '+(ingress?signs.filter((_,z)=>activeTone(y,z)===1).join(', '):strong)+'.</p><p class="caption">Select a sign for its example above. Each column compares that Sun sign with the placement shown. These labels describe symbolic themes, not measurable effects.</p><div class="compareGrid"><div class="evRow"><b>Sun sign</b>'+names.map((n,l)=>'<b>'+n+'<small>'+signs[sectors[l]]+'</small></b>').join('')+'</div>'+signs.map((s,z)=>'<button class="evRow" data-z="'+z+'" aria-pressed="'+(z===a)+'"><span>'+glyph(z)+s+'</span>'+sectors.map(k=>pill(activeTone(k,z))).join('')+'</button>').join('')+'</div>';
 }
 $('#moments').onclick=e=>{const b=e.target.closest('[data-ev]');if(!b)return;eventIndex=+b.dataset.ev;all('[data-ev]').forEach(el=>el.setAttribute('aria-pressed',el===b));readEvent(+sign.value);$('#eventDetails').open=true;if(innerWidth<820)$('#eventDetails').scrollIntoView({block:'start'})};
 $('#eventCompare').onclick=e=>{const b=e.target.closest('[data-z]');if(b){sign.value=b.dataset.z;render();$('#eventDetails').open=true;$('#eventRead').scrollIntoView({block:'start'})}};
 lunar.onchange=()=>{eventIndex=-1;showEvents(+sign.value)};
 $('#backEvent').onclick=()=>step(-1);$('#nextEvent').onclick=()=>step(1);
 $('#janDemo').onclick=()=>{
  const date='2026-01-07';
  const v=scanDay(date).find(e=>e.i===3&&e.j===4);
  if(!v)return;
  live=false;eventName='';eventKey='';update(v.t);
  eventIndex=currentEvents.findIndex(e=>e.i===3&&e.j===4);showEvents(+sign.value);
 };
