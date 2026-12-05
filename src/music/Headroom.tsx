import {useEffect,useRef,useState} from 'react';
import {createHeadroomRenderer,type HeadroomConfig} from './headroomRenderer';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
export default function Headroom({running}:{running:boolean}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),motion=useRef({time:0,cameraTime:0}),redraw=useRef(()=>{});
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;redraw.current();},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{const target=canvas.current;if(!target)return;let frame=0,last=0,frames=0;
 const renderer=createHeadroomRenderer(target,()=>{const s=latest.current,key=s.background==='headroomHex'?'hex':s.background==='headroomLines'?'lines':'pyramid';return {mode:key,speed:s.headroomSpeed,cameraSpeed:s.headroomCameraSpeed,cameraMove:s.headroomMovement,spacing:s.headroomSpacing,extrusion:s.headroomExtrusion,zoom:s.headroomZoom[key],glow:s.headroomGlow,color:'#ed69b6',accent:'#b9ed59',vhs:s.headroomVhs,damage:s.headroomDamage,bleed:s.headroomBleed,grain:s.headroomGrain,rotate:false} satisfies HeadroomConfig;},motion.current);
 const draw=()=>renderer.draw(0);redraw.current=draw;
 const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));draw();};resize();const observer=new ResizeObserver(resize);observer.observe(target);
 const tick=(now:number)=>{frame=requestAnimationFrame(tick);if(!last){last=now;return}const dt=Math.min(.1,(now-last)/1000);if(now-last<1000/quality.fps)return;last=now;if(document.hidden)return;renderer.draw(dt);target.dataset.frame=String(++frames);};if(running&&!reduced)frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();redraw.current=()=>{};renderer.dispose();};},[running,reduced,quality]);
 return <canvas ref={canvas} className="music-spectrum music-headroom" role="img" aria-label="Headroom geometric background" data-status={running&&!reduced?'live':'paused'}/>;
}
