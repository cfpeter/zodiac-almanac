 // Relative angles stay continuous on each short segment, including 0° and 180°.
 // Split at reversals before clipping against each signed target's inclusive orb.
 function awSegment(a,b,z,level){
  if(Math.abs(a.y-level)<1e-11)return a.t;
  if(Math.abs(b.y-level)<1e-11)return b.t;
  let l=a.t,r=b.t;
  while(r-l>8){
   const m=Math.floor((l+r)/2);
   if((z(m)<level)===(a.y<level))l=m;else r=m
  }
  return Math.round((l+r)/2)
 }
 function awTurn(prev,mid,next,raw){
  const l=mid.y-diff(mid.y,prev.y),r=mid.y+diff(next.y,mid.y);
  if((mid.y-l)*(r-mid.y)>0||mid.y===l)return null;
  const direction=mid.y>l?1:-1;
  let a=prev.t,b=next.t;
  while(b-a>200){
   const x=Math.round((2*a+b)/3),y=Math.round((a+2*b)/3);
   if(diff(raw(x),raw(y))*direction>0)b=y;else a=x
  }
  const t=Math.round((a+b)/2);
  return {t,y:raw(t)}
 }
 function awBranches(targets){
  return targets.flatMap(t=>(t===0||t===180?[t]:[t,-t])).map(axis=>({axis,items:[]}))
 }
 function awClip(a,b,raw,branches,lim){
  const change=diff(b.y,a.y);
  for(const {axis,items} of branches){
   const u=diff(a.y,axis),v=u+change;
   if(Math.min(u,v)>lim||Math.max(u,v)<-lim)continue;
   const at=level=>awSegment({t:a.t,y:u},{t:b.t,y:v},t=>u+diff(raw(t),a.y),level);
   const first=Math.abs(u)<=lim?a.t:at(Math.sign(u)*lim);
   const last=Math.abs(v)<=lim?b.t:at(Math.sign(v)*lim);
   let item=items[items.length-1];
   if(!item||first>item.until+10){
    item={target:Math.abs(axis),from:first,until:last,exact:[],best:first,min:Infinity};items.push(item)
   }
   item.until=Math.max(item.until,last);
   if(u*v<=0){
    const time=at(0),previous=item.exact[item.exact.length-1];
    if(previous==null||Math.abs(previous-time)>1000)item.exact.push(time);
    item.best=time;item.min=0
   }
   for(const [t,k] of [[a.t,u],[b.t,v]])if(Math.abs(k)<=lim&&Math.abs(k)<item.min){item.best=t;item.min=Math.abs(k)}
  }
 }
 async function awSearch(c,source,progress){
  const step=c.lunar?3*3600000:6*3600000,extra=(c.lunar?2:45)*oneDay;
  const left=c.start-extra,right=c.end+extra;
  const raw=t=>{const v=source(t);if(!Number.isFinite(v))throw Error('position');return v};
  const branches=awBranches(c.targets),points=[];
  let prev={t:left-step,y:raw(left-step)},mid={t:left,y:raw(left)};
  points.push(mid);
  let count=0,stamp=Date.now();
  async function pause(f){
   if(Date.now()-stamp>36){
    if(!progress(f))throw Error('cancelled');
    await new Promise(done=>setTimeout(done,0));stamp=Date.now();
   }
  }
  while(mid.t<=right){
   const next={t:mid.t+step,y:raw(mid.t+step)};
   const turn=awTurn(prev,mid,next,raw);
   if(turn&&turn.t>left&&turn.t<right)points.push(turn);
   if(next.t<=right)points.push(next);
   if(++count%24===0)await pause(.45*(mid.t-left)/(right-left));
   prev=mid;mid=next
  }
  points.sort((a,b)=>a.t-b.t);
  for(let k=1;k<points.length;k++){
   const a=points[k-1],b=points[k];
   if(b.t>a.t)awClip(a,b,raw,branches,c.limit);
   if(k%12===0)await pause(.45+.55*k/points.length)
  }
  const windows=branches.flatMap(branch=>branch.items).filter(w=>w.until>=c.start&&w.from<=c.end&&w.from<w.until).sort((a,b)=>a.from-b.from);
  for(const w of windows){
   w.before=w.from===left;
   w.after=w.until===right
  }
  return windows
 }
