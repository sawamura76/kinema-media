import type {TokyoPixelSprites} from './tokyoPixelSprites';
export const TOKYO_LANDMARKS=['tower','kaiju','mecha','duel'] as const;
export type TokyoLandmark=typeof TOKYO_LANDMARKS[number];
export const LANDMARK_SPACING=1.2;
export function landmarkPositions(travelScreens:number){const period=TOKYO_LANDMARKS.length*LANDMARK_SPACING,offset=((travelScreens%period)+period)%period;return TOKYO_LANDMARKS.map((kind,i)=>{let x=.53+i*LANDMARK_SPACING-offset;while(x<-.4)x+=period;return {kind,x}})}
/** Pixel-grid render cache; only the tower uses procedural drawing. */
export function landmarkSprite(kind:TokyoLandmark,height:number,images:TokyoPixelSprites|null):HTMLCanvasElement[]|null{
 if(kind!=='tower'){const sprite=images?.[kind];if(!sprite)return null;return sprite.frames.map(f=>{const art=document.createElement('canvas');art.height=height;art.width=Math.max(1,Math.round(height*sprite.width/sprite.height));const c=art.getContext('2d')!;c.imageSmoothingEnabled=false;c.drawImage(sprite.image,f.x,f.y,f.width,f.height,(f.offsetX??0)/sprite.width*art.width,(f.offsetY??0)/sprite.height*height,f.width/sprite.width*art.width,f.height/sprite.height*height);return art});}
 const art=document.createElement('canvas');art.height=height;
 art.width=Math.round(height*.22);const c=art.getContext('2d')!;c.translate(art.width/2,0);c.scale(height/100,height/100);
 const half=(y:number)=>.3+y*.078,top=16;const line=(d:string,color:string,width=.6)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))};
 c.strokeStyle='#ff983e';c.lineWidth=.55;c.beginPath();c.moveTo(0,0);c.lineTo(0,top);c.moveTo(-half(top),top);c.lineTo(-half(100),100);c.moveTo(half(top),top);c.lineTo(half(100),100);c.stroke();
 for(let j=0;j<24;j++){const a=top+(100-top)*j/24,b=top+(100-top)*(j+1)/24;line(`M${-half(a)} ${a}H${half(a)} M${-half(a)} ${a}L${half(b)} ${b} M${half(a)} ${a}L${-half(b)} ${b}`,j%3===0?'#ffdb9f':'#fa8d32',.5)}
 for(const y of [32,62]){c.fillStyle='#ffd18b';c.fillRect(-half(y)*1.4,y,half(y)*2.8,1);c.fillStyle='#ff7434';c.fillRect(-half(y)*1.1,y+1,half(y)*2.2,1.5)}c.fillStyle='#f9555a';c.fillRect(-.4,0,.8,.8);const dim=document.createElement('canvas');dim.width=art.width;dim.height=art.height;const d=dim.getContext('2d')!;d.drawImage(art,0,0);d.clearRect(Math.round(dim.width/2)-1,0,3,3);return [art,dim];
}
