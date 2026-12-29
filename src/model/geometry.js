 const dist=(a,b)=>Math.min(Math.abs(a-b),12-Math.abs(a-b));
 const activeTone=(s,a)=>tone[dist(s,a)];
 function measurePair(p,q,angle){
  const separation=Math.abs(diff(p.x,q.x));
  const target=angle??[0,60,90,120,180].reduce((best,v)=>Math.abs(separation-v)<Math.abs(separation-best)?v:best,0);
  return {separation,target,orb:Math.abs(separation-target)}
 }
