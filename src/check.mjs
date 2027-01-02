import {restoreMesh} from '../dist/mesh.mjs';
// Local integration checks of the layout shared between JavaScript and OpenGL ES.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {duration,cutIn,runTime,uniforms,home,view,shots,reactions,weather} from '../dist/view.mjs';
import {openWorld} from '../dist/river.mjs';
const dir=new URL('../dist/',import.meta.url);
const read=name=>readFile(new URL(name,dir));
const model=restoreMesh(gunzipSync(await read('island.dat')));
const [id,N,count,simple]=new Uint32Array(model.buffer,model.byteOffset,4);
assert.equal(id,0x4e4f4449);assert.equal(16+20*N+count*4,model.length);
assert.ok(simple>0&&simple<count);
const indices=new Uint32Array(model.buffer,model.byteOffset+16+20*N,count);
let hi=0;
for(const i of indices)hi=Math.max(i,hi);
assert.equal(hi,N-1);
for(let j=0;j<shots.length;j++)assert.equal(shots[j][0],j?shots[j-1][1]:cutIn);
assert.equal(shots.at(-1)[1],duration);
for(let frame=cutIn*24;frame<duration*24;frame++){
 const t=frame/24;
 for(const aspect of [16/9,9/19.5,1,2.16]){
  const data=uniforms(t,aspect);
  assert.equal(data.length,28);assert.ok(data.every(Number.isFinite));
  const p=view(t);
  const v=p.slice(3,6).map((x,i)=>x-data[i]);
  for(const k of [8,12])assert.ok(Math.abs(v.reduce((s,x,i)=>s+x*data[k+i],0))<1e-5);
  // Only the skimmer, food trays and sharbat are product inserts.
  const close=t>=47.5&&t<53;
  assert.ok(data[18]>(close?2.4:3.6)&&data[19]>0,'camera distance at '+t);
 }
}
// Check the JS upload and draw calls against the C++ renderer's pass order.
// No browser or driver is required. Shader compilation is checked by src/screen.cpp.
let uploadedView;
let uid=0,programs=0,attrs=[],bind=null,fb=null,pass=[],uploads=[],sources=[];
const gen=()=>++uid;
const backend=new Proxy({
 createVertexArray:gen,createRenderbuffer:gen,createFramebuffer:gen,createTexture:gen,createShader:gen,createBuffer:gen,
 createProgram(){return ++programs;},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:()=>1,getExtension:()=>null,
 checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE',isContextLost:()=>false,getError:()=>'NO_ERROR',
 shaderSource(_,s){assert.ok(s.startsWith('#version 300 es'));assert.ok(s.includes('void main()'));sources.push(s);},
 bufferData(_,v){uploads.push(v.byteLength);},
 vertexAttribPointer(i,n,a,b,stride,offset){assert.equal(stride,20);attrs.push([i,n,a,b,offset]);},
 uniform4fv(_,d){if(d.length===28)uploadedView=d.slice();assert.ok((d.length===28||d.length===864)&&d.every(Number.isFinite));},
 useProgram(p){bind=p;},bindFramebuffer(_,f){fb=f;},
 drawElements(_,c,type,off){
  assert.equal(type,'UNSIGNED_INT');assert.equal(off%12,0);assert(c>0&&c%3===0&&off/4+c<=count);assert.ok(fb);
  if(pass.at(-1)?.[0]===bind){
    assert(off>=pass.at(-1)[2]);pass.at(-1)[1]+=c;pass.at(-1)[2]=off+4*c;
  }else pass.push([bind,c,off+4*c]);
 },
 drawArrays(_,i,n){assert.equal(i,0);if(bind===3)assert.equal(fb,null);pass.push([bind,n]);}
},{get:(o,k)=>k in o?o[k]:k.toUpperCase()===k?k:()=>{}});
globalThis.devicePixelRatio=2;
globalThis.matchMedia=()=>({matches:true});
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
globalThis.fetch=async url=>new Response(await readFile(url));
const screen={getContext:name=>name==='webgl2'?backend:null,clientWidth:392,clientHeight:845};
const renderer=await openWorld(screen);
assert.equal(programs,4);assert.equal(sources.length,8);
assert.deepEqual(uploads,[20*N,count*4]);
assert.deepEqual(attrs,[[0,3,'SHORT',false,0],[1,2,'UNSIGNED_BYTE',false,6],[2,4,'UNSIGNED_BYTE',true,8],[3,4,'BYTE',true,12],[4,4,'UNSIGNED_BYTE',true,16]]);
function checkPass(limit){
 assert.deepEqual(pass.map(v=>v[0]),[1,2,1,4,3]);
 for(const [i,max] of [[0,simple],[2,limit]]){
  assert(pass[i][1]>0&&pass[i][1]<max&&pass[i][2]<=max*4);
 }
 return Math.round(100*(1-pass[2][1]/limit));
}
renderer.render(1.1,home,1.1,true);const homeSkipped=checkPass(simple);
pass=[];screen.clientWidth=1600;screen.clientHeight=900;renderer.resize();renderer.render(84.51,view(84.51),84.51);
const iftarSkipped=checkPass(count);
console.log({homeSkipped,iftarSkipped,unit:"percent of main-view indices skipped"});
// Chapter transitions may change the light independently of the view.
const w0=weather(5),w1=weather(42);
const still=uploadedView.slice();
for(const weight of [0,.5,1]){
 pass=[];
 renderer.render(84.51,view(84.51),84.51,false,{from:5,to:42,weight});
 for(let i=0;i<28;i++){
  const k=[11,15,20].indexOf(i);
  if(k<0)assert.equal(uploadedView[i],still[i],'chapter blend changed camera vector');
  else assert(Math.abs(uploadedView[i]-((1-weight)*w0[k]+weight*w1[k]))<1e-6);
 }
}
renderer.dispose();
const html=String(await read('index.html')),js=String(await read('studio.mjs'));
for(const [,k] of js.matchAll(/\$\('([a-zA-Z]+)'\)/g))assert.ok(html.includes('id="'+k+'"'),k+' missing');
for(const [,k] of html.matchAll(/(?:src|srcset|href)="\.\/([^"]+)"/g))assert.ok((await read(k)).length);
for(const name of ['phone.webp','first.webp','tall.webp',...Array.from({length:300},(_,i)=>'portrait/p'+String(i).padStart(3,'0')+'.webp'),...Array.from({length:300},(_,i)=>'orbit/'+(i<36?String(i).padStart(2,'0'):'t'+String(i-36).padStart(3,'0'))+'.webp')]){
 const data=await read(name);assert.equal(data.toString('utf8',8,12),'WEBP');assert.equal(data.readUInt32LE(4)+8,data.length);
}
console.log({triangles:count/3,vertices:N,shots:new Set([...shots,...reactions].flatMap(s=>s.slice(0,2)).filter(t=>!reactions.some(([a,b])=>a<t&&t<b))).size-1,frames:runTime*24,orbitViews:600,checked:'Scene data, camera, JS pass order, site assets'});
const {chapters,phaseForFilm,focusPose}=await import('../dist/chapters.mjs');
assert.equal(chapters.length,12);
for(const [i,chapter] of chapters.entries()){
 assert.equal(phaseForFilm(chapter.time),i);
 for(const ar of [16/9,9/19.5])assert(uniforms(chapter.time,ar,chapter.pose).every(Number.isFinite));
}
assert(html.includes('max="93"')&&html.includes('1:33'));

