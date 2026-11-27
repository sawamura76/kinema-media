import {useSyncExternalStore} from 'react';
import {returnFocusTo} from '../ui/focus';
let open=false,returnKey='music-queue-toggle';const listeners=new Set<()=>void>();
const emit=()=>listeners.forEach(fn=>fn());
export function closeMusicQueue(restore=true){open=false;emit();if(restore)returnFocusTo(returnKey);}
export function openMusicQueue(){const active=document.activeElement as HTMLElement|null;returnKey=active?.dataset.navKey??'music-queue-toggle';open=true;emit();}
export function toggleMusicQueue(){if(open)closeMusicQueue();else openMusicQueue();}
export function useMusicQueueOpen(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>open);}
