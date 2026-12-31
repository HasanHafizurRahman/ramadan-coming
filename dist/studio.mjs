import {asset} from './assets.mjs';
import {projectPlaces,previewCamera,landmarks} from './places.mjs';
import {soundscape,locationTrack} from './ambience.mjs';
import {travel} from './travel.mjs';
import {openWorld} from './river.mjs';
import {home,view,duration,cutIn} from './view.mjs';
import {upright} from './portrait.mjs';
import {chapters,phaseForFilm,focusPose} from './chapters.mjs';
const $=id=>document.getElementById(id), body=document.body,stage=$('stage'),bed=$('ambience');
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const icon=(btn,id,label)=>{btn.querySelector('use').setAttribute('href','#'+id);btn.setAttribute('aria-label',label);btn.title=label;};
const phases=chapters.map(c=>[c.name,c.time]);
const evening=chapters[0].time;
let sceneStart=0,playMoment=false,ride=null;
const visits={begin:()=>{},stop:()=>{},dispose:()=>{}};
function release(){
 freeOrbit();
 if(ride){
   ride=null;goal=cam.slice();
   if(sceneStart>elapsed)sceneStart=elapsed;
 }
 if(failed)visits.stop();
}
// Play a single forward action per visit. Tapping an active chapter replays it.
// Exploring a paused film preserves both its exact time and camera.
const excerpts=[
 [80.25,86.43,.95],[10.34,16.92,1],[17.05,21.36,.84],[24.55,26.84,.92],
 [37.03,40.47,.93],[40.51,43.98,.90],[47.57,52.726,.86],[86.54,92.014,.95],
 [54.86,56.46,.64],[49.626,50.986,.54],[69.78,73.953,.93],[26.82,28.89,.84]
];
function moment(){
 if(mode!=='explore'||!playMoment||reduced.matches)return at;
 if(ride&&!ride.reset&&elapsed-ride.begin<ride.path.change)return ride.hold;
 const [from,to,speed]=excerpts[phase];
 return Math.min(to,from+Math.max(0,elapsed-sceneStart-.38)*speed);
}
let mode='home',phase=0,world,ready,failed=false,live=false,muted=true,choice=false,timer,noteTimer,elapsed=0,lastFrame=0,slow=0,goal,cam,at=evening,flatIndex=-1;
let focused=false,hasBookmark=false,raf=0,flatZoom=1,px=0,py=0;
const pointers=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clockLabel=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const homePose=()=>{
 let x=home.slice();const ar=innerWidth/innerHeight;
 if(ar<.86){x[2]=mode==='home'?112:119;x[5]=mode==='home'?2.29:-.68;x[1]=30;}
 else if(ar>1.83){x[2]*=Math.pow(ar/1.83,.865);x[5]=1.28;}
 return x;
};
cam=homePose();goal=cam.slice();
function notify(text,ms=2800){
 clearTimeout(noteTimer);$('note').textContent=text;
 if(text&&ms>0)noteTimer=setTimeout(()=>notify(''),ms);
}
const transport={
 select:()=>{},time:()=>0,running:()=>false,pause:()=>{},dispose:()=>{},seek:()=>{}
};
// The slider, native video and accessible clock use elapsed film seconds.
// Only the live scene, bookmarks and chapters use the village clock.
const player={...transport,
 time:()=>transport.time()+cutIn,
 select:(url,t,run)=>transport.select(url,Math.max(0,t-cutIn),run)
};
function playback(){}
function chrome(){
 body.classList.remove('quiet');clearTimeout(timer);
}
const ambience=soundscape(bed,()=>document.createElement('audio'),
 f=>requestAnimationFrame(f),id=>cancelAnimationFrame(id),()=>{
 muted=true;icon($('volume'),'mute','Turn sound on');
 notify('Tap the sound button to try again.');
});
function audio(){
 icon($('volume'),muted?'mute':'sound',muted?'Turn sound on':'Mute sound');
 if(muted||following||document.hidden)ambience.stop();
 else ambience.play(locationTrack(mode,phase,hasBookmark&&!playMoment?at:null));
}
// A marker belongs to the model and moves with the orbit. Only mount its
// button while in a wide view. The chip list remains available at all times.
const places=$('places'),touch=$('touch'),follow=$('follow');
const pins=new Map();
let lastMap='',following=false,suspended=false,flatFrame='',pausedAt=0;
function clearPlaces(){
 if(!places.hidden){
   if(!following&&!failed)$('instruction').textContent='Drag to orbit · Pinch or scroll to zoom';
   places.hidden=true;
 }
 lastMap='';
}
function feedback(x,y,tap=false){
 if(reduced.matches)return;
 const base='translate('+x+'px,'+y+'px)';
 touch.style.transform=base;
 if(tap){
   touch.classList.remove('pressed');
   touch.animate?.([{transform:base,opacity:.9},{transform:base+' scale(2.37)',opacity:0}],{duration:526,easing:'ease-out'});
 }else touch.classList.add('pressed');
}
for(const [id,name] of landmarks){
 const b=document.createElement('button'),line=document.createElement('i'),label=document.createElement('span');
 label.textContent=name;
 b.append(line);b.append(label);
 b.type='button';b.setAttribute('aria-label','Visit '+name);b.dataset.id=id;
 b.onpointerdown=e=>e.stopPropagation();
 b.ondblclick=e=>e.stopPropagation();
 b.onclick=e=>{
   e.stopPropagation();
   feedback(+b.dataset.x,+b.dataset.y,true);
   choose(id);
   if(e.detail===0)stage.focus?.({preventScroll:true});
 };
 places.append(b);pins.set(id,{b,line});
}
function map(p,aspect){
 if(mode!=='explore'||following||ride||p[2]<58||pointers.size||(failed&&(flatZoom>1.01||focused)))return clearPlaces();
 const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;
 const signature=[w,h,aspect,...p].join(',');
 if(signature===lastMap&&!places.hidden)return;
 lastMap=signature;
 const points=projectPlaces(p,w,h,aspect);
 for(const [id,{b,line}] of pins){
   const q=points.find(q=>q.id===id);
   b.hidden=!q;
   if(!q)continue;
   b.dataset.x=q.x;b.dataset.y=q.y;
   b.style.transform='translate('+q.x+'px,'+q.y+'px)';
   const dx=q.cx-q.x,dy=q.cy-q.y,r=Math.hypot(dx,dy);
   line.style.width=Math.max(0,r-9)+'px';
   line.style.transform='rotate('+Math.atan2(dy,dx)+'rad) translateX(9px)';
 }
 places.hidden=!points.length;
 if(points.length&&!failed)$('instruction').textContent='Tap a ring to visit · Drag to orbit';
}
function flatMap(){
 const phone=innerWidth/innerHeight<.86;
 if(!failed||focused||flatFrame!==flatIndex)return clearPlaces();
 const n=phase===0?36:24,ix=((Math.round((cam[0]-home[0])*n/360)%n)+n)%n;
 map(previewCamera(phase,ix,phone),phone?9/19.5:16/9);
}
// Follow the same 93-second path, with the 3D renderer drawing every
// displayed frame. The hidden video supplies the mix and one playback
// clock. A drag stops the dolly at its actual pose and hands it to the user.
function tourState(on){
 following=on;suspended=false;
 follow.setAttribute('aria-pressed',String(on));
 follow.title=on?'Take control of this view':'Follow the film camera in 3D';
 follow.setAttribute('aria-label',follow.title);
 $('followLabel').textContent=on?'Free orbit':'Live tour';
 $('instruction').textContent=on?'Drag to take control':'Drag to orbit · Pinch or scroll to zoom';
}
function freeOrbit(){
 if(!following)return;
 player.pause();tourState(false);
 at=Math.max(0,Math.min(duration-1/24,player.time()));
 hasBookmark=at>cutIn&&at<duration;
 const toFilm=$('returnLabel');if(toFilm)toFilm.textContent=hasBookmark?'Resume film':'Watch film';
 phase=phaseForFilm(at);playMoment=false;focused=false;goal=cam.slice();pausedAt=elapsed;
 mark();audio();schedule();
}
follow.hidden=true;
follow.onclick=()=>{};
function tourStep(){
 at=clamp(player.time(),0,duration-1/24);
 const next=phaseForFilm(at);
 if(next!==phase){phase=next;mark();}
 cam=innerWidth/innerHeight<.86?upright(at):view(at);
 goal=cam.slice();
}
function change(to){
 release();clearPlaces();touch.classList.remove('pressed');stage.classList.remove('dragging');
 if(to!=='film'){player.pause();body.classList.remove('quiet');}
 body.dataset.mode=mode=to;
 stage.tabIndex=to==='film'?-1:0;
 if($('centerPlay'))$('centerPlay').tabIndex=to==='film'?0:-1;
 pointers.clear();audio();chrome();notify('');
}
function goHome(){
 if(!choice)muted=true;
 change('home');at=evening;phase=0;cam=homePose();goal=cam.slice();elapsed=0;
 $('flat').classList.remove('ready');$('model').classList.remove('ready');
 flatZoom=1;px=py=0;flatIndex=-1;mark();schedule();
}
function mark(){
 [...$('chapters').children].forEach((b,i)=>b.setAttribute('aria-pressed',+b.dataset.id===phase?'true':'false'));
}
function choose(i){
 clearPlaces();
 const prior=phase,hold=moment(),replay=focused&&playMoment&&prior===i&&!ride;
 const adjacent=(i===6&&prior===9||i===9&&prior===6)&&focused&&!ride&&cam[2]<16;
 release();
 phase=i;at=chapters[i].focusTime??phases[i][1];mark();sceneStart=elapsed;playMoment=true;focused=true;audio();
 if(failed){
   cam=focusPose(i,innerWidth/innerHeight<.86);goal=cam.slice();flatZoom=1;px=py=0;preview();
   if(!reduced.matches&&!navigator.connection?.saveData)visits.begin(i);
 }else{
   const target=focusPose(i,innerWidth/innerHeight<.86);
   const path=travel(cam,target,homePose(),adjacent,prior,i);
   goal=path.end.slice();
   if(reduced.matches||replay)cam=goal.slice();
   else{ride={path,begin:elapsed,hold};sceneStart=elapsed+path.duration-.22;}
   schedule();
 }
 const button=[...$('chapters').children].find(b=>+b.dataset.id===i);
 button?.scrollIntoView?.({inline:'nearest',block:'nearest',behavior:reduced.matches?'instant':'smooth'});
}
function resetCam(useShot=false){
 const hold=moment();
 release();
 focused=useShot;
 goal=useShot?focusPose(phase,innerWidth/innerHeight<.86):homePose();
 if(!failed&&mode==='explore'){
   goal[0]+=360*Math.round((cam[0]-goal[0])/360);
   if(!useShot&&cam[2]<70&&!reduced.matches){
     const path=travel(cam,goal,homePose(),false,phase,-1);
     goal=path.end.slice();
     ride={path,begin:elapsed,hold,reset:true};
   }
 }
 flatZoom=1;px=py=0;if(failed){cam=goal.slice();preview();}
 schedule();
}
for(const i of [1,2,3,11,4,5,6,9,8,10,0,7]){
 const name=phases[i][0];
 let b=document.createElement('button');b.dataset.id=i;b.textContent=name;b.onclick=()=>choose(i);$('chapters').append(b);
}
mark();
function preview(){
 if(mode!=='explore')return;
 $('instruction').textContent=flatZoom>1.05?'Drag to pan · Zoom out to orbit':focused?'Select the same place to replay':'Orbit preview · Tap a ring to visit';
 $('flat').classList.toggle('mapView',!focused);
 const n=phase===0?36:24;
 const ix=((Math.round((cam[0]-home[0])*n/360)%n)+n)%n;
 const portrait=innerWidth/innerHeight<.86;
 const path=asset(focused?'./focus/'+(portrait?'p':'w')+phase+'.webp':portrait?'./portrait/p'+String(phase===0?ix:36+(phase-1)*24+ix).padStart(3,'0')+'.webp':phase===0?'./orbit/'+String(ix).padStart(2,'0')+'.webp':'./orbit/t'+String((phase-1)*24+ix).padStart(3,'0')+'.webp');
 if(path!==flatIndex){
  clearPlaces();flatIndex=path;const pic=new Image();
  pic.onerror=()=>{if(flatIndex===path){flatIndex=-1;notify('Could not load that angle. Turn to try again.');}};
  pic.onload=()=>{if(mode==='explore'&&flatIndex===path){
   flatFrame=path;flatMap();
   $('turn').src=path;$('flat').classList.add('ready');
   $('flat').classList.toggle('upright',portrait);
   $('flat').style.setProperty('--still','url('+path+')');
  }};
  pic.src=path;
 }
 const W=stage.clientWidth,H=stage.clientHeight;
 const dx=(portrait?W:Math.min(W,H*1.778))*.5*(flatZoom-1),dy=(portrait?H:Math.min(W/1.778,H))*.5*(flatZoom-1);
 px=clamp(px,-dx,dx);py=clamp(py,-dy,dy);
 flatMap();
 $('turn').style.transform='translate('+px+'px,'+py+'px) scale('+flatZoom+')';
}
const loader=$('loader'),loaderFill=$('loaderFill'),loaderBar=$('loaderBar'),loaderPct=$('loaderPct'),loaderStage=$('loaderStage'),loaderBytes=$('loaderBytes'),loaderTip=$('loaderTip'),exploreText=$('exploreText');
const stageOrder=['shaders','download','decompress','batches','upload','ready'];
const stageTips=[
 'Lights come on around the pond before Fajr…',
 'Tip · Tap any glowing ring in the wide view to step closer.',
 'Follow the turquoise enamel cup from sehri to iftar.',
 'By the jetty, listen for the boatman’s two knocks and the reply.',
 'Drag to orbit, scroll to zoom, Shift-drag to drift across the river.',
 'Every roof, boat, rice grain, and lantern is sculpted in real-time code.'
];
let tipIndex=0,tipTimer=0,loadMax=0;
function startTips(){
 if(tipTimer||!loaderTip)return;
 tipTimer=setInterval(()=>{
  if(!loader||loader.classList.contains('done'))return stopTips();
  tipIndex=(tipIndex+1)%stageTips.length;
  loaderTip.classList.add('fade');
  setTimeout(()=>{if(loaderTip){loaderTip.textContent=stageTips[tipIndex];loaderTip.classList.remove('fade');}},280);
 },3400);
}
function stopTips(){if(tipTimer){clearInterval(tipTimer);tipTimer=0;}}
function updateLoader(info){
 if(!loader)return;
 const pct=Math.max(loadMax,Math.round(clamp(info.progress||0,0,1)*100));
 loadMax=pct;
 if(loaderFill)loaderFill.style.width=pct+'%';
 if(loaderBar)loaderBar.setAttribute('aria-valuenow',String(pct));
 if(loaderPct)loaderPct.textContent=pct+'%';
 if(loaderStage&&info.label)loaderStage.textContent=info.label;
 if(exploreText&&!ready&&!failed)exploreText.textContent=pct>0&&pct<100?'Loading '+pct+'%':'Explore 3D';
 if(loaderBytes){
  if(info.stage==='download'&&info.loaded>0){
   const mb=b=>(b/1048576).toFixed(1);
   loaderBytes.textContent=info.total>0?mb(info.loaded)+' / '+mb(info.total)+' MB':mb(info.loaded)+' MB';
  }else if(info.stage==='decompress'||info.stage==='batches'||info.stage==='upload'){
   loaderBytes.textContent='Almost there';
  }else loaderBytes.textContent='';
 }
 const idx=stageOrder.indexOf(info.stage);
 const activeStep=info.stage==='shaders'?0:info.stage==='download'||info.stage==='decompress'?1:info.stage==='batches'?2:info.stage==='upload'?3:4;
 [...loader.querySelectorAll('.loader-steps span')].forEach((el,i)=>{
  el.classList.toggle('done',idx>=0&&i<activeStep);
  el.classList.toggle('active',idx>=0&&i===activeStep);
 });
 if(info.stage==='ready'){
  stopTips();
  if(exploreText)exploreText.textContent='Explore 3D';
  setTimeout(()=>loader.classList.add('done'),220);
 }
}
function fallback(){
 release();
 stopTips();
 if(loader)loader.classList.add('done');
 if(exploreText)exploreText.textContent='Explore 3D';
 if(mode==='explore'&&focused&&playMoment)cam=goal=focusPose(phase,innerWidth/innerHeight<.86);
 failed=true;live=false;ready=true;follow.hidden=true;clearPlaces();
 $('model').classList.remove('ready');
 $('instruction').textContent='Orbit preview · Drag to turn the village';
 if(mode==='explore'){notify('');preview();}
}
const savedQuality=(()=>{try{const q=localStorage.getItem('rc_quality');return q==='medium'||q==='low'||q==='high'?q:'high';}catch{return 'high';}})();
let quality=savedQuality,lagDismissed=false,lagShown=false;
const qualityLabel=$('qualityLabel'),qualityBtn=$('qualityBtn'),qualityMenu=$('qualityMenu'),lagTip=$('lagTip');
function syncQualityUI(){
 if(qualityLabel)qualityLabel.textContent=quality[0].toUpperCase()+quality.slice(1);
 document.querySelectorAll('[data-quality]').forEach(el=>{
  const on=el.dataset.quality===quality;
  if(el.getAttribute('role')==='menuitemradio')el.setAttribute('aria-checked',String(on));
  else if(el.hasAttribute('aria-pressed'))el.setAttribute('aria-pressed',String(on));
 });
}
function setQuality(q,showNote=true){
 if(q!=='high'&&q!=='medium'&&q!=='low')return;
 quality=q;slow=0;
 try{localStorage.setItem('rc_quality',q);}catch{}
 syncQualityUI();
 if(world){world.setQuality(q);schedule();}
 if(qualityMenu)qualityMenu.hidden=true;
 if(qualityBtn)qualityBtn.setAttribute('aria-expanded','false');
 if(lagTip)lagTip.hidden=true;
 lagShown=false;
 if(showNote){
  const labels={high:'Graphics set to High (original quality)',medium:'Graphics set to Medium (balanced)',low:'Graphics set to Low (smooth mode)'};
  notify(labels[q],2600);
 }
}
syncQualityUI();
if(qualityBtn&&qualityMenu){
 qualityBtn.onclick=e=>{
  e.stopPropagation();
  const open=qualityMenu.hidden;
  qualityMenu.hidden=!open;
  qualityBtn.setAttribute('aria-expanded',String(open));
 };
 document.addEventListener('click',e=>{
  if(!qualityMenu.hidden&&!qualityMenu.contains(e.target)&&e.target!==qualityBtn){
   qualityMenu.hidden=true;qualityBtn.setAttribute('aria-expanded','false');
  }
 });
}
document.querySelectorAll('[data-quality]').forEach(el=>{
 el.addEventListener('click',e=>{
  e.stopPropagation();
  setQuality(el.dataset.quality);
 });
});
if($('lagDismiss'))$('lagDismiss').onclick=()=>{lagDismissed=true;if(lagTip)lagTip.hidden=true;};
async function prepare(){
 if(world||failed||live)return;live=true;
 startTips();
 updateLoader({stage:'shaders',progress:0.03,loaded:0,total:0,label:'Preparing moonlight shaders…'});
 try{
  world=await openWorld($('model'),updateLoader,quality);
  ready=true;follow.hidden=true;
  if(mode==='explore')notify('');
  if(world.software&&mode==='home')return;
  schedule();
 }catch(e){console.warn('Using pre-rendered angles.',e.message);fallback();}
}
function schedule(){
 if(!raf&&world&&!failed&&mode!=='film'&&!document.hidden&&!(mode==='home'&&world.software))raf=requestAnimationFrame(draw);
}
function draw(now){
 raf=0;
 if(failed||mode==='film'||document.hidden)return;
 const gap=now-lastFrame;
 const moving=following||!!ride||cam.some((v,i)=>Math.abs(v-goal[i])>.023);
 if(gap<(world.software?82:moving||pointers.size?15:31)){schedule();return;}
 if(gap>55&&gap<760&&!world.software&&++slow%8===0){
  if(quality==='high'){
   if(!lagDismissed&&!lagShown&&lagTip&&loader?.classList.contains('done')){
    lagShown=true;lagTip.hidden=false;
   }
  }else if(quality==='medium'){
   world.reduce();
   if(!lagDismissed&&!lagShown&&lagTip&&loader?.classList.contains('done')){
    lagShown=true;$('lagTipText').textContent='Still lagging? Try Low graphics for smoother playback:';
    lagTip.hidden=false;
   }
  }else{
   world.reduce();
  }
 }
 lastFrame=now;
 elapsed+=Math.min(gap*.001,.095);
 let p=cam;
 if(mode==='home'){
  if(reduced.matches)return;
  p=homePose();p[0]+=Math.sin(elapsed*.19)*3.8;p[1]+=Math.sin(elapsed*.29)*.57;
 }else if(following){
  tourStep();p=cam;
 }else if(ride){
  const delta=elapsed-ride.begin;
  cam=ride.path.at(delta);p=cam;
  if(delta>=ride.path.duration)ride=null;
 }else{
  let k=reduced.matches?1:1-Math.exp(-Math.min(gap,110)*.013);
  cam=cam.map((x,i)=>x+(goal[i]-x)*k);
  p=cam;
 }
 try{
  const time=moment();
  // A replay uses the same breathing, weight shift and eye timing on every
  // visit. Preserve the paused frame when exploring a moment from the film.
  // Finish a gesture once, then let water, grass, cloth and breathing
  // carry on. The pond drifts within a bounded stretch near its ducklings.
  let clock=mode==='explore'&&(following||playMoment||hasBookmark)?time:elapsed+at;
  // After a takeover the story clock remains bookmarked. Keep the breeze,
  // breaths and water alive without drifting away from a swimming subject.
  if(mode==='explore'&&hasBookmark&&!following&&!playMoment&&!reduced.matches){
   const dt=Math.max(0,elapsed-pausedAt);
   clock+=phase===3?1.5*Math.sin(dt*.52):dt;
  }
  if(mode==='explore'&&playMoment&&(!ride||ride.reset)&&!reduced.matches){
    const [first,last,rate]=excerpts[phase];
    const extra=Math.max(0,elapsed-sceneStart-.38-(last-first)/rate);
    clock+=phase===3?1.64*Math.sin(extra*.38):extra;
  }
  const sky=ride&&!ride.reset?{from:ride.hold,to:excerpts[phase][0],weight:clamp(.5+(elapsed-ride.begin-ride.path.change)*1.47,0,1)}:null;
  world.render(time,p,clock,!!pointers.size||moving,sky);
  $('model').classList.add('ready');
  map(p,$('model').width/$('model').height);
 }catch(e){fallback();return;}
 if(!reduced.matches||moving)schedule();
}
function explore(fromFilm=false){
 const t=fromFilm?player.time():evening;
 if(mode==='explore')return;
 hasBookmark=fromFilm&&t>cutIn&&t<duration;
 const toFilm=$('returnLabel');if(toFilm)toFilm.textContent=hasBookmark?'Resume film':'Watch film';
 at=t;phase=phaseForFilm(at);playMoment=false;sceneStart=elapsed;pausedAt=elapsed;focused=fromFilm;
 change('explore');
 cam=fromFilm?(innerWidth/innerHeight<.86?upright(t):view(t)):homePose();

 goal=cam.slice();mark();flatZoom=1;px=py=0;
 if(failed){preview();return;}
 if(!ready){prepare();}
 schedule();
}
function tilt(dx,dy){
 release();
 if(failed){
  if(flatZoom>1.05){px+=dx;py+=dy;}
  else if(Math.abs(dx)>.05){focused=false;cam[0]-=dx*230/stage.clientWidth;}
  goal=cam.slice();preview();return;
 }
 focused=false;goal[0]-=dx*217/stage.clientWidth;
 goal[1]=clamp(goal[1]+dy*105/stage.clientHeight,4,74);
 schedule();
}
function zoom(ratio){
 release();
 if(failed){flatZoom=clamp(flatZoom*ratio,1,3.06);preview();return;}
 focused=false;goal[2]=clamp(goal[2]/ratio,Math.max(.93,3.35/goal[6]),178);
 schedule();
}
function pan(dx,dy){
 release();
 if(failed)return tilt(dx,dy);
 focused=false;const d=goal[0]*Math.PI/180,q=goal[2]/stage.clientWidth;
 goal[3]=clamp(goal[3]-q*(dx*Math.cos(d)+dy*Math.sin(d)),-33,33);
 goal[4]=clamp(goal[4]+q*(-dx*Math.sin(d)+dy*Math.cos(d)),-16,36);
 schedule();
}
function film(){explore();}
function toggle(){if(!player.running())film(true);else{player.pause();playback();}}
$('about').onclick=()=>$('credits').showModal();
$('credits').onclick=e=>{if(e.target===$('credits'))$('credits').close();};
$('dismiss').onclick=()=>$('credits').close();
if($('creditExplore'))$('creditExplore').onclick=()=>{$('credits').close();explore();};
$('explore').disabled=false;
$('explore').onclick=()=>explore();
$('brand').onclick=$('exit').onclick=goHome;
$('volume').onclick=()=>{choice=true;muted=!muted;audio();};
$('fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('No fullscreen');}
 catch{notify('Full screen unavailable in this browser.');}
};
document.addEventListener('fullscreenchange',()=>icon($('fullscreen'),document.fullscreenElement?'collapse':'full',document.fullscreenElement?'Leave fullscreen':'Enter fullscreen'));
$('in').onclick=()=>zoom(1.29);$('out').onclick=()=>zoom(1/1.29);
$('resetView').onclick=()=>resetCam(false);
if($('toggle'))$('toggle').onclick=toggle;
body.addEventListener('pointermove',e=>{if(mode==='film'&&e.pointerType!=='touch')chrome();});
stage.addEventListener('pointerdown',e=>{
 if(mode==='film')return;
 if(mode==='home')explore();
 if(following)freeOrbit();
 clearPlaces();feedback(e.clientX,e.clientY);
 pointers.set(e.pointerId,[e.clientX,e.clientY]);stage.setPointerCapture(e.pointerId);
 stage.classList.add('dragging');
});
function pair(){
 const [a,b]=[...pointers.values()];if(!b)return null;
 return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])*.5,(a[1]+b[1])*.5];
}
stage.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 if(pointers.size===1)feedback(e.clientX,e.clientY);else touch.classList.remove('pressed');
 const before=pair(),[x,y]=pointers.get(e.pointerId);
 pointers.set(e.pointerId,[e.clientX,e.clientY]);const after=pair();
 if(after&&before&&after[0]>0&&before[0]>0){zoom(after[0]/before[0]);pan(after[1]-before[1],after[2]-before[2]);}
 else if(e.shiftKey||e.buttons===2)pan(e.clientX-x,e.clientY-y);
 else tilt(e.clientX-x,e.clientY-y);
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{
 if(!pointers.delete(e.pointerId)||pointers.size)return;
 stage.classList.remove('dragging');touch.classList.remove('pressed');
 if(failed)flatMap();else schedule();
});
stage.addEventListener('wheel',e=>{if(mode==='film')return;e.preventDefault();if(mode==='home')explore();zoom(Math.exp(-.00136*e.deltaY));},{passive:false});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('dblclick',()=>resetCam(false));
$('model').addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
document.addEventListener('keydown',e=>{
 if($('credits').open)return;
 const k=e.key;
 if(k==='Escape'){goHome();return;}
 if(e.target.matches('button,input'))return;
 if(k===' '){e.preventDefault();if(mode==='home')explore();return;}
 if(k.toLowerCase()==='m')$('volume').click();
 if(k.toLowerCase()==='f')$('fullscreen').click();
 if(mode==='film'){
  if(k==='ArrowRight'||k==='ArrowLeft'){player.seek(transport.time()+(k==='ArrowRight'?5:-5));chrome();}
 }else if(k.startsWith('Arrow')||['+','-','='].includes(k)){
  e.preventDefault();if(mode==='home')explore();
  if(k==='+'||k==='=')zoom(1.2);else if(k==='-')zoom(1/1.2);
  else tilt(k==='ArrowLeft'?32:k==='ArrowRight'?-32:0,k==='ArrowUp'?32:k==='ArrowDown'?-32:0);
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){ambience.stop();visits.stop();}
 else{audio();schedule();}
});
window.addEventListener('resize',()=>{world?.resize();if(mode==='home')cam=homePose();else if(mode==='explore'&&playMoment&&focused)resetCam(true);if(failed)preview();schedule();});
window.addEventListener('pagehide',e=>{stopTips();ambience.stop();visits.stop();if(!e.persisted){cancelAnimationFrame(raf);player.dispose();visits.dispose();world?.dispose();}});
if(!navigator.connection?.saveData)prepare();
else if(loader)loader.classList.add('done');
