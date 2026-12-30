'use strict';
const $=s=>document.querySelector(s);
const el=(tag,cls='',txt='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=txt;return node};
const link=(text,href,cls='')=>{const a=el('a',cls,text);a.href=href;a.rel='noreferrer';return a};
const dialog=$('#detail'),content=$('#content'),diagram=$('#diagram');
let people={},data,lookup=new Map(),side='all',ready=false;
const labels={maternal:'Mother’s side',paternal:'Father’s side',all:'Both sides'};
// Questions invite an account. They are separate from statements about the family.
const prompts={
 all:[
  {id:'wedding',text:'Think of a family wedding. Who got married, when and where was it, and who stood beside them?'},
  {id:'moving',text:'Who moved to a new town? What do you remember about the trip or the first few days there?'},
  {id:'service',text:'Who served in the military? What work did they do, where were they stationed and about what year was it?'},
  {id:'holidays',text:'Picture a holiday meal. Who sat next to you, and what did everyone call them?'}
 ],
 maternal:[
  {id:'grandparents',text:'What names did people use for the grandparents on your mother’s side? Where did they grow up?'},
  {id:'aunts',text:'Who were the aunts and uncles on this side? How was each one related to your mother?'},
  {id:'letters',text:'Which surnames turn up in old letters or photographs on this side of the family?'},
  {id:'before-a-move',text:'Who remembers the family before a move or a wedding? What would they tell us?'}
 ],
 paternal:[
  {id:'childhood',text:'Where did your father grow up, and who lived with him when he was little?'},
  {id:'parents',text:'What do you remember about your father’s parents? What names did they use before they married?'},
  {id:'namesakes',text:'Did two relatives have the same name? How did the family tell them apart?'},
  {id:'cousins',text:'Who were your father’s siblings or cousins? Where did they spend time together?'}
 ]
};
let turn=0;
function question(){
 const {text,id}=prompts[side][turn];
 $('#sendQuestion').textContent=navigator.share?'Share this question':'Copy question link';
 $('#questionStatus').textContent='';
 $('#questionLink').hidden=true;
 $('#questionLink').value=new URL('./#ask-'+id,location.href).href;
 if(ready&&location.hash.startsWith('#ask-'))history.replaceState(null,'','#ask-'+id);
 $('#question').textContent=text;
 const topic=labels[side]+' · '+text;
 $('#answer').href=contribute(topic,'','questions').href;
 $('#answerRecord').href=contribute(topic,'','questions','record').href;
}
// Only a fixed prompt identifier travels in an invitation. Leave search and form data behind.
$('#sendQuestion').onclick=async()=>{
 const url=$('#questionLink').value;
 if(navigator.share){
  try{await navigator.share({title:'A family question',text:$('#question').textContent,url});return}
  catch(err){if(err.name==='AbortError')return}
 }
 if(url!==$('#questionLink').value)return;
 try{
  await navigator.clipboard.writeText(url);
  if(url===$('#questionLink').value)$('#questionStatus').textContent='Link copied. Paste it into a message to a relative.';
 }catch{
  if(url!==$('#questionLink').value)return;
  $('#questionStatus').textContent='Select and copy this link to send the question.';
  $('#questionLink').hidden=false;$('#questionLink').select();
 }
};
$('#another').onclick=()=>{turn=(turn+1)%prompts[side].length;question()};
question();
const guides=[
 {id:'family-photo',upload:'Add a photo',caption:'Who is in the photograph, from left to right?',title:'Who’s in the photograph?',
  text:'Look at the photograph together. Ask who took it, what was happening and who is standing just outside the frame. Write down the names from left to right. If two people remember different names, tell us who remembers each one.',
  prompt:'Who do you recognize, and how do you know them?',source:'Library of Congress · Oral histories',
  url:'https://guides.loc.gov/family-history-for-kids/interviews'},
 {id:'wedding',upload:'Add a wedding record',caption:'Whose wedding was it? Include a photo or program if you have one.',title:'Tracing both families through a wedding',
  text:'A wedding program can name people missing from a marriage index. Look for the couple, witnesses and attendants. Ask how each person knew the couple. A shared surname alone can’t tell us who was related.',
  prompt:'Where was the wedding, and how did the two families meet?',source:'National Archives · Starting a family history',
  url:'https://www.archives.gov/riverside/how-to-begin-genealogical-research'},
 {id:'navy-books',upload:'Add a yearbook page',caption:'Which year, training center or company is on the page?',title:'Finding a sailor in a Navy yearbook',
  text:'Look for the training center, year and company number on the cover or first page. The Navy Department Library lists The Anchor for San Diego, The Keel for Great Lakes and Rudder for Orlando. A group photograph or a handwritten dedication can help someone recognize a face.',
  prompt:'Do you remember a training company, ship or shore station?',source:'Navy Department Library · Training yearbooks',
  url:'https://www.history.navy.mil/research/library/cruise-books/naval-training-and-education-yearbooks.html'},
 {id:'clipping',upload:'Add a clipping',caption:'Which newspaper printed this, and about when?',title:'Finding a service announcement in a hometown paper',
  text:'Which newspaper did the family read? The Navy sent news about sailors and Marines to newspapers where their families lived. Look around the time of a graduation or promotion. If you find a clipping, include the newspaper name, date and page if you know them. Cover street addresses and private numbers.',
  prompt:'Who saved the newspaper clipping, and what do you remember about that day?',source:'The Globe · January 30, 1986 · page 30 (PDF, 44 MB)',
  url:'https://media-cdn.dvidshub.net/pubs/pdf_58919.pdf#page=28'},
 {id:'first-home',upload:'Add a photo or letter',caption:'Where was this taken or sent from? Cover any street addresses.',title:'Remembering a hometown',
  text:'Start with the walk to school, a church, a neighborhood shop or a place everyone met. Ask who lived nearby and what changed when the family moved. A postmark or a school photograph may help date the story. Leave out private street addresses.',
  prompt:'What town do you remember, who was there and about what year was it?',source:'National Archives · Family records',
  url:'https://www.archives.gov/riverside/how-to-begin-genealogical-research'}
];
for(const g of guides){
 const node=el('details','guide');
 g.ref='guide-'+g.id;g.type='guide';node.id=g.ref;node.dataset.topic=g.title;
 const links=el('div','links');
 links.append(contribute(g.caption,g.upload,g.ref,'record'),contribute(g.prompt,'Share a memory',g.ref),correction(g.title,g.ref));
 node.append(el('summary','',g.title),el('p','',g.text),link(g.source,g.url,'reference'),links);
 $('#guides').append(node);lookup.set(g.ref,g);
}
function contribute(topic,label,ref,action='story'){
 const params=new URLSearchParams({action,about:topic,from:ref});
 return link(label,$('#share').href+'#'+params);
}
function correction(topic,ref,excerpt=''){
 const a=document.createElement('a')
 const args=new URLSearchParams({action:'fix',about:topic.slice(0,120),from:ref})
 if(excerpt)args.set('line',excerpt.trim().slice(0,210))
 a.href=$('#share').href+'#'+args
 a.rel='noreferrer'
 a.className='fixLink'
 a.textContent='Suggest a correction'
 a.setAttribute('aria-label','Suggest a correction for '+topic)
 return a
}

function contextFor(node){
 const area=node.closest('[data-topic],section,details,#notebooks,#questions,.hero,aside,footer,header')||document.body;
 const topic=area.dataset.topic||area.querySelector('summary,h3,h2,h1')?.textContent.trim()||'Family archive';
 return [topic,area.dataset.ref||area.id||'top'];
}
for(const sec of document.querySelectorAll('main>section,#notebooks')){
 const spot=sec.id==='tree'?sec.querySelector('.actions'):sec;
 const fix=correction(...contextFor(sec));
 if(sec.id==='records')$('#notebooks').before(fix);
 else spot.append(fix);
}
const dock=$('#helpDock'),pick=$('#pickFix'),cancel=$('#cancelFix'),invite=$('#contribute')
function dockPosition(){
 dock.hidden=!dock.classList.contains('picking')&&invite.getBoundingClientRect().bottom>0
}
function picking(value){
 dock.classList.toggle('picking',value)
 document.body.classList.toggle('choosing',value)
 dockPosition()
 if(value)cancel.focus({preventScroll:true})
 else if(!dock.hidden)pick.focus({preventScroll:true})
 else $('#pickHere').focus({preventScroll:true})
}
pick.onclick=$('#pickHere').onclick=()=>picking(true)
cancel.onclick=()=>picking(false)
window.addEventListener('scroll',dockPosition,{passive:true})
window.addEventListener('resize',dockPosition)
window.addEventListener('pageshow',()=>{if(dock.classList.contains('picking'))picking(false);dockPosition()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dock.classList.contains('picking'))picking(false)})
document.addEventListener('click',e=>{
 if(!dock.classList.contains('picking')||dock.contains(e.target))return
 e.preventDefault()
 e.stopImmediatePropagation()
 const target=e.target.closest('p,li,blockquote,figcaption,td,th,summary,h1,h2,h3,h4,img,button,a,span,time,small,label,input')||e.target
 const text=target.alt||target.placeholder||target.textContent
 const [topic,ref]=contextFor(target)
 const link=correction(topic,ref,(text||'').trim().replace(/\s+/g,' '))
 picking(false)
 document.body.append(link)
 link.click()
 link.remove()
},true)
dockPosition()


