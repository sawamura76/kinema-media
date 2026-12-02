import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {createWall,dropPieces,advanceWall,type Wall} from './tetrominoWall';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {paletteRGB,type RGB} from './dotPalettes';
import {useAlbumColors} from './useAlbumColors';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame{left:number[];right:number[];ready:boolean;error:string|null}
function paint(ctx:CanvasRenderingContext2D,w:number,h:number,wall:Wall,colors:readonly RGB[]){
 ctx.globalAlpha=1;ctx.fillStyle='#020609';ctx.fillRect(0,0,w,h);const cell=w/wall.columns,sy=h/wall.rows,gap=Math.max(.5,cell*.08),moving=new Set<number>();
 for(const f of wall.flights)for(const [dx,dy]of f.cells)moving.add((f.y+dy)*wall.columns+f.x+dx);
 const block=(x:number,y:number,color:number,alpha=1)=>{const c=colors[(color-1)%colors.length];ctx.globalAlpha=alpha;ctx.fillStyle=`rgb(${c.join(' ')})`;ctx.fillRect(x*cell+gap/2,y*sy+gap/2,cell-gap,sy-gap);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(x*cell+gap/2,y*sy+gap/2,cell-gap,Math.max(.5,sy*.1));};
 for(let y=0;y<wall.rows;y++)for(let x=0;x<wall.columns;x++){const i=y*wall.columns+x,value=wall.cells[i];if(value&&!moving.has(i))block(x,y,value,.78+wall.pulse*.22);}
 for(const f of wall.flights){const t=Math.min(1,f.age/f.duration),y=f.from+(f.y-f.from)*t*t;for(const [dx,dy]of f.cells){for(let trail=3;trail>=1;trail--)block(f.x+dx,y+dy-trail*1.3,f.color,.1/trail);block(f.x+dx,y+dy,f.color);}}
 for(const flash of wall.flashes){const a=1-flash.age/.65;ctx.globalAlpha=a*.8;ctx.fillStyle='#d9fff2';ctx.fillRect(0,flash.row*sy,w,sy);for(let x=0;x<wall.columns;x+=3){ctx.globalAlpha=a*.6;ctx.fillRect((x+.25)*cell,flash.row*sy-flash.age*cell*5,cell*.4,sy*.4);}}
 ctx.globalAlpha=1;
}
export default function TetrisWall({running,artwork=null}:{running:boolean;artwork?:string|null}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),wall=useRef<Wall|null>(null),[seed,setSeed]=useState(0),[captureError,setCaptureError]=useState(false),ja=useMusicLanguage().language==='ja';
 const album=useAlbumColors(artwork,settings.dotPalette==='album'),colors=useMemo(()=>settings.dotPalette==='album'&&album?.length?album:paletteRGB(settings.dotPalette,settings.customDotPalettes),[album,settings.dotPalette,settings.customDotPalettes]);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const reset=()=>{wall.current=null;setSeed(n=>n+1);};window.addEventListener('kinema-tetris-reset',reset);return()=>window.removeEventListener('kinema-tetris-reset',reset);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx)return;
  let alive=true,animation=0,last=0,elapsed=0,lastDrop=0,lastAudio=0,pending=false,onset=0,reset=true,detector=createBeatDetector(),timing=latest.current.pixelTiming;
  const show=()=>{const w=wall.current!;paint(ctx,target.width,target.height,w,colors);target.dataset.columns=String(w.columns);target.dataset.rows=String(w.rows);target.dataset.drops=String(w.drops);target.dataset.lines=String(w.lines);target.dataset.beats=String(w.beats);target.dataset.detectedBeats=String(detector.count);target.dataset.falling=String(w.flights.length);target.dataset.population=String(w.cells.reduce((n,c)=>n+(c?1:0),0));target.dataset.frame=String(Number(target.dataset.frame||0)+1);target.dataset.palette=latest.current.dotPalette;target.dataset.paletteColors=JSON.stringify(colors);};
  const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));const columns=latest.current.pixelColumns,rows=Math.max(12,Math.round(columns*target.clientHeight/Math.max(1,target.clientWidth)));if(!wall.current||wall.current.columns!==columns||wall.current.rows!==Math.min(128,rows))wall.current=createWall(columns,rows);show();};
  resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const draw=(now:number)=>{
   if(!alive)return;animation=requestAnimationFrame(draw);if(!last){last=now;return;}const dt=Math.min(.1,(now-last)/1000);if(dt<1/quality.fps)return;last=now;elapsed+=dt;const config=latest.current;
   if(timing!==config.pixelTiming){timing=config.pixelTiming;detector=createBeatDetector();onset=0;lastDrop=elapsed;reset=true;}
   if(config.pixelTiming!=='ambient'&&!pending){pending=true;const audioDt=Math.min(.1,elapsed-lastAudio);lastAudio=elapsed;void invoke<Frame>('music_visualizer_frame',{reset}).then(frame=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){onset=0;setCaptureError(true);return;}if(frame.ready){setCaptureError(false);onset=Math.max(onset,detectBeat(detector,spectrum(frame.left,frame.right),audioDt,config.pixelSensitivity));}}).catch(()=>{if(alive){onset=0;setCaptureError(true);}}).finally(()=>{pending=false;});reset=false;}
   const w=wall.current!;advanceWall(w,dt);const beat=config.pixelTiming!=='ambient'&&onset>0,ambient=config.pixelTiming!=='beat'&&elapsed-lastDrop>=config.pixelInterval;
   if((beat||ambient)&&dropPieces(w,config.pixelDrops,beat))lastDrop=elapsed;onset=0;show();
  };
  if(running&&!reduced)animation=requestAnimationFrame(draw);
  return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,quality,settings.pixelColumns,colors,seed]);
 return <><canvas ref={canvas} className="music-spectrum music-tetris" role="img" aria-label={ja?'テトリスウォール':'Tetris Wall'} data-status={running&&!reduced?'live':'paused'}/>{running&&captureError&&settings.pixelTiming==='beat'&&<p className="music-viz-status" role="status">{ja?'ビートを取得できません。自動または両方を選んでください。':'Beat sync unavailable. Choose Ambient or Both to keep pieces dropping.'}</p>}</>;
}

