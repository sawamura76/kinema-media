import {circleHue,circleLayout,mergeScene,mergeLightness} from './patternMath';
/** Smooth horizontal/vertical necks turn groups of circles into rounded bricks. */
function link(ctx:CanvasRenderingContext2D,x1:number,y1:number,x2:number,y2:number,r:number,join:number){
 ctx.save();ctx.translate(x1,y1);ctx.rotate(Math.atan2(y2-y1,x2-x1));
 const distance=Math.hypot(x2-x1,y2-y1),inset=r*(1-join)*1.3;
 ctx.beginPath();ctx.moveTo(0,-r);ctx.bezierCurveTo(distance*.4,-r+inset,distance*.6,-r+inset,distance,-r);
 ctx.arc(distance,0,r,-Math.PI/2,Math.PI/2);ctx.bezierCurveTo(distance*.6,r-inset,distance*.4,r-inset,0,r);ctx.arc(0,0,r,Math.PI/2,Math.PI*1.5);ctx.closePath();ctx.fill();ctx.restore();
}
export function drawMergingCircles(ctx:CanvasRenderingContext2D,width:number,height:number,time:number,levels:readonly number[],palette:'colorful'|'green'|'warm'){
 const {columns,rows,radius,stepX,stepY}=circleLayout(width,height);let joined=0;
 const scene=mergeScene(columns,rows,time);
 for(const group of scene.groups){
  const {block,bx,by,cw,ch}=group;
  const member=new Set(group.selected&&group.join>0?group.cells.map(([x,y])=>`${x}:${y}`):[]);
  let level=0;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)level=Math.max(level,levels[(by*3+y)*columns+bx*3+x]??0);
  const hue=circleHue(block,scene.groups.length,level,palette);ctx.globalAlpha=1;
  const xs=group.cells.map(([x])=>x),ys=group.cells.map(([,y])=>y);
  const roomX=group.dx<0?Math.min(...xs):cw-1-Math.max(...xs),roomY=group.dy<0?Math.min(...ys):ch-1-Math.max(...ys);
  const dx=group.dx*Math.min(stepX*.65,Math.max(0,stepX/2-radius-2)+roomX*stepX),dy=group.dy*Math.min(stepY*.65,Math.max(0,stepY/2-radius-2)+roomY*stepY);
  for(let pass=0;pass<2;pass++)for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const active=member.has(`${x}:${y}`),px=(bx*3+x+.5)*stepX+(active?dx:0),py=(by*3+y+.5)*stepY+(active?dy:0);
   if(active!==(pass===1))continue;
   ctx.fillStyle=`hsl(${hue} 80% ${mergeLightness(active?group.cells.length:1,group.join,level)}%)`;ctx.beginPath();ctx.arc(px,py,radius,0,Math.PI*2);ctx.fill();
   if(active&&group.join>0){for(const [nx,ny] of [[x+1,y],[x,y+1]])if(member.has(`${nx}:${ny}`)){link(ctx,px,py,px+(nx-x)*stepX,py+(ny-y)*stepY,radius,group.join);joined++;}
    // Fill the middle of a four-cell box instead of leaving a pinhole.
    if(member.has(`${x+1}:${y}`)&&member.has(`${x}:${y+1}`)&&member.has(`${x+1}:${y+1}`)){
     const inset=(1-group.join)*Math.min(stepX,stepY)/2;ctx.fillRect(px+inset,py+inset,Math.max(0,stepX-2*inset),Math.max(0,stepY-2*inset));
    }
   }
  }
 }
 return {joined,active:scene.active,limit:scene.limit};
}
