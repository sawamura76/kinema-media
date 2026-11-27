export type ScopeStyle='xy'|'orbit'|'spiral'|'helix'|'rosette'|'torus'|'balls'|'waveform';
/** Centered normalized coordinates: circular modes keep equal X/Y scale at any aspect ratio. */
export function scopePoints(left:readonly number[],right:readonly number[],style:ScopeStyle,gain:number):{points:[number,number,number][];energy:number}{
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
export function projectScope(points:readonly [number,number,number][],angle:number,zoom=1):[number,number][]{
 const extent=Math.max(1,...points.map(([x,y,z])=>Math.hypot(x,y,z)));
 const fit=Math.min(.78,.9/(extent*1.15));
 const yaw=angle,pitch=.5*Math.sin(angle*.71)+.25,roll=angle*.17;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 return points.map(([x,y,z])=>{const ax=x*cy+z*sy,az=-x*sy+z*cy,ay=y*cp-az*sp,bz=y*sp+az*cp;const perspective=3.2/Math.max(1,3.2-bz-(zoom-1)*.8);return [(ax*cr-ay*sr)*perspective*fit,(ax*sr+ay*cr)*perspective*fit];});
}
