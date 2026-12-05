import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {createDefense,advanceDefense,fireDefense,blastRadius,type DefenseWorld} from './missileDefenseModel';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {paletteRGB,type RGB} from './dotPalettes';
import {useAlbumColors} from './useAlbumColors';
import {useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame{left:number[];right:number[];ready:boolean;error:string|null}
function paint(ctx:CanvasRenderingContext2D,w:DefenseWorld,colors:readonly RGB[]){
 const color=(i:number)=>`rgb(${colors[i%colors.length].join(' ')})`,width=w.columns,height=w.rows;
 ctx.globalAlpha=1;ctx.fillStyle='#03060d';ctx.fillRect(0,0,width,height);
 for(let i=0;i<55;i++){ctx.globalAlpha=.15+(i%3)*.1;ctx.fillStyle='#d3ddf4';ctx.fillRect((i*37.13)%width,(i*17.21)%(height*.8),1,1);}ctx.globalAlpha=1;
 const line=(x0:number,y0:number,x1:number,y1:number)=>{let x=Math.round(x0),y=Math.round(y0);const tx=Math.round(x1),ty=Math.round(y1),dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1;let err=dx+dy;for(let i=0;i<width+height+10;i++){ctx.fillRect(x,y,1,1);if(x===tx&&y===ty)break;const e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}};
 ctx.fillStyle=color(0);ctx.globalAlpha=.38;for(let x=0;x<width;x++){const top=height-3-Math.round(Math.sin(x*.17)*.6);ctx.fillRect(x,top,1,height-top);}ctx.globalAlpha=1;
 for(const city of w.cities){const cx=Math.round(city.x),y=Math.round(city.y);if(!city.alive){ctx.globalAlpha=.35;ctx.fillStyle=color(2);ctx.fillRect(cx-2,y+1,5,1);ctx.globalAlpha=1;continue}ctx.fillStyle=color(0);ctx.fillRect(cx-2,y-1,5,3);ctx.fillRect(cx-1,y-3,1,2);ctx.fillRect(cx+1,y-2,1,1);ctx.fillStyle='#d9f1ed';ctx.globalAlpha=.65;ctx.fillRect(cx-1,y,1,1);ctx.fillRect(cx+1,y,1,1);ctx.globalAlpha=1;}
 for(const base of w.bases){const x=Math.round(base.x),y=Math.round(base.y);ctx.fillStyle=color(1);ctx.fillRect(x-2,y,5,2);ctx.fillRect(x-1,y-1,3,1);ctx.fillStyle='#e9f6ff';ctx.fillRect(x,y-2,1,1);}
 for(const m of w.missiles){ctx.fillStyle=color(m.defensive?1:2);ctx.globalAlpha=m.defensive?.85:.7;line(m.start.x,m.start.y,m.x,m.y);ctx.globalAlpha=1;ctx.fillStyle='#f6f4de';ctx.fillRect(Math.round(m.x),Math.round(m.y),1,1);}
 for(const b of w.blasts){const r=blastRadius(b),cx=Math.round(b.x),cy=Math.round(b.y);ctx.fillStyle=color(b.defensive?1:2);for(let y=-Math.ceil(r);y<=Math.ceil(r);y++)for(let x=-Math.ceil(r);x<=Math.ceil(r);x++){const d=Math.hypot(x,y);if(d>r)continue;ctx.globalAlpha=d>r-1?1:.2+Math.sin(b.age*17)*.06;ctx.fillRect(cx+x,cy+y,1,1);}if(b.age<.2){ctx.globalAlpha=1;ctx.fillStyle='#fffce6';ctx.fillRect(cx-1,cy-1,3,3);}}
 ctx.globalAlpha=1;
}
export default function MissileDefense({running,artwork=null}:{running:boolean;artwork?:string|null}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),world=useRef<DefenseWorld|null>(null),[seed,setSeed]=useState(0),[captureError,setCaptureError]=useState(false),ja=useMusicLanguage().language==='ja';
 const album=useAlbumColors(artwork,settings.dotPalette==='album'),colors=useMemo(()=>settings.dotPalette==='album'&&album?.length?album:paletteRGB(settings.dotPalette,settings.customDotPalettes),[album,settings.dotPalette,settings.customDotPalettes]);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const reset=()=>{world.current=null;setSeed(n=>n+1);};window.addEventListener('kinema-missile-reset',reset);return()=>window.removeEventListener('kinema-missile-reset',reset);},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx)return;
  let alive=true,animation=0,last=0,elapsed=0,lastLaunch=0,lastAudio=0,pending=false,onset=0,reset=true,detector=createBeatDetector(),timing=latest.current.pixelTiming;
  const show=()=>{const w=world.current!;paint(ctx,w,colors);Object.assign(target.dataset,{columns:String(w.columns),rows:String(w.rows),shots:String(w.shots),beats:String(w.beats),intercepts:String(w.intercepts),incoming:String(w.missiles.filter(m=>!m.defensive).length),defenders:String(w.missiles.filter(m=>m.defensive).length),blasts:String(w.blasts.length),time:String(w.time),palette:latest.current.dotPalette,frame:String(Number(target.dataset.frame||0)+1)});};
  const resize=()=>{const columns=latest.current.pixelColumns,rows=Math.max(16,Math.min(128,Math.round(columns*target.clientHeight/Math.max(1,target.clientWidth))));target.width=columns;target.height=rows;if(!world.current||world.current.columns!==columns||world.current.rows!==rows)world.current=createDefense(columns,rows);show();};resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const draw=(now:number)=>{if(!alive)return;animation=requestAnimationFrame(draw);if(!last){last=now;return}if(now-last<1000/30)return;const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;elapsed+=dt;const config=latest.current;
   if(timing!==config.pixelTiming){timing=config.pixelTiming;detector=createBeatDetector();onset=0;lastLaunch=elapsed;reset=true;}
   if(config.pixelTiming!=='ambient'&&!pending){pending=true;const audioDt=Math.min(.1,elapsed-lastAudio);lastAudio=elapsed;void invoke<Frame>('music_visualizer_frame',{reset}).then(frame=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){onset=0;setCaptureError(true);return}if(frame.ready){setCaptureError(false);onset=Math.max(onset,detectBeat(detector,spectrum(frame.left,frame.right),audioDt,config.pixelSensitivity));}}).catch(()=>{if(alive){onset=0;setCaptureError(true);}}).finally(()=>{pending=false});reset=false;}
   const w=world.current!;advanceDefense(w,dt,{incoming:config.missileIncoming,speed:config.missileSpeed,radius:config.missileRadius});const beat=config.pixelTiming!=='ambient'&&onset>0,ambient=config.pixelTiming!=='beat'&&elapsed-lastLaunch>=config.pixelInterval;
   if((beat||ambient)&&fireDefense(w,config.missileSalvo,beat))lastLaunch=elapsed;onset=0;show();
  };if(running&&!reduced)animation=requestAnimationFrame(draw);
  return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,settings.pixelColumns,colors,seed]);
 return <><canvas ref={canvas} className="music-spectrum music-missile-defense" role="img" aria-label={ja?'ミサイルディフェンス':'Missile Defense'} style={{imageRendering:'pixelated'}} data-status={running&&!reduced?'live':'paused'}/>{running&&captureError&&settings.pixelTiming==='beat'&&<p className="music-viz-status" role="status">{ja?'ビートを取得できません。自動または両方を選んでください。':'Beat sync unavailable. Choose Ambient or Both to keep defenses firing.'}</p>}</>;
}
