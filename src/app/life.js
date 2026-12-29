// Each question interprets the computed tone for its own time horizon.
const reflections={
 Life:[
  ['What felt most like you today, even if nobody else noticed?', 'Where might someone else’s expectations be pulling you off course?', 'Which one priority deserves your attention today?'],
  ['Which part of your week has started to feel more like your own?', 'Where are two priorities competing for the same time this month?', 'What would make this month feel meaningful even if you finished only one thing?'],
  ['Which direction has felt surprisingly natural this year?', 'Where has your idea of success changed since January?', 'What would you like this year to stand for?']
 ],
 Relationships:[
  ['Which small promise could you and someone close make easier to keep?', 'Have you both agreed on what “helping out” means today?', 'Which shared task still needs someone to take responsibility for it?'],
  ['Which shared routine has made it easier to rely on each other?', 'Has a one-time favor quietly become a standing expectation this month?', 'What agreement would make the rest of this month clearer for both of you?'],
  ['Which commitments have built trust over time?', 'Where has the balance of responsibility shifted this year?', 'What would a fair division of time and effort look like this year?']
 ],
 Love:[
  ['What small gesture of affection would feel natural to offer today?', 'Could you name a romantic wish while leaving room for a different answer?', 'What makes you feel wanted, and how might you express it?'],
  ['Which moments of closeness would you enjoy making more time for this month?', 'Is the pace of a romantic connection comfortable for everyone involved?', 'What kind of invitation would express your interest clearly this month?'],
  ['Which ways of showing affection have felt most genuine this year?', 'Where might your hopes for romance be moving faster than your comfort allows?', 'How has your idea of intimacy changed this year?']
 ],
 Friendship:[
  ['Which friend would enjoy hearing about something that made you smile?', 'Could a quiet friend use an invitation without pressure to join?', 'Who have you been meaning to catch up with?'],
  ['Which shared interest could bring friends together again this month?', 'Whose schedule gets left out when the group makes plans?', 'What small ritual could keep a long-distance friendship going?'],
  ['Where have new acquaintances begun to feel like friends?', 'Which friendships need more room for different stages of life?', 'Which community would you like to feel more involved in this year?']
 ],
 Money:[
  ['Which everyday expense feels most aligned with what you value?', 'Is an unspoken expectation making a shared cost awkward?', 'What does “enough” mean to you today?'],
  ['What felt worthwhile about how you used money this month?', 'Where do your priorities and someone else’s assumptions about cost differ?', 'Which recurring expense best reflects what matters to you now?'],
  ['What has made conversations about money more comfortable this year?', 'Where have changing expectations put pressure on your sense of security?', 'How has your definition of financial security changed this year?']
 ],
 Health:[
  ['Which part of your routine leaves you feeling refreshed?', 'Where does your schedule leave too little space to pause?', 'When did you feel most rested today?'],
  ['What has made quiet time easier to find this month?', 'When do competing demands crowd out rest during the week?', 'What pattern do you notice between your schedule and your energy?'],
  ['Which routines have felt sustainable through changing seasons?', 'What time of year felt most demanding, and what support was missing?', 'What has a balanced pace looked like for you this year?']
 ],
 Business:[
  ['Which past conversation might be worth reopening?', 'Does the scope of a new request fit the time available?', 'What question would help you understand a potential client’s needs?'],
  ['Which new contact shares a problem you enjoy solving?', 'What deadline needs a clearer agreement this month?', 'Which proposal could benefit from a first round of feedback?'],
  ['Which introductions have grown into useful collaborations?', 'Where might expansion compete with commitments to existing clients?', 'What kind of work would you like to be known for this year?']
 ],
 Happiness:[
  ['What simple pleasure could you revisit today?', 'Which optional plan feels more like an obligation?', 'What would you enjoy making just for yourself?'],
  ['What small pleasure have you come to look forward to each week?', 'What is getting in the way of time for a favorite hobby?', 'Which creative project keeps drawing you back this month?'],
  ['Which traditions have brought you the most joy this year?', 'Where have other people’s plans crowded out your own interests?', 'What would you enjoy learning over several seasons?']
 ]
};
const themesByArea={
 Life:['Room to follow your instincts','A choice between priorities','A clearer sense of purpose'],
 Relationships:['A chance to share the load','Expectations worth clarifying','One agreement to revisit'],
 Love:['An opening for affection','Different romantic rhythms','A wish worth expressing'],
 Friendship:['An easy way to reconnect','Room for different social needs','A friendship to nurture'],
 Money:['Clarity about what feels worthwhile','Different ideas of fairness','A closer look at values'],
 Health:['Space for a comfortable routine','Competing demands on your time','A chance to notice your pace'],
 Happiness:['Room for small pleasures','Enjoyment versus obligation','A creative interest to explore'],
 Business:['An opening for collaboration','A trade-off between scope and time','One opportunity to explore']
};
const areaIcons=[
 'M12 2L21 11L12 22L3 11ZM12 6V17M7 11H17',
 'M9 15L15 9M10 6L12 4A5 5 0 0 1 20 12L18 14M6 10L4 12A5 5 0 0 0 12 20L14 18',
 'M12 21C-10 7 8 -2 12 7C16 -2 34 7 12 21Z',
 'M12 8A4 4 0 1 1 4 8A4 4 0 1 1 12 8M1 21A7 7 0 0 1 15 21M16 4A4 4 0 0 1 16 12M17 14Q23 15 23 21'
];
function lifeBasis(area,r,index,natal,calendar){
 const anchor=i=>natal?natal[i].x:r.sign*30+15;

 const lines=area.ids.map(i=>{
  const target=anchor(i);
  const reference=natal?`natal ${bodies[i]} in ${signs[natal[i].s]} (${natal[i].deg})`:`15° ${signs[r.sign]}, the sign midpoint`;
  if(calendar)return `Each day’s ${bodies[i]} and Moon are compared with ${reference}.`;
  const separation=p=>Math.abs(diff(p.x,target)).toFixed(1)+'°';
  return `${bodies[i]} in ${signs[r.sky[i].s]} is ${separation(r.sky[i])} from ${reference}. The Moon in ${signs[r.sky[1].s]} is ${separation(r.sky[1])} from that same point.`
 });
 const counts=calendar?r.areas[index].counts:r.strengths[index];
 return `<details><summary>Why this reading?</summary>
 <p>${area.why}</p><p>${lines.join(' ')}</p>
 <p>At device-local noon, each planet contributes 65% and the Moon 35% to its reading. ${area.ids.length===2?'We average both readings. ':''}Angles near 60° or 120° favor ease, 90° or 180° tension, and 0° focus. These are broad scores, not exact aspects.</p>
 <p>${calendar?'Days by theme':'Symbolic scores out of 100'} · ${counts.map((n,i)=>tags[i]+' '+n).join(' · ')}</p></details>`
}
function lifeCards(r,natal=null,unit='today'){
 const calendar=unit!=='today';
 const horizon=['today','month','year'].indexOf(unit);
 const order=[4,5,6,7,3,2,0,1];
 return `<div class="grid lifeGrid">${order.map(i=>{
  const area=lifeAreas[i],data=calendar?r.areas[i]:null;
  const tones=calendar?data.tied:[r.life[i]];
  const names=area.ids.map(j=>bodies[j]).join(' + ');
  const stamp=calendar?(unit==='year'?String(r.first.getFullYear()):fmt(r.first,{month:'short',year:'numeric'})):fmt(r.date);
  const timing=calendar?` · ${data.count} of ${r.total} days${tones.length>1?' each':''}`:''; 
  const questions=tones.map(k=>{
   const run=data?.runs[k];
   const stretch=run?`<span class="run">${tones.length>1?tags[k]+' · ':''}${run.length>1?'Longest stretch':'Example day'} · ${fmt(run.start)}${run.length>1?' – '+fmt(run.end):''}</span>`:'';
   return `<p><strong>${themesByArea[area.name][k]}</strong>${reflections[area.name][horizon][k]}${stretch}</p>`
  }).join('');
  return `<article aria-label="${area.name}"><div class="row"><i class="a${[0,1,2,3,1,0,3,2][i]}">${icon(i+3)}</i><div class="themes">${tones.map(badge).join('')}</div></div>
   <h3>${area.name}</h3><div class="frequency">${stamp} · ${names}${timing}</div>${questions}
   ${lifeBasis(area,r,i,natal,calendar)}</article>`
 }).join('')}</div>`
}
