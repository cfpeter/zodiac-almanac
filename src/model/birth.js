 // All civil times are resolved in the selected birth zone, independent of the dashboard.
 function offsetLabel(ms){
  const x=Math.round(Math.abs(ms)/1000);
  return 'UTC'+(ms<0?'−':'+')+pad(Math.floor(x/3600))+':'+pad(Math.floor(x/60)%60)+(x%60?':'+pad(x%60):'')
 }
 function civilResolver(date,z,fixed){
  const base=Date.parse(date+'T00:00:00Z');
  if(!Number.isFinite(base)||new Date(base).toISOString().slice(0,10)!==date||date<'1900-01-01'||date>'2099-12-31')throw Error('Choose a valid Gregorian birth date between 1900 and 2099.');
  let offset;
  if(z==='fixed'){
   const m=/^([+-])(\d\d):([0-5]\d)$/.exec(fixed.trim());
   if(!m||Number(m[2])*60+Number(m[3])>840)throw Error('Enter a signed UTC offset from −14:00 to +14:00, such as -08:00.');
   offset=()=> (m[1]==='-'?-1:1)*(Number(m[2])*60+Number(m[3]))*minute
  }else{
   if(!z)throw Error('Choose the birth place’s time zone or enter a verified UTC offset.');
   let formatter;
   try{formatter=new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',minute:'2-digit',second:'2-digit'})}
   catch(e){throw Error('This browser has no rules for this zone. Use a verified historical offset or try a browser with current time zone data.')}
   offset=t=>{
    const p=Object.fromEntries(formatter.formatToParts(t).map(o=>[o.type,o.value]));
    return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-Math.floor(t/1000)*1000
   }
  }
  const candidates=new Set();
  for(let hr=-36;hr<=60;hr+=3)candidates.add(offset(base+hr*3600000));
  return mins=>{
   const wall=base+mins*minute;
   return [...candidates].map(k=>({t:wall-k,offset:k})).filter(c=>offset(c.t)===c.offset).sort((a,b)=>a.t-b.t)
  }
 }
 function coords(lat,lonText){
  if(lat.trim()===''&&lonText.trim()==='')return null;
  if(![lat,lonText].every(v=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v.trim()))||Math.abs(+lat)>90||Math.abs(+lonText)>180)throw Error('Use both decimal coordinates, latitude −90 to 90 and longitude −180 to 180, or clear both for planets only.');
  return [+lat,+lonText]
 }
 function risingAt(t,loc){
  if(!loc||Math.abs(loc[0])>=66)return null;
  const dt=new Date(t),obs=new A.Observer(loc[0],loc[1],0);
  const mat=A.CombineRotation(A.Rotation_ECT_EQD(dt),A.Rotation_EQD_HOR(dt,obs)).rot;
  // Horizon frame is north / west / up. Solve zero altitude, then pick the eastern intersection.
  let u=mat[1][2],v=-mat[0][2];
  if(u*mat[0][1]+v*mat[1][1]>0){u=-u;v=-v}
  const x=norm(Math.atan2(v,u)*180/Math.PI);
  if(!Number.isFinite(x)||Math.hypot(u,v)<1e-7)return null;
  const arc=Math.min(1799,Math.round(x%30*60));
  return {x,s:Math.floor(x/30),deg:Math.floor(arc/60)+'°'+pad(arc%60)+'′'}
 }
 function houseIndex(s,r){return (s-r+12)%12}
 function untimed(resolve){
  const ticks=[];
  for(let m=0;m<1440;m+=30)ticks.push(...resolve(m));
  ticks.push(...resolve(1439));
  if(!ticks.length)throw Error('This local date has no valid samples. Check for a skipped date or the wrong time zone.');
  const sets=bodies.map(()=>new Set());
  for(const {t} of ticks)for(let i=0;i<bodies.length;i++){
   const x=lon(i,t);
   // Include a margin for changes between samples and for the limits of ephemeris accuracy.
   for(const k of [0,-(i===1?.4:.11),i===1?.4:.11])sets[i].add(Math.floor(norm(x+k)/30))
  }
  return {possible:sets.map(set=>[...set]),ticks:ticks.length}
 }
 function natalFor(t,loc){
  const rising=risingAt(t,loc),ps=bodies.map((_,i)=>position(i,t));
  const sensitive=rising&&[-minute,minute].some(dt=>risingAt(t+dt,loc)?.s!==rising.s);
  return {t,loc,ps,rising,sensitive,houseBase:rising&&!sensitive?rising.s:null}
 }
 function crossAspects(current,natal,max){
  const hits=[];
  current.forEach((p,i)=>natal.forEach((q,j)=>{
   const a=measurePair(p,q);
   if(a.orb<=max+1e-10)hits.push({...a,i,j})
  }));
  return hits.sort((a,b)=>a.orb-b.orb)
 }
