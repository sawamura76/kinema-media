import type {MusicTrack} from './api';
import type {Repeat} from './model';
import {musicPathKey} from './path';
export const MUSIC_SESSION_KEY='kinema.media.musicSession.v1';
export interface SavedMusicSession {paths:string[];index:number;position:number;duration:number;repeat:Repeat;playlistId:string|null;active:boolean}
export function readMusicSession(raw:string|null):SavedMusicSession|null {
 try {const s=JSON.parse(raw??'null');if(!s||!Array.isArray(s.paths)||!s.paths.length||s.paths.length>100000||!s.paths.every((p:unknown)=>typeof p==='string'&&p.length>0&&p.length<=32768))return null;
 return {paths:s.paths,duration:typeof s.duration==='number'&&Number.isFinite(s.duration)?Math.max(0,s.duration):0,index:typeof s.index==='number'&&Number.isFinite(s.index)?Math.max(0,Math.min(s.paths.length-1,Math.floor(s.index))):0,position:typeof s.position==='number'&&Number.isFinite(s.position)?Math.max(0,s.position):0,repeat:['off','all','one'].includes(s.repeat)?s.repeat:'off',playlistId:typeof s.playlistId==='string'?s.playlistId:null,active:s.active===true};}catch{return null;}
}
export function restoreMusicSession(saved:SavedMusicSession,tracks:MusicTrack[]){
 const map=new Map(tracks.map(t=>[musicPathKey(t.path),t])),queue=saved.paths.flatMap(path=>{const t=map.get(musicPathKey(path));return t?[t]:[];});if(!queue.length)return null;
 const selected=musicPathKey(saved.paths[saved.index]);let index=queue.findIndex(t=>musicPathKey(t.path)===selected);
 // Preserve duplicate entries and the selected occurrence in the queue.
 if(index>=0)index=saved.paths.slice(0,saved.index).filter(p=>map.has(musicPathKey(p))).length;else index=Math.min(saved.index,queue.length-1);
 const same=musicPathKey(queue[index].path)===selected,duration=same&&saved.duration>0?saved.duration:queue[index].duration;
 return {queue,index,position:same?Math.min(saved.position,Math.max(0,duration-.5)):0,duration,repeat:saved.repeat,playlistId:saved.playlistId,active:saved.active&&!queue[index].missing,paused:true,loading:false,error:null};
}
export function saveMusicSession(state:{queue:MusicTrack[];index:number;position:number;duration:number;repeat:Repeat;playlistId:string|null;active:boolean},storage:Pick<Storage,'setItem'|'removeItem'>=localStorage){
 try {if(!state.queue.length){storage.removeItem(MUSIC_SESSION_KEY);return;}storage.setItem(MUSIC_SESSION_KEY,JSON.stringify({paths:state.queue.map(t=>t.path),index:state.index,position:state.position,duration:state.duration,repeat:state.repeat,playlistId:state.playlistId,active:state.active}));}catch(e){console.warn('music: could not save the current queue',e);}
}
