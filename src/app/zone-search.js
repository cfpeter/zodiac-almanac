// All search terms come from the bundled zone.tab points and the device's Intl data.
const zoneText=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[^a-z0-9]+/g,' ').trim();
const regionNames=new Intl.DisplayNames(['en'],{type:'region'});
const regionAliases={US:'USA United States of America',GB:'UK Britain England Scotland Wales Northern Ireland',
 AE:'UAE',KR:'Republic of Korea',TR:'Turkey Türkiye',CZ:'Czech Republic',RU:'Russian Federation'};
const cityAliases={'Asia/Kolkata':'Calcutta Mumbai Delhi','Asia/Kathmandu':'Katmandu','Europe/Kyiv':'Kiev',
 'America/Los_Angeles':'California San Francisco Pacific','America/New_York':'NYC Eastern',
 'America/Chicago':'Central','America/Denver':'Mountain','Europe/London':'Manchester Edinburgh'};
function zoneIndex(){
 const entries=new Map(),aliases=new Map();
 const canonical=id=>new Intl.DateTimeFormat('en',{timeZone:id}).resolvedOptions().timeZone;
 for(const [id,[,,code]] of Object.entries(placeData)){
  let resolved;
  try{resolved=canonical(id)}catch{continue}
  const country=regionNames.of(code);
  const city=id.split('/').at(-1).replaceAll('_',' ');
  const row={id,country:zoneText(country),label:city+' · '+country,code,
   terms:zoneText([country,id,resolved,regionAliases[code],cityAliases[id]].join(' '))};
  entries.set(id,row);aliases.set(resolved,row)
 }
 // Include device-specific zone names, with historical spellings searchable as aliases.
 const rows=[...entries.values()];

 for(const id of new Set([localZone,...Intl.supportedValuesOf('timeZone')])){
  if(id==='UTC'||entries.has(id))continue;
  const match=aliases.get(canonical(id));
  if(match)match.terms+=' '+zoneText(id);
  else rows.push({id,label:id.replaceAll('_',' '),terms:zoneText(id)})
 }
 rows.sort((a,b)=>a.label.localeCompare(b.label));
 return [{id:'UTC',label:'UTC',terms:'utc coordinated universal time'},...rows]
}
function filterZones(rows,query){
 const term=zoneText(query);
 if(!term)return query.trim()?[]:rows;
 const code=({uk:'GB',usa:'US',uae:'AE'})[term]||term.toUpperCase();
 const exact=rows.filter(row=>row.code===code||row.country===term);
 if(exact.length)return exact;
 const words=term.split(' ');
 return rows.filter(row=>words.every(w=>row.terms.includes(w)))
}
let zoneRows;
function attachZoneSearch(field,advanced=false){
 zoneRows??=zoneIndex();
 if(advanced){
  const available=new Set(Array.from(field.options,o=>o.value));
  for(const row of zoneRows)if(!available.has(row.id))field.add(new Option(row.id,row.id))
 }
 const rows=advanced?[{id:'fixed',label:'Known UTC offset',terms:'known utc offset fixed'},...zoneRows]:zoneRows;
 const box=document.createElement('div');
 box.className='zoneSearch';
 const id=field.id+'Search',listId=id+'List';
 box.innerHTML=`<input type="text" role="combobox" id="${id}" placeholder="Search country or city" autocomplete="off" autocorrect="off" spellcheck="false" aria-autocomplete="list" aria-expanded="false" aria-controls="${listId}" required>
 <div hidden role="listbox" id="${listId}" aria-label="Time zones"></div>`;
 const input=box.firstElementChild,list=box.lastElementChild;
 field.before(box);

 if(field.hasAttribute('aria-describedby'))input.setAttribute('aria-describedby',field.getAttribute('aria-describedby'));
 let results=[],active=-1,previous=field.value;
 function close(){
  list.hidden=true;
  input.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant');
  active=-1
 }
 function sync(){
  close();
  const row=rows.find(r=>r.id===field.value);
  input.value=row?.label||field.value;
  previous=field.value;
  input.setCustomValidity('')
 }
 function setValue(value){
  field.value=value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}))
 }
 function choose(row){
  setValue(row.id);
  sync()
 }
 function highlight(i){
  active=i;
  for(const option of list.children)option.setAttribute('aria-selected',String(+option.dataset.index===i));
  const current=list.children[i];
  if(!current)return;
  input.setAttribute('aria-activedescendant',current.id);
  current.scrollIntoView({block:'nearest'})
 }
 function show(query){
  results=filterZones(rows,query);
  list.replaceChildren();
  results.forEach((row,i)=>{
   const option=document.createElement('div');
   option.setAttribute('role','option');
   option.id=listId+i;
   option.dataset.index=i;
   option.textContent=row.label;
   if(row.id.includes('/')){
    const detail=document.createElement('span');
    detail.textContent=row.id;
    option.append(detail)
   }
   list.append(option)
  });
  if(!results.length)list.textContent='No matches. Try a country or reference city.';
  list.hidden=false;
  list.scrollTop=0;
  active=-1;
  input.removeAttribute('aria-activedescendant');
  input.setAttribute('aria-expanded','true')
 }
 input.addEventListener('focus',()=>{input.select();show(field.value?'':input.value)});
 input.addEventListener('click',()=>{if(list.hidden)show(field.value?'':input.value);if(field.value)input.select()});
 input.addEventListener('input',e=>{
  e.stopPropagation();
  if(field.value)setValue('');
  input.setCustomValidity('Choose a time zone from the results.');
  show(input.value)
 });
 input.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.preventDefault();
   if(!field.value&&previous)setValue(previous);
   sync()
  }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(list.hidden)show(field.value?'':input.value);
   if(results.length)highlight(Math.max(0,Math.min(results.length-1,active+(e.key==='ArrowDown'?1:-1))))
  }else if(e.key==='Enter'&&!list.hidden){
   e.preventDefault();
   if(results.length)choose(results[Math.max(0,active)])
  }
 });
 list.addEventListener('mousedown',e=>e.preventDefault());
 list.addEventListener('click',e=>{
  const option=e.target.closest('[role=option]');
  if(option){e.preventDefault();choose(results[+option.dataset.index])}
 });
 input.addEventListener('blur',close);
 sync();
 return sync
}
