import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {createSpace,advanceSpace,fireSpace,rockRadius,type SpaceWorld} from './asteroidScene';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {paletteRGB,type RGB} from './dotPalettes';
import {useAlbumColors} from './useAlbumColors';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame{left:number[];right:number[];ready:boolean;error:string|null}
function paint(ctx:CanvasRenderingContext2D,w:SpaceWorld,colors:readonly RGB[],width:number,height:number,classic:boolean){
 ctx.globalAlpha=1;ctx.fillStyle='#020406';ctx.fillRect(0,0,width,height);ctx.save();ctx.scale(width/w.width,height/w.height);ctx.lineWidth=.2;ctx.lineJoin='round';const color=(i:number)=>classic?'#e7eee9':`rgb(${colors[i%colors.length].join(' ')})`;
 for(const rock of w.rocks){const radius=rockRadius(rock.size);ctx.strokeStyle=color(0);for(const ox of [-w.width,0,w.width])for(const oy of [-w.height,0,w.height]){if(rock.x+ox+radius<0||rock.x+ox-radius>w.width||rock.y+oy+radius<0||rock.y+oy-radius>w.height)continue;ctx.beginPath();rock.outline.forEach((v,i)=>{const angle=rock.angle+i/rock.outline.length*Math.PI*2,x=rock.x+ox+Math.cos(angle)*radius*v,y=rock.y+oy+Math.sin(angle)*radius*v;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.closePath();ctx.stroke();}}
 ctx.strokeStyle=color(1);for(const shot of w.shots){ctx.beginPath();ctx.moveTo(shot.x-shot.vx*.008,shot.y-shot.vy*.008);ctx.lineTo(shot.x,shot.y);ctx.stroke()}
 for(const p of w.sparks){ctx.globalAlpha=Math.min(1,p.life*1.5);ctx.strokeStyle=color(2);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);ctx.stroke()}ctx.globalAlpha=1;
 ctx.save();ctx.translate(w.ship.x,w.ship.y);ctx.rotate(w.ship.angle);ctx.globalAlpha=w.ship.shield>0?.45+Math.sin(w.time*16)*.25:1;ctx.strokeStyle=color(1);ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(-1.5,1.1);ctx.lineTo(-.8,0);ctx.lineTo(-1.5,-1.1);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-1.3,-.4);ctx.lineTo(-2.3-Math.sin(w.time*25)*.45,0);ctx.lineTo(-1.3,.4);ctx.stroke();ctx.restore();ctx.restore();ctx.globalAlpha=1;
}
export default function Asteroids({running,artwork=null}:{running:boolean;artwork?:string|null}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),world=useRef<SpaceWorld|null>(null),[seed,setSeed]=useState(0),[captureError,setCaptureError]=useState(false),ja=useMusicLanguage().language==='ja';
 const album=useAlbumColors(artwork,settings.dotPalette==='album'),colors=useMemo(()=>settings.dotPalette==='album'&&album?.length?album:paletteRGB(settings.dotPalette,settings.customDotPalettes),[album,settings.dotPalette,settings.customDotPalettes]);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const reset=()=>{world.current=null;setSeed(n=>n+1);};window.addEventListener('kinema-asteroids-reset',reset);return()=>window.removeEventListener('kinema-asteroids-reset',reset);},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx)return;
  let alive=true,animation=0,last=0,elapsed=0,lastLaunch=0,lastAudio=0,pending=false,onset=0,reset=true,detector=createBeatDetector(),timing=latest.current.pixelTiming;
  const show=()=>{const w=world.current!;paint(ctx,w,colors,target.width,target.height,latest.current.asteroidClassic);Object.assign(target.dataset,{shots:String(w.fired),beats:String(w.beats),hits:String(w.hits),splits:String(w.splits),rocks:String(w.rocks.length),time:String(w.time),classic:String(latest.current.asteroidClassic),palette:latest.current.dotPalette,frame:String(Number(target.dataset.frame||0)+1)});};
  const resize=()=>{const q=VISUALIZER_QUALITY[latest.current.quality],scale=Math.min(1,q.width/Math.max(1,target.clientWidth),q.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));const aspect=target.clientWidth/Math.max(1,target.clientHeight);if(!world.current||Math.abs(world.current.width/world.current.height-aspect)>.02)world.current=createSpace(latest.current.asteroidCount,aspect);show();};resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const draw=(now:number)=>{if(!alive)return;animation=requestAnimationFrame(draw);if(!last){last=now;return}if(now-last<1000/30)return;const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;elapsed+=dt;const config=latest.current;
   if(timing!==config.pixelTiming){timing=config.pixelTiming;detector=createBeatDetector();onset=0;lastLaunch=elapsed;reset=true;}
   if(config.pixelTiming!=='ambient'&&!pending){pending=true;const audioDt=Math.min(.1,elapsed-lastAudio);lastAudio=elapsed;void invoke<Frame>('music_visualizer_frame',{reset}).then(frame=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){onset=0;setCaptureError(true);return}if(frame.ready){setCaptureError(false);onset=Math.max(onset,detectBeat(detector,spectrum(frame.left,frame.right),audioDt,config.pixelSensitivity));}}).catch(()=>{if(alive){onset=0;setCaptureError(true);}}).finally(()=>{pending=false});reset=false;}
   const w=world.current!;advanceSpace(w,dt,config.asteroidSpeed,config.asteroidCount);const beat=config.pixelTiming!=='ambient'&&onset>0,ambient=config.pixelTiming!=='beat'&&elapsed-lastLaunch>=config.pixelInterval;
   if((beat||ambient)&&fireSpace(w,config.asteroidShots,beat))lastLaunch=elapsed;onset=0;show();
  };if(running&&!reduced)animation=requestAnimationFrame(draw);
  return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,settings.quality,settings.asteroidCount,settings.asteroidClassic,colors,seed]);
 return <><canvas ref={canvas} className="music-spectrum music-asteroids" role="img" aria-label={ja?'アステロイド':'Asteroids'} data-status={running&&!reduced?'live':'paused'}/>{running&&captureError&&settings.pixelTiming==='beat'&&<p className="music-viz-status" role="status">{ja?'ビートを取得できません。自動または両方を選んでください。':'Beat sync unavailable. Choose Ambient or Both to keep the ship firing.'}</p>}</>;
}
