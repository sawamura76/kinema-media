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
export function circleLayout(width:number,height:number,gridColumns?:number){
 if(gridColumns!==undefined){const columns=Math.max(8,Math.min(96,Math.round(gridColumns))),rows=Math.max(3,Math.round(columns*height/width));return {columns,rows,count:columns*rows,stepX:width/columns,stepY:height/rows,radius:Math.min(width/columns,height/rows)*.43};}
 const radius=Math.min(width*.9/6,height*.84/4)*.43;
 const columns=Math.max(1,Math.floor(width/(radius*2.1))),rows=Math.max(1,Math.floor(height/(radius*2.1)));
 return {radius,columns,rows,count:columns*rows,stepX:width/columns,stepY:height/rows};
}
/** Distinct FFT-bin ranges: bass bands respect the native 43 Hz bin resolution. */
export function circleBands(bins:Float64Array,count:number,floorDb=-66){
 const end=Math.min(bins.length,Math.floor(18000*1024/44100)+1),edges=[1];
 const total=Math.max(1,Math.min(count,end-1));
 for(let i=1;i<=total;i++)edges.push(Math.min(end-(total-i),Math.max(edges[i-1]+1,Math.round(end**(i/total)))));
 return Array.from({length:count},(_,index)=>{const i=index%total,start=edges[i],stop=edges[i+1];let peak=0;for(let bin=start;bin<stop;bin++)peak=Math.max(peak,bins[bin]??0);return {amplitude:peak,frequency:(start+stop-1)/2*44100/1024,low:start,high:stop,level:Math.max(0,Math.min(1,(20*Math.log10(Math.max(1e-9,peak))-floorDb)/-floorDb))};});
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
/** Repeatable random choices stay fixed for each join/slide/separate cycle. */
export function mergeGroup(block:number,columns:number,rows:number,time:number){
 const clock=time+block*1.371,cycle=Math.floor(clock/5.6),phase=clock/5.6-cycle;
 const noise=(salt:number)=>{const v=Math.sin((block+1)*127.1+(cycle+1)*311.7+salt*74.7)*43758.5453;return v-Math.floor(v);};
 const shapes=[[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
 let cells=shapes[Math.floor(noise(1)*shapes.length)].map(([x,y])=>[x,y]);
 const turns=Math.floor(noise(2)*4);for(let i=0;i<turns;i++)cells=cells.map(([x,y])=>[-y,x]);
 const minX=Math.min(...cells.map(([x])=>x)),minY=Math.min(...cells.map(([,y])=>y));cells=cells.map(([x,y])=>[x-minX,y-minY]);
 const width=Math.max(...cells.map(([x])=>x))+1,height=Math.max(...cells.map(([,y])=>y))+1;
 const ox=Math.floor(noise(3)*(Math.max(0,columns-width)+1)),oy=Math.floor(noise(4)*(Math.max(0,rows-height)+1));
 cells=cells.map(([x,y])=>[x+ox,y+oy]).filter(([x,y])=>x<columns&&y<rows);
 const mode=Math.floor(noise(7)*3);
 return {cells,join:pillMotion(phase,mode).length,phase,mode,reverse:noise(8)>.5};
}

/** Reserve a random subset for the whole cycle: never more than 30% may move. */
export function mergeScene(columns:number,rows:number,time:number){
 const cycle=Math.floor(time/7),phase=time-cycle*7,blocksX=Math.ceil(columns/3),blocksY=Math.ceil(rows/3),limit=Math.floor(columns*rows*.3);
 const groups=Array.from({length:blocksX*blocksY},(_,block)=>{
  const bx=block%blocksX,by=Math.floor(block/blocksX),cw=Math.min(3,columns-bx*3),ch=Math.min(3,rows-by*3);
  const local=Math.max(0,Math.min(5.599,phase-(block%3)*.3));
  return {...mergeGroup(block,cw,ch,cycle*5.6+local-block*1.371),block,bx,by,cw,ch,selected:false};
 });
 const rank=(block:number)=>{const v=Math.sin(block*129.7+cycle*317.3+31)*43758.545;return v-Math.floor(v);};
 let remaining=limit;for(const group of [...groups].sort((a,b)=>rank(a.block)-rank(b.block))){if(group.cells.length>=2&&group.cells.length<=remaining){group.selected=true;remaining-=group.cells.length;}}
 return {groups,limit,active:groups.reduce((n,g)=>n+(g.selected&&g.join>0?g.cells.length:0),0)};
}

/** Bigger connected groups glow more brightly without washing all color to white. */
export function mergeLightness(size:number,join:number,level:number){return Math.min(82,42+Math.max(0,Math.min(1,level))*20+Math.max(0,size-1)*5*Math.max(0,Math.min(1,join)));}

/** The tail stays pinned while the head extends. Only one endpoint retracts. */
export function pillMotion(phase:number,mode:number){
 const smooth=(x:number)=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v);};
 const extend=smooth((phase-.04)/.24),finish=smooth((phase-(mode===2?.79:.6))/(mode===2?.17:.34));
 const head=mode===1?extend:extend*(1-finish),tail=mode===1?finish:0;
 return {head,tail,length:Math.max(0,head-tail)};
}

/** Strong response with a soft knee so higher input levels do not clip flat. */
export function pulsePower(level:number,sensitivity:number){return (1-Math.exp(-Math.max(0,level)*Math.max(0,sensitivity)*3.5))**.65;}

export function pulseTargets(amplitudes:readonly number[],prior:number,dt:number,sensitivity:number){
 const peak=Math.max(0,...amplitudes),reference=Math.max(peak,prior*Math.exp(-Math.max(0,dt)/1.2),.00002),gate=Math.max(.00001,reference*.008);
 return {reference,levels:amplitudes.map(amplitude=>amplitude<=gate?0:1-Math.exp(-((amplitude-gate)/reference)*1.5*Math.max(.125,sensitivity/4)))};
}
