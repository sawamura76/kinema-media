import kaiju from '../assets/tokyo/kaiju-actions.png';
import mecha from '../assets/tokyo/mecha-actions.png';
import duel from '../assets/tokyo/duel-actions.png';
export type PixelLandmark='kaiju'|'mecha'|'duel';
export interface SpriteRect{x:number;y:number;width:number;height:number;offsetY?:number}
export interface PixelSprite{image:HTMLImageElement;width:number;height:number;frames:SpriteRect[]}
export type TokyoPixelSprites=Record<PixelLandmark,PixelSprite>;
export function spriteBounds(pixels:Uint8ClampedArray,width:number,height:number){let left=width,top=height,right=-1,bottom=-1;for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}return right<0?{x:0,y:0,width,height}:{x:left,y:top,width:right-left+1,height:bottom-top+1}}
/** Fit every cell to one union box, while aligning feet without stretching crouched poses. */
export function spriteSheetLayout(pixels:Uint8ClampedArray,width:number,height:number,columns=3,rows=2){
 if(width%columns||height%rows||columns<1||rows<1)throw new Error('Invalid animation sheet grid');
 const cw=width/columns,ch=height/rows,boxes:SpriteRect[]=[];
 for(let i=0;i<columns*rows;i++){const ox=i%columns*cw,oy=Math.floor(i/columns)*ch;let left=cw,top=ch,right=-1,bottom=-1;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(pixels[((oy+y)*width+ox+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}boxes.push(right<0?{x:0,y:0,width:cw,height:ch}:{x:left,y:top,width:right-left+1,height:bottom-top+1})}
 const left=Math.min(...boxes.map(b=>b.x)),top=Math.min(...boxes.map(b=>b.y)),right=Math.max(...boxes.map(b=>b.x+b.width)),bottom=Math.max(...boxes.map(b=>b.y+b.height)),commonWidth=right-left,commonHeight=bottom-top;
 return {width:commonWidth,height:commonHeight,frames:boxes.map((b,i)=>{const ownBottom=b.y+b.height,offsetY=Math.max(0,commonHeight-ownBottom);return{x:i%columns*cw+left,y:Math.floor(i/columns)*ch+Math.max(0,ownBottom-commonHeight),width:commonWidth,height:commonHeight-offsetY,offsetY}})};
}
export function actionFrame(time:number,speed:number,count:number,enabled=true){if(!enabled||count<=1)return 0;return Math.floor((Number.isFinite(time)?Math.max(0,time):0)*(Number.isFinite(speed)?Math.max(0,speed):1)*2)%count}
let pending:Promise<TokyoPixelSprites>|null=null;
export function loadTokyoSprites(){if(!pending)pending=Promise.all((Object.entries({kaiju,mecha,duel}) as [PixelLandmark,string][]).map(([kind,url])=>new Promise<[PixelLandmark,PixelSprite]>((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const sample=document.createElement('canvas');sample.width=image.naturalWidth;sample.height=image.naturalHeight;const c=sample.getContext('2d')!;c.drawImage(image,0,0);const layout=spriteSheetLayout(c.getImageData(0,0,sample.width,sample.height).data,sample.width,sample.height);sample.width=sample.height=0;resolve([kind,{image,...layout}]);}catch(error){reject(error)}};image.onerror=()=>reject(new Error(`Unable to load ${kind} animation`));image.src=url;}))).then(entries=>Object.fromEntries(entries) as TokyoPixelSprites).catch(error=>{pending=null;throw error});return pending;}
