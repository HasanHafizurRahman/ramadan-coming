// Share the entry script's release key across the scene, shaders, angles and
// video. Local modules and the native renderer still use the unversioned files.
const revision=new URL(import.meta.url).searchParams.get('v');
export function asset(path){
 return revision?path+'?v='+encodeURIComponent(revision):path;
}
