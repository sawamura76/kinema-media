import {circleHue,circleLayout,mergeLightness} from './patternMath';
import {territoryBusy,territoryMotion,type Territory} from './territory';
/** Full rounded ends and a rectangle pinned between their centers. */
function pill(ctx:CanvasRenderingContext2D,tx:number,ty:number,hx:number,hy:number,r:number){
 const length=Math.hypot(hx-tx,hy-ty);ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(hy-ty,hx-tx));ctx.beginPath();ctx.rect(0,-r,length,r*2);ctx.moveTo(r,0);ctx.arc(0,0,r,0,Math.PI*2);ctx.moveTo(length+r,0);ctx.arc(length,0,r,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawMergingCircles(ctx:CanvasRenderingContext2D,width:number,height:number,state:Territory,levels:readonly number[],palette:'colorful'|'green'|'warm'){
 const {columns,rows,radius,stepX,stepY}=circleLayout(width,height),hue=(color:number)=>circleHue(color,6,0,palette);
 // Every bottom circle remains present, including cells beneath the moving pills.
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const index=row*columns+col,cell=state.cells[index],from=hue(cell.from),delta=((hue(cell.color)-from+540)%360)-180;
  ctx.fillStyle=`hsl(${from+delta*(cell.fade*cell.fade*(3-2*cell.fade))} 80% ${mergeLightness(1,0,levels[index]??0)}%)`;ctx.globalAlpha=1;ctx.beginPath();ctx.arc((col+.5)*stepX,(row+.5)*stepY,radius,0,Math.PI*2);ctx.fill();
 }
 for(const edge of state.edges){
  const motion=territoryMotion(edge),length=Math.abs(motion.head-motion.tail);if(length<.0001)continue;
  const sx=(edge.from%columns+.5)*stepX,sy=(Math.floor(edge.from/columns)+.5)*stepY,dx=(edge.to%columns-edge.from%columns)*stepX,dy=(Math.floor(edge.to/columns)-Math.floor(edge.from/columns))*stepY;
  const size=1+state.edges.filter(e=>e.color===edge.color&&(e.from===edge.from||e.to===edge.from||e.from===edge.to||e.to===edge.to)).length;
  ctx.globalAlpha=Math.min(1,length*12);ctx.fillStyle=`hsl(${hue(edge.color)} 80% ${mergeLightness(size,length,Math.max(levels[edge.from]??0,levels[edge.to]??0))}%)`;
  pill(ctx,sx+dx*motion.tail,sy+dy*motion.tail,sx+dx*motion.head,sy+dy*motion.head,radius);
 }
 ctx.globalAlpha=1;return {joined:state.edges.length,active:territoryBusy(state).size,limit:Math.floor(state.cells.length*.3)};
}
