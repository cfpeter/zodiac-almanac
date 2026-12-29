// The summary reads existing view state only. Controls and calculations stay in their sections.
function brief(source,title,step){
 const el=$('#sectionBrief');
 el.hidden=false;
 for(const [node,text] of [['small',source],['h2',title],['p',step]]){
  const child=el.querySelector(node);
  if(child.textContent!==text)child.textContent=text
 }
}
function birthBrief(){
 if(mode!==8)return;
 if(!birthResult){
  brief('Birth details · On this device','Start with your birth date and time zone',
   'Add the recorded time if you know it. Otherwise, explore possible signs for that day.');
 }else if(!birthResult.ps){
  brief('Birth date · Time unknown','Possible Sun signs · '+birthSigns(0),
   'Possible Moon signs · '+birthSigns(1)+'. Rising sign, houses and personal transit timing need a recorded time.');
 }else{
  const [sun,moon]=birthResult.ps;
  brief('Birth chart · Symbolic reflection','Sun in '+signs[sun.s]+' · Moon in '+signs[moon.s],
   placementReading(1,moon).strength+' '+placementReading(0,sun).reflection)
 }
}
function jungBrief(){
 if(mode!==6||explored<0)return;
 const [gift,risk,,,,question]=shadowStories[explored];
 brief(signs[explored]+' · Sign reflection only',gift+' can turn into '+risk.toLowerCase(),question)
}
function sectionBrief(a){
 const name=signs[a];
 const bySign=name+' · Sky positions interpreted by Sun sign';
 $('#sectionBrief').hidden=true;
 $('#skyShelf').hidden=mode===8||mode===1||mode===9||!isValid;
 $('#planExtras').hidden=mode!==5||!isValid||$('#ideas').hidden;
 if(mode===8)return birthBrief();
 if(mode===1){
  const b=+other.value,d=dist(a,b);
  return brief('Two Sun signs · Symbolic comparison',name+' & '+signs[b]+' · '+pairTheme[d].toLowerCase(),bridges[d])
 }
 if(!isValid)return;
 if(mode===0){
  const i=chosen(),p=sky[i],k=activeTone(p.s,a);
  brief(bySign+' · '+tags[k],topics[i]+' · '+areas[houseIndex(p.s,a)][0],guidance[i][k][0])
 }else if(mode===2){
  const phase=$('#za-phase').textContent;
  brief('Calculated sky · '+human.format(instant),phase,
   'The Sun is in '+signs[sky[0].s]+' and the Moon is in '+signs[sky[1].s]+'. Select a planet below for its symbolic reading.')
 }else if(mode===3){
  const counts=series[0].counts;
  const leaders=tags.filter((_,i)=>counts[i]===Math.max(...counts));
  brief(bySign,leaders.join(' and ')+(leaders.length>1?' share the lead':' leads the day'),areas[houseIndex(sky[1].s,a)][1])
 }else if(mode===4){
  const k=+order.value<0?0:+order.value;
  const totals=signs.map((_,s)=>sky.filter(p=>activeTone(p.s,s)===k).length);
  const leaders=signs.filter((_,s)=>totals[s]===Math.max(...totals));
  brief('Whole signs · Symbolic comparison','Most '+tags[k].toLowerCase()+' · '+leaders.join(', '),
   ''+Math.max(...totals)+' of 10 placements fall in this category for '+(leaders.length>1?'each sign listed':'this sign')+'. Choose a sign to see its daily reading.')
 }else if(mode===5){
  if(!$('#plResults').hidden)plannerBrief();
  else brief('Opportunity planner · Dates unavailable','Check your date range',$('#plAlert').textContent)
 }else if(mode===6)jungBrief();
 else if(mode===7&&eventKey===parts(instant).date&&currentEvents.length)eventBrief(currentEvents[eventIndex],a)
}
function plannerBrief(){
 const d=plRows[plIndex],goal=plGoals[plSel],k=d.readings[plSel].label;
 const alternative=plRows.findIndex((row,i)=>i>plIndex&&row.readings[plSel].label===0);
 const next=k!==0&&alternative>=0?' Next “Try it” day · '+plDate(alternative)+'.':'';
 brief((plUse?'Birth chart + sign fallback':signs[+sign.value]+' · Sun sign')+' · '+plFull(d),
  goal.title+' · '+plNames[k],goal.steps[k][0]+'.'+next)
}
function eventBrief(ev,a){
 const ingress=ev.j===null;
 const name=ingress?bodies[ev.i]+' enters '+signs[ev.to]:bodies[ev.i]+' and '+bodies[ev.j];
 const angle=isNear(ev)?' · '+ev.separation.toFixed(1)+'° apart':ingress?'':' · '+ev.angle+'° apart';
 const note=isNear(ev)?'Nearest angle at the selected time. No exact crossing found. ':'';
 const prompt=ingress?areas[houseIndex(ev.to,a)][1]:aspectText[ev.angle][1];
 brief('Calculated sky · '+human.format(ev.t),name+angle,note+'Reflection · '+prompt)
}
