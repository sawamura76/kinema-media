import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {scopePoints,type ScopeStyle} from './oscilloscopeMath';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
import {useMusicLanguage} from './language';
interface Frame {left:number[];right:number[];ready:boolean;error:string|null}
export default function Oscilloscope({running,style}:{running:boolean;style:ScopeStyle}){
 const canvas=useRef<HTMLCanvasElement>(null),settings=useVisualizationSettings(),latest=useRef(settings);useEffect(()=>{latest.current=settings;},[settings]);
 const quality=VISUALIZER_QUALITY[settings.quality],{t}=useMusicLanguage();const [status,setStatus]=useState('starting');
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)'),changed=()=>setReduced(query.matches);query.addEventListener('change',changed);return()=>query.removeEventListener('change',changed);},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d',{alpha:false});if(!target||!ctx||!running||reduced)return;
  let alive=true,pending=false,animation=0,last=0,reset=true,failed=false,ready=false;
  let samples:Frame={left:[],right:[],ready:false,error:null};
  const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));ctx.fillStyle='#02080a';ctx.fillRect(0,0,target.width,target.height);};
  resize();const observer=new ResizeObserver(resize);observer.observe(target);
  const fail=()=>{if(alive){failed=true;setStatus('error');}};
  const draw=(time:number)=>{
   if(!alive||failed)return;animation=requestAnimationFrame(draw);const dt=Math.min(.1,(time-last)/1000);if(dt<1/quality.fps)return;last=time;
   if(!pending){pending=true;void invoke<Frame>('music_visualizer_frame',{reset}).then((frame)=>{if(!alive)return;if(frame.error||frame.left.length!==1024||frame.right.length!==1024){fail();return;}samples={...frame,left:frame.left.map((value)=>(value-128)/128),right:frame.right.map((value)=>(value-128)/128)};if(frame.ready){ready=true;setStatus('live');}}).catch(fail).finally(()=>{pending=false;});reset=false;}
   const config=latest.current,w=target.width,h=target.height,scale=Math.min(w,h)*.48;
   ctx.shadowBlur=0;ctx.fillStyle=`rgba(2,8,10,${1-Math.exp(-dt/config.scopeTrail)})`;ctx.fillRect(0,0,w,h);
   if(config.scopeGrid){ctx.strokeStyle='#24434b55';ctx.lineWidth=1;ctx.beginPath();for(let i=-4;i<=4;i++){ctx.moveTo(w/2+i*scale/4,h/2-scale);ctx.lineTo(w/2+i*scale/4,h/2+scale);ctx.moveTo(w/2-scale,h/2+i*scale/4);ctx.lineTo(w/2+scale,h/2+i*scale/4);}ctx.stroke();}
   const frame=scopePoints(samples.ready?samples.left:[],samples.ready?samples.right:[],style,config.scopeSensitivity);
   if(ready&&frame.points.length){const color={teal:'#38ffdc',green:'#84ff58',amber:'#ffbd52'}[config.scopeColor];ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(1,w/900);ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor=color;ctx.shadowBlur=config.scopeGlow?Math.min(14,w/90):0;ctx.beginPath();frame.points.forEach(([x,y],i)=>{if(i===0)ctx.moveTo(w/2+x*scale,h/2+y*scale);else ctx.lineTo(w/2+x*scale,h/2+y*scale);});ctx.stroke();if(frame.points.length===1){ctx.beginPath();ctx.arc(w/2,h/2,1,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;}
   target.dataset.frame=String(Number(target.dataset.frame||0)+1);target.dataset.energy=String(frame.energy);target.dataset.style=style;
  };
  animation=requestAnimationFrame(draw);return()=>{alive=false;cancelAnimationFrame(animation);observer.disconnect();};
 },[running,reduced,quality,style]);
 return <><canvas ref={canvas} className="music-spectrum music-oscilloscope" role="img" aria-label={t(style)} data-status={!running||reduced?'paused':status} style={{visibility:status==='live'&&!reduced?'visible':'hidden'}}/>{running&&(reduced||status!=='live')&&<p role="status" className="music-viz-status">{t(reduced?'reducedMotion':status==='error'?'scopeUnavailable':'scopeStarting')}</p>}</>;
}
