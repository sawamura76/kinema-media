import {useEffect,useState} from 'react';
import {getMusicLibrary,type MusicTrack} from '../music/api';
import {playlistTracks,useMusicPlaylists} from '../music/playlists';
import PlaylistCover from '../music/PlaylistCover';
import {RecentRow} from './HomeRecentMedia';
export default function HomePlaylists({onOpen,onMore}:{onOpen?:(id:string)=>void;onMore?:()=>void}){
 const playlists=useMusicPlaylists();const [tracks,setTracks]=useState<MusicTrack[]>([]);
 useEffect(()=>{let live=true;void getMusicLibrary().then((data)=>{if(live)setTracks(data.tracks);}).catch(console.warn);return()=>{live=false;};},[]);
 return <RecentRow heading="Recent playlists" square onMore={()=>onMore?.()} items={[...playlists].sort((a,b)=>b.createdAt-a.createdAt||b.id.localeCompare(a.id)).slice(0,5).map((playlist)=>({key:playlist.id,title:playlist.name,subtitle:`${playlist.paths.length} tracks`,art:null,cover:<PlaylistCover tracks={playlistTracks(playlist,tracks)} name={playlist.name}/>,onSelect:()=>onOpen?.(playlist.id)}))}/>;
}
