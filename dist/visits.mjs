import {cutIn} from './view.mjs';
import {asset,filmAsset} from './assets.mjs';
// If a phone has no WebGL 2, reuse the camera rides in its existing film.
// A separate silent video element keeps the actual film bookmark untouched.
// Each selection owns a revision so a late seek cannot paint another visit.
export const visits=[
 [80.25,86.449],[cutIn+.04,16.92],[17.01,22.16],[23.82,26.84],[37,40.46],
 [40.5,43.96],[44,52.92],[86.5,92.23],[53,56.45],[46.38,50.97],[59.04,73.956],[26.82,28.89]
].map(([a,b])=>[a-cutIn,b-cutIn]);
export function visitsPlayer(video,raf,cancel){
 let revision=0,frame=0,pending=null;
 const cache=new Map();
 function stop(){
   revision++;
   if(pending){pending.abort();pending=null;}
   if(frame)cancel(frame);frame=0;
   video.onloadedmetadata=video.onplaying=video.onseeked=video.onerror=null;
   video.pause();video.classList.remove('show');
 }
 function begin(index){
  stop();
  const [start,end]=visits[index],id=revision,url=filmAsset();
  video.muted=true;
  const current=()=>id===revision;
  let ready=false,local=cache.has(url),seen=false;
  function play(){video.play().catch(error=>{if(current()&&error.name!=='AbortError')stop();});}
  // Some static hosts ignore byte ranges. If direct seeking stalls or is
  // clamped, switch to a single local copy of the film.
  async function buffered(){
    if(!current()||pending||local)return;
    ready=false;video.pause();
    const job=pending=new AbortController();
    try{
      const response=await fetch(url,{signal:job.signal});
      if(!response.ok)throw Error('Scene unavailable');
      const blob=await response.blob();
      if(!current()||job!==pending)return;
      if(!blob.size)throw Error('Empty scene');
      cache.set(url,URL.createObjectURL(blob.slice(0,blob.size,'video/mp4')));
      pending=null;local=true;
      attach();
    }catch(error){if(current())stop();}
  }
  function tick(){
   if(!current())return;
   const t=video.currentTime;
   if(ready&&!video.seeking&&t>=start-.046&&t<end+.1&&video.readyState>=2){
      if(!seen){video.classList.add('show');seen=true;}
    }
    if(ready&&!seen&&!local&&video.readyState>=2&&!video.seeking&&t<start-.25)buffered();
   if(ready&&t>=end-.056){
     video.pause();frame=0;
     if(t>=end)video.currentTime=end-.084;
     return;
   }
   frame=raf(tick);
  }
  function seek(){
    if(current()){
     if(video.seekable&&!local&&start>.1){
       let reachable=false;
       for(let i=0;i<video.seekable.length;i++)if(video.seekable.start(i)<=start&&video.seekable.end(i)>=start)reachable=true;
       if(!reachable){buffered();return;}
     }
     video.currentTime=start;
     if(Math.abs(video.currentTime-start)>.1&&!local){buffered();return;}
     ready=true;
    }
  }
  function attach(){
    const source=cache.get(url)??url;
    if(video.getAttribute('src')!==source){video.src=source;video.load();}
    video.playbackRate=index===9?.78:1;
    if(video.readyState>0)seek();else video.onloadedmetadata=seek;
    video.onerror=()=>{if(current()&&video.error)stop();};
    if(!pending)play();
  }
  attach();
  frame=raf(tick);
 }
 function dispose(){
   stop();
   for(const url of cache.values())URL.revokeObjectURL(url);
   cache.clear();
 }
 return {begin,stop,dispose};
}
