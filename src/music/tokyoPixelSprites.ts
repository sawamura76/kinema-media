import kaiju from '../assets/tokyo/kaiju-pixel.png';
import mecha from '../assets/tokyo/mecha-pixel.png';
import eva from '../assets/tokyo/eva-pixel.png';
import angel from '../assets/tokyo/angel-pixel.png';
export type PixelLandmark='kaiju'|'mecha'|'eva'|'angel';
export interface PixelSprite{image:HTMLImageElement;x:number;y:number;width:number;height:number}
export type TokyoPixelSprites=Record<PixelLandmark,PixelSprite>;
/** Ignore transparent padding when fitting a sprite, without altering the source art. */
export function spriteBounds(pixels:Uint8ClampedArray,width:number,height:number){let left=width,top=height,right=-1,bottom=-1;for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}return right<0?{x:0,y:0,width,height}:{x:left,y:top,width:right-left+1,height:bottom-top+1}}
let pending:Promise<TokyoPixelSprites>|null=null;
export function loadTokyoSprites(){if(!pending)pending=Promise.all((Object.entries({kaiju,mecha,eva,angel}) as [PixelLandmark,string][]).map(([kind,url])=>new Promise<[PixelLandmark,PixelSprite]>((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const sample=document.createElement('canvas');sample.width=image.naturalWidth;sample.height=image.naturalHeight;const c=sample.getContext('2d')!;c.drawImage(image,0,0);const bounds=spriteBounds(c.getImageData(0,0,sample.width,sample.height).data,sample.width,sample.height);sample.width=sample.height=0;resolve([kind,{image,...bounds}]);}catch(error){reject(error)}};image.onerror=()=>reject(new Error(`Unable to load ${kind} pixel art`));image.src=url;}))).then(entries=>Object.fromEntries(entries) as TokyoPixelSprites).catch(error=>{pending=null;throw error});return pending;}
