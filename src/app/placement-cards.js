// Each row describes a different role, in zodiac order from Aries to Pisces.
// Calculated positions select the text. Rulership never selects a placement.
const placementRoles={
 0:{label:'Identity',role:'The Sun represents purpose and the qualities you want to develop.',readings:[
  ['You may discover what matters to you by taking on a challenge of your own.','Courage can turn into a need to prove yourself. Which challenge would you choose without an audience?'],
  ['You may take pride in building something that lasts, one small improvement at a time.','When does commitment to a project leave too little room to change direction?'],
  ['Exploring a question from several angles may help you find your own voice.','Curiosity can scatter your effort. Which question deserves a longer look?'],
  ['Creating a sense of belonging may give your work a personal purpose.','Where do your own ambitions fit alongside caring for others?'],
  ['You may feel most yourself when sharing something you created and encouraging others to shine.','Which parts of your work still feel worthwhile without applause?'],
  ['You may build confidence by practicing a craft and making something genuinely useful.','High standards can hide progress. What already works well?'],
  ['You may find purpose in bringing different viewpoints into a fair agreement.','When does keeping the peace make your own position hard to hear?'],
  ['You may feel drawn to work that uncovers a difficult truth or changes an old pattern.','How do you recognize when an investigation has gone far enough?'],
  ['Testing a belief through travel or study may help you decide what you stand for.','A compelling idea can crowd out exceptions. What might change your mind?'],
  ['You may find purpose in taking responsibility for a goal that needs patience.','What would still matter to you if no one measured the result?'],
  ['You may feel most engaged when questioning a familiar rule and imagining a fairer alternative.','When might an existing approach still serve someone well?'],
  ['Imagination and compassion may help you give shape to something hard to put into words.','Whose hopes are guiding the direction you are taking?']
 ]},
 1:{label:'Emotions',role:'The Moon represents emotional needs and what helps you feel secure.',readings:[
  ['A little freedom to act on your own may help you settle after a strong feeling.','A quick response can outrun the feeling behind it. What do you need before you answer?'],
  ['Familiar surroundings and a predictable rhythm may help you feel grounded.','Which familiar comfort still helps, and which has become a habit?'],
  ['Talking through a feeling may help you understand it and feel less alone.','An explanation can come before the emotion has settled. What do you notice in a quiet moment?'],
  ['A familiar place or a caring exchange may make it easier to let your guard down.','Can you ask for the same care you readily offer?'],
  ['Play and sincere appreciation may restore your spirits after a difficult day.','What helps you feel seen when praise is scarce?'],
  ['Putting a small part of your day in order may make a worry feel more manageable.','What feeling might need attention even after the task is done?'],
  ['A calm conversation with someone who listens may help you regain your balance.','What would you say if you knew a disagreement could be safe?'],
  ['Privacy and a trusted listener may make it easier to share a complicated feeling.','When does protecting a vulnerable feeling turn into keeping it bottled up?'],
  ['A change of scene may give you enough breathing room to understand a feeling.','Is there a concern that still needs a conversation when you return?'],
  ['A clear plan may help you feel steadier when the day feels uncertain.','What kind of comfort would help even if the problem cannot be solved today?'],
  ['Stepping back to see a pattern may give you room to process a difficult emotion.','How could you let someone know when you need space and when you want company?'],
  ['Music, daydreaming or time alone may help you sort through a strong emotional atmosphere.','Which feelings belong to you, and which might you be picking up from others?']
 ]},
 3:{label:'Affection',role:'Venus represents affection, attraction and what you find beautiful or worthwhile.',readings:[
  ['A direct invitation or a spontaneous gesture may be a natural way to show interest.','Enthusiasm can set a fast pace. How might you leave room for the other person’s answer?'],
  ['You may show affection through small dependable pleasures, like making a favorite meal.','When might a familiar gesture need a fresh expression of care?'],
  ['A playful exchange or an unexpected question may make you feel closer to someone.','How do you make space for sincerity when humor comes easily?'],
  ['Remembering a personal detail may be your way of saying someone matters.','How could you check whether the care you offer is the care they want?'],
  ['You may enjoy showing affection through generous praise or a memorable celebration.','What quieter expressions of affection might be easy to miss?'],
  ['You may show care by noticing a small need and offering practical help.','When would appreciation feel better than a suggestion for improvement?'],
  ['You may enjoy creating moments that feel thoughtful and mutual, from music to shared plans.','What would you choose if you felt no pressure to please?'],
  ['You may value private gestures that build trust and make emotional honesty possible.','What would help you ask for reassurance without testing someone’s loyalty?'],
  ['Sharing a new experience may be one way you express affection and curiosity.','How can a wish for freedom coexist with the promises you make?'],
  ['You may express affection by showing up consistently and making time for a shared future.','What would make your warmth visible in the present, too?'],
  ['You may feel drawn to a bond that leaves room for unusual interests and independent friendships.','How might you express closeness as clearly as you express independence?'],
  ['A song, a kind gesture or an imagined possibility may say more to you than a formal declaration.','What has been freely expressed, and what are you hoping is true?']
 ]}
};
function placementReading(i,p){
 const role=placementRoles[i];
 if(!role||!p||!Number.isFinite(p.x)||!Number.isInteger(p.s)||!role.readings[p.s]||!p.deg)return null;
 const [strength,reflection]=role.readings[p.s];
 const ruled=signs.filter((_,s)=>ruling[s]===i).join(' and ');
 const name=i<2?'The '+bodies[i]:bodies[i];
 const ruler=bodies[ruling[p.s]];
 const tradition=`${name} traditionally rules ${ruled}.${ruling[p.s]===i?' Here the placement and rulership coincide.':` ${signs[p.s]} is traditionally ruled by ${ruler}.`} Rulership is a symbolic association, separate from where a body was at birth.`;
 return {label:role.label,strength,reflection,tradition,role:role.role,
  position:`At your recorded birth time, ${i<2?'the '+bodies[i]:name} was at ${p.deg} in ${signs[p.s]} in the tropical zodiac.`}
}
function placementCards(ps){
 return `<div class="grid three birthHighlights">${[0,1,3].map(i=>{
  const p=ps?.[i],reading=placementReading(i,p);
  if(!reading)return `<article><h3>${bodies[i]}</h3><p>A recorded birth date, time and time zone are needed for this placement.</p></article>`;
  return `<article><small>${reading.label}</small><h3>${bodies[i]} in ${signs[p.s]}</h3>
   <p>${reading.strength}</p>
   <details><summary>What this placement means</summary>
   <p>${reading.role} ${reading.reflection}</p>
   ${i===0?videoNote(11,'The Moon and rising sign can describe instinctive responses. Sun themes may develop over time. The rest of the chart matters.'):i===1?moonVideo(p.s):p.rx&&!p.station?retroVideo(i):''}
   <p><b>Calculated position</b> · ${reading.position}</p>
   <p><b>Traditional rulership</b> · ${reading.tradition}</p>
   ${i===3?'<p>This describes a possible way of expressing affection. It doesn’t identify a partner.</p>':''}</details></article>`
 }).join('')}</div>`
}
