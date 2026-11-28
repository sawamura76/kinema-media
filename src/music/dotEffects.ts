import type {RGB} from './dotPalettes';
export type DotEffectKind='fireworks'|'ripples'|'snow'|'rain';
export interface Rocket{x:number;y:number;vx:number;vy:number;target:number;color:number;power:number}
export interface Spark{x:number;y:number;vx:number;vy:number;life:number;total:number;color:number}
export interface Wave{x:number;y:number;radius:number;age:number;life:number;speed:number;color:number;power:number}
export interface DotEffectState{kind:DotEffectKind;aspect:number;time:number;next:number;rockets:Rocket[];sparks:Spark[];waves:Wave[];events:number;bursts:number;weatherAmount:number;weatherCredit:number}
export function createDotEffect(kind:DotEffectKind):DotEffectState{return {kind,aspect:1,time:0,next:.15,rockets:[],sparks:[],waves:[],events:0,bursts:0,weatherAmount:1,weatherCredit:0};}
export function dotEffectGrid(width:number,height:number,columns:number){columns=Math.max(8,Math.min(96,Math.round(columns)));const rows=Math.max(3,Math.round(columns*height/width));return {columns,rows,count:columns*rows,stepX:width/columns,stepY:height/rows,radius:Math.min(width/columns,height/rows)*.3};}
export function advanceDotEffect(s:DotEffectState,dt:number,aspect:number,beat:number,timing:'ambient'|'beat'|'both',colorCount:number,random:()=>number=Math.random,weatherAmount=1){
 dt=Math.max(0,Math.min(.1,dt));if(dt===0)return;
 if(s.aspect!==aspect){const ratio=aspect/s.aspect;for(const p of [...s.rockets,...s.sparks,...s.waves])p.x*=ratio;for(const p of [...s.rockets,...s.sparks])p.vx*=ratio;s.aspect=aspect;}
 if(s.kind==='snow'||s.kind==='rain'){const amount=Number.isFinite(weatherAmount)?Math.max(.1,Math.min(3,weatherAmount)):1;if(amount<s.weatherAmount){const ratio=amount/s.weatherAmount;s.sparks=s.sparks.filter((_,i)=>Math.floor((i+1)*ratio)>Math.floor(i*ratio));}if(amount!==s.weatherAmount)s.weatherCredit=0;s.weatherAmount=amount;}
 s.time+=dt;const hit=timing!=='ambient'&&beat>0,ambient=timing!=='beat'&&s.time>=s.next;
 if(hit||ambient){s.next=s.time+(s.kind==='snow'?.08:s.kind==='rain'?.035:s.kind==='fireworks'?1.2:1)+random()*(s.kind==='snow'?.06:s.kind==='rain'?.025:.9);const power=hit?Math.min(1,beat):.35;
  for(let n=0;n<(hit&&beat>.75?2:1);n++){
   const color=Math.floor(random()*Math.max(1,colorCount));
   if(s.kind==='fireworks'){if(s.rockets.length>=4)break;s.rockets.push({x:(.12+random()*.76)*aspect,y:1.03,vx:(random()-.5)*.12,vy:-.7-random()*.25,target:.12+random()*.38,color,power});}
   else if(s.kind==='snow'||s.kind==='rain'){const rain=s.kind==='rain',initial=s.events===0&&!hit,base=hit?8:initial?(rain?24:48):2;s.weatherCredit+=base*s.weatherAmount;const count=Math.floor(s.weatherCredit);s.weatherCredit-=count;for(let j=0;j<count;j++){const life=rain?1.5:9;s.sparks.push({x:random()*aspect,y:initial?random():-.04-random()*.1,vx:rain?.16:(random()-.5)*.045,vy:rain?.75+random()*.35:.07+random()*.06,life,total:life,color});}}
   else{if(s.waves.length>=10)s.waves.shift();s.waves.push({x:(.08+random()*.84)*aspect,y:.1+random()*.8,radius:0,age:0,life:4.5+random()*1.5,speed:.19+power*.09,color,power});}
   s.events++;
  }
 }
 const remaining:Rocket[]=[];
 for(const rocket of s.rockets){rocket.x+=rocket.vx*dt;rocket.y+=rocket.vy*dt;rocket.vy+=.22*dt;
  if(rocket.y<=rocket.target||rocket.vy>=0){const count=36+Math.round(rocket.power*42);for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+(random()-.5)*.12,speed=(.1+random()*.27)*(1+rocket.power*.4),life=1.2+random()*1.8;s.sparks.push({x:rocket.x,y:rocket.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life,total:life,color:random()<.15?(rocket.color+1)%colorCount:rocket.color});}s.bursts++;}
  else remaining.push(rocket);
 }
 s.rockets=remaining;for(const spark of s.sparks){spark.life-=dt;if(s.kind==='fireworks'){spark.vx*=Math.exp(-dt*.32);spark.vy=spark.vy*Math.exp(-dt*.22)+.15*dt;}else if(s.kind==='snow')spark.x+=Math.sin(s.time*1.2+spark.total+spark.vy*80)*.03*dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;}
 s.sparks=s.sparks.filter(p=>p.life>0&&p.x>-.1&&p.x<aspect+.1&&p.y>-.2&&p.y<1.15).slice(-500);
 for(const wave of s.waves){wave.age+=dt;wave.radius+=wave.speed*dt;}s.waves=s.waves.filter(w=>w.age<w.life);
}
export interface DotEffectField{key:string;rgb:Float32Array}
export function createDotEffectField():DotEffectField{return {key:'',rgb:new Float32Array()};}
export function drawDotEffect(ctx:CanvasRenderingContext2D,width:number,height:number,s:DotEffectState,field:DotEffectField,columns:number,colors:readonly RGB[],dt:number){
 const grid=dotEffectGrid(width,height,columns),key=`${s.kind}:${s.weatherAmount}:${grid.columns}:${grid.rows}:${colors.map(c=>c.join(',')).join(';')}`;
 if(field.key!==key){field.key=key;field.rgb=new Float32Array(grid.count*3);}const rgb=field.rgb;
 if(s.kind!=='ripples'){
  const decay=Math.exp(-dt/(s.kind==='rain'?.12:s.kind==='snow'?.045:.3));for(let i=0;i<rgb.length;i++)rgb[i]*=decay;
  const deposit=(x:number,y:number,color:number,amount:number)=>{const gx=x/s.aspect*grid.columns-.5,gy=y*grid.rows-.5,bx=Math.floor(gx),by=Math.floor(gy),paint=colors[color%colors.length];for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++){const col=bx+dx,row=by+dy;if(col<0||col>=grid.columns||row<0||row>=grid.rows)continue;const gain=(dx?gx-bx:1-gx+bx)*(dy?gy-by:1-gy+by)*amount,offset=(row*grid.columns+col)*3;for(let c=0;c<3;c++)rgb[offset+c]+=paint[c]/255*gain;}};
  for(const rocket of s.rockets)deposit(rocket.x,rocket.y,rocket.color,1.8);
  for(const spark of s.sparks)deposit(spark.x,spark.y,spark.color,s.kind==='snow'?Math.min(1,spark.life)*1.5:s.kind==='rain'?1.5:Math.min(1,spark.life/.7)*.8);
 }else{
  rgb.fill(0);for(let row=0;row<grid.rows;row++)for(let col=0;col<grid.columns;col++){
   const x=(col+.5)/grid.columns*s.aspect,y=(row+.5)/grid.rows,offset=(row*grid.columns+col)*3;
   for(const wave of s.waves){const distance=Math.hypot(x-wave.x,y-wave.y),delta=distance-wave.radius;
    if(Math.abs(delta)>.24)continue;const ring=Math.max(0,Math.cos(delta*54))*Math.exp(-((delta/.1)**2)),fade=Math.max(0,1-wave.age/wave.life),gain=ring*fade*(.75+wave.power*.6),paint=colors[wave.color%colors.length];for(let c=0;c<3;c++)rgb[offset+c]+=paint[c]/255*gain;
   }
  }
 }
 for(let i=0;i<grid.count;i++){const offset=i*3,peak=Math.max(rgb[offset],rgb[offset+1],rgb[offset+2]),energy=Math.min(1,peak),x=(i%grid.columns+.5)*grid.stepX,y=(Math.floor(i/grid.columns)+.5)*grid.stepY;
  ctx.globalAlpha=.035;ctx.fillStyle=`rgb(${colors[0].join(' ')})`;ctx.beginPath();ctx.arc(x,y,grid.radius*.75,0,Math.PI*2);ctx.fill();if(peak<.02)continue;
  ctx.fillStyle=`rgb(${[0,1,2].map(c=>Math.round(Math.min(1,rgb[offset+c]/Math.max(1,peak))*255)).join(' ')})`;
  if(energy>.12){ctx.globalAlpha=energy*.18;ctx.beginPath();ctx.arc(x,y,grid.radius*1.48,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=Math.min(1,.15+energy);ctx.beginPath();ctx.arc(x,y,grid.radius*(.6+energy*.6),0,Math.PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;return grid;
}
