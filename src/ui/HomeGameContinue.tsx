import {useEffect,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import type {Shortcut} from '../games/model';
import {launchGame,useGameHistory} from '../games/history';
import {RecentRow} from './HomeRecentMedia';
export default function HomeGameContinue({onMore}:{onMore?:()=>void}){
 const history=useGameHistory();const [games,setGames]=useState<Shortcut[]>([]);const [error,setError]=useState('');
 useEffect(()=>{let live=true;void invoke<Shortcut[]>('game_shortcuts').then((items)=>{if(live)setGames(items);}).catch(console.warn);return()=>{live=false;};},[]);
 const items=[...history].sort((a,b)=>b.count-a.count||b.lastPlayed-a.lastPlayed).flatMap((item)=>{const game=games.find((game)=>game.id===item.id&&game.target===item.target);return game?[{key:String(game.id),title:game.title,subtitle:`${item.count} ${item.count===1?'launch':'launches'}`,art:game.artwork,onSelect:()=>{void launchGame(game.id!,game.target).catch((reason)=>setError(String(reason)));}}]:[];}).slice(0,5);
 return <>{error&&<p role="alert" className="music-error">{error}</p>}<RecentRow heading="Continue playing" onMore={()=>onMore?.()} items={items}/></>;
}
