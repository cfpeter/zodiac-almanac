 const plGoals=[
  {title:'Business outreach',short:'Business',ids:[5,2,1],reason:['Jupiter represents a chance to grow.','Mercury represents the offer you explain.','The Moon raises the question of how well you listen.'],
   aim:'Start a customer conversation',
   steps:[
    ['Reach out to a potential customer','Ask someone with the problem you solve for a 15-minute conversation. Start with what they do today, then offer to show one improvement.'],
    ['Prepare a small test','Write down the problem, the person who has it and one result you could demonstrate. Ask a colleague which part is unclear.'],
    ['Check the offer before making a commitment','If the cost, scope or customer need is unclear, use the conversation to ask questions. Leave the commitment for when those details are clear.']],
   reality:'Has a real customer described the problem? Check demand, cost and capacity before spending money or promising delivery.',
   line:'How are you handling this today, and which part takes the most time?'},
  {title:'Pitch an idea',short:'Pitch',ids:[2,0,1],reason:['Mercury represents clarity and explanation.','The Sun represents the main point you want people to remember.','The Moon is a reminder to notice the room’s response.'],
   aim:'Share an idea with a clear ask',
   steps:[
    ['Give the short version of your pitch','Show the problem, one working example and the next step you want. Leave time for the other person to respond.'],
    ['Rehearse with one person','Give a one-minute version. Ask the listener to repeat the main point in their own words, then simplify the part they missed.'],
    ['Check your main claim','If the meeting is already scheduled, keep it. Invite objections and replace any unsupported claim with a question or a demo.']],
   reality:'Can you show evidence for your main claim, and is the right decision-maker available?',
   line:'Could I show you a one-minute example and ask what would make it useful?'},
  {title:'Meet new people',short:'Meet people',ids:[3,5,1],reason:['Venus represents friendliness and common interests.','Jupiter represents exploring beyond familiar circles.','The Moon represents comfort and personal boundaries.'],
   aim:'Make a low-pressure introduction',
   steps:[
    ['Start one new conversation','Choose a gathering around a genuine interest. Introduce yourself to one person and ask what brought them there.'],
    ['Find a setting you would enjoy anyway','Pick a small event or ask a friend for an introduction. Think of one question you would enjoy answering yourself.'],
    ['Keep the invitation light','If you feel rushed, choose a short conversation or reconnect with someone familiar. Respect the other person’s response and your own energy.']],
   reality:'Is there a real chance to meet someone in a setting you like? The chart cannot tell you who will appear.',
   line:'What got you interested in this group?'},
  {title:'Negotiate terms',short:'Negotiate',ids:[2,6,1],reason:['Mercury represents the language both sides use.','Saturn represents limits and responsibilities.','The Moon suggests noticing what makes a conversation feel safe.'],
   aim:'Get clear on a proposed agreement',
   steps:[
    ['Put one concrete proposal on the table','Explain what you can offer, what you need in return and which part is flexible. Ask the other person to describe their priority.'],
    ['Prepare two options','Write down what you need, where you can be flexible and which questions remain open. Practice explaining both options.'],
    ['Review the details together','Read back the scope, price and deadlines. If either side has a different understanding, document the open question before agreeing.']],
   reality:'Check the actual terms and your obligations. Never sign or reject an agreement on the basis of a chart.',
   line:'Can we compare what each of us thinks is included before we move on?'},
  {title:'Launch a project',short:'Launch',ids:[4,0,1],reason:['Mars represents taking action.','The Sun represents visibility and purpose.','The Moon suggests checking how a change will feel to users.'],
   aim:'Put a project in front of users',
   steps:[
    ['Invite a small group to try it','If the project is ready, give a few people access and ask them to finish one task. Watch where they hesitate.'],
    ['Run a rehearsal','Go through the launch from a first-time user’s perspective. Pick one person to answer questions and one way to tell whether it worked.'],
    ['Check what happens if something goes wrong','Try the most fragile step again. Confirm that someone is available to help and that you can reverse the change if needed.']],
   reality:'Use testing, readiness and customer needs to decide when to launch. Honor fixed deadlines.',
   line:'Could you try this without instructions and tell me where you get stuck?'},
  {title:'Rest and recharge',short:'Rest',ids:[1,3,6],reason:['The Moon represents emotional needs.','Venus represents pleasure and simple comforts.','Saturn represents the boundary around personal time.'],
   aim:'Protect some time to recover',
   steps:[
    ['Make room for a real break','Choose something that leaves you feeling restored. Put the phone away for a short walk, a quiet meal or a conversation.'],
    ['Make your next break easier','Choose a stopping time and write down where to restart. Leave a small stretch of time with nothing scheduled.'],
    ['Reconsider what can wait','If your schedule is crowded, simplify one commitment and take the break you need now.']],
   reality:'Your body’s needs come first. No chart label means you should skip rest.',
   line:'I need a break. Can we pick this up after I’ve had time to reset?'}
 ];
 const plNames=['Try it','Prepare','Review first'],plIcons=['✓','●','Ⅱ'];
 const plDayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const plWeight=t=>t===60||t===120?1:t===90||t===180?-1:0;
 function plLabel(pos,neg){return pos>=2&&pos>neg?0:neg>pos?2:1}
 function plNearest(i,ps,targets,others){
  let best=null;
  for(const j of others){
   const m=measurePair(ps[i],targets[j]);
   if(m.orb<=3+1e-10&&(!best||m.orb<best.orb))best={...m,i,j,vote:plWeight(m.target)}
  }
  return best
 }
 function plRead(ps,s,g,nat){
  const ids=plGoals[g].ids;
  const votes=ids.map(i=>{
   const natal=nat?plNearest(i,ps,nat,nat.map((_,k)=>k)):null;
   const gap=dist(ps[i].s,s),kind=activeTone(ps[i].s,s);
   return {i,natal,gap,kind,vote:natal?natal.vote:[1,-1,1,0][kind]}
  });
  let pair=null;
  ids.forEach((i,n)=>{
   const m=plNearest(i,ps,ps,ids.slice(n+1));
   if(m&&(!pair||m.orb<pair.orb))pair=m
  });
  const checks=pair?[...votes,pair]:votes;
  const pos=checks.filter(z=>z.vote===1).length,neg=checks.filter(z=>z.vote===-1).length;
  return {votes,pair,pos,neg,label:plLabel(pos,neg)}
 }
 function plRuns(list,g){
  const best=[0,1,2].map(()=>({count:0,from:-1,size:0}));
  let last=-1,len=0;
  list.forEach((d,i)=>{
   const k=d.readings[g].label;len=k===last?len+1:1;last=k;
   const b=best[k];b.count++;
   if(len>b.size){b.from=i-len+1;b.size=len}
  });
  return best
 }
 const plBodies=[0,1,2,3,4,5,6];
 function plPosition(i,t){
  const x=lon(i,t),m=Math.min(1799,Math.round((x%30)*60));
  if(!Number.isFinite(x))throw Error('position');
  return {x,s:Math.floor(x/30),deg:Math.floor(m/60)+'°'+pad(m%60)+'′'}
 }
 function plDates(start,n){
  const stamp=parts(start),base=Date.parse(stamp.date+'T12:00:00Z');
  const out=[];
  for(let k=0;k<n;k++){
   const dayKey=new Date(base+k*oneDay).toISOString().slice(0,10);
   if(dayKey<'1800-01-01'||dayKey>'2200-12-31')throw Error('range');
   let times=choices(dayKey,stamp.time),hint='';
   if(!times.length){times=choices(dayKey,pad(+stamp.time.slice(0,2)+1)+stamp.time.slice(2));hint='Clock moved forward one hour.'}
   if(!times.length)throw Error('time');
   if(times.length>1)hint=k?'Earlier occurrence of the repeated hour.':'Using the chosen occurrence of the repeated hour.';
   const t=k?times[0]+Number(stamp.sec)*1000:start;
   out.push({date:dayKey,t,hint,ps:plBodies.map(i=>plPosition(i,t))})
  }
  return out
 }
