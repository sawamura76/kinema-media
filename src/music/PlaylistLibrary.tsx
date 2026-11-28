import LibraryHeader from '../ui/LibraryHeader';
import {useEffect,useState,type ReactNode} from 'react';
import FocusInput from '../ui/FocusInput';
import FocusButton from '../ui/FocusButton';
import FocusGroup from '../ui/FocusGroup';
import TileGrid from '../ui/TileGrid';
import ConfirmButton from '../ui/ConfirmButton';
import type {MusicTrack} from './api';
import type {MusicPlayer} from './useMusicPlayer';
import {deleteMusicPlaylist,renameMusicPlaylist,playlistTracks,useMusicPlaylists} from './playlists';
import {toggleMusicQueue,useMusicQueueOpen} from './queuePanelState';
import LibraryIcon from '../ui/LibraryIcon';
import PlaylistCover from './PlaylistCover';
export default function PlaylistLibrary({selected,onSelect,onClose,toggle,tracks,player,renderTracks}:{selected:string;onSelect:(id:string)=>void;onClose:()=>void;toggle:ReactNode;tracks:MusicTrack[];player:MusicPlayer;renderTracks:(tracks:MusicTrack[],playlistId:string)=>ReactNode}){
 const queueOpen=useMusicQueueOpen();
 const playlists=useMusicPlaylists();const [sort,setSort]=useState(()=>localStorage.getItem('kinema.playlists.sort')==='az'?'az':'created');
 const [error,setError]=useState('');const [managing,setManaging]=useState(false),[editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState(''),[busy,setBusy]=useState(false);
 const playlist=playlists.find((item)=>item.id===selected);
 useEffect(()=>{const back=(event:KeyboardEvent)=>{if(['Escape','Backspace','BrowserBack'].includes(event.key)&&!document.querySelector('[role=dialog],.music-queue-panel')){event.preventDefault();event.stopImmediatePropagation();if(editing)setEditing(null);else if(managing)setManaging(false);else if(playlist)onSelect('all');else onClose();}};window.addEventListener('keydown',back,true);return()=>window.removeEventListener('keydown',back,true);},[playlist,onSelect,onClose,editing,managing]);
 const songs=playlist?playlistTracks(playlist,tracks):[];
 const sorted=[...playlists].sort((a,b)=>sort==='az'?a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}):b.createdAt-a.createdAt||b.id.localeCompare(a.id));
 return <main className="music-page sidebar-music music-playlist-page">
 <LibraryHeader><FocusGroup kind="row" className="library-toolbar">{!playlist&&<FocusButton stickyTop onSelect={onClose}>← Music</FocusButton>}{playlist&&<FocusButton stickyTop onSelect={()=>onSelect('all')}>← All playlists</FocusButton>}{toggle}<div className="library-title"><h1>{playlist?.name??'Playlists'}</h1><span className="muted">{playlist?`${songs.length} available / ${playlist.paths.length} tracks`:`${playlists.length} playlists`}</span></div>
 {!playlist&&<FocusGroup kind="row" className="library-view-tabs" aria-label="Sort playlists">{[['az','A–Z'],['created','Date created']].map(([key,label])=><FocusButton key={key} pressed={sort===key} onSelect={()=>{setSort(key);localStorage.setItem('kinema.playlists.sort',key);}}>{label}</FocusButton>)}</FocusGroup>}
 {!playlist&&<FocusButton pressed={managing} onSelect={()=>{setManaging(!managing);setEditing(null);}}>{managing?'Done managing':'Manage playlists'}</FocusButton>}
 <FocusButton focusKey="music:tab:Queue" className="library-queue music-queue-trigger" expanded={queueOpen} controls="music-queue-panel" onSelect={toggleMusicQueue}>Queue ({player.queue.length}) <LibraryIcon name="menu"/></FocusButton></FocusGroup></LibraryHeader>
 {error&&<p role="alert" className="music-error">{error}</p>}
 <FocusGroup kind="list" focusKey="music-results" className="library-results">
 {playlist?<><section className="music-playlist-hero"><PlaylistCover name={playlist.name} tracks={songs}/><div><p>Created {new Date(playlist.createdAt).toLocaleDateString()}</p><FocusGroup kind="row" className="music-actions"><FocusButton disabled={!songs.length} onSelect={()=>player.play(songs,0,false,playlist.id)}>▶ Play playlist</FocusButton><FocusButton disabled={!songs.length} onSelect={()=>player.play(songs,0,true,playlist.id)}>Shuffle</FocusButton><FocusButton disabled={!songs.length} onSelect={()=>player.add(songs)}>+ Queue</FocusButton><ConfirmButton confirmLabel="Delete this playlist" onConfirm={()=>{void deleteMusicPlaylist(playlist.id).then(()=>onSelect('all')).catch((reason)=>setError(String(reason)));}}>Delete playlist</ConfirmButton></FocusGroup>{songs.length<playlist.paths.length&&<p className="muted">Some files are unavailable. Their places are kept in the saved playlist.</p>}</div></section>{renderTracks(songs,playlist.id)}</>:<>
 {!playlists.length&&<p className="muted">Save a music queue to create your first playlist.</p>}
 {managing?<FocusGroup kind="list" className="playlist-manager">{sorted.map((item)=><FocusGroup kind="row" className="playlist-manager-row" key={item.id}><PlaylistCover tracks={playlistTracks(item,tracks)} name={item.name}/>{editing===item.id?<><label>Playlist name<FocusInput value={draft} onChange={(value)=>setDraft(value.slice(0,120))}/></label><FocusButton disabled={busy||!draft.trim()} onSelect={()=>{setBusy(true);setError('');void renameMusicPlaylist(item.id,draft).then(()=>setEditing(null)).catch((reason)=>setError(String(reason))).finally(()=>setBusy(false));}}>Save name</FocusButton><FocusButton disabled={busy} onSelect={()=>setEditing(null)}>Cancel</FocusButton></>:<><FocusButton onSelect={()=>onSelect(item.id)}>{item.name}</FocusButton><span className="muted">{item.paths.length} tracks</span><FocusButton onSelect={()=>{setDraft(item.name);setEditing(item.id);}}>Rename</FocusButton><ConfirmButton confirmLabel={`Delete ${item.name}`} onConfirm={()=>{void deleteMusicPlaylist(item.id).catch((reason)=>setError(String(reason)));}}>Delete</ConfirmButton></>}</FocusGroup>)}</FocusGroup>:<TileGrid count={sorted.length} className="music-album-grid">{sorted.map((item)=>{const songs=playlistTracks(item,tracks);return <FocusButton className="music-album-tile" key={item.id} label={`Open playlist: ${item.name}`} onSelect={()=>onSelect(item.id)}><PlaylistCover name={item.name} tracks={songs}/><strong>{item.name}</strong><span>{item.paths.length} tracks</span></FocusButton>;})}</TileGrid>}</>}
 </FocusGroup></main>;
}
