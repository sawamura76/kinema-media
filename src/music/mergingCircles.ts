import type {RGB} from './dotPalettes';
import {circleLayout} from './patternMath';
import {territoryColors,type MergePalette} from './territoryColors';
import {territoryBusy,territoryMotion,type Territory} from './territory';
/** Full rounded ends and a rectangle pinned between their centers. */
function pill(ctx:CanvasRenderingContext2D,tx:number,ty:number,hx:number,hy:number,r:number){
 const length=Math.hypot(hx-tx,hy-ty);ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(hy-ty,hx-tx));ctx.beginPath();ctx.rect(0,-r,length,r*2);ctx.moveTo(r,0);ctx.arc(0,0,r,0,Math.PI*2);ctx.moveTo(length+r,0);ctx.arc(length,0,r,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawMergingCircles(ctx:CanvasRenderingContext2D,width:number,height:number,state:Territory,levels:readonly number[],palette:MergePalette,albumColors?:readonly RGB[]|null){
 const {columns,rows,radius,stepX,stepY}=circleLayout(width,height,state.columns),colors=territoryColors(state,levels,palette,albumColors);
 // Every bottom circle remains present, including cells beneath the moving pills.
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const index=row*columns+col;
  ctx.fillStyle=colors.cells[index];ctx.globalAlpha=1;ctx.beginPath();ctx.arc((col+.5)*stepX,(row+.5)*stepY,radius,0,Math.PI*2);ctx.fill();
 }
 for(const [edgeIndex,edge] of state.edges.entries()){
  const motion=territoryMotion(edge),length=Math.abs(motion.head-motion.tail);if(length<.0001)continue;
  const sx=(edge.from%columns+.5)*stepX,sy=(Math.floor(edge.from/columns)+.5)*stepY,dx=(edge.to%columns-edge.from%columns)*stepX,dy=(Math.floor(edge.to/columns)-Math.floor(edge.from/columns))*stepY;
  ctx.globalAlpha=1;ctx.fillStyle=colors.edges[edgeIndex];
  pill(ctx,sx+dx*motion.tail,sy+dy*motion.tail,sx+dx*motion.head,sy+dy*motion.head,radius);
 }
 ctx.globalAlpha=1;return {joined:state.edges.length,active:territoryBusy(state).size,limit:Math.floor(state.cells.length*.3)};
}
