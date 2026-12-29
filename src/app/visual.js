 const pic=(i,sz='')=>'<span class="orb o'+i+' '+sz+'" aria-hidden="true"></span>';
 const extraNames=[...bodies,'Earth'];
 const cues=['Build on it','Slow down','Choose one goal','Keep your pace'];
 const palette=['Green','Coral','Purple','Blue-gray'];
 const shapes=[
  '<path d="m5 12 4.5 4.5L19 7"/>',
  '<path d="m13.8 2-10 12H11l-1 8 10-12h-7Z"/>',
  '<circle cx="12" cy="12" r="8.3"/><circle cx="12" cy="12" r="3.4"/>',
  '<path d="M5 12h14"/>'
 ];
 function svgIcon(d,cls='icon'){return '<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
 const marker=k=>'<span aria-hidden="true" class="seal t'+k+'">'+svgIcon(shapes[k])+'</span>';
 const tabShapes=[
  '<path d="M12 2c1.2 6.4 3.6 8.8 10 10-6.4 1.2-8.8 3.6-10 10-1.2-6.4-3.6-8.8-10-10 6.4-1.2 8.8-3.6 10-10Z"/><path d="M20 2v5m-2.5-2.5h5"/>',
  '<circle cx="8" cy="12" r="6.5"/><circle cx="16" cy="12" r="6.5"/>',
  '<circle cx="12" cy="12" r="8"/><path d="M4 12C0 15 0 19 6 17Q19 13 22 8Q24 5 19 6"/>',
  '<rect x="3" y="3" width="7" height="8" rx="1.4"/><rect x="14" y="3" width="7" height="5" rx="1.4"/><rect x="14" y="12" width="7" height="9" rx="1.4"/><rect x="3" y="15" width="7" height="6" rx="1.4"/>',
  '<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.7 5.7l2.8 2.8m7 7 2.8 2.8M5.7 18.3l2.8-2.8m7-7 2.8-2.8"/>',
  '<circle cx="12" cy="12" r="9.4"/><path d="m17.2 6.8-3.1 7.3-7.3 3.1 3.1-7.3Z"/>',
  '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  '<circle cx="6" cy="16" r="4"/><circle cx="17" cy="7" r="4"/><path d="M2 4q17 0 19 17M3 21h18"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M6 6l12 12M6 18L18 6"/><circle cx="12" cy="12" r="3" fill="white"/>'
 ];
 tabShapes[9]='<path d="M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z"/>';
 all('nav [data-mode]').forEach(b=>{b.innerHTML=svgIcon(tabShapes[+b.dataset.mode])+'<span>'+b.textContent+'</span>'});
 const rail=$('#orbits'),peek=$('#planetPeek'),colorBox=$('#meaning');
 const cards=[10,0,1,2,3,4,5,6,7,8,9];
 rail.innerHTML=cards.map(i=>'<button data-planet="'+i+'" aria-haspopup="dialog" aria-label="Explore '+extraNames[i]+'">'+pic(i)+'<span>'+extraNames[i]+'</span></button>').join('');
 let viewing=-1;
 function showObject(i){
  viewing=i;
  const a=+sign.value,earth=i===10,p=earth?null:sky[i],k=earth?null:activeTone(p.s,a);
  const place=earth?'Our viewpoint':signs[p.s]+' '+p.deg+(p.station?' · Near station':p.rx?' · Retrograde':' · Direct');
  $('#planetName').textContent=extraNames[i];
  $('#portrait').innerHTML=pic(i);
  $('#place').textContent=place;
  $('#peekTime').textContent=human.format(instant);
  $('#peekText').innerHTML=earth?'<h3>Why Earth has no color</h3><p>We use Earth as the starting point to locate the Sun, Moon and planets in the zodiac. Earth has no separate placement in this view, so each sign still has ten readings.</p><p>The dates and times use Los Angeles time. The images identify the objects and don’t show their current size, phase or distance.</p>':'<div class="hrow"><h3>'+signs[a]+' · '+topics[i]+'</h3>'+pill(k)+'</div><p>'+toneGuide[k]+'</p><p><b>Try this</b> · '+guidance[i][k][0]+'</p>';
  if(!earth)$('#peekText').innerHTML+=transitContext(i,a,p);
  $('#openObject').textContent=earth?'View planetary positions':'Explore '+extraNames[i]+' for '+signs[a];
  if(!peek.open)peek.showModal()
 }
 rail.onclick=e=>{const b=e.target.closest('[data-planet]');if(b&&isValid)showObject(+b.dataset.planet)};
 $('#closePeek').onclick=()=>peek.close();
 $('#openObject').onclick=()=>{
  peek.close();if(viewing===10)go(2);else{eventName='';body.value=viewing;go(0)}
 };
 $('#meaningButtons').innerHTML=tags.map((tag,k)=>'<button class="t'+k+'" aria-expanded="false" aria-controls="meaning" data-meaning="'+k+'">'+marker(k)+'<span><b>'+tag+'</b><small>'+cues[k]+'</small></span></button>').join('');
 $('#meaningButtons').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const open=b.getAttribute('aria-expanded')!=='true',k=+b.dataset.meaning;
  all('[data-meaning]').forEach(x=>x.setAttribute('aria-expanded',open&&x===b));
  colorBox.hidden=!open;
  colorBox.innerHTML='<strong>'+palette[k]+' · '+tags[k]+'</strong> '+meanings[k][1]+' '+meanings[k][2];
 };
 function visualState(a){
  rail.hidden=!isValid;
  all('[data-planet]').forEach(b=>{
   const i=+b.dataset.planet,selected=mode===0&&i===chosen();
   b.classList.toggle('selectedOrb',selected);
   if(i<10&&isValid)b.setAttribute('aria-label','Explore '+bodies[i]+', '+topics[i]+', in '+signs[sky[i].s])
  });
  if(peek.open&&isValid)showObject(viewing);
  if(mode===1||mode===0){
   const b=+other.value;
   $('.key').innerHTML=mode?'<span class="pairPics">'+pic(ruling[a])+'<span>'+bodies[ruling[a]]+'</span> · '+pic(ruling[b])+'<span>'+bodies[ruling[b]]+'</span></span>':'';
   if(!mode&&isValid)$('.key').innerHTML='<span class="pairPics">'+pic(chosen())+bodies[chosen()]+' · '+topics[chosen()]+'</span>'
  }
 }
