 // The guide reads the chart in memory. All answers come from local text and geometry.
 const qaAreas=[
 'how you introduce yourself and approach new situations','what you value, how you use money and how you see your own worth',
 'how you learn, speak and listen in everyday life','home, family and what helps you feel rooted',
 'play, creativity, romance and the pleasure of making things','work habits, daily responsibilities and how you care for yourself',
 'one-to-one relationships, including close friends and business partners','trust, vulnerability and what you share with another person',
 'exploring unfamiliar ideas, travel and the beliefs you live by','the work you want to be known for and how you define success',
 'friendship, community and the goals you share with others','rest, private thoughts and the space you give your imagination'
 ];
 const qaWhat=['a sense of purpose','emotional comfort','communication and learning','affection and personal values','action and self-assertion','growth and curiosity','commitments and limits','freedom and change','imagination and ideals','deep change and questions of control'];
 const qaName=i=>i<2?'the '+bodies[i]:bodies[i];
 const qaActions=['show what matters to you','take care of an emotional need','share an idea','show affection','stand up for something','try a new opportunity','keep a promise','make a change','explore a dream','rethink an old pattern'];
 const qaHow=['making the first move','building a steady routine','asking a question or starting a conversation','making room for feelings and safety','expressing something openly','improving one small detail','listening to both sides','looking beneath the first reaction','exploring a bigger possibility','turning an idea into a plan','trying an independent approach','using imagination or empathy'];
 const qaPlaces=['when meeting someone new','when deciding what deserves your time or money','in an everyday conversation','at home or with family','in a creative project or a romance','in a daily routine','with a partner or close friend','when sharing a responsibility','when learning something unfamiliar','in your work or public life','among friends or in a group','during time alone'];
 const qaExamples=[
 'You might introduce yourself by mentioning a project that matters to you.',
 'You might protect an evening for quiet or company, depending on what restores you.',
 'You might check how someone understood an idea before explaining it again.',
 'You might name one small gesture that would help you feel appreciated.',
 'You might ask directly for a change while leaving space for an answer.',
 'You might try a small version of an opportunity before taking a bigger step.',
 'You might agree on a realistic deadline and say what you can manage.',
 'You might test an unfamiliar approach without abandoning what already works.',
 'You might describe a hope, then check one detail against what you know.',
 'You might notice a familiar reaction and try a different response once.'
 ];
 const qaAspectNames={0:'close together on the circle',60:'about one sixth of a circle apart',90:'about a quarter of a circle apart',120:'about a third of a circle apart',180:'on opposite sides of the circle'};
 const qaPairPrompts=[
 ['When my plans and feelings differ, what would honor both?','How could I put what matters to me into my own words?','What do I enjoy even when nobody is watching?','What action would express the person I want to become?','What would I like to learn even if it brought no recognition?','Which commitment feels like my choice?','What would I do differently if nobody expected a particular role from me?','Which part of my ideal self can I practice today?','What old idea about myself would I like to reconsider?'],
 ['How could I put a feeling into words without having to explain it away?','What kind of affection actually helps me feel at home?','Could I name the feeling before acting on it?','What new experience could help me feel supported?','What boundary would make rest easier?','How much space do I need when I feel overwhelmed?','What did I notice, and what did I imagine someone was feeling?','Is exploring this feeling helping me understand it, or keeping me inside it?'],
 ['How could I tell someone what I appreciate in a way they can hear?','Could I say what I want without rushing the other person?','What evidence would change my mind about a promising idea?','Which small habit would make a complicated idea clearer?','How could I explain an unusual idea in familiar words?','Which detail could I verify before trusting an impression?','What question would help me understand without prying?'],
 ['Can I be as direct about needing reassurance as I am about expressing interest?','Which new experience would reflect what I value?','What promise could I make without giving up something important to me?','What would give both closeness and independence enough room?','Am I responding to someone’s actions or to the person I imagine they could become?','How could I ask for closeness while leaving the other person free to choose?'],
 ['What first step could test my enthusiasm without overcommitting?','What pace could I sustain after the first burst of effort?','Can I try the change I want in a way I can undo?','What action would help me test a hope?','Could I stand up for a need without taking over the decision?'],
 ['What limit would help me make the most of an opportunity?','Which unfamiliar idea deserves a small trial?','What would I need to check before trusting a big promise?','Whose perspective might change what I consider progress?'],
 ['Which rule still helps, and which one could I revise?','What routine could give a dream a practical place in my week?','Which responsibility could I share instead of controlling every detail?'],
 ['What experiment would help turn an unusual idea into something concrete?','Which change could I make without forcing others to change with me?'],
 ['Which old story about change might be worth questioning?']
 ];
 const qaQ=(q,html)=>'<div class="qaItem"><strong>'+q+'</strong><p>'+html+'</p></div>';
 const qaMore=(q,html)=>'<details class="study qaMore"><summary>'+q+'</summary><div class="qaAnswer">'+html+'</div></details>';
 const qaGo=(v,l)=>'<button type="button" class="qaGo" data-qa="'+v+'" aria-controls="birthLearn">'+l+'</button>';
 const qaSymbol='<div class="kicker qaSymbol">Symbolic reading · For reflection</div>';
 const qaIntro=(k,title)=>'<div class="kicker">'+k+'</div><div class="blend"><b>'+title+'</b></div>';
 const qaWords='<p>A <b>planet</b> is a moving object on this chart. Astrology groups the Sun and Moon with the planets for convenience. Each suggests a theme. A <b>sign</b> is one of twelve equal sections of the zodiac and suggests how that theme could be expressed. A <b>house</b> is a numbered part of the birth wheel and suggests an area of life.</p>';
 function qaDegrees(p){
  const parts=p.deg.match(/\d+/g),d=+parts[0],m=+parts[1];
  return '<p>A full circle has 360 degrees (°). Each sign covers 30°. A minute (′) is one sixtieth of a degree. Here '+p.deg+' means '+d+' whole '+(d===1?'degree':'degrees')+' and '+m+' angular '+(m===1?'minute':'minutes')+' into '+signs[p.s]+'.</p><p>To convert the display to degrees, divide the minutes by 60. Here that gives <b>'+d+' + ('+m+' ÷ 60) ≈ '+(d+m/60).toFixed(3)+'°</b>.</p><p>'+signs[p.s]+' begins at '+30*p.s+'°. From the start of Aries, the position is about <b>'+p.x.toFixed(3)+'°</b>. The chart uses the unrounded position for calculations. Displayed minutes are rounded within the sign.</p>'+(nearEdge(p)?'<p>This position is very close to a sign boundary. Check the time before relying on the sign or its house.</p>':'')
 }
 function qaHouseFor(s){return birthResult.houseBase==null?null:houseIndex(s,birthResult.houseBase)}
 function qaSignMeaning(s){
  const [gift,risk,ex,turn,act,q]=shadowStories[s];
  return '<div class="bio">'+qaQ('What does '+signs[s]+' mean?',signText[s]+' '+elementText[s%4]+' '+['Cardinal means a focus on starting things.','Fixed means a focus on keeping things going.','Mutable means a focus on adapting to change.'][s%3])+
   qaMore('What is the shadow of '+signs[s]+'?','<p>A shadow here means a strength taken too far. <b>'+gift+'</b> can turn into <b>'+risk.toLowerCase()+'</b>.</p><p>'+ex+' '+turn+'</p><p><b>Another choice</b> · '+act+'</p><p><em>'+q+'</em></p>')+'</div>'
 }
 function qaHouseButtons(h,s){
  return '<div class="qaLinks">'+qaGo('s'+s,signs[s]+' · '+els[s%4])+(h==null?'':qaGo('h'+h,'House '+(h+1)))+'</div>'
 }
 function qaBody(i){
  const b=birthResult,p=b.ps?.[i],h=birthHouse(i),name=bodies[i],choices=p?[p.s]:b.possible[i];
  let html=qaIntro(p?'Birth position · '+p.deg:'Time unknown · Possible signs',name+' in '+(p?signs[p.s]:birthSigns(i)));
  html+=qaMore('How do I read this placement?',qaWords+(p?qaDegrees(p):'<p>The recorded day allows several possible birth times. Only possible signs are shown. The birth time is needed for an exact angle, the rising sign and the houses.</p>'));
  const reading=placementReading(i,p);
  if(reading)html+=qaMore('What might '+name+' in '+signs[p.s]+' mean?', '<p>'+reading.strength+' '+reading.reflection+'</p><p>'+reading.tradition+'</p>');
  if(p?.station)html+=qaQ('What is a station?','The planet appears close to changing direction as seen from Earth. Its direction is uncertain here.');
  if(p?.rx&&!p.station)html+=qaQ('Why does '+name+' show ℞?','Retrograde means it appeared to move backward against the sky from Earth. The planet continued along its orbit.');
  html+=qaSymbol+qaQ('What does '+qaName(i)+' represent?',planetText[i]);
  if(p?.rx&&!p.station)html+=qaMore('How might retrograde feel?',rxInfo(i,true));
  for(const s of choices){
   if(!p)html+='<div class="houseTag">If '+name+' was in '+signs[s]+'</div>';
   html+=qaHouseButtons(h,s)+qaSignMeaning(s);
   if(h!=null)html+=qaQ('What does House '+(h+1)+' add?','This house is about '+qaAreas[h]+'. '+areas[h][2]);
   html+=qaQ('How could these fit together?','How might you '+qaActions[i]+(h==null?'':' '+qaPlaces[h])+'? Start by '+qaHow[s]+'. '+qaExamples[i]);
   if(i===1)html+=moonDetail(s);
   html+=learnedHouse(i,h,true)
  }
  return html
 }
 function qaSign(s){
  const b=birthResult,h=qaHouseFor(s),matched=bodies.map((_,i)=>i).filter(i=>b.ps?b.ps[i].s===s:b.possible[i].includes(s));
  const who=matched.map(i=>qaGo(i,bodies[i]+(b.ps?' '+b.ps[i].deg:b.possible[i].length>1?' · Possible':''))).join('');
  let html=qaIntro('Zodiac sign · '+els[s%4],signs[s])+
   qaQ('Where is '+signs[s]+' in this chart?','Each sign is a 30° section of the circle. '+signs[s]+' runs from '+s*30+'° to '+(s+1)*30+'°.'+(h==null?' House numbers are unavailable for these details.':' In this chart it covers all of '+qaGo('h'+h,'House '+(h+1))+'.')+(h===0?' It is also the rising sign.':''));
  html+=qaQ('Which planets are here?',who?(b.ps?'Select a planet to explore it.':'These are possibilities across the day. The exact birth time is unknown.'):'None of the ten chart objects is in this sign. The sign still has a place on the wheel.')+'<div class="qaLinks">'+who+'</div>';
  if(h===0)html+=qaGo('rise','What does rising mean?');
  html+=qaSymbol+qaSignMeaning(s);
  if(h!=null)html+=qaQ('Where might I explore this?','Try '+qaHow[s]+' '+qaPlaces[h]+'. '+areas[h][2]);
  return html
 }
 function qaHouse(h){
  const b=birthResult,s=(b.houseBase+h)%12,ids=bodies.map((_,i)=>i).filter(i=>birthHouse(i)===h);
  let html=qaIntro('Whole-sign houses · '+signs[s],'House '+(h+1)+' · '+areas[h][0])+
   qaQ('Why is '+signs[s]+' here?','The sign rising on the eastern horizon at birth was '+signs[b.houseBase]+'. We count that entire sign as House 1, then give each following sign one house. '+(h?'Counting forward '+h+' '+(h===1?'sign':'signs')+' takes us to '+signs[s]+'.':'The rising point itself is at '+b.rising.deg+' in this sign.'))+
   '<div class="qaLinks">'+qaGo('s'+s,signs[s]+' · '+els[s%4])+qaGo('rise','Rising sign')+'</div>'+qaSymbol+
   qaQ('What does House '+(h+1)+' mean?','This part of the chart represents '+qaAreas[h]+'. With '+signs[s]+' here, you might explore '+qaHow[s]+' '+qaPlaces[h]+'.');
  if(ids.length)html+='<div class="qaItem"><strong>What might each planet add?</strong>'+ids.map(i=>'<p>'+qaGo(i,bodies[i]+' '+b.ps[i].deg)+' brings up '+qaWhat[i]+'. How might you '+qaActions[i]+' '+qaPlaces[h]+'?</p>'+learnedHouse(i,h,true)).join('')+'</div>';
  else html+=qaQ('Why is this house empty?','None of the ten objects falls in this part of the circle. That says nothing about how important this area is or what will happen here.');
  if(h===11)html+=emptyTwelfth(b.houseBase,ids.length);
  return html+'<div class="readingNote"><b>Try it</b><p>'+areas[h][1]+'</p><em>'+areas[h][2]+'</em></div>'
 }
 function qaRising(){
  const b=birthResult,s=b.houseBase,i=ruling[s],rs=b.ps[i].s;
  return qaIntro('Eastern horizon · '+b.rising.deg,signs[s]+' rising')+qaQ('What does rising mean?','The rising sign, also called the ascendant, was the sign crossing the eastern horizon at the recorded time and place. This is where the triangle points on the left.')+qaMore('What do the numbers mean?',qaDegrees(b.rising))+qaSymbol+qaQ('How is this different from the Sun and Moon?','The Sun suggests purpose you may develop over time. The Moon suggests what feels comforting. Rising asks what you notice first and how others might first experience you.')+qaQ('What is a ruler?','In traditional astrology each sign is associated with a particular planet. That planet is called its ruler. You can use its own position as a second clue.')+lensInfo(s,rs)+'<div class="qaLinks">'+qaGo('s'+s,signs[s])+qaGo(i,bodies[i]+' in '+signs[rs])+qaGo('h0','House 1')+'</div>'
 }
 function qaMath(hit,p,q,transit){
  const {i,j,separation,target,orb}=hit;
  const first=(transit?'Transit ':'')+bodies[i],second=(transit?'Natal ':'')+bodies[j];
  const gap=Math.abs(p.x-q.x),format=x=>x.toFixed(3)+'°';
  const line=(name,body)=>'<li><b>'+name+'</b> · '+signs[body.s]+' starts at '+body.s*30+'°. Add '+format(body.x%30)+' to get '+format(body.x)+'.</li>';
  return '<p>A degree (°) is 1/360 of a circle. Each sign spans 30°. The mark ′ means a minute of angle, which is 1/60 of a degree.</p><ol>'+line(first,p)+line(second,q)+
   '<li>Subtract the smaller position from the larger one. The difference is about '+format(gap)+'.</li><li>'+(gap>180?'The shorter path crosses 0° Aries, where Pisces ends. Subtract from 360° to get '+format(separation)+'.':'This is already the shorter path around the circle.')+'</li>'+
   '<li>Compare that path with '+target+'°. The difference between '+format(separation)+' and '+target+'° is about <b>'+wheelOrb(orb)+'°</b>. That is the orb.</li></ol>'+
   '<p class="caption">We calculate before rounding. If you use the displayed minutes, the last decimal can differ slightly.</p>'
 }
 function qaConnection(hit,transit=false){
  const {i,j,target,orb,separation}=hit,p=transit?sky[i]:birthResult.ps[i],q=birthResult.ps[j];
  const title=aspectText[target][0].toLowerCase(),article=target===180?'an ':'a ';
  const [rel,choice,question]=aspectStories[target],index=Math.min(i,j),other=Math.max(i,j);
  const prompt=i===j?question:qaPairPrompts[index][other-index-1];
  const example=({
   '0-1-0':'For example, a plan may feel right in the moment. After a quiet break, would you still choose it?',
   '3-4-90':'For example, asking for a date might feel easier than saying what would help you feel safe once you get close. A small, honest request could make room for both affection and courage.',
   '3-8-90':'For example, someone’s promise might sound wonderful. What have they consistently done so far? You can enjoy the possibility and still check the details.',
   '1-9-120':'For example, a conversation might help you name the feeling behind an old reaction. Once you understand it, you could try a different response.',
   '3-7-90':'For example, one person might want a regular night together and also want room for spontaneous plans. Could you agree on one evening and leave the next one open?'
  })[index+'-'+other+'-'+target];
  const phrase=(k,obj,isSky)=>{
   const h=isSky?null:birthHouse(k);
   const link=(v,label)=>'<button class="qaWord" type="button" aria-controls="birthLearn" data-qa="'+v+'">'+label+'</button>';
   const names=isSky?bodies[k]+' in '+psLabel(obj):link(k,bodies[k])+' in '+link('s'+obj.s,psLabel(obj));
   return '<div>'+(transit?(isSky?'Transit ':'Natal '):'')+'<b>'+names+'</b>'+(h==null?'':' · '+link('h'+h,'House '+(h+1))+' · '+areas[h][0])+'</div>'
  };
  const description=(k,obj,isSky)=>{
   const h=isSky?null:birthHouse(k);
   return '<p><b>'+(transit?(isSky?'Transit ':'Natal '):k<2?'The ':'')+bodies[k]+'</b> represents '+qaWhat[k]+'. With '+signs[obj.s]+', you might try '+qaHow[obj.s]+(h==null?'':' '+qaPlaces[h])+'.</p>'
  };
  const context=transit?'Transit means the sky at the selected date and time. Natal means at birth. This aspect compares one position from each time.':'Natal means at birth. An aspect compares two positions in that birth sky.';
  return '<div class="qaPair"><div class="geometry">'+angleGraphic(separation)+'<div><b>Measured angle '+separation.toFixed(2)+'°</b>'+phrase(i,p,transit)+phrase(j,q,false)+'</div></div>'+
   qaQ('Why is this called '+article+title+'?',context+' The measured angle is the shorter distance around the circle. '+(target===180?'An ':'A ')+title+' places the two bodies '+qaAspectNames[target]+', with a target of '+target+'°.')+
   qaQ('What does the orb mean?','The orb is the gap between the measured angle and the target. Here it is <b>'+wheelOrb(orb)+'°</b>. The closer it is to zero, the closer the angle is to exact. It doesn’t measure the strength of a feeling.')+
   qaMore('How was this calculated?',qaMath(hit,p,q,transit))+
   qaSymbol+'<div class="qaItem"><strong>How might these themes fit together?</strong>'+description(i,p,transit)+description(j,q,false)+'<p>'+rel+' '+(example||choice)+'</p></div>'+
   '<div class="readingNote"><b>Ask yourself</b><p><em>'+prompt+'</em></p></div>'+
   '<div class="qaLinks">'+(transit?'':qaGo(i,'Explore '+qaName(i)))+qaGo(j,'Explore '+(transit?'natal '+bodies[j]:qaName(j)))+'</div></div>'
 }
 function qaKey(a){return 'a'+a.i+'-'+a.j}
 function qaLinksNow(){return birthResult.ps?natalLinks(birthResult.ps,+$('#natalLimit').value):[]}
 function qaMenu(){
  const b=birthResult;
  const group=(l,items)=>items.length?'<optgroup label="'+l+'">'+items.join('')+'</optgroup>':'';
  const opt=(v,t)=>'<option value="'+v+'">'+t+'</option>';
  const indices=signs.map((s,k)=>k).filter(k=>b.ps||b.possible.some(a=>a.includes(k)));
  $('#wheelPick').innerHTML=group('Planets',bodies.map((body,i)=>opt(i,(b.ps?chartCode[i]+' · ':'')+body+' in '+birthSigns(i))))+
   group(b.ps?'Signs':'Possible signs',indices.map(s=>opt('s'+s,signs[s]+' · '+els[s%4])))+
   (b.houseBase==null?'':group('Rising and houses',[opt('rise','Rising · '+signs[b.houseBase]),...areas.map((a,h)=>opt('h'+h,'House '+(h+1)+' · '+a[0]))]))+
   group('Natal aspects',qaLinksNow().map(a=>opt(qaKey(a),bodies[a.i]+' and '+bodies[a.j]+' · '+aspectText[a.target][0])))
 }
 function qaShow(value,focus=false){
  if(!birthResult)return;
  const code=String(value),panel=$('#birthLearn');
  if(!Array.from($('#wheelPick').options).some(o=>o.value===code))return;
  if(/^\d+$/.test(code)){showNatal(+code)}
  else{
   $('#wheelPick').value=code;
   all('[data-badge],[data-natal]').forEach(x=>x.setAttribute('aria-pressed','false'));
   all('[data-lead]').forEach(x=>x.setAttribute('stroke-width',1.8));
   const n=+code.slice(1);
   if(code==='rise')panel.innerHTML=qaRising();
   else if(code[0]==='h')panel.innerHTML=qaHouse(n);
   else if(code[0]==='s')panel.innerHTML=qaSign(n);
   else{
    const pair=qaLinksNow().find(a=>qaKey(a)===code);
    if(!pair)return;
    panel.innerHTML=qaIntro('Natal aspect · '+aspectText[pair.target][0],bodies[pair.i]+' and '+bodies[pair.j])+qaConnection(pair)
   }
  }
  qaMark(code);
  if(focus){$('#placements').open=true;panel.focus({preventScroll:true});panel.scrollIntoView({block:'start'})}
 }
 function qaMark(code){
  const svg=$('#wheelArt svg');
  if(!svg)return;
  const numeric=/^\d+$/.test(code);
  svg.classList.toggle('qaReading',!numeric);
  all('#wheelArt [data-qa]').forEach(node=>{
   const on=node.dataset.qa===code;
   node.classList.toggle('qaActive',on);
   if(node.hasAttribute('data-angle'))node.setAttribute('opacity',numeric?(node.dataset.qa.slice(1).split('-').includes(code)?1:.55):on?1:.4)
  });
 }
 $('#birthView').addEventListener('click',ev=>{
  const key=ev.target.closest('[data-qa]');
  if(!key)return;
  qaShow(key.dataset.qa,!key.closest('#wheelArt')||innerWidth<900)
 });
 $('#basicTerms').innerHTML=qaWords;
 $('#basicAngles').innerHTML=Object.keys(qaAspectNames).map(a=>'<p><b>'+aspectText[a][0]+' · '+a+'°</b> means the two positions are '+qaAspectNames[a]+'. '+aspectStories[a][0]+'</p>').join('');
