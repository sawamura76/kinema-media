import {useEffect,useState} from 'react';
import {convertFileSrc} from '@tauri-apps/api/core';
import {sampleAlbumColors,type RGB} from './dotPalettes';
const cache=new Map<string,RGB[]>();
export function useAlbumColors(path:string|null,enabled:boolean){
 const [result,setResult]=useState<{path:string;colors:RGB[]}|null>(null);
 useEffect(()=>{if(!enabled||!path||cache.has(path))return;let alive=true;const image=new Image();image.crossOrigin='anonymous';image.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=48;canvas.height=48;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;ctx.drawImage(image,0,0,48,48);const colors=sampleAlbumColors(ctx.getImageData(0,0,48,48).data);cache.set(path,colors);if(cache.size>16)cache.delete(cache.keys().next().value!);if(alive)setResult({path,colors});}catch{if(alive)setResult(null);}};image.onerror=()=>{if(alive)setResult(null);};image.src=convertFileSrc(path);return()=>{alive=false;image.onload=null;image.onerror=null;};},[path,enabled]);
 return enabled&&path?(cache.get(path)??(result?.path===path?result.colors:null)):null;
}
