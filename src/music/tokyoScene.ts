export type TokyoTone='midnight'|'bluehour'|'neon';
export interface TokyoConfig{brightness:number;water:boolean;stars:boolean;tone:TokyoTone}
export const TOKYO_DEPTHS=[.0004,.0008,.0016,.003,.0055] as const;
export function skylineOffset(distance:number,width:number,depth:number){return ((distance*width*depth)%(width*2)+width*2)%(width*2)}
const palettes={midnight:{sky:['#00101d','#073349'],haze:'#125369',window:['#85c7d4','#b9e7df','#efcc91'],tower:'#ff8d28'},bluehour:{sky:['#101b38','#394e75'],haze:'#7784a0',window:['#b2d4e5','#eee6c1','#c1e8ef'],tower:'#ff9239'},neon:{sky:['#110d27','#183348'],haze:'#383b68',window:['#70dbdf','#df8bad','#e6c48c'],tower:'#ff9650'}};
function randomSeed(seed:number){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function createTokyoRenderer(target:HTMLCanvasElement){
 const ctx=target.getContext('2d',{alpha:false})!,scene=document.createElement('canvas'),s=scene.getContext('2d',{alpha:false})!;
 let key='',layers:{art:HTMLCanvasElement;base:number;height:number}[]=[];
 function dispose(){layers.forEach(l=>{l.art.width=l.art.height=0});layers=[];scene.width=scene.height=0;key=''}
 function build(w:number,h:number,config:TokyoConfig){dispose();scene.width=w;scene.height=h;const p=palettes[config.tone];
  for(let layer=0;layer<5;layer++){const random=randomSeed(951+layer*8191),height=Math.ceil(h*[.24,.34,.69,.4,.2][layer]),art=document.createElement('canvas');art.width=w*2;art.height=height;const c=art.getContext('2d')!,base=h*(.755+layer*.018),roofBaseline=height;let x=-w*.02;
   while(x<w*2){const bw=w*(.018+random()*(layer===4?.035:.055)),bh=Math.min(height*.91,h*(.045+random()*(layer===4?.13:layer===3?.29:layer===1?.26:.18))),y=roofBaseline-bh;
    c.fillStyle=['#143345','#102735','#091d2b','#071724','#050f18'][layer];c.fillRect(x,y,bw,bh);c.fillStyle='#020c16';c.globalAlpha=.4;c.fillRect(x+bw*.76,y,bw*.24,bh);c.globalAlpha=1;c.fillStyle='#1e4053';c.fillRect(x,y,bw,Math.max(.5,h/1100));
    const col=Math.max(2,w*.003),row=Math.max(3,h*.007),windowWidth=col*(.4+random()*.35),windowHeight=Math.max(.6,row*.32),bands=random()>.5;
    for(let wy=y+row;wy<height-1;wy+=row)for(let wx=x+col;wx<x+bw-col;wx+=col){if(random()>(layer===0?.36:.62))continue;c.globalAlpha=(.2+random()*.65)*Math.min(1,config.brightness);c.fillStyle=p.window[Math.floor(random()*p.window.length)];c.fillRect(wx,wy,bands?col*.82:windowWidth,windowHeight)}c.globalAlpha=1;
    if(config.brightness>1){c.fillStyle='#a7deef';c.globalAlpha=(config.brightness-1)*.08;c.fillRect(x,y,bw,bh);c.globalAlpha=1;}
    if(bh>h*.16){c.fillStyle='#152e3e';c.fillRect(x+bw*.32,y-h*.008,bw*.2,h*.008);c.fillStyle='#ce3547';c.globalAlpha=.8;c.fillRect(x+bw*.12,y-2,1.5,1.5);c.fillRect(x+bw*.83,y-2,1.5,1.5);c.globalAlpha=1;}
    x+=bw+w*(.002+random()*.004);
   }
   if(layer===2){const tx=w*.53,ty=height-h*.63,bottom=height,th=h*.63;const glow=c.createRadialGradient(tx,ty+th*.65,0,tx,ty+th*.65,w*.1);glow.addColorStop(0,'#ff8c2925');glow.addColorStop(1,'#ff8c2900');c.fillStyle=glow;c.fillRect(tx-w*.1,ty,w*.2,th);
    const half=(y:number)=>w*(.002+(y-ty)/th*.027),top=ty+th*.16;
    c.strokeStyle=p.tower;c.lineWidth=Math.max(.8,w/1100);c.beginPath();c.moveTo(tx,ty);c.lineTo(tx,top);c.moveTo(tx-half(top),top);c.lineTo(tx-half(bottom),bottom);c.moveTo(tx+half(top),top);c.lineTo(tx+half(bottom),bottom);c.stroke();
    for(let j=0;j<23;j++){const y1=top+(bottom-top)*j/23,y2=top+(bottom-top)*(j+1)/23;c.strokeStyle=j%3===0?'#ffe7ab':p.tower;c.beginPath();c.moveTo(tx-half(y1),y1);c.lineTo(tx+half(y1),y1);c.moveTo(tx-half(y1),y1);c.lineTo(tx+half(y2),y2);c.moveTo(tx+half(y1),y1);c.lineTo(tx-half(y2),y2);c.stroke()}
    for(const f of [.32,.62]){const y=ty+th*f;c.fillStyle='#ffbd70';c.fillRect(tx-half(y)*1.4,y,half(y)*2.8,Math.max(2,h*.007));c.fillStyle='#ff682b';c.fillRect(tx-half(y)*1.1,y+h*.007,half(y)*2.2,h*.012)}c.fillStyle='#fa4248';c.fillRect(tx-1,ty-2,2,2);
   }
   layers.push({art,base,height});
  }
  key=[w,h,config.tone,config.brightness].join(':');
 }
 return {draw(distance:number,time:number,pulse:number,config:TokyoConfig){const w=target.width,h=target.height;if(key!==[w,h,config.tone,config.brightness].join(':'))build(w,h,config);const p=palettes[config.tone],sky=s.createLinearGradient(0,0,0,h*.86);sky.addColorStop(0,p.sky[0]);sky.addColorStop(1,p.sky[1]);s.fillStyle=sky;s.fillRect(0,0,w,h);const haze=s.createRadialGradient(w*.5,h*.76,0,w*.5,h*.76,w*.65);haze.addColorStop(0,p.haze+'65');haze.addColorStop(1,p.haze+'00');s.fillStyle=haze;s.fillRect(0,0,w,h);
  if(config.stars){const random=randomSeed(77);for(let i=0;i<55;i++){s.globalAlpha=.15+random()*.3;s.fillStyle='#d2e5f0';s.fillRect(random()*w,random()*h*.45,Math.max(.5,w/1600),Math.max(.5,w/1600))}s.globalAlpha=1;}
  const offsets:number[]=[];layers.forEach((l,i)=>{const offset=skylineOffset(distance,w,TOKYO_DEPTHS[i]);offsets.push(offset);for(const x of [-offset,w*2-offset]){s.drawImage(l.art,x,l.base-l.height);if(pulse>0){s.globalCompositeOperation='screen';s.globalAlpha=pulse*.16;s.drawImage(l.art,x,l.base-l.height);s.globalAlpha=1;s.globalCompositeOperation='source-over';}}});
  const waterY=Math.round(h*.845);s.fillStyle='#030c14';s.fillRect(0,waterY-h*.012,w,h*.012);s.strokeStyle='#ba7139';s.lineWidth=Math.max(1,h/700);s.beginPath();for(let x=0;x<w;x+=w*.035){s.moveTo(x,waterY-2);s.lineTo(x+w*.018,waterY-h*.014);s.lineTo(x+w*.035,waterY-2)}s.stroke();ctx.drawImage(scene,0,0);ctx.fillStyle='#020b14';ctx.fillRect(0,waterY,w,h-waterY);
  if(config.water){for(let y=0;y<h-waterY;y+=2){const shift=Math.sin(y*.17+time*.55)*(1+y/(h-waterY)*4)+Math.sin(y*.43-time*.8)*2;ctx.globalAlpha=.43*(1-y/(h-waterY));ctx.drawImage(scene,0,Math.max(0,waterY-y*2-2),w,2,shift,waterY+y,w,2)}ctx.globalAlpha=1;const random=randomSeed(391);for(let i=0;i<50;i++){const y=waterY+random()*(h-waterY),x=random()*w+Math.sin(time*.15+i)*w*.006;ctx.fillStyle=i%4===0?'#b86b2820':'#41869c20';ctx.fillRect(x,y,w*(.005+random()*.035),Math.max(.5,h/1200))}}
  ctx.globalAlpha=1;Object.assign(target.dataset,{layers:'5',offsets:JSON.stringify(offsets),distance:String(distance),time:String(time),tone:config.tone,water:String(config.water),brightness:String(config.brightness),pulse:String(pulse)});
 },dispose};
}
