// Reconstruct triangle indices in-place. Only the web package uses deltas.
// The native renderer and previous projects retain their original header.
export function restoreMesh(data){
 const u=data instanceof ArrayBuffer?new Uint8Array(data):data;
 const head=new DataView(u.buffer,u.byteOffset,u.byteLength);
 const magic=head.getUint32(0,true);
 if(magic===0x4e4f4449)return data;
 const n=head.getUint32(4,true),k=head.getUint32(8,true),offset=16+n*20;
 if(magic!==0x42444931||offset+4*k!==u.byteLength||k%3)throw Error('Invalid model length or version');
 const ix=new Uint32Array(u.buffer,u.byteOffset+offset,k);
 let current=0;
 for(let i=0;i<k;i++)ix[i]=current=(current+ix[i])>>>0;
 head.setUint32(0,0x4e4f4449,true);
 return data;
}
