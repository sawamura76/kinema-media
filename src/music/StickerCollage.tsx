import {useEffect,useRef,useState} from 'react';
import {convertFileSrc,invoke} from '@tauri-apps/api/core';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {collageSticker,type CollageSticker} from './collageMath';
import {useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame{left:number[];right:number[];ready:boolean;error:string|null}
export default function StickerCollage({images,running}:{images:readonly string[];running:boolean}){
 const settings=useVisualizationSettings(),latest=useRef(settings),root=useRef<HTMLDivElement>(null),serial=useRef(1),bad=useRef(new Set<string>()),lastPath=useRef<string|null>(null),ja=useMusicLanguage().language==='ja';
 useEffect(()=>{latest.current=settings;},[settings]);
 const [items,setItems]=useState<CollageSticker[]>(()=>{const first=collageSticker(images,0,settings.collageSize);return first?[first]:[];}),[captureError,setCaptureError]=useState(false),[imageError,setImageError]=useState(false);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const clear=()=>{setItems([]);};window.addEventListener('kinema-collage-clear',clear);return()=>window.removeEventListener('kinema-collage-clear',clear);},[]);
 useEffect(()=>{
  if(!running||reduced||!images.length)return;let alive=true,animation=0,pending=false,last=0,time=0,lastDrop=0,onset=0,reset=true;let detector=createBeatDetector(),timing=latest.current.collageTiming;
  const stamp=()=>{const sticker=collageSticker(images.filter(path=>!bad.current.has(path)),serial.current++,latest.current.collageSize,lastPath.current);if(!sticker)return;lastPath.current=sticker.path;setItems(current=>[...current,sticker].slice(-latest.current.collageLayers));lastDrop=time;};
  const draw=(now:number)=>{if(!alive)return;animation=requestAnimationFrame(draw);if(!last){last=now;return;}const dt=Math.min(.1,(now-last)/1000);if(dt<1/30)return;last=now;time+=dt;const config=latest.current;if(timing!==config.collageTiming){timing=config.collageTiming;detector=createBeatDetector();onset=0;reset=true;}
   if(config.collageTiming!=='ambient'&&!pending){pending=true;void invoke<Frame>('music_visualizer_frame',{reset}).then(frame=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){setCaptureError(true);return;}setCaptureError(false);if(frame.ready)onset=Math.max(onset,detectBeat(detector,spectrum(frame.left,frame.right),dt,config.collageSensitivity));}).catch(()=>{if(alive)setCaptureError(true);}).finally(()=>{pending=false;});reset=false;}
   if((config.collageTiming!=='ambient'&&onset>0&&time-lastDrop>=.25)||(config.collageTiming!=='beat'&&time-lastDrop>=config.collageSeconds))stamp();onset=0;if(root.current)root.current.dataset.beats=String(detector.count);
  };animation=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(animation);};
 },[images,running,reduced]);
 const shown=items.slice(-settings.collageLayers);
 return <div ref={root} className="music-collage" role="img" aria-label={ja?'ステッカーコラージュ':'Sticker collage'} data-status={running&&!reduced?'live':'paused'} data-stickers={shown.length}>{shown.map(item=><img key={item.id} data-id={item.id} className="collage-sticker" src={convertFileSrc(item.path)} alt="" draggable={false} style={{left:`${item.x*100}%`,top:`${item.y*100}%`,width:`${item.size*100}vmin`,height:`${item.size*100}vmin`,rotate:`${item.angle}deg`}} onError={()=>{bad.current.add(item.path);setItems(current=>current.filter(s=>s.path!==item.path));if(bad.current.size>=images.length)setImageError(true);}}/>)}{(!images.length||imageError)&&<p className="music-viz-status">{imageError?(ja?'画像を読み込めませんでした。':'Images could not be loaded. Choose another slideshow folder.'):(ja?'アートの画像ソースを選択してください。':'Choose an image folder or artwork source under Art to start the collage.')}</p>}{running&&captureError&&settings.collageTiming==='beat'&&<p className="music-viz-status">{ja?'ビートを取得できません。自動または両方を選んでください。':'Beat sync unavailable. Choose Ambient or Both to keep layering images.'}</p>}</div>;
}
