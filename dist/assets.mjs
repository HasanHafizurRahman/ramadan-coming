// Share the entry script's release key across the scene, shaders, angles and
// video. Local modules and the native renderer still use the unversioned files.
const revision=new URL(import.meta.url).searchParams.get('v');
export function asset(path){
 return revision?path+'?v='+encodeURIComponent(revision):path;
}

// Select a complete camera pass when playback starts. Both cuts use the
// same 24 fps clock, so a paused bookmark works in either orientation.
export function filmAsset(){
 const portrait=typeof innerWidth==='number' && innerWidth/innerHeight<.86;
 return asset(portrait?'./film-portrait.mp4':'./film.mp4');
}
