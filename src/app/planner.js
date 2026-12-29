 const plBox=$('#planner'),plGoal=$('#plGoal'),plRange=$('#plRange'),plEnd=$('#plEnd');
 let plPreviousSign=null,plRows=[],plUse=false,plIndex=0,plKey='',plDateKey='',plSel=0,plReturn=null;
 plGoal.innerHTML=opt(plGoals.map(g=>g.title));
 const plLabelHtml=k=>'<span class="plBadge p'+k+'"><span aria-hidden="true">'+plIcons[k]+'</span> '+plNames[k]+'</span>';
 const plDate=i=>shortdate(plRows[i].t);
 const plSpan=(i,j)=>plDate(i)+(plRows[i].date.slice(0,4)!==plRows[j].date.slice(0,4)?', '+plRows[i].date.slice(0,4):'')+(j===i?'':' – '+plDate(j));
 const plSc=(v)=>v===1?'Support':v===-1?'Caution':'Neutral';
 const plStamp=k=>new Date(plRows[k].date+'T12:00Z');
 const plWeekday=k=>plDayNames[plStamp(k).getUTCDay()];
 const plVote=v=>'<span class="plVote '+(v===1?'p0':v===-1?'p2':'p1')+'">'+plSc(v)+'</span>';
 const plFull=(d)=>human.format(d.t);
 function plRunsView(){
  const runs=plRuns(plRows,plSel);
  $('#plReport').textContent='Zodiac Almanac  /  '+signs[+sign.value]+' · '+plGoals[plSel].title+'  /  '+plSpan(0,plRows.length-1)+', '+plRows.at(-1).date.slice(0,4);
  $('#plSummary').innerHTML=runs.map((v,k)=>{
   const when=v.count?plSpan(v.from,v.from+v.size-1):'No dates in range';
   return '<button type="button" class="plTile p'+k+'" data-pl-run="'+v.from+'" '+(!v.count?'disabled':'')+'><span class="plMini">'+plLabelHtml(k)+'<span>'+v.count+' '+(v.count===1?'day':'days')+' total</span></span><b>'+when+'</b><small>'+(v.count?(v.size===1?'First date':'Longest stretch')+' · '+plGoals[plSel].steps[k][0]:'Try a different range to compare.')+'</small></button>'
  }).join('')
 }
 function plBoard(){
  if(!plRows.length)return;
  const n=plRows.length,start=Math.floor(plIndex/7)*7,end=Math.min(n-1,start+6);
  const g=plGoals[plSel],last=n-1;
  const week=Math.floor(start/7),num=Math.ceil(n/7);
  $('#plTopic').textContent=signs[+sign.value]+' · '+g.title+(plUse?' · Birth chart':' · Sun sign');
  $('#plPeriod').textContent=plSpan(start,end)+', '+plRows[end].date.slice(0,4);
  $('#plBack').disabled=!start;$('#plNext').disabled=end===last;
  $('#plWeek').textContent='Week '+(week+1)+' of '+num;
  $('#plStrip').innerHTML=Array.from({length:num},(_,w)=>{
   const from=w*7,to=Math.min(n,from+7);
   return '<button style="flex:'+ (to-from)+'" type="button" data-pl-week="'+w+'" aria-label="Jump to '+plSpan(from,to-1)+'" aria-pressed="'+(week===w)+'">'+plRows.slice(from,to).map((d,j)=>'<i class="p'+d.readings[plSel].label+(from+j===plIndex?' plChosen':'')+'"></i>').join('')+'</button>'
  }).join('');
  $('#plFirst').textContent=plDate(0);$('#plLast').textContent=plDate(last);
  const dates=plRows.slice(start,end+1);
  const headings=dates.map((d,k)=>'<th scope="col"'+(start+k===plIndex?' class="plActive"':'')+'>'+plWeekday(start+k)+'<br><b>'+plStamp(start+k).getUTCDate()+'</b></th>').join('');
  $('#plTable').innerHTML='<table><caption class="sr">Activity suggestions by day. Choose a cell to read the explanation.</caption><thead><tr><th scope="col">Activity</th>'+headings+'</tr></thead><tbody>'+plGoals.map((goal,j)=>{
   return '<tr class="'+(j===plSel?'plRow':'')+'"><th scope="row"><button type="button" data-pl-goal="'+j+'" aria-pressed="'+(j===plSel)+'">'+pic(goal.ids[0])+'<span>'+goal.short+'</span></button></th>'+dates.map((d,k)=>{
    const kind=d.readings[j].label;
    return '<td><button class="p'+kind+'" type="button" aria-pressed="'+(j===plSel&&start+k===plIndex)+'" aria-label="'+goal.title+' · '+fullDate(d.t)+' · '+plNames[kind]+'" data-pl-day="'+(start+k)+'" data-pl-row="'+j+'"><span aria-hidden="true">'+plIcons[kind]+'</span><span class="plWide">'+['Try','Prepare','Review'][kind]+'</span></button></td>'
   }).join('')+'</tr>'
  }).join('')+'</tbody></table>';
  plRunsView();plDetail()
 }
 function plContact(hit,ps,base,natal){
  const first=ps[hit.i],other=base[hit.j];
  return bodies[hit.i]+' at '+psLabel(first)+' and '+(natal?'birth ':'')+bodies[hit.j]+' at '+psLabel(other)+' are '+cnDeg(hit.separation)+' apart. '+cnAngle(hit.target)+' · '+hit.target+'° target · '+cnOrb(hit.orb)+' orb.'
 }
 function plDetail(){
  const d=plRows[plIndex],r=d.readings[plSel],k=r.label,g=plGoals[plSel],s=+sign.value;
  const decision=g.steps[k],points=r.pos+' support · '+r.neg+' caution';
  const which=plUse?'Your birth chart':signs[s]+' Sun sign';
  const when=plFull(d);
  const signals=r.votes.map((vote,z)=>{
   const {i,natal,gap,kind}=vote,p=d.ps[i];
   const broad=gap===0?'Same sign as '+signs[s]+' · Focus.':gap+' sign'+(gap>1?'s':'')+' from '+signs[s]+' · '+tags[kind]+'.';
   return '<li><div class="plPic">'+pic(i)+'</div><div><b>'+bodies[i]+' in '+psLabel(p)+'</b> '+plVote(vote.vote)+'<p>'+g.reason[z]+'</p><small>'+(natal?plContact(natal,d.ps,birthResult.ps,true):(plUse?'Sign fallback · ':'')+broad)+'</small></div></li>'
  }).join('');
  let note='',contact='';
  const step=r.pair;
  if(step){
   const simple={0:'They appear in almost the same direction. This adds no vote.',60:'Their angle is close to 60°. This adds support.',90:'Their angle is close to a right angle. This adds caution.',120:'They’re nearly a third of a circle apart. This adds support.',180:'They’re nearly opposite each other. This adds caution.'};
   note='<b>'+bodies[step.i]+' and '+bodies[step.j]+' form '+(step.target===180?'an ':'a ')+cnAngle(step.target).toLowerCase()+'.</b> '+simple[step.target];
   contact='<div class="plContact"><b>Closest sky angle</b> '+plVote(step.vote)+'<p>'+plContact(step,d.ps,d.ps,false)+'</p><small>'+aspectStories[step.target][2]+'</small></div>'
  }else{
   const best=r.votes.find(v=>v.natal)||r.votes.find(v=>v.vote===(k===2?-1:1))||r.votes[0];
   const p=d.ps[best.i];
   note=best.natal?'<b>'+bodies[best.i]+' and birth '+bodies[best.natal.j]+' · '+cnAngle(best.natal.target)+'</b>. '+aspectStories[best.natal.target][0]:
    '<b>'+bodies[best.i]+' in '+signs[p.s]+'</b> · '+g.reason[g.ids.indexOf(best.i)]+' '+signText[p.s];
   contact='<div class="plContact"><b>Sky angles</b><p>None of these three planets is within 3° of a major angle to another in this group. Only the three placement votes count here.</p></div>'
  }
  const shifts=[];
  if(plIndex>0){
   const old=plRows[plIndex-1],prev=old.readings[plSel];
   for(const i of g.ids)if(old.ps[i].s!==d.ps[i].s)shifts.push(bodies[i]+' moved from '+signs[old.ps[i].s]+' to '+signs[d.ps[i].s]+'.');
   const pairName=a=>a?bodies[a.i]+'–'+bodies[a.j]+' '+cnAngle(a.target).toLowerCase():'none';
   if(pairName(step)!==pairName(prev.pair))shifts.push('The closest angle changed from '+pairName(prev.pair)+' to '+pairName(step)+'.');
   if(plUse)for(let m=0;m<3;m++){
    const v=r.votes[m],w=prev.votes[m];
    if(v.natal?.j!==w.natal?.j||v.natal?.target!==w.natal?.target)shifts.push(bodies[v.i]+' now uses '+(v.natal?(v.natal.target===180?'an ':'a ')+cnAngle(v.natal.target).toLowerCase()+' with birth '+bodies[v.natal.j]:'its sign comparison')+'.')
   }
  }
  const recap=k===0?'At least two supportive readings outweigh caution.':k===2?'Caution outnumbers support. Use the time to check details.':r.pos===r.neg?'No side leads. A rehearsal or small test may be useful.':'There’s some support, but fewer than two supportive readings.';
  const alt=d.readings.findIndex((other,j)=>j!==plSel&&other.label===(k===0?2:0));
  let tip='';
  if(alt!==-1){
   const other=plGoals[alt],label=d.readings[alt].label;
   const distinct=g.ids.filter(i=>!other.ids.includes(i)).map(i=>bodies[i]).join(' and '),extra=other.ids.filter(i=>!g.ids.includes(i)).map(i=>bodies[i]).join(' and ');
   tip='<div class="plCompare"><b>Same day, different activity</b><p>'+other.title+' · '+plNames[label]+'. '+other.steps[label][0]+'. This row uses '+extra+' in place of '+distinct+', so the balance changes.</p><button id="plSwitch" type="button">Compare '+other.short.toLowerCase()+' →</button></div>';
  }
  $('#plDay').innerHTML='<section class="plReading card"><div class="plBar">'+plLabelHtml(k)+'<span class="plClock">'+when+'</span></div><div class="kicker">'+which+' · '+g.title+'</div><h2 id="plDayHeading" tabindex="-1">'+decision[0]+'</h2><p>'+decision[1]+'</p>'+
  '<div class="plQuote"><b>Something you could say</b><p>“'+g.line+'”</p></div><p><b>Real-world check</b> · '+g.reality+'</p>'+tip+
  '<div class="plLinks"><button class="plBtn" type="button" id="plSee">See this sky ↗</button><button class="plBtn" type="button" id="plOther">Compare another day ↑</button></div></section>'+
  '<section class="card plWhy"><div class="plBar"><h2>Why this reading?</h2><span class="caption">'+points+'</span></div><p>'+recap+'</p><p class="plWhyNote">'+note+'</p><ul>'+signals+'</ul>'+contact+
  (shifts.length?'<p><b>Since '+plDate(plIndex-1)+'</b> · '+shifts.join(' ')+'</p>':'')+(d.hint?'<p>'+d.hint+'</p>':'')+'<small>Orb means distance from the target angle. '+(plUse?'Natal means fixed at birth. Sign fallback means no qualifying natal angle.':'Sun sign only. Exact angles to a birth position are unknown.')+'</small></section>';
  $('#plSpeak').textContent=when+' · '+g.title+' · '+plNames[k]+'. '+decision[0]+'. '+points;
  if(alt!==-1)$('#plSwitch').onclick=()=>plChoose(plIndex,alt,true);
  $('#plSee').onclick=()=>{
   plReturn={t:instant,idx:plIndex,liveBefore:live,chart:plUse,sign:s,goal:plSel};
   smA.value=step?.i??g.ids[0];smB.value=step?.j??g.ids[1];smSolar=false;
   live=false;eventName='';mode=2;update(d.t);sm.open=true;smRender();$('#plReturn').hidden=false;$('#plReturn').focus({preventScroll:true});$('#plReturn').scrollIntoView({block:'start'})
  };
  $('#plOther').onclick=()=>{$('#plTable [aria-pressed=true][data-pl-day]').focus();$('.plBoard').scrollIntoView({block:'start'})}
 }
 function plChoose(index,goal,focusReason=false,selector=''){
  if(!plRows.length)return;
  plIndex=Math.max(0,Math.min(index,plRows.length-1));plSel=goal;plGoal.value=goal;
  plBoard();
  if(focusReason){$('#plDayHeading').focus({preventScroll:true});$('#plDay').scrollIntoView({block:'start'})}
  else if(selector)$(selector)?.focus({preventScroll:true})
 }
 function plStop(){
  if(plUse&&plPreviousSign!==null&&+sign.value===birthResult?.ps?.[0]?.s)sign.value=dashSign.value=plPreviousSign;
  plPreviousSign=null;plUse=false;plReturn=null;$('#plReturn').hidden=true;plRows=[];plKey='';
  for(const id of ['plDay','plSummary','plTable','plStrip','plSpeak','plIntro','plReport','plTopic','plPeriod','plFirst','plLast','plChart'])$('#'+id).replaceChildren()
 }
 function plChartGo(){
  if(!birthResult?.ps)return;
  if(!plUse)plPreviousSign=sign.value;
  plUse=true;sign.value=birthResult.ps[0].s;plDateKey='';go(5)
 }
 function planView(){
  plBox.hidden=mode!==5||!isValid;
  // Sign controls on other tabs must invalidate an older personal reading, too.
  const s=+sign.value;
  if(plUse&&s!==birthResult?.ps?.[0]?.s)plStop();
  if(mode!==2||plReturn?.sign!==s)plReturn=null;
  $('#plReturn').hidden=!plReturn;
  $('#ideas').hidden=true;
  if(!isValid||mode!==5)return;
  const date=parts(instant).date;
  const base=Date.parse(date+'T12:00Z');
  const custom=plRange.value==='custom';
  $('#plEndField').hidden=!custom;
  if(date>='1800-01-01'&&date<='2200-12-31'){
   const endFor=n=>new Date(Math.min(base+(n-1)*oneDay,Date.UTC(2200,11,31,12))).toISOString().slice(0,10);
   plEnd.min=date;
   plEnd.max=endFor(92);
   if(!custom)plEnd.value=endFor(+plRange.value);
  }
  const n=custom?(Date.parse(plEnd.value+'T12:00Z')-base)/oneDay+1:+plRange.value;
  const invalid=date<'1800-01-01'||date>'2200-12-31'||!(n>=1&&n<=92)||base+(n-1)*oneDay>Date.UTC(2200,11,31,12);
  $('#plAlert').hidden=!invalid;$('#plResults').hidden=invalid;$('#plPrint').disabled=invalid;
  $('#plChart').textContent=plUse?'Return to sign only':birthResult?.ps?'Use my birth chart':'Add a birth chart';
  $('#plIntro').textContent=(plUse?'Using calculated birth positions. Choose “Return to sign only” before reading for someone else.':'Sun sign only. You can start with just someone’s sign.')+' Choose a square to see why an activity fits that day. Each reading uses one Los Angeles time per day. These symbolic prompts can’t predict outcomes.';
  if(invalid){$('#plAlert').textContent='Choose a range of 1–92 days, including both dates, within 1800–2200.';return}
  const key=[instant,n].join('/');
  if(key!==plKey){
   try{plRows=plDates(instant,n);plKey=key}
   catch{plRows=[];plKey='';$('#plResults').hidden=true;$('#plAlert').hidden=false;$('#plPrint').disabled=true;$('#plAlert').textContent='This range could not be calculated. Try another date or time.';return}
  }
  showIdeas(s,plRows);$('#ideas').hidden=false;
  const nat=plUse?birthResult.ps:null;
  for(const d of plRows)d.readings=plGoals.map((_,i)=>plRead(d.ps,s,i,nat));
  if(plDateKey!==date){plIndex=0;plDateKey=date}
  const old=document.activeElement;
  plChoose(plIndex,plSel);
  if(old&&!old.isConnected){
   const key=['data-pl-day','data-pl-goal','data-pl-week','data-pl-run'].find(k=>old.hasAttribute(k));
   const row=old.getAttribute('data-pl-row');
   const selector=key?'['+key+'="'+old.getAttribute(key)+'"]'+(row===null?'':'[data-pl-row="'+row+'"]'):null;
   const replacement=selector?plBox.querySelector(selector):old.id?document.getElementById(old.id):null;
   if(replacement&&plBox.contains(replacement))replacement.focus({preventScroll:true});
  }
 }
 $('#plChart').onclick=()=>{
  if(plUse){plStop();render();return}
  if(birthResult?.ps){plChartGo();return}
  go(8);$('#bornDay').focus({preventScroll:true})
 };
 $('#plBring').onclick=plChartGo;
 $('#plReturn').onclick=()=>{
  if(!plReturn)return;
  const ret=plReturn;plReturn=null;mode=5;plUse=ret.chart&&!!birthResult?.ps;sign.value=ret.sign;live=ret.liveBefore;plSel=ret.goal;
  update(ret.t);plChoose(ret.idx,ret.goal,true)
 };
 plBox.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el)return;
  const {plRow,plDay,plGoal,plWeek,plRun}=el.dataset;
  if(plDay!=null)plChoose(+plDay,+plRow,true);
  else if(plGoal!=null)plChoose(plIndex,+plGoal,false,'[data-pl-goal="'+plGoal+'"]');
  else if(plWeek!=null)plChoose(+plWeek*7,plSel,false,'[data-pl-week="'+plWeek+'"]');
  else if(plRun!=null&&+plRun>=0)plChoose(+plRun,plSel,true)
 });
 plGoal.onchange=()=>{plSel=+plGoal.value;planView()};
 plRange.onchange=plEnd.onchange=()=>{plIndex=0;planView()};
 function plPage(direction){
  const active=document.activeElement;
  plChoose(plIndex+7*direction,plSel);
  if(active?.disabled)$(direction>0?'#plBack':'#plNext').focus({preventScroll:true});
 }
 $('#plBack').onclick=()=>plPage(-1);
 $('#plNext').onclick=()=>plPage(1);
 $('#plPrint').onclick=()=>window.print();
 $('#plIndex').innerHTML=plGoals.map(g=>'<p><b>'+g.title+'</b> · '+g.ids.map(i=>bodies[i]).join(', ')+'</p>').join('');
 window.addEventListener('pageshow',event=>{if(event.persisted)render()});
