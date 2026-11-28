import {useEffect,useSyncExternalStore} from 'react';
import {getSetting,setSetting} from '../metadata/api';
export type MusicFavoriteKind='artist'|'album'|'song';
export interface MusicFavorite{kind:MusicFavoriteKind;key:string}
const KEY='music_favorites_v1',listeners=new Set<()=>void>();
let value:MusicFavorite[]=[],loading:Promise<void>|null=null,writes=Promise.resolve();
export const artistFavoriteKey=(name:string)=>name.normalize('NFC').trim().toLocaleLowerCase();
export function parseMusicFavorites(raw:string|null):MusicFavorite[]{if(!raw)return [];const data:unknown=JSON.parse(raw);if(!Array.isArray(data)||data.some(x=>!x||!['artist','album','song'].includes(x.kind)||typeof x.key!=='string'||!x.key))throw new Error('Invalid saved music favorites');const seen=new Set<string>();return data.filter(x=>{const key=JSON.stringify([x.kind,x.key]);if(seen.has(key))return false;seen.add(key);return true;});}
const emit=()=>listeners.forEach(fn=>fn());
export function loadMusicFavorites(){loading??=getSetting(KEY).then(raw=>{value=parseMusicFavorites(raw);emit();}).catch(error=>{loading=null;throw error;});return loading;}
export function toggleMusicFavorite(kind:MusicFavoriteKind,key:string){const next=writes.then(async()=>{await loadMusicFavorites();const found=value.some(x=>x.kind===kind&&x.key===key),updated=found?value.filter(x=>x.kind!==kind||x.key!==key):[...value,{kind,key}];await setSetting(KEY,JSON.stringify(updated));value=updated;emit();});writes=next.catch(()=>{});return next;}
export function useMusicFavorites(){const favorites=useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>value);useEffect(()=>{void loadMusicFavorites().catch(console.warn);},[]);return favorites;}
