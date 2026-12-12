import {useEffect,useRef,useState} from 'react';
import {createChristmasForest,type ForestConfig,type ForestMotion} from './christmasForestRenderer';
import {useVisualizationSettings,VISUALIZER_QUALITY,type VisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
function forestConfig(s:VisualizationSettings):ForestConfig{return {fly:s.forestFly,speed:s.forestSpeed,groundSize:s.forestGroundSize,groundBrightness:s.forestGroundBrightness,hillHeight:s.forestHillHeight,angle:s.forestAngle,spin:s.forestSpin,dotSize:s.forestDotSize,snow:s.forestSnow,snowAmount:s.forestSnowAmount,rows:s.forestRows,ground:s.forestGround,sky:s.forestSky,horizon:s.forestHorizon,skyBrightness:s.forestSkyBrightness};}
export default function ChristmasForest({running}:{running:boolean}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),motion=useRef<ForestMotion>({time:0,turn:0,travel:0}),redraw=useRef<()=>void>(()=>{}),[failed,setFailed]=useState(false),[recovery,setRecovery]=useState(0),ja=useMusicLanguage().language==='ja';
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{
  const target=canvas.current;if(!target)return;let alive=true,animation=0,last=0,renderer:ReturnType<typeof createChristmasForest>|undefined,observer:ResizeObserver|undefined;
  const lost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(animation);setFailed(true);},restored=()=>setRecovery(n=>n+1);target.addEventListener('webglcontextlost',lost);target.addEventListener('webglcontextrestored',restored);
  try{
   renderer=createChristmasForest(target,()=>forestConfig(latest.current),motion.current);
   const draw=()=>renderer?.draw(motion.current.time*1000,0);redraw.current=draw;
   const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));draw();};resize();observer=new ResizeObserver(resize);observer.observe(target);queueMicrotask(()=>{if(alive)setFailed(false);});
   const tick=(now:number)=>{if(!alive)return;animation=requestAnimationFrame(tick);if(!last){last=now;return;}const dt=Math.min(.05,(now-last)/1000);if(dt<1/quality.fps)return;last=now;motion.current.time+=dt;renderer?.draw(motion.current.time*1000,dt);};if(running&&!reduced)animation=requestAnimationFrame(tick);
  }catch(error){console.warn('Christmas forest:',error);queueMicrotask(()=>{if(alive)setFailed(true);});}
  return()=>{alive=false;cancelAnimationFrame(animation);observer?.disconnect();redraw.current=()=>{};renderer?.dispose();target.removeEventListener('webglcontextlost',lost);target.removeEventListener('webglcontextrestored',restored);};
 },[running,reduced,quality,recovery,settings.forestRows]);
 useEffect(()=>{if(!running||reduced)redraw.current();},[running,reduced,settings]);
 return <><canvas ref={canvas} className="music-spectrum music-christmas-forest" role="img" aria-label={ja?'クリスマスの森':'Christmas Forest'} data-status={failed?'error':running&&!reduced?'live':'paused'} style={{visibility:failed?'hidden':'visible'}}/>{failed&&<p role="status" className="music-viz-status">{ja?'森を表示できません。別の表示を選択してください。':'Forest rendering is unavailable. Choose another visualization or restart Rewind:Replay.'}</p>}</>;
}
