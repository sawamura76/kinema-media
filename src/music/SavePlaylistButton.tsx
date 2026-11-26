import {useEffect,useState} from 'react';
import FocusButton from '../ui/FocusButton';
import FocusInput from '../ui/FocusInput';
import FocusGroup from '../ui/FocusGroup';
import {FocusScreen} from '../ui/focusEngine';
import {useLanding} from '../ui/focusStore';
import {returnFocusTo} from '../ui/focus';
import type {MusicTrack} from './api';
import {saveMusicPlaylist} from './playlists';
export default function SavePlaylistButton({tracks}:{tracks:MusicTrack[]}){
 const [open,setOpen]=useState(false),[name,setName]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState('');
 const close=()=>{if(busy)return;setOpen(false);returnFocusTo('music-save-playlist');};
 useEffect(()=>{if(!open)return;const back=(event:KeyboardEvent)=>{if(['Escape','Backspace','BrowserBack'].includes(event.key)&&!(event.target instanceof HTMLInputElement&&event.key==='Backspace')){event.preventDefault();event.stopImmediatePropagation();if(!busy){setOpen(false);returnFocusTo('music-save-playlist');}}};window.addEventListener('keydown',back,true);return()=>window.removeEventListener('keydown',back,true);},[open,busy]);
 return <><FocusButton focusKey="music-save-playlist" disabled={!tracks.length} onSelect={()=>{setName('');setError('');setSaved('');setOpen(true);}}>Save queue as playlist</FocusButton>{saved&&<span role="status">{saved}</span>}
 {open&&<FocusScreen><div className="leave-backdrop"><section role="dialog" aria-modal="true" aria-label="Save queue as playlist" className="leave music-save-playlist"><NameLanding/><h2>Save queue as playlist</h2><p>{tracks.length} tracks, in queue order.</p><label>Playlist name<FocusInput focusKey="playlist-name" value={name} onChange={(value)=>setName(value.slice(0,120))}/></label>{error&&<p role="alert" className="music-error">{error}</p>}<FocusGroup kind="row" className="music-actions"><FocusButton disabled={busy} onSelect={close}>Cancel</FocusButton><FocusButton disabled={busy||!name.trim()} onSelect={()=>{setBusy(true);void saveMusicPlaylist(name,tracks).then(()=>{setSaved(`Saved playlist: ${name.trim()}`);setOpen(false);returnFocusTo('music-save-playlist');}).catch((reason)=>setError(String(reason))).finally(()=>setBusy(false));}}>Save</FocusButton></FocusGroup></section></div></FocusScreen>}</>;
}
function NameLanding(){useLanding('playlist-name');return null;}
