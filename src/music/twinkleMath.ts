export interface TwinkleLight{x:number;y:number;depth:number;phase:number;speed:number;color:number}
export function createLights(count:number,random:()=>number=Math.random):TwinkleLight[]{return Array.from({length:Math.max(24,Math.min(240,Math.round(count)))},(_,i)=>({x:random(),y:random(),depth:.2+random()*.8,phase:random()*Math.PI*2,speed:.3+random()*.65,color:i%7}));}
export function lightPower(light:TwinkleLight,time:number,pulse:number){const wave=(Math.sin(light.phase+time*light.speed)+1)/2;return Math.min(1,.12+wave*wave*.68+Math.max(0,Math.min(1,pulse))*.3*light.depth);}
