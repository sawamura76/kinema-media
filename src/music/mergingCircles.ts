import {circleHue,circleLayout,mergeScene,mergeLightness,pillMotion} from './patternMath';
/** Two full end circles plus a rectangle pinned exactly between their centers. */
function pill(ctx:CanvasRenderingContext2D,tx:number,ty:number,hx:number,hy:number,r:number){
 const length=Math.hypot(hx-tx,hy-ty);ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(hy-ty,hx-tx));
 ctx.beginPath();ctx.rect(0,-r,length,r*2);ctx.moveTo(r,0);ctx.arc(0,0,r,0,Math.PI*2);ctx.moveTo(length+r,0);ctx.arc(length,0,r,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawMergingCircles(ctx:CanvasRenderingContext2D,width:number,height:number,time:number,levels:readonly number[],palette:'colorful'|'green'|'warm'){
 const {columns,rows,radius,stepX,stepY}=circleLayout(width,height),scene=mergeScene(columns,rows,time);
 // Complete stationary bottom layer, never moved or removed by the animation.
 const blocksX=Math.ceil(columns/3);
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const block=Math.floor(row/3)*blocksX+Math.floor(col/3),level=levels[row*columns+col]??0;
  ctx.fillStyle=`hsl(${circleHue(block,scene.groups.length,0,palette)} 80% ${mergeLightness(1,0,level)}%)`;ctx.globalAlpha=1;ctx.beginPath();ctx.arc((col+.5)*stepX,(row+.5)*stepY,radius,0,Math.PI*2);ctx.fill();
 }
 let joined=0,active=0;
 for(const group of scene.groups){
  if(!group.selected)continue;
  const motion=pillMotion(group.phase,group.mode);if(motion.length<.0001)continue;
  const member=new Set(group.cells.map(([x,y])=>`${x}:${y}`));let level=0;
  for(const [x,y] of group.cells)level=Math.max(level,levels[(group.by*3+y)*columns+group.bx*3+x]??0);
  ctx.globalAlpha=Math.min(1,motion.length*12);
  ctx.fillStyle=`hsl(${circleHue(group.block,scene.groups.length,0,palette)} 80% ${mergeLightness(group.cells.length,motion.length,level)}%)`;
  for(const [x,y] of group.cells)for(const [nx,ny] of [[x+1,y],[x,y+1]]){
   if(!member.has(`${nx}:${ny}`))continue;
   const sx=(group.bx*3+(group.reverse?nx:x)+.5)*stepX,sy=(group.by*3+(group.reverse?ny:y)+.5)*stepY;
   const dx=(group.reverse?x-nx:nx-x)*stepX,dy=(group.reverse?y-ny:ny-y)*stepY;
   pill(ctx,sx+dx*motion.tail,sy+dy*motion.tail,sx+dx*motion.head,sy+dy*motion.head,radius);joined++;
  }
  // Four joined sides also cover the small central gap in a box.
  if(motion.length>.95)for(const [x,y] of group.cells)if(member.has(`${x+1}:${y}`)&&member.has(`${x}:${y+1}`)&&member.has(`${x+1}:${y+1}`)){
   const cx=(group.bx*3+x+1)*stepX,cy=(group.by*3+y+1)*stepY;
   ctx.fillRect(cx-(stepX/2-radius)-1,cy-(stepY/2-radius)-1,stepX-2*radius+2,stepY-2*radius+2);
  }
  active+=group.cells.length;
 }
 ctx.globalAlpha=1;return {joined,active,limit:scene.limit};
}
