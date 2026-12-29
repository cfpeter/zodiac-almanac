 // A Sun sign is a half-open 30° interval. Compare only a supplied position to the selected transit.
 const cnGeometry=['same point','one sixth of a turn','one quarter of a turn','one third of a turn','opposite points'];
 const cnSymbol=[
  'A conjunction invites you to notice what you have in common. What could you enjoy talking about now?',
  'A sextile can suggest a small opening. Would you like to offer a coffee or simply say hello?',
  'A square can suggest two different priorities. It needn’t mean conflict. Could you enjoy a quick hello even if you’re both in a hurry?',
  'A trine can suggest a familiar rhythm. What could you ask instead of assuming you still know each other well?',
  'An opposition can suggest two perspectives. How might you make room for both versions of an old memory?'
 ];
 const cnIdeas=[
  'What would you like to share about who you are today?',
  'How does it feel to see a familiar face, and what would feel comfortable now?',
  'What question might help you learn how their life has changed?',
  'Is there a small kindness from the past you would like to thank them for?',
  'Would you like to take the first step and say hello?',
  'What have you each learned since you last spoke?',
  'If time is short, how could you be warm while keeping your plans?',
  'What might surprise you if you let go of an old impression?',
  'What do you actually remember, and what have you filled in over time?',
  'Which part of the old friendship would you want to keep, and what could change?'
 ];
 const cnBox=$('#connections'),cnBody=$('#cnBody'),cnSign=$('#cnSign'),cnDegree=$('#cnDegree'),cnLimit=$('#cnLimit');
 cnBody.innerHTML='<option value="auto">Default · Venus</option>'+opt(bodies);
 cnSign.innerHTML='<option value="">Unknown</option>'+opt(signs);
 const cnAngle=a=>aspectText[a][0];
 const cnDeg=x=>x.toFixed(2)+'°';
 const cnOrb=x=>x>0&&x<.005?'&lt;0.01°':cnDeg(x);
 function cnRangeLabel(r){
  if(r.start===r.end)return cnDeg(r.start)+' only';
  if(r.start>=29.995)return 'Last 0.005° or less';
  if(r.end<.005)return 'First 0.005° or less';
  const l=r.start>0&&r.start<.005?'~0°':cnDeg(r.start);
  const u=r.end===30?'&lt;30°':r.end>=29.995?'just below 30°':cnDeg(r.end);
  return l+'–'+u
 }
 function cnRangeMap(groups,s,degree,keepFocus){
  const map=$('#cnRanges'),active=keepFocus?document.activeElement?.dataset?.cnKey:null;
  map.innerHTML=groups.map(({target,pieces},n)=>{
   const parts=pieces.map((r,k)=>{
    const selected=r.s===s,contains=selected&&Number.isFinite(degree)&&degree>=r.start-1e-10&&degree<=r.end+1e-10;
    return '<button type="button" data-cn-key="'+n+'-'+k+'" data-cn-sign="'+r.s+'" aria-pressed="'+selected+'" class="'+(contains?'cnInside':'')+'">'+
     '<span class="cnName">'+glyph(r.s)+signs[r.s]+(contains?'<span class="cnCheck"> · In range</span>':'')+'</span>'+
     '<span class="cnRange">'+cnRangeLabel(r)+'</span><span class="cnTrack" aria-hidden="true"><i style="left:'+r.start/30*100+'%;width:'+((r.end-r.start)/30*100)+'%"></i>'+
     (selected&&Number.isFinite(degree)?'<b style="left:'+degree/30*100+'%"></b>':'')+'</span></button>'
   }).join('');
   return '<section class="cnBand"><div class="cnAngle"><b>'+cnAngle(target)+' · '+target+'°</b><span>'+cnGeometry[n]+'</span></div><div class="cnChips">'+parts+'</div></section>'
  }).join('');
  if(active)map.querySelector('[data-cn-key="'+active+'"]')?.focus({preventScroll:true})
 }
 function cnExplain(i,p,s,d,limit,groups){
  const a=cnMatch(p.x,s,d,limit),signName=signs[s],name=bodies[i];
  const error=s!==null&&Number.isNaN(d);
  cnDegree.setAttribute('aria-invalid',String(error));
  $('#cnInputError').hidden=!error;
  $('#cnInputError').textContent=error?'Use a degree from 0 to less than 30, with 0–59 minutes. For example, 17.5 or 17°30′.':'';
  $('#cnMath').hidden=!a;
  if(!a){$('#cnMath').open=false;$('#cnSteps').replaceChildren()}
  let content='';
  if(s===null){
   content='<b>No Sun sign selected</b><p>Explore the ranges or choose someone’s sign. Their angle, aspect and orb are unknown.</p>'
  }else if(!a){
   const possible=groups.flatMap((g,n)=>g.pieces.filter(r=>r.s===s).map(r=>'<b>'+cnAngle(g.target)+' · '+g.target+'°</b> ('+cnGeometry[n]+')<br>'+signName+' '+cnRangeLabel(r)));
   content='<b>'+signName+' Sun · Degree '+(error?'invalid':'unknown')+'</b><p>Angle, aspect and orb are unknown. A Sun sign spans 30°. The sign alone can’t tell us where in that range their Sun falls.</p>'+
     (possible.length?'<p>Possible ranges for a '+signName+' Sun at this time</p><ul>'+possible.map(label=>'<li>'+label+'</li>').join('')+'</ul>':'<p>No part of '+signName+' falls in the five ranges at this time and limit.</p>')
  }else{
   const title=cnAngle(a.target),delta=Math.abs(p.x-a.sun);
   const meaning=a.target===0?'The two positions are close together.':a.target===180?'The two positions face each other across the circle.':'That’s about '+cnGeometry[cnTargets.indexOf(a.target)]+'.';
   const degText=Number(d.toFixed(6))>=30?'just below 30°':Number(d.toFixed(6))+'°';
   content='<div class="kicker">Transit '+name+' and their birth Sun</div><b>'+signName+' '+degText+' · '+(a.inside?title:'No major aspect within '+limit+'°')+'</b>'+
    '<div class="cnResult">'+angleGraphic(a.separation)+'<div>Measured angle <b>'+cnDeg(a.separation)+'</b><br>'+(a.inside?'Target':'Nearest target')+' <b>'+title+' '+a.target+'°</b><br>Orb <b>'+cnOrb(a.orb)+'</b> · '+(a.inside?'within':'outside')+' '+limit+'°</div></div>'+
    '<p>The shorter path from '+qaName(i)+' to their birth Sun measures '+cnDeg(a.separation)+'. '+(a.inside?meaning:'The nearest target falls outside the limit you chose.')+'</p>';
   $('#cnSteps').innerHTML='<p>Count from 0° Aries. Each sign spans 30°.</p><ol><li>'+name+' is at '+p.x.toFixed(4)+'° around the circle.</li>'+
    '<li>'+signName+' starts at '+s*30+'°. Adding the supplied degree gives '+a.sun.toFixed(4)+'°.</li><li>The positions differ by '+delta.toFixed(4)+'°. '+
    (delta>180?'The shorter path crosses 0° Aries, so subtract this difference from 360°.':'This is already the shorter path.')+' The measured angle is '+a.separation.toFixed(4)+'°.</li>'+
    '<li>The distance from '+a.target+'° is '+cnOrb(a.orb)+'. This is the orb.</li></ol><p class="caption">Calculations use the full positions before rounding. Treat the answer as approximate if the Sun degree is approximate.</p>'
  }
  $('#cnReading').innerHTML=content;
  const example=s===null?'Libra':signName;
  $('#cnStory').textContent='Imagine you’re buying coffee and unexpectedly run into a friend you haven’t seen in years. Their Sun sign is '+example+'. You might share a joke, catch up for a minute or just smile and wave.';
  $('#cnPrompt').textContent=(a?.inside?cnSymbol[cnTargets.indexOf(a.target)]+' ':'')+cnIdeas[i];
 }
 function renderConnections(){
  cnBox.hidden=!isValid||mode===8||mode===1;
  if(cnBox.hidden){if(!isValid)awConnections.clear();return}
  const follow=mode===0?chosen():3,i=cnBody.value==='auto'?follow:+cnBody.value,p=sky[i],limit=+cnLimit.value;
  cnBody.options[0].textContent=(mode===0?'Forecast':'Default')+' · '+bodies[follow];
  const s=cnSign.value===''?null:+cnSign.value,d=s===null?null:cnParse(cnDegree.value);
  cnDegree.disabled=s===null;
  const stamp=human.format(instant);
  $('#cnTeaser').textContent=bodies[i]+' in '+signs[p.s]+' · '+p.deg+' · Explore transits and timing';
  $('#cnMoment').textContent=stamp+(mode===7?' · Uses the top clock, independent of the event timeline.':'');
  $('#cnTransit').innerHTML='<div class="cnHeading">'+pic(i)+'<b>'+bodies[i]+' in '+signs[p.s]+' · '+p.deg+'</b></div>'+
   '<p>'+(i<2?'The ':'')+bodies[i]+' is '+(p.x%30>=29.995?'near the end of '+signs[p.s]:'about '+cnDeg(p.x%30)+' into '+signs[p.s])+'. The ranges change as it moves.</p>'+
   '<p><b>Symbolic meaning</b> · '+planetText[i]+' '+signText[p.s]+'</p>';
  const groups=cnBands(p.x,limit);
  $('#cnMapNote').textContent='Each bar runs from 0° to 30° in one sign. The shaded part is within '+limit+'° of the target angle from '+qaName(i)+'. Select a range to choose its sign only.'+(Number.isFinite(d)?' The dot marks the degree you entered wherever that sign appears.':'');
  cnRangeMap(groups,s,d,true);
  cnExplain(i,p,s,d,limit,groups);
  awGuide(i,p,instant);
  awConnections.sync();if(sm.open)smRender()
 }
 function cnSetSign(v,reset=false){
  if(reset||cnSign.value!==v)cnDegree.value='';
  cnSign.value=v;
  renderConnections()
 }
 cnSign.onchange=()=>cnSetSign(cnSign.value,true);
 cnDegree.oninput=renderConnections;
 cnLimit.onchange=cnBody.onchange=renderConnections;
 $('#cnRanges').onclick=e=>{
  const b=e.target.closest('[data-cn-sign]');
  if(b){cnSetSign(b.dataset.cnSign);if(innerWidth<=980){$('#cnReading').focus({preventScroll:true});$('#cnReading').scrollIntoView({block:'center'})}}
 };
 $('#cnLibra').onclick=()=>cnSetSign('6',true);
 $('#cnClear').onclick=()=>cnSetSign('',true);
 window.addEventListener('pagehide',()=>{cnSign.value='';cnDegree.value='';cnDegree.disabled=true;$('#cnMath').open=false;$('#cnReading').replaceChildren();$('#cnSteps').replaceChildren();$('#cnStory').replaceChildren();$('#cnPrompt').replaceChildren();$('#cnRanges').replaceChildren()});
 window.addEventListener('pageshow',e=>{if(e.persisted)renderConnections()});
