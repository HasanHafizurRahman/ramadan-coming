import {restoreMesh} from './mesh.mjs';
import {asset} from './assets.mjs';
import {sceneBatches} from './visibility.mjs';
import {pose} from './rig.mjs';
import {uniforms,weather} from './view.mjs';
// A single indexed mesh shares the native film's attribute layout, camera and GLSL.
async function resource(path){
 const r=await fetch(new URL(asset(path),import.meta.url));
 if(!r.ok)throw Error(path+' unavailable');
 return r;
}
async function openMesh(){
 const r=await resource('island.dat');
 // Avoid keeping a second copy of the compressed mesh on mobile.
 if(r.body && typeof DecompressionStream!=='undefined' && !r.headers.get('content-encoding')){
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 const data=await r.arrayBuffer();
 if(new DataView(data).getUint16(0,true)!==0x8b1f)return data;
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function openWorld(canvas){
 const g=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,depth:true,powerPreference:'high-performance'});
 if(!g)throw Error('WebGL 2 unavailable');
 const shaders=['base.glsl','land.vert','land.frag','sky.frag','post.frag','quad.vert','river.vert','river.frag'];
 const [bin,...s]=await Promise.all([openMesh().then(restoreMesh),...shaders.map(async p=>(await resource(p)).text())]);
 const [magic,n,count,coarse]=new Uint32Array(bin,0,4);
 if(magic!==0x4e4f4449||bin.byteLength!==16+20*n+count*4)throw Error('Incomplete model');
 const program=(a,b)=>{
  const obj=g.createProgram();
  for(let i of [a,b]){
   const sh=g.createShader(i===a?g.VERTEX_SHADER:g.FRAGMENT_SHADER);
   g.shaderSource(sh,'#version 300 es\n'+s[0]+'\n'+s[i]);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(obj,sh);g.deleteShader(sh);
  }
  g.linkProgram(obj);
  if(!g.getProgramParameter(obj,g.LINK_STATUS))throw Error(g.getProgramInfoLog(obj));
  return {obj,rig:a===1?g.getUniformLocation(obj,'rig[0]'):null,arr:g.getUniformLocation(obj,'a[0]'),size:g.getUniformLocation(obj,'size')};
 };
 const land=program(1,2),sky=program(5,3),post=program(5,4),water=program(6,7);
 const visible=sceneBatches(bin);
 const mesh=g.createVertexArray();g.bindVertexArray(mesh);
 const verts=g.createBuffer(),indices=g.createBuffer();
 g.bindBuffer(g.ARRAY_BUFFER,verts);g.bufferData(g.ARRAY_BUFFER,new Uint8Array(bin,16,n*20),g.STATIC_DRAW);
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,indices);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin,16+n*20,count),g.STATIC_DRAW);
 [[3,g.SHORT,false,0],[2,g.UNSIGNED_BYTE,false,6],[4,g.UNSIGNED_BYTE,true,8],[4,g.BYTE,true,12],[4,g.UNSIGNED_BYTE,true,16]].forEach(([l,t,b,off],i)=>{
  g.enableVertexAttribArray(i);g.vertexAttribPointer(i,l,t,b,20,off);
 });
 g.bindVertexArray(null);
 function target(mip){
  const tex=g.createTexture(),rb=g.createRenderbuffer(),fb=g.createFramebuffer();
  g.bindTexture(g.TEXTURE_2D,tex);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  let w=0,h=0;
  return {
   set(x,y){
    if(x===w&&y===h)return;
    w=x;h=y;
    g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
    g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
    g.bindRenderbuffer(g.RENDERBUFFER,rb);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);
    g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rb);
    if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Insufficient surface');
   },
   start(){
    g.bindTexture(g.TEXTURE_2D,null);
    g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,w,h);
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   },
   sample(){g.bindTexture(g.TEXTURE_2D,tex);if(mip)g.generateMipmap(g.TEXTURE_2D);},
   clear(){g.deleteFramebuffer(fb);g.deleteRenderbuffer(rb);g.deleteTexture(tex);}
  };
 }
 const scene=target(true),river=target(false);
 let W,H,lastReflection=-100,prev=[],speed=1,frames=0;
 const small=matchMedia('(pointer:coarse), (max-width: 860px)').matches;
 const debug=g.getExtension('WEBGL_debug_renderer_info');
 const software=debug&&/swiftshader|llvmpipe|software/i.test(g.getParameter(debug.UNMASKED_RENDERER_WEBGL));
 const resize=()=>{
  let w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
  const d=Math.min(Math.sqrt((small?1200000:2520000)/(w*h))*speed,Math.min(2.15,devicePixelRatio*1.2));
  W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d));
  scene.set(W,H);river.set(Math.max(2,W>>1),Math.max(2,H>>1));lastReflection=-100;
 };
 if(software)speed=.68;
 let dirty=true;
 const obs=new ResizeObserver(()=>{dirty=true;});obs.observe(canvas);
 const render=(time,view,motion,dragging=false,skyBlend=null)=>{
  if(g.isContextLost())throw Error('Graphics paused');
  if(dirty){resize();dirty=false;}
  const data=new Float32Array(uniforms(time,W/H,view,motion));
  if(skyBlend){
    const a=weather(skyBlend.from),b=weather(skyBlend.to);
    const t=skyBlend.weight,f=t*t*(3-2*t);
    // Day and heat occupy the fourth lanes of right and up. Keep the
    // three direction components of each basis vector intact in flight.
    for(const [i,k] of [11,15,20].entries())data[k]=a[i]+(b[i]-a[i])*f;
  }
  const rig=pose(time,motion);
  const use=(pr,flip=0)=>{g.useProgram(pr.obj);g.uniform4fv(pr.arr,data);if(pr.rig!==null)g.uniform4fv(pr.rig,rig);g.uniform4f(pr.size,W,H,flip,0);};
  const draw=(n,flipped=false)=>{
   g.enable(g.DEPTH_TEST);g.bindVertexArray(mesh);use(land,flipped?1:0);
   visible(data,n,flipped,(length,offset)=>g.drawElements(g.TRIANGLES,length,g.UNSIGNED_INT,offset*4));
   g.bindVertexArray(null);
  };
  const move=prev.length===0||view.some((x,i)=>Math.abs(prev[i]-x)>.4);
  if(move||motion-lastReflection>(small?.125:.065)||lastReflection>motion){
   river.start();draw(coarse,true);lastReflection=motion;prev=[...view];
  }
  scene.start();g.disable(g.DEPTH_TEST);use(sky);g.drawArrays(g.TRIANGLES,0,3);
  draw((dragging&&small)||software?coarse:count);
  river.sample();use(water);g.drawArrays(g.TRIANGLES,0,6);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);
  g.disable(g.DEPTH_TEST);scene.sample();use(post);g.drawArrays(g.TRIANGLES,0,3);
  if(frames++===0&&g.getError()!==g.NO_ERROR)throw Error('Driver error');
 };
 return {render,software,resize:()=>{dirty=true;},reduce:()=>{if(speed>.68){speed*=.78;dirty=true;}},dispose(){
   obs.disconnect();scene.clear();river.clear();
   for(const p of [land,sky,post,water])g.deleteProgram(p.obj);
   g.deleteBuffer(verts);g.deleteBuffer(indices);g.deleteVertexArray(mesh);
 }};
}
