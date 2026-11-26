import { useEffect, useState } from 'react';
import { convertFileSrc, invoke } from '@tauri-apps/api/core';
import { getMusicLibrary, MUSIC_LIBRARY_CHANGED, type MusicTrack } from '../music/api';
import { albumsOf } from '../music/model';
import {launchGame} from '../games/history';
import type { Shortcut } from '../games/model';
import Cover from '../music/Cover';
import FocusButton from './FocusButton';
import { FocusProvider } from './FocusGroup';
import { useNavGroup } from './focusGroups';
import RailTrack from './RailTrack';

export default function HomeRecentMedia({ onOpenMusic, onOpenAlbum, onOpenGames }: {
 onOpenMusic?: () => void; onOpenAlbum?: (trackId: number) => void; onOpenGames?: () => void;
}) {
 const [tracks,setTracks]=useState<MusicTrack[]>([]),[games,setGames]=useState<Shortcut[]>([]);
 const [error,setError]=useState('');
 useEffect(()=>{
  let live=true;
  const refresh=()=>{void getMusicLibrary().then((data)=>{if(live)setTracks(data.tracks.filter((track)=>!track.missing));}).catch((reason)=>{if(live)setError(String(reason));});};
  refresh();void invoke<Shortcut[]>('game_shortcuts').then((data)=>{if(live)setGames(data);}).catch((reason)=>{if(live)setError(String(reason));});
  window.addEventListener(MUSIC_LIBRARY_CHANGED,refresh);return()=>{live=false;window.removeEventListener(MUSIC_LIBRARY_CHANGED,refresh);};
 },[]);
 const albums=albumsOf(tracks).sort((a,b)=>Math.max(...b.tracks.map((track)=>track.id))-Math.max(...a.tracks.map((track)=>track.id)));
 const recentGames=[...games].sort((a,b)=>(b.id??0)-(a.id??0));
 return <>{error&&<p role="alert" className="music-error">{error}</p>}
  <RecentRow heading="Recently added music" square onMore={()=>onOpenMusic?.()} items={albums.slice(0,5).map((album)=>({key:album.key,title:album.title,subtitle:album.artist,art:album.artwork,onSelect:()=>onOpenAlbum?.(album.tracks[0].id)}))}/>
  <RecentRow heading="Recently added Games" onMore={()=>onOpenGames?.()} items={recentGames.slice(0,5).map((game)=>({key:String(game.id),title:game.title,subtitle:game.platform,art:game.artwork,onSelect:()=>{void launchGame(game.id!,game.target).catch((reason)=>setError(String(reason)));}}))}/>
 </>;
}
export function RecentRow({heading,items,onMore,square=false}:{heading:string;items:{key:string;title:string;subtitle:string;art:string|null;cover?:import('react').ReactNode;onSelect:()=>void}[];onMore:()=>void;square?:boolean}){
 const {ref,focusKey}=useNavGroup({kind:'row',remember:true});
 return <FocusProvider value={focusKey}><section className={'rail home-media-rail'+(square?' home-music-rail':'')} ref={ref} aria-label={heading}>
 <h2 className="rail-heading"><button className="rail-heading-link" tabIndex={-1} onClick={onMore}>{heading}</button></h2>
 <RailTrack>{items.map((item)=><FocusButton key={item.key} focusKey={`home:${heading}:${item.key}`} className="home-media-card" label={`${item.title} ${item.subtitle}`} onSelect={item.onSelect}>
 <span className="home-media-art">{item.cover??(square?<Cover path={item.art} label={item.title}/>:item.art?<img src={convertFileSrc(item.art)} alt=""/>:<span className="home-cover-placeholder">{item.title.slice(0,2).toUpperCase()}</span>)}</span>
 <strong>{item.title}</strong><span>{item.subtitle}</span></FocusButton>)}
 <FocusButton className="see-all-card" focusKey={`home:${heading}:more`} label={`See more ${heading==='Recent playlists'?'playlists':heading==='Continue playing'?'games':heading.replace('Recently added ','')}`} onSelect={onMore}><span className="see-all-arrow">→</span><span className="see-all-label">See more</span></FocusButton>
 </RailTrack></section></FocusProvider>;
}
