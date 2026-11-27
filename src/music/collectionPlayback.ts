import {useEffect,useSyncExternalStore} from 'react';
import {getSetting,setSetting} from '../metadata/api';
const values=new Map<number,boolean>(),loads=new Map<number,Promise<void>>(),listeners=new Set<()=>void>();let writes=Promise.resolve();
const key=(id:number)=>`music_collection_${id}_random_play`;
const emit=()=>listeners.forEach(fn=>fn());
function load(id:number){let task=loads.get(id);if(!task){task=getSetting(key(id)).then(raw=>{values.set(id,raw==='true');emit();}).catch(error=>{loads.delete(id);throw error;});loads.set(id,task);}return task;}
export function setCollectionRandomPlay(id:number,enabled:boolean){const task=writes.then(async()=>{await load(id);await setSetting(key(id),String(enabled));values.set(id,enabled);emit();});writes=task.catch(()=>{});return task;}
const subscribe=(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener);};};
export function useCollectionRandomPlay(id:number){useEffect(()=>{void load(id).catch(console.warn);},[id]);return useSyncExternalStore(subscribe,()=>values.get(id)??false);}
