import {useSyncExternalStore} from 'react';
export type ControllerSource='auto'|'windows'|'browser';
export interface ControllerStatus {devices:string[];unsupported:string[];source:string;lastInput:string;focused:boolean;error:string}
const listeners=new Set<()=>void>();
let status:ControllerStatus={devices:[],unsupported:[],source:'Waiting for controller',lastInput:'None yet',focused:true,error:''};
export function controllerSource():ControllerSource{try{const value=localStorage.getItem('kinema.controller.source');return value==='windows'||value==='browser'?value:'auto';}catch{return 'auto';}}
function subscribe(fn:()=>void){listeners.add(fn);window.addEventListener('storage',fn);return()=>{listeners.delete(fn);window.removeEventListener('storage',fn);};}
export function setControllerSource(source:ControllerSource){localStorage.setItem('kinema.controller.source',source);listeners.forEach(fn=>fn());}
export function publishControllerStatus(next:ControllerStatus){if(JSON.stringify(status)===JSON.stringify(next))return;status=next;listeners.forEach(fn=>fn());}
export function useControllerStatus(){return useSyncExternalStore(subscribe,()=>status);}
export function useControllerSource(){return useSyncExternalStore(subscribe,controllerSource);}
export const controllerActions:Record<string,string>={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',Enter:'Select',Escape:'Back',AudioVolumeMute:'Mute',MediaPlayPause:'Play / pause',MediaTrackPrevious:'Previous track',MediaTrackNext:'Next track',KinemaPreviousTab:'Previous page',KinemaNextTab:'Next page'};
