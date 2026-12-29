const simple=document.getElementById('simple'),classic=document.getElementById('classic');
const $=q=>simple.querySelector(q);
let toolsView;
// The planner keeps its existing controls, data and handlers under the simple header.
function syncPlannerHeader(planner,s){
 simple.hidden=!planner;
 classic.querySelector('header').hidden=planner;
 simple.classList.toggle('planning',planner);
 if(planner){
  mode='opportunities';
  selected=s;
  updateHeader()
 }
}
function openAlmanac(planner=false){
 classic.hidden=false;
 document.getElementById('simpleStyle').media='not all';
 document.getElementById('classicStyle').media='all';
 toolsView??=initClassic();
 toolsView.open(selected,planner);
 if(!planner)document.getElementById('backSimple').focus();
 window.scrollTo(0,0)
}
function showSimple(){
 if(!classic.hidden)selected=toolsView.sign();
 simple.hidden=false;
 classic.hidden=true;
 simple.classList.remove('planning');
 document.getElementById('simpleStyle').media='all';
 document.getElementById('classicStyle').media='not all';
 updateHeader()
}
$('#full').onclick=()=>openAlmanac();
document.getElementById('backSimple').onclick=()=>{
 const changed=selected!==toolsView.sign();
 selected=toolsView.sign();
 if(mode==='opportunities')openAlmanac(true);
 else{
  showSimple();
  if(changed&&mode!=='chart')draw();
  paintSky()
 }
 $('#full').focus();
 window.scrollTo(0,0)
};
const glyph=i=>String.fromCodePoint(9800+i)+'︎';
const fmt=(d,options={month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',options);
const full=d=>fmt(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
let selected=0,mode='today',day=0,chart=null,span=1,period=0,editing=false;
let today=shiftDate(new Date());
const localZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
const icons=[
'M2 8Q5 5 9 8T16 8T22 8 M2 13Q5 10 9 13T16 13T22 13 M2 18Q5 15 9 18T16 18T22 18',
'M14 2L4 14H11L10 22L20 10H13Z',
'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z M19 2V6M17 4H21',
'M4 7H20Q22 7 22 9V19Q22 21 20 21H4Q2 21 2 19V9Q2 7 4 7ZM8 7V5Q8 3 10 3H14Q16 3 16 5V7M2 12Q12 16 22 12M12 12V16',
'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M15 8C8 5 7 12 12 12S16 19 9 16M12 5V7M12 17V19',
'M12 21C-9 7 8 -2 12 7C16 -2 33 7 12 21ZM3 13H8L10 10L13 16L15 13H21'
,...areaIcons];
const icon=i=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`;
const leads=['A conversation could open a door.','Competing priorities may test your patience.','One clear goal may hold your attention.'];
const badge=k=>`<span class="badge t${k}">${tags[k]}</span>`;
function placements(ps,title){
 return `<details><summary>${title}</summary><div class="positions">${ps.map((p,i)=>`<div>${bodies[i]} <b>${signs[p.s]} · ${p.deg}</b></div>`).join('')}</div></details>`
}
function daily(){
 const week=Array.from({length:8},(_,i)=>outlook(shiftDate(today,i),selected));
 const r=week[day];
 return `<section class="hero withSky dayBrief"><div class="reading" aria-live="polite">
 <small>${full(r.date)} · Sun sign · ${tags[r.kind]}</small>
 <h1><span>${glyph(selected)}</span> ${signs[selected]}</h1>
 <p>${leads[r.kind]} ${areas[r.topic][1]}</p>
 </div></section>
 <details class="dailyMath"><summary>Sky map &amp; reading details</summary>
 <div class="meters">${r.scores.map((v,i)=>`<div class="t${i}">${tags[i]} <b>${v}%</b><div><div style="width:${v}%"></div></div></div>`).join('')}</div>
 ${skyEvidence(r,selected)}
 ${skyPanel()}
 <div class="skyFoot"><span>Next lunar phase</span> <b id="skyNext"></b></div>
 ${skyGuide()}
 ${placements(r.sky,'Planet positions · '+fmt(r.date)+' at noon')}
 </details>
 <div class="row section"><h2>Daily outlook</h2><span>${fmt(today)} – ${fmt(week.at(-1).date)}</span></div>
 <div class="week">${week.map(({date,kind},i)=>`<button data-day="${i}" aria-pressed="${day===i}" class="t${kind}"><strong>${i?fmt(date,{weekday:'short'}):'Today'}</strong> ${fmt(date)}${icon(kind)}<b>${tags[kind]}</b></button>`).join('')}</div>
 <h2>Life areas · ${fmt(r.date,{month:'short',day:'numeric',year:'numeric'})}</h2>
 <p>${signs[selected]} · Sun sign and calculated noon positions · No birth chart used.</p>
 ${lifeCards(r)}
 <details><summary>How to read the outlook</summary><p>Ease suggests room to move, tension suggests a trade-off, and focus points to a priority. The bars show independent symbolic strengths, not probabilities. The strongest sets the day’s theme.</p><p>We compare the Sun through Saturn with the middle of your sign at local noon, giving the Moon extra weight. The sky map’s stars are reference points only. Each life area explains which planets it uses.</p></details>`
}
const options=(value,lasting=false)=>`<select id="${lasting?'matchRange':'range'}" aria-label="Outlook period">${(lasting?[0,1,2,3,12]:[1,2,12]).map(m=>`<option value="${m}" ${value===m?'selected':''}>${m===0?'Lasting compatibility':m===12?'Next year':m===1?'Next month':'Next '+m+' months'}</option>`).join('')}</select>`;
function birthForm(){
 return `<section class="hero short"><small>Personal outlook</small><h1>Your birth chart</h1><p>See your strengths and make a plan for the next month, two months or year.</p></section>
 <form autocomplete="off"><h2>Birth details</h2><p>Your details stay in this tab. Clear them anytime or reload to start over.</p>
 <div class="inputs"><label>Birth date<input required type="date" id="dob" min="1900-01-01" max="${dateKey(today)}" value="${chart?.date||''}"></label>
 <label>Birth time<input required type="time" id="time" value="${chart?.time||''}"></label>
 <div><label for="zoneSearch">Birth time zone</label><input type="hidden" id="zone" value="${chart?.zone||''}"></div></div>
 <div id="foldChoice" hidden></div>
 <p>Use the time zone of your birthplace. Without a recorded time or zone, personal transits are unavailable. <button type="button" data-mode="today" class="signOnly">See the ${signs[selected]} sign outlook</button></p>
 <p role="alert"></p><button class="primary">${chart?'Update':'Create'} chart</button> <button type="button" id="clear">Clear details</button></form>`
}
let chartUnit='today';
function chartLife(ps){
 const daily=chartUnit==='today';
 const title={today:'Today',month:'This month',year:'This year'}[chartUnit];
 const r=daily?outlook(today,ps[0].s,ps):chartPeriod(today,chartUnit,ps);

 const summary=daily?fmt(today,{month:'short',day:'numeric',year:'numeric'})+' · '+leads[r.kind]+' These readings compare noon positions with your birth chart.':
  (chartUnit==='year'?String(today.getFullYear()):fmt(today,{month:'long',year:'numeric'}))+
  ' · Your birth chart’s most frequent daily themes for the full calendar '+chartUnit+', including past days.';
 return `<section id="chartLife"><div class="row section"><h2>${title} in your chart</h2>
 <div class="lifeTabs" role="group" aria-label="Life area period">${['today','month','year'].map((unit,i)=>`<button data-unit="${unit}" aria-pressed="${unit===chartUnit}">${['Today','This month','This year'][i]}</button>`).join('')}</div></div>
 <p>${summary}</p>
 ${lifeCards(r,ps,chartUnit)}
 </section>`
}
const oppositeNotes=[
 'Aries can get a plan moving while Libra helps both people feel heard. A quick decision may feel rushed to Libra, and a long discussion may frustrate Aries.',
 'Taurus can offer stability while Scorpio brings difficult feelings into the open. A desire to keep things familiar may clash with a need for change.',
 'Gemini can uncover useful details while Sagittarius keeps the bigger picture in view. More questions may feel distracting when one person is ready to choose a direction.',
 'Cancer can make space for feelings while Capricorn turns shared goals into plans. Practical advice can feel dismissive when someone wants to be heard.',
 'Leo can bring warmth and personal expression while Aquarius opens the door to new perspectives. A need for individual recognition may compete with the group’s priorities.',
 'Virgo can turn a dream into a routine while Pisces makes room for imagination. Detailed feedback may feel restrictive when an idea is still taking shape.'
];

function birthView(){
 if(!chart||editing)return birthForm();
 const ps=chart.ps;
 const plan=forecastPlan(today,span,ps);
 return `<div class="row section"><h2>Your birth chart</h2><div><button id="edit">Edit details</button><button id="clear">Clear chart</button></div></div>

 <div class="birthLead"><small>Birth chart · Sun in ${signs[ps[0].s]} · Moon in ${signs[ps[1].s]}</small><p>${placementReading(0,ps[0]).strength} ${placementReading(1,ps[1]).reflection}</p></div>
 <details class="chartExplainer"><summary>Sun, Moon &amp; Venus · Explore your placements</summary>
 ${placementCards(ps)}
 ${placements(ps,'All birth placements')}</details>
 ${chartLife(ps)}
 <div class="row section"><h2>Your plan</h2>${options(span)}</div>
 <p>Each period pairs a theme from your chart with one day to put it into practice.</p>
 <section class="list">${plan.map(({from,last,kind,peak})=>`<div><b>${fmt(from)} – ${fmt(last)}</b>${badge(kind)}<p><b>${fmt(peak.date)}</b> · ${areas[peak.topic][1]}</p></div>`).join('')}</section>`
}
const sameNotes=[
 'Two Aries may love jumping into a new plan together. If both want to lead, a small decision can turn into a contest.',
 'Two Taurus partners may find comfort in familiar rituals. If neither wants to change course, an old routine can outlive its purpose.',
 'Two Geminis may keep each other curious with a steady stream of ideas. Both might move on before deciding which one to try.',
 'Two Cancers may notice small shifts in each other’s moods. Both might expect the other to sense a need that hasn’t been spoken.',
 'Two Leos may cheer each other on with warmth and enthusiasm. If both want the spotlight, a quiet effort might go unnoticed.',
 'Two Virgos may show care by making daily life easier. If both focus on what needs fixing, they may forget to say what’s working.',
 'Two Libras may give each other room to weigh every option. Both might hold back a real preference to keep the peace.',
 'Two Scorpios may appreciate a strong sense of privacy and trust. If both wait for the other to open up, a worry may linger.',
 'Two Sagittarians may feel at home exploring something new together. Both might overlook the practical details of getting there.',
 'Two Capricorns may enjoy working toward a shared goal. If every weekend becomes a project, rest can slip off the calendar.',
 'Two Aquarians may give each other freedom to follow unusual interests. Both might assume that a little space is always welcome.',
 'Two Pisces partners may connect through imagination and empathy. If both avoid a difficult conversation, plans can stay vague.'
];
// Copy for the computed pairs. These observations never enter the calculation.
const pairNotes={
 'Aries Leo':'Aries may get an idea moving and Leo keep it alive. Both may want to take the lead.',
 'Aries Sagittarius':'Aries may welcome the adventures Sagittarius suggests. Both can rush past the practical details.',
 'Taurus Cancer':'Taurus may bring a steady routine and Cancer a sense of care. Both can hesitate to raise an uncomfortable issue.',
 'Gemini Aquarius':'Gemini’s questions may give Aquarius fresh ideas. A lively debate can crowd out a quieter emotional need.',
 'Leo Sagittarius':'Leo may give a shared adventure a purpose while Sagittarius opens up new possibilities. Changing plans can test Leo’s loyalty to the original idea.',
 'Taurus Virgo':'Taurus may steady a project that Virgo keeps improving. A helpful suggestion can sound like criticism.',
 'Cancer Virgo':'Cancer may notice a worry and Virgo find a practical solution. Advice can come before either feels heard.',
 'Gemini Libra':'Gemini may offer choices and Libra weigh them fairly. The conversation can outlast the decision.',
 'Libra Aquarius':'Libra may help others hear an unconventional idea from Aquarius. A push for consensus can feel limiting.',
 'Cancer Scorpio':'Cancer’s patience may help Scorpio open up. Both can retreat into silence after a hurt.',
 'Scorpio Pisces':'Scorpio may value the empathy Pisces offers. Intense questions can feel intrusive when Pisces needs space.',
 'Taurus Capricorn':'Taurus may bring patience to Capricorn’s long-term plans. A shared routine can turn into a rule neither wants to question.',
 'Taurus Pisces':'Taurus may help turn a dream into a plan. Pisces may want more room to improvise.'
};
function matchBasis(s,i){
 const linkText=rulerLinks(s,i).map(([a,b])=>
  `${bodies[ruling[a]]} rules ${signs[a]} and is a traditional ruler of ${signs[b]}’s element (${els[b%4].toLowerCase()}).`).join(' ');
 const gap=dist(s,i);
 return `<p><b>${signs[i]} · ${links[gap]} by sign (${gap*30}°)</b><br>Traditional rulers · ${bodies[ruling[s]]} and ${bodies[ruling[i]]}. ${linkText}</p>`
}
function signComparison(s,featured,opposite,datedTip){
 const tied=featured.length>1;
 const descriptions=featured.map(m=>{
  const key=[signs[Math.min(s,m.i)],signs[Math.max(s,m.i)]].join(' ');
  return `<p>${tied?`<b>${m.name}</b> · `:''}${pairNotes[key]}</p>${datedTip(m)}`
 }).join('');
 return `<section class="signComparison" aria-label="Compatibility for ${signs[s]}">
 <p>Sun-sign suggestions for reflection. They can’t predict how a relationship will turn out.</p>
 <div class="pairCards">
 <article aria-labelledby="matchLabel matchNames">
  <div class="pairHead"><span aria-hidden="true">${tied?'✦':glyph(featured[0].i)}</span><div><small id="matchLabel">${tied?'Traditional best matches · Tie':'Traditional best match'}</small><h2 id="matchNames">${featured.map(m=>m.name).join(' &amp; ')}</h2></div></div>
  ${descriptions}
  <details><summary>${tied?'Why these signs tie':'Why '+featured[0].name+'?'}</summary>
  <p>Of the four signs linked by sextile or trine, ${tied?'these two share the highest count of ruler links':'this sign has the most ruler links'} with ${signs[s]}. We check both directions.</p>
  ${featured.map(m=>matchBasis(s,m.i)).join('')}</details>
 </article>
 <article aria-labelledby="oppositeLabel oppositeName">
  <div class="pairHead"><span aria-hidden="true">${glyph(opposite.i)}</span><div><small id="oppositeLabel">Opposite sign</small><h2 id="oppositeName">${opposite.name}</h2></div></div>
  <p>${oppositeNotes[s%6]}</p>
  ${datedTip(opposite)}
  <details><summary>What makes this the opposite?</summary><p>${signs[s]} and ${opposite.name} sit six signs apart (180° by sign). This comparison highlights a contrast and is separate from the match ranking. Talk about ${axis[s%6]}. ${bridges[6]}</p></details>
 </article>
 </div>
 <details class="pairSources"><summary>How the app chooses matches &amp; sources</summary>
 <p>The app starts with the four signs two or four steps away in either direction. These are sextiles and trines by sign, traditionally associated with cooperation and ease. For each pair, we count one link when a sign’s traditional ruler also rules the other sign’s element. We check both ways and show all ties for the highest count.</p>
 <p>For ${signs[s]}, the sign ruler is ${bodies[ruling[s]]}. We use both primary day and night rulers from the <a href="https://www.opaastrology.org/magazine/OPA-TEA-September-Equinox-2023.pdf#page=49" target="_blank" rel="noopener noreferrer">Dorothean triplicity table</a> without assuming a birth time. Counting links is this app’s interpretation.</p>
 <p>${els.map((el,i)=>el+' · '+elementRulers[i].join(' and ')).join('<br>')}</p>
 <p>The optional outlook uses calculated Mercury and Venus positions relative to sign midpoints for dates and ordering. The featured choices use no planetary or star positions. Exact aspects require degrees. Comparing two birth charts would require both people’s birth dates, local times and places. This view collects none of those details.</p>
 <p>For the astrological traditions, see <a href="https://cafeastrology.com/articles/signcompatiblitygrid.html" target="_blank" rel="noopener noreferrer">Cafe Astrology’s sign grid</a>, <a href="https://www.tarot.com/astrology/elements-and-modalities-by-zodiac-sign" target="_blank" rel="noopener noreferrer">Tarot.com on elements and modalities</a> and <a href="https://www.astro.com/faq/fq_fh_partner_e.htm" target="_blank" rel="noopener noreferrer">Astrodienst on synastry</a>.</p>
 <p>In Swedish register data, <a href="https://doi.org/10.1186/s41118-020-00103-5" target="_blank" rel="noopener noreferrer">Helgertz and Scott (2020)</a> found no consistent evidence that astrologically favored couples married more often or divorced less often.</p>
 </details></section>`
}
function compatibility(selected){
 const {featured,opposite,others}=pairingGroups(selected,today,period);
 const dateLabel=d=>fmt(d,{month:'short',day:'numeric',year:'numeric'});
 function connectionTip(peak,gap){
  if(!period)return bridges[gap];
  const sky=dailySky(peak.d);
  return ['Plan a small adventure together.','Share a favorite meal and talk about your week.','Trade ideas for a project you could start together.','Make time for a private conversation about what you both need.'][sky[3].s%4]
 }
 const datedTip=({peak,gap})=>period?`<p class="datedTip"><b>${dateLabel(peak.d)}</b> · ${connectionTip(peak,gap)}</p>`:'';
 function pairExample(i){
  const note=elementVideo(selected,i);
  return note?'<details><summary>'+els[selected%4]+' and '+els[i%4]+' together</summary>'+note+'</details>':''
 }
 const card=({name,i,gap,peak})=>`<article><small>${period?dateLabel(peak.d):gap===0?'Same sign':gap===4?'Shared element · '+els[i%4]:pairTheme[gap]}</small><h3>${glyph(i)} ${name}</h3><p>${gap===0?sameNotes[i]:name+' brings a knack for '+voices[i]+'.'} ${connectionTip(peak,gap)}</p>${pairExample(i)}</article>`;
 return `${signComparison(selected,featured,opposite,datedTip)}
 <div class="row section"><h2>More sign pairings</h2>${options(period,true)}</div>
 <p>${period?'From '+fmt(today)+' through '+fmt(shiftDate(today,-1,period))+', calculated Mercury and Venus positions inform the dates for all 12 pairings.':'Explore other pairings for '+signs[selected]+', or choose a period to see a suggested date for each sign.'}</p>
 <div class="grid">${others.slice(0,4).map(card).join('')}</div>
 <details><summary>Other signs</summary><div class="grid">${others.slice(4).map(card).join('')}</div></details>`
}
function updateHeader(){
 simple.querySelectorAll('nav [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 $('.picker span').textContent=glyph(selected);
 $('#sign').value=selected;
}
function draw(){
 updateHeader();
 if(mode==='opportunities')return;
 const keepSky=$('.dailyMath')?.open,keepChart=$('.chartExplainer')?.open;
 $('main').innerHTML=mode==='today'?daily():birthView();
 if(keepSky&&$('.dailyMath'))$('.dailyMath').open=true;
 if(keepChart&&$('.chartExplainer'))$('.chartExplainer').open=true;
 if($('#zone'))attachZoneSearch($('#zone'));
 paintSky()
}
$('#sign').innerHTML=signs.map((s,i)=>`<option value="${i}">${s}</option>`).join('');
simple.addEventListener('change',e=>{
 if(e.target.id==='skyCity'){siteKey=e.target.value;paintSky();return}
 if(e.target.id==='sign'){
  selected=+e.target.value;
  if(mode==='opportunities'){toolsView.open(selected,true);return}
  if(mode==='chart')mode='today';
  day=0
 }else if(e.target.id==='range'){
  span=+e.target.value
 }else return;
 draw();
 if(e.target.id==='range')$('#range').focus({preventScroll:true})
});
simple.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.hours!==undefined){
  skyOffset=+b.dataset.hours;
  simple.querySelectorAll('[data-hours]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  paintSky();return
 }
 if(b.dataset.unit){
  chartUnit=b.dataset.unit;
  $('#chartLife').outerHTML=chartLife(chart.ps);
  $('#chartLife [aria-pressed=true]').focus({preventScroll:true});
  return
 }
 if(b.dataset.mode==='opportunities'){openAlmanac(true);return}
 if(b.dataset.mode&&!classic.hidden)showSimple();
 if(b.dataset.mode){if(mode==='today'&&b.dataset.mode==='today'){day=0;skyOffset=0}mode=b.dataset.mode;editing=false}
 else if(b.dataset.day!==undefined){day=+b.dataset.day;skyOffset=0}
 else if(b.id==='clear'){chart=null;editing=false;span=1;chartUnit='today'}
 else if(b.id==='edit')editing=true;
 else return;
 draw();
 if(b.dataset.day!==undefined)$('[data-day="'+day+'"]').focus({preventScroll:true})
});
simple.addEventListener('input',e=>{
 if($('#foldChoice')&&e.target.id!=='fold'){
  $('#foldChoice').hidden=true;
  $('#foldChoice').replaceChildren();
  $('[role=alert]').textContent=''
 }
});
simple.addEventListener('submit',e=>{
 e.preventDefault();
 const date=$('#dob').value,time=$('#time').value,z=$('#zone').value;
 try{
  const result=recordedInstant(date,time,z,$('#fold')?.value||'');
  if(result.choices){
   const box=$('#foldChoice');
   box.hidden=false;
   box.innerHTML=`<label>This clock time occurred twice. Which offset was recorded?
    <select required id="fold"><option value="">Choose an occurrence</option>${result.choices.map((item,i)=>`<option value="${item.t}">${i?'Later':'Earlier'} · ${offsetLabel(item.offset)}</option>`).join('')}</select></label>`;
   $('#fold').focus();
   return
  }
  const {t}=result;
  if(t>Date.now())throw Error('Choose a birth time in the past.');
  chart={date,time,zone:z,ps:natalFor(t,null).ps};
  if(selected!==chart.ps[0].s){day=0;skyOffset=0}
  selected=chart.ps[0].s;
  editing=false;
  draw()
 }catch(err){$('[role=alert]').textContent=err.message}
});
draw();

function refreshDate(){
 const now=shiftDate(new Date());
 if(+now===+today){paintSky();return}
 today=now;skyOffset=0;
 day=0;
 if($('#dob'))$('#dob').max=dateKey(today);
 else draw()
}
document.addEventListener('visibilitychange',refreshDate);
setInterval(refreshDate,60000);
