 const matches=$('#compatibility');
 function showMatches(){
  const key=[sign.value,+today,period].join('/');
  if(matches.dataset.key===key)return;
  matches.innerHTML=compatibility(+sign.value);
  matches.dataset.key=key
 }
 matches.onchange=e=>{
  if(e.target.id!=='matchRange')return;
  period=+e.target.value;
  showMatches();
  $('#matchRange').focus({preventScroll:true})
 };
 function render(){
  if(!classic.hidden)syncPlannerHeader(mode===5,+sign.value);
  root.classList.toggle('matching',mode===9);
  matches.hidden=mode!==9;
  if(mode===9)showMatches();
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===mode));
  $('#za-clock').hidden=mode===1;cal.hidden=mode===1||!isValid;
  $('#za-sky').hidden=mode!==2||!isValid;$('#za-read').hidden=mode===2||(!isValid&&mode===0);
  $('#za-planet-label').hidden=mode!==0;$('#za-other-label').hidden=mode!==1;
  layout();
  if(mode===2&&isValid)planetTable();
  sectionBrief(+sign.value);
  if(mode>=3){calendar();return}
  if(!isValid&&mode!==1)return;
  calendar();
  if(mode===2)return;
  $('#readingLabel').textContent=mode===1?'Explore both signs, their rulers and the wheel':'Why this forecast? · Placement, wheel and examples'
  const a=+sign.value,iBody=chosen(),p=sky[iBody],b=mode?+other.value:p.s,d=dist(a,b),t=tone[d],h=(b-a+12)%12;
  const name=bodies[iBody],ruler=bodies[ruling[a]],selected=signs[a],automatic=body.value==='auto';
  body.options[0].textContent='Auto · '+ruler;
  $('#za-hint').hidden=$('#za-guide').hidden=$('#za-why').hidden=mode===1;
  $('#za-hint').innerHTML=automatic?'<strong>Auto</strong> uses the traditional ruler of '+selected+', '+ruler+'. '+topics[iBody]+' is the theme. Choose another topic anytime.':'<strong>'+topics[iBody]+'</strong> uses '+name+'. To follow the traditional ruler of '+selected+', choose Auto · '+ruler+'.';
  $('#chartType').textContent=mode?'This compares two whole signs. The angle is sign spacing only. It says nothing about the exact angle between two people’s planets or whether a relationship will work.':'Transit at the selected time · Solar house '+(h+1)+' counts from '+selected+' as house 1. No birth chart is used.';
  $('#za-moon-food').hidden=mode!==0||iBody!==1;
  if(mode===0&&iBody===1)$('#za-moon-food').innerHTML=moonLens(b);
  $('#learnPlacement').innerHTML=mode?elementPair(a,b)+signFold(a)+(a===b?'':signFold(b)):'<div class="readingNote">'+blend(iBody,b,h,false)+(p.rx?rxInfo(iBody,false):'')+'</div>'+signFold(b);
  $('#za-compare').textContent=mode?'Compare all 12 signs by element':'Compare all 12 signs for '+name;
  let svg='<circle cx="170" cy="170" r="141" stroke="var(--line)" fill="none"/><circle cx="170" cy="170" r="87" stroke="var(--line)" fill="var(--paper)"/>';
  for(let i=0;i<120;i++)svg+='<path d="M'+pt(i/10,91)+' L'+pt(i/10,i%5?95:100)+'" stroke="var(--qt)" opacity=".6"/>';
  for(let i=0;i<12;i++){
   let u=tone[dist(i,b)],c=ink(u);
   svg+='<path d="M'+pt(i-.45,110)+' A110,110 0 0 1 '+pt(i+.45,110)+'" stroke="'+c+'" stroke-width="'+(a===i?8:4)+'" fill="none"/>';
   if(i===b){
    const marker=mode?i:p.x/30-.5;
    svg+='<path d="M'+pt(marker-.086,104)+' L'+pt(marker,89)+' L'+pt(marker+.086,104)+' Z" fill="'+c+'"/>';
   }
   let label=signs[i]+', '+els[i%4]+', '+tags[u]+' relative to '+signs[b];
   buttonList[i].setAttribute('aria-pressed',a===i);buttonList[i].setAttribute('aria-label',label);
   roster[i].innerHTML='<span>'+signs[i]+(mode?'':'<small>'+areas[(b-i+12)%12][0]+'</small>')+'</span><span>'+badge(u)+'</span>';roster[i].setAttribute('aria-pressed',a===i)
  }
  $('.dial').innerHTML=svg;
  $('.core').innerHTML='<div class="kicker">'+els[a%4]+'</div><div class="zname">'+signs[a]+'</div><div class="sub">'+modes[a%3]+'</div><div class="ruler">'+rulers[a]+'</div>';
  let geom=links[d]+' · '+d*30+'° by sign';
  if(!mode){
   const [area,action,prompt]=areas[h];
   const motion=p.station?'Near station':p.rx?'Retrograde':'Direct',theme=themes[iBody];
   const [stepNow,watch]=guidance[iBody][t],example=situations[h];
   const athome=name==='Sun'||name==='Moon'?'the '+name:name;
   const text='<div class="kicker">'+(eventName||selected+' · '+topics[iBody])+'</div><div class="titlez">'+name+' in '+signs[b]+' · '+p.deg+'</div><div class="tone">'+badge(t)+'<span>'+area+'</span></div><div>'+toneGuide[t]+'</div>'+block('Try this',stepNow)+block('Watch for',watch);
   if($('#za-reading').innerHTML!==text)$('#za-reading').innerHTML=text;
   $('#za-guide').innerHTML='<div><div class="kicker">For example</div>'+example[0]+' '+example[1]+'</div><div><div class="kicker">Ask yourself</div>'+prompt+'<div style="margin-top:6px">'+(p.rx?rxFocus[iBody]:action)+'</div></div>';
   const placement=signs[b]===selected?'Both are in '+selected+'.':selected+' and '+signs[b]+' are '+d+' sign'+(d===1?'':'s')+' apart by the shorter route around the wheel.';
   $('.reason').innerHTML='<div><b>What’s in the sky</b><br>At the time shown, '+athome+' is at '+p.deg+' in '+signs[b]+'. '+motion+(p.station?' means it appears nearly still.':p.rx?' means it appears to move backward as viewed from Earth.':' means it appears to move forward through the zodiac.')+'</div><div><b>Why '+tags[t].toLowerCase()+'?</b><br>'+placement+' '+geom+'. '+meanings[t][1]+'</div><div><b>Why '+area.toLowerCase()+'?</b><br>Count forward from '+selected+' as 1. '+signs[b]+' is number '+(h+1)+', called solar house '+(h+1)+'. In this tradition that area represents '+area.toLowerCase()+'.</div><div><b>How to use it</b><br>This reading pairs '+theme[0].toLowerCase()+' with '+signStyle[b]+'. '+theme[1]+' The interpretation uses whole signs. It doesn’t predict your mood or what will happen.</div>';
  }else{
   let reading=d===0?'This pairing puts a shared emphasis on '+voices[a]+'.':signs[a]+' emphasizes '+voices[a]+'. '+signs[b]+' emphasizes '+voices[b]+'.';
   const pairing=d===6?'Balancing '+axis[a%6]:pairTheme[d];
   $('#za-reading').innerHTML='<div class="kicker">'+els[a%4]+' + '+els[b%4]+'</div><div class="titlez">'+signs[a]+' &amp; '+signs[b]+'</div><div class="sub">'+geom+' · '+pill(t)+'</div><div class="sub">'+signs[a]+' '+styles[a%3]+' · '+signs[b]+' '+styles[b%3]+'</div>'+block(pairing,reading)+block('Try together',bridges[d])+block('A question to share',['Where might a shared habit leave something unspoken?','What difference in your routines might be useful?','Which skill could each person bring to the same task?','When might a disagreement clarify what matters to each person?','Which assumption would be worth checking even when you agree?','Where might a small adjustment make room for both approaches?','What would it look like to take turns leading?'][d])+block('Rulers',signs[a]+' · '+rulers[a]+'<br>'+signs[b]+' · '+rulers[b]);
  }
 }
 all('[data-mode]').forEach(x=>x.onclick=()=>{go(+x.dataset.mode)});
 sign.onchange=other.onchange=render;body.onchange=()=>{eventName='';render()};update(Date.now())
