 // Original examples for the shadow exercise. These are independent of the sky calculation.
 const shadowStories=[
  ['Initiative','Impatience','A group keeps talking about a trip. Someone finally suggests a weekend.','They book the rooms before a friend has had time to check their schedule.','Offer two dates and agree on when everyone will reply. The plan can move forward while people have a say.','Where could a short pause make a first move more useful?'],
  ['Stability','Stubbornness','A weekly dinner gives friends something dependable to look forward to.','When a friend starts evening classes, keeping the same time becomes more important than seeing everyone.','Keep the weekly gathering and try a different evening for a month.','Which part of a familiar routine feels worth keeping, and which part could change?'],
  ['Curiosity','Distraction','A question during a lesson leads to a fascinating new subject.','Ten articles later, the original question is still unanswered.','Save the side questions for later and explain one discovery in a sentence.','Which question would feel satisfying to follow a little further?'],
  ['Care','Overprotectiveness','A sibling offers to help someone prepare for a difficult conversation.','They step in and make the call without asking first.','Offer a choice between rehearsing together, listening afterward or giving them space.','What kind of help has the other person actually asked for?'],
  ['Expression','Attention-seeking','A storyteller brings a quiet dinner table to life.','Each time someone else speaks, the storyteller jumps in with a bigger story to win back the room.','Let the next person finish and ask about a detail that caught your interest.','What might feel good about sharing, even without applause?'],
  ['Improvement','Perfectionism','An editor catches a confusing sentence before a guide goes out.','Another hour goes into changing commas while a reader waits for the instructions.','Decide what the reader needs to do, ask them to try the draft, then use their feedback.','What would make this useful enough to share today?'],
  ['Seeing both sides','Indecision','A friend notices that one person wants a quiet evening and another wants to go out.','They keep reopening every option until the evening is almost over.','Name both wishes and suggest one plan that can be changed next time.','If both choices were reasonable, which would you prefer to try?'],
  ['Psychological exploration','Self-absorption','After an argument, someone takes time to understand why a comment hurt.','They spend so long analyzing their reaction that they forget to ask what the other person experienced.','Share one insight, then listen to the other person’s version without explaining it for them.','What might someone else add to the story?'],
  ['Optimism','Overconfidence','An encouraging teammate sees a way to rescue a delayed project.','They promise a new deadline before checking how much work is left.','Keep the goal and test the hardest step before agreeing on timing.','What small check would make this hope easier to act on?'],
  ['Achievement','Workaholism','A musician sets a practice schedule to prepare for a performance.','Even after meeting the goal, they keep canceling time with friends for one more rehearsal.','Choose a stopping point before practice and protect the plans that follow.','What might a satisfying finish look like for today?'],
  ['Objectivity','Detachment','When a friend gets disappointing news, someone helps sort out the facts.','They start listing solutions while the friend is still trying to describe the loss.','Ask whether listening or problem-solving would be more welcome right now.','What feeling might deserve a little room before the analysis begins?'],
  ['Transcendence','Escapism','A walk by the water gives someone a sense of perspective after a hard day.','They keep extending the walk to avoid an uncomfortable message that needs an answer.','Take the break, then send a short reply or choose a time to return to it.','What could help you bring a little of that calm back to the task?']
 ];
 const moonIdeas=[
  ['A little independence','Take a short walk at your own pace.','Would choosing the next small step feel freeing?'],
  ['Something familiar','Make a favorite snack and sit somewhere comfortable.','Which familiar sound, texture or taste helps you settle?'],
  ['A curious conversation','Trade voice notes with a friend about something you just learned.','Would talking it through help, or is there enough input for now?'],
  ['A sense of home','Return to a comforting ritual or check in with someone you trust.','Where can you relax without having to look after anyone?'],
  ['Play and recognition','Make something for fun and share it with a receptive friend if you like.','What would you enjoy making just for yourself?'],
  ['A manageable task','Clear one small surface, then leave the rest for another day.','Which small change would make the next hour kinder?'],
  ['Time together','Invite someone to share an unhurried meal or a quiet errand.','What would make the exchange feel mutual?'],
  ['Privacy and trust','Choose a quiet place to write something true before deciding whether to share it.','What would make honesty feel welcome?'],
  ['A wider view','Try a different route or read a page about a place you have never visited.','What gives you room to imagine another possibility?'],
  ['A reliable boundary','Set a time to finish one task and plan a real break afterward.','Which responsibility could wait while you rest?'],
  ['Space to be different','Spend a little time with people who welcome an unusual interest.','Would company or time alone feel more restoring?'],
  ['Room to drift','Listen to a piece of music without doing anything else.','How could you carry that pause into the rest of the day?']
 ];
 const shadowNav=$('#shadowNav');
 let shadowRef=-1,explored=-1;
 shadowNav.innerHTML=signs.map((s,k)=>'<button type="button" data-shadow="'+k+'" aria-controls="story" aria-pressed="false">'+glyph(k)+'<span>'+s+'</span></button>').join('');
 function paintStory(k){
  if(k===explored)return;
  explored=k;jungBrief();
  const [gift,excess,scene,turn,tryIt,q]=shadowStories[k];
  all('[data-shadow]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shadow===k));
  $('#story').innerHTML='<div class="storyTitle">'+glyph(k)+'<div><div class="kicker">'+signs[k]+' · '+els[k%4]+'</div><h3>'+gift+' and '+excess.toLowerCase()+'</h3></div></div>'+(k===5?videoNote(19,'The wish to improve can become perfectionism. Learning has value even when an attempt fails.'):'')+'<p class="storyContext">'+signText[k]+' '+elementText[k%4]+'</p><div class="storySteps">'+[['A strength',scene],['Taken too far',turn],['A way to rebalance',tryIt]].map(([heading,copy])=>'<div><b>'+heading+'</b><p>'+copy+'</p></div>').join('')+'</div><div class="ask"><b>Optional reflection</b> '+q+'</div>';
 }
 shadowNav.onclick=e=>{const b=e.target.closest('[data-shadow]');if(b)paintStory(+b.dataset.shadow)};
 function shadowSelection(a){
  if(a!==shadowRef){shadowRef=a;paintStory(a)}
 }
 function moonLens(s){
  return moonDetail(s);

 }
 function transitContext(i,a,p){
  const h=(p.s-a+12)%12;
  return '<div class="transitInfo"><div class="kicker">Transit · '+human.format(instant)+'</div><div class="pairPics">'+pic(i)+'<span>'+bodies[i]+' in '+signs[p.s]+' · '+p.deg+'</span></div><p>'+planetText[i]+' Explore it through '+signStyle[p.s]+'.</p><p><strong>Solar house '+(h+1)+'</strong> · '+areas[h][0]+'. Count from '+signs[a]+' as house 1. This is a Sun-sign exercise only.</p>'+(i===1?moonLens(p.s):'')+(p.rx?rxInfo(i,false):'')+learnedHouse(i,h)+signFold(p.s)+'</div>'
 }
 $('#moonPractice').onclick=()=>{jTopic.value='1';reflect(+sign.value);jTopic.focus()};
 const aspectStories={
  0:['Two themes come together.','Combining them can give a project direction. One need could also drown out the other.','What would give both needs a voice in the same decision?'],
  60:['One theme can open a door for the other.','A small invitation might start a collaboration. Waiting for someone else to suggest it could leave the idea untouched.','What small invitation could you make without assuming the answer?'],
  90:['The themes can pull in different directions.','Friction might reveal a useful limit. Trying to satisfy both demands immediately could lead to rushing.','Which need deserves time first, and when could you return to the other?'],
  120:['The themes can reinforce each other.','A familiar skill might make the next step easier. Familiarity can also make it tempting to skip a useful check.','Where could a second opinion improve something that already feels easy?'],
  180:['Each theme can bring the other into clearer view.','A difference can help two people name their priorities. Treating it as a contest could hide common ground.','What would a fair exchange leave room for on both sides?']
 };
 function angleGraphic(degrees){
  const r=degrees*Math.PI/180,x=43+32*Math.sin(r),y=43-32*Math.cos(r);
  return '<svg class="angleArt" aria-hidden="true" viewBox="0 0 86 86"><circle cx="43" cy="43" r="39" fill="#20334c"/><circle cx="43" cy="43" r="32" stroke="#8091a5" stroke-dasharray="2 3" fill="none"/><path d="M43 11V43L'+x+' '+y+'" fill="none" stroke="#f1cd92" stroke-width="2.5"/><circle cx="43" cy="43" r="3" fill="#fff"/><circle cx="43" cy="11" r="5" fill="#f0c887"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#fff"/></svg>'
 }
 function aspectReading(i,j,ps,angle,exact){
  const {separation,target,orb}=measurePair(ps[0],ps[1],angle);
  const [rel,tradeoff,ask]=aspectStories[target],title=aspectText[target][0];
  const gapText=orb>0.00001&&orb<0.005?'&lt;0.01°':orb.toFixed(2)+'°';
  const modeLabel=exact?'Exact crossing':orb<0.00001?'At the target angle':'Nearest major angle';
  const special=(i===3&&j===4||i===4&&j===3)&&target===0;
  const line=special?'An invitation can turn affection into action. Acting before asking could also put someone on the spot.':tradeoff;
  const q=special?'How could you say what you want and leave room for an honest reply?':ask;
  return '<div class="geometry">'+angleGraphic(separation)+'<div><div class="kicker">'+modeLabel+'</div><b>'+title+' · '+target+'°</b><div>Angle '+separation.toFixed(2)+'° &nbsp;·&nbsp; Orb '+gapText+'</div></div></div><p class="caption">Orb is the distance from the target angle.'+(exact?'':' This comparison shows the closest of five angles, even when the gap is wide. A match is not assumed.')+'</p><div class="symbolRead"><b>'+(exact?'Symbolic reading':'If you explore this theme')+'</b><p>Consider '+needs[i]+' alongside '+needs[j]+'. '+rel+' '+line+'</p><p><em>'+q+'</em></p></div>'
 }
 const pairA=$('#aspectA'),pairB=$('#aspectB');
 pairA.innerHTML=pairB.innerHTML=opt(bodies);pairA.value='3';pairB.value='4';
 function aspectPositions(ids,ps){
  return '<div class="evDetails">'+ids.map((u,l)=>'<span class="pairPics">'+pic(u)+'<span>'+bodies[u]+' · '+themes[u][0]+'<small>'+signs[ps[l].s]+' '+ps[l].deg+'</small></span></span>').join('')+'</div>'
 }
 function pairAtTime(){
  if(!isValid||mode!==7)return;
  const i=+pairA.value,j=+pairB.value;
  for(const el of [pairA,pairB])Array.from(el.options).forEach((op,n)=>op.disabled=n===+(el===pairA?pairB:pairA).value);
  const ps=[sky[i],sky[j]];
  $('#pairMoment').textContent='Transits · '+human.format(instant);
  $('#angleResult').innerHTML=aspectPositions([i,j],ps)+aspectReading(i,j,ps,null,false)+signFold(ps[0].s)+(ps[1].s===ps[0].s?'':signFold(ps[1].s))
 }
 pairA.onchange=pairB.onchange=pairAtTime;
