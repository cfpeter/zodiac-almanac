 const chartCode=['Su','Mo','Me','Ve','Ma','Ju','Sa','Ur','Ne','Pl'];
 const wheelLine={0:['#88541f',''],60:['#106e68','5 6'],90:['#ab453c','9 5'],120:['#27558c',''],180:['#78488b','13 4 3 4']};
 const wheelOrb=a=>a>0&&a<.005?'&lt;0.01':a.toFixed(2);
 // Unwrap at the widest gap, then use pooled adjacent violators to separate labels.
 // Only the badges move. Endpoints, house boundaries and angles always use actual longitude.
 function badgeLayout(ps){
  const order=ps.map((p,i)=>({lon:p.x,i})).sort((a,b)=>a.lon-b.lon);
  let gap=-1,split=0;
  order.forEach(({lon},k)=>{
   const width=(k?lon:lon+360)-order[(k+order.length-1)%order.length].lon;
   if(width>gap){gap=width;split=k}
  });
  const queue=order.slice(split).concat(order.slice(0,split).map(a=>({...a,lon:a.lon+360})));
  const groups=[],output=[],step=17;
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
 function natalLinks(ps,max){
  const list=[];
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
   const a=measurePair(ps[i],ps[j]);
   if(a.orb<=max+1e-10)list.push({i,j,...a})
  }
  return list.sort((a,b)=>a.orb-b.orb)
 }
 function wheelPoint(a,r,zero){
  const t=(a-zero)*Math.PI/180;
  return [320-r*Math.cos(t),320+r*Math.sin(t)]
 }
 function wheelBase(){
  const b=birthResult,ready=!!b.ps;
  $('#mapPanel').hidden=$('#linkPanel').hidden=$('#mapSettings').hidden=!ready;
  $('#placementTitle').textContent=ready?'Birth chart wheel':'Birth placements · Possible signs';
  if(!ready)return;
  const have=b.houseBase!=null,zero=have?b.rising.x:0,
   xy=(a,r)=>wheelPoint(a,r,zero).map(v=>v.toFixed(3)).join(' '),
   ray=(a,from,to,color,w)=>'<path d="M'+xy(a,from)+' L'+xy(a,to)+'" stroke="'+color+'" stroke-width="'+w+'"/>';
  const tints=['#f8dece','#e1ead6','#fbebc5','#d9e8f6'],ink=['#853c22','#385925','#725212','#24547c'];
  let paper='<circle cx="320" cy="320" r="309" fill="#fffdfa" stroke="#d8dce3" stroke-width="2"/>';
  let numbers='';
  if(have)paper+='<circle cx="320" cy="320" r="158" fill="#f2f4f7"/>';
  for(let s=0;s<12;s++){
   const a=s*30,m=a+15,theta=norm(90-(m-zero)),rotation=theta>90&&theta<270?theta-180:theta;
   paper+='<g data-qa="s'+s+'"><title>Explore '+signs[s]+'</title><path d="M'+xy(a,307)+' A307 307 0 0 0 '+xy(a+30,307)+' L'+xy(a+30,255)+' A255 255 0 0 1 '+xy(a,255)+'Z" fill="'+tints[s%4]+'" stroke="#fff" stroke-width="2"/>';
   paper+='<text transform="translate('+xy(m,281)+') rotate('+rotation+')" font-size="'+(signs[s].length>9?22:24)+'" fill="'+ink[s%4]+'">'+signs[s]+'</text></g>'+ray(a,have?121:158,255,'#c5cdd4',1.5);
   if(have)numbers+='<g data-qa="h'+houseIndex(s,b.houseBase)+'"><title>Explore House '+(houseIndex(s,b.houseBase)+1)+'</title><circle transform="translate('+xy(m,139)+')" r="18" fill="transparent"/><text paint-order="stroke" stroke="#f2f4f7" stroke-width="5" data-house-number="'+(houseIndex(s,b.houseBase)+1)+'" transform="translate('+xy(m,139)+')" font-size="22" fill="#384e65">'+(houseIndex(s,b.houseBase)+1)+'</text></g>'
  }
  for(let a=0;a<360;a++)paper+=ray(a,a%5===0?240:248,254,a%5?'#b7bec6':'#6f7d8a',a%5?1:2);
  for(const r of [255,158,have?121:0])if(r)paper+='<circle cx="320" cy="320" r="'+r+'" fill="'+(r===121?'#fffdfa':'none')+'" stroke="#bdc8d2" stroke-width="1.5"/>';
  if(have)paper+='<path data-qa="rise" d="M23 320L1 306V334Z" fill="#263b53"/><path d="M64 320H200" stroke="#263b53" stroke-width="3"/>'+numbers;
  const labels=badgeLayout(b.ps);
  let leaders='',buttons='';
  b.ps.forEach((p,i)=>{
   const [x,y]=wheelPoint(labels[i],201,zero);
   leaders+='<path data-lead="'+i+'" d="M'+xy(p.x,157)+' L'+xy(p.x,166)+' L'+xy(labels[i],201)+'" stroke="#66788b" stroke-width="2" fill="none"/>';
   buttons+='<button type="button" data-badge="'+i+'" aria-controls="birthLearn" aria-label="'+bodies[i]+' in '+birthSigns(i)+(have?', house '+(birthHouse(i)+1):'')+'" title="'+bodies[i]+' · '+birthSigns(i)+'" style="left:'+x/6.4+'%;top:'+y/6.4+'%">'+chartCode[i]+'</button>'
  });
  $('#wheelArt').innerHTML='<svg viewBox="0 0 640 640" aria-hidden="true" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" font-weight="600">'+paper+leaders+'<g id="chartAspects"></g></svg>'+buttons;
  $('#wheelExplain').textContent=have?'The triangle at left marks the ascendant (ASC) on the eastern horizon at '+psLabel(b.rising)+'. The inner numbers show whole-sign houses, beginning with '+signs[b.houseBase]+'.':'This is a geocentric wheel. The left edge marks 0° Aries for orientation only. Rising and houses are omitted.';

 }
 function pairDescription(hit){
  const {i,j,separation,orb,target}=hit;
  return '<details class="study" data-bond="'+i+'-'+j+'"><summary>'+bodies[i]+' and '+bodies[j]+' · '+aspectText[target][0]+' <span class="hitMeta">'+target+'° · Orb '+wheelOrb(orb)+'°</span></summary>'+qaConnection(hit)+'</details>'
 }
 function highlightNatal(){
  const b=birthResult;
  if(!b?.ps)return;
  const zero=b.houseBase==null?0:b.rising.x,limit=+$('#natalLimit').value;
  const pairs=natalLinks(b.ps,limit),selected=pairs.filter(a=>a.i===chosenBirth||a.j===chosenBirth);
  $('#wheelPick').value=chosenBirth;
  all('[data-badge]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.badge===chosenBirth));
  all('[data-lead]').forEach(x=>x.setAttribute('stroke-width',+x.dataset.lead===chosenBirth?4:1.8));
  let plot='';
  const center=b.houseBase==null?154:118;
  const pos=(i,r)=>wheelPoint(b.ps[i].x,r,zero).map(v=>v.toFixed(3));
  for(const a of pairs){
   const active=selected.includes(a),color=wheelLine[a.target][0],dash=wheelLine[a.target][1];
   const [x,y]=pos(a.i,center);
   plot+='<g data-qa="'+qaKey(a)+'" data-angle="'+a.target+'" opacity="'+(active?1:.55)+'"><title>'+bodies[a.i]+' and '+bodies[a.j]+' · '+aspectText[a.target][0]+'</title><path class="qaHit" d="M'+x+' '+y+' L'+pos(a.j,center).join(' ')+'" stroke="transparent" stroke-width="16"/>';
   if(a.target===0)plot+='<circle cx="'+x+'" cy="'+y+'" r="10" stroke="'+color+'" fill="none" stroke-width="4"/>';
   plot+='<path d="M'+x+' '+y+' L'+pos(a.j,center).join(' ')+'" stroke="'+color+'" stroke-width="'+(active?4.5:2.4)+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/></g>'
  }
  b.ps.forEach((p,i)=>{
   const [x,y]=pos(i,center),[xx,yy]=pos(i,158),active=chosenBirth===i;
   for(const [u,v] of [[x,y],[xx,yy]])plot+='<circle data-point="'+i+'" cx="'+u+'" cy="'+v+'" r="'+(active?7:4)+'" fill="'+(active?'#a66017':'#233f58')+'"/>';
  });
  $('#chartAspects').innerHTML=plot;
  $('#linkCount').textContent=pairs.length+' pairs within '+limit+'° · Each pair appears once. Open a row for both placements, the measured angle and a question.';
  $('#linkList').innerHTML=pairs.map(pairDescription).join('')||'<p>No pairs within this orb. You can widen the angle allowance.</p>';
  $('#birthLearn').insertAdjacentHTML('beforeend','<div class="localPairs"><h3>'+bodies[chosenBirth]+' aspects · '+selected.length+'</h3>'+(selected.map(pairDescription).join('')||'<p>No major aspect to another birth planet within '+limit+'°. This filter does not rate the placement.</p>')+'</div>')
 }
 $('#wheelArt').onclick=e=>{
  const badge=e.target.closest('[data-badge]');
  if(!badge)return;
  qaShow(badge.dataset.badge);
  if(innerWidth<900){$('#birthLearn').focus({preventScroll:true});$('#birthLearn').scrollIntoView({block:'start'})}
 };
 $('#wheelPick').onchange=e=>qaShow(e.target.value);
 $('#natalLimit').onchange=()=>{
  const old=$('#wheelPick').value;
  qaMenu();showNatal(chosenBirth);
  qaShow(Array.from($('#wheelPick').options).some(o=>o.value===old)?old:chosenBirth)
 };
 $('#backWheel').onclick=()=>{$('#wheelPick').focus();$('#mapPanel').scrollIntoView({block:'start'})};
