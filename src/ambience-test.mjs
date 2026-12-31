import {strict as assert} from 'node:assert';
import {soundscape,locationTrack} from '../dist/ambience.mjs';
const cls=[],ticks=new Map();let id=0,failures=0;
class Deck{
 constructor(){cls.push(this);}
 volume=1;paused=true;muted=true;
 getAttribute(k){return this[k];}
 play(){this.paused=false;return new Promise((ok,fail)=>{this.ok=ok;this.fail=fail;});}
 pause(){this.paused=true;}
}
const first=new Deck();first.src='./night.m4a';
const scene=soundscape(first,()=>new Deck(),f=>{ticks.set(++id,f);return id;},n=>ticks.delete(n),()=>failures++);
async function render(t){await Promise.resolve();for(const [k,f] of [...ticks]){ticks.delete(k);f(t);}}
assert.deepEqual(Array.from({length:12},(_,i)=>locationTrack('explore',i,null)),['night','kitchen','river','pond','field','lane','market','courtyard','lane','market','river','courtyard']);
assert.equal(locationTrack('explore',0,61),'river');
assert.equal(locationTrack('explore',1,7),'night');
scene.play('night');first.ok();await render(0);await render(400);
assert.equal(first.volume,.63);
scene.play('pond');const second=cls[1];assert.equal(second.volume,0);
assert(!first.paused);second.ok();await render(501);await render(921);
assert(Math.abs(Math.hypot(first.volume,second.volume)-.63)<.0001);
scene.play('night');first.ok();await render(942);await render(2010);
assert(second.paused&&second.muted&&!first.paused);
scene.play('lane');const old=second.fail;
scene.play('market');old(Error('stale'));await render(3000);assert.equal(failures,0);
assert.equal(cls.length,2);
scene.stop();second.ok();await render(4000);assert(cls.every(a=>a.paused&&a.muted&&a.volume===0));
scene.play('pond');cls.find(x=>!x.paused).fail(Error('blocked'));await render(5555);await render(5666);
assert.equal(failures,1);assert.equal(ticks.size,0);
console.log('Eight ambience beds, bookmark, fade, rapid changes, failure and stop checks passed');
