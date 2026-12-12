import {loadTokyoSprites} from './tokyoPixelSprites';
import {LANDMARK_SPACING} from './tokyoLandmarks';
import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {createTokyoRenderer,TOKYO_DEPTHS,type TokyoConfig} from './tokyoScene';
import {createBeatDetector,detectBeat} from './beatDetection';
import {spectrum} from './spectrumAnalysis';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
interface AudioFrame{left:number[];right:number[];ready:boolean;error:string|null}
export default function TokyoSkyline({running}:{running:boolean}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),motion=useRef({distance:0,time:0}),redraw=useRef(()=>{});
 const [artError,setArtError]=useState(false);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;redraw.current();},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const next=()=>{const step=LANDMARK_SPACING/TOKYO_DEPTHS[2],sign=latest.current.skylineDirection==='left'?1:-1;motion.current.distance=(Math.round(motion.current.distance/step)+sign)*step;redraw.current()};window.addEventListener('kinema-tokyo-next',next);return()=>window.removeEventListener('kinema-tokyo-next',next);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{const target=canvas.current;if(!target)return;let frame=0,last=0,frames=0,pulse=0,pending=false,alive=true,reset=true,lastAudio=motion.current.time;const detector=createBeatDetector(),renderer=createTokyoRenderer(target);
 const draw=()=>{const s=latest.current;renderer.draw(motion.current.distance,motion.current.time,s.skylineMusic?pulse:0,{brightness:s.skylineBrightness,water:s.skylineWater,stars:s.skylineStars,tone:s.skylineTone,animate:s.skylineAnimate,animationSpeed:s.skylineAnimationSpeed} satisfies TokyoConfig);target.dataset.beats=String(detector.count)};redraw.current=draw;
 const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));draw()};resize();const observer=new ResizeObserver(resize);observer.observe(target);void loadTokyoSprites().then(images=>{if(alive){renderer.setSprites(images);draw();setArtError(false);}}).catch(()=>{if(alive)setArtError(true);});
 const tick=(now:number)=>{frame=requestAnimationFrame(tick);if(!last){last=now;return}if(now-last<1000/Math.min(30,quality.fps))return;const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;const s=latest.current;motion.current.distance+=dt*s.skylineSpeed*(s.skylineDirection==='left'?1:-1);motion.current.time+=dt;pulse=Math.max(0,pulse-dt*1.2);
 if(s.skylineMusic&&!pending&&motion.current.time-lastAudio>.07){pending=true;const audioDt=Math.min(.1,motion.current.time-lastAudio);lastAudio=motion.current.time;void invoke<AudioFrame>('music_visualizer_frame',{reset}).then(f=>{if(alive&&f.ready&&!f.error&&f.left.length===1024&&f.right.length===1024)pulse=Math.max(pulse,detectBeat(detector,spectrum(f.left,f.right),audioDt,1));}).catch(()=>{/* Parallax and water remain available without audio capture. */}).finally(()=>{pending=false});reset=false;}draw();target.dataset.frame=String(++frames)};if(running&&!reduced)frame=requestAnimationFrame(tick);
 return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();redraw.current=()=>{};renderer.dispose()};},[running,reduced,quality]);
 return <><canvas ref={canvas} className="music-spectrum music-tokyo" role="img" aria-label="Tokyo Night skyline" data-status={running&&!reduced?'live':'paused'}/>{artError&&<p className="music-viz-status" role="status">Tokyo pixel art could not load. Restart Rewind:Replay to try again.</p>}</>;
}
