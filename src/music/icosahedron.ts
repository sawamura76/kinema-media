import type {ScopePoint} from './oscilloscopeMath';
const phi=(1+Math.sqrt(5))/2;
const raw:ScopePoint[]=[];for(const a of [-1,1])for(const b of [-1,1])raw.push([0,a,b*phi],[a,b*phi,0],[b*phi,0,a]);
export const ICOSA_VERTICES:ScopePoint[]=raw.map(p=>p.map(v=>v/Math.hypot(...p)*.6) as ScopePoint);
const distance=(a:ScopePoint,b:ScopePoint)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const edgeLength=Math.min(...ICOSA_VERTICES.flatMap((a,i)=>ICOSA_VERTICES.slice(i+1).map(b=>distance(a,b))));
export const ICOSA_EDGES:[number,number][]=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(Math.abs(distance(ICOSA_VERTICES[i],ICOSA_VERTICES[j])-edgeLength)<1e-8)ICOSA_EDGES.push([i,j]);
const dot=(a:readonly number[],b:readonly number[])=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const rings=ICOSA_VERTICES.map((v,i)=>{const neighbors=ICOSA_EDGES.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]),normal=v.map(x=>x/.6),p=ICOSA_VERTICES[neighbors[0]],axis=p.map((x,j)=>x-normal[j]*dot(p,normal)),length=Math.hypot(...axis),u=axis.map(x=>x/length),t=[normal[1]*u[2]-normal[2]*u[1],normal[2]*u[0]-normal[0]*u[2],normal[0]*u[1]-normal[1]*u[0]];
 return neighbors.sort((a,b)=>Math.atan2(dot(ICOSA_VERTICES[a],t),dot(ICOSA_VERTICES[a],u))-Math.atan2(dot(ICOSA_VERTICES[b],t),dot(ICOSA_VERTICES[b],u))).map(n=>v.map((x,j)=>x*.75+ICOSA_VERTICES[n][j]*.25) as ScopePoint);
});
/** Five triangular spike faces share each vertex of the regular icosahedron. */
export function spikedIcosahedron(levels:readonly number[],gain:number,amount:number){
 const sensitivity=Number.isFinite(gain)?Math.max(.25,Math.min(3,gain)):1,strength=Number.isFinite(amount)?Math.max(0,Math.min(2,amount)):1;
 const movement=ICOSA_VERTICES.map((_,i)=>Math.tanh(Math.max(0,Math.min(1,Number.isFinite(levels[i])?levels[i]:0))*sensitivity*1.8)*.65*strength);
 const tips=ICOSA_VERTICES.map((v,i)=>v.map(x=>x*(1+movement[i]/.6)) as ScopePoint),edges:ScopePoint[][]=ICOSA_EDGES.map(([a,b])=>[ICOSA_VERTICES[a],ICOSA_VERTICES[b]]);
 rings.forEach((ring,i)=>ring.forEach((p,j)=>{edges.push([p,ring[(j+1)%5]],[p,tips[i]]);}));
 return {edges,edgeSamples:2,tips,spikeMotion:Math.max(...movement),vertices:12};
}
