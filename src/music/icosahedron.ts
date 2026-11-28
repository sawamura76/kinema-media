import type {ScopePoint} from './oscilloscopeMath';
const phi=(1+Math.sqrt(5))/2;
const raw:ScopePoint[]=[];for(const a of [-1,1])for(const b of [-1,1])raw.push([0,a,b*phi],[a,b*phi,0],[b*phi,0,a]);
export const ICOSA_VERTICES:ScopePoint[]=raw.map(p=>p.map(v=>v/Math.hypot(...p)*.6) as ScopePoint);
const distance=(a:ScopePoint,b:ScopePoint)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const edgeLength=Math.min(...ICOSA_VERTICES.flatMap((a,i)=>ICOSA_VERTICES.slice(i+1).map(b=>distance(a,b))));
export const ICOSA_EDGES:[number,number][]=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(Math.abs(distance(ICOSA_VERTICES[i],ICOSA_VERTICES[j])-edgeLength)<1e-8)ICOSA_EDGES.push([i,j]);

type Face=[number,number,number];
const dot=(a:readonly number[],b:readonly number[])=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const cross=(a:readonly number[],b:readonly number[])=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const edgeSet=new Set(ICOSA_EDGES.map(([a,b])=>`${a}:${b}`));
const joined=(a:number,b:number)=>edgeSet.has(`${Math.min(a,b)}:${Math.max(a,b)}`);
const unit=(v:ScopePoint)=>v.map(x=>x/Math.hypot(...v)) as ScopePoint;
const sphereVertices:ScopePoint[]=ICOSA_VERTICES.map(unit);let sphereFaces:Face[]=[];
for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)for(let c=b+1;c<12;c++)if(joined(a,b)&&joined(a,c)&&joined(b,c)){
 const va=sphereVertices[a],vb=sphereVertices[b],vc=sphereVertices[c],normal=cross(vb.map((v,i)=>v-va[i]),vc.map((v,i)=>v-va[i]));sphereFaces.push(dot(normal,va)>0?[a,b,c]:[a,c,b]);
}
// Three shared-midpoint subdivisions create a closed 642-vertex / 1280-face sphere.
for(let step=0;step<3;step++){
 const midpoints=new Map<string,number>();const midpoint=(a:number,b:number)=>{const key=`${Math.min(a,b)}:${Math.max(a,b)}`,found=midpoints.get(key);if(found!==undefined)return found;const index=sphereVertices.length;sphereVertices.push(unit(sphereVertices[a].map((v,i)=>(v+sphereVertices[b][i])/2) as ScopePoint));midpoints.set(key,index);return index;};
 sphereFaces=sphereFaces.flatMap(([a,b,c]):Face[]=>{const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);return [[a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]];});
}
const uniqueEdges=new Map<string,[number,number]>();for(const f of sphereFaces)for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3];uniqueEdges.set(`${Math.min(a,b)}:${Math.max(a,b)}`,[a,b]);}
const sphereEdges=[...uniqueEdges.values()];
const anchors=ICOSA_VERTICES.map(unit);
const weights=sphereVertices.map(v=>{const row=anchors.map(a=>Math.exp(7*(dot(v,a)-1))),sum=row.reduce((a,b)=>a+b,0);return row.map(w=>w/sum);});
const detail=sphereVertices.map(([x,y,z])=>.65+.22*Math.sin(x*8+y*3)*Math.cos(z*7-y*2)+.13*Math.sin(z*11+x*4)*Math.cos(y*9));
/** A continuous displaced surface; shared mesh vertices prevent cracks between triangles. */
export function displacedSphere(levels:readonly number[],gain:number,amount:number){
 const sensitivity=Number.isFinite(gain)?Math.max(.25,Math.min(3,gain)):1,strength=Number.isFinite(amount)?Math.max(0,Math.min(2,amount)):1;
 const bands=Array.from({length:12},(_,i)=>Math.tanh(Math.max(0,Math.min(1,Number.isFinite(levels[i])?levels[i]:0))*sensitivity*1.8));
 const displacement=weights.map((row,i)=>row.reduce((sum,w,j)=>sum+w*bands[j],0)*detail[i]*.5*strength);
 const vertices=sphereVertices.map((v,i)=>v.map(x=>x*(.68+displacement[i])) as ScopePoint);
 return {vertices,faces:sphereFaces,edges:sphereEdges.map(([a,b])=>[vertices[a],vertices[b]]),edgeSamples:2,vertexCount:vertices.length,spikeMotion:Math.max(...displacement)};
}
export function sphereSurface(shape:ReturnType<typeof displacedSphere>,angle:number,zoom:number,width:number,height:number,scale:number){
 const cy=Math.cos(angle),sy=Math.sin(angle),pitch=.5*Math.sin(angle*.71)+.25,cp=Math.cos(pitch),sp=Math.sin(pitch),roll=angle*.17,cr=Math.cos(roll),sr=Math.sin(roll),camera=3.2-(zoom-1)*.8;
 const rotated=shape.vertices.map(([x,y,z])=>{const ax=x*cy+z*sy,az=-x*sy+z*cy,ay=y*cp-az*sp,bz=y*sp+az*cp;return [ax*cr-ay*sr,ax*sr+ay*cr,bz] as ScopePoint;});
 const projected=rotated.map(([x,y,z]):[number,number]=>{const perspective=3.2/Math.max(1,camera-z),size=Math.min(width,height)*.48*scale*.65;return [width/2+x*perspective*size,height/2+y*perspective*size];});
 const faces=shape.faces.flatMap(indices=>{const [a,b,c]=indices.map(i=>rotated[i]),normal=cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])),center=a.map((v,i)=>(v+b[i]+c[i])/3);if(dot(normal,[-center[0],-center[1],camera-center[2]])<=0)return [];const length=Math.hypot(...normal),light=Math.max(0,dot(normal,[-.35,-.5,.79])/length);return [{indices,points:indices.map(i=>projected[i]),shade:.2+.8*light,depth:center[2]}];}).sort((a,b)=>a.depth-b.depth);
 const visibleEdges=new Map<string,[number,number]>();for(const f of faces)for(let i=0;i<3;i++){const a=f.indices[i],b=f.indices[(i+1)%3];visibleEdges.set(`${Math.min(a,b)}:${Math.max(a,b)}`,[a,b]);}
 return {faces,edges:[...visibleEdges.values()].map(([a,b])=>[projected[a],projected[b]])};
}
