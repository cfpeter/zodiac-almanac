function skyPlot(objects){
 const above=objects.filter(o=>o.altitude>=0);
 const points=above.map(o=>({...o,x:o.x*111,y:o.y*111}));
 const boxes=[[0,-125],[0,125],[-125,0],[125,0]].map(([x,y])=>({x,y,w:10}));
 const labels=points.map(({name,x,y,star})=>{
  const w=name.length*3.2+2;
  for(const [dx,dy] of [[w+6,0],[-w-6,0],[0,-13],[0,13],[0,25],[0,-25]]){
   const cx=x+dx,cy=y+dy;
   if(Math.abs(cx)+w>134||Math.abs(cy)>126)continue;
   if(boxes.some(b=>Math.abs(cx-b.x)<b.w+w&&Math.abs(cy-b.y)<14))continue;
   if(points.some(p=>Math.abs(cx-p.x)<w+5&&Math.abs(cy-p.y)<10))continue;
   boxes.push({x:cx,y:cy,w});
   return `${Math.abs(dy)>15?'<path stroke="#aab6ce" d="M'+x+' '+y+'V'+(cy-Math.sign(dy)*7)+'"/>':''}<text x="${cx}" y="${cy}" fill="${star?'#b9ddff':'#ffe1a3'}">${name}</text>`
  }
  return ''
 }).join('');
 return `<svg class="skymap" viewBox="-136 -136 272 272" role="img" aria-label="Calculated sky above the horizon. ${above.map(o=>o.name).join(', ')}">
 <g stroke="#7998b5" fill="none" stroke-width=".7"><circle r="111" fill="#102541"/>
 <g opacity=".55" stroke-dasharray="3 4"><circle r="74"/><circle r="37"/><path d="M0 -111V111M-111 0H111M-78 -78L78 78M-78 78L78 -78"/></g></g>
 <g fill="#dbe4ef"><text y="-124">N</text><text y="125">S</text><text x="-125">E</text><text x="125">W</text></g>
 ${points.map(o=>`<g transform="translate(${o.x} ${o.y})" fill="${o.star?'#b9ddff':'#ffda8f'}"><title>${o.name} · ${o.altitude.toFixed(1)}° ${o.direction}</title><circle r="7" opacity=".13"/>${o.star?'<path d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>':'<circle r="3.5"/>'}</g>`).join('')}${labels}</svg>`
}
function skyEvidence(r,s){
 const ref=s*30+15;
 const contributors=r.sky.map((p,i)=>({i,angle:Math.abs(diff(p.x,ref)),value:signals(p.x,ref)[r.kind]*(i===1?(.65+.35*r.sky.length):.65)})).sort((a,b)=>b.value-a.value);
 const {i,angle}=contributors[0];
 return `<details><summary>Why ${tags[r.kind].toLowerCase()} for ${signs[s]}?</summary>
 <p>At device-local noon on ${fmt(r.date)}, ${i<2?'the ':''}${bodies[i]} is ${angle.toFixed(1)}° from the midpoint of ${signs[s]} along the zodiac. It contributes most to ${tags[r.kind].toLowerCase()} after weighting. This reading emphasizes angles near ${['60° and 120°','90° and 180°','0°'][r.kind]}.</p>
 <p>The scores average the Sun through Saturn, with extra weight for the Moon. The map uses your chosen city and time. The scores use Earth-centered positions at noon. Changing the city or map time won’t change them. The stars are landmarks only.</p></details>`
}
let siteKey=Object.hasOwn(placeData,Intl.DateTimeFormat().resolvedOptions().timeZone)?Intl.DateTimeFormat().resolvedOptions().timeZone:'America/Los_Angeles';
let skyOffset=0;
const siteName=k=>k.split('/').at(-1).replaceAll('_',' ')+' · '+placeData[k][2];
const siteList=Object.keys(placeData).sort((a,b)=>siteName(a).localeCompare(siteName(b)));
function skyPanel(){
 return `<div class="skyPanel"><div id="plot"></div><div class="skyControls">
 <small>Calculated sky</small>
 <select aria-label="Observing city" id="skyCity">${siteList.map(k=>`<option value="${k}" ${k===siteKey?'selected':''}>${siteName(k)}</option>`).join('')}</select>
 <div id="skyTime"></div>
 <div class="times">${[0,6,12].map(h=>`<button data-hours="${h}" aria-pressed="${h===skyOffset}">${h?'+'+h+'h':day?'Same time':'Now'}</button>`).join('')}</div>
 <div id="skyMoon"></div>
 <div class="legend"><span>● Solar system</span> <span>✦ Stars</span></div>
 </div></div>`
}
function paintSky(){
 if(!$('#plot')||simple.hidden)return;
 const d=new Date();
 d.setDate(d.getDate()+day);
 d.setTime(+d+skyOffset*3600000);
 const sky=skyAt(d,...placeData[siteKey]);
 // Some older browsers lack newly assigned IANA city identifiers.
 const timeZone=Intl.supportedValuesOf('timeZone').includes(siteKey)?siteKey:localZone;
 const stamp=t=>fmt(t,{month:'short',day:'numeric',timeZone})+' · '+t.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZoneName:'short',timeZone});
 $('#plot').innerHTML=skyPlot(sky.objects);
 $('#skyTime').textContent=stamp(d);
 $('#skyMoon').innerHTML=`Moon · ${sky.lit}% lit<br>${sky.phase<180?'Waxing':'Waning'} · ${sky.objects[0].altitude>=0?'Daylight':'Sun below horizon'}`;
 $('#skyNext').textContent=sky.nextName+' · '+stamp(sky.nextDate);
 $('#skyRows').innerHTML=sky.objects.slice().sort((a,b)=>b.altitude-a.altitude).map(o=>`<div>${o.name} <b>${o.altitude<0?'Below horizon':o.altitude.toFixed(1)+'° '+o.direction}</b></div>`).join('');
}
function skyGuide(){
 return `<details><summary>Sky map guide &amp; positions</summary>
 <p>Look up facing north with east to your left. The rim is the horizon, the center is overhead, and the dashed rings mark 30° and 60° altitude. Marker sizes and colors are illustrative. The map shows calculated positions, even in daylight. Clouds, buildings and brightness affect what you can see.</p>
 <p>The observing city is a reference point from the app’s offline list. Map times use the city’s time zone when available. Select a date below for the same device-local time on that day, then advance 6 or 12 hours.</p>
 <div id="skyRows" class="positions"></div>
 <p>Astronomy Engine calculates the geometric horizon at sea level. Eight selected stars use approximate J2000 coordinates from <a href="https://openstax.org/books/astronomy-2e/pages/j-the-brightest-twenty-stars" target="_blank" rel="noopener noreferrer">OpenStax Astronomy 2e, Appendix J</a>. The illustrated landscapes elsewhere in the app are decorative.</p></details>`
}
