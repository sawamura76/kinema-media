export const TOKYO_LANDMARKS=['tower','kaiju','mecha','eva','angel'] as const;
export type TokyoLandmark=typeof TOKYO_LANDMARKS[number];
export const LANDMARK_SPACING=1.2;
export function landmarkPositions(travelScreens:number){const period=TOKYO_LANDMARKS.length*LANDMARK_SPACING,offset=((travelScreens%period)+period)%period;return TOKYO_LANDMARKS.map((kind,i)=>{let x=.53+i*LANDMARK_SPACING-offset;while(x<-.4)x+=period;return {kind,x}})}
/** Cached original silhouettes, drawn at a common city-ground baseline. */
export function landmarkSprite(kind:TokyoLandmark,height:number){
 const art=document.createElement('canvas');art.height=Math.ceil(height);art.width=Math.ceil(height*(kind==='tower'?.22:kind==='kaiju'?1.04:kind==='angel'?.85:.68));const c=art.getContext('2d')!;c.translate(art.width/2,0);c.scale(height/100,height/100);c.lineJoin='round';c.lineCap='round';
 const path=(d:string,fill:string,stroke='#365869',line=.4)=>{const p=new Path2D(d);c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=line;c.fill(p);if(line)c.stroke(p)};
 const line=(d:string,color:string,width=.6)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))};
 const dot=(x:number,y:number,r:number,color:string)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 if(kind==='tower'){
  const half=(y:number)=>.3+y*.078,top=16;c.strokeStyle='#ff983e';c.lineWidth=.3;c.beginPath();c.moveTo(0,0);c.lineTo(0,top);c.moveTo(-half(top),top);c.lineTo(-half(100),100);c.moveTo(half(top),top);c.lineTo(half(100),100);c.stroke();
  for(let j=0;j<24;j++){const a=top+(100-top)*j/24,b=top+(100-top)*(j+1)/24;line(`M${-half(a)} ${a}H${half(a)} M${-half(a)} ${a}L${half(b)} ${b} M${half(a)} ${a}L${-half(b)} ${b}`,j%3===0?'#ffdb9f':'#fa8d32',.24)}
  for(const y of [32,62]){c.fillStyle='#ffd18b';c.fillRect(-half(y)*1.4,y,half(y)*2.8,1);c.fillStyle='#ff7434';c.fillRect(-half(y)*1.1,y+1,half(y)*2.2,1.5)}dot(0,.5,.35,'#f9555a');
 }else if(kind==='kaiju'){
  path('M-48 96 Q-23 95 -18 79 L-18 62 Q-23 43 -9 25 L-5 13 4 9 12 11 16 15 27 16 29 22 17 25 15 34 22 44 33 40 35 43 23 51 14 48 16 65 24 80 22 92 31 96 30 99 10 99 7 80 0 72 -4 86 -4 95 4 97 3 100 -16 100 -19 91 Q-35 102 -48 96Z','#0b222b','#477886',.65);
  for(let i=0;i<8;i++){const y=24+i*7,x=-12-Math.sin(i*.36)*6;path(`M${x+4} ${y+6} L${x-9-i*.3} ${y-2} L${x-4} ${y-9} L${x+5} ${y-2}Z`,i%2?'#247782':'#3b9b9b','#659eaa',.3)}
  line('M17 21L27 21 M17 23L24 23','#718895',.35);dot(13,17,.7,'#ffb45f');line('M-5 32Q7 40 6 59 M-10 58L1 70 M15 45L29 43','#47737e',.6);
 }else if(kind==='mecha'){
  path('M-10 25L-25 22 -30 29 -25 43 -19 41 -16 31 M10 25L25 22 30 29 25 43 19 41 16 31','#7897a5','#a7bdc3',.6);
  path('M-7 23L-13 30 -9 50 -5 57 5 57 10 49 13 30 7 23Z','#243e6a','#759cac',.7);
  path('M-13 30L-3 33 -3 42 -10 40Z M13 30L3 33 3 42 10 40Z','#688ba2');path('M-3 36L3 36 4 43 0 47 -4 43Z','#9f4e52');
  path('M-18 39L-25 43 -23 61 -17 63 -14 56Z M18 39L25 43 23 61 17 63 14 56Z','#667e90');path('M17 49L22 49 24 70 20 76 17 69Z','#172733');line('M21 68V86','#7698a4',1.5);
  path('M-5 55L-11 61 -8 77 -11 94 -3 98 0 77 0 60Z M5 55L11 61 8 77 11 94 3 98 0 77 0 60Z','#708d9e','#a2bac1',.5);path('M-11 94L-3 95 -2 100 -15 100Z M11 94L3 95 2 100 15 100Z','#8d4a52');
  path('M-7 12L-5 7 5 7 8 13 6 24 -5 24 -8 18Z','#b5bfb9','#e1d5b7',.45);path('M-7 13L0 15 7 13 4 20 -4 20Z','#273c4a');line('M-5 15L-1 16 M1 16L5 15','#d5f8a9',.7);path('M-2 20L2 20 0 25Z','#b76662');line('M0 11L-13 1 M0 11L13 1','#efca74',1.2);dot(0,9,.8,'#e95c50');
 }else if(kind==='eva'){
  path('M-8 26L-16 11 -20 31 -13 39 -8 35 M8 26L16 11 20 31 13 39 8 35','#514a78','#8c79ab',.7);
  path('M-7 27L-10 39 -6 53 -4 63 4 63 7 51 10 39 7 27Z','#514477','#887bac',.6);path('M-8 30L-3 34 0 31 3 34 8 30 6 41 0 46 -6 41Z','#789c5b','#abd887',.5);
  path('M-12 34L-17 38 -18 55 -14 72 -11 72 -12 53 -8 42 M12 34L17 38 18 55 14 72 11 72 12 53 8 42','#5d4d83','#927bb2',.7);line('M-17 42L-16 55 M17 42L16 55','#a4d581',1);
  path('M-4 61L-8 70 -6 83 -9 98 -2 99 1 81 0 66 M4 61L8 70 6 83 9 98 2 99 -1 81 0 66','#5f4e85','#9a82ba',.5);line('M-6 73L-5 81 M6 73L5 81','#a3cf7e',1.4);
  path('M-4 15L-3 9 0 2 1 10 5 14 4 24 0 28 -4 23Z','#77779a','#a9abc0',.5);path('M-4 17L4 17 2 23 -2 23Z','#253d41');line('M-3 18L-1 19 M1 19L3 18','#8cfaad',.8);dot(0,46,1.1,'#de544b');
 }else{
  path('M-6 26L-13 31 -17 44 -10 51 -7 61 -5 78 -10 98 -4 100 1 79 2 62 7 55 11 43 9 31 4 26Z','#0a1724','#3b5367',.6);
  path('M-11 31L-22 24 -32 7 -36 6 -31 24 -21 39 -13 43 M11 31L22 24 32 7 36 6 31 24 21 39 13 43','#172837','#6b8f9d',.5);line('M-15 32L-23 29 -31 13 M15 32L23 29 31 13','#a0bdc2',1);
  path('M-5 13Q0 5 7 14L5 28 0 33 -6 25Z','#c4d1cc','#d7e0d4',.5);path('M-4 19L-1 18 -2 23 -5 23Z M2 18L5 19 5 23 2 23Z','#132330');path('M-1 25L2 25 0 30Z','#283d47');
  for(let i=0;i<4;i++){const y=34+i*4;line(`M-7 ${y}Q0 ${y+5} 7 ${y}`,'#90adb4',.7)}dot(0,51,3.5,'#8a293b');dot(0,51,2,'#f06b67');dot(0,51,.8,'#ffd5a2');line('M-2 66L-3 80 -7 97 M5 63L9 77 12 98','#a0bfc3',1.7);
 }
 return art;
}
