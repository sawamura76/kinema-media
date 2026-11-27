export interface BounceBall {x:number;y:number;vx:number;vy:number;life:number;total:number}
export const BALL_LIMIT=32;
export function newBall(random:()=>number=Math.random,x=.5,y=.5):BounceBall{const angle=random()*Math.PI*2,speed=.25+random()*.5,life=12+random()*12;return {x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life,total:life};}
export function ballSplitCount(value:number):number{return value<.5?2:value<.75?3:value<.85?4:1;}
/** Coordinates are viewport fractions, velocities use the shorter edge per second. */
export function advanceBalls(previous:readonly BounceBall[],dt:number,width:number,height:number,random:()=>number=Math.random,radiusFactor=1):BounceBall[]{
 let survivor=-1;for(let i=0;i<previous.length;i++)if(survivor<0||previous[i].life>previous[survivor].life)survivor=i;
 const size=Math.min(width,height),rx=.013*radiusFactor*size/width,ry=.013*radiusFactor*size/height,result:BounceBall[]=[];
 for(let index=0;index<previous.length;index++){const before=previous[index];if(result.length>=BALL_LIMIT)break;const remaining=before.life-dt;const ball={...before,life:index===survivor&&remaining<1.5?12+random()*12:remaining};if(ball.life<=0)continue;ball.x+=ball.vx*dt*size/width;ball.y+=ball.vy*dt*size/height;const hitX=ball.x<rx||ball.x>1-rx,hitY=ball.y<ry||ball.y>1-ry;
 if(hitX||hitY){ball.x=Math.max(rx,Math.min(1-rx,ball.x));ball.y=Math.max(ry,Math.min(1-ry,ball.y));const speed=.2+random()*.8,angle=random()*Math.PI*2;ball.vx=Math.cos(angle)*speed;ball.vy=Math.sin(angle)*speed;if(hitX)ball.vx=(ball.x<.5?1:-1)*Math.max(.12,Math.abs(ball.vx));if(hitY)ball.vy=(ball.y<.5?1:-1)*Math.max(.12,Math.abs(ball.vy));ball.life=Math.min(ball.life,12+random()*12);
 const split=ballSplitCount(random());
 for(let i=1;i<split&&result.length<BALL_LIMIT-1;i++){const child=newBall(random,ball.x,ball.y);if(hitX)child.vx=(ball.x<.5?1:-1)*Math.max(.12,Math.abs(child.vx));if(hitY)child.vy=(ball.y<.5?1:-1)*Math.max(.12,Math.abs(child.vy));result.push(child);}}
 result.push(ball);}
 return result.length?result:[newBall(random)];
}
