export interface CollageSticker{id:number;path:string;x:number;y:number;size:number;angle:number}
export function collageSticker(paths:readonly string[],id:number,size:number,previous:string|null=null,random:()=>number=Math.random):CollageSticker|null{
 const pool=paths.length>1?paths.filter(path=>path!==previous):paths;if(!pool.length)return null;
 return {id,path:pool[Math.min(pool.length-1,Math.floor(random()*pool.length))],x:random(),y:random(),size:Math.max(.12,Math.min(.6,size))*(.7+random()*.6),angle:(random()-.5)*48};
}
