 const birthForm=$('#birthForm'),bdate=$('#bornDay'),btime=$('#bornTime'),unknownTime=$('#noClock'),birthCity=$('#bornCity'),btz=$('#bornZone'),boff=$('#bornOffset'),blat=$('#bornLat'),blng=$('#bornLng'),bfold=$('#bornFold');
 const placeIds=Object.keys(placeData),cityLabel=z=>cityName(z)+' · '+placeData[z][2]+' · '+z.split('/')[0];
 const featured=['America/Los_Angeles','Asia/Baghdad','Asia/Yerevan','Europe/London','America/New_York','Asia/Tokyo','Australia/Sydney'];
 const locationOptions=zones=>zones.map(z=>'<option value="'+z+'">'+cityLabel(z)+'</option>').join('');
 birthCity.innerHTML='<option value="">Custom coordinates or zone only</option><optgroup label="Quick choices">'+locationOptions(featured)+'</optgroup><optgroup label="Reference locations">'+locationOptions(placeIds.filter(z=>!featured.includes(z)).sort((a,b)=>cityLabel(a).localeCompare(cityLabel(b))))+'</optgroup>';
 btz.innerHTML='<option value="">Select a zone</option><option value="fixed">Known UTC offset</option><option value="UTC">UTC</option>'+placeIds.slice().sort().map(z=>'<option>'+z+'</option>').join('');
 btz.hidden=true;
 const syncZone=attachZoneSearch(btz,true);
 $('#bigThree').innerHTML=['Sun · What do I want to grow into?','Moon · What helps me feel nourished?','Rising · How do I enter a new situation?'].map((s,i)=>'<div class="trioRow">'+(i===2?svgIcon('<path d="M2 16h20M5 16a7 7 0 0 1 14 0M12 3v3M3 6l2 2m16-2-2 2M6 20h12"/>'):pic(i))+'<span>'+s+'</span></div>').join('');
 let birthResult=null,chosenBirth=0;
 const bError=msg=>{$('#birthError').textContent=msg;$('#birthError').hidden=!msg};
 function invalidate(clearFold=true){
  if(plUse||plReturn?.chart)plStop();
  $('#plBring').hidden=true;
  awChart.clear();birthResult=null;birthBrief();bError('');
  $('#birthOverview').hidden=$('#placements').hidden=$('#birthCross').hidden=true;
  $('#birthIntro').hidden=false;
  for(const id of ['birthStamp','birthNotice','birthTrio','birthRows','birthLearn','houseTable','crossList','crossStamp','placementNote','wheelPick','wheelArt','wheelExplain','linkCount','linkList'])$('#'+id).replaceChildren();
  if(clearFold){$('#foldField').hidden=true;bfold.replaceChildren()}
  btime.disabled=unknownTime.checked;$('#offsetField').hidden=btz.value!=='fixed';
 }
 birthForm.addEventListener('input',e=>{
  if(e.target===blat||e.target===blng||e.target===btz)birthCity.value='';
  invalidate(e.target!==bfold)
 });
 birthCity.onchange=()=>{
  const z=birthCity.value;
  if(z){[blat.value,blng.value]=placeData[z];btz.value=z}
  else{blat.value='';blng.value='';btz.value=''}
  syncZone();invalidate()
 };
 btz.onchange=()=>invalidate();
 unknownTime.onchange=()=>invalidate();
 function clearBirth(){
  birthForm.reset();syncZone();bfold.replaceChildren();invalidate();chosenBirth=0;$('#crossLimit').value='3';
  $('#chartBasics').open=false;$('#wheelHouses').open=false;$('#readWheel').open=false;$('#natalLimit').value='5'
 }
 $('#bornClear').onclick=()=>{clearBirth();bdate.focus()};
 $('#bornEdit').onclick=()=>{bdate.focus();birthForm.scrollIntoView({block:'start'})};
 window.addEventListener('pagehide',clearBirth);
 function birthPlaceString(loc){
  return loc?loc[0]+'° latitude, '+loc[1]+'° longitude':'No coordinates';
 }
 function calculateBirth(){
  invalidate(false);
  try{
   const loc=coords(blat.value,blng.value);
   const zoneId=btz.value,resolve=civilResolver(bdate.value,zoneId,boff.value);
   let when;
   if(unknownTime.checked){
    if(zoneId==='fixed'&&boff.value.trim()!=='')throw Error('For an unknown time, choose a regional zone or UTC so the entire day can be checked for clock changes.');
    birthResult=untimed(resolve);
    when=bdate.value+' · '+zoneId+' · Unknown time · '+birthResult.ticks+' samples'
   }else{
    if(!/^\d\d:\d\d$/.test(btime.value))throw Error('Enter the local time to the minute or choose “I don’t know the time”.');
    const [hh,mm]=btime.value.split(':').map(Number);
    const times=resolve(hh*60+mm);
    if(!times.length)throw Error('That clock time did not occur in this zone. Check the time, daylight saving and any date change. No time was substituted.');
    if(times.length>1){
     const prior=bfold.value;
     bfold.innerHTML='<option value="">Choose which occurrence</option>'+times.map(({t,offset},k)=>'<option value="'+t+'">'+(k?'Later':'Earlier')+' · '+offsetLabel(offset)+' · '+new Date(t).toISOString().slice(11,16)+' UTC</option>').join('');
     $('#foldField').hidden=false;
     if(!times.some(x=>String(x.t)===prior)){bError('The clock repeated this time. Choose the recorded offset or use unknown time.');bfold.focus();return}
     bfold.value=prior
    }
    const {t,offset}=times.length===1?times[0]:times.find(x=>String(x.t)===bfold.value);
    birthResult=natalFor(t,loc);
    when=bdate.value+' · '+btime.value+' '+(zoneId==='fixed'?'fixed offset':zoneId)+' · '+offsetLabel(offset)+' · '+new Date(t).toISOString().slice(0,19).replace('T',' ')+' UTC · '+birthPlaceString(loc)
   }
   $('#birthStamp').textContent=when;
   renderBirth();$('#birthHeading').focus({preventScroll:true});$('#sectionBrief').scrollIntoView({block:'start'})
  }catch(e){invalidate(false);bError(e.message||'Unable to calculate. Check the details or explore a manual example.')}
 }
 birthForm.onsubmit=e=>{e.preventDefault();calculateBirth()};
 $('#bornDemo').onclick=()=>{
  clearBirth();bdate.value='2000-01-01';btime.value='12:00';btz.value='UTC';syncZone();blat.value='51.4779';blng.value='0';calculateBirth()
 };
 const nearEdge=p=>Math.min(p.x%30,30-p.x%30)<.1;
 const psLabel=p=>signs[p.s]+' '+p.deg+(nearEdge(p)?' *':'');
 function birthSigns(i){return birthResult.possible?birthResult.possible[i].map(s=>signs[s]).join(' or '):psLabel(birthResult.ps[i])}
 const birthHouse=i=>birthResult.houseBase==null?null:houseIndex(birthResult.ps[i].s,birthResult.houseBase);
 function renderBirth(){
  birthBrief();
  const b=birthResult,timed=!!b.ps,r=b.rising,assigned=b.houseBase!=null;
  $('#birthIntro').hidden=true;
  $('#birthOverview').hidden=$('#placements').hidden=false;
  $('#plBring').hidden=!timed;
  const notice=!timed?'Possible signs only. We sampled valid local half-hours and 23:59, including both sides of a repeated hour, with a small boundary allowance. A change between samples may be missed. Degrees, rising, houses, retrogrades and timed aspects are withheld.':!b.loc?'Planet positions only. Add both coordinates for the rising sign and houses.':!r?'At 66° latitude or farther north or south, this edition withholds rising and houses. The geometric intersection can become unstable near polar latitudes. Planet positions still use the center of Earth.':b.sensitive?'Within one minute the rising sign changes. Rising, its ruler and all house assignments are withheld.':'House 1 is the rising sign. These whole-sign houses depend on the time and coordinates. A few minutes can change the result.';
  $('#birthNotice').innerHTML='<p class="readingNote">'+notice+'</p>';
  const summaryNames=['Sun','Moon','Rising'];
  $('#birthTrio').innerHTML=summaryNames.map((s,i)=>{
   const target=i<2?(timed?b.ps[i].s:b.possible[i].length===1?b.possible[i][0]:null):b.houseBase;
   const value=i<2?birthSigns(i):assigned?psLabel(r):'Unavailable';
   const title=i===0?'A quality to practice':i===1?'A source of comfort':'First impressions and perception';
   return '<div class="trioRow">'+(i<2?pic(i):assigned?glyph(r.s):'<span class="orbEmpty">—</span>')+'<div>'+(i<2||assigned?qaGo(i===2?'rise':i,s+' · '+value):'<b>'+s+' · '+value+'</b>')+'<div class="caption">'+title+(target!=null?' · '+signStyle[target]:'')+'</div></div></div>'
  }).join('')+(assigned?lensInfo(r.s,b.ps[ruling[r.s]].s)+signFold(r.s):'')+'<p class="caption">The date, positions and motion are calculations. The meanings are symbolic possibilities. No placement determines a personality.</p>';
  $('#placements').classList.toggle('isTimed',timed);
  $('#backWheel').hidden=!timed;
  wheelBase();qaMenu();
  $('#placementNote').textContent=timed?'Tap a planet, sign, '+(assigned?'house number or line':'or line')+' for a plain-language answer. Use the Q&A menu for overlapping lines. * Within 0.1° of a sign boundary, verify the sign and house. Positions are estimates. ℞ indicates apparent retrograde motion.':'Each row lists the signs that may apply. Open a row to consider each possibility without picking a birth time.';
  $('#birthRows').innerHTML=bodies.map((name,i)=>{
   const h=birthHouse(i),p=b.ps?.[i];
   return '<button type="button" data-natal="'+i+'" aria-controls="birthLearn" aria-pressed="false">'+pic(i)+'<span><b>'+(timed?chartCode[i]+' · ':'')+name+(p?.station?' · Near station':p?.rx?' ℞':'')+'</b><small>'+birthSigns(i)+'</small></span>'+(h==null?'':'<span class="houseNum">House '+(h+1)+'</span>')+'</button>'
  }).join('');
  $('#wheelHouses').hidden=!assigned;
  if(assigned)$('#houseTable').innerHTML=areas.map((a,h)=>{
   const s=(r.s+h)%12,occupants=bodies.filter((_,i)=>birthHouse(i)===h);
   return '<div><div class="qaLinks">'+qaGo('h'+h,'House '+(h+1))+qaGo('s'+s,signs[s])+'</div><p>'+a[0]+'</p><small>'+(occupants.join(', ')||'No listed bodies')+'</small>'+(h===11?emptyTwelfth(b.houseBase,occupants.length):'')+signFold(s)+'</div>'
  }).join('');
  qaShow(0);updateCross()
 }
 function showNatal(i){
  chosenBirth=i;$('#wheelPick').value=String(i);
  all('[data-natal]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.natal===i));
  $('#birthLearn').innerHTML=qaBody(i);
  highlightNatal()
 }
 $('#birthRows').onclick=e=>{
  const b=e.target.closest('[data-natal]');if(!b)return;
  qaShow(b.dataset.natal);
  if(birthResult.ps||innerWidth<900){$('#birthLearn').focus({preventScroll:true});$('#birthLearn').scrollIntoView({block:'start'})}
 };
 function updateCross(){
  const b=birthResult,allow=!!b?.ps;
  $('#birthCross').hidden=!allow;
  awChart.sync();
  if(!allow)return;
  const box=$('#crossList'),open=[...box.querySelectorAll('details[data-hit][open]')].map(el=>el.dataset.hit);
  const expanded=all('#crossList [data-hit] .qaMore[open]').map(el=>el.closest('[data-hit]').dataset.hit);
  if(!isValid){$('#crossStamp').textContent='Choose a valid transit time above.';box.replaceChildren();return}
  const max=+$('#crossLimit').value,hits=crossAspects(sky,b.ps,max);
  $('#crossStamp').textContent=human.format(instant)+' · '+hits.length+' matches within '+max+'° · Choose another transit date at the top of the page.';
  box.innerHTML=hits.map(a=>{
   const {i,j,target,orb}=a,key=i+'-'+j,title=aspectText[target][0];
   return '<details class="study" data-hit="'+key+'" '+(open.includes(key)?'open':'')+'><summary>Transit '+bodies[i]+' · Natal '+bodies[j]+' <span class="hitMeta">'+title+' '+target+'° · Orb '+wheelOrb(orb)+'°</span></summary>'+qaConnection(a,true)+'</details>'
  }).join('')||'<p>No angles inside this limit. You can widen the filter.</p>';
  all('#crossList [data-hit] .qaMore').forEach(el=>el.open=expanded.includes(el.closest('[data-hit]').dataset.hit))
 }
 $('#crossLimit').onchange=updateCross;
 studySetup();
