// Run the shipping JS bundle against a local, non-rasterising WebGL adapter.
// The native EGL pass separately compiles GLSL and draws the actual pixels.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile as resource} from 'node:fs/promises';
import {uniforms,view} from '../dist/view.mjs';
import {upright} from '../dist/portrait.mjs';
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const version=html.match(/src="\.\/miniature\.mjs\?v=([\d.]+)"/)?.[1];
assert(version);
const ids=Array.from(html.matchAll(/\bid="(\w+)"/g),m=>m[1]);
let frame=0,clock=0,pose=[],draws=0;
const queue=new Map();
const step=()=>{
 clock+=42;
 for(const [k,fn] of [...queue]){
  queue.delete(k);
  fn(clock);
 }
};
const api=new Proxy({
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:(_,k)=>k,getExtension:()=>null,
 checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE',isContextLost:()=>false,getError:()=>'NO_ERROR',
 uniform4fv(key,data){if(key==='a[0]')pose=data;},
 drawElements(){draws++;}
},{get:(obj,k)=>k in obj?obj[k]:k.toUpperCase()===k?k:()=>1});
globalThis.devicePixelRatio=1;
globalThis.matchMedia=()=>({matches:false});
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
globalThis.fetch=async url=>{assert.equal(url.searchParams.get('v'),version);return new Response(await resource(url));};
globalThis.requestAnimationFrame=f=>{queue.set(++frame,f);return frame;};
globalThis.cancelAnimationFrame=n=>queue.delete(n);
globalThis.setTimeout=()=>0;
class Element extends EventTarget{
 dataset={};style={setProperty(){}};children=[];paused=true;
 classList={add(){},remove(){},toggle(){},contains(){return false;}};
 setAttribute(k,v){this[k]=v;}
 getAttribute(k){return this[k];}
 getContext(name){if(name==='webgl2')return api;}
 querySelector(){return this;}
 append(x){this.children.push(x);}
 setPointerCapture(){}
 load(){this.currentTime=0;}
 seekable={length:1,start(){return 0;},end(){return 93;}};
 readyState=4;
 currentTime=0;
 pause(){this.paused=true;}
 async play(){this.paused=false;}
}
for(const [w,h] of [[1280,720],[390,844]]){
 queue.clear();
 const el=Object.fromEntries(ids.map(id=>[id,new Element()]));
 globalThis.innerWidth=w;globalThis.innerHeight=h;
 globalThis.window=new EventTarget();
 globalThis.document=Object.assign(new EventTarget(),{body:new Element(),createElement:()=>new Element(),getElementById:id=>el[id]});
 el.stage.clientWidth=el.model.clientWidth=w;el.stage.clientHeight=el.model.clientHeight=h;
 el.follow.hidden=true;
 await import('../dist/miniature.mjs?v='+version+'&tour='+w);
 el.explore.onclick();
 const end=Date.now()+120000;
 while(el.follow.hidden&&Date.now()<end)await new Promise(r=>setImmediate(r));
 assert(!el.follow.hidden);
 step();
 assert.equal(el.places.children.length,4);assert(!el.places.hidden);
 el.follow.onclick();el.movie.dispatchEvent(new Event('loadedmetadata'));
 assert.equal(el.follow['aria-pressed'],'true');
 assert(!el.movie.paused&&el.places.hidden);
 assert.equal(el.movie.src,(w<h?'./film-portrait.mp4?v=':'./film.mp4?v=')+version);
 for(const sec of [5,5.32,6.041,7.33,7.958,8,8.125,9.87,11.67,13.125,14.04,19.25,27.27,29.78,33,39,42,46,50.22,52.5,55.8,57.44,59.2,62.75,71.75,74.02,76.5,77.3,79.9,81.58,83.45,85.3,86.54,89.48,92.2,97.61,65.29]){
  el.movie.currentTime=sec-5;step();
  const data=uniforms(sec,el.model.width/el.model.height,w<h?upright(sec):view(sec));
  assert.equal(pose.length,28);
  for(let i=0;i<28;i++)assert(Math.abs(pose[i]-data[i])<2e-5,'sync '+sec+' '+i+' '+pose[i]+' vs '+data[i]);
 }
 const press=(ev,x,y)=>el.stage.dispatchEvent(Object.assign(new Event(ev),{pointerId:1,clientX:x,clientY:y}));
 press('pointerdown',220,215);press('pointermove',235,209);press('pointerup',235,209);step();
 assert.equal(el.follow['aria-pressed'],'false');assert(el.movie.paused);
 assert.equal(el.returnLabel.textContent,'Resume film');assert(Math.abs(pose[3]-65.29)<.002);
 el.follow.onclick();step();assert(!el.movie.paused&&Math.abs(pose[3]-65.29)<.002);
 el.follow.onclick();
 el.resetView.onclick();
 for(let i=0;i<139;i++)step();
 assert(!el.places.hidden);
 el.places.children[0].onclick({stopPropagation(){},detail:1});
 for(let i=0;i<132;i++)step();
 assert(el.places.hidden&&pose[3]>10.33&&pose[3]<17);
 el.toFilm.onclick();assert(!el.movie.paused);assert(Math.abs(el.movie.currentTime-60.29)<.002);
 assert.equal(document.body.dataset.mode,'film');
 el.exit.onclick();assert(el.movie.paused);
}
assert(draws>0);
console.log('Live tour follows both gates. Drag, resume, reset, visit and film bookmark verified.');
