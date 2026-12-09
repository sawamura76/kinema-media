import kaiju from '../assets/tokyo/kaiju-actions.png';
import mecha from '../assets/tokyo/mecha-actions.png';
import duel from '../assets/tokyo/duel-actions.png';
export type PixelLandmark='kaiju'|'mecha'|'duel';
export interface SpriteRect{x:number;y:number;width:number;height:number;offsetX?:number;offsetY?:number}
export interface PixelSprite{image:HTMLImageElement;width:number;height:number;frames:SpriteRect[]}
export type TokyoPixelSprites=Record<PixelLandmark,PixelSprite>;
export function spriteBounds(pixels:Uint8ClampedArray,width:number,height:number){let left=width,top=height,right=-1,bottom=-1;for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}return right<0?{x:0,y:0,width,height}:{x:left,y:top,width:right-left+1,height:bottom-top+1}}
/** Source windows can cross nominal grid boundaries to retain muzzle flashes. */
export interface SpriteWindow{x:number;y:number;width:number;height:number;originX:number;originY:number}
export const MECHA_WINDOWS:SpriteWindow[]=[
 {x:0,y:0,width:512,height:512,originX:0,originY:0},
 {x:512,y:0,width:488,height:512,originX:512,originY:0},
 {x:1000,y:0,width:536,height:512,originX:1024,originY:0},
 {x:0,y:512,width:480,height:512,originX:0,originY:512},
 {x:480,y:512,width:544,height:512,originX:512,originY:512},
 {x:1024,y:512,width:512,height:512,originX:1024,originY:512}
];
export function spriteSheetLayout(pixels:Uint8ClampedArray,width:number,height:number,columns=3,rows=2,windows?:SpriteWindow[]){
 if(width%columns||height%rows||columns<1||rows<1)throw new Error('Invalid animation sheet grid');
 const cw=width/columns,ch=height/rows;
 const cells=windows??Array.from({length:columns*rows},(_,i)=>({x:i%columns*cw,y:Math.floor(i/columns)*ch,width:cw,height:ch,originX:i%columns*cw,originY:Math.floor(i/columns)*ch}));
 const boxes=cells.map(w=>{let left=w.width,top=w.height,right=-1,bottom=-1;for(let y=0;y<w.height;y++)for(let x=0;x<w.width;x++)if(pixels[((w.y+y)*width+w.x+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}return right<0?{x:0,y:0,width:cw,height:ch}:{x:w.x-w.originX+left,y:w.y-w.originY+top,width:right-left+1,height:bottom-top+1}});
 const left=Math.min(...boxes.map(b=>b.x)),top=Math.min(...boxes.map(b=>b.y)),right=Math.max(...boxes.map(b=>b.x+b.width)),bottom=Math.max(...boxes.map(b=>b.y+b.height)),commonWidth=right-left,commonHeight=bottom-top;
 return {width:commonWidth,height:commonHeight,frames:boxes.map((b,i)=>{const w=cells[i],desiredX=w.originX+left,desiredY=w.originY+b.y+b.height-commonHeight,x=Math.max(w.x,desiredX),y=Math.max(w.y,desiredY);return{x,y,width:Math.min(w.x+w.width,desiredX+commonWidth)-x,height:Math.min(w.y+w.height,desiredY+commonHeight)-y,offsetX:x-desiredX,offsetY:y-desiredY}})};
}
export function actionFrame(time:number,speed:number,count:number,enabled=true){if(!enabled||count<=1)return 0;return Math.floor((Number.isFinite(time)?Math.max(0,time):0)*(Number.isFinite(speed)?Math.max(0,speed):1)*2)%count}
let pending:Promise<TokyoPixelSprites>|null=null;
export function loadTokyoSprites(){if(!pending)pending=Promise.all((Object.entries({kaiju,mecha,duel}) as [PixelLandmark,string][]).map(([kind,url])=>new Promise<[PixelLandmark,PixelSprite]>((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const sample=document.createElement('canvas');sample.width=image.naturalWidth;sample.height=image.naturalHeight;const c=sample.getContext('2d')!;c.drawImage(image,0,0);const layout=spriteSheetLayout(c.getImageData(0,0,sample.width,sample.height).data,sample.width,sample.height,3,2,kind==='mecha'?MECHA_WINDOWS:undefined);sample.width=sample.height=0;resolve([kind,{image,...layout}]);}catch(error){reject(error)}};image.onerror=()=>reject(new Error(`Unable to load ${kind} animation`));image.src=url;}))).then(entries=>Object.fromEntries(entries) as TokyoPixelSprites).catch(error=>{pending=null;throw error});return pending;}
