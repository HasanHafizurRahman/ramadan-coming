// Smoke test the deployed single-file player in both orientations. This catches
// import order or entry-point problems that the offline passes cannot see.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
class Element extends EventTarget{
  style={setProperty(){}}; dataset={}; children=[]; paused=true;
  classList={add(){},remove(){},toggle(){},contains(){return false;}};
  setAttribute(key,v){this[key]=v;}
  getAttribute(key){return this[key];}
  querySelector(){return this;}
  append(x){this.children.push(x);}
  pause(){this.paused=true;}
  async play(){this.paused=false;}
  load(){this.paused=true;this.currentTime=0;}
}
const ids=Array.from(html.matchAll(/\bid="(\w+)"/g),m=>m[1]);
assert(!ids.includes('aspect'));
const version=html.match(/src="\.\/miniature\.mjs\?v=([\d.]+)"/)?.[1];
assert(version);
for(const name of ['design.css','film.mp4','film-portrait.mp4','first.webp','phone.webp','tall.webp']){
 assert(html.includes('./'+name+'?v='+version+'"'),name+' has the wrong release key');
}
assert(html.includes('action="./film.mp4?v='+version+'"'));
globalThis.matchMedia=()=>({matches:true});
globalThis.window=new EventTarget();
globalThis.setTimeout=()=>0;
for(const [w,h] of [[1360,768],[390,850]]){
  const el=Object.fromEntries(ids.map(id=>[id,new Element()]));
  el.explore.disabled=true;
  globalThis.innerWidth=w;globalThis.innerHeight=h;
  globalThis.document=Object.assign(new EventTarget(),{body:new Element(),createElement:()=>new Element(),getElementById:id=>el[id]});
  await import('../dist/miniature.mjs?v='+version+'&width='+w);
  assert.equal(el.explore.disabled,false);
  assert.equal(el.chapters.children.length,12);
  const event=new Event('submit',{cancelable:true});
  el.directFilm.onsubmit(event);
  assert(event.defaultPrevented);
  assert.equal(el.movie.src,(w<h?'./film-portrait.mp4?v=':'./film.mp4?v=')+version);
  assert(el.movie.poster.includes(w<h?'tall.webp':'first.webp'));
  assert(!el.movie.paused);
  assert.equal(document.body.dataset.mode,'film');
  el.exit.onclick();
  assert(el.movie.paused);
  assert.equal(document.body.dataset.mode,'home');
}
console.log('Single request player starts and exits in both orientations.');
