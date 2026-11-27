export type RGB=readonly [number,number,number];
export const DOT_PALETTES=[
 {value:'analogous',label:'Teal / blue',ja:'青緑・青',hex:['#36b8ad','#319bb2','#367cc2']},
 {value:'complementary',label:'Teal / coral',ja:'青緑・コーラル',hex:['#2ba99e','#83c9bf','#ec8677']},
 {value:'christmas',label:'Christmas',ja:'クリスマス',hex:['#25834c','#f2f0e5','#ce4147']},
 {value:'meadow',label:'Blue / green / yellow',ja:'青・緑・黄',hex:['#4c91cc','#60b486','#e1c75c']},
 {value:'summer',label:'Summer',ja:'夏',hex:['#30b7be','#ffd078','#f48976']},
 {value:'winter',label:'Winter',ja:'冬',hex:['#7093bd','#b1cbd9','#eff1ef']},
 {value:'fall',label:'Fall',ja:'秋',hex:['#bb673b','#d7a547','#894c4b']},
 {value:'spring',label:'Spring',ja:'春',hex:['#93c593','#e7a3b2','#c5b0dc']},
 {value:'green',label:'Green family',ja:'緑系',hex:['#43966e','#84bc88','#b7ce92']},
 {value:'warm',label:'Warm family',ja:'暖色系',hex:['#c76855','#dc9864','#e5bf83']},
 {value:'album',label:'Album art sampler',ja:'アルバムアートから',hex:['#36b8ad','#319bb2','#367cc2']},
] as const;
export type DotPalette=typeof DOT_PALETTES[number]['value']|`custom:${string}`;
export interface CustomDotPalette{id:`custom:${string}`;name:string;colors:string[]}
export const paletteRGB=(palette:DotPalette,custom:readonly CustomDotPalette[]=[]):RGB[]=>{
 const hex=custom.find(p=>p.id===palette)?.colors??(DOT_PALETTES.find(p=>p.value===palette)??DOT_PALETTES[0]).hex;
 return hex.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
};
export function paletteDraft(name:string,colors:readonly string[],existing:readonly CustomDotPalette[],id?:string){
 if(!id&&existing.length>=100)throw new Error('Delete a saved palette before adding another.');
 const title=name.trim();if(!title)throw new Error('Enter a palette name.');if(title.length>60)throw new Error('Use 60 characters or fewer for the name.');
 if(existing.some(p=>p.id!==id&&p.name.toLocaleLowerCase()===title.toLocaleLowerCase()))throw new Error('A palette with that name already exists.');
 if(![2,3,4].includes(colors.length))throw new Error('Choose 2, 3 or 4 colors.');
 const hex=colors.map(c=>c.trim().toLowerCase());if(hex.some(c=>!/^#[0-9a-f]{6}$/.test(c)))throw new Error('Use a six-digit color such as #36b8ad.');
 if(new Set(hex).size!==hex.length)throw new Error('Choose a different color for each slot.');return {name:title,colors:hex};
}
export function normalizeCustomPalettes(raw:unknown):CustomDotPalette[]{
 if(!Array.isArray(raw))return [];const result:CustomDotPalette[]=[];
 for(const entry of raw.slice(0,100)){if(!entry||typeof entry!=='object')continue;const p=entry as Record<string,unknown>;if(typeof p.id!=='string'||!p.id.startsWith('custom:')||p.id.length>100||typeof p.name!=='string'||!Array.isArray(p.colors)||!p.colors.every(c=>typeof c==='string')||result.some(item=>item.id===p.id))continue;
 try{const value=paletteDraft(p.name,p.colors,result);result.push({id:p.id as CustomDotPalette['id'],...value});}catch{/* Invalid entries do not prevent built-in palettes from loading. */}}
 return result;
}

export function dotPaint(from:number,to:number,fade:number,colors:readonly RGB[],light=62){const a=colors[from%colors.length],b=colors[to%colors.length],t=fade*fade*(3-2*fade),gain=light/62;return `rgb(${a.map((v,i)=>Math.min(255,Math.max(0,(v+(b[i]-v)*t)*gain)).toFixed(2)).join(' ')})`;}
/** Quantized, population-weighted clusters; ignores transparent pixels and tiny accents. */
export function sampleAlbumColors(pixels:Uint8ClampedArray):RGB[]{
 const bins=new Map<number,{sum:number[];count:number}>();
 for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]<128)continue;const r=pixels[i],g=pixels[i+1],b=pixels[i+2],key=(r>>4)*256+(g>>4)*16+(b>>4),bin=bins.get(key)??{sum:[0,0,0],count:0};bin.count++;bin.sum[0]+=r;bin.sum[1]+=g;bin.sum[2]+=b;bins.set(key,bin);}
 const entries=[...bins.values()].sort((a,b)=>b.count-a.count).map(b=>({color:b.sum.map(v=>v/b.count),count:b.count}));if(!entries.length)return paletteRGB('analogous');
 const distance=(a:readonly number[],b:readonly number[])=>a.reduce((n,v,i)=>n+(v-b[i])**2,0);
 let centers:number[][]=[];for(const entry of entries)if(centers.every(c=>distance(c,entry.color)>2500)){centers.push(entry.color);if(centers.length===3)break;}
 let weights:number[]=[];
 for(let round=0;round<6;round++){const sums=centers.map(()=>[0,0,0]);weights=centers.map(()=>0);for(const e of entries){let k=0;for(let j=1;j<centers.length;j++)if(distance(e.color,centers[j])<distance(e.color,centers[k]))k=j;weights[k]+=e.count;for(let c=0;c<3;c++)sums[k][c]+=e.color[c]*e.count;}centers=centers.map((c,i)=>weights[i]?sums[i].map(v=>v/weights[i]):c);}
 const total=weights.reduce((a,b)=>a+b,0);let result=centers.filter((_,i)=>weights[i]/total>=.07).map(c=>c.map(Math.round) as unknown as RGB);
 if(result.length===1)result=[result[0],result[0].map(v=>Math.round(result[0].reduce((a,b)=>a+b,0)/3>160?v*.72:Math.min(255,v*.75+50))) as unknown as RGB];
 return result;
}

/** Balanced colors scattered spatially once, never a repeating stripe or per-frame flicker. */
export function randomColorPlacement(count:number,colorCount:number,random:()=>number=Math.random){const colors=Array.from({length:count},(_,i)=>i%Math.max(1,colorCount));for(let i=colors.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[colors[i],colors[j]]=[colors[j],colors[i]];}return colors;}
