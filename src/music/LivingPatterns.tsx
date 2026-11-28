import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {lifeStep,seedLife,circleEnvelopes,circleLayout,circleBands,shuffledBands,circlePower,pulseTargets} from './patternMath';
import {createDotEffect,advanceDotEffect,createDotEffectField,drawDotEffect,type DotEffectState} from './dotEffects';
import {createBeatDetector,detectBeat} from './beatDetection';
import {createTerritory,stepTerritory,setTerritoryColorCount,type Territory} from './territory';
import {drawMergingCircles} from './mergingCircles';
import {paletteRGB,dotPaint,randomColorPlacement} from './dotPalettes';
import {useAlbumColors} from './useAlbumColors';
import {spectrum} from './spectrumAnalysis';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame {left:number[];right:number[];ready:boolean;error:string|null}
interface Board {key:string;cells:Uint8Array;previous:Uint8Array;glow:Float32Array;stale:number;generation:number;elapsed:number}
export default function LivingPatterns({running,style,artwork=null}:{running:boolean;artwork?:string|null;style:'life'|'circles'|'merge'|'fireworks'|'ripples'|'snow'|'rain'}){
 const canvas=useRef<HTMLCanvasElement>(null),settings=useVisualizationSettings(),latest=useRef(settings),board=useRef<Board|null>(null),levels=useRef<number[]>(Array(24).fill(0));
 useEffect(()=>{const reset=()=>{board.current=null;};window.addEventListener('kinema-life-reseed',reset);return()=>window.removeEventListener('kinema-life-reseed',reset);},[]);
 const albumColors=useAlbumColors(artwork,settings.dotPalette==='album'),colorsRef=useRef(paletteRGB(settings.dotPalette,settings.customDotPalettes));
 useEffect(()=>{colorsRef.current=settings.dotPalette==='album'&&albumColors?.length?albumColors:paletteRGB(settings.dotPalette,settings.customDotPalettes);},[albumColors,settings.dotPalette,settings.customDotPalettes]);
 const pulseColors=useRef<{key:string;colors:number[]}>({key:'',colors:[]});
 const beatDetector=useRef(createBeatDetector());
 const effect=useRef<DotEffectState>(createDotEffect('fireworks')),effectField=useRef(createDotEffectField());
 const pulseReference=useRef(0);
 const order=useRef<number[]>([]),territory=useRef<Territory|null>(null);
 const priorStyle=useRef(style),blend=useRef<{image:HTMLCanvasElement;elapsed:number}|null>(null);useEffect(()=>{latest.current=settings;},[settings]);
 const {t}=useMusicLanguage(),quality=VISUALIZER_QUALITY[settings.quality];const [status,setStatus]=useState('starting'),[reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)'),changed=()=>setReduced(query.matches);query.addEventListener('change',changed);return()=>query.removeEventListener('change',changed);},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx||!running||reduced)return;
  if(priorStyle.current!==style){const image=document.createElement('canvas');image.width=target.width;image.height=target.height;image.getContext('2d')?.drawImage(target,0,0);blend.current={image,elapsed:0};priorStyle.current=style;}
  beatDetector.current=createBeatDetector();let pendingBeat=0,beatEnabled=latest.current.mergeBeatDriven;
  let alive=true,pending=false,animation=0,last=0,reset=true,failed=false,energy=0,input:number[]=Array(24).fill(0),frequencies:number[]=[];
  const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));};resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const fail=()=>{if(alive){energy=0;input=Array(24).fill(0);if(style!=='life'&&style!=='fireworks'&&style!=='ripples'&&style!=='snow'&&style!=='rain'){failed=true;setStatus('error');}}};
  const draw=(time:number)=>{
   if(!alive||failed)return;animation=requestAnimationFrame(draw);const dt=Math.min(.1,(time-last)/1000);if(dt<1/quality.fps)return;last=time;const config=latest.current,w=target.width,h=target.height,motionDt=dt*config.dotMotionSpeed;target.dataset.motionSpeed=String(config.dotMotionSpeed);target.dataset.palette=config.dotPalette;target.dataset.paletteColors=JSON.stringify(colorsRef.current);
   if(!pending){pending=true;void invoke<Frame>('music_visualizer_frame',{reset}).then((frame)=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){input=Array(24).fill(0);energy=0;fail();return;}if(frame.ready){energy=Math.sqrt(frame.left.reduce((sum,value,index)=>sum+((value-128)/128)**2+((frame.right[index]-128)/128)**2,0)/2048);const bins=spectrum(frame.left,frame.right);if(style==='merge'||style==='fireworks'||style==='ripples'||style==='snow'||style==='rain'){const enabled=style==='merge'?config.mergeBeatDriven:config.effectTiming!=='ambient';if(beatEnabled!==enabled){beatDetector.current=createBeatDetector();pendingBeat=0;beatEnabled=enabled;}if(enabled)pendingBeat=Math.max(pendingBeat,detectBeat(beatDetector.current,bins,dt,style==='merge'?config.mergeBeatSensitivity:config.patternSensitivity));}const bands=circleBands(bins,circleLayout(w,h,config.effectColumns).count,style==='circles'?-90:-66);if(order.current.length!==bands.length)order.current=shuffledBands(bands.length);frequencies=order.current.map((i)=>bands[i].frequency);if(style==='circles'){const response=pulseTargets(order.current.map(i=>bands[i].amplitude),pulseReference.current,dt,config.pulseSensitivity);pulseReference.current=response.reference;input=response.levels;}else input=order.current.map(i=>circlePower(bands[i].level,config.patternSensitivity));setStatus('live');}}).catch(fail).finally(()=>{pending=false;});reset=false;}
   ctx.fillStyle='#05080e';ctx.fillRect(0,0,w,h);
   if(style==='life'){
    setStatus('live');const columns=config.effectColumns,rows=Math.max(3,Math.round(columns*h/w)),key=`${columns}:${rows}`;
    if(!board.current||board.current.key!==key){const cells=seedLife(columns,rows);board.current={key,cells,previous:new Uint8Array(cells.length),glow:Float32Array.from(cells),stale:0,generation:0,elapsed:0};}
    const b=board.current,interval=1/(config.lifeSpeed*(config.patternMusic?1+Math.min(1,energy*config.patternSensitivity):1));b.elapsed+=motionDt;
    while(b.elapsed>=interval){b.elapsed-=interval;const next=lifeStep(b.cells,columns,rows);const settled=next.every((value,index)=>value===b.cells[index])||next.every((value,index)=>value===b.previous[index]);b.stale=settled?b.stale+1:0;b.previous=b.cells;b.cells=b.stale>=config.lifeSpeed*4?seedLife(columns,rows):next;if(b.stale>=config.lifeSpeed*4)b.stale=0;b.generation++;}
    const cell=w/columns;for(let i=0;i<b.cells.length;i++){b.glow[i]+=(b.cells[i]-b.glow[i])*(1-Math.exp(-motionDt/.12));if(b.glow[i]<.02)continue;const col=i%columns,row=Math.floor(i/columns);ctx.globalAlpha=b.glow[i]*(config.patternMusic?.65+Math.min(.35,energy*config.patternSensitivity):1);ctx.fillStyle=dotPaint(col+row*3,col+row*3,1,colorsRef.current,65);ctx.beginPath();ctx.arc((col+.5)*cell,(row+.5)*cell,cell*.37,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;target.dataset.columns=String(columns);target.dataset.rows=String(rows);target.dataset.generation=String(b.generation);target.dataset.population=String(b.cells.reduce((a,b)=>a+b,0));
   }else if(style==='fireworks'||style==='ripples'||style==='snow'||style==='rain'){
    setStatus('live');if(effect.current.kind!==style)effect.current=createDotEffect(style);
    advanceDotEffect(effect.current,motionDt,w/h,pendingBeat,config.effectTiming,colorsRef.current.length,Math.random,style==='snow'?config.snowAmount:config.rainAmount);target.dataset.weatherAmount=String(style==='snow'?config.snowAmount:config.rainAmount);pendingBeat=0;
    const grid=drawDotEffect(ctx,w,h,effect.current,effectField.current,config.effectColumns,colorsRef.current,motionDt);
    target.dataset.columns=String(grid.columns);target.dataset.rows=String(grid.rows);target.dataset.dotCount=String(grid.count);target.dataset.dotRadius=String(grid.radius);target.dataset.events=String(effect.current.events);target.dataset.bursts=String(effect.current.bursts);target.dataset.sparks=String(effect.current.sparks.length);target.dataset.waves=String(effect.current.waves.length);target.dataset.beats=String(beatDetector.current.count);
   }else{
    const layout=circleLayout(w,h,config.effectColumns);const colorKey=`${layout.count}:${colorsRef.current.length}`;if(pulseColors.current.key!==colorKey)pulseColors.current={key:colorKey,colors:randomColorPlacement(layout.count,colorsRef.current.length)};target.dataset.colorPlacement=JSON.stringify(pulseColors.current.colors);levels.current=circleEnvelopes(levels.current,input,motionDt,config.circleFadeSeconds,layout.count);
    if(style==='merge'){if(!territory.current||territory.current.columns!==layout.columns||territory.current.rows!==layout.rows)territory.current=createTerritory(layout.columns,layout.rows);setTerritoryColorCount(territory.current,colorsRef.current.length);stepTerritory(territory.current,motionDt,Math.random,config.mergeBeatDriven?pendingBeat:undefined);pendingBeat=0;target.dataset.beatDriven=String(config.mergeBeatDriven);target.dataset.beats=String(beatDetector.current.count);target.dataset.players=String(territory.current.players.length);target.dataset.collisions=String(territory.current.collisions);target.dataset.separations=String(territory.current.separations);target.dataset.captures=String(territory.current.captures);target.dataset.rounds=String(territory.current.rounds);const scene=drawMergingCircles(ctx,w,h,territory.current,levels.current,config.dotPalette,colorsRef.current);target.dataset.joined=String(scene.joined);target.dataset.moving=String(scene.active);target.dataset.movingLimit=String(scene.limit);}
    else for(let i=0;i<layout.count;i++){const level=levels.current[i],x=(i%layout.columns+.5)*layout.stepX,y=(Math.floor(i/layout.columns)+.5)*layout.stepY;ctx.fillStyle=dotPaint(pulseColors.current.colors[i],pulseColors.current.colors[i],1,colorsRef.current,42+level*20);ctx.globalAlpha=.04+level*.96;ctx.beginPath();ctx.arc(x,y,layout.radius,0,Math.PI*2);ctx.fill();if(config.circleLabels&&frequencies[i]){ctx.globalAlpha=.65;ctx.fillStyle='#fff';ctx.font=`${Math.max(9,layout.radius*.25)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const hz=frequencies[i];ctx.fillText(hz>=1000?`${(hz/1000).toFixed(1)}k`:`${Math.round(hz)} Hz`,x,y);}}ctx.globalAlpha=1;target.dataset.circles=String(layout.count);target.dataset.columns=String(layout.columns);target.dataset.rows=String(layout.rows);target.dataset.radius=String(layout.radius);target.dataset.frequencies=JSON.stringify(frequencies.map(Math.round));target.dataset.energy=String(Math.max(...levels.current));const dominant=levels.current.indexOf(Math.max(...levels.current));target.dataset.dominantFrequency=String(frequencies[dominant]??0);

   }
   const transition=blend.current;if(transition){transition.elapsed+=dt;const mix=Math.min(1,transition.elapsed/2);ctx.globalAlpha=1-mix;ctx.drawImage(transition.image,0,0,w,h);ctx.globalAlpha=1;if(mix>=1)blend.current=null;}
   target.dataset.frame=String(Number(target.dataset.frame||0)+1);
  };
  animation=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,quality,style]);
 return <><canvas ref={canvas} className="music-spectrum music-patterns" role="img" aria-label={t(style)} data-status={!running||reduced?'paused':status} style={{visibility:status==='live'&&!reduced?'visible':'hidden'}}/>{running&&(reduced||status!=='live')&&<p role="status" className="music-viz-status">{t(reduced?'reducedMotion':status==='error'?'patternsUnavailable':'patternsStarting')}</p>}</>;
}
