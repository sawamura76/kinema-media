import {territoryMotion,type Territory} from './territory';
import {mergeLightness} from './patternMath';
export type MergePalette='analogous'|'complementary'|'green'|'warm';
export function territoryHue(color:number,palette:MergePalette){return (palette==='complementary'?[178,184,190,8,14,20]:palette==='green'?[100,110,120,130,140,150]:palette==='warm'?[8,16,24,32,40,48]:[178,186,194,202,210,218])[color%6];}
function rgb(h:number,s:number,l:number){s/=100;l/=100;const a=s*Math.min(l,1-l),f=(n:number)=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return [f(0),f(8),f(4)].map(v=>v*255);}
function paint(from:number,to:number,fade:number,palette:MergePalette,light:number){const a=rgb(territoryHue(from,palette),65,light),b=rgb(territoryHue(to,palette),65,light),t=fade*fade*(3-2*fade);return `rgb(${a.map((v,i)=>(v+(b[i]-v)*t).toFixed(2)).join(' ')})`;}
/** One connected shape has exactly one paint, including every underlying circle. */
export function territoryColors(state:Territory,levels:readonly number[],palette:MergePalette){
 const parent=state.cells.map((_,i)=>i),find=(i:number):number=>parent[i]===i?i:(parent[i]=find(parent[i]));
 const live=state.edges.map(edge=>{const m=territoryMotion(edge);return Math.abs(m.head-m.tail)>.0001;});
 state.edges.forEach((edge,i)=>{if(live[i])parent[find(edge.to)]=find(edge.from);});
 const groups=new Map<number,{members:number[];color:number;from:number;age:number}>();
 state.edges.forEach((edge,i)=>{if(!live[i])return;const root=find(edge.from);groups.set(root,{members:[],color:edge.color,from:groups.get(root)?.color??edge.color,age:edge.age});});
 state.cells.forEach((_,i)=>groups.get(find(i))?.members.push(i));
 const cells=state.cells.map((cell,i)=>paint(cell.from,cell.color,cell.fade,palette,mergeLightness(1,0,levels[i]??0))),groupPaint=new Map<number,string>();
 for(const [root,group] of groups){const level=Math.max(...group.members.map(i=>levels[i]??0));const fill=paint(group.from,group.color,Math.min(1,group.age/.8),palette,mergeLightness(group.members.length,1,level));groupPaint.set(root,fill);for(const i of group.members)cells[i]=fill;}
 return {cells,edges:state.edges.map((edge,i)=>live[i]?groupPaint.get(find(edge.from))!:cells[edge.from])};
}
