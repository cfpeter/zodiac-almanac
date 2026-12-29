 const signText=[
 'Aries represents the first move, such as speaking up when everyone is waiting for someone to start.',
 'Taurus is about sustaining what has value. A reliable routine can give a new idea time to take root.',
 'Gemini explores by asking questions, listening and connecting ideas from different places.',
 'Cancer draws attention to belonging and care. It might mean making space for a newcomer at the table.',
 'Leo explores the pleasure of being seen and of celebrating someone else’s contribution, too.',
 'Virgo is about improving through practice. Enjoying the next revision can matter more than reaching perfection.',
 'Libra weighs different viewpoints and looks for an agreement that feels fair to everyone involved.',
 'Scorpio explores deeper emotions, trust and the things that can be hard to say aloud.',
 'Sagittarius looks beyond the familiar for a wider perspective, a new experience or a bigger question.',
 'Capricorn gives ambition a structure. It asks which commitments are worth sustaining over time.',
 'Aquarius steps back to question common assumptions and imagine what a group might do differently.',
 'Pisces imagines a connection beyond everyday concerns, perhaps through art, compassion or contemplation.'
 ];
 const elementText=[
 'Fire starts with enthusiasm and action. A useful question is what feels worth starting.',
 'Earth focuses on tangible needs, resources and routines. It asks how an idea could work in practice.',
 'Air uses language and ideas to explore another viewpoint. It asks what else might be possible.',
 'Water attends to feelings, intuition and connection. It asks what a situation feels like before trying to explain it.'
 ];
 const stylesText=['Cardinal signs start things.','Fixed signs sustain them.','Mutable signs adapt as circumstances change.'];
 const partners={
 '01':['Fire can kindle motivation. Earth can turn that energy into a plan.','One may rush while the other keeps refining the plan.','What could you start today with one practical limit?'],
 '02':['An idea from Air can give Fire something exciting to test. Action gives the idea useful feedback.','Excitement and conversation can leave details unfinished.','What would a small trial teach you?'],
 '03':['Fire can bring warmth to a quiet moment. Water can lower the temperature when a discussion gets heated.','Too much urgency may crowd out a feeling. Too much cooling can put out enthusiasm.','Would this moment benefit from encouragement or a pause?'],
 '12':['Air can suggest several ways forward. Earth can make one of them workable.','Endless options may stall a project, while a rigid plan may shut out a better idea.','Which possibility deserves a practical test?'],
 '13':['Water can notice a need. Earth can find a practical way to meet it.','A practical favor can miss a wish to be heard.','Would listening or helping with a task feel more welcome?'],
 '23':['Air can put language to a feeling. Water can help someone stay with the experience before explaining it.','Analysis may replace listening, or a feeling may be mistaken for a fact.','How would each of you describe what just happened?']
 };
 function elementPair(a,b){
  const x=a%4,y=b%4;
  const lines=partners[[x,y].sort().join('')]||[
   ['Shared enthusiasm can make it easy to begin.','Two quick starts can compete for attention.','What will you finish together?'],
   ['Shared routines can make things dependable.','A familiar solution can crowd out new ideas.','What could you change without losing stability?'],
   ['Conversation can help both people think.','Talking can take the place of doing.','What will you try after this conversation?'],
   ['Sensitivity can make space for an honest exchange.','It can be tempting to assume you already know what someone feels.','What could you ask instead?']
  ][x];
  return '<div class="readingNote"><h3>'+els[x]+' and '+els[y]+' together</h3><p>'+lines[0]+' '+lines[1]+'</p><p><em>'+lines[2]+'</em></p></div>'
 }
 const planetText=[
 'The Sun represents purpose and a capacity you may develop over time. What would you like to practice becoming?',
 'The Moon represents instinctive needs and emotional nourishment. What helps you feel at home?',
 'Mercury represents learning and communication. What would make your thought easier to share?',
 'Venus represents attraction, values and a sense of beauty. What do you enjoy even without approval?',
 'Mars represents initiative and assertion. How might you state a preference while respecting a boundary?',
 'Jupiter represents learning, hope and expansion. How could you test what looks promising?',
 'Saturn represents structure, patience and limits. Which commitment needs a clearer boundary?',
 'Uranus represents independence and experimentation. What familiar rule would you like to question?',
 'Neptune represents imagination and sensitivity. Which parts of a dream would you like to check against experience?',
 'Pluto symbolizes change in deeply held patterns. What are you ready to reconsider at your own pace?'
 ];
 const nourishment=[
 'Starting something active could be refreshing. If going it alone starts to feel isolating, invite someone along.',
 'Familiar comforts and routines can be soothing. A small variation can keep comfort from turning into resistance to change.',
 'Learning and conversation can help. If every feeling turns into a theory, try naming one sensation before explaining it.',
 'A familiar space might feel comforting. Check whether there is room for your own needs alongside caring for others.',
 'Play and appreciation can feel nourishing. A private moment of creativity can help when attention starts to feel necessary.',
 'Order and usefulness may bring relief. If tidying never feels finished, try stopping when one area works a little better.',
 'Companionship and beauty may help you settle. Notice whether keeping things pleasant leaves a personal wish unspoken.',
 'An honest exchange in a trusted setting might feel grounding. Take a break when reflection starts going in circles.',
 'Freedom and discovery can restore perspective. Check whether the next adventure leaves room for an existing promise.',
 'Progress on a meaningful goal can be satisfying. Make room for a feeling that finishing a task cannot address.',
 'Independent thought and a shared vision may be energizing. Pause to notice someone nearby who may want a little attention.',
 'Music or quiet imagination might be restorative. Give the pause an ending so there is time to return to everyday needs.'
 ];
 const rxNatal=['','',
 'Independent thinking may take time to translate into words. Try sharing a draft and asking what came across.',
 'A personal sense of beauty can coexist with creative self-doubt. Make one version for your own enjoyment.',
 'Drive might build quietly while a direct request feels difficult. Practice saying one preference out loud.',
 'An inner search for meaning might benefit from checking a belief with a different perspective.',
 'Self-reliance can become harsh self-criticism. Would the standard you set be fair to a friend?',
 'A private wish to do things differently might start with a small, reversible experiment.',
 'An active inner life may benefit from writing down what you imagined and what you observed separately.',
 'A wish for deep change might begin with a private decision about one familiar pattern.'
 ];
 const growthNode=[
 'Practice making one choice for yourself while still listening to a partner. Which preference is yours?',
 'Name a value of your own alongside what you share with others. What matters beyond the shared budget?',
 'Try putting a big belief into your own words. What could you say in one honest sentence?',
 'Make room for your inner life alongside public responsibilities. What would you like to feel more often at home?',
 'Give a personal creation time alongside the needs of a group. What would you make without a vote?',
 'Give a quiet intention a daily habit. What small routine would support it?',
 'Invite someone else into a decision while keeping your own voice. Where could you share the lead?',
 'Explore a shared responsibility alongside self-reliance. What would make asking for help easier?',
 'Look for meaning beyond individual details. Which belief could you test with a new experience?',
 'Give a private priority a public form. What contribution would you like others to see?',
 'Bring an individual talent to a group. What could you learn by letting someone else shape the outcome?',
 'Balance practical work with a little unstructured time. What might surface in a quiet moment?'
 ];
 const plutoGrowth=[
 'An old role may have become too small. What part of your identity would you like to choose again?',
 'Try separating self-worth from income or possessions. Which ability would remain after a financial change?',
 'Notice a familiar thought that closes a conversation. What question could open it again?',
 'An old habit of withdrawing at home could become a small invitation to connect. Who feels safe to approach?',
 'Try trading the need to impress for a moment of play. What would be fun even if nobody saw it?',
 'A rigid routine might become a more flexible one. Which part of the day could work with less effort?',
 'Where could control give way to earned trust? What small agreement would make that possible?',
 'A shared obligation might benefit from an honest discussion. What responsibility needs a clearer agreement?',
 'A belief that once helped might deserve another look. What evidence would make room for a different view?',
 'Try writing your own definition of success. What would count if status disappeared from the equation?',
 'Look beyond fitting into a group. What contribution would feel honest even if it were unusual?',
 'Imagination can give an unspoken experience a form. What might you draw or write in private?'
 ];
 const innerKeys=[
 'Creative expression · Make a private sketch of something you would like to embody.',
 'Intuitive messages · Jot down a hunch, then check it against what you actually know.',
 'Curiosity · Follow a question for ten quiet minutes without needing a conclusion.',
 'Beauty · Notice a color or sound that changes how the room feels.',
 'Courage · Name a manageable fear and one gentle way to face it, if you choose.',
 'A leap of faith · Give an unfamiliar idea a small, reversible trial.',
 'Discipline in solitude · Set aside a short, repeatable time for quiet work.',
 'Your own interpretation · Write your impressions before looking for someone else’s opinion.',
 'Releasing control · Allow a drawing or piece of music to unfold without a fixed outcome.',
 'Honesty about pain · If it feels welcome, name a difficult feeling privately. Stopping is always an option.'
 ];
 function signBio(s,story=true){
  const [gift,excess,scene,turn,tryIt,q]=shadowStories[s];
  return '<div class="bio"><div class="pairPics">'+glyph(s)+signs[s]+' · '+els[s%4]+' · '+modes[s%3]+'</div><p>'+signText[s]+'</p><p>'+elementText[s%4]+' '+stylesText[s%3]+'</p>'+(story?'<div class="readingNote"><b>'+gift+' in balance</b><p>'+scene+' '+turn+'</p><p><b>Possible excess · '+excess+'</b> '+tryIt+'</p><p><em>'+q+'</em></p></div>':'')+'</div>'
 }
 function signFold(s){return '<details class="study"><summary>Inside '+signs[s]+' · '+els[s%4]+' and its shadow</summary>'+signBio(s)+'</details>'}
 function moonDetail(s){
  const [title,action,q]=moonIdeas[s],water=s%4===3;
  return '<div class="moonNote"><b>Moon in '+signs[s]+' · '+title+'</b><p>'+nourishment[s]+'</p><p><b>Try it</b> · '+action+'</p><p><em>'+q+'</em></p>'+(water?'<small>Original Water Moon exercise from the Almanac. The video notes did not cover this Moon sign.</small>':'')+'</div>'
 }
 function learnedHouse(i,h){
  if(h==null)return '';
  return (i===9?'<div class="readingNote"><b>Pluto · A pattern to revisit</b><p>'+plutoGrowth[h]+'</p></div>':'')+(h===11?'<div class="readingNote"><b>House 12 · Imagination and solitude</b><p>'+innerKeys[i]+'</p></div>':'')
 }
 function rxInfo(i,natal){
  return '<p><b>Retrograde ℞</b> · Apparent backward motion from Earth carries no automatic penalty. '+(natal?'One symbolic reading turns the theme inward. '+rxNatal[i]:'For this transit, consider a review. '+rxFocus[i])+'</p>'
 }
 function blend(i,s,h,natal){
  const where=h==null?'':(natal?'Whole-sign house ':'Solar house ')+(h+1)+' · '+areas[h][0];
  return '<div class="blend"><b>'+bodies[i]+' in '+signs[s]+'</b>'+(where?'<p class="houseTag">'+where+'</p>':'')+'<p>'+planetText[i]+'</p><p>Try exploring '+themes[i][0].toLowerCase()+' through '+signStyle[s]+(where?' in the area of '+areas[h][0].toLowerCase():'')+'.</p>'+(h==null?'':'<p><em>'+areas[h][2]+'</em></p>')+learnedHouse(i,h)+'</div>'
 }
 function lensInfo(s,rs){
  const r=ruling[s];
  return '<div class="readingNote"><b>'+signs[s]+' rising · A two-way lens</b><p>Imagine entering a room and noticing '+voices[s]+' first. Others might also notice that quality in your approach. Does the first impression go both ways?</p><p>In traditional rulership, '+bodies[r]+' rules '+signs[s]+'. '+(rs==null?'Its sign would add another perspective.':'In '+signs[rs]+', its theme of '+themes[r][0].toLowerCase()+' can bring '+signStyle[rs]+' to this first encounter.')+'</p></div>'
 }
 function contextSign(a){
  const box=$('#contextSign');
  box.hidden=![0,3,5,7].includes(mode)||!isValid;
  if(box.hidden)return;
  $('#contextTitle').textContent=signs[a]+' · '+els[a%4]+' · '+shadowStories[a][0]+' and '+shadowStories[a][1].toLowerCase();
  $('#contextBio').innerHTML=signBio(a)+'<p class="caption">The Sun sign is a chosen reference for this view. People born in different months under one sign do not need separate types. A chart can be explored as a whole.</p>'
 }
 function studySetup(){
  $('#studyPlanet').innerHTML=$('#innerBody').innerHTML=opt(bodies);
  $('#studySign').innerHTML=$('#riseSign').innerHTML=$('#rulerSign').innerHTML=opt(signs);
  $('#studyHouse').innerHTML=$('#nodeHouse').innerHTML=$('#plutoHouse').innerHTML=opt(areas.map((a,k)=>(k+1)+' · '+a[0]));
  $('#studyPlanet').value=1;$('#studySign').value=2;$('#studyHouse').value=2;
  const show=()=>{
   const i=+$('#studyPlanet').value,s=+$('#studySign').value,h=+$('#studyHouse').value,r=+$('#riseSign').value;
   $('#studyOutput').innerHTML=blend(i,s,h,true)+signBio(s)+(i===1?moonDetail(s):'');
   $('#rulerLabel').textContent='Sign of '+bodies[ruling[r]]+' (ruler)';
   $('#riseOutput').innerHTML=lensInfo(r,+$('#rulerSign').value)+signFold(r);
   const n=+$('#nodeHouse').value,ph=+$('#plutoHouse').value,b=+$('#innerBody').value;
   $('#nodeOutput').innerHTML='<b>House '+(n+1)+' · '+areas[n][0]+'</b><p>Opposite house '+((n+6)%12+1)+' · '+areas[(n+6)%12][0]+'</p><p>'+growthNode[n]+'</p>'+(n>4?'<small>Almanac extension beyond the five reviewed examples.</small>':'');
   $('#plutoOutput').innerHTML='<p>'+plutoGrowth[ph]+'</p>'+(ph===7?'<small>Almanac extension for house 8.</small>':'');
   $('#innerOutput').innerHTML='<b>'+bodies[b]+'</b> · '+innerKeys[b];
   $('#retroOutput').innerHTML=rxInfo(+$('#retroBody').value,true);
  };
  $('#retroBody').innerHTML=bodies.map((b,i)=>i>=2?'<option value="'+i+'">'+b+'</option>':'').join('');
  all('#studyLab select').forEach(el=>el.onchange=show);show()
 }
