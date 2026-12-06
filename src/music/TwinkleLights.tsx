import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {createLights,lightPower,lightSoftness,type TwinkleLight} from './twinkleMath';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {paletteRGB} from './dotPalettes';
import {useAlbumColors} from './useAlbumColors';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame{left:number[];right:number[];ready:boolean;error:string|null}
export default function TwinkleLights({running,artwork=null}:{running:boolean;artwork?:string|null}){
 const settings=useVisualizationSettings(),canvas=useRef<HTMLCanvasElement>(null),lights=useRef<TwinkleLight[]>([]),largeLights=useRef<TwinkleLight[]>([]),time=useRef(0),ja=useMusicLanguage().language==='ja',album=useAlbumColors(artwork,settings.dotPalette==='album');
 const colors=useMemo(()=>settings.dotPalette==='album'&&album?.length?album:paletteRGB(settings.dotPalette,settings.customDotPalettes),[album,settings.dotPalette,settings.customDotPalettes]);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),changed=()=>setReduced(q.matches);q.addEventListener('change',changed);return()=>q.removeEventListener('change',changed);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx)return;
  if(lights.current.length!==settings.twinkleAmount)lights.current=createLights(settings.twinkleAmount);
  if(!largeLights.current.length)largeLights.current=createLights(24).slice(0,8);
  const softSprites=colors.map(color=>{const sprite=document.createElement('canvas');sprite.width=sprite.height=128;const c=sprite.getContext('2d')!,g=c.createRadialGradient(64,64,0,64,64,64),rgb=color.join(',');for(const [stop,alpha] of [[0,.6],[.2,.38],[.55,.12],[.8,.02],[1,0]])g.addColorStop(stop,`rgba(${rgb},${alpha})`);c.fillStyle=g;c.fillRect(0,0,128,128);return sprite;});
  const softness=Array.from({length:16},(_,i)=>lightSoftness(.2+.8*i/15,settings.twinkleBlur,settings.twinkleDepth));
  const sprites=colors.map(color=>softness.map(blur=>{const sprite=document.createElement('canvas');sprite.width=sprite.height=96;const c=sprite.getContext('2d')!,g=c.createRadialGradient(48,48,0,48,48,48),rgb=color.join(',');if(blur===0){c.fillStyle=`rgba(${rgb},.85)`;c.beginPath();c.arc(48,48,47,0,Math.PI*2);c.fill();}else{g.addColorStop(0,`rgba(${rgb},.85)`);g.addColorStop(1-blur*.32,`rgba(${rgb},.85)`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(0,0,96,96);}return sprite;}));
  let alive=true,animation=0,last=0,pending=false,reset=true,pulse=0;const detector=createBeatDetector();
  const show=()=>{const w=target.width,h=target.height;ctx.globalAlpha=1;ctx.fillStyle='#04080b';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='screen';if(settings.twinkleLargeGlow>0)for(const l of largeLights.current){const radius=Math.min(w,h)*(.14+l.depth*.18)*settings.twinkleSize,px=(l.x+Math.sin(time.current*.045+l.phase)*.045)*w,py=(l.y+Math.cos(time.current*.035+l.phase)*.04)*h;ctx.globalAlpha=(.24+lightPower(l,time.current*.35,pulse*.3)*.3)*settings.twinkleLargeGlow;ctx.drawImage(softSprites[l.color%softSprites.length],px-radius,py-radius,radius*2,radius*2);}for(const l of lights.current){const radius=Math.min(w,h)*(.012+l.depth*.043)*settings.twinkleSize;ctx.globalAlpha=lightPower(l,time.current,pulse);ctx.drawImage(sprites[l.color%sprites.length][Math.max(0,Math.min(15,Math.round((l.depth-.2)/.8*15)))],l.x*w-radius,l.y*h-radius,radius*2,radius*2);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';target.dataset.frame=String(Number(target.dataset.frame||0)+1);target.dataset.palette=settings.dotPalette;target.dataset.paletteColors=JSON.stringify(colors);target.dataset.lights=String(lights.current.length);target.dataset.largeLights=String(settings.twinkleLargeGlow>0?largeLights.current.length:0);target.dataset.largeGlow=String(settings.twinkleLargeGlow);target.dataset.blur=String(settings.twinkleBlur);target.dataset.size=String(settings.twinkleSize);target.dataset.depth=String(settings.twinkleDepth);target.dataset.softnessRange=JSON.stringify([softness[0],softness[15]]);target.dataset.beats=String(detector.count);};
  const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));show();};resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const draw=(now:number)=>{if(!alive)return;animation=requestAnimationFrame(draw);if(!last){last=now;return;}const dt=Math.min(.1,(now-last)/1000);if(dt<1/quality.fps)return;last=now;time.current+=dt*settings.dotMotionSpeed;pulse=Math.max(0,pulse-dt*1.5);if(settings.patternMusic&&!pending){pending=true;void invoke<Frame>('music_visualizer_frame',{reset}).then(f=>{if(alive&&f.ready&&!f.error&&f.left.length===1024&&f.right.length===1024)pulse=Math.max(pulse,detectBeat(detector,spectrum(f.left,f.right),dt,settings.patternSensitivity));}).catch(()=>{/* Ambient twinkling remains available without capture. */}).finally(()=>{pending=false;});reset=false;}show();};
  if(running&&!reduced)animation=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,quality,colors,settings.twinkleAmount,settings.twinkleBlur,settings.twinkleSize,settings.twinkleDepth,settings.twinkleLargeGlow,settings.dotMotionSpeed,settings.patternMusic,settings.patternSensitivity,settings.dotPalette]);
 return <canvas ref={canvas} className="music-spectrum music-twinkle" role="img" aria-label={ja?'きらめくライト':'Twinkle Lights'} data-status={running&&!reduced?'live':'paused'}/>;
}
