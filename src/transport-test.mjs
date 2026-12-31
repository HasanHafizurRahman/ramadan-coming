import {strict as assert} from 'node:assert';
import {createTransport} from '../dist/transport.mjs';

class Movie extends EventTarget{
 paused=true; currentTime=0; readyState=0; error=null;
 seekable={length:0};
 load(){this.currentTime=0;this.readyState=0;this.paused=true;this.error=null;}
 prepared(full){
  this.readyState=1;
  this.seekable={length:1,start:()=>0,end:()=>full?93:0};
  this.dispatchEvent(new Event('loadedmetadata'));
 }
 pause(){this.paused=true;}
 async play(){this.paused=false;}
}
const pending=[];
globalThis.fetch=(url,{signal})=>new Promise((resolve,reject)=>{
 pending.push({url,resolve,signal});
 signal.addEventListener('abort',()=>reject(signal.reason));
});
async function complete(){
 const item=pending.shift();
 item.resolve({ok:true,blob:async()=>new Blob(['test'])});
 await new Promise(done=>setImmediate(done));
}
const movie=new Movie();
let display=0;
const controller=createTransport(movie,{duration:93,progress:t=>display=t,loading:()=>{},blocked:assert.fail,failed:assert.fail});
controller.select('wide',0,true);
assert.equal(movie.src,'wide');assert.equal(movie.paused,false);
movie.prepared(false);
movie.currentTime=4.6;
controller.seek(41.5);
controller.seek(55.6);
movie.dispatchEvent(new Event('timeupdate'));
assert.equal(display,55.6);assert.equal(pending.length,1);
assert.equal(movie.paused,true);assert.equal(controller.running(),true);
await complete();movie.prepared(true);
assert.equal(movie.currentTime,55.6);assert.equal(movie.paused,false);
const wide=movie.src;
controller.pause();
controller.select('alternate',controller.time(),controller.running());
assert.equal(pending[0].url,'alternate');
controller.select('wide',controller.time(),controller.running());
assert.equal(pending.shift().signal.aborted,true);
movie.prepared(true);assert.equal(movie.src,wide);assert.equal(movie.currentTime,55.6);
controller.select('alternate',controller.time(),controller.running());
await complete();movie.prepared(true);
assert.equal(movie.paused,true);assert.equal(movie.currentTime,55.6);
controller.seek(14.85);assert.equal(movie.currentTime,14.85);
controller.select('wide',14.85,true);movie.prepared(true);
assert.equal(movie.src,wide);assert.equal(movie.paused,false);assert.equal(movie.currentTime,14.85);
controller.pause();controller.select('wide',0,true);
assert.equal(movie.currentTime,0);assert.equal(movie.paused,false);
assert.equal(pending.length,0);
controller.dispose();
console.log('Checked progressive play, pending seeks, pause, source changes, cancellation and replay.');
