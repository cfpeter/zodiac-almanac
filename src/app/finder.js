 // Use the same geometry for sky pairs, a supplied Sun and a calculated chart.
 function awPosition(x){
  const n=norm(x),s=Math.floor(n/30),within=n-s*30;
  return signs[s]+' '+(within>=29.9995?'just below 30°':Number(within.toFixed(3))+'°')
 }
 function awClock(z){
  const options={timeZone:z,month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'};
  let f;
  try{f=new Intl.DateTimeFormat('en-US',{...options,timeZoneName:'shortOffset'})}
  catch(e){f=new Intl.DateTimeFormat('en-US',{...options,timeZoneName:'short'})}
  return t=>f.format(Math.round(t/minute)*minute).replace('GMT','UTC')
 }
 function awConfigLabel(c){
  return bodies[c.i]+' in transit × '+(c.type==='sky'?bodies[c.j]+' in transit':'natal '+bodies[c.j]+' · '+awPosition(c.fixed))
 }
 function awResult(w,c,format){
  const first=bodies[c.i],second=(c.type==='sky'?'':'Natal ')+bodies[c.j];
  const title=cnAngle(w.target),angleIndex=cnTargets.indexOf(w.target);
  const open=w.from<=c.start&&w.until>c.start;
  const point=(label,t)=>{
   const px=lon(c.i,t),qx=c.type==='sky'?lon(c.j,t):c.fixed;
   const {separation,orb}=measurePair({x:px},{x:qx},w.target);
   const shown=orb>0.00001&&orb<.005?'&lt;0.01°':cnDeg(orb);
   const outside=t<c.start?'Before search':t>c.end?'After search':'';
   return '<div class="awStep" data-when="'+t+'"><div><span class="awTag">'+label+'</span>'+(outside?'<small>'+outside+'</small>':'')+'</div><div><b>'+format(t)+'</b><small>'+c.tz+'</small></div><div>'+first+' · '+awPosition(px)+'<br>'+second+' · '+awPosition(qx)+'</div><div>Angle <b>'+cnDeg(separation)+'</b><br>Orb <b>'+shown+'</b></div></div>'
  };
  const rows=[{label:w.before?'Earlier boundary':'Entry',t:w.from}];
  if(open&&c.start>w.from+minute&&!w.exact.some(t=>Math.abs(t-c.start)<minute))rows.push({label:'At search start',t:c.start});
  for(const t of w.exact)rows.push({label:'Exact',t});
  if(!w.exact.length&&w.best>w.from+minute&&w.best<w.until-minute)rows.push({label:'Closest found',t:w.best});
  rows.sort((a,b)=>a.t-b.t);
  rows.push({label:w.after?'Later boundary':'Exit',t:w.until});
  const flags=[];
  if(w.before)flags.push('Entry was earlier than the scan. The first row shows where checking began.');
  if(!w.exact.length)flags.push(w.before||w.after?'No exact crossing was found in the portion checked.':'No exact crossing was found during this pass. The bodies came within the limit and moved apart again.');
  if(w.after)flags.push('Exit is beyond the scan. The final row is the last checked position.');
  const [rest,work]=awEveryday[w.target];
  return '<article class="awCard" data-target="'+w.target+'"><div class="awTitle">'+angleGraphic(w.target)+'<div><div class="kicker">'+(c.type==='sky'?'Sky to sky':c.type==='sun'?'Supplied Sun':'Calculated birth chart')+(open?' · Already in range':'')+'</div><h4>'+title+' · '+w.target+'°</h4><div>'+awConfigLabel(c)+'</div></div></div>'+
   '<div class="awRule"><b>Rule</b> · '+cnGeometry[angleIndex]+'. Keep angles from '+Math.max(0,w.target-c.limit)+'° to '+Math.min(180,w.target+c.limit)+'° inclusive. Orb ≤ '+c.limit+'°.</div>'+
   rows.map(row=>point(row.label,row.t)).join('')+(flags.length?'<p class="awFlag">'+flags.join(' ')+'</p>':'')+
   '<details class="study awThought"><summary>What could this mean for rest or work?</summary><p><b>Symbolic example</b> · '+first+' brings up '+qaWhat[c.i]+'. '+second+' brings up '+qaWhat[c.j]+'. '+aspectStories[w.target][0]+'</p><p><b>Rest</b> · '+rest+'</p><p><b>Work</b> · '+work+'</p><p><em>'+aspectStories[w.target][2]+'</em></p></details></article>'
 }
 const awZones=[...new Set([zone,Intl.DateTimeFormat().resolvedOptions().timeZone,'UTC',...zoneNames,...placeIds.filter(z=>!zoneNames.includes(z)&&(()=>{try{new Intl.DateTimeFormat('en-US',{timeZone:z});return true}catch{return false}})())].filter(Boolean))];
 function awFinder(selector,natal){
  const box=$(selector),field=n=>box.querySelector('[data-aw="'+n+'"]');
  const set=(name,title,opts)=>'<label>'+title+'<select data-aw="'+name+'">'+opts+'</select></label>';
  const bodyOpts=opt(bodies);
  box.innerHTML='<div class="awTop"><div><div class="kicker">'+(natal?'Birth chart · Personal timing':'Connections · Timing')+'</div><h3 tabindex="-1" data-aw="head">Upcoming aspect windows</h3></div><span class="awPill">Offline calculation</span></div>'+
   '<p>Two positions can stay near a chosen angle for hours or weeks. <b>Entry</b> is when they first come within your limit. <b>Exact</b> means they reach the target angle. <b>Exit</b> is when they move outside the limit.</p>'+
   '<div class="awFields">'+set('first','Moving planet',bodyOpts)+
    (natal?set('other','Fixed birth position',bodyOpts):set('other','Compare with','<option value="sun">Entered birth Sun</option><optgroup label="Another moving planet">'+bodies.map((name,i)=>'<option value="'+i+'">Transit · '+name+'</option>').join('')+'</optgroup>'))+
    set('angle','Aspect','<option value="all">All five angles</option>'+cnTargets.map(t=>'<option value="'+t+'">'+cnAngle(t)+' · '+t+'°</option>').join(''))+
    set('limit','Orb limit',(natal?[1,3,5,8]:[1,3,5]).map(n=>'<option value="'+n+'">'+n+'°</option>').join(''))+
    set('days','Search ahead',[7,30,90,365].map(n=>'<option value="'+n+'">'+n+' days</option>').join(''))+
    set('zone','Show times in',awZones.map(z=>'<option value="'+z+'">'+z.replaceAll('_',' ')+'</option>').join(''))+'</div>'+
    '<p class="caption" data-aw="context"></p><div class="awCurrent" data-aw="now"></div><div class="awRun"><button type="button" data-aw="run">Find windows</button><button type="button" data-aw="stop" hidden>Cancel</button><span data-aw="status" role="status" aria-atomic="true"></span></div>'+
    '<div data-aw="output"></div><button type="button" data-aw="more" hidden>Show more windows</button>'+
    '<details class="study awInfo"><summary>How accurate are these times?</summary>'+
    '<p>A transit moves with the clock. A natal position stays at its birth longitude. The angle is the shorter distance around the zodiac. The orb is the difference from the target. A 90° square with a 3° limit spans 87° through 93°. An exact crossing has a 0° orb. A reversal can produce multiple crossings or none.</p>'+
    '<p>Search starts at the Los Angeles instant at the top. A day means 24 elapsed hours. Results use your chosen display zone and the browser’s time-zone rules, including offset changes. Each search is a snapshot. Run it again to update live results.</p>'+
    '<p>Astronomy Engine computes positions from Earth’s center in the tropical zodiac. The search samples every three hours for a moving Moon and six hours otherwise. It checks for changes of direction and refines crossings numerically. A very short pass or a touch at a turning point may be missed.</p>'+
    '<p>Only windows overlapping your search are listed. To locate their edges we check up to two extra days on each side for a moving Moon, or 45 days for other transits. Times are estimates rounded to the nearest minute. Positions and angles use the unrounded time. Small errors in a recorded birth degree can shift the timing, especially when a planet moves slowly.</p>'+
    '<p>The time refers to a geometric alignment, without predicting a meeting, a mood or a work outcome.</p></details>';
  const first=field('first'),other=field('other'),angle=field('angle'),limit=field('limit'),days=field('days'),tz=field('zone');
  const run=field('run'),stop=field('stop'),output=field('output'),more=field('more'),status=field('status');
  first.value=3;other.value=natal?'0':'1';days.value='30';limit.value='3';tz.value=zone;
  let revision=0,last='',data=null;
  function clear(){
   revision++;data=null;last='';status.textContent='';output.replaceChildren();stop.hidden=true;more.hidden=true;run.disabled=false;
   field('context').textContent='';field('now').replaceChildren()
  }
  function config(){
   const i=+first.value,j=other.value==='sun'?0:+other.value,type=natal?'chart':other.value==='sun'?'sun':'sky';
   const degree=cnParse(cnDegree.value);
   const fixed=natal?birthResult?.ps?.[j]?.x:type==='sun'?(cnSign.value!==''&&Number.isFinite(degree)?30*Number(cnSign.value)+degree:null):null;
   return {i,j,type,fixed,limit:+limit.value,lunar:i===1||(type==='sky'&&j===1),start:Number(instant),end:Number(instant)+Number(days.value)*oneDay,tz:tz.value,targets:angle.value==='all'?cnTargets:[+angle.value]}
  }
  function sync(){
   if(!isValid||natal&&!birthResult?.ps){clear();return}
   if(!natal){
    first.value=String(cnBody.value==='auto'?(mode===0?chosen():3):+cnBody.value);
    for(const op of other.options)op.disabled=op.value===first.value;
    if(other.value===first.value)other.value=first.value==='1'?'0':'1'
   }
   limit.value=natal?$('#crossLimit').value:cnLimit.value;
   const c=config(),key=[c.i,c.j,c.type,c.fixed,c.limit,c.targets,days.value,live?'live':instant].join('|');
   if(last!==key)clear();
   last=key;
   const error=(c.type!=='sky'&&!Number.isFinite(c.fixed))?'Exact personal timing is unknown. Enter both a birth Sun sign and its degree above. With only a sign, use the ranges above or choose a moving planet here.':
     (c.start<Date.UTC(1800,0,1)||c.end>=Date.UTC(2201,0,1))?'Choose a search entirely within 1800–2200 for this tool.':'';
   field('context').textContent=error||awConfigLabel(c)+' · Starting '+awClock(c.tz)(c.start)+'. '+(c.type==='sky'?'Both positions move. No personal birth information is used.':c.type==='sun'?'Only the entered Sun is fixed. No other birth placements are assumed.':'The natal position stays fixed at the chart’s birth time.');
   if(error)field('now').replaceChildren();
   else{
    const a=sky[c.i],b=c.type==='sky'?sky[c.j]:{x:c.fixed};
    const m=measurePair(a,b,c.targets.length===1?c.targets[0]:undefined);
    const later=c.start+10*minute;
    const after=measurePair({x:lon(c.i,later)},c.type==='sky'?{x:lon(c.j,later)}:b,m.target);
    const change=after.orb-m.orb;
    const trend=Math.abs(change)<.000001?'The gap barely changes over the next ten minutes.':change<0?'The gap gets smaller over the next ten minutes.':'The gap gets larger over the next ten minutes.';
    field('now').innerHTML='<b>At the selected time</b> · '+bodies[c.i]+' at '+awPosition(a.x)+' and '+(c.type==='sky'?'transiting ':'natal ')+bodies[c.j]+' at '+awPosition(b.x)+'.<br>Angle <b>'+cnDeg(m.separation)+'</b> · '+(c.targets.length>1?'Nearest target':'Target')+' '+cnAngle(m.target)+' '+m.target+'° · Orb <b>'+cnOrb(m.orb)+'</b> · '+(m.orb<=c.limit+1e-10?'Within':'Outside')+' the '+c.limit+'° limit. '+trend
   }
   run.disabled=!!error||!stop.hidden;
   return !error
  }
  function draw(reset){
   if(!data)return;
   const {c,hits}=data;
   c.tz=tz.value;
   const format=awClock(c.tz);
   if(reset){
    data.count=0;
    output.innerHTML='<p class="awSummary"><b>'+format(c.start)+' – '+format(c.end)+'</b><br>'+c.tz+' · '+awConfigLabel(c)+' · '+(c.targets.length>1?'Five major angles':cnAngle(c.targets[0]))+' · '+c.limit+'° limit. Times are approximate to the minute.</p>';
    if(!hits.length)output.insertAdjacentHTML('beforeend','<p>No windows found with this rule. Try a longer search or a different angle.</p>')
   }
   const page=hits.slice(data.count,data.count+4);
   output.insertAdjacentHTML('beforeend',page.map(w=>awResult(w,c,format)).join(''));
   data.count+=page.length;more.hidden=data.count>=hits.length;
   if(!more.hidden)more.textContent='Show more · '+(hits.length-data.count)+' remaining';
   status.textContent=hits.length+' window'+(hits.length===1?'':'s')+' found'+(more.hidden?'':' · Showing '+data.count)
  }
  async function find(){
   if(!sync())return;
   const task=++revision,c=config();
   data=null;run.disabled=true;stop.hidden=false;more.hidden=true;output.replaceChildren();status.textContent='Computing positions…';
   try{
    await new Promise(r=>setTimeout(r,10));
    if(task!==revision)return;
    const hits=await awSearch(c,t=>lon(c.i,t)-(c.type==='sky'?lon(c.j,t):c.fixed),part=>{
     if(task!==revision)return false;
     status.textContent='Searching · '+Math.floor(part*100)+'%';return true
    });
    if(task!==revision)return;
    data={c,hits,count:0};draw(true)
   }catch(e){if(task===revision)status.textContent='Unable to calculate this range. Try a shorter search or a different date.'}
   finally{if(task===revision){run.disabled=false;stop.hidden=true}}
  }
  more.onclick=()=>{
   const idx=data.count;draw(false);
   const el=output.querySelectorAll('h4')[idx];if(el){el.tabIndex=-1;el.focus()}
  };
  run.onclick=find;
  stop.onclick=()=>{clear();sync();status.textContent='Search canceled.';run.focus()};
  first.onchange=()=>{if(!natal){cnBody.value=first.value;renderConnections()}else sync()};
  other.onchange=angle.onchange=days.onchange=sync;
  limit.onchange=()=>{if(natal){$('#crossLimit').value=limit.value;updateCross()}else{cnLimit.value=limit.value;renderConnections()}};
  tz.onchange=()=>{sync();if(data)draw(true)};
  function show(useSun){
   if(useSun)other.value='sun';
   sync();field('head').focus({preventScroll:true});box.scrollIntoView({block:'start'})
  }
  return {sync,clear,show}
 }
 const awConnections=awFinder('#cnFinder',false),awChart=awFinder('#birthFinder',true);
 $('#awJump').onclick=()=>awConnections.show(false);
 $('#awPersonal').onclick=()=>awConnections.show(true);
 window.addEventListener('pagehide',()=>{awConnections.clear();awChart.clear()});
