// Exercise the shipping bundle's image path on a device with no WebGL.
// Every chapter has a detail and a sequence of independently selectable angles.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dist=new URL('../dist/',import.meta.url);
const html=readFileSync(new URL('index.html',dist),'utf8');
const version=html.match(/src="\.\/miniature\.mjs\?v=([\d.]+)"/)?.[1];
assert(version);
const ids=Array.from(html.matchAll(/\bid="(\w+)"/g),m=>m[1]);
class Element extends EventTarget{
 dataset={};style={setProperty(){}};children=[];paused=true;
 classList={add(){},remove(){},toggle(){},contains(){return false;}};
 setAttribute(k,v){this[k]=v;}
 getAttribute(k){return this[k];}
 getContext(){return null;}
 querySelector(){return this;}
 append(x){this.children.push(x);}
 setPointerCapture(){}
 pause(){this.paused=true;}
 async play(){this.paused=false;}
}
const seen=new Set();
globalThis.Image=class {
 set src(href){
   const url=new URL(href,dist);
   assert.equal(url.searchParams.get('v'),version);
   if(!seen.has(url.pathname)){
     const file=readFileSync(url);
     assert.equal(file.toString('ascii',8,12),'WEBP');
     assert.equal(file.readUInt32LE(4)+8,file.length);
     seen.add(url.pathname);
   }
   this.onload();
 }
};
globalThis.setTimeout=()=>0;
globalThis.cancelAnimationFrame=()=>{};
globalThis.requestAnimationFrame=()=>0;
globalThis.matchMedia=()=>({matches:true});
for(const [width,height] of [[1280,720],[390,844]]){
 const el=Object.fromEntries(ids.map(id=>[id,new Element()]));
 globalThis.innerWidth=el.stage.clientWidth=width;
 globalThis.innerHeight=el.stage.clientHeight=height;
 globalThis.window=new EventTarget();
 globalThis.document=Object.assign(new EventTarget(),{body:new Element(),createElement:()=>new Element(),getElementById:id=>el[id]});
 await import('../dist/miniature.mjs?v='+version+'&angles='+width);
 const warning=console.warn;
 let fallback=false;
 console.warn=(...message)=>{
  if(String(message[0]).includes('pre-rendered angles'))fallback=true;
  else warning(...message);
 };
 try{el.explore.onclick();await new Promise(done=>setImmediate(done));}
 finally{console.warn=warning;}
 assert(fallback&&el.follow.hidden&&el.turn.src);
 const press=(type,x)=>el.stage.dispatchEvent(Object.assign(new Event(type),{pointerId:1,clientX:x,clientY:150}));
 const start=seen.size;
 for(const chapter of el.chapters.children){
   chapter.onclick();
   const phase=+chapter.dataset.id;
   assert.equal(el.turn.src,'./focus/'+(height>width?'p':'w')+phase+'.webp?v='+version);
   el.resetView.onclick();
   const total=phase===0?36:24;
   const group=new Set();
   for(let k=0;k<total;k++){
     group.add(el.turn.src);
     press('pointerdown',100);
     press('pointermove',100+width*360/(230*total));
     press('pointerup',100);
   }
   assert.equal(group.size,total);
   el.in.onclick();el.out.onclick();
 }
 assert.equal(seen.size-start,311);
 el.exit.onclick();
 assert.equal(document.body.dataset.mode,'home');
}
assert.equal(seen.size,624);
console.log('No-WebGL player selected all 600 angles and 24 chapter details in two orientations.');
