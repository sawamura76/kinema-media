import {useEffect,useRef,useState} from 'react';
import {createMemphisRenderer,type MemphisMode} from './memphisScene';
import {useVisualizationSettings,VISUALIZER_QUALITY} from './visualizationSettings';
export default function Memphis({running,mode}:{running:boolean;mode:MemphisMode}){
 const settings=useVisualizationSettings(),latest=useRef(settings),canvas=useRef<HTMLCanvasElement>(null),motion=useRef({move:0,spin:0}),redraw=useRef(()=>{});
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{latest.current=settings;redraw.current();},[settings]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 const quality=VISUALIZER_QUALITY[settings.quality];
 useEffect(()=>{const target=canvas.current;if(!target)return;let frame=0,last=0,frames=0;const renderer=createMemphisRenderer(target,mode,latest.current.memphisCount);
 const draw=()=>renderer.draw(motion.current.move,motion.current.spin,latest.current.memphisSize);redraw.current=draw;const resize=()=>{const scale=Math.min(1,quality.width/Math.max(1,target.clientWidth),quality.height/Math.max(1,target.clientHeight));target.width=Math.max(1,Math.round(target.clientWidth*scale));target.height=Math.max(1,Math.round(target.clientHeight*scale));draw()};resize();const observer=new ResizeObserver(resize);observer.observe(target);
 const tick=(now:number)=>{frame=requestAnimationFrame(tick);if(!last){last=now;return}if(now-last<1000/quality.fps)return;const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;motion.current.move+=dt*latest.current.memphisSpeed;motion.current.spin+=dt*latest.current.memphisSpin;draw();target.dataset.frame=String(++frames)};if(running&&!reduced)frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();redraw.current=()=>{};renderer.dispose()};},[running,reduced,quality,mode,settings.memphisCount]);
 return <canvas ref={canvas} className="music-spectrum music-memphis" role="img" aria-label="Memphis geometric background" data-status={running&&!reduced?'live':'paused'}/>;
}