const {upright}=await import('../dist/portrait.mjs');
for(let f=cutIn*24; f<duration*24; f++){
 const t=f/24, p=upright(t);
 const row=uniforms(t,9/16,p);
 assert(row.length===28&&row.every(Number.isFinite)&&row[18]>2.5);
 assert(Math.abs(row[18]-uniforms(t,16/9)[18])<1e-7);
 const v=p.slice(3,6).map((x,i)=>x-row[i]);
 for(const k of [8,12])assert(Math.abs(v.reduce((s,x,i)=>s+x*row[k+i],0))<1e-5);
}
for(const [i,ch] of chapters.entries()){
 for(const [prefix,aspect] of [['p',9/19.5],['w',16/9]]){
  const d=await read('focus/'+prefix+i+'.webp');
  assert.equal(d.toString('ascii',8,12),'WEBP');
  assert.equal(d.readUInt32LE(4)+8,d.length);
  assert(uniforms(ch.time,aspect,focusPose(i,aspect<1)).every(Number.isFinite));
 }
}
for(const p of ['river.m4a','night.m4a','market.m4a','kitchen.m4a','lane.m4a','pond.m4a','field.m4a','courtyard.m4a','film.mp4','film-portrait.mp4']){
 const data=await read(p);
 assert(data.length<25000000 && data.length>5000 && data.toString('ascii',4,8)==='ftyp');
}
console.log('Responsive views and both film formats OK');
