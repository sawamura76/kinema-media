import {useEffect,useSyncExternalStore} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {getSetting,setSetting} from '../metadata/api';
export interface GameHistory {id:number;target:string;count:number;lastPlayed:number}
const KEY='game_launch_history_v1';let history:GameHistory[]=[];let loaded:Promise<void>|null=null;let writes=Promise.resolve();const listeners=new Set<()=>void>();
function load(){loaded??=getSetting(KEY).then((raw)=>{const data:unknown=raw?JSON.parse(raw):[];if(!Array.isArray(data))throw new Error('Invalid game history');history=data.filter((item)=>!!item&&typeof item.target==='string'&&Number.isInteger(item.id)&&Number.isInteger(item.count)&&item.count>0&&Number.isFinite(item.lastPlayed));listeners.forEach((listener)=>listener());}).catch((error)=>{loaded=null;throw error;});return loaded;}
export async function launchGame(id:number,target:string){
 await invoke('game_launch',{id});
 const next=writes.then(async()=>{await load();const old=history.find((item)=>item.id===id&&item.target===target);const updated=[...history.filter((item)=>item.id!==id||item.target!==target),{id,target,count:(old?.count??0)+1,lastPlayed:Date.now()}];await setSetting(KEY,JSON.stringify(updated));history=updated;listeners.forEach((listener)=>listener());});writes=next.catch(console.warn);await writes;
}
export function useGameHistory(){const value=useSyncExternalStore((listener)=>{listeners.add(listener);return()=>{listeners.delete(listener);};},()=>history);useEffect(()=>{void load().catch(console.warn);},[]);return value;}
