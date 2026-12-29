 const root=document.getElementById('zod-guide'), $=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const opt=(a)=>a.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
 const sign=$('#za-sign'),other=$('#za-other'),body=$('#za-body'),day=$('#za-date'),clock=$('#za-time'),liveBtn=$('#za-live'),repeat=$('#za-repeat'),error=$('#za-error'),cal=$('#za-calendar');
 const skySign=$('#za-sky-sign');
 sign.innerHTML=other.innerHTML=skySign.innerHTML=opt(signs);sign.value=0;other.value=2;
 body.innerHTML='<option value="auto">Auto · Mars</option>'+opt(bodies.map((name,i)=>topics[i]+' · '+name));body.value='auto';
 const chosen=()=>body.value==='auto'?ruling[+sign.value]:+body.value;
 skySign.onchange=()=>{sign.value=skySign.value;render()};
 const phaseLabels=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];
 let mode=3,live=true,instant=Date.now(),sky=[],cacheMonth='',eventName='',isValid=true;
 const skyRows=bodies.map((name,i)=>{
  const b=document.createElement('button');b.type='button';b.className='pos';
  b.onclick=()=>{body.value=i;mode=0;eventName='';render();body.focus({preventScroll:true});window.scrollTo(0,0)};
  $('.positions').appendChild(b);return b
 });
 function planetTable(){
  const dt=new Date(instant);skySign.value=sign.value;
  $('#za-season').textContent=signs[sky[0].s]+' season';
  const phase=A.MoonPhase(dt),k=Math.round(phase/90),principal=Math.abs(phase-k*90)<5;
  $('#za-phase').textContent=phaseLabels[principal?(k*2)%8:Math.floor(phase/90)*2+1]+' · '+Math.round(100*A.Illumination('Moon',dt).phase_fraction)+'% illuminated';
  skyRows.forEach((b,i)=>{
   const p=sky[i],relation=tone[dist(p.s,+sign.value)],area=areas[(p.s-sign.value+12)%12][0];
   b.innerHTML=pic(i)+'<span>'+bodies[i]+(p.station?' · Stationary':p.rx?' ℞':'')+'</span><span>'+signs[p.s]+' '+p.deg+'</span><small>'+topics[i]+' · '+badge(relation)+' · '+area+'<br>'+els[p.s%4]+' · '+signStyle[p.s]+'</small>';
   b.setAttribute('aria-pressed',i===chosen());
   b.setAttribute('aria-label',bodies[i]+', '+signs[p.s]+' '+p.deg+(p.station?', stationary':p.rx?', retrograde':'')+'. '+tags[relation]+', '+area+'. Open forecast')
  })
 }
 function status(){
  liveBtn.setAttribute('aria-pressed',live);liveBtn.textContent=live?'● Live':'Go live';
  liveBtn.setAttribute('aria-label',live?'Live. Pause at the current time':'Return to live time');
  $('#za-state').textContent=live?'Los Angeles · Updates every minute':isValid?'Los Angeles · Selected time':'Check date and time';
  
  repeat.hidden=true;
  if(!isValid){$('#za-stamp').textContent='';return}
  const p=parts(instant),both=choices(p.date,p.time);
  $('#za-stamp').textContent=human.format(instant);
  if(both.length===2&&!live){repeat.hidden=false;repeat.textContent='Use '+parts(both.find(t=>Math.abs(t-instant)>=minute)).abbr}
  $('#za-note').hidden=+p.date.slice(0,4)>=1800&&+p.date.slice(0,4)<=2200;
  $('#za-month-title').textContent=monthFmt.format(instant)+' sky events';
 }
 function fail(msg){
  isValid=false;live=false;error.hidden=false;error.textContent=msg;status();render()
 }
 function update(t,sync=true){
  try{
   const result=bodies.map((_,i)=>position(i,t));
   instant=t;sky=result;isValid=true;error.hidden=true;
   const p=parts(t);
   if(sync){day.value=p.date;clock.value=p.time}
   status();render()
  }catch(e){console.error(e);fail('Positions unavailable. Choose another time or return to live mode.')}
 }
 function manual(){
  live=false;eventName='';
  if(!day.value||!clock.value||!day.validity.valid||!clock.validity.valid)return fail('Choose a valid date and time between years 1 and 9999.');
  const valid=choices(day.value,clock.value);
  if(!valid.length)return fail('That time is skipped when clocks change in Los Angeles. Choose another hour.');
  update(valid[0],false)
 }
 function step(n){
  if(!day.value)return;
  const target=new Date(Date.parse(day.value+'T12:00:00Z')+n*oneDay).toISOString().slice(0,10);
  day.value=target;manual()
 }
 repeat.onclick=()=>{const t=choices(day.value,clock.value).find(x=>Math.abs(x-instant)>=minute);if(t!=null){eventName='';update(t)}};
 day.onchange=clock.onchange=manual;
 for(const field of [day,clock])field.oninput=()=>{if(live){live=false;status()}};
 liveBtn.onclick=()=>{live=!live;eventName='';update(live?Date.now():instant)};
 function tick(){if(live&&Math.floor(Date.now()/minute)!==Math.floor(instant/minute))update(Date.now())}
 const interval=setInterval(()=>{if(!root.isConnected)clearInterval(interval);else tick()},1000);
 document.addEventListener('visibilitychange',()=>{if(root.isConnected&&!document.hidden)tick()});
 const point=(i,r)=>[170+Math.sin(i*Math.PI/6)*r,170-Math.cos(i*Math.PI/6)*r];
 const pt=(i,r)=>point(i,r).join(',');
 const ink=t=>'var(--'+color[t]+')';
 const buttonList=signs.map((n,i)=>{
  let b=document.createElement('button');b.type='button';b.textContent=n.slice(0,3);const [x,y]=point(i,141);
  b.style.left=x/3.4+'%';b.style.top=y/3.4+'%';b.onclick=()=>{sign.value=i;render()};$('.ring').appendChild(b);return b
 });
 const block=(k,v)=>'<div class="line"><span class="lbl">'+k+'</span>'+v+'</div>';
 const badge=t=>pill(t);
 const roster=[];
 els.forEach((el,e)=>{
  let box=document.createElement('div');box.className='elist';box.innerHTML='<div class="kicker">'+el+'</div>';
  for(let i=e;i<12;i+=4){
   let b=document.createElement('button');b.type='button';b.onclick=()=>{sign.value=i;render()};box.appendChild(b);roster[i]=b
  }
  $('.elements').appendChild(box);
 });
 function getEvents(){
  const key=day.value.slice(0,7),start=Date.parse(key+'-01T00:00:00Z'),endDate=new Date(start);
  endDate.setUTCMonth(endDate.getUTCMonth()+1);const end=endDate.getTime()+oneDay;
  const events=[];
  function add(t,i,name){
   t=Math.ceil(t/minute)*minute;
   if(parts(t).date.slice(0,7)===key)events.push({t,i,name})
  }
  function refine(lo,hi,fn){
   const initial=fn(lo);
   for(let j=0;j<23;j++){const mid=(lo+hi)/2;if(fn(mid)===initial)lo=mid;else hi=mid}
   return hi
  }
  for(let i=0;i<10;i++){
   if(i===1||i===9&&+key.slice(0,4)>4000)continue;
   const sector=t=>Math.floor(lon(i,t)/30),retro=t=>rate(i,t)<0;
   let s=sector(start),rx=i>=2&&retro(start);
   for(let t=start+oneDay;t<=end;t+=oneDay){
    const next=sector(t),r=i>=2&&retro(t);
    if(s!==next){
     const tt=refine(t-oneDay,t,sector);
     add(tt,i,bodies[i]+(r?' returns to ':' enters ')+signs[next])
    }
    if(r!==rx){
     const tt=refine(t-oneDay,t,retro);
     add(tt,i,bodies[i]+(r?' turns retrograde in ':' turns direct in ')+signs[sector(tt)])
    }
    s=next;rx=r
   }
  }
  const eclipses=[];
  try{
   for(const [fn,name] of [[A.SearchGlobalSolarEclipse,'Solar eclipse'],[A.SearchLunarEclipse,'Lunar eclipse']]){
    let dt=start-oneDay;
    for(let n=0;n<2;n++){
     const e=fn(new Date(dt)),t=e.peak.date.getTime();if(t>=end+oneDay)break;
     eclipses.push(t);add(t,1,name+' in '+signs[Math.floor(lon(1,t)/30)]);dt=t+5*oneDay
    }
   }
  }catch(e){console.warn(e)}
  let q=A.SearchMoonQuarter(new Date(start));
  for(let k=0;k<6&&q.time.date.getTime()<end;k++){
   const t=q.time.date.getTime();
   if(!eclipses.some(x=>Math.abs(x-t)<oneDay))add(t,1,phaseLabels[q.quarter*2]+' in '+signs[Math.floor(lon(1,t)/30)]);
   q=A.NextMoonQuarter(q)
  }
  return events.sort((a,b)=>a.t-b.t)
 }
 function calendar(){
  if(!isValid||!cal.open||mode===1||cacheMonth===day.value.slice(0,7))return;
  const list=$('#za-list');list.replaceChildren();
  try{
   const events=getEvents();
   for(const item of events){
    const b=document.createElement('button');b.type='button';b.className='eventrow';
    b.innerHTML='<span>'+new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'short',day:'numeric'}).format(item.t)+'</span><span>'+item.name+'</span><span>'+clockFmt.format(item.t)+'</span>';
    b.onclick=()=>{live=false;mode=0;body.value=item.i;eventName=item.name;cal.open=false;update(item.t);body.focus({preventScroll:true});window.scrollTo(0,0)};
    list.appendChild(b)
   }
   const note=document.createElement('div');note.className='foot';note.textContent='Selected events · Approximate Pacific times · Eclipses use global peak times.'+(+day.value.slice(0,4)>4000?' Pluto is omitted from this event list.':'');list.appendChild(note);
   cacheMonth=day.value.slice(0,7)
  }catch(e){list.textContent='Monthly events are unavailable for this date. Select a time above to see the positions.'}
 }
 cal.ontoggle=calendar;
