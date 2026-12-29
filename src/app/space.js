 const sm=$('#spaceMap'),smA=$('#smA'),smB=$('#smB'),smFocus=$('#smFocus'),smArt=$('#smArt');
 const smIndices=[2,3,10,4,5,6,7,8,9];
 smA.innerHTML=smB.innerHTML=opt(bodies);smA.value=0;smB.value=1;
 smFocus.innerHTML=smIndices.map(i=>'<option value="'+i+'">'+extraNames[i]+'</option>').join('');smFocus.value=10;
 let smSolar=false,smPrevMode=-1,smOrbitsCache=null,smLast='';
 const smX=(a,r)=>[320+r*Math.cos(a*Math.PI/180),320-r*Math.sin(a*Math.PI/180)];
 const smXYZ=(v)=>Math.hypot(v.x,v.y,v.z);
 const smPlace=(a,r)=>smX(a,r).map(x=>x.toFixed(2)).join(' ');
 const smDist=au=>au<.02?Math.round(au*149597870.7).toLocaleString('en-US')+' km':Number(au.toFixed(3))+' AU';
 const smHue=['#ffcb7d','#7de1f1'];
 function smOrbitPoint(v){
  const r=Math.hypot(v.x,v.y),az=norm(Math.atan2(v.y,v.x)*180/Math.PI);
  return {x:az,r:52+27.4*Math.log(Math.max(.23,r)/.3),d:smXYZ(v)}
 }
 function smOrbitMap(t){
  const rotation=A.Rotation_EQJ_ECT(new Date(t));
  function at(i,dt){return smOrbitPoint(A.RotateVector(rotation,A.HelioVector(extraNames[i],new Date(dt))))}
  const ps=smIndices.map(i=>({...at(i,t),i}));
  const stamp=Math.floor(t/oneDay);
  if(smOrbitsCache?.stamp!==stamp){
   const paths=smIndices.map(i=>{
    const period=A.PlanetOrbitalPeriod(extraNames[i])*oneDay;
    const points=[];
    for(let n=-56;n<=56;n++){
     const p=at(i,t+n*period/112);
     points.push(smPlace(p.x,p.r))
    }
    return 'M'+points.join(' L')
   });
   smOrbitsCache={stamp,paths}
  }
  return {ps,paths:smOrbitsCache.paths}
 }
 function smStarField(){
  let state=601;
  function rnd(){state=state*16807%2147483647;return state/2147483647}
  let out='';
  for(let i=0;i<310;i++)out+='<circle cx="'+(rnd()*640).toFixed(2)+'" cy="'+(rnd()*640).toFixed(2)+'" r="'+(.28+rnd()*.94).toFixed(2)+'" fill="#d9e9ff" opacity="'+(.15+.59*rnd()).toFixed(2)+'"/>';
  return out
 }
 const smStars=smStarField();
 function smButtons(ps,selected){
  const angles=smSpread(ps);
  let leaders='',controls='';
  ps.forEach((p,k)=>{
   const j=selected.indexOf(p.i),color=j>=0?smHue[j]:'#a7bdd6',name=extraNames[p.i];
   const [x,y]=smX(angles[k],258),[mx,my]=smX(p.x,p.r);
   leaders+='<path d="M'+mx+' '+my+' L'+smPlace(p.x,204)+' L'+x+' '+y+'" fill="none" stroke="'+color+'" opacity="'+(j>=0?1:.64)+'" stroke-width="'+(j>=0?2:1.3)+'" '+(smSolar?'stroke-dasharray="3 4"':'')+'/>';
   controls+='<button type="button" data-sm-planet="'+p.i+'" aria-label="'+name+', '+(smSolar?smDist(p.d)+' from the Sun':psLabel(sky[p.i]))+'" aria-pressed="'+(j>=0)+'" style="left:'+x/6.4+'%;top:'+y/6.4+'%;--smColor:'+color+'">'+pic(p.i)+'<span class="smFull">'+name+'</span><span class="smAbbr">'+(p.i===10?'Ea':chartCode[p.i])+'</span></button>'
  });
  for(const p of ps){
   const [x,y]=smX(p.x,p.r),j=selected.indexOf(p.i);
   leaders+='<circle cx="'+x+'" cy="'+y+'" r="'+(j<0?4:6)+'" fill="'+(j>=0?smHue[j]:'#b1c8de')+'" stroke="#132239" stroke-width="1.4"/>'
  }
  return {leaders,controls}
 }
 function smPaint(ps,base,selected,core){
  const {leaders,controls}=smButtons(ps,selected);
  smArt.innerHTML='<svg aria-hidden="true" viewBox="0 0 640 640">'+smStars+base+leaders+'</svg><div class="smCore '+(core?'smWorld':'smGlow')+'">'+pic(core)+'<span>'+extraNames[core]+'</span></div>'+controls;
  $('#smLegend').innerHTML=selected.map((k,n)=>'<span style="--smColor:'+smHue[n]+'">'+extraNames[k]+'</span>').join('');
 }
 function smMoonLight(t){
  const light=A.Illumination('Moon',new Date(t)).phase_fraction,fraction=Math.round(100*light);
  const elongation=norm(sky[1].x-sky[0].x),angle=Math.min(elongation,360-elongation);
  const radius=22,arc=Math.abs(radius*(2*light-1));
  const shape='<svg class="smPhase" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#263b53"/><path transform="rotate('+(elongation<180?0:180)+' 24 24)" d="M24 2A22 22 0 0 1 24 46 A'+arc+' 22 0 0 '+(light>=.5?1:0)+' 24 2" fill="#f5d69d"/></svg>';
  const relation=angle<15||angle>165?'The Sun, Earth and Moon are nearly in line. Their tidal effects tend to reinforce each other.':Math.abs(angle-90)<15?'The two directions are close to a right angle. The Sun’s and Moon’s tidal effects partly offset each other.':'As the Moon orbits Earth, we see a changing share of its sunlit side.';
  return '<div class="smFact">'+shape+'<b>Sunlight and the Moon</b><br>About '+fraction+'% illuminated · '+cnDeg(angle)+' from the Sun along the zodiac.<p>'+relation+'</p></div>'
 }
 function smEarthView(){
  const i=+smA.value,j=+smB.value,p=sky[i],q=sky[j],delta=diff(q.x,p.x);
  const a=measurePair(p,q),r=103;
  const ps=sky.map((v,k)=>({x:v.x,i:k,r:184}));
  let base='';
  for(const radius of [82,138,184,201])base+='<circle cx="320" cy="320" r="'+radius+'" fill="none" stroke="#435e7c" stroke-width="1.3" opacity=".78"/>';
  for(let angle=0;angle<360;angle+=5)base+='<path d="M'+smPlace(angle,angle%30?193:180)+' L'+smPlace(angle,200)+'" stroke="#7694b3" stroke-width="1.3"/>';
  base+='<path d="M320 320 L'+smPlace(p.x,r)+'A103 103 0 0 '+(delta>0?0:1)+' '+smPlace(q.x,r)+'Z" fill="#8bbce3" fill-opacity=".22"/>'+
   '<path d="M'+smPlace(p.x,r)+'A103 103 0 0 '+(delta>0?0:1)+' '+smPlace(q.x,r)+'" fill="none" stroke="#f0f6ff" stroke-width="2.5"/>';
  for(const [k,b] of [p,q].entries())base+='<path d="M320 320 L'+smPlace(b.x,184)+'" stroke="'+smHue[k]+'" stroke-width="3.5"/>';
  smPaint(ps,base,[i,j],10);
  $('#smCaption').textContent='Dots mark directions at equal distance from Earth. The two colored lines show the directions being compared. Choose a planet to change the second line.';
  $('#smHeading').textContent='How far apart do they look?';
  const limit=+cnLimit.value,inside=a.orb<=limit+1e-10;

  const pair=[i,j].map((k,n)=>'<div class="smPosition" style="--smColor:'+smHue[n]+'"><b>'+bodies[k]+'</b><span>'+psLabel(sky[k])+'</span></div>').join('');
  const type=cnAngle(a.target),along=cnGeometry[cnTargets.indexOf(a.target)];
  $('#smDetails').innerHTML='<div class="smMeasure"><div class="kicker">Angle around Earth</div><strong>'+cnDeg(a.separation)+'</strong>'+pair+'</div><p>Start at Earth and follow the short arc between the two lines. The nearest target is a'+(a.target===180?'n':'')+' <b>'+type.toLowerCase()+' ('+a.target+'°)</b>. The gap from that target is <b>'+cnOrb(a.orb)+'</b>, called the orb.</p>'+
   '<p>'+(inside?'Within the '+limit+'° limit in Connections. ':'Outside the '+limit+'° limit in Connections. ')+(a.target===0?'At 0° the two directions line up, even though the objects may be millions of kilometers apart.':a.target===180?'At 180° the directions are opposite.':'At '+a.target+'° the separation is '+along+'.')+'</p>'+smMoonLight(instant);
  $('#smMethod').textContent='The small Moon icon shows the illuminated fraction, with the bright side on the right when waxing. Its orientation is illustrative. Earth view uses the same apparent longitudes as the aspect calculation. It measures the angle along the zodiac. Two objects can have the same longitude at different heights, so this is not a test for eclipses or collisions.';
  $('#smList').innerHTML=sky.map((p,k)=>'<div><b>'+bodies[k]+'</b><br>'+psLabel(p)+'<br>'+p.x.toFixed(3)+'° from 0° Aries</div>').join('')
 }
 function smSunView(){
  const k=+smFocus.value,{ps,paths}=smOrbitMap(instant),p=ps.find(q=>q.i===k);
  let base=paths.map((d,j)=>'<path d="'+d+'" fill="none" stroke="'+(ps[j].i===k?'#e7ae6b':'#49647e')+'" stroke-width="'+(ps[j].i===k?2.5:1.4)+'"/>').join('');
  base+='<path d="M320 320 L'+smPlace(p.x,p.r)+'" stroke="#ffcb7d" stroke-width="2.5"/>';
  smPaint(ps,base,[k],0);
  $('#smCaption').textContent='Dots mark positions on the paths. Dashed lines lead to the photos. Distances are compressed and sizes are enlarged. The Moon travels with Earth at this scale.';
  $('#smHeading').textContent=extraNames[k]+' around the Sun';
  const seconds=p.d/A.C_AUDAY*86400;
  $('#smDetails').innerHTML='<div class="smMeasure"><div class="kicker">Distance from the Sun</div><strong>'+smDist(p.d)+'</strong><p>About '+(p.d*149.5978707).toLocaleString('en-US',{maximumFractionDigits:1})+' million km</p></div>'+
    '<p>One astronomical unit (AU) is roughly the average distance between Earth and the Sun. '+(Number.isFinite(seconds)?'Sunlight takes about '+Number((seconds/60).toFixed(1))+' minutes to cover this distance.':'')+'</p>'+
    '<p>Gravity bends '+extraNames[k]+'’s path around the Sun. One orbit takes about '+(A.PlanetOrbitalPeriod(extraNames[k])>730?Number((A.PlanetOrbitalPeriod(extraNames[k])/365.25).toFixed(1))+' Earth years':Math.round(A.PlanetOrbitalPeriod(extraNames[k]))+' days')+'.</p>'+
    '<p class="smFact"><b>Try a different date</b> · Step forward 30 days. Compare how far Mercury moves along its path with how little Neptune moves.</p>';
  $('#smMethod').textContent='We project positions from Astronomy Engine onto the plane of Earth’s orbit and compress the distance from the Sun with a logarithmic scale. Each path samples roughly one revolution around the selected date, with a fixed frame for that day. The number in AU is the full three-dimensional distance. Use Earth view for zodiac angles.';
  $('#smList').innerHTML=ps.map(o=>'<div><b>'+extraNames[o.i]+'</b><br>'+smDist(o.d)+' from Sun<br>'+o.x.toFixed(2)+'° around Sun</div>').join('')
 }
 function smRender(){
  sm.hidden=!isValid||mode===8||mode===1;
  if(mode!==smPrevMode&&mode===2)sm.open=true;
  smPrevMode=mode;
  if(sm.hidden)return;
  $('#smSummary').textContent='Earth & solar system · '+human.format(instant);
  if(!sm.open)return;
  $('#smDate').value=day.value;$('#smTime').value=clock.value;
  $('#smStamp').textContent=human.format(instant);
  for(const id of ['#smPrev','#smNext'])$(id).setAttribute('aria-label',(id==='#smPrev'?'Back ':'Forward ')+$('#smStep').selectedOptions[0].textContent);
  $('#smLive').textContent=live?'Pause live':'Go live';
  $('#smEarth').setAttribute('aria-pressed',!smSolar);$('#smSun').setAttribute('aria-pressed',smSolar);
  $('#smPair').hidden=$('#smFind').hidden=smSolar;$('#smFocusLabel').hidden=!smSolar;
  $('#smSwitch').textContent=smSolar?'See Earth’s view':'See solar orbits';
  const key=[instant,smSolar,smFocus.value,smA.value,smB.value,cnLimit.value].join('/');
  if(key===smLast)return;
  const keep=document.activeElement?.dataset?.smPlanet;
  try{
   if(smSolar)smSunView();else smEarthView();
   smLast=key;
   if(keep!=null)smArt.querySelector('[data-sm-planet="'+keep+'"]')?.focus({preventScroll:true})
  }catch(e){smLast='';smArt.replaceChildren();$('#smDetails').textContent='Diagram unavailable at this time. Try another date or viewpoint.';$('#smList').replaceChildren();$('#smLegend').replaceChildren();$('#smCaption').textContent='';$('#smHeading').textContent='Space map';$('#smMethod').textContent=''}
 }
 function smView(solar){smSolar=solar;smRender()}
 sm.ontoggle=()=>{if(sm.open)smRender()};
 $('#smSun').onclick=()=>smView(true);$('#smEarth').onclick=()=>smView(false);
 $('#smSwitch').onclick=()=>smView(!smSolar);
 smA.onchange=()=>{if(smA.value===smB.value)smB.value=smA.value==='0'?1:0;smRender()};
 smB.onchange=()=>{if(smA.value===smB.value)smA.value=smB.value==='0'?1:0;smRender()};
 smFocus.onchange=smRender;
 smArt.onclick=e=>{
  const btn=e.target.closest('[data-sm-planet]');if(!btn)return;
  const k=btn.dataset.smPlanet;
  if(smSolar)smFocus.value=k;else if(k!==smA.value)smB.value=k;else{smA.value=smB.value;smB.value=k}
  smRender()
 };
 $('#smFind').onclick=()=>{
  cnBox.open=true;cnBody.value=smA.value;renderConnections();
  $('#cnFinder [data-aw=other]').value=smB.value;$('#cnFinder [data-aw=angle]').value='all';
  awConnections.show(false)
 };
 function smStep(signum){
  const t=instant+signum*(+$('#smStep').value)*3600000;
  if(t<Date.parse('0001-01-02T00:00Z')||t>Date.UTC(9999,11,30))return;
  live=false;eventName='';update(t)
 }
 $('#smNext').onclick=()=>smStep(1);$('#smPrev').onclick=()=>smStep(-1);
 $('#smStep').onchange=smRender;
 $('#smLive').onclick=()=>liveBtn.click();
 for(const el of [$('#smDate'),$('#smTime')])el.onchange=()=>{
  day.value=$('#smDate').value;clock.value=$('#smTime').value;manual();
  if(!isValid)error.scrollIntoView({block:'center'})
 };
