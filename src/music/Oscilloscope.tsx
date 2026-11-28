import {displacedSphere,sphereSurface} from './icosahedron';
import {createTerrain,advanceTerrain,projectTerrain} from './terrainMath';
import {spectrum,spectrumBands} from './spectrumAnalysis';
import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {advanceBalls,newBall,type BounceBall} from './bouncingBalls';
import {scopePoints,projectScope,cubeWaveforms,type ScopeStyle} from './oscilloscopeMath';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame {left:number[];right:number[];ready:boolean;error:string|null}
export default function Oscilloscope({running,style}:{running:boolean;style:ScopeStyle}){
 const lastStyle=useRef(style),transition=useRef<{image:HTMLCanvasElement;elapsed:number}|null>(null);
 const terrain=useRef(createTerrain());
 const rotation=useRef(0),balls=useRef<BounceBall[]>([]);
 const canvas=useRef<HTMLCanvasElement>(null),settings=useVisualizationSettings(),latest=useRef(settings);useEffect(()=>{latest.current=settings;},[settings]);
 const quality=VISUALIZER_QUALITY[settings.quality],{t}=useMusicLanguage();const [status,setStatus]=useState('starting');
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)'),changed=()=>setReduced(query.matches);query.addEventListener('change',changed);return()=>query.removeEventListener('change',changed);},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx||!running||reduced)return;
  if(lastStyle.current!==style){if(latest.current.scopeFadeSeconds>0&&target.width&&target.height){const image=document.createElement('canvas');image.width=target.width;image.height=target.height;image.getContext('2d')?.drawImage(target,0,0);transition.current={image,elapsed:0};}else transition.current=null;lastStyle.current=style;}
  let alive=true,pending=false,animation=0,last=0,reset=true,failed=false,ready=false,angle=rotation.current;
  const trace=document.createElement('canvas'),ink=trace.getContext('2d')!;
  let traceColor=latest.current.scopeColor;
  let terrainBands:number[]=[],cubeInput:number[]=Array(8).fill(0),cubeLevels:number[]=Array(8).fill(0),spikeInput:number[]=Array(12).fill(0),spikeLevels:number[]=Array(12).fill(0);
  let samples:Frame={left:[],right:[],ready:false,error:null};
  const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));trace.width=target.width;trace.height=target.height;ink.clearRect(0,0,trace.width,trace.height);};
  resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const fail=()=>{if(alive){failed=true;setStatus('error');}};
  const draw=(time:number)=>{
   if(!alive||failed)return;animation=requestAnimationFrame(draw);const dt=Math.min(.1,(time-last)/1000);if(dt<1/quality.fps)return;last=time;
   if(style==='balls'){ready=true;setStatus('live');}
   if(style!=='balls'&&!pending){pending=true;void invoke<Frame>('music_visualizer_frame',{reset}).then((frame)=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){fail();return;}if(style==='terrain'||style==='cube'||style==='icosa'){const bins=spectrum(frame.left,frame.right);if(style==='terrain')terrainBands=spectrumBands(bins,41).map(v=>v*Math.min(2,latest.current.scopeSensitivity));else if(style==='cube')cubeInput=spectrumBands(bins,8);else spikeInput=spectrumBands(bins,12);}samples={...frame,left:frame.left.map((value)=>(value-128)/128),right:frame.right.map((value)=>(value-128)/128)};if(frame.ready){ready=true;setStatus('live');}}).catch(fail).finally(()=>{pending=false;});reset=false;}
   const config=latest.current,w=target.width,h=target.height,scale=Math.min(w,h)*.48*(style==='waveform'?config.waveformScale:config.scopeScale);
   if(style==='balls'&&traceColor!==config.scopeColor){ink.clearRect(0,0,w,h);traceColor=config.scopeColor;}
   if(config.scope3d&&style!=='waveform'){angle+=dt*config.scopeSpeed;rotation.current=angle;}
   const gradient=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);gradient.addColorStop(0,'#17452c');gradient.addColorStop(.5,'#0b2619');gradient.addColorStop(1,'#010805');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
   ink.shadowBlur=0;ink.globalCompositeOperation='destination-out';ink.fillStyle=`rgba(0,0,0,${1-Math.exp(-dt/config.scopeTrail)})`;ink.fillRect(0,0,w,h);ink.globalCompositeOperation='source-over';
   cubeLevels=cubeLevels.map((v,i)=>v+(cubeInput[i]-v)*(1-Math.exp(-dt/(cubeInput[i]>v?.07:.28))));
   spikeLevels=spikeLevels.map((v,i)=>v+(spikeInput[i]-v)*(1-Math.exp(-dt/(spikeInput[i]>v?.06:.3))));
   const cube=style==='cube'?cubeWaveforms(samples.ready?samples.left:[],samples.ready?samples.right:[],config.scopeSensitivity,config.cubeAnimation==='vertices'?config.cubeCornerAmount:0,cubeLevels,config.cubeAnimation==='edges'):null;
   const icosa=style==='icosa'?displacedSphere(spikeLevels,config.scopeSensitivity,config.spikeAmount):null,poly=cube??icosa;
   const frame=poly?{points:poly.edges.flat(),energy:cube?.energy??scopePoints(samples.ready?samples.left:[],samples.ready?samples.right:[],'waveform',1).energy}:scopePoints(samples.ready?samples.left:[],samples.ready?samples.right:[],style,style==='waveform'?config.waveformSensitivity:config.scopeSensitivity);
   const points=icosa?[]:poly?projectScope(frame.points,config.scope3d?angle+.65:.65,config.scopeZoom,1.2):style==='waveform'?frame.points.map(([x,y]):[number,number]=>[x,y*config.waveformZoom]):config.scope3d?projectScope(frame.points,angle,config.scopeZoom):frame.points.map(([x,y]):[number,number]=>[x*config.scopeZoom,y*config.scopeZoom]);
   if(style!=='balls'&&style!=='terrain'&&style!=='icosa'&&ready&&points.length){const color={teal:'#38ffdc',green:'#84ff58',amber:'#ffbd52'}[config.scopeColor];ink.strokeStyle=color;ink.fillStyle=color;ink.lineWidth=Math.max(1,w/900);ink.lineJoin='round';ink.lineCap='round';ink.shadowColor=color;ink.shadowBlur=config.scopeGlow?Math.min(14,w/90):0;ink.beginPath();points.forEach(([x,y],i)=>{if(i===0||poly&&i%poly.edgeSamples===0)ink.moveTo(w/2+x*(style==='waveform'?w*.48:scale),h/2+y*scale);else ink.lineTo(w/2+x*(style==='waveform'?w*.48:scale),h/2+y*scale);});ink.stroke();if(points.length===1){ink.beginPath();ink.arc(w/2,h/2,1,0,Math.PI*2);ink.fill();}ink.shadowBlur=0;}
   if(icosa&&ready){const surface=sphereSurface(icosa,config.scope3d?angle+.65:.65,config.scopeZoom,w,h,config.scopeScale),rgb={teal:[56,255,220],green:[132,255,88],amber:[255,189,82]}[config.scopeColor],color=`rgb(${rgb.join(' ')})`;ink.shadowBlur=0;for(const face of surface.faces){ink.fillStyle=`rgb(${rgb.map(c=>Math.round(c*face.shade*.32)).join(' ')})`;ink.beginPath();face.points.forEach(([x,y],i)=>{if(i===0)ink.moveTo(x,y);else ink.lineTo(x,y);});ink.closePath();ink.fill();}ink.strokeStyle=color;ink.globalAlpha=.55;ink.lineWidth=Math.max(.65,w/1600);ink.shadowColor=color;ink.shadowBlur=config.scopeGlow?3:0;ink.beginPath();for(const edge of surface.edges){ink.moveTo(edge[0][0],edge[0][1]);ink.lineTo(edge[1][0],edge[1][1]);}ink.stroke();ink.globalAlpha=1;ink.shadowBlur=0;target.dataset.faces=String(icosa.faces.length);target.dataset.displacement=String(icosa.spikeMotion);}
   if(style==='terrain'&&ready){advanceTerrain(terrain.current,terrainBands,dt,config.scopeSpeed,config.scope3d);const mesh=projectTerrain(terrain.current,terrainBands,config.terrainMotion,config.scope3d?angle+.65:.65,w,h,config.scopeScale,config.scopeZoom);const color={teal:'#38ffdc',green:'#84ff58',amber:'#ffbd52'}[config.scopeColor];ink.strokeStyle=color;ink.lineWidth=Math.max(.8,w/1200);ink.shadowColor=color;ink.shadowBlur=config.scopeGlow?5:0;ink.beginPath();for(const line of mesh.lines)line.forEach(([x,y],i)=>{if(i===0)ink.moveTo(x,y);else ink.lineTo(x,y);});ink.stroke();ink.shadowBlur=0;target.dataset.terrainCameraHeight=String(mesh.cameraHeight);target.dataset.terrainClearance=String(mesh.cameraClearance);target.dataset.terrainMotion=config.terrainMotion;target.dataset.terrainRows=String(mesh.rows);target.dataset.terrainColumns=String(mesh.columns);target.dataset.terrainGeneration=String(terrain.current.generation);target.dataset.terrainPeak=String(mesh.peak);}
   if(style==='balls'){if(balls.current.length>config.scopeBallLimit)ink.clearRect(0,0,w,h);if(!balls.current.length)balls.current=[newBall()];balls.current=advanceBalls(balls.current,dt,w,h,Math.random,config.scopeScale*config.scopeZoom,config.scopeBallLimit);const radius=Math.min(w,h)*.013*config.scopeScale*config.scopeZoom;for(const ball of balls.current){ink.globalAlpha=Math.min(1,ball.life/.5);ink.fillStyle={teal:'#38ffdc',green:'#84ff58',amber:'#ffbd52'}[config.scopeColor];ink.shadowColor=ink.fillStyle;ink.shadowBlur=config.scopeGlow?12:0;ink.beginPath();ink.arc(ball.x*w,ball.y*h,radius,0,Math.PI*2);ink.fill();}ink.globalAlpha=1;ink.shadowBlur=0;target.dataset.balls=String(balls.current.length);target.dataset.ballLimit=String(config.scopeBallLimit);target.dataset.ballColor=config.scopeColor;}
   ctx.drawImage(trace,0,0);
   if(config.scopeGrid){const step=Math.max(24,Math.min(w,h)/8);ctx.strokeStyle='#010604';ctx.lineWidth=1;ctx.beginPath();for(let x=w/2%step;x<=w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h);}for(let y=h/2%step;y<=h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y);}ctx.stroke();}
   const blend=transition.current;if(blend){blend.elapsed+=dt;const duration=latest.current.scopeFadeSeconds;const fraction=duration>0?Math.min(1,blend.elapsed/duration):1;ctx.globalAlpha=1-fraction;ctx.drawImage(blend.image,0,0,w,h);ctx.globalAlpha=1;if(fraction>=1)transition.current=null;target.dataset.blend=String(fraction);}else target.dataset.blend='1';
   target.dataset.cornerMotion=String(cube?.cornerMotion??0);target.dataset.cornerAmount=String(config.cubeCornerAmount);
   target.dataset.cubeAnimation=config.cubeAnimation;target.dataset.spikeMotion=String(icosa?.spikeMotion??0);target.dataset.vertices=String(icosa?.vertexCount??(cube?8:0));
   target.dataset.edges=String(poly?.edges.length??0);target.dataset.edgeSamples=String(poly?.edgeSamples??0);target.dataset.waveformAmplitude=String(cube?.amplitude??0);
   target.dataset.scale=String(style==='waveform'?config.waveformScale:config.scopeScale);target.dataset.zoom=String(style==='waveform'?config.waveformZoom:config.scopeZoom);
   target.dataset.angle=String(config.scope3d&&style!=='waveform'?angle:0);target.dataset.traceWidth=String(style==='waveform'?w*.96:0);target.dataset.traceHeight=String(style==='waveform'?2*Math.max(0,...points.map(([,y])=>Math.abs(y)))*scale:0);target.dataset.grid=config.scopeGrid?'full-screen':'off';
   target.dataset.frame=String(Number(target.dataset.frame||0)+1);target.dataset.energy=String(frame.energy);target.dataset.style=style;
  };
  animation=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,quality,style]);
 return <><canvas ref={canvas} className="music-spectrum music-oscilloscope" role="img" aria-label={t(style)} data-status={!running||reduced?'paused':status} style={{visibility:status==='live'&&!reduced?'visible':'hidden'}}/>{running&&(reduced||status!=='live')&&<p role="status" className="music-viz-status">{t(reduced?'reducedMotion':status==='error'?'scopeUnavailable':'scopeStarting')}</p>}</>;
}
