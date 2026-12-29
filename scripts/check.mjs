import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../site/',import.meta.url);
const read=file=>fs.readFileSync(new URL(file,root),'utf8');
const archive=JSON.parse(read('archive.json')),people=JSON.parse(read('people.json'));
const collections=['events','lore','places','sources','notes'];
assert.deepEqual(Object.keys(archive).sort(),collections.slice().sort());
const files=new Set(['index.html','style.css','archive.js','app.js','install.js','people.json','archive.json','sw.js','manifest.webmanifest','swing.webp','apple-touch-icon.png','icon-192.png','icon-512.png']);
const media=new Set(),ids=new Map(people.map(p=>[p.id,p])),sources=new Set(archive.sources.map(s=>s.id));
for(const [group,items] of Object.entries({...archive,people})){
 assert(Array.isArray(items));assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 for(const x of items){
  assert.match(x.id,/^[a-z0-9-]+$/);
  assert.equal(x.approved,true,'Only approved entries may be deployed');
  assert(['Family recollection','Verified record','Conflicting evidence'].includes(x.evidence));
  assert.ok(x.citation?.trim()||x.sources?.length);
  assert.ok((x.name||x.title)?.trim()&&(x.text||x.bio)?.trim());
  if(x.url)assert.equal(new URL(x.url).protocol,'https:');
  for(const k of x.sources||[])assert(sources.has(k));
  for(const k of x.people||[])assert(ids.has(k));
  for(const file of [x.photo,x.image].filter(Boolean)){
   assert.match(file,/^media\/[a-z0-9-]+\.(jpg|webp|png)$/);
   assert(x.alt?.trim());media.add(file);
  }
  if(group==='events')assert(Number.isInteger(x.year)&&x.date);
  if(group==='people'){
   assert(x.name&&x.bio&&x.role&&Number.isInteger(x.generation)&&['maternal','paternal','both'].includes(x.branch));
   assert(Array.isArray(x.kin)&&Array.isArray(x.parents));
   for(const k of x.kin)assert(k!==x.id&&ids.get(k)?.kin.includes(x.id));
   for(const k of x.parents)assert(x.kin.includes(k)&&ids.get(k).generation<x.generation);
  }
 }
}
for(const f of fs.readdirSync(root,{recursive:true})){
 const name=f.replaceAll('\\','/');
 assert(!fs.lstatSync(new URL(name,root)).isSymbolicLink());
 if(name==='media')continue;
 assert(files.delete(name)||media.delete(name),'Unexpected public file '+name);
}
assert.equal(files.size+media.size,0);
const script=read('index.html').match(/archive\.js\?v=\d+/)[0];
assert(read('sw.js').includes("'"+script+"'"));
assert.equal(JSON.parse(read('manifest.webmanifest')).id,'/jasmine-family/');
console.log('Public files checked. Profiles:',people.length);
