 const opportunities=[
 ['Show what you can do','Share one piece of work with someone who could use it. Ask which part they would keep.','They point to a specific use or ask to see more.'],
 ['Make space for a conversation','Invite someone for a walk. Ask what has been taking up their attention lately.','They say what would actually help, even if it’s just listening.'],
 ['Find a problem worth solving','Ask a customer, neighbor or teammate to walk you through the last time a task took too long.','They can show you a workaround they already use.'],
 ['Start a collaboration','Invite someone whose taste you admire to make one small thing together. Agree on what each person brings.','You both want to set a time for a first attempt.'],
 ['Lead a small trial','Choose one stalled project and offer to run a 20-minute test with a willing partner.','You learn what to keep, change or stop.'],
 ['Learn from someone new','Ask someone a few steps ahead of you for a short conversation. Bring one question about how they started.','You leave with one idea you can test this week.'],
 ['Turn a repeat task into a routine','Write down how you do one recurring task. Ask someone else to follow the steps.','They can finish without needing you to explain a missing step.'],
 ['Try a different method','Pick a task that regularly causes frustration. Try changing one step and compare the results.','The second attempt saves effort without losing quality.'],
 ['Give an idea a shape','Draw your idea or sketch a sample. Show it to a friend without explaining it first.','They describe the idea in words close to what you intended.'],
 ['Renegotiate a responsibility','Choose a decision that often gets stuck. Ask everyone involved who should make the call and who needs a say.','Each person can explain the agreement in their own words.']
 ];
 // These ideas use the planner's actual daily instants, including DST changes.
 // Dashboard filters and natal voting stay independent.
 function showIdeas(a,rows){
  const n=rows.length;
  const series=rows.map(row=>{
   row.ideaSigns ??= bodies.map((_,i)=>row.ps[i]?.s ?? Math.floor(lon(i,row.t)/30));
   return snapshot(row.t,row.ideaSigns,a);
  });
  all('[data-plan-length]').forEach(b=>{
   b.setAttribute('aria-pressed',+b.dataset.planLength===n);
   b.disabled=Date.parse(rows[0].date+'T12:00Z')+(+b.dataset.planLength-1)*oneDay>Date.UTC(2200,11,31,12);
  });
  $('#ideasPeriod').textContent=signs[a]+' Sun sign only · '+plSpan(0,n-1)+' · '+n+(n===1?' day':' days')+'. The cards use the start date. The buttons change the whole plan.';
  const ranked=bodies.map((_,i)=>i).sort((i,j)=>[0,3,1,2][series[0].types[i]]-[0,3,1,2][series[0].types[j]]||Number(j===ruling[a])-Number(i===ruling[a]));
  const make=i=>{
   const k=series[0].types[i],h=(sky[i].s-a+12)%12,[title,act,check]=opportunities[i];
   return '<article class="card idea"><div class="hrow"><span class="pairPics">'+pic(i)+topics[i]+'</span>'+pill(k)+'</div><small>'+bodies[i]+' in '+signs[sky[i].s]+' · '+areas[h][0]+'</small><h2>'+title+'</h2><p>'+act+'</p><p><b>For '+signs[a]+'</b> · '+(k===1?guidance[i][k][0]:areas[h][1])+'</p><p><b>Look for</b> · '+check+'</p><details class="study"><summary>Where this idea comes from</summary>'+blend(i,sky[i].s,h,false)+(i===1?moonLens(sky[i].s):'')+'<p>'+signText[sky[i].s]+'</p><p>'+shadowStories[a][5]+'</p></details><button class="openforecast" data-idea="'+i+'">Explore '+topics[i].toLowerCase()+' →</button></article>'
  };
  const open=$('#moreIdeas')?.open;
  $('#nowIdeas').innerHTML='<div class="ideaGrid">'+ranked.slice(0,3).map(make).join('')+'</div><details id="moreIdeas" '+(open?'open':'')+'><summary>Explore the other 7 ideas</summary><div class="ideaGrid">'+ranked.slice(3).map(make).join('')+'</div></details>';
  const upcoming=[];
  bodies.forEach((b,i)=>{
   const j=series.findIndex((v,x)=>x>0&&[0,2].includes(v.types[i])&&v.types[i]!==series[x-1].types[i]);
   if(j<0)return;
   let end=j,k=series[j].types[i];
   while(end+1<n&&series[end+1].types[i]===k)end++;
   upcoming.push({j,html:'<button class="window" data-window="'+j+'" data-idea="'+i+'">'+pic(i)+'<span><b>'+shortdate(series[j].t)+(end===j?'':' – '+shortdate(series[end].t))+'</b><small>'+b+' · '+topics[i]+'</small></span><span>'+opportunities[i][0]+'</span>'+pill(k)+'</button>'})
  });
  $('#windows').innerHTML=upcoming.sort((x,y)=>x.j-y.j).map(v=>v.html).join('')||(n===1?'<p>Choose two or more days to compare changes.</p>':'<p>No new windows in these samples. Try another date or a longer range.</p>')
 }
 $('#ideas').onclick=e=>{
  const length=e.target.closest('[data-plan-length]');
  if(length){plRange.value=length.dataset.planLength;plRange.onchange();return}
  const b=e.target.closest('[data-idea]');if(!b)return;
  body.value=b.dataset.idea;eventName='';
  if(b.dataset.window){live=false;mode=0;update(plRows[+b.dataset.window].t);window.scrollTo(0,0)}else go(0)
 };
 const perspectives=[
 ['The shadow includes qualities we struggle to see in ourselves, even strengths.','What part of yourself would you rather keep out of this story? What could it contribute?'],
 ['Projection can happen when we attribute something in ourselves to someone else.','What did the other person actually say or do? What did you add, and how could you check?'],
 ['Jung used synchronicity for a coincidence experienced as meaningful without an apparent causal link.','Did anything happen to echo a thought you were already having? What meaning did you give it? Consider a chance explanation, too.'],
 ['Individuation is the process of recognizing and bringing different parts of yourself together.','Which two sides of yourself want different things here? What choice could respect both?']
 ];
 const jTopic=$('#jTopic'),lens=$('#jLens');
 jTopic.innerHTML='<option value="auto">Auto</option>'+opt(bodies.map((b,i)=>topics[i]+' · '+b));
 function reflect(a){
  jTopic.options[0].textContent='Auto · '+bodies[ruling[a]];
  const i=jTopic.value==='auto'?ruling[a]:+jTopic.value,h=(sky[i].s-a+12)%12,[intro,prompt]=perspectives[lens.selectedIndex];
  $('#reflection').innerHTML=transitContext(i,a,sky[i])+'<p>'+intro+'</p><p><b>Imagine this</b> · '+situations[h][0]+'</p><p><strong>'+prompt+'</strong></p><p class="caption">A second question for '+signs[a]+' · '+areas[h][2]+'</p>'
 }
 jTopic.onchange=lens.onchange=()=>reflect(+sign.value);
 $('#clearNotes').onclick=()=>{$('#notes').value='';$('#notes').focus()};
