/** A wide autonomous tetromino board; musical onsets schedule drops, never game rules. */
export type Cell = readonly [number, number];
export const SHAPES: readonly (readonly Cell[])[] = [
 [[0,0],[1,0],[2,0],[3,0]], [[0,0],[1,0],[0,1],[1,1]],
 [[0,0],[1,0],[2,0],[1,1]], [[1,0],[2,0],[0,1],[1,1]],
 [[0,0],[1,0],[1,1],[2,1]], [[0,0],[0,1],[1,1],[2,1]], [[2,0],[0,1],[1,1],[2,1]],
];
export interface Placement {cells:Cell[]; x:number; y:number; color:number}
export interface Falling extends Placement {age:number; from:number; duration:number}
export interface Wall {columns:number; rows:number; cells:Uint8Array; flights:Falling[]; flashes:{row:number;age:number}[]; drops:number; lines:number; beats:number; resets:number; pulse:number; bag:number[]}
export function rotations(shape:readonly Cell[]):Cell[][] {
 const result:Cell[][]=[];let cells=shape.map(([x,y])=>[x,y] as Cell);
 for(let turn=0;turn<4;turn++) {const minX=Math.min(...cells.map(c=>c[0])),minY=Math.min(...cells.map(c=>c[1]));cells=cells.map(([x,y])=>[x-minX,y-minY]);const key=(c:Cell[])=>c.map(([x,y])=>`${x},${y}`).sort().join(';');if(!result.some(c=>key(c)===key(cells)))result.push(cells);cells=cells.map(([x,y])=>[-y,x]);}return result;
}
const PIECES=SHAPES.map(rotations);
export function fits(w:Wall,cells:readonly Cell[],x:number,y:number){return cells.every(([dx,dy])=>x+dx>=0&&x+dx<w.columns&&y+dy>=0&&y+dy<w.rows&&!w.cells[(y+dy)*w.columns+x+dx]);}
function landing(w:Wall,cells:Cell[],x:number){if(!fits(w,cells,x,0))return -1;let y=0;while(fits(w,cells,x,y+1))y++;return y;}
function column(w:Wall,x:number,extra:readonly Cell[]=[]){let height=0,holes=0;for(let y=0;y<w.rows;y++){const filled=w.cells[y*w.columns+x]||extra.some(c=>c[0]===x&&c[1]===y);if(filled&&!height)height=w.rows-y;else if(!filled&&height)holes++;}return {height,holes};}
export function plan(w:Wall,kind:number,random:()=>number=Math.random):Placement|null {
 const columns=Array.from({length:w.columns},(_,x)=>column(w,x));let best:Placement|null=null,score=-Infinity;
 for(const cells of PIECES[kind%7]) {const width=1+Math.max(...cells.map(c=>c[0]));for(let x=0;x<=w.columns-width;x++){const y=landing(w,cells,x);if(y<0)continue;const extra=cells.map(([dx,dy])=>[x+dx,y+dy] as Cell),next=columns.slice();let holeDelta=0;
 for(let dx=0;dx<width;dx++){next[x+dx]=column(w,x+dx,extra);holeDelta+=next[x+dx].holes-columns[x+dx].holes;}
 let cleared=0;for(const row of new Set(extra.map(c=>c[1]))){if(Array.from({length:w.columns},(_,cx)=>w.cells[row*w.columns+cx]||extra.some(c=>c[0]===cx&&c[1]===row)).every(Boolean))cleared++;}
 const total=next.reduce((n,c)=>n+c.height,0),bump=next.slice(1).reduce((n,c,i)=>n+Math.abs(c.height-next[i].height),0),peak=Math.max(...next.map(c=>c.height));
 const value=cleared*130-holeDelta*12-total*.55-bump*.35-peak*.8+random()*.4;
 if(value>score){score=value;best={cells,x,y,color:kind%7+1};}
 }}return best;
}
export function clearLines(w:Wall){const full:number[]=[];for(let y=0;y<w.rows;y++)if(w.cells.subarray(y*w.columns,(y+1)*w.columns).every(Boolean))full.push(y);if(!full.length)return 0;let dest=w.rows-1;for(let y=w.rows-1;y>=0;y--){if(full.includes(y))continue;w.cells.copyWithin(dest*w.columns,y*w.columns,(y+1)*w.columns);dest--;}w.cells.fill(0,0,(dest+1)*w.columns);w.lines+=full.length;w.flashes.push(...full.map(row=>({row,age:0})));return full.length;}
function put(w:Wall,p:Placement){for(const [dx,dy]of p.cells)w.cells[(p.y+dy)*w.columns+p.x+dx]=p.color;}
function nextKind(w:Wall,random:()=>number){if(!w.bag.length){w.bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.floor(random()*(i+1));[w.bag[i],w.bag[j]]=[w.bag[j],w.bag[i]];}}return w.bag.pop()!;}
export function createWall(columns:number,rows:number,random:()=>number=Math.random):Wall {
 columns=Math.max(24,Math.min(160,Math.round(columns)));rows=Math.max(12,Math.min(128,Math.round(rows)));
 const w:Wall={columns,rows,cells:new Uint8Array(columns*rows),flights:[],flashes:[],drops:0,lines:0,beats:0,resets:0,pulse:0,bag:[]};
 // Start with a visible, legal stack of pieces rather than an empty screen.
 for(let i=0;i<columns*5;i++){const kind=nextKind(w,random),variants=PIECES[kind],cells=variants[Math.floor(random()*variants.length)],width=1+Math.max(...cells.map(c=>c[0])),x=Math.floor(random()*(columns-width+1)),y=landing(w,cells,x);if(y<rows*(.64+.09*Math.sin(x*.19)+.05*Math.cos(x*.53)))continue;put(w,{cells,x,y,color:kind+1});clearLines(w);}
 w.lines=0;w.flashes=[];return w;
}
export function dropPieces(w:Wall,count:number,beat=false,random:()=>number=Math.random){
 if(w.flights.length)return false;
 if(beat)w.beats++;w.pulse=beat?1:.35;
 for(let i=0;i<Math.max(1,Math.min(8,Math.round(count)));i++){
  const kind=nextKind(w,random);let p=plan(w,kind,random);
  if(!p){const shift=Math.max(4,Math.round(w.rows*.3));w.cells.copyWithin(shift*w.columns,0,(w.rows-shift)*w.columns);w.cells.fill(0,0,shift*w.columns);w.resets++;p=plan(w,kind,random);}
  if(!p)continue;put(w,p);w.flights.push({...p,age:0,from:-4-random()*8,duration:.3+random()*.12});w.drops++;
 }return true;
}
export function advanceWall(w:Wall,dt:number){dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;w.pulse=Math.max(0,w.pulse-dt*2);for(const f of w.flashes)f.age+=dt;w.flashes=w.flashes.filter(f=>f.age<.65);const hadFlights=w.flights.length>0;for(const f of w.flights)f.age+=dt;w.flights=w.flights.filter(f=>f.age<f.duration);if(hadFlights&&!w.flights.length)clearLines(w);}
