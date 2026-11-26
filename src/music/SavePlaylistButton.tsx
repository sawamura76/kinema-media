import {useEffect,useState} from 'react';
import FocusButton from '../ui/FocusButton';
import FocusInput from '../ui/FocusInput';
import FocusGroup from '../ui/FocusGroup';
import {FocusScreen} from '../ui/focusEngine';
import {useLanding} from '../ui/focusStore';
import {returnFocusTo} from '../ui/focus';
import type {MusicPlayer} from './useMusicPlayer';
import {saveMusicPlaylist,updateMusicPlaylist,useMusicPlaylists} from './playlists';
export default function SavePlaylistButton({player}:{player:MusicPlayer}){
 const tracks=player.queue;const playlists=useMusicPlaylists();const current=playlists.find((item)=>item.id===player.playlistId);
 const [open,setOpen]=useState(false),[name,setName]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState('');
 const close=()=>{if(busy)return;setOpen(false);returnFocusTo('music-save-playlist');};
 useEffect(()=>{if(!open)return;const back=(event:KeyboardEvent)=>{if(['Escape','Backspace','BrowserBack'].includes(event.key)&&!(event.target instanceof HTMLInputElement&&event.key==='Backspace')){event.preventDefault();event.stopImmediatePropagation();if(!busy){setOpen(false);returnFocusTo('music-save-playlist');}}};window.addEventListener('keydown',back,true);return()=>window.removeEventListener('keydown',back,true);},[open,busy]);
 return <>{current&&<span className="muted">Playlist: {current.name}</span>}<FocusButton focusKey="music-save-playlist" disabled={!tracks.length||busy} onSelect={()=>{setError('');setSaved('');if(!current){setName('');setOpen(true);return;}setBusy(true);void updateMusicPlaylist(current.id,tracks).then(()=>setSaved(`Saved playlist: ${current.name}`)).catch((reason)=>setError(String(reason))).finally(()=>setBusy(false));}}>Save</FocusButton><FocusButton disabled={!tracks.length||busy} onSelect={()=>{setName(current?.name??'');setError('');setSaved('');setOpen(true);}}>Save as</FocusButton>{saved&&<span role="status">{saved}</span>}{error&&!open&&<span role="alert" className="music-error">{error}</span>}
 {open&&<FocusScreen><div className="leave-backdrop"><section role="dialog" aria-modal="true" aria-label="Save queue as playlist" className="leave music-save-playlist"><NameLanding/><h2>Save queue as playlist</h2><p>{tracks.length} tracks, in queue order.</p><label>Playlist name<FocusInput focusKey="playlist-name" value={name} onChange={(value)=>setName(value.slice(0,120))}/></label>{error&&<p role="alert" className="music-error">{error}</p>}<FocusGroup kind="row" className="music-actions"><FocusButton disabled={busy} onSelect={close}>Cancel</FocusButton><FocusButton disabled={busy||!name.trim()} onSelect={()=>{setBusy(true);void saveMusicPlaylist(name,tracks).then((playlist)=>{player.setQueuePlaylist(playlist.id);setSaved(`Saved playlist: ${name.trim()}`);setOpen(false);returnFocusTo('music-save-playlist');}).catch((reason)=>setError(String(reason))).finally(()=>setBusy(false));}}>Save</FocusButton></FocusGroup></section></div></FocusScreen>}</>;
}
function NameLanding(){useLanding('playlist-name');return null;}
