 function smSpread(ps){
  const order=ps.map((p,i)=>({lon:p.x,i})).sort((a,b)=>a.lon-b.lon);
  let gap=-1,split=0;
  order.forEach(({lon},k)=>{
   const width=(k?lon:lon+360)-order[(k+order.length-1)%order.length].lon;
   if(width>gap){gap=width;split=k}
  });
  const queue=order.slice(split).concat(order.slice(0,split).map(a=>({...a,lon:a.lon+360})));
  const groups=[],output=[],step=24;
  queue.forEach(({lon,i},k)=>{
   groups.push({v:lon-k*step,items:[i]});
   while(groups.length>1&&groups[groups.length-1].v<groups[groups.length-2].v){
    const right=groups.pop(),left=groups.pop();
    groups.push({v:(left.v*left.items.length+right.v*right.items.length)/(left.items.length+right.items.length),items:left.items.concat(right.items)})
   }
  });
  let k=0;
  for(const g of groups)for(const i of g.items)output[i]=norm(g.v+step*k++);
  return output
 }
