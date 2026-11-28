export type ScopeStyle='xy'|'orbit'|'spiral'|'helix'|'rosette'|'torus'|'balls'|'waveform'|'cube'|'terrain'|'icosa';
/** Centered normalized coordinates: circular modes keep equal X/Y scale at any aspect ratio. */
export function scopePoints(left:readonly number[],right:readonly number[],style:ScopeStyle,gain:number):{points:[number,number,number][];energy:number}{
 if(style==='cube'){const cube=cubeWaveforms(left,right,gain);return {points:cube.edges.flat(),energy:cube.energy};}
 const count=Math.min(left.length,right.length);if(!count)return {points:[],energy:0};
 const clean=(v:number)=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
 const l=left.slice(0,count).map(clean),r=right.slice(0,count).map(clean);
 const lm=l.reduce((a,b)=>a+b,0)/count,rm=r.reduce((a,b)=>a+b,0)/count;
 const energy=Math.sqrt(l.reduce((sum,v,i)=>sum+(v-lm)**2+(r[i]-rm)**2,0)/(2*count));
 if(energy<.0001)return {points:style==='waveform'?[[-1,0,0],[1,0,0]]:[[0,0,0]],energy:0};
 const sensitivity=Number.isFinite(gain)?Math.max(style==='waveform'?.1:.25,Math.min(3,gain)):1;
 if(style==='waveform'){
  // Use the stronger channel so out-of-phase stereo never cancels the trace.
  const leftPower=l.reduce((sum,v)=>sum+(v-lm)**2,0),rightPower=r.reduce((sum,v)=>sum+(v-rm)**2,0),channel=leftPower>=rightPower?l:r,mean=leftPower>=rightPower?lm:rm;
  // Trigger near a rising zero crossing to keep consecutive sweeps steady.
  let start=0;for(let i=1;i<Math.min(256,count/4);i++)if(channel[i-1]<=mean&&channel[i]>mean){start=i;break;}
  const length=Math.max(1,count-start);return {points:channel.slice(start).map((value,i):[number,number,number]=>[-1+2*i/Math.max(1,length-1),-Math.tanh((value-mean)*sensitivity*2)*.88,0]),energy};
 }
 const points=l.map((v,i):[number,number,number]=>{
  const x=Math.tanh((v-lm)*sensitivity*2),y=Math.tanh((r[i]-rm)*sensitivity*2);
  if(style==='xy')return [.88*x,-.88*y,0];
  const progress=i/Math.max(1,count-1),theta=progress*Math.PI*6;
  if(style==='spiral'){const radius=.08+progress*.64+(x+y)*.045;return [Math.cos(theta)*radius,Math.sin(theta)*radius,.18*Math.sin(theta/2)+(x-y)*.08];}
  if(style==='torus'){const a=progress*Math.PI*2,coil=a*12,tube=.15+(x+y)*.035,radius=.48+tube*Math.cos(coil);return [Math.cos(a)*radius,Math.sin(a)*radius,tube*Math.sin(coil)];}
  if(style==='helix')return [Math.cos(theta)*(.46+(x+y)*.07),Math.sin(theta)*(.46+(x+y)*.07),(progress-.5)*1.2+(x-y)*.08];
  if(style==='rosette'){const a=progress*Math.PI*2,r=.43+.19*Math.cos(5*a)+(x+y)*.06;return [Math.cos(a)*r,Math.sin(a)*r,.22*Math.sin(3*a)+(x-y)*.08];}
  const angle=i/Math.max(1,count-1)*Math.PI*2+(x-y)*.6,radius=.48+(x+y)*.15;
  return [Math.cos(angle)*radius,Math.sin(angle)*radius,0];
 });return {points,energy};
}

/** Rotate actual 3D vertices, then project through a fixed perspective camera. */
export function projectScope(points:readonly [number,number,number][],angle:number,zoom=1,fixedExtent?:number):[number,number][]{
 const extent=fixedExtent??Math.max(1,...points.map(([x,y,z])=>Math.hypot(x,y,z)));
 const fit=Math.min(.78,.9/(extent*1.15));
 const yaw=angle,pitch=.5*Math.sin(angle*.71)+.25,roll=angle*.17;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 return points.map(([x,y,z])=>{const ax=x*cy+z*sy,az=-x*sy+z*cy,ay=y*cp-az*sp,bz=y*sp+az*cp;const perspective=3.2/Math.max(1,3.2-bz-(zoom-1)*.8);return [(ax*cr-ay*sr)*perspective*fit,(ax*sr+ay*cr)*perspective*fit];});
}

export type ScopePoint=[number,number,number];
/** Twelve unique cube edges, each its own triggered PCM trace with shared corner vertices. */
export function cubeWaveforms(left:readonly number[],right:readonly number[],gain:number,cornerAmount=1,levels?:readonly number[],edgeWaveform=true){
 const wave=scopePoints(left,right,'waveform',gain),count=Math.min(left.length,right.length),clean=(v:number)=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0,meanL=count?left.reduce((sum,v)=>sum+clean(v),0)/count:0,meanR=count?right.reduce((sum,v)=>sum+clean(v),0)/count:0;
 const movement=Number.isFinite(cornerAmount)?Math.max(0,Math.min(2,cornerAmount)):1,sensitivity=Number.isFinite(gain)?Math.max(.25,Math.min(3,gain)):1;
 const cornerLevels=Array.from({length:8},(_,i)=>{if(levels)return Math.tanh(Math.max(0,Math.min(1,levels[i]??0))*sensitivity);const start=Math.floor(i*count/8),end=Math.floor((i+1)*count/8);let sum=0;for(let j=start;j<end;j++)sum+=((clean(left[j])-meanL)**2+(clean(right[j])-meanR)**2)/2;return Math.tanh(Math.sqrt(sum/Math.max(1,end-start))*sensitivity*2);});
 const vertices:ScopePoint[]=cornerLevels.map((power,i)=>{const radius=.52+power*.48*movement;return [(i&1)?radius:-radius,(i&2)?radius:-radius,(i&4)?radius:-radius];});
 const pairs:[number,number][]=[];for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(i&bit))pairs.push([i,i|bit]);
 const edgeSamples=edgeWaveform?193:2;let amplitude=0;
 const edges=pairs.map(([from,to])=>{const a=vertices[from],b=vertices[to],center=a.map((v,j)=>(v+b[j])/2),direction=b.map((v,j)=>v-a[j]),along=center.reduce((sum,v,j)=>sum+v*direction[j],0)/direction.reduce((sum,v)=>sum+v*v,0),perpendicular=center.map((v,j)=>v-along*direction[j]),length=Math.hypot(...perpendicular),normal=perpendicular.map(v=>v/length);
  return Array.from({length:edgeSamples},(_,i):ScopePoint=>{if(i===0)return [...a];if(i===edgeSamples-1)return [...b];const t=i/(edgeSamples-1),index=t*Math.max(0,wave.points.length-1),low=Math.floor(index),fraction=index-low,first=wave.points[low]?.[1]??0,second=wave.points[Math.min(low+1,wave.points.length-1)]?.[1]??0;
   const displacement=i===0||i===edgeSamples-1?0:(first+(second-first)*fraction)*.18*Math.sin(Math.PI*t);amplitude=Math.max(amplitude,Math.abs(displacement));
   return a.map((v,j)=>v+(b[j]-v)*t+normal[j]*displacement) as ScopePoint;
  });
 });return {edges,edgeSamples,energy:wave.energy,amplitude,cornerMotion:Math.max(...cornerLevels)*.48*movement};
}
