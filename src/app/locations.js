 const city=$('#city'),localZones=['Europe/London','Asia/Baghdad','Asia/Yerevan','America/New_York','Asia/Tokyo','Asia/Dubai','Australia/Sydney','UTC'];
 const zoneNames=[...new Set([...localZones,...(typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):[])])].filter(z=>z!==zone);
 const cityName=z=>z.split('/').pop().replaceAll('_',' ');
 city.innerHTML=zoneNames.map(z=>'<option value="'+z+'">'+cityName(z)+(localZones.includes(z)?'':' · '+z.split('/')[0])+'</option>').join('');
 function otherTime(t){return new Intl.DateTimeFormat('en-US',{timeZone:city.value,year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(t)}
 function locationCompare(){
  $('#locationBox').hidden=!isValid||mode===1;
  if(!isValid||mode===1)return;
  const a=+sign.value,i=mode===0?chosen():ruling[a],current=+instant;
  $('#placeSummary').textContent='Compare local times · '+cityName(city.value)+' · '+otherTime(current).replace(/, \d+,/,',');
  $('#cityTime').innerHTML='<b>Los Angeles</b> · '+human.format(current)+'<br><b>'+cityName(city.value)+'</b> · '+otherTime(current);
  $('#cityReading').innerHTML='<b>'+signs[a]+' · '+bodies[i]+' in '+signs[sky[i].s]+'</b> '+pill(activeTone(sky[i].s,a))+' in both places. All ten readings match at this instant.';
 }
 city.onchange=()=>{locationCompare();if(mode===7&&currentEvents.length)readEvent(+sign.value)};
