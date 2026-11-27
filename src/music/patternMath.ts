/** Conway B3/S23 on a wrapping rectangular grid. */
export function lifeStep(cells:Uint8Array,columns:number,rows:number):Uint8Array{
 const next=new Uint8Array(columns*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){let neighbors=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(dx||dy)neighbors+=cells[((y+dy+rows)%rows)*columns+(x+dx+columns)%columns]??0;}const index=y*columns+x;next[index]=neighbors===3||cells[index]===1&&neighbors===2?1:0;}
 return next;
}
export function seedLife(columns:number,rows:number,random:()=>number=Math.random):Uint8Array{return Uint8Array.from({length:columns*rows},()=>random()<.24?1:0);}
/** Fast attack, adjustable release; no generated beats when the input is silent. */
export function circleEnvelopes(previous:readonly number[],input:readonly number[],dt:number,fade:number,count=24):number[]{return Array.from({length:count},(_,index)=>{const value=previous[index]??0,target=Math.max(0,Math.min(1,input[index]??0)),time=target>value?.07:Math.max(.1,fade);return value+(target-value)*(1-Math.exp(-Math.max(0,dt)/time));});}

/** Preserve the original circle radius, adding rows and columns to use the viewport. */
export function circleLayout(width:number,height:number){
 const radius=Math.min(width*.9/6,height*.84/4)*.43;
 const columns=Math.max(1,Math.floor(width/(radius*2.1))),rows=Math.max(1,Math.floor(height/(radius*2.1)));
 return {radius,columns,rows,count:columns*rows,stepX:width/columns,stepY:height/rows};
}
/** Distinct FFT-bin ranges: bass bands respect the native 43 Hz bin resolution. */
export function circleBands(bins:Float64Array,count:number){
 const end=Math.min(bins.length,Math.floor(18000*1024/44100)+1),edges=[1];
 const total=Math.max(1,Math.min(count,end-1));
 for(let i=1;i<=total;i++)edges.push(Math.min(end-(total-i),Math.max(edges[i-1]+1,Math.round(end**(i/total)))));
 return Array.from({length:count},(_,index)=>{const i=Math.min(index,total-1),start=edges[i],stop=edges[i+1];let peak=0;for(let bin=start;bin<stop;bin++)peak=Math.max(peak,bins[bin]??0);return {frequency:(start+stop-1)/2*44100/1024,low:start,high:stop,level:Math.max(0,Math.min(1,(20*Math.log10(Math.max(1e-9,peak))+66)/66))};});
}
export function circleHue(index:number,count:number,level:number,palette:'colorful'|'green'|'warm'){
 const base=palette==='warm'?10+index/Math.max(1,count-1)*35:palette==='green'?100+index/Math.max(1,count-1)*50:index/Math.max(1,count)*360;
 return base+level*(palette==='colorful'?75:25);
}

/** Stable for a visualizer session; never reshuffle frequencies every frame. */
export function shuffledBands(count:number,random:()=>number=Math.random):number[]{
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 return order;
}
/** Stronger quiet-band response without lighting silent bands. */
export function circlePower(level:number,sensitivity:number):number{return Math.min(1,Math.max(0,level)*3.5*Math.max(0,sensitivity))**.65;}
/** Neighboring pairs and four-cell groups slide together and unfold continuously. */
export function mergeCircle(index:number,columns:number,rows:number,time:number){
 const col=index%columns,row=Math.floor(index/columns),phase=Math.floor(time/9)%3;
 const sx=phase===1?col:Math.floor(col/2)*2,sy=phase===0?row:Math.floor(row/2)*2;
 const nx=phase===1?1:Math.min(2,columns-sx),ny=phase===0?1:Math.min(2,rows-sy);
 const amount=Math.sin(Math.PI*(time/9-Math.floor(time/9)))**2;
 return {x:col+.5+(sx+(nx-1)/2-col)*amount,y:row+.5+(sy+(ny-1)/2-row)*amount,
 radius:1+(Math.sqrt(nx*ny)-1)*amount,spanX:1+(nx-1)*amount,spanY:1+(ny-1)*amount,group:sy*columns+sx,amount};
}