function promptFor(target,question,call,what,action='story'){
 const p=el('p','prompt',question);
 p.append(contribute(what,call,target.closest('section').id,action));
 target.append(p);
}
function card(p){
 const a=link('','#person-'+p.id,'person '+p.branch);
 a.dataset.topic=p.name;a.dataset.ref='person-'+p.id;
 if(p.photo){const img=el('img');img.src=p.photo;img.alt='';a.append(img)}
 else a.append(el('span','mark',p.name.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('')));
 a.append(el('span','name',p.name),el('span','rel',p.role));
 return a;
}
function draw(){
 diagram.replaceChildren();
 const list=Object.values(people).filter(p=>side==='all'||[side,'both'].includes(p.branch));
 $('#relative').href=contribute(labels[side],'','tree','relative').href;
 if(!list.length){
  const start=el('div','start');
  for(const s of side==='all'?['maternal','paternal']:[side]){
   const c=contribute(labels[s],'','tree','relative');c.className='person '+s;
   c.append(el('span','mark','＋'),el('span','name',labels[s]),el('span','rel','Add a relative'));start.append(c);
  }
  diagram.append(start,el('p','hint','Who should we start with? A nickname and a hometown can help. Profiles appear here after family review.'));
  return;
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');
 diagram.append(svg);
 const nodes=new Map();
 for(const gen of [...new Set(list.map(p=>p.generation))].sort((a,b)=>a-b)){
  const row=el('div','row');
  for(const p of list.filter(x=>x.generation===gen)){
   const a=card(p);row.append(a);nodes.set(p.id,a);
  }
  diagram.append(row);
 }
 function wires(){
  if(!svg.isConnected)return;
  svg.replaceChildren();const base=diagram.getBoundingClientRect();
  svg.setAttribute('width',String(base.width));svg.setAttribute('height',String(base.height));
  for(const p of list)for(const id of p.parents||[]){
   if(!nodes.has(id))continue;
   const a=nodes.get(id).getBoundingClientRect(),b=nodes.get(p.id).getBoundingClientRect();
   const x=a.left+a.width/2-base.left,y=a.bottom-base.top,u=b.left+b.width/2-base.left,v=b.top-base.top;
   const path=document.createElementNS(svg.namespaceURI,'path');
   path.setAttribute('d','M'+x+' '+y+' C'+x+' '+(y+v)/2+' '+u+' '+(y+v)/2+' '+u+' '+v);
   path.setAttribute('fill','none');path.setAttribute('stroke','#a08d69');path.setAttribute('stroke-width','2');svg.append(path);
  }
 }
 wires();observer.disconnect();observer=new ResizeObserver(wires);observer.observe(diagram);
 diagram.append(el('p','hint','Select a person for their story, relatives and sources.'));
}
let observer=new ResizeObserver(()=>{});
function chooseBranch(branch,index=0){
 side=branch;turn=index;question();
 for(const b of document.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(b.dataset.side===side));
 draw();
}
for(const button of document.querySelectorAll('[data-side]'))button.onclick=()=>chooseBranch(button.dataset.side);
function refs(item,target){
 const group=el('div','links');
 for(const id of item.sources||[]){const src=lookup.get('source-'+id);if(src)group.append(link(src.title,'#source-'+id))}
 for(const id of item.people||[]){const p=people[id];if(p)group.append(link(p.name,'#person-'+id))}
 if(item.url)group.append(link('Original record',item.url));
 if(group.childNodes.length)target.append(group);
}
function showEntry(entry,target,detail=false){
 const heading=entry.name||entry.title;
 target.dataset.topic=heading;target.dataset.ref=entry.ref;
 if(!detail)target.id=entry.ref;
 if(entry.image||entry.photo){
   const img=el('img');img.alt=entry.alt||heading;img.src=entry.image||entry.photo;img.loading='lazy';
   if(detail){target.append(img,link('Open full-size image',img.src,'link'))}
   else{const zoom=link('','#'+entry.ref);zoom.append(img);target.append(zoom)}
 }
 const title=el(detail?'h2':'h3','',heading);if(detail)title.id='dialogTitle';
 target.append(title);
 if(entry.role)target.append(el('p','',entry.role));
 target.append(el('p','evidence',entry.evidence),el('p','',entry.bio||entry.text));
 if(entry.citation)target.append(el('p','',entry.citation));
 refs(entry,target);
 const tools=el('div','links');tools.append(contribute(heading,'Share a memory',entry.ref),correction(heading,entry.ref));target.append(tools);
}
function section(rows,selector,kind){
 const target=$(selector);
 for(const row of rows){
  const node=el(kind==='source'?'figure':'article',kind==='event'?'story':'');
  const inner=el('div');
  if(row.date)node.append(el('time','',row.date));
  showEntry(row,inner);node.append(inner);target.append(node);
 }
}
function route(){
 if(!ready)return;
 const key=location.hash.slice(1),entry=lookup.get(key);
 if(key.startsWith('ask-')){
  for(const [branch,items] of Object.entries(prompts)){
   const index=items.findIndex(item=>'ask-'+item.id===key);
   if(index<0)continue;
   if(dialog.open)dialog.close();
   chooseBranch(branch,index);
   $('#askTitle').focus({preventScroll:true});
   $('#questions').scrollIntoView({behavior:'instant'});
   return;
  }
 }
 if(entry?.type==='guide')document.getElementById(key).open=true;
 if(!entry||!['person','source'].includes(entry.type)){
  if(dialog.open)dialog.close();
  if(entry||key==='notebooks')document.getElementById(key)?.scrollIntoView();
  return;
 }
 content.replaceChildren();showEntry(entry,content,true);
 if(entry.kin?.length){
  const k=el('div','links');
  for(const id of entry.kin)k.append(link(people[id].name,'#person-'+id));
  content.append(el('h3','','Family connections'),k);
 }
 if(entry.type==='person'){
  const related=el('div','links');
  for(const e of lookup.values())if(e.people?.includes(entry.id))related.append(link(e.title,'#'+e.ref));
  if(related.childNodes.length)content.append(el('h3','','Stories and records'),related);
 }
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
dialog.querySelector('.dismiss').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{if(['person','source'].includes(lookup.get(location.hash.slice(1))?.type))history.replaceState(null,'',location.pathname+location.search)});
window.addEventListener('hashchange',route);
function normalize(s){return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').trim()}
function search(){
 const q=normalize($('#search').value),matches=$('#matches');matches.replaceChildren();
 if(!q)return;
 for(const item of lookup.values()){
  const haystack=normalize([item.name,item.role,item.bio,item.title,item.date,item.text,item.citation,item.upload,item.caption,item.prompt,...(item.aliases||[])].join(' '));
  if(haystack.includes(q)){
   const a=link((item.type==='guide'?'Guide · ':'')+(item.name||item.title),'#'+item.ref);
   if(item.type==='guide')a.onclick=()=>{document.getElementById(item.ref).open=true};
   matches.append(a);
  }
 }
 if(!matches.childNodes.length)matches.append(el('p','','No published matches yet. Try another spelling or add a relative.'));
}
$('#search').oninput=search;
async function load(){
 const [profiles,items]=await Promise.all(['people.json','archive.json'].map(async path=>{
  const res=await fetch(path,{cache:'no-cache'});if(!res.ok)throw Error('Data unavailable');return res.json();
 }));
 data=items;
 for(const [type,rows] of Object.entries({person:profiles,source:data.sources,event:data.events,lore:data.lore,place:data.places,note:data.notes})){
  for(const item of rows){item.ref=type+'-'+item.id;item.type=type;lookup.set(item.ref,item)}
 }
 people=Object.fromEntries(profiles.map(p=>[p.id,p]));draw();
 section(data.lore,'#loreList','lore');section(data.events.sort((a,b)=>a.year-b.year),'#events','event');
 section(data.places,'#placesList','place');section(data.sources,'#sources','source');section(data.notes,'#notes','note');
 if(!data.lore.length){
  promptFor($('#loreList'),'Which family story always gets a laugh?','Tell it in your words','A favorite family story');
  promptFor($('#loreList'),'Who had a nickname only the family used?','Tell us how it started','A family nickname');
 }
 if(!data.events.length)promptFor($('#events'),'What’s the first family gathering you remember?','Add a memory to the timeline','Through the years');
 if(!data.places.length)promptFor($('#placesList'),'What town did your grandparents call home?','Share a place','Family hometowns');
 if(!data.sources.length)$('#sources').append(el('p','hint','If you have an old photograph, send both sides. A handwritten name or date on the back can help identify the people in it.'));
 ready=true;route();search();
}
load().catch(()=>{diagram.textContent='The tree couldn’t load. Please reconnect and refresh. You can still share a memory when you’re online.'});
