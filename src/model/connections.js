 const cnTargets=[0,60,90,120,180];
 function cnBands(x,limit){
  return cnTargets.map(target=>{
   const points=(target===0||target===180)?[norm(x+target)]:[norm(x+target),norm(x-target)];
   const pieces=[];
   for(const center of points){
    const lo=center-limit,hi=center+limit;
    for(let k=Math.floor(lo/30);k<=Math.floor(hi/30);k++){
     const start=Math.max(lo,30*k)-30*k,end=Math.min(hi,30*(k+1))-30*k;
     pieces.push({s:(k+12)%12,start,end})
    }
   }
   return {target,pieces}
  })
 }
 function cnParse(raw){
  const str=raw.trim().replace(',','.');
  if(!str)return null;
  const decimal=/^(\d{1,2}(?:\.\d{1,9})?|\.\d{1,9})\s*°?$/.exec(str);
  if(decimal)return +decimal[1]<30?+decimal[1]:NaN;
  const pair=/^(\d{1,2})(?:\s*[:°]\s*|\s+)(\d{1,2})\s*[′’']?$/.exec(str);
  return pair&&+pair[1]<30&&+pair[2]<60?+pair[1]+(+pair[2])/60:NaN
 }
 function cnMatch(x,s,degree,limit){
  if(!Number.isInteger(s)||s<0||s>11||!Number.isFinite(degree)||degree<0||degree>=30)return null;
  const sun=s*30+degree;
  const a=measurePair({x},{x:sun});
  return {...a,sun,inside:a.orb<=limit+1e-10}
 }
