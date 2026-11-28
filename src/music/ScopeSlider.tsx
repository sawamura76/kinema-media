import {useRef} from 'react';
import {useNavLeaf} from '../ui/focusStore';
import {useNavKey} from '../ui/focusGroups';
export default function ScopeSlider({label,value,min,max,step,onChange,format='percent'}:{label:string;value:number;min:number;max:number;step:number;format?:'percent'|'number'|'pixels';onChange:(value:number)=>void}){
 const ref=useRef<HTMLInputElement>(null),key=useNavKey();const leaf=useNavLeaf(key,ref,{on:true,onArrow:(arrow)=>{if(arrow!=='left'&&arrow!=='right')return false;onChange(Math.max(min,Math.min(max,Math.round((value+(arrow==='left'?-step:step))*100)/100)));return true;}});
 return <label className="scope-slider">{label}<output>{format==='percent'?`${Math.round(value*100)}%`:format==='pixels'?`${Math.round(value)}px`:String(value)}</output><input ref={ref} type="range" aria-label={label} min={min} max={max} step={step} value={value} className={leaf.focused?'focused':''} onChange={(event)=>onChange(Number(event.target.value))} {...leaf.props}/></label>;
}
