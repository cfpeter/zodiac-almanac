 const signs='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
 const els=['Fire','Earth','Air','Water'], modes=['Cardinal','Fixed','Mutable'], styles=['initiates','sustains','adapts'];
 const rulers=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars / Pluto','Jupiter','Saturn','Saturn / Uranus','Jupiter / Neptune'];
 const voices=['taking the first step','building something lasting','asking a fresh question','creating a sense of safety','expressing an idea openly','refining the details','finding common ground','getting to the deeper issue','exploring a wider possibility','setting a clear goal','questioning the usual rules','listening for what goes unsaid'];
 const axis=['initiative and compromise','stability and change','details and the bigger picture','private needs and public duties','self-expression and group needs','precision and imagination'];
 const bridges=['Try swapping roles on a familiar task.','Take turns explaining what feels natural and what takes effort.','Turn one shared idea into a small joint experiment.','Agree on the goal before debating how to get there.','Invite a different opinion before you both agree too quickly.','Ask what a good outcome means to each person.','Let each person name one need before looking for a compromise.'];
 const pairTheme=['A shared instinct','Different starting points','Complementary skills','Creative tension','Shared rhythm','Different priorities','Opposite perspectives'];
 const links=['Same sign','Adjacent','Sextile','Square','Trine','Quincunx','Opposition'];
 const tone=[2,3,0,1,0,3,1], color=['fl','pr','fc','qt'], symbol=['△','◇','◎','–'], tags=['Ease','Tension','Focus','Neutral'];
 const areas=[
 ['Identity & direction','Choose one thing you want to do on your own terms.','Whose approval am I waiting for?'],
 ['Money & values','Pick one expense and ask whether it still fits your priorities.','What do I value even when no one sees it?'],
 ['Communication','Write down the one thing you want someone to understand.','What am I assuming they already know?'],
 ['Home & belonging','Make space for one honest conversation at home.','What makes me feel safe enough to speak?'],
 ['Creativity & joy','Give half an hour to something you enjoy without needing to finish it.','What would I create without an audience?'],
 ['Workload & energy','Choose one recurring task to simplify or share.','Where am I mistaking being busy for being useful?'],
 ['Partnerships','Check whether you both expect the same thing from a shared plan.','What do I want the other person to say first?'],
 ['Trust & shared resources','Clarify one shared responsibility before taking on another.','What am I reluctant to ask for?'],
 ['Learning & exploration','Try one small experiment before committing to a new direction.','Which belief could I test this week?'],
 ['Career & recognition','Show a draft to someone whose feedback you trust.','What would success look like if nobody applauded?'],
 ['Friendship & community','Reach out to a friend you miss and suggest a specific time.','Which group brings out a part of me I like?'],
 ['Rest & inner life','Leave one evening unscheduled and notice how that feels.','What feeling shows up when I slow down?']
 ];

 const bodies=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
 const topics=['General','Feelings','Communication','Love','Action','Growth','Discipline','Change','Dreams','Power'];
 const ruling=[4,3,2,1,0,2,3,4,5,6,6,5];
 const meanings=[
  ['Ease','The two signs share an element or a complementary rhythm. Think of ease as room to make progress or enjoy a peaceful moment.','Use the opening for something you already care about. Leave a little time free.'],
  ['Tension','The two signs suggest competing priorities. This is a chance to notice a trade-off. You may feel perfectly calm.','Pause before replying. Name the two things you want, then decide which needs attention first.'],
  ['Focus','The selected object is in your own sign. This reading puts one theme in the foreground.','Pick one small outcome and define what “done” means before you start.'],
  ['Neutral','This pairing has no strong emphasis in this guide. Ordinary routines and your own observations can guide you.','Check what actually needs attention. If things are working, keep your plans.']
 ];
 const toneGuide=[
  'If something feels easy, make use of it without filling every spare minute.',
  'If two priorities compete, give yourself time to choose. A disagreement is only one possibility.',
  'Choose one priority that feels like yours. Give it a clear finish line.',
  'There’s no strong push either way here. Let what’s happening in real life set the pace.'
 ];
 const situations=[
  ['Everyone has an opinion about your next move.','Write your own preference down before asking anyone else.'],
  ['You’re tempted to buy something because someone else has it.','Wait until tomorrow and name what you’d actually use it for.'],
  ['A short text leaves you guessing about someone’s tone.','Ask, “Did you mean we should change the plan?”'],
  ['A family request lands in the middle of a busy day.','Offer a specific time you can help and ask if that works.'],
  ['You keep putting off something you used to enjoy.','Spend 15 minutes on it without sharing or judging the result.'],
  ['A new task arrives while you’re already busy.','Check your list before saying yes. Ask, “Which task should I move to tomorrow?”'],
  ['You and someone close to you have different ideas about a plan.','Each name one thing that matters to you. Look for a plan that protects both.'],
  ['You’re both assuming the other person will handle a shared task.','Agree on who will do what, then set a time to check back.'],
  ['A new idea sounds exciting but would take a lot of time.','Try one lesson or a small experiment before rearranging your week.'],
  ['Someone asks you to deliver sooner than planned.','Offer a smaller first draft and agree on what can wait.'],
  ['A group is making plans and nobody has heard from a quieter friend.','Ask them privately what would make it easier to join in.'],
  ['You finally get a break and immediately reach for your phone.','Spend five quiet minutes away from the screen and see what you notice.']
 ];
 const guidance=[
  [
   ['Share a small win with someone who helped you.','Saying yes to every opportunity just because you feel confident.'],
   ['Choose one thing you want to do well. Tell the person waiting on you what you can realistically deliver.','Trying to prove yourself by promising more than you can finish.'],
   ['Finish the sentence “Today I want to be someone who…” and choose one action that fits.','Letting someone else’s reaction decide whether the effort was worthwhile.'],
   ['Keep one promise you’ve already made to yourself.','Looking for a sign when you already know your next step.']
  ],[
   ['Make a little more time for the person or place that helps you relax.','Taking on someone else’s worries just because you have room to listen.'],
   ['Name the feeling before reacting. Try saying, “I need a few minutes to think about that.”','Assuming a strong feeling tells you what the other person meant.'],
   ['Ask yourself whether you need company, quiet or a little practical help. Ask for one of those directly.','Expecting someone to guess what would make you feel supported.'],
   ['Check in with yourself once now and once later. Notice what changed in between.','Treating a passing mood as a verdict on your whole day.']
  ],[
   ['Use a calm moment to ask the question you’ve been putting off.','Assuming that an easy conversation means everyone agreed.'],
   ['Read a difficult message twice. Ask one clarifying question before defending your position.','Replying to the tone you imagined instead of the words you received.'],
   ['Write the one sentence you want the other person to remember. Lead with it.','Adding so many details that your request gets lost.'],
   ['Confirm one date, name or expectation that is still unclear.','Reading hidden meaning into a slow reply.']
  ],[
   ['Tell someone one specific thing you enjoyed about spending time together.','Agreeing to a plan you don’t actually want just to keep the peace.'],
   ['Say what you’d like without making it a test. Ask what the other person would enjoy too.','Keeping score or treating a difference in preferences as rejection.'],
   ['Choose one way you want to show care and one way you’d like to receive it.','Trying to earn affection by doing more than you can sustain.'],
   ['Make a simple invitation and give the other person room to answer.','Using a quiet day to draw conclusions about a relationship.']
  ],[
   ['Use the momentum to finish one task that’s already underway. Stop when it’s done.','Starting three more things before finishing the first one.'],
   ['Pause before acting on an urgent request. Ask what really needs to happen today and what can wait.','Turning a difference in pace into a contest over who is right.'],
   ['Pick a goal you control. Give the first step 20 minutes, then decide whether to continue.','Pushing others to move at your speed.'],
   ['Pick one small task that keeps getting in your way. Give it ten minutes, then reassess.','Making extra work for yourself just to feel productive.']
  ],[
   ['Ask someone you admire for one tip you can put into practice this week.','Committing to every interesting idea at once.'],
   ['Write down what you’d have to give up to make space for a new opportunity.','Counting on extra time or help that nobody has promised.'],
   ['Choose one skill and schedule a short practice session.','Confusing a big plan with a first step.'],
   ['Follow one curiosity for a few minutes and see if you want to return to it.','Assuming you’re falling behind because someone else is moving faster.']
  ],[
   ['Turn something that worked well into a repeatable routine.','Adding new rules to a routine that already works.'],
   ['Name the limit you’re running into and negotiate one smaller commitment.','Treating every request as an obligation.'],
   ['Set one boundary and practice saying it in a single sentence.','Making a rule so strict that you give up after one exception.'],
   ['Review one recurring responsibility and decide whether it still needs your time.','Keeping a habit out of guilt.']
  ],[
   ['Try a new approach on a task where a mistake is easy to undo.','Changing everything before you know which change helped.'],
   ['Before canceling a plan, identify the one part you want to change.','Making a permanent choice to escape a moment of frustration.'],
   ['Run a small experiment and write down what you want to learn.','Dismissing an old solution because it feels familiar.'],
   ['Notice one point of friction in your routine. Change it only if it keeps coming up.','Looking for disruption just because the day feels ordinary.']
  ],[
   ['Give a creative idea ten minutes on paper while it’s fresh.','Assuming a beautiful idea has already solved the practical details.'],
   ['Make two lists, one for what you observed and one for what you imagine it means.','Treating a fear or a wish as evidence.'],
   ['Put a recurring idea into words and choose one detail you can check.','Losing the original idea in too many possibilities.'],
   ['Write down a passing thought and return to it later if it still interests you.','Forcing every coincidence to have a deeper meaning.']
  ],[
   ['Let someone else make one small decision you usually handle.','Taking over a task after you’ve handed it off.'],
   ['Ask who owns the decision and where each person has a say.','Trying to win an argument when you really want to feel heard.'],
   ['Identify one pattern you want to change and one response you can practice.','Trying to change someone else’s behavior for them.'],
   ['Notice what you can influence today and leave the rest for another time.','Seeing a power struggle in an ordinary difference of opinion.']
  ]
 ];
 const themes=[
 ['Purpose','Notice where you want to be seen.'],
 ['Emotions','Pay attention to what helps you feel settled.'],
 ['Communication','Ask a question before filling in the blanks.'],
 ['Connection','Name something you appreciate and why it matters.'],
 ['Drive','Choose a first step you can finish today.'],
 ['Growth','Look for a chance to learn without taking on too much.'],
 ['Responsibility','Choose a boundary that makes your commitments manageable.'],
 ['Change','Try a different approach on a small scale.'],
 ['Imagination','Separate what you hope for from what you know.'],
 ['Power','Notice where letting go of control might help.']
 ];
 const rxFocus=['','','Read a message again before responding.','Reconsider what you want to give and receive.','Revisit a goal before pushing harder.','Review a promise before extending it.','Ask whether an old rule still serves you.','Revisit a change you set aside.','Check an assumption you would like to believe.','Question a familiar pattern of control.'];
 const signStyle=['bold beginnings','patience and consistency','curiosity and conversation','care and belonging','creative expression','small practical improvements','fairness and compromise','trust and vulnerability','learning and exploration','long-term priorities','independence and community','imagination and compassion'];
