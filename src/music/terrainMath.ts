export interface TerrainState{rows:number[][];phase:number;generation:number}
export const TERRAIN_COLUMNS=41,TERRAIN_ROWS=32;
// Maximum ridge (.34) + recorded audio (.65) + live response (.12) = 1.11.
// Fixed clearance prevents camera collisions without music-driven camera bobbing.
export const TERRAIN_CAMERA_HEIGHT=1.45;
const ridge=(x:number,z:number)=>.16+.09*Math.sin(x*1.7+z*.21)+.055*Math.sin(x*3.1-z*.47)+.035*Math.cos(x*6.4+z*.13);
export function createTerrain():TerrainState{return {rows:Array.from({length:TERRAIN_ROWS},(_,z)=>Array.from({length:TERRAIN_COLUMNS},(_,x)=>ridge(x/5,z))),phase:0,generation:0};}
export function advanceTerrain(s:TerrainState,bands:readonly number[],dt:number,speed:number,moving:boolean){
 if(!moving)return;s.phase+=Math.max(0,Math.min(.1,dt))*Math.max(.1,speed/.15)*5;
 while(s.phase>=1){s.phase--;s.generation++;s.rows.shift();s.rows.push(Array.from({length:TERRAIN_COLUMNS},(_,x)=>ridge(x/5,s.generation+TERRAIN_ROWS)+Math.max(0,Math.min(1,bands[x]??0))*.65));}
}
export function projectTerrain(s:TerrainState,bands:readonly number[],motion:'travel'|'rotate',angle:number,width:number,height:number,scale:number,zoom:number){
 const vertices=s.rows.map((row,z)=>row.map((value,x):[number,number]=>{
  const base=motion==='rotate'?value*(1-s.phase)+(s.rows[Math.min(z+1,TERRAIN_ROWS-1)][x])*s.phase:value;
  const mountain=base+Math.max(0,Math.min(1,bands[x]??0))*.12;
  if(motion==='travel'){const depth=.65+(z-s.phase)*.18,focal=height*.8*scale*zoom;return [width/2+((x/(TERRAIN_COLUMNS-1)-.5)*5.5)/depth*focal,height*.27+(TERRAIN_CAMERA_HEIGHT-mountain)/depth*focal];}
  const px=(x/(TERRAIN_COLUMNS-1)-.5)*1.9,pz=(z/(TERRAIN_ROWS-1)-.5)*1.9,py=.17-mountain*.65,ax=px*Math.cos(angle)+pz*Math.sin(angle),az=-px*Math.sin(angle)+pz*Math.cos(angle),ay=py*Math.cos(.85)-az*Math.sin(.85),depth=py*Math.sin(.85)+az*Math.cos(.85),perspective=3.2/(3.2-depth),size=Math.min(width,height)*.32*scale*zoom;
  return [width/2+ax*perspective*size,height*.52+ay*perspective*size];
 }));
 const lines=[...vertices,...Array.from({length:TERRAIN_COLUMNS},(_,x)=>vertices.map(row=>row[x]))];return {lines,columns:TERRAIN_COLUMNS,rows:TERRAIN_ROWS,peak:Math.max(...s.rows.flat()),cameraHeight:TERRAIN_CAMERA_HEIGHT,cameraClearance:TERRAIN_CAMERA_HEIGHT-Math.max(...s.rows.flat())-Math.max(0,...bands.map(v=>Math.max(0,Math.min(1,v))))*.12};
}
