 const awDaily=[
  ['Purpose and identity','Set aside a little time for something you enjoy without needing to show a result.','Choose one task that reflects the contribution you want to make.'],
  ['Comfort and emotions','Check whether quiet, company or a familiar routine would feel restful.','Before a busy meeting, ask what would help you feel prepared.'],
  ['Thought and conversation','Jot down a looping thought so you can leave it until tomorrow.','Summarize the next step in one sentence and check that everyone understood it.'],
  ['Affection, pleasure and values','Play a favorite song or spend a few unhurried minutes with someone you enjoy.','Tell a colleague exactly what you appreciated about their contribution.'],
  ['Drive and assertiveness','Try a short walk or a gentle stretch, then see if you want stillness.','Make one clear request and give the other person room to answer.'],
  ['Growth and learning','Try reading something for pleasure without setting a goal.','Test a promising idea on a small scale before taking on extra work.'],
  ['Structure and boundaries','Give a task a stopping time and protect the evening that follows.','Agree on what can realistically be done by the deadline.'],
  ['Independence and change','Change one detail of your break, perhaps where you sit or what you listen to.','Try a reversible change to a routine and ask the team what improved.'],
  ['Imagination and ideals','Let yourself draw, listen to music or daydream for a few minutes.','Sketch the idea freely, then verify one assumption before acting.'],
  ['Change and control','Notice one responsibility you might be able to put down for the evening.','Look at a repeated problem and ask which part of the process could change.']
 ];
 const awEveryday={
  0:['Combine two things that help you unwind, like a walk and a conversation.','Pair two related tasks, but check that each gets enough attention.'],
  60:['If a small break opens up, could you use it to do something enjoyable?','Would one friendly question help you find a collaborator?'],
  90:['If a chore competes with a need for quiet, could you give each a separate time?','When two priorities compete, ask which needs a decision first. Disagreement is only one possibility.'],
  120:['A familiar way of resting might be worth repeating. Does it still feel refreshing?','Use a skill you know well and leave time for one final check.'],
  180:['How might you make room for both time alone and time with others?','Try stating two different viewpoints fairly before choosing a next step.']
 };
 function awMotion(i,p,t){
  const v=diff(lon(i,t+30*minute),lon(i,t-30*minute))*24;
  const delta=Math.abs(v);
  const direction=delta<.001?'It appears nearly still right now.':v<0?'It appears to move backward through the zodiac. This is called retrograde.':'It appears to move forward through the zodiac. This is called direct motion.';
  return direction+' Its current pace is '+(delta<.001?'less than 0.001':'about '+Number(delta.toFixed(3)))+'° per day. The pace can change.'
 }
 function awGuide(i,p,t){
  const [,rest,work]=awDaily[i];
  $('#awMove').textContent=awMotion(i,p,t);
  if(!$('#awGuideList').children.length)$('#awGuideList').innerHTML=awDaily.map(([r],k)=>'<button type="button" data-guide="'+k+'" aria-pressed="'+(k===i)+'">'+pic(k)+'<span><b>'+bodies[k]+'</b><small>'+r+'</small></span></button>').join('');
  all('#awGuideList [data-guide]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.guide===i));
  $('#awExample').innerHTML='<div class="kicker">Symbolic examples · '+bodies[i]+'</div><p><b>Rest</b> · '+rest+'</p><p><b>Work</b> · '+work+'</p><small>Use what fits your circumstances. These are suggestions, not forecasts.</small>'
 }
 $('#awGuideList').onclick=e=>{
  const pick=e.target.closest('[data-guide]');if(!pick)return;
  cnBody.value=pick.dataset.guide;renderConnections();
  $('#awGuideList [aria-pressed="true"]').focus({preventScroll:true})
 };
