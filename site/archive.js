'use strict';
const $=s=>document.querySelector(s);
const el=(tag,cls='',txt='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=txt;return node};
const link=(text,href,cls='')=>{const a=el('a',cls,text);a.href=href;a.rel='noreferrer';return a};
const dialog=$('#detail'),content=$('#content'),diagram=$('#diagram');
let people={},data,lookup=new Map(),side='all',ready=false;
const labels={maternal:'Mother’s side',paternal:'Father’s side',all:'Both sides'};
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
 const area=node.closest('[data-topic],section,details,.hero,aside,footer,header')||document.body;
 const topic=area.dataset.topic||area.querySelector('summary,h3,h2,h1')?.textContent.trim()||'Family archive';
 return [topic,area.dataset.ref||area.id||'top'];
}
for(const sec of document.querySelectorAll('main>section,#notebooks')){
 const spot=sec.id==='tree'?sec.querySelector('.actions'):sec;
 spot.append(correction(...contextFor(sec)));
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
for(const button of document.querySelectorAll('[data-side]'))button.onclick=()=>{
 side=button.dataset.side;
 for(const b of document.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(b===button));
 draw();
};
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
 if(key==='notebooks')$('#notebooks').open=true;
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
  const haystack=normalize([item.name,item.role,item.bio,item.title,item.date,item.text,item.citation,...(item.aliases||[])].join(' '));
  if(haystack.includes(q))matches.append(link(item.name||item.title,'#'+item.ref));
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
