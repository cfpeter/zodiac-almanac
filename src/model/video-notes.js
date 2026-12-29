// Viewer summaries in ../SKY-MAN-VIDEO-SUMMARIES.md (workspace root).
// Display only. Indices follow catalog.js and the existing zero-based house controls.
const videoMoon=[
 'Activity and initiative may feel refreshing. Independence can become excessive.',
 'Comfort and security can be nourishing. Change may meet resistance.',
 'Learning and conversation can be nourishing. Thinking things through can turn into overthinking.',
 null,
 'Playful creativity and appreciation may feel good. Enjoying admiration can become relying on it.',
 'Order and feeling useful may be satisfying. Order itself can become a fixation.',
 'Companionship and beauty can be nourishing. Personal needs may get overlooked.',
 null,
 'Freedom and exploration can feel rewarding. They can also become ways to avoid commitments.',
 'Ambition and achievement may be satisfying. Inner life can get neglected.',
 'Independent ideas and a shared vision can be energizing. Concern for humanity in the abstract can overshadow people nearby.',
 null
];
const videoElements={
 '01':[15,'Fire brings motivation and energy. Earth can direct that energy toward a goal.'],
 '03':[12,'Fire can warm or excite Water and help it get moving. Too much heat can evaporate Water. Water can cool excessive Fire.'],
 '12':[10,'Air offers possibilities. Earth can help turn ideas into something practical.'],
 '23':[18,'Air can help Water put feelings into words. Water can help Air experience those feelings.']
};
const videoRising=[
 'challenges and competition','simple pleasures','surprises and ideas',
 'traditions, places and people that feel familiar and connected','creative expression',
 'improving skills and helping','art, beauty and harmony','psychological depth',
 'exploration','achievement through discipline and patience','contributing together','a dreamlike sense of connection'
];
const videoRetrograde={
 2:'Independent thought and communication',3:'A personal sense of beauty and creative confidence',
 4:'Inner drive and assertion',5:'A personal philosophy and sharing it',
 6:'Discipline and self-criticism',9:'Perceiving truths and speaking up'
};
const videoNode=['Autonomy','One’s own values','One’s own voice','Inner life in contrast with status','Creative individuality in contrast with always putting the group first'];
const videoPluto=[
 'Shedding an outdated identity','Finding a deeper sense of worth beyond money',
 'Moving from negative toward more positive thought patterns','Moving from isolation toward emotional connection in family life',
 'Moving from inhibition toward creativity and play','Replacing stale routines with meaningful habits',
 'Trust in relationships','Emotional defenses','Opening up to possibilities beyond rigid beliefs',
 'Reconsidering old definitions of success','Moving from groupthink toward contributing to the group',
 'Opening up to imagination and intuition beyond rational explanations'
];
const videoKeys=['Creative expression','Intuitive messages','Curiosity and sharing','Beauty',
 'Facing fears','A leap of faith','Disciplined exploration in solitude','Trusting one’s own interpretation',
 'Surrendering control','Honesty about pain and transformation'];
function videoNote(id,text){
 return text?'<p class="videoNote"><small>Sky Man Astrology · Symbolic reading · Notes #'+id+'</small><br>'+text+'</p>':''
}
function moonVideo(s){
 return videoNote([8,7,5][s%4],videoMoon[s])
}
function elementVideo(a,b){
 const entry=videoElements[[a%4,b%4].sort().join('')];
 return entry?videoNote(...entry):''
}
function retroVideo(i){
 return videoNote(16,videoRetrograde[i])
}
function plutoVideo(h){
 return videoNote(20,videoPluto[h])
}
function keyVideo(i){
 return videoNote(2,videoKeys[i])
}
function emptyTwelfth(base,occupied){
 if(occupied||!Number.isInteger(base)||!signs[base])return '';
 const s=(base+11)%12,i=ruling[s];
 return videoNote(2,'For an empty twelfth house, consider the ruler of its sign.')+
  '<p>House 12 is in '+signs[s]+'. Its traditional ruler is '+bodies[i]+'. The suggested theme is '+videoKeys[i].toLowerCase()+'. This uses rulership only.</p>'
}
