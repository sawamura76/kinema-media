/** Conway B3/S23 on a wrapping rectangular grid. */
export function lifeStep(cells:Uint8Array,columns:number,rows:number):Uint8Array{
 const next=new Uint8Array(columns*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){let neighbors=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(dx||dy)neighbors+=cells[((y+dy+rows)%rows)*columns+(x+dx+columns)%columns]??0;}const index=y*columns+x;next[index]=neighbors===3||cells[index]===1&&neighbors===2?1:0;}
 return next;
}
export function seedLife(columns:number,rows:number,random:()=>number=Math.random):Uint8Array{return Uint8Array.from({length:columns*rows},()=>random()<.24?1:0);}
/** Fast attack, adjustable release; no generated beats when the input is silent. */
export function circleEnvelopes(previous:readonly number[],input:readonly number[],dt:number,fade:number):number[]{return Array.from({length:24},(_,index)=>{const value=previous[index]??0,target=Math.max(0,Math.min(1,input[index]??0)),time=target>value?.07:Math.max(.1,fade);return value+(target-value)*(1-Math.exp(-Math.max(0,dt)/time));});}
