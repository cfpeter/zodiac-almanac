// Zero-based planet indices from catalog.js.
// The original four use their previous planet scores unchanged.
const lifeAreas=[
 {name:'Business',ids:[5],why:'Jupiter represents growth and opportunities.'},
 {name:'Happiness',ids:[3],why:'Venus represents pleasure and personal enjoyment.'},
 {name:'Money',ids:[2],why:'Mercury represents how you think and talk about value.'},
 {name:'Health',ids:[6],why:'Saturn represents routines and limits. This is about everyday wellbeing, without assessing health conditions.'},
 {name:'Life',ids:[0],why:'The Sun represents identity and the direction you want to take.'},
 {name:'Relationships',ids:[2,6],why:'Mercury represents communication and Saturn represents commitments. Here the question is how two people share responsibility.'},
 {name:'Love',ids:[3,4],why:'Venus represents affection and Mars represents initiative. This looks at expressing interest, never another person’s feelings.'},
 {name:'Friendship',ids:[2,5],why:'Mercury represents conversation and Jupiter represents wider circles. Together they suggest ways to stay connected.'}
];
function lifeScores(readings){
 return lifeAreas.map(({ids})=>[0,1,2].map(k=>ids.reduce((sum,i)=>sum+readings[i][k],0)/ids.length))
}
function periodThemes(days,index){
 const counts=[0,0,0];
 const runs=[null,null,null];
 let last=-1,run;
 for(const day of days){
  const k=day.life[index];
  counts[k]++;
  if(k!==last)run={start:day.date,length:0};
  run.end=day.date;
  run.length++;
  if(!runs[k]||run.length>runs[k].length)runs[k]=run;
  last=k
 }
 const kind=strongest(counts);
 const tied=counts.flatMap((n,k)=>n===counts[kind]?[k]:[]);
 return {kind,tied,count:counts[kind],counts,runs}
}
// No invented time or zone. A repeated wall time requires an explicit choice.
function recordedInstant(date,time,z,fold=''){
 if(!date||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!z)throw Error('Enter a birth date, recorded time and time zone, or use the Sun-sign outlook.');
 const [h,m]=time.split(':').map(Number);
 const times=civilResolver(date,z)(60*h+m);
 if(!times.length)throw Error('This time was skipped by a clock change. Check the birth time and zone.');
 if(times.length>1&&!times.some(c=>String(c.t)===fold))return {choices:times};
 return times.length===1?times[0]:times.find(c=>String(c.t)===fold)
}
