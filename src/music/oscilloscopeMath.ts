export type ScopeStyle='xy'|'orbit';
/** Centered normalized coordinates: circular modes keep equal X/Y scale at any aspect ratio. */
export function scopePoints(left:readonly number[],right:readonly number[],style:ScopeStyle,gain:number):{points:[number,number][];energy:number}{
 const count=Math.min(left.length,right.length);if(!count)return {points:[],energy:0};
 const clean=(v:number)=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
 const l=left.slice(0,count).map(clean),r=right.slice(0,count).map(clean);
 const lm=l.reduce((a,b)=>a+b,0)/count,rm=r.reduce((a,b)=>a+b,0)/count;
 const energy=Math.sqrt(l.reduce((sum,v,i)=>sum+(v-lm)**2+(r[i]-rm)**2,0)/(2*count));
 if(energy<.0001)return {points:[[0,0]],energy:0};
 const sensitivity=Number.isFinite(gain)?Math.max(.25,Math.min(3,gain)):1;
 const points=l.map((v,i):[number,number]=>{
  const x=Math.tanh((v-lm)*sensitivity*2),y=Math.tanh((r[i]-rm)*sensitivity*2);
  if(style==='xy')return [.88*x,-.88*y];
  const angle=i/Math.max(1,count-1)*Math.PI*2+(x-y)*.6,radius=.48+(x+y)*.15;
  return [Math.cos(angle)*radius,Math.sin(angle)*radius];
 });return {points,energy};
}
