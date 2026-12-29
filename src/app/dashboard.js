 const dashSign=$('#dashSign'),cat=$('#category'),order=$('#order');
 dashSign.innerHTML=opt(signs);
 let horizon=7,filter=-1,expanded=-1,series=[],previous=null,flatCache=new Map();
 const zodiacPaths=[
 'M20 34V22C20 6 12 3 7 7C1 12 6 19 10 17 M20 22C20 6 28 3 33 7C39 12 34 19 30 17',
 'M5 5Q10 14 20 14Q30 14 35 5 M20 14a10 10 0 1 1-.01 0',
 'M8 6Q20 11 32 6M8 34Q20 29 32 34M14 8V32M26 8V32',
 'M5 17Q15 3 31 12 M35 23Q25 37 9 28 M11 13a5 5 0 1 0 .01 0 M29 17a5 5 0 1 0 .01 0',
 'M12 19a6 6 0 1 0 .01 0 M17 22C8 4 28 0 29 13C30 19 23 25 26 31Q29 36 35 29',
 'M4 8Q9 8 9 14V28 M9 14Q15 2 18 13V28 M18 14Q24 2 26 13V24Q26 32 34 35 M21 34Q36 26 34 16Q31 11 26 23',
 'M4 31H36M4 24H15A10 10 0 1 1 25 24H36',
 'M3 8Q8 8 8 14V28 M8 15Q13 2 17 13V28 M17 15Q23 2 25 13V24Q25 32 35 29 M31 25L36 29L33 34',
 'M6 34L33 7M18 7H33V22M7 16L24 33',
 'M3 8Q9 4 11 12L15 26L20 10Q25 0 26 12V25C26 36 40 29 35 22C30 14 24 28 19 34',
 'M3 17L11 11L15 17L23 11L27 17L35 11M3 28L11 22L15 28L23 22L27 28L35 22',
 'M8 5Q22 20 8 35M32 5Q18 20 32 35M7 20H33'
 ];
 function glyph(a){return '<svg aria-hidden="true" viewBox="0 0 40 40" class="glyph" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+zodiacPaths[a]+'"/></svg>'}
 const shortdate=t=>new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'short',day:'numeric'}).format(t);
 const fullDate=t=>new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(t);
 const dot=k=>marker(k);
 const pill=k=>'<span class="pill t'+k+'">'+marker(k)+tags[k]+'</span>';
 function snapshot(t,places,a){
  const types=places.map(s=>activeTone(s,a)),counts=[0,0,0,0];types.forEach(k=>counts[k]++);return {t,types,counts,places}
 }
 function sample(offset,a){
  if(offset===0)return snapshot(instant,sky.map(p=>p.s),a);
  const anchor=parts(instant);
  const date=new Date(Date.parse(anchor.date+'T12:00Z')+offset*oneDay).toISOString().split('T')[0];
  if(date.length!==10||date.startsWith('0000'))return null;
  let times=choices(date,anchor.time);
  const t=(times[0]??choices(date,'03:'+anchor.time.slice(3))[0]??instant+offset*oneDay)+(+anchor.sec)*1000;
  if(!flatCache.has(t)){
   if(flatCache.size>300)flatCache.clear();
   flatCache.set(t,bodies.map((_,i)=>Math.floor(lon(i,t)/30)));
  }
  return snapshot(t,flatCache.get(t),a)
 }
 function getDays(a){
  previous=sample(-1,a);
  const n=+day.value.slice(0,4)>4000?1:horizon;
  series=Array.from({length:n},(_,i)=>sample(i,a)).filter(Boolean)
 }
 function change(n){return n>0?'+'+n:n<0?'−'+(-n):'0'}
 function ringMix(a){
  const counts=series[0].counts;
  let offset=0,svg='<svg viewBox="0 0 204 204" aria-hidden="true" fill="none"><circle cx="102" cy="102" r="100" stroke="#fff" opacity=".18"/>';
  for(let j=0;j<60;j++){
   svg+='<path d="M102 33v'+(j%5===0?6:3)+'" stroke="#e7cf9d" opacity=".6" transform="rotate('+6*j+' 102 102)"/>'
  }
  counts.forEach((n,k)=>{
   if(n)svg+='<circle class="t'+k+'" cx="102" cy="102" r="83" stroke="var(--tone)" stroke-width="19" pathLength="100" stroke-dasharray="'+(10*n-(n===10?0:.8))+' 100" transform="rotate('+(offset*36-89)+' 102 102)" opacity="'+(filter<0||filter===k?1:.22)+'"/>';
   offset+=n
  });
  $('#donut').innerHTML=svg+'</svg><div class="center">'+glyph(a)+'<strong>'+signs[a]+'</strong></div>';
  $('#allTones').textContent=filter===-1?'All 10':'Show all';
  $('#allTones').setAttribute('aria-pressed',filter===-1);
  $('#keys').innerHTML=counts.map((n,k)=>'<button class="t'+k+'" data-k="'+k+'" aria-pressed="'+(filter===k)+'" aria-label="'+tags[k]+', '+n+' of 10, '+n*10+' percent. Filter outlook and topics"><span>'+dot(k)+tags[k]+'</span><span>'+n+'</span><b>'+n*10+'%</b></button>').join('');
  let text='No earlier day to compare.';
  if(previous){
   const dif=counts.map((n,k)=>n-previous.counts[k]);
   const changes=dif.map((n,k)=>n!==0?tags[k]+(n>0?' up ':' down ')+Math.abs(n)+(Math.abs(n)===1?' reading':' readings'):'').filter(Boolean);
   text=changes.length?changes.join(' · ')+' vs. prior day':'Same mix as the previous day';
  }
  $('#dayDelta').textContent=text
 }
 function inspect(j){
  const item=series[j];if(!item)return;
  all('#bars button').forEach((b,i)=>b.classList.toggle('inspected',j===i));
  $('#scrub').innerHTML='<strong>'+shortdate(item.t)+'</strong>'+item.counts.map((n,k)=>'<span>'+dot(k)+tags[k]+' '+n*10+'%</span>').join('')
 }
 function outlook(){
  const n=series.length;
  $('#trendTitle').textContent=filter<0?'Daily outlook':tags[filter]+' outlook';
  $('#trendCaption').textContent=shortdate(instant)+(n>1?' – '+shortdate(series[n-1].t):'')+' · '+(n>1?'Select a day to explore':'Single day only');
  const graph=$('#bars');graph.dataset.size=n;
  graph.innerHTML='<div aria-hidden="true" class="gridlines">'+[0,25,50,75,100].map(v=>'<div style="bottom:'+v+'%"><span>'+v+'%</span></div>').join('')+'</div>';
  series.forEach((item,j)=>{
   const b=document.createElement('button');
   const label=fullDate(item.t)+'. '+item.counts.map((c,k)=>tags[k]+' '+10*c+'%').join(', ');
   b.setAttribute('aria-label',label);b.dataset.j=j;
   const dayText=n<=7?new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short'}).format(item.t):j%(n<=14?2:5)===0?Number(parts(item.t).date.slice(-2)):'';
   b.innerHTML='<span class="bar">'+item.counts.map((num,k)=>(filter<0||filter===k)&&num?'<i class="t'+k+'" style="height:'+10*num+'%"></i>':'').join('')+'</span><span class="xlabel">'+dayText+'</span>';
   b.onmouseenter=b.onfocus=()=>inspect(j);
   b.onclick=()=>{if(j!==0){live=false;eventName='';expanded=-1;update(item.t);$('#bars button').focus({preventScroll:true})}};
   graph.appendChild(b)
  });graph.onmouseleave=()=>inspect(0);inspect(0);
  all('[data-days]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.days===horizon);b.disabled=n===1})
 }
 function strip(rows){return '<span aria-hidden="true" class="strip '+(rows.length>14?'long':rows.length>7?'medium':'')+'">'+rows.map(k=>'<i class="t'+k+'"></i>').join('')+'</span>'}
 function detail(i,states){
  const n=states.length,k=states[0],next=states.findIndex(x=>x!==k);
  const gap=dist(sky[i].s,+sign.value);
  const areaNames=lifeAreas.filter(a=>i===1||a.ids.includes(i)).map(a=>a.name);
  const explanation=`<p class="caption">${bodies[i]} in ${signs[sky[i].s]} and ${signs[+sign.value]} are ${gap} sign ${gap===1?'step':'steps'} apart. This gives ${tags[k]} by whole sign at the selected Los Angeles time. ${areaNames.length?'The simple dashboard uses '+bodies[i]+' for '+areaNames.join(', ')+' with different noon angle scores.':''}</p>`;
  const priorWindow=Array.from({length:n},(_,q)=>sample(-1-q,+sign.value)).filter(Boolean);
  const timeline=states.map((v,j)=>j&&states[j-1]!==v?shortdate(series[j].t)+' · '+tags[v]:'').filter(Boolean);
  const desc=next>0?'Next change on '+shortdate(series[next].t)+' to '+tags[states[next]].toLowerCase()+'.':n>1?'No change in the '+n+' daily samples.':'One day selected.';
  return '<div class="detail" id="detail-'+i+'"><section><h3>'+topics[i]+' over '+n+' day'+(n>1?'s':'')+'</h3><p class="caption">Change in percentage points (pp) compared with the previous '+n+' day'+(n>1?'s':'')+'.</p>'+tags.map((tag,t)=>{
   const count=states.filter(v=>v===t).length;
   const diff=count-priorWindow.filter(v=>v.types[i]===t).length;
   const delta=priorWindow.length!==n?'—':diff===0?'Even':(diff>0?'▲ ':'▼ ')+Math.abs(Math.round(100*diff/n))+' pp';
   return '<div class="break t'+t+'"><span>'+tag+'</span><span class="track"><i style="width:'+count*100/n+'%"></i></span><span>'+count+'/'+n+'</span><b>'+Math.round(count*100/n)+'%</b><span class="delta">'+delta+'</span></div>'
  }).join('')+'<p class="caption">'+desc+'</p>'+(timeline.length>1?'<details><summary>All changes</summary>'+timeline.join('<br>')+'</details>':'')+'</section><section><h3>'+areas[(sky[i].s-sign.value+12)%12][0]+'</h3><p>'+guidance[i][k][0]+'</p><p><b>Watch for</b> · '+guidance[i][k][1]+'</p><details class="study"><summary>Why '+bodies[i]+' in '+signs[sky[i].s]+'?</summary>'+explanation+blend(i,sky[i].s,(sky[i].s-sign.value+12)%12,false)+(i===1?moonLens(sky[i].s):'')+(sky[i].rx?rxInfo(i,false):'')+'</details><button class="openforecast" data-detail="'+i+'">Open '+bodies[i]+' forecast</button></section></div>'
 }
 function topicRows(){
  const n=series.length;
  $('#futureLabel').textContent=n+'-day outlook';
  $('#changeLabel').textContent=live?'Since yesterday':'Since prior day';
  const rows=bodies.map((name,i)=>{
   const states=series.map(v=>v.types[i]),p=sky[i],k=states[0];
   if(filter>=0&&filter!==k)return '';
   const past=previous?.types[i],changeText=past==null?'—':past===k?'Unchanged':'Was '+tags[past].toLowerCase();
   const desc=tags.map((tag,t)=>states.filter(v=>v===t).length+' '+tag).join(', ');
   return '<button class="columns topic" data-i="'+i+'" aria-expanded="'+(expanded===i)+'"><span class="planet">'+pic(i)+'<span><b>'+topics[i]+'</b><small>'+name+(p.rx?' ℞':'')+'</small></span></span><span class="placement">'+signs[p.s]+' <small>'+p.deg+'</small></span>'+pill(k)+'<span class="change">'+changeText+'</span>'+strip(states)+'<span class="chev" aria-hidden="true"></span><span class="sr">'+n+' days, '+desc+'</span></button>'+(expanded===i?detail(i,states):'')
  }).join('');
  $('#topics').innerHTML=rows||'<div class="note">No '+tags[filter].toLowerCase()+' readings at this time. Choose All readings to see every topic.</div>';
  $('#topicNote').textContent='Each block represents one day, starting on '+shortdate(instant)+'. Open a topic for counts, percentages and practical guidance.'+(+day.value.slice(0,4)>4000?' Only the selected date is available after 4000.':'')
 }
 function compareSigns(){
  const list=signs.map((s,a)=>snapshot(instant,sky.map(p=>p.s),a));
  const rows=signs.map((s,a)=>a);
  if(+order.value>=0)rows.sort((a,b)=>list[b].counts[+order.value]-list[a].counts[+order.value]);
  $('#signlist').innerHTML=rows.map(a=>'<button class="signrow" data-sign="'+a+'"><span class="signname">'+pic(ruling[a])+'<b>'+signs[a]+'<small>'+els[a%4]+' · '+bodies[ruling[a]]+'</small><small>'+shadowStories[a][0]+'</small></b></span>'+strip([...list[a].types].sort())+list[a].counts.map((n,k)=>'<span>'+dot(k)+n*10+'%<small>'+tags[k]+' · '+n+'</small></span>').join('')+'</button>').join('')
 }
 function go(m){
  mode=m;render();window.scrollTo(0,0)
 }
 function setFilter(k){filter=k;cat.value=k;expanded=-1;render()}
 $('#signlist').onclick=e=>{const b=e.target.closest('[data-sign]');if(b){sign.value=b.dataset.sign;filter=-1;expanded=-1;go(3)}};
 order.onchange=()=>{compareSigns();sectionBrief(+sign.value)};
 $('#allTones').onclick=()=>setFilter(-1);
 cat.onchange=()=>setFilter(+cat.value);
 $('#keys').onclick=e=>{const b=e.target.closest('[data-k]');if(b){const k=+b.dataset.k;setFilter(filter===k?-1:k);$('#keys [data-k="'+k+'"]').focus({preventScroll:true})}};
 all('[data-days]').forEach(b=>b.onclick=()=>{horizon=+b.dataset.days;render()});
 $('#topics').onclick=e=>{
  const b=e.target.closest('[data-i]'),link=e.target.closest('[data-detail]');
  if(b){const i=+b.dataset.i;expanded=expanded===i?-1:i;topicRows();$('#topics [data-i="'+i+'"]').focus({preventScroll:true})}
  if(link){body.value=link.dataset.detail;eventName='';go(0)}
 };
 dashSign.onchange=()=>{sign.value=dashSign.value;expanded=-1;filter=-1;render()};
 $('#rules').innerHTML=['Two or four signs apart. The themes can complement each other.','Three or six signs apart. Consider competing needs.','In the same sign. Give one priority your attention.','One or five signs apart. No strong emphasis in this model.'].map((s,i)=>'<div>'+pill(i)+' '+s+'</div>').join('');
 $('#learn').onclick=$('#explain').onclick=()=>$('#help').showModal();
 $('#closeHelp').onclick=()=>$('#help').close();
 $('#home').onclick=()=>go(3);
 function layout(){
  const a=+sign.value;
  dashSign.value=a;
  $('#symbol').innerHTML=glyph(a);
  $('.signbox').hidden=![3,6,7,9].includes(mode);
  $('#ideas').hidden=mode!==5||!isValid;
  $('#jungView').hidden=mode!==6||!isValid;
  $('#eventsView').hidden=mode!==7||!isValid;
  visualState(a);locationCompare();contextSign(a);renderConnections();smRender();
  $('#plClockLabel').hidden=mode!==5;planView();
  $('#birthView').hidden=mode!==8;
  $('#transitLabel').hidden=mode!==8;
  $('#universe').hidden=mode===8;
  if(mode===8){$('#locationBox').hidden=true;cal.hidden=true;updateCross()}
  $('#legacy').hidden=mode>2||(!isValid&&mode!==1);
  $('#dashboard').hidden=mode!==3||!isValid;
  $('#allsigns').hidden=mode!==4||!isValid;
  $('#dateTitle').textContent=mode===8?'Offline · Personal exploration':mode===9?'Sun signs · '+full(today):mode===1?'Explore two Sun signs':isValid?fullDate(instant):'Choose a date';
  $('#pageTitle').textContent=['Forecast for '+signs[a],'Pair signs','Planetary positions',(live?'Today for ':'Overview for ')+signs[a],'All signs','Opportunities','Jung’s perspective','Sky events for '+signs[a],'Birth chart','Compatibility for '+signs[a]][mode];
  $('#aboutText').textContent='Astronomy Engine · Tropical zodiac · Symbolic readings for reflection · No scientific prediction or diagnosis';
  if(!isValid)return;
  if(mode===4)compareSigns();
  if(mode===6){shadowSelection(a);reflect(a)}
  if(mode===7){pairAtTime();showEvents(a)}
  if(mode===3){
   const focus=document.activeElement,what=focus?.dataset;
   cat.value=filter;getDays(a);ringMix(a);outlook();topicRows();
   if(focus&&!focus.isConnected&&what)for(const key of ['j','k','i','detail'])if(what[key]!=null)root.querySelector('[data-'+key+'="'+what[key]+'"]')?.focus({preventScroll:true})
  }
 }
