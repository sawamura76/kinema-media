export type MatrixMode='matrixRain'|'matrixRoom'|'matrixHallway'|'matrixCity';
export const MATRIX_MODES=['matrixRain','matrixRoom','matrixHallway','matrixCity'] as const;
export function matrixCamera(mode:MatrixMode,time:number,moving:boolean,speed:number){
 const t=moving&&Number.isFinite(time)?time*Math.max(.05,Math.min(.5,speed)):0;
 if(mode==='matrixCity')return {origin:[1.2,11, t*4%240] as const,yaw:.48+(moving?Math.sin(t*.13)*.09:0),pitch:.35};
 if(mode==='matrixHallway')return {origin:[Math.sin(t*.3)*.18,.12, t*4%240] as const,yaw:Math.sin(t*.2)*.045,pitch:0};
 return {origin:[Math.sin(t*.27)*.4,Math.sin(t*.21)*.15,0] as const,yaw:Math.sin(t*.18)*.13,pitch:Math.sin(t*.15)*.035};
}
export const matrixVertex=`attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;
export const matrixFragment=`
precision highp float;
uniform vec2 resolution;
uniform sampler2D atlas;
uniform float time,columns,brightness,pulse,mode,steps,glow;
uniform vec3 tint,camera;
uniform float yaw,pitch;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 code(vec2 cell){
 vec2 id=floor(cell);vec2 local=fract(cell);
 float speed=2.+hash(vec2(id.x,4.))*7.;
 float head=mod(time*speed+hash(vec2(id.x,8.))*48.,48.);
 float distance=mod(head-mod(id.y,48.)+48.,48.);
 float trailLength=12.+hash(vec2(id.x,9.))*20.;
 float trail=pow(max(0.,1.-distance/trailLength),1.8);
 float seed=floor(hash(vec2(id.x,id.y+floor(time*2.)))*256.);
 vec2 tile=vec2(mod(seed,16.),floor(seed/16.));
 vec2 tex=(tile+local)/16.;
 float ink=texture2D(atlas,tex).a;
 if(glow<.5)ink=smoothstep(.25,.8,ink);
 float leader=1.-smoothstep(.1,1.5,distance);
 vec3 color=mix(tint,vec3(.82,1.,.9),leader*.85);
 return color*ink*(.06+trail*(1.8+pulse)+leader*.8)*brightness*1.5;
}
float heightAt(vec2 cell){return 1.8+hash(vec2(cell.x,mod(cell.y,100.)))*7.;}
float cityDistance(vec3 p){vec2 id=floor((p.xz+1.2)/2.4);vec2 q=p.xz-id*2.4;float b=max(max(abs(q.x)-.82,abs(q.y)-.82),max(-p.y,p.y-heightAt(id)));return min(p.y,b);}
vec3 city(vec3 ro,vec3 rd){
 float travel=0.;vec3 p=ro;bool hit=false;
 for(int i=0;i<100;i++){if(float(i)>=steps)break;p=ro+rd*travel;float d=cityDistance(p);if(d<.018){hit=true;break;}travel+=max(.015,min(d,.55));if(travel>48.)break;}
 if(!hit)return vec3(.001,.004,.003);
 vec2 id=floor((p.xz+1.2)/2.4),q=p.xz-id*2.4;float roof=heightAt(id);vec2 surface;float shade=.7;float edge=0.;
 if(p.y<.035){surface=p.xz;shade=.25;edge=1.-smoothstep(.015,.045,min(abs(abs(q.x)-1.2),abs(abs(q.y)-1.2)));}
 else if(abs(p.y-roof)<.05){surface=p.xz;shade=.6;edge=1.-smoothstep(.015,.05,min(abs(abs(q.x)-.82),abs(abs(q.y)-.82)));}
 else{surface=abs(q.x)>abs(q.y)?vec2(p.z,-p.y):vec2(p.x,-p.y);shade=abs(q.x)>abs(q.y)?1.:.65;edge=1.-smoothstep(.012,.045,min(abs(p.y-roof),min(abs(abs(q.x)-.82),abs(abs(q.y)-.82))));}
 vec3 color=code(surface*columns*.075)*shade+tint*(.008+edge*.12);
 return color*exp(-travel*.055);
}
vec3 room(vec3 ro,vec3 rd,bool hall){
 float halfWidth=hall?3.:4.,halfHeight=hall?2.:2.5;
 float tx=(sign(rd.x)*halfWidth-ro.x)/(abs(rd.x)<.0001?.0001:rd.x);
 float ty=(sign(rd.y)*halfHeight-ro.y)/(abs(rd.y)<.0001?.0001:rd.y);
 float tz=hall?1000.:(10.-ro.z)/rd.z;
 tx=tx>0.?tx:1000.;ty=ty>0.?ty:1000.;tz=tz>0.?tz:1000.;
 float distance=min(min(tx,ty),tz);vec3 p=ro+rd*distance;vec2 surface;float shade;
 if(distance==tx){surface=vec2(p.z,-p.y);shade=.8;}else if(distance==ty){surface=p.xz;shade=rd.y<0.?.45:.55;}else{surface=vec2(p.x,-p.y);shade=1.;}
 vec3 color=code(surface*columns*.075)*shade;
 float frame=hall?(1.-smoothstep(.025,.09,abs(mod(p.z+3.,6.)-3.))):0.;
 float edge=1.-smoothstep(.02,.09,min(abs(abs(p.x)-halfWidth),abs(abs(p.y)-halfHeight)));
 color+=tint*(.007+frame*.25+edge*.09);
 return color*exp(-distance*(hall?.032:.018));
}
void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec3 color;
 if(mode<.5)color=code(vec2(uv.x*columns,(1.-uv.y)*columns*resolution.y/resolution.x*.65));
 else{vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;vec3 rd=normalize(vec3(p.x,p.y,.95));float cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);rd=vec3(rd.x,rd.y*cp-rd.z*sp,rd.y*sp+rd.z*cp);rd=vec3(rd.x*cy+rd.z*sy,rd.y,-rd.x*sy+rd.z*cy);color=mode>2.5?city(camera,rd):room(camera,rd,mode>1.5);}
 float vignette=1.-.18*dot((uv-.5)*1.3,(uv-.5)*1.3);gl_FragColor=vec4(color*vignette,1.);
}`;
