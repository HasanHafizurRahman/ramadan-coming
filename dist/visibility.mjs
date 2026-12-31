// Keep the artist's draw order and the original 20 byte vertex stream.
// Reject only whole groups, leaving space for the entire motion envelope.
// The same model is used on the water side of the reflection plane.
const always=()=>true;
function lifetime(g){
 if(g===5)return t=>t>=28.39&&t<69.75;
 if(g===6)return t=>t>=28.39&&t<47.5;
 if(g>=11&&g<=24)return t=>t>=34&&t<=55.421;
 if(g===40||g>=238)return t=>t>=37&&t<=74.901;
 if(g===41||g>=210&&g<238)return t=>t>=55.5&&t<=75;
 if(g>=50&&g<63)return t=>t>=17&&t<=75;
 if(g===140||g>=75&&g<=78)return t=>t>=0&&t<18.961;
 if(g===79||g===178||g===179)return t=>t>=19.159&&t<31.521;
 if(g>=86&&g<=91)return t=>t>=37&&t<=46;
 if(g===99)return t=>t>=52&&t<=59;
 if(g>=123&&g<=131)return t=>t>=27&&t<=52.701;
 if(g===132||g===133)return t=>t>=52.759&&t<56.5;
 if(g===134||g>=168&&g<=172)return t=>t>=37&&t<=48||t>=71.5&&t<75;
 if(g===135||g===136)return t=>t>=35.399&&t<44;
 if(g===137)return t=>t>=29.829&&t<37.001;
 if(g===142||g===153)return t=>t>=71.5&&t<75;
 if(g===143||g===144)return t=>t>=56.5&&t<59||t>=71.5&&t<75;
 if(g===145||g===146)return t=>t>=55.439&&t<=75;
 if(g>=147&&g<=149||g===177)return t=>t>=59&&t<71.5;
 if(g>=150&&g<=152||g===176)return t=>t>=37&&t<=75;
 if(g>=154&&g<=167)return t=>t>=48.75&&t<=50.231;
 if(g>=173&&g<=175)return t=>t>=44&&t<=53;
 if(g>=180&&g<210)return t=>t>=75;
 return always;
}
function margin(g){
 if(!g)return .62;
 if(g>=180)return g<210?2.2:1.25;
 if(g>=11&&g<=24)return 5.1;
 if(g>=123&&g<=131)return 3.8;
 if(g===132||g===135||g===99)return 7.4;
 if(g===40||g===41||g===75||g===79||g===146||g>=150&&g<=167)return 1.44;
 if(g>=76&&g<=78||g===178||g===179||g===133||g===136||g>=142&&g<=145)return 1.58;
 if(g>=147&&g<=149)return 3.72;
 return Infinity;
}
export function sceneBatches(bin){
 const [,n,count,coarse]=new Uint32Array(bin,0,4);
 const v=new Int16Array(bin,16,10*n),ix=new Uint32Array(bin,16+n*20,count);
 const spans=[];
 const inv=1/780;
 for(let k=0;k<count;){
  const first=10*ix[k];
  const gMask=v[first+3]&65280;
  const g=gMask>>>8;
  const limit=Math.min(k+(g?18000:864),k<coarse?coarse:count);
  let x0=v[first],y0=v[first+1],z0=v[first+2];
  let x1=x0,y1=y0,z1=z0;
  let i=k+1;
  for(;i<limit;i++){
   const l=10*ix[i];
   if((v[l+3]&65280)!==gMask)break;
   const x=v[l],y=v[l+1],z=v[l+2];
   if(x<x0)x0=x;else if(x>x1)x1=x;
   if(y<y0)y0=y;else if(y>y1)y1=y;
   if(z<z0)z0=z;else if(z>z1)z1=z;
  }
  const pad=margin(g);
  const hx=(x1-x0)*0.5*inv,hy=(y1-y0)*0.5*inv,hz=(z1-z0)*0.5*inv;
  spans.push({end:i,live:lifetime(g),x:(x0+x1)*0.5*inv,y:(y0+y1)*0.5*inv,z:(z0+z1)*0.5*inv,
   dx:hx+pad,dy:hy+pad,dz:hz+pad});
  k=i;
 }
 return (camera,limit,mirror,draw)=>{
   const sides=[];
   for(const [index,lens] of [[8,16],[12,17]]){
    for(const sign of [1,-1]){
     const d=sign*2*camera[lens];
     const x=camera[4]+d*camera[index],y=camera[5]+d*camera[index+1],z=camera[6]+d*camera[index+2];
     sides.push({x,y,z:mirror?-z:z,w:x*camera[0]+y*camera[1]+z*camera[2]});
    }
   }
   let start=0,end=0;
   for(let j=0;j<spans.length;j++){
    const o=spans[j];
    if(o.end>limit)break;
    let visible=o.live(camera[3]);
    if(visible&&o.dx!==Infinity)for(let i=0;i<4;i++){
      const {x,y,z,w}=sides[i];
      if(x*o.x+y*o.y+z*o.z+Math.abs(x)*o.dx+Math.abs(y)*o.dy+Math.abs(z)*o.dz<w){
        visible=false;break;
      }
    }
    if(visible)end=o.end;
    else if(o.end-end>4704){
      // Batch short gaps. A little overdraw is cheaper than numerous tiny draws.
      if(end>start)draw(end-start,start);
      start=end=o.end;
    }
   }
   if(end>start)draw(end-start,start);
 };
}
