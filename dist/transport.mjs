// Progressive playback for the opening. A host can deliver the entire MP4
// without supporting byte ranges. Seek within a local Blob in that case.
export function createTransport(video,{duration,progress,loading,blocked,failed}){
 const local=new Map();
 let file='',target=null,playing=false,request=null,localFile=false;
 const time=()=>target??video.currentTime;
 const running=()=>target===null?!video.paused:playing;
 const update=()=>progress(time());
 const inRange=t=>{
  for(let i=0;i<video.seekable.length;i++){
   if(video.seekable.start(i)<=t&&video.seekable.end(i)+.001>=t)return true;
  }
  return false;
 };
 function play(){
  video.play().catch(e=>{
   if(e.name!=='AbortError'&&playing){playing=false;blocked();}
  });
 }
 function attach(){
  localFile=local.has(file);
  video.preload='auto';
  video.src=local.get(file)??file;
  video.load();
  if(playing)play();
 }
 function cancel(){
  request?.abort();request=null;
 }
 async function buffered(){
  if(request)return;
  const job=request=new AbortController();
  video.pause();
  loading();
  try{
   const response=await fetch(file,{signal:job.signal});
   if(!response.ok)throw Error('Film unavailable');
   const blob=await response.blob();
   if(job!==request)return;
   if(!blob.size)throw Error('Empty film');
   local.set(file,URL.createObjectURL(blob.slice(0,blob.size,'video/mp4')));
   request=null;
   attach();
  }catch(err){
   if(job!==request)return;
   request=null;target=null;playing=false;
   update();failed();
  }
 }
 function position(){
  if(target===null||request||!video.readyState)return;
  const t=target;
  if(Math.abs(video.currentTime-t)<.025){
   target=null;update();return;
  }
  if(!localFile&&t>0&&!inRange(t)){buffered();return;}
  video.currentTime=t;
  // Some media servers advertise a range but clamp seeks to zero.
  if(!localFile&&Math.abs(video.currentTime-t)>.1){buffered();return;}
  target=null;update();
 }
 function select(next,t,run){
  const changed=next!==file||!!video.error;
  playing=run;
  target=Math.min(duration,Math.max(t,0));
  update();
  if(changed){
   cancel();file=next;
   if(target>0&&!local.has(next))buffered();
   else attach();
  }else if(!request){
   position();
   if(!request&&playing&&video.paused)play();
   if(!playing&&!video.paused)video.pause();
  }
 }
 function pause(){playing=false;video.pause();}
 function dispose(){
  cancel();
  for(const url of local.values())URL.revokeObjectURL(url);
  local.clear();
 }
 video.addEventListener('loadedmetadata',position);
 video.addEventListener('timeupdate',update);
 video.addEventListener('error',()=>{
  if(request||!video.error)return;
  if(localFile){
   URL.revokeObjectURL(local.get(file));local.delete(file);
   localFile=false;
  }
  playing=false;target=null;failed();
 });
 return {select,time,running,pause,dispose,seek:t=>select(file,t,running())};
}
