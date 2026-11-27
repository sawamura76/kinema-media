export interface BeatDetector {previous:number[];mean:number;variance:number;elapsed:number;cooldown:number;count:number}
export function createBeatDetector():BeatDetector{return {previous:[],mean:0,variance:0,elapsed:0,cooldown:0,count:0};}
/** Adaptive spectral-onset detector, not a synthetic clock or volume threshold. */
export function detectBeat(state:BeatDetector,bins:Float64Array,dt:number,sensitivity=1){
 dt=Math.max(0,Math.min(.1,dt));state.elapsed+=dt;state.cooldown=Math.max(0,state.cooldown-dt);
 const bands=Array.from({length:24},(_,i)=>{const low=40*(12000/40)**(i/24),high=40*(12000/40)**((i+1)/24);const start=Math.max(1,Math.floor(low*1024/44100)),end=Math.min(bins.length,Math.max(start+1,Math.ceil(high*1024/44100)));let peak=0;for(let k=start;k<end;k++)peak=Math.max(peak,bins[k]??0);return Math.sqrt(Math.max(0,peak));});
 const flux=bands.reduce((sum,value,i)=>sum+Math.max(0,value-(state.previous[i]??value)),0)/bands.length;state.previous=bands;
 const energy=Math.max(0,...bands),gain=Math.max(.5,Math.min(3,sensitivity));
 const threshold=Math.max(.0015,(state.mean*1.6+Math.sqrt(state.variance)*.8))/gain;
 const beat=state.elapsed>.35&&state.cooldown===0&&energy>.015&&flux>threshold;
 const alpha=1-Math.exp(-dt/1.5),delta=flux-state.mean;state.mean+=delta*alpha;state.variance+=(delta*delta-state.variance)*alpha;
 if(!beat)return 0;state.cooldown=.22;state.count++;return Math.min(1,flux/(threshold*4));
}
