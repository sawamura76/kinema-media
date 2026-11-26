import { useEffect, useSyncExternalStore } from 'react';
import { getSetting, setSetting } from '../metadata/api';
import { musicPathKey } from './path';
import type { MusicTrack } from './api';
export interface MusicPlaylist { id:string; name:string; createdAt:number; paths:string[] }
const KEY='music_playlists_v1';
let value:MusicPlaylist[]=[];
let loading:Promise<void>|null=null;
let writes=Promise.resolve();
const listeners=new Set<()=>void>();
const emit=()=>listeners.forEach((listener)=>listener());
export function parseMusicPlaylists(raw:string|null):MusicPlaylist[]{
 if(!raw)return [];
 const data:unknown=JSON.parse(raw);
 if(!Array.isArray(data))throw new Error('Invalid saved music playlists');
 const valid=data.filter((item):item is MusicPlaylist=>!!item&&typeof item.id==='string'&&typeof item.name==='string'&&typeof item.createdAt==='number'&&Number.isFinite(item.createdAt)&&Array.isArray(item.paths)&&item.paths.every((path:unknown)=>typeof path==='string'));
 if(valid.length!==data.length)throw new Error('Invalid saved music playlist entry');
 return valid;
}
export function loadMusicPlaylists(){
 loading??=getSetting(KEY).then((raw)=>{value=parseMusicPlaylists(raw);emit();}).catch((error)=>{loading=null;throw error;});return loading;
}
function change(update:(current:MusicPlaylist[])=>MusicPlaylist[]){
 const next=writes.then(async()=>{await loadMusicPlaylists();const updated=update(value);await setSetting(KEY,JSON.stringify(updated));value=updated;emit();});
 writes=next.catch(()=>{});return next;
}
export function saveMusicPlaylist(name:string,tracks:MusicTrack[]){
 const trimmed=name.trim();if(!trimmed)return Promise.reject(new Error('Enter a playlist name.'));
 if(!tracks.length)return Promise.reject(new Error('The queue is empty.'));
 const playlist:MusicPlaylist={id:crypto.randomUUID(),name:trimmed.slice(0,120),createdAt:Date.now(),paths:tracks.map((track)=>track.path)};
 return change((current)=>[...current,playlist]).then(()=>playlist);
}
export function updateMusicPlaylist(id:string,tracks:MusicTrack[]){
 return change((current)=>{if(!current.some((item)=>item.id===id))throw new Error('This playlist no longer exists. Use Save as to create a new one.');return current.map((item)=>item.id===id?{...item,paths:tracks.map((track)=>track.path)}:item);});
}
export function renameMusicPlaylist(id:string,name:string){
 const trimmed=name.trim();if(!trimmed)return Promise.reject(new Error('Enter a playlist name.'));
 return change((current)=>{if(!current.some((item)=>item.id===id))throw new Error('This playlist no longer exists.');return current.map((item)=>item.id===id?{...item,name:trimmed.slice(0,120)}:item);});
}
export const deleteMusicPlaylist=(id:string)=>change((current)=>current.filter((item)=>item.id!==id));
export function playlistTracks(playlist:MusicPlaylist,tracks:MusicTrack[]){const byPath=new Map(tracks.filter((track)=>!track.missing).map((track)=>[musicPathKey(track.path),track]));return playlist.paths.flatMap((path)=>{const track=byPath.get(musicPathKey(path));return track?[track]:[];});}
export function playlistArt(tracks:MusicTrack[]):(string|null)[]{
 const artists=new Set<string>(),covers:string[]=[];
 for(const track of tracks){const artist=(track.album_artist||track.artist).normalize('NFC').toLocaleLowerCase();if(!track.artwork||artists.has(artist)||covers.includes(track.artwork))continue;artists.add(artist);covers.push(track.artwork);if(covers.length===4)break;}
 if(covers.length<4)for(const track of tracks){if(track.artwork&&!covers.includes(track.artwork))covers.push(track.artwork);if(covers.length===4)break;}
 return Array.from({length:4},(_,index)=>covers.length?covers[index%covers.length]:null);
}
export function useMusicPlaylists(){
 const playlists=useSyncExternalStore((listener)=>{listeners.add(listener);return()=>{listeners.delete(listener);};},()=>value);
 useEffect(()=>{void loadMusicPlaylists().catch(console.warn);},[]);return playlists;
}
