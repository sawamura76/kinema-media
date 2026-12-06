/** Autonomous missile-defense simulation. Musical onsets schedule defensive salvos. */
export interface Point{x:number;y:number}
export interface Missile extends Point{start:Point;target:Point;speed:number;age:number;defensive:boolean}
export interface Blast extends Point{age:number;life:number;size:number;defensive:boolean}
export interface City extends Point{alive:boolean}
export interface DefenseWorld{columns:number;rows:number;cities:City[];bases:Point[];missiles:Missile[];blasts:Blast[];time:number;spawn:number;rebuild:number;shots:number;beats:number;intercepts:number;wave:number}
export interface DefenseConfig{incoming:number;speed:number;radius:number}
export function createDefense(columns=96,rows=54,random:()=>number=Math.random):DefenseWorld{
 columns=Math.max(24,Math.min(160,Math.round(columns)));rows=Math.max(16,Math.min(128,Math.round(rows)));
 const w:DefenseWorld={columns,rows,cities:[.19,.29,.41,.59,.71,.81].map(x=>({x:x*columns,y:rows-4,alive:true})),bases:[.06,.5,.94].map(x=>({x:x*columns,y:rows-4})),missiles:[],blasts:[],time:0,spawn:0,rebuild:0,shots:0,beats:0,intercepts:0,wave:1};
 for(let i=0;i<9;i++)incoming(w,random,random()*.42*rows);return w;
}
function incoming(w:DefenseWorld,random:()=>number,y=0){
 if(w.missiles.filter(m=>!m.defensive).length>=48)return;
 const targets=[...w.cities.filter(c=>c.alive),...w.bases],target=targets[Math.floor(random()*targets.length)],start={x:random()*w.columns,y:-1};
 const p={x:start.x+(target.x-start.x)*y/w.rows,y};
 w.missiles.push({...p,start,target:{x:target.x,y:target.y},speed:w.rows*(.035+random()*.025),age:0,defensive:false});
}
function explode(w:DefenseWorld,p:Point,defensive:boolean,radius:number){if(w.blasts.length<40)w.blasts.push({...p,age:0,life:defensive?2.6:1.7,size:w.columns*(defensive?.065:.035)*radius,defensive});}
export function blastRadius(b:Blast){const t=b.age/b.life;return b.size*Math.sin(Math.PI*Math.max(0,Math.min(1,t)));}
/** Nearby threats are more likely targets; low incoming missiles receive extra urgency. */
export function fireDefense(w:DefenseWorld,count:number,beat=false,random:()=>number=Math.random){
 let fired=0;const chosen=new Set<Missile>();
 for(let i=0;i<Math.max(1,Math.min(3,Math.round(count)));i++){
  const available=w.bases.filter(base=>!w.missiles.some(m=>m.defensive&&m.start.x===base.x&&m.start.y===base.y));
  if(!available.length)break;
  const options:{base:Point;threat:Missile;weight:number}[]=[];
  for(const threat of w.missiles.filter(m=>!m.defensive&&!chosen.has(m)))for(const base of available){const distance=Math.hypot(threat.x-base.x,threat.y-base.y);options.push({base,threat,weight:(1+threat.y/w.rows*2)/((distance+5)**2)});}
  if(!options.length)break;let roll=random()*options.reduce((v,o)=>v+o.weight,0),pick=options[options.length-1];for(const option of options){roll-=option.weight;if(roll<=0){pick=option;break}}
  const {base,threat}=pick;chosen.add(threat);const distance=Math.hypot(threat.target.x-threat.x,threat.target.y-threat.y),flight=Math.hypot(threat.x-base.x,threat.y-base.y)/(w.rows*.75),advance=Math.min(.8,flight*threat.speed/Math.max(.01,distance));
  const target={x:threat.x+(threat.target.x-threat.x)*advance,y:Math.min(w.rows-7,threat.y+(threat.target.y-threat.y)*advance)};
  w.missiles.push({...base,start:{...base},target,speed:w.rows*.75,age:0,defensive:true});w.shots++;fired++;
 }
 if(beat&&fired)w.beats++;return fired;
}
export function advanceDefense(w:DefenseWorld,dt:number,config:DefenseConfig,random:()=>number=Math.random){
 dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;if(!dt)return;w.time+=dt;w.spawn+=dt*config.incoming;while(w.spawn>=.85){incoming(w,random);w.spawn-=.85;}
 for(const b of w.blasts)b.age+=dt;w.blasts=w.blasts.filter(b=>b.age<b.life);
 const survivors:Missile[]=[];
 for(const m of w.missiles){m.age+=dt;const dx=m.target.x-m.x,dy=m.target.y-m.y,d=Math.hypot(dx,dy),step=m.speed*dt*config.speed;
  if(d<=step){if(m.defensive)explode(w,m.target,true,config.radius);else{explode(w,m.target,false,1);for(const city of w.cities)if(Math.abs(city.x-m.target.x)<w.columns*.035)city.alive=false;}continue;}
  m.x+=dx/d*step;m.y+=dy/d*step;
  if(!m.defensive&&w.blasts.some(b=>Math.hypot(b.x-m.x,b.y-m.y)<=blastRadius(b))){w.intercepts++;explode(w,m,true,config.radius*.7);continue;}
  survivors.push(m);
 }w.missiles=survivors;
 // The visualizer keeps playing after a lost city; rebuild the skyline between waves.
 w.rebuild+=dt;if(w.rebuild>24||(!w.cities.some(c=>c.alive)&&w.rebuild>5)){w.cities.forEach(c=>c.alive=true);w.rebuild=0;w.wave++;}
}
