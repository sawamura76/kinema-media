export const MEMPHIS_MODES=['memphisPink','memphisLemon','memphisTeal','memphisBlue','memphisNeon','memphisGrid'] as const;
export type MemphisMode=typeof MEMPHIS_MODES[number];
export interface MemphisShape{x:number;y:number;size:number;angle:number;turn:number;dx:number;dy:number;kind:number;color:number;seed:number}
export const MEMPHIS_THEMES:Record<MemphisMode,{background:string;colors:string[]}>={
 memphisPink:{background:'#ffafc0',colors:['#fff500','#53ddcf','#111018']},
 memphisLemon:{background:'#fff585',colors:['#d6269a','#111014','#64d5de']},
 memphisTeal:{background:'#7edfd5',colors:['#ffdf98','#47177f','#ee65d9','#f8e638']},
 memphisBlue:{background:'#0873c3',colors:['#f591bd','#4fe0c5','#10121a']},
 memphisNeon:{background:'#08080e',colors:['#ff6434','#ffe96b','#27d8b0','#a263c6','#ffb2d4']},
 memphisGrid:{background:'#dedfdf',colors:['#f451a7','#21b6b7','#d6df30','#ad8dc7','#1687af']},
};
export function memphisShapes(count:number,aspect:number):MemphisShape[]{
 let seed=47831;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};count=Math.max(12,Math.min(100,Math.round(count)));const columns=Math.max(3,Math.round(Math.sqrt(count*Math.max(.5,aspect)))),rows=Math.ceil(count/columns);
 return Array.from({length:count},(_,i)=>({x:((i%columns)+.2+random()*.6)/columns,y:(Math.floor(i/columns)+.2+random()*.6)/rows,size:.65+random()*.6,angle:random()*Math.PI*2,turn:(random()<.5?-1:1)*(.6+random()*.8),dx:(random()-.5)*.007,dy:(random()-.5)*.007,kind:Math.floor(random()*6),color:Math.floor(random()*10),seed:Math.floor(random()*10000)}));
}
function sprite(mode:MemphisMode,item:MemphisShape){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;const c=canvas.getContext('2d')!;c.translate(96,96);c.scale(62,62);c.lineJoin='miter';c.lineCap='butt';const colors=MEMPHIS_THEMES[mode].colors,color=colors[item.color%colors.length];
 const triangle=()=>{c.beginPath();c.moveTo(0,-.9);c.lineTo(.84,.65);c.lineTo(-.84,.65);c.closePath()};
 const zig=()=>{c.beginPath();for(let i=0;i<6;i++){const x=-.85+i*.34,y=i%2?-.35:.15;if(i)c.lineTo(x,y);else c.moveTo(x,y)}};
 const shape=(kind:number)=>{if(kind===0){c.beginPath();c.arc(0,0,.65,0,Math.PI*2)}else if(kind===1){c.beginPath();c.arc(0,0,.65,0,Math.PI*2)}else if(kind===2||kind===5)triangle();else if(kind===3)zig();else{c.beginPath();c.moveTo(-.65,-.65);c.lineTo(-.65,.55);c.lineTo(.65,.55)}};
 if(mode==='memphisNeon'){
  for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI*2/3);c.translate(-.06,-.08);c.lineWidth=.22;c.strokeStyle=colors[(item.color+i)%colors.length];triangle();c.stroke();c.translate(.06,.09);c.lineWidth=.045;c.strokeStyle='#08080e';triangle();c.stroke();c.restore()}
 }else if(mode==='memphisLemon'){
  c.strokeStyle=color;c.lineWidth=.19;if(item.kind%3===0)zig();else if(item.kind%3===1){c.beginPath();c.moveTo(-.6,-.6);c.lineTo(-.6,.6);c.lineTo(.6,.6)}else{c.lineWidth=.12;c.beginPath();c.moveTo(-.65,0);c.lineTo(.65,0)}c.stroke();
 }else if(mode==='memphisBlue'){
  triangle();c.fillStyle=item.kind%2?'#11121b':'#f591bd';c.fill();if(item.kind%2){c.save();c.clip();c.lineWidth=.075;c.strokeStyle='#4fe0c5';for(let row=0;row<8;row++)for(let col=0;col<5;col++){const x=-1+col*.46+(row%2)*.13,y=-1+row*.27;c.beginPath();c.moveTo(x,y);c.lineTo(x+.12,y+.07);c.lineTo(x+.17,y-.03);c.stroke()}c.restore()}else{c.strokeStyle='#4fe0c5';c.lineWidth=.09;c.beginPath();c.moveTo(-.23,.1);c.lineTo(.1,-.1);c.lineTo(.34,.15);c.stroke()}
 }else{
  const kind=mode==='memphisGrid'?item.kind:mode==='memphisPink'?item.kind%5:item.kind;
  const draw=()=>{shape(kind);if(kind===1||kind===2||kind===3||kind===4){c.lineWidth=kind===2?.17:.16;c.stroke()}else c.fill()};
  c.save();c.translate(.10,.12);c.fillStyle=c.strokeStyle=mode==='memphisTeal'?'#40177b':'#15151b';draw();c.restore();
  c.fillStyle=c.strokeStyle=mode==='memphisPink'?(kind===0||kind===5?'#fff500':'#53ddcf'):color;
  if(mode==='memphisGrid'&&kind===0){c.save();c.scale(1,.72);draw();c.restore()}else draw();
  if(mode==='memphisGrid'&&(kind===5||kind===2)){c.save();triangle();c.clip();c.fillStyle='#172327';for(let y=-.8;y<.8;y+=.22)for(let x=-.8;x<.8;x+=.22){c.beginPath();c.arc(x,y,.035,0,Math.PI*2);c.fill()}c.restore()}
 }
 return canvas;
}
export function createMemphisRenderer(canvas:HTMLCanvasElement,mode:MemphisMode,count:number){
 const ctx=canvas.getContext('2d',{alpha:false})!;let width=0,height=0,items:MemphisShape[]=[],sprites:HTMLCanvasElement[]=[];
 return {draw(move:number,spin:number,size:number){const w=canvas.width,h=canvas.height;if(w!==width||h!==height){width=w;height=h;items=memphisShapes(count,w/Math.max(1,h));sprites=items.map(item=>sprite(mode,item))}ctx.fillStyle=MEMPHIS_THEMES[mode].background;ctx.fillRect(0,0,w,h);
 if(mode==='memphisGrid'){const grid=Math.max(12,Math.min(w,h)*.035);ctx.strokeStyle='#20232a88';ctx.lineWidth=Math.max(.5,w/1800);ctx.beginPath();for(let x=0;x<w;x+=grid){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=0;y<h;y+=grid){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke()}
 const base=Math.min(w,h)*.12*size,wrap=(n:number,total:number,margin:number)=>((n+margin)%(total+margin*2)+total+margin*2)%(total+margin*2)-margin;
 for(let i=0;i<items.length;i++){const item=items[i],radius=base*item.size,margin=radius*1.5,px=wrap(item.x*w+move*item.dx*w,w,margin),py=wrap(item.y*h+move*item.dy*h,h,margin);ctx.save();ctx.translate(px,py);ctx.rotate(item.angle+spin*item.turn*.08);ctx.drawImage(sprites[i],-radius,-radius,radius*2,radius*2);ctx.restore()}
 Object.assign(canvas.dataset,{mode,shapes:String(items.length),move:String(move),spin:String(spin),size:String(size),background:MEMPHIS_THEMES[mode].background});},dispose(){sprites.forEach(s=>{s.width=s.height=0});sprites=[];items=[];}};
}
