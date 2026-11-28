import {invoke} from '@tauri-apps/api/core';
import {controllerSource,publishControllerStatus,controllerActions} from './controllerState';
import { useEffect } from 'react';

/** Standard Xbox layout, which the Ally exposes in Gamepad mode. */
export function gamepadKeys(buttons: boolean[], axes: readonly number[]): string[] {
  const keys: string[] = [];
  if (buttons[12] || (axes[1] ?? 0) < -0.6) keys.push('ArrowUp');
  if (buttons[13] || (axes[1] ?? 0) > 0.6) keys.push('ArrowDown');
  if (buttons[14] || (axes[0] ?? 0) < -0.6) keys.push('ArrowLeft');
  if (buttons[15] || (axes[0] ?? 0) > 0.6) keys.push('ArrowRight');
  if (buttons[0]) keys.push('Enter');
  if (buttons[1] || buttons[9]) keys.push('Escape');
  if (buttons[2]) keys.push('AudioVolumeMute');
  if (buttons[3]) keys.push('MediaPlayPause');
  if (buttons[6]) keys.push('MediaTrackPrevious');
  if (buttons[7]) keys.push('MediaTrackNext');
  if (buttons[4]) keys.push('KinemaPreviousTab');
  if (buttons[5]) keys.push('KinemaNextTab');
  return keys;
}

export interface ControllerReading {id?:string;connected:boolean;mapping:string;axes:readonly number[];buttons:readonly {pressed:boolean;value?:number}[]}
export function controllerKeys(pads:readonly (ControllerReading|null)[]):string[]{return [...new Set(pads.filter((p):p is ControllerReading=>!!p?.connected&&p.mapping==='standard').flatMap(p=>gamepadKeys(p.buttons.map(b=>b.pressed||(b.value??0)>.5),p.axes)))];}
/** Keyboard navigation while focused; Windows input bypasses WebView controller visibility. */
export function useGamepadNavigation() {
 useEffect(()=>{
  let frame=0,alive=true,pending=false,lastNative=-Infinity,nativePads:ControllerReading[]=[],nativeError='',lastInput='None yet',lastSource='',handoffUntil=0,nativeChecked=false;
  const held=new Map<string,{since:number;last:number}>();
  const poll=(now:number)=>{
   if(!alive)return;
   const focused=document.hasFocus(),mode=controllerSource();
   let browserPads:(ControllerReading|null)[]=[],browserError='';
   if(focused){try{browserPads=[...(navigator.getGamepads?.()??[])];}catch{browserError='Browser controller access is unavailable.';}}
   if(!focused){nativePads=[];held.clear();}
   if(focused&&mode!=='browser'&&!pending&&now-lastNative>=(nativePads.length?33:250)){pending=true;lastNative=now;void invoke<ControllerReading[]>('controller_states').then(pads=>{if(alive&&document.hasFocus()){nativePads=pads;nativeError='';nativeChecked=true;}}).catch(()=>{nativePads=[];nativeError='Windows controller input unavailable.';nativeChecked=true;}).finally(()=>{pending=false;});}
   const useNative=mode==='windows'||mode==='auto'&&nativePads.length>0;
   const pads=focused&&(mode==='browser'||nativeChecked)?(useNative?nativePads:browserPads):[],keys=controllerKeys(pads),source=useNative?'Windows direct input':'Browser input';
   // Switching sources must not turn the same held button into a second press.
   if(source!==lastSource){handoffUntil=now+100;lastSource=source;}
   if(pads.some(p=>p?.connected&&(p.axes.some(a=>Math.abs(a)>.25)||p.buttons.some(b=>b.pressed||(b.value??0)>.5))))window.dispatchEvent(new Event('kinema-gamepad-activity'));
   for(const key of held.keys())if(!keys.includes(key)&&now>=handoffUntil)held.delete(key);
   for(const key of keys){const old=held.get(key),repeat=!!old;if(old&&(!key.startsWith('Arrow')||now-old.since<400||now-old.last<150))continue;
    held.set(key,{since:old?.since??now,last:now});lastInput=controllerActions[key]??key;
    const target=document.activeElement??window;
    target.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true,repeat}));target.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
   }
   publishControllerStatus({devices:pads.filter(p=>p?.connected&&p.mapping==='standard').map(p=>p!.id||'Game controller'),unsupported:browserPads.filter(p=>p?.connected&&p.mapping!=='standard').map(p=>p!.id||'Unmapped controller'),source,lastInput,focused,error:mode==='windows'?nativeError:!useNative?browserError:''});
   frame=requestAnimationFrame(poll);
  };
  frame=requestAnimationFrame(poll);
  return()=>{alive=false;cancelAnimationFrame(frame);};
 },[]);
}
