// Home and each chapter have an instrumental-free location track. Silence
// the entire ambience mixer on entry to the film, which has its own mix.
const places=['night','kitchen','river','pond','field','lane','market','courtyard','lane','market','river','courtyard'];
export function locationTrack(mode,chapter,bookmark){
 if(mode==='home')return 'night';
 if(Number.isFinite(bookmark)){
  if(bookmark<9.91)return 'night';
  if((bookmark>=31&&bookmark<37)||(bookmark>=59&&bookmark<74))return 'river';
 }
 return places[chapter];
}
export function soundscape(first,make,raf,cancel,failed){
 const tracks=[first];
 let current=null,frame=0,revision=0;
 const level=.63;
 function stop(){
  revision++;if(frame)cancel(frame);frame=0;current=null;
  for(const a of tracks){a.pause();a.muted=true;a.volume=0;}
 }
 function play(name){
  const src='./'+name+'.m4a';
  if(current?.getAttribute('src')===src&&!current.paused)return;
  const rev=++revision;
  if(frame)cancel(frame);frame=0;
  // Reuse the two decks. The outgoing sound keeps playing until the
  // other file can play, including on slow mobile connections.
  let next=tracks.find(x=>x.getAttribute('src')===src);
  if(!next){
   next=tracks.find(x=>x.paused);
   if(!next&&tracks.length<2){next=make();tracks.push(next);}
   if(!next)next=tracks[0].volume<=tracks[1].volume?tracks[0]:tracks[1];
   next.pause();next.volume=0;next.src=src;
  }
  if(next.paused)next.volume=0;
  next.loop=true;next.muted=false;current=next;
  const prev=tracks.find(x=>x!==next);
  const from=next.volume,initial=prev&&!prev.paused?prev.volume:0;
  next.play().then(()=>{
   if(rev!==revision)return;
   let start;
   function blend(stamp){
    if(rev!==revision)return;
    if(start===undefined)start=stamp;
    const t=Math.min(1,Math.max(0,(stamp-start)/(initial ? .84 : .36)/1000));
    const angle=t*t*(3-2*t)*Math.PI*.5;
    next.volume=Math.min(1,Math.hypot(from*Math.cos(angle),level*Math.sin(angle)));
    if(prev)prev.volume=initial*Math.cos(angle);
    if(t<1)frame=raf(blend);
    else{
     frame=0;
     if(prev){prev.pause();prev.muted=true;prev.volume=0;}
    }
   }
   frame=raf(blend);
  }).catch(e=>{
   if(rev!==revision)return;
   stop();failed(e);
  });
 }
 return {play,stop};
}
