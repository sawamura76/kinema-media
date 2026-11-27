import {paletteRGB,dotPaint,type DotPalette,type RGB} from './dotPalettes';
import {territoryMotion,type Territory} from './territory';
import {mergeLightness} from './patternMath';
export type MergePalette=DotPalette;
/** One connected shape has exactly one paint, including every underlying circle. */
export function territoryColors(state:Territory,levels:readonly number[],palette:MergePalette,albumColors?:readonly RGB[]|null){
 const colors=palette==='album'&&albumColors?.length?albumColors:paletteRGB(palette);
 const paint=(from:number,to:number,fade:number,light:number)=>dotPaint(from,to,fade,colors,light);
 const parent=state.cells.map((_,i)=>i),find=(i:number):number=>parent[i]===i?i:(parent[i]=find(parent[i]));
 const live=state.edges.map(edge=>{const m=territoryMotion(edge);return Math.abs(m.head-m.tail)>.0001;});
 state.edges.forEach((edge,i)=>{if(live[i])parent[find(edge.to)]=find(edge.from);});
 const groups=new Map<number,{members:number[];color:number;from:number;age:number}>();
 state.edges.forEach((edge,i)=>{if(!live[i])return;const root=find(edge.from);groups.set(root,{members:[],color:edge.color,from:groups.get(root)?.color??edge.color,age:edge.age});});
 state.cells.forEach((_,i)=>groups.get(find(i))?.members.push(i));
 const cells=state.cells.map((cell,i)=>paint(cell.from,cell.color,cell.fade,mergeLightness(1,0,levels[i]??0))),groupPaint=new Map<number,string>();
 for(const [root,group] of groups){const level=Math.max(...group.members.map(i=>levels[i]??0));const fill=paint(group.from,group.color,Math.min(1,group.age/.8),mergeLightness(group.members.length,1,level));groupPaint.set(root,fill);for(const i of group.members)cells[i]=fill;}
 return {cells,edges:state.edges.map((edge,i)=>live[i]?groupPaint.get(find(edge.from))!:cells[edge.from])};
}
