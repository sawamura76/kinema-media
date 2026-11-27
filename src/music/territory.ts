import {randomColorPlacement} from './dotPalettes';
export interface TerritoryCell {color:number;from:number;fade:number}
export interface TerritoryRoll {pc:number;target:number;color:number;age:number;duration:number}
export interface TerritoryEdge {from:number;to:number;color:number;age:number;extend:number;hold:number;finish:number;pass:boolean}
export interface TerritoryPlayer {pc:number;color:number;turns:number;wait:number}
export interface Territory {colorCount:number;columns:number;rows:number;cells:TerritoryCell[];rolls:TerritoryRoll[];edges:TerritoryEdge[];players:TerritoryPlayer[];captures:number;rounds:number;collisions:number;separations:number}
export function territoryNeighbors(index:number,columns:number,rows:number){const x=index%columns,y=Math.floor(index/columns);return [x>0?index-1:-1,x+1<columns?index+1:-1,y>0?index-columns:-1,y+1<rows?index+columns:-1].filter(i=>i>=0);}
export function createTerritory(columns:number,rows:number,random:()=>number=Math.random):Territory{
 const cells=randomColorPlacement(columns*rows,6,random).map(color=>({color,from:color,fade:1}));
 const free=cells.map((_,i)=>i),players=Array.from({length:Math.min(5,cells.length)},(_,color)=>{const pc=free.splice(Math.floor(random()*free.length),1)[0];cells[pc]={color,from:color,fade:1};return {pc,color,turns:3,wait:.15+random()};});
 return {colorCount:6,columns,rows,cells,players,rolls:[],edges:[],captures:0,rounds:1,collisions:0,separations:0};
}
export function territoryBusy(state:Territory){return new Set([...state.rolls.flatMap(r=>[r.pc,r.target]),...state.edges.flatMap(e=>[e.from,e.to])]);}
const smooth=(value:number)=>{const x=Math.max(0,Math.min(1,value));return x*x*(3-2*x);};
export function territoryMotion(edge:TerritoryEdge){
 const head=smooth(edge.age/edge.extend),finish=smooth((edge.age-edge.extend-edge.hold)/edge.finish);
 return {head:edge.pass?head:head*(1-finish),tail:edge.pass?finish:0};
}
/** Local color rolls drive captures; motion never moves the stationary circle grid. */
export function stepTerritory(state:Territory,dt:number,random:()=>number=Math.random,beat?:number){
 const beatDriven=beat!==undefined,beatNow=(beat??0)>0;
 dt=Math.max(0,Math.min(.1,dt));if(dt===0)return;
 for(const cell of state.cells)cell.fade=Math.min(1,cell.fade+dt/.8);
 for(const edge of state.edges)edge.age+=dt;
 for(const edge of state.edges.filter(e=>e.age>=e.extend+e.hold+e.finish))for(const index of [edge.from,edge.to]){const cell=state.cells[index];if(cell.color!==edge.color){cell.from=edge.color;cell.fade=0;}}
 state.edges=state.edges.filter(edge=>edge.age<edge.extend+edge.hold+edge.finish);
 for(const roll of state.rolls)roll.age+=dt;
 const ready=state.rolls.filter(r=>r.age>=r.duration&&(!beatDriven||beatNow));
 const completed=new Set(beatDriven?ready.slice(0,(beat??0)>.7?3:2):ready);
 for(const roll of completed){
  const matched=state.cells[roll.target].color===roll.color;
  const occupant=state.players.find(p=>p.pc===roll.target);
  if(!matched){
   for(const edge of state.edges.filter(e=>e.from===roll.target||e.to===roll.target)){
    if(edge.age<edge.extend+edge.hold){edge.age=edge.extend+edge.hold;edge.pass=edge.from===roll.target;state.separations++;}
   }
   if(occupant)occupant.color=state.cells[roll.target].color;
  }
  if(matched){
   const stay=random()<.18;state.edges.push({from:roll.pc,to:roll.target,color:roll.color,age:0,extend:beatDriven?.25+random()*.35:.6+random()*.8,hold:stay?7+random()*7:1+random()*3,finish:.6+random()*.9,pass:random()<.75});state.captures++;
   const player=state.players.find(p=>p.pc===roll.pc&&p.color===roll.color);
   const opponent=state.players.find(p=>p.pc===roll.target&&p!==player);
   if(opponent){opponent.color=roll.color;state.collisions++;}
   if(player&&random()<.8){player.pc=roll.target;player.turns=Math.max(player.turns,2);}
  }
 }
 state.rolls=state.rolls.filter(r=>!completed.has(r));
 const limit=Math.floor(state.cells.length*.3);
 let starts=0;const players=[...state.players];
 if(beatDriven&&beatNow)for(let i=players.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[players[i],players[j]]=[players[j],players[i]];}
 for(const player of players){
  player.wait-=dt;if(beatDriven&&(!beatNow||starts>=((beat??0)>.7?3:2)))continue;if(player.wait>0)continue;player.wait=.45+random()*1.1;
  const busy=territoryBusy(state);
  const rolling=new Set(state.rolls.flatMap(r=>[r.pc,r.target]));
  const candidates=territoryNeighbors(player.pc,state.columns,state.rows).filter(i=>{
   if(rolling.has(i))return false;
   const edges=state.edges.filter(e=>e.from===i||e.to===i);
   if(edges.some(e=>e.age<e.extend||e.age>=e.extend+e.hold))return false;
   return busy.size+(busy.has(player.pc)?0:1)+(busy.has(i)?0:1)<=limit;
  });
  if(!candidates.length)continue;
  const target=candidates[Math.floor(random()*candidates.length)],cell=state.cells[target];
  // Every move rolls a neighbor. Only a matching roll may extend the head.
  const color=random()<(.35+(beatDriven?(beat??0)*.2:0))?player.color:(player.color+1+Math.floor(random()*(state.colorCount-1)))%state.colorCount;
  cell.from=cell.color;cell.color=color;cell.fade=0;
  state.rolls.push({pc:player.pc,target,color:player.color,age:0,duration:beatDriven?.25+random()*.3:.85+random()*.6});player.turns--;starts++;state.rounds++;
 }
}

/** Game matching uses the visible palette colors, including two-color album covers. */
export function setTerritoryColorCount(state:Territory,count:number){
 count=Math.max(2,Math.min(6,Math.floor(count)));if(state.colorCount===count)return;state.colorCount=count;
 for(const cell of state.cells){cell.color%=count;cell.from%=count;}
 for(const actor of state.players)actor.color%=count;
 for(const roll of state.rolls)roll.color%=count;
 for(const edge of state.edges)edge.color%=count;
}
