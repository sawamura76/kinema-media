import Cover from './Cover';
import type { MusicTrack } from './api';
import { playlistArt } from './playlists';
export default function PlaylistCover({tracks,name}:{tracks:MusicTrack[];name:string}){
 return <span className="music-playlist-cover" role="img" aria-label={`${name} playlist cover`}>{playlistArt(tracks).map((path,index)=><span key={index}><Cover path={path} label=""/></span>)}</span>;
}
