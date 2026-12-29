 const zone='America/Los_Angeles',minute=60000,oneDay=86400000;
 const partsFmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 const human=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 const monthFmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'long',year:'numeric'});
 const clockFmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'});
 function parts(t){
  const p=Object.fromEntries(partsFmt.formatToParts(t).map(x=>[x.type,x.value]));
  return {date:p.year.padStart(4,'0')+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute,sec:p.second,abbr:p.timeZoneName};
 }
 function choices(date,time){
  const wall=Date.parse(date+'T'+time+':00Z');
  if(!Number.isFinite(wall))return [];
  const offsets=[-oneDay,oneDay].map(n=>{
   const probe=Math.max(-62135510400000,wall+n),p=parts(probe);
   return probe-Date.parse(p.date+'T'+p.time+':'+p.sec+'Z')
  });
  return [...new Set(offsets)].map(o=>wall+o).filter(t=>{if(!Number.isFinite(t))return false;const p=parts(t);return p.date===date&&p.time===time}).sort((x,y)=>x-y)
 }
 const norm=x=>(x%360+360)%360,diff=(a,b)=>norm(a-b+180)-180;
 const lon=(i,t)=>norm(A.Ecliptic(A.GeoVector(bodies[i],new Date(t),true)).elon);
 const rate=(i,t)=>diff(lon(i,t+30*minute),lon(i,t-30*minute))*24;
 const pad=n=>String(n).padStart(2,'0');
 function position(i,t){
  const x=lon(i,t),s=Math.floor(x/30),ang=Math.min(1799,Math.round(x%30*60)),speed=i<2?1:rate(i,t);
  if(!Number.isFinite(x+speed))throw Error('Invalid coordinates');
  return {x,s,deg:Math.floor(ang/60)+'°'+pad(ang%60)+'′',rx:speed<0,station:Math.abs(speed)<0.0001}
 }
