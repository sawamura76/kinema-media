import {MEMPHIS_MODES,type MemphisMode} from './memphisScene';
import {MATRIX_MODES} from './matrixScene';
export {MATRIX_MODES} from './matrixScene';
import { useSyncExternalStore } from 'react';
import {DOT_PALETTES,normalizeCustomPalettes,type CustomDotPalette,type DotPalette} from './dotPalettes';
import { presets } from './butterchurnPresets';

export const SCOPE_MODES = ['xy', 'orbit','spiral','helix','rosette','torus','balls','waveform','cube','terrain','icosa'] as const;
export const PIXEL_MODES=['tetris','missileDefense','asteroids','tokyo'] as const;
export const LINE_MODES=['headroomPyramid','headroomHex','headroomLines',...MEMPHIS_MODES] as const;
export const PATTERN_MODES=['life','circles','merge','fireworks','ripples','snow','rain','twinkle','forest'] as const;
export const ART_MODES = ['plain', 'blurred', 'collage'] as const;
export const SPECTRUM_MODES = ['radial', 'led', 'spectrum'] as const;

export interface ScopeView {scale:number;zoom:number}
export const SCOPE_VIEW_KEYS=[...SCOPE_MODES.filter(x=>x!=='cube'&&x!=='terrain'),'cube:edges','cube:vertices','terrain:travel','terrain:rotate'];
export type VisualizerQuality = 'battery' | 'balanced' | 'high';
export interface VisualizationSettings {
  mediaSources: { id: string; name: string; kind: 'images' | 'video'; path: string }[];
  mediaSource: string;
  skylineAnimate:boolean;skylineAnimationSpeed:number;skylineSpeed:number;skylineBrightness:number;skylineWater:boolean;skylineMusic:boolean;skylineStars:boolean;skylineTone:'midnight'|'bluehour'|'neon';skylineDirection:'left'|'right';
  memphisSpeed:number;memphisSpin:number;memphisSize:number;memphisCount:number;
  lineModes:string[];lineRotate:boolean;lineSeconds:number;
  headroomZoom:Record<'pyramid'|'hex'|'lines',number>;headroomSpeed:number;headroomCameraSpeed:number;headroomMovement:number;headroomSpacing:number;headroomExtrusion:number;headroomGlow:number;headroomVhs:boolean;headroomDamage:number;headroomBleed:number;headroomGrain:number;
  forestFly:boolean;forestSpeed:number;forestGroundSize:number;forestGroundBrightness:number;forestHillHeight:number;forestAngle:number;forestSpin:boolean;forestDotSize:number;forestSnow:boolean;forestSnowAmount:number;forestRows:number;forestGround:boolean;forestSky:boolean;forestHorizon:boolean;forestSkyBrightness:number;
  matrixModes:string[];matrixRotate:boolean;matrixSeconds:number;matrixColumns:number;matrixSpeed:number;matrixBrightness:number;matrixColor:'green'|'teal'|'amber'|'white';matrixMotion:boolean;matrixCameraSpeed:number;matrixMusic:boolean;matrixGlow:boolean;matrixSensitivity:number;
  twinkleAmount:number;twinkleBlur:number;twinkleSize:number;twinkleDepth:number;twinkleLargeGlow:number;
  asteroidCount:number;asteroidSpeed:number;asteroidShots:number;asteroidClassic:boolean;
  missileSalvo:number;missileIncoming:number;missileSpeed:number;missileRadius:number;
  pixelModes:string[];pixelRotate:boolean;pixelSeconds:number;pixelColumns:number;pixelTiming:'ambient'|'beat'|'both';pixelDrops:number;pixelSensitivity:number;pixelInterval:number;
  artBlur:number;collageSize:number;collageLayers:number;collageTiming:'beat'|'ambient'|'both';collageSeconds:number;collageSensitivity:number;
  slideshowSeconds: number; presetSeconds: number; imageFadeSeconds: number;
  presetBlendSeconds: number; controlsSeconds: number; quality: VisualizerQuality;
  keepDetailsVisible:boolean; detailsSize:'small'|'medium'|'large'; songCycleCategories:string[];
  scopeViews:Record<string,ScopeView>;
  pulseSensitivity:number; waveformScale:number; waveformZoom:number; waveformSensitivity:number;
  mergeBeatDriven:boolean; mergeBeatSensitivity:number;
  snowAmount:number; rainAmount:number; weatherAmount:number; dotMotionSpeed:number; effectColumns:number; effectTiming:'ambient'|'beat'|'both';
  dotPalette:DotPalette; customDotPalettes:CustomDotPalette[];
  patternModes:string[]; patternRotate:boolean; patternSeconds:number; patternSensitivity:number; patternPalette:'colorful'|'green'|'warm'; mergePalette:'analogous'|'complementary'|'green'|'warm'; patternMusic:boolean; lifeColumns:number; lifeSpeed:number; circleFadeSeconds:number; circleLabels:boolean;
  cubeAnimation:'edges'|'vertices'; spikeAmount:number; cubeCornerAmount:number; terrainMotion:'travel'|'rotate'; scopeBallLimit: number; scopeScale: number; scopeZoom: number; scopeFadeSeconds: number; scopeLookVersion: number; scopeModes: string[]; scopeRotate: boolean; scopeSeconds: number; scopeSensitivity: number; scopeTrail: number; scopeGlow: boolean; scopeGrid: boolean; scope3d: boolean; scopeSpeed: number; scopeColor: 'teal' | 'green' | 'amber';
  rotate: boolean; background: 'plain' | 'blurred' | 'collage' | 'butterchurn' | 'radial' | 'led' | 'spectrum' | 'xy' | 'orbit' | 'spiral' | 'helix' | 'rosette' | 'torus' | 'balls' | 'waveform' | 'cube' | 'terrain' | 'icosa' | 'life' | 'circles' | 'merge' | 'fireworks' | 'ripples' | 'snow' | 'rain' | 'tetris' | 'twinkle' | 'matrixRain' | 'matrixRoom' | 'matrixHallway' | 'matrixCity' | 'forest' | 'headroomPyramid' | 'headroomHex' | 'headroomLines' | 'missileDefense' | 'asteroids' | 'tokyo' | MemphisMode;
  artistArt: boolean; showDetails: boolean; imageFit: 'fill' | 'fit';
  artRotate: boolean; spectrumRotate: boolean; spectrumSeconds: number;
  artModes: string[]; spectrumModes: string[]; presetNames: string[];
  butterchurnSensitivity: number; spectrumSensitivity: number;
}
export const DEFAULT_VISUALIZATIONS: VisualizationSettings = {
  skylineAnimate:true,skylineAnimationSpeed:1,skylineSpeed:.5,skylineBrightness:1,skylineWater:true,skylineMusic:true,skylineStars:false,skylineTone:'midnight',skylineDirection:'left',
  memphisSpeed:.3,memphisSpin:.3,memphisSize:1,memphisCount:42,
  lineModes:[...LINE_MODES],lineRotate:false,lineSeconds:30,
  headroomZoom:{pyramid:1,hex:1,lines:1},headroomSpeed:.5,headroomCameraSpeed:.5,headroomMovement:1,headroomSpacing:36,headroomExtrusion:4,headroomGlow:5,headroomVhs:true,headroomDamage:.25,headroomBleed:2,headroomGrain:.2,
  forestFly:true,forestSpeed:.6,forestGroundSize:2,forestGroundBrightness:1.5,forestHillHeight:1,forestAngle:0,forestSpin:false,forestDotSize:3,forestSnow:true,forestSnowAmount:240,forestRows:14,forestGround:true,forestSky:true,forestHorizon:true,forestSkyBrightness:1,
  matrixModes:[...MATRIX_MODES],matrixRotate:false,matrixSeconds:30,matrixColumns:80,matrixSpeed:1,matrixBrightness:1,matrixColor:'green',matrixMotion:true,matrixCameraSpeed:.15,matrixMusic:true,matrixGlow:true,matrixSensitivity:1,
  twinkleAmount:96,twinkleBlur:.75,twinkleSize:1,twinkleDepth:0,twinkleLargeGlow:1,
  asteroidCount:12,asteroidSpeed:1,asteroidShots:1,asteroidClassic:true,
  missileSalvo:3,missileIncoming:1,missileSpeed:1,missileRadius:1,
  pixelModes:[...PIXEL_MODES],pixelRotate:false,pixelSeconds:30,pixelColumns:96,pixelTiming:'beat',pixelDrops:4,pixelSensitivity:1,pixelInterval:1.5,
  keepDetailsVisible:false,detailsSize:'large',songCycleCategories:[],
  scopeViews:{},
  pulseSensitivity:4,waveformScale:.35,waveformZoom:.5,waveformSensitivity:.5,
  mergeBeatDriven:false,mergeBeatSensitivity:1,
  snowAmount:1,rainAmount:1,weatherAmount:1,dotMotionSpeed:1,effectColumns:48,effectTiming:'both',
  dotPalette:'analogous',customDotPalettes:[],
  patternModes:[...PATTERN_MODES],patternRotate:false,patternSeconds:30,patternSensitivity:1,patternPalette:'colorful',mergePalette:'analogous',patternMusic:true,lifeColumns:72,lifeSpeed:8,circleFadeSeconds:.6,circleLabels:false,
  cubeAnimation:'edges',spikeAmount:1,cubeCornerAmount:1,terrainMotion:'travel',scopeBallLimit: 12, scopeScale: 1, scopeZoom: 1, scopeFadeSeconds: 2, scopeLookVersion: 2, scopeModes: [...SCOPE_MODES], scopeRotate: false, scopeSeconds: 30, scopeSensitivity: 1, scopeTrail: .3, scopeGlow: true, scopeGrid: true, scope3d: true, scopeSpeed: .15, scopeColor: 'teal',
  artBlur:40,collageSize:.3,collageLayers:80,collageTiming:'beat',collageSeconds:.75,collageSensitivity:1,
  mediaSources: [], mediaSource: 'collection',
  slideshowSeconds: 15, presetSeconds: 30, imageFadeSeconds: 2, presetBlendSeconds: 2,
  controlsSeconds: 10, quality: 'balanced', rotate: true, background: 'blurred',
  artistArt: true, showDetails: true, imageFit: 'fill',
  artRotate: true, spectrumRotate: false, spectrumSeconds: 30,
  artModes: [...ART_MODES], spectrumModes: [...SPECTRUM_MODES], presetNames: presets.map((p) => p.name),
  butterchurnSensitivity: 1, spectrumSensitivity: 1,
};
export const VISUALIZER_QUALITY = {
  battery: { width: 640, height: 360, fps: 24, meshWidth: 24, meshHeight: 18 },
  balanced: { width: 960, height: 540, fps: 30, meshWidth: 32, meshHeight: 24 },
  high: { width: 1280, height: 720, fps: 60, meshWidth: 48, meshHeight: 36 },
};
export function normalizeVisualizations(input: Partial<VisualizationSettings>): VisualizationSettings {
  const value = { ...DEFAULT_VISUALIZATIONS, ...input };
  value.keepDetailsVisible=value.keepDetailsVisible===true;
  if(!['small','medium','large'].includes(value.detailsSize))value.detailsSize='large';
  value.songCycleCategories=Array.isArray(value.songCycleCategories)?[...new Set(value.songCycleCategories.filter(c=>['art','butterchurn','patterns','scope','spectrum','pixel','matrix','lines'].includes(c)))]:[];
  if(input.dotPalette===undefined)value.dotPalette=input.mergePalette??(input.patternPalette==='green'||input.patternPalette==='warm'?input.patternPalette:'analogous');
  value.customDotPalettes=normalizeCustomPalettes(value.customDotPalettes);
  if(!DOT_PALETTES.some(p=>p.value===value.dotPalette)&&!value.customDotPalettes.some(p=>p.id===value.dotPalette))value.dotPalette='analogous';
  const number = (n: number, fallback: number, min: number, max: number) => typeof n === 'number' && Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  value.skylineAnimationSpeed=number(value.skylineAnimationSpeed,1,.25,3);
  value.skylineSpeed=number(value.skylineSpeed,.5,0,2);value.skylineBrightness=number(value.skylineBrightness,1,.25,2);if(!['midnight','bluehour','neon'].includes(value.skylineTone))value.skylineTone='midnight';if(!['left','right'].includes(value.skylineDirection))value.skylineDirection='left';
  value.memphisSpeed=number(value.memphisSpeed,.3,0,2);value.memphisSpin=number(value.memphisSpin,.3,0,2);value.memphisSize=number(value.memphisSize,1,.4,2);value.memphisCount=Math.round(number(value.memphisCount,42,12,100));
  value.lineSeconds=number(value.lineSeconds,30,5,300);
  value.headroomZoom=Object.fromEntries((['pyramid','hex','lines'] as const).map(k=>[k,number(value.headroomZoom?.[k],1,.4,2.5)])) as VisualizationSettings['headroomZoom'];
  for(const [key,min,max] of [['headroomSpeed',0,2],['headroomCameraSpeed',0,2],['headroomMovement',0,3],['headroomSpacing',14,90],['headroomExtrusion',0,6],['headroomGlow',0,20],['headroomDamage',0,1],['headroomBleed',0,12],['headroomGrain',0,1]] as const)value[key]=number(value[key],DEFAULT_VISUALIZATIONS[key],min,max);
  value.forestSpeed=number(value.forestSpeed,.6,.1,2);value.forestGroundSize=number(value.forestGroundSize,2,.5,6);value.forestGroundBrightness=number(value.forestGroundBrightness,1.5,.2,5);value.forestHillHeight=number(value.forestHillHeight,1,0,2);value.forestAngle=number(value.forestAngle,0,0,360);value.forestDotSize=number(value.forestDotSize,3,1,8);value.forestSnowAmount=Math.round(number(value.forestSnowAmount,240,0,600));value.forestRows=Math.round(number(value.forestRows,14,5,24));value.forestSkyBrightness=number(value.forestSkyBrightness,1,.2,3);
  value.matrixSeconds=number(value.matrixSeconds,30,5,300);value.matrixColumns=Math.round(number(value.matrixColumns,80,24,160));value.matrixSpeed=number(value.matrixSpeed,1,.25,3);value.matrixBrightness=number(value.matrixBrightness,1,.5,2);value.matrixCameraSpeed=number(value.matrixCameraSpeed,.15,.05,.5);value.matrixSensitivity=number(value.matrixSensitivity,1,.5,3);if(!['green','teal','amber','white'].includes(value.matrixColor))value.matrixColor='green';
  value.twinkleLargeGlow=number(value.twinkleLargeGlow,1,0,2);
  value.twinkleAmount=Math.round(number(value.twinkleAmount,96,24,240));value.twinkleBlur=number(value.twinkleBlur,.75,0,1);value.twinkleSize=number(value.twinkleSize,1,.4,2.5);value.twinkleDepth=number(value.twinkleDepth,0,0,1);
  value.asteroidCount=Math.round(number(value.asteroidCount,12,4,30));value.asteroidSpeed=number(value.asteroidSpeed,1,.25,2);value.asteroidShots=Math.round(number(value.asteroidShots,1,1,5));
  value.missileSalvo=Math.round(number(value.missileSalvo,3,1,3));value.missileIncoming=number(value.missileIncoming,1,.25,3);value.missileSpeed=number(value.missileSpeed,1,.5,2);value.missileRadius=number(value.missileRadius,1,.5,2);
  value.pixelColumns=Math.round(number(value.pixelColumns,96,24,160));value.pixelDrops=Math.round(number(value.pixelDrops,4,1,8));value.pixelSensitivity=number(value.pixelSensitivity,1,.5,3);value.pixelSeconds=number(value.pixelSeconds,30,5,300);value.pixelInterval=number(value.pixelInterval,1.5,.5,5);if(!['ambient','beat','both'].includes(value.pixelTiming))value.pixelTiming='beat';
  value.mediaSources = Array.isArray(value.mediaSources) ? value.mediaSources.filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.path === 'string' && ['images', 'video'].includes(item.kind)).slice(0, 100) : [];
  if (!['collection', 'artist', 'album', ...value.mediaSources.map((item) => item.id)].includes(value.mediaSource)) value.mediaSource = 'collection';
  value.artBlur=number(value.artBlur,40,0,80);value.collageSize=number(value.collageSize,.3,.12,.6);value.collageLayers=Math.round(number(value.collageLayers,80,10,160));value.collageSeconds=number(value.collageSeconds,.75,.2,5);value.collageSensitivity=number(value.collageSensitivity,1,.5,3);if(!['beat','ambient','both'].includes(value.collageTiming))value.collageTiming='beat';
  value.slideshowSeconds = number(value.slideshowSeconds, 15, 5, 300);
  value.presetSeconds = number(value.presetSeconds, 30, 10, 300);
  value.imageFadeSeconds = number(value.imageFadeSeconds, 2, 0, Math.min(5, value.slideshowSeconds / 2));
  value.presetBlendSeconds = number(value.presetBlendSeconds, 2, 0, Math.min(10, value.presetSeconds / 2));
  value.controlsSeconds = number(value.controlsSeconds, 10, 0, 60);
  if(input.scopeLookVersion!==2)value.scopeGrid=true;
  value.scopeLookVersion=2;
  value.mergeBeatDriven=value.mergeBeatDriven===true;
  value.mergeBeatSensitivity=number(value.mergeBeatSensitivity,1,.5,3);
  value.snowAmount=number(input.snowAmount??input.weatherAmount??1,1,.1,3);
  value.rainAmount=number(input.rainAmount??input.weatherAmount??1,1,.1,3);
  value.weatherAmount=number(value.weatherAmount,1,.1,3);
  value.dotMotionSpeed=number(value.dotMotionSpeed,1,.5,2);
  value.effectColumns=Math.round(number(value.effectColumns,48,8,96));
  if(!['ambient','beat','both'].includes(value.effectTiming))value.effectTiming='both';
  value.pulseSensitivity=number(value.pulseSensitivity,4,.5,16);
  value.waveformScale=number(value.waveformScale,.35,.1,.5);
  value.waveformZoom=number(value.waveformZoom,.5,.1,.5);
  value.waveformSensitivity=number(value.waveformSensitivity,.5,.1,1);
  value.patternSeconds=number(value.patternSeconds,30,5,300);
  value.patternSensitivity=number(value.patternSensitivity,1,.25,3);
  value.lifeColumns=Math.round(number(value.lifeColumns,72,32,128));
  value.lifeSpeed=number(value.lifeSpeed,8,2,24);
  value.circleFadeSeconds=number(value.circleFadeSeconds,.6,.1,3);
  if(!['colorful','green','warm'].includes(value.patternPalette))value.patternPalette='colorful';
  if(!['analogous','complementary','green','warm'].includes(value.mergePalette))value.mergePalette='analogous';
  if(!['edges','vertices'].includes(value.cubeAnimation))value.cubeAnimation='edges';
  value.spikeAmount=number(value.spikeAmount,1,0,2);
  value.cubeCornerAmount=number(value.cubeCornerAmount,1,0,2);
  if(!['travel','rotate'].includes(value.terrainMotion))value.terrainMotion='travel';
  value.scopeBallLimit=Math.round(number(value.scopeBallLimit,12,1,32));
  value.scopeScale=number(value.scopeScale,1,.5,1.5);
  value.scopeZoom=number(value.scopeZoom,1,.5,2);
  const profiles=input.scopeViews&&typeof input.scopeViews==='object'&&!Array.isArray(input.scopeViews)?input.scopeViews:{};
  value.scopeViews=Object.fromEntries(SCOPE_VIEW_KEYS.map(key=>{const waveform=key==='waveform',fallback={scale:waveform?value.waveformScale:value.scopeScale,zoom:waveform?value.waveformZoom:value.scopeZoom},raw=profiles[key],profile=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:fallback;return [key,{scale:number(profile.scale,fallback.scale,waveform?.1:.5,waveform?.5:1.5),zoom:number(profile.zoom,fallback.zoom,waveform?.1:.5,waveform?.5:2)}];}));
  value.scopeFadeSeconds=number(value.scopeFadeSeconds,2,0,5);
  value.scopeSpeed = number(value.scopeSpeed,.15,.05,.5);
  value.scopeSeconds = number(value.scopeSeconds,30,5,300);
  value.scopeSensitivity = number(value.scopeSensitivity,1,.25,3);
  value.scopeTrail = number(value.scopeTrail,.3,.05,1.5);
  if(!['teal','green','amber'].includes(value.scopeColor))value.scopeColor='teal';
  value.spectrumSeconds = number(value.spectrumSeconds, 30, 5, 300);
  value.butterchurnSensitivity = number(value.butterchurnSensitivity, 1, .25, 3);
  value.spectrumSensitivity = number(value.spectrumSensitivity, 1, .25, 3);
  const selection = (list: unknown, allowed: readonly string[]) => {
    const selected = Array.isArray(list) ? allowed.filter((name) => list.includes(name)) : [];
    return selected.length ? selected : [...allowed];
  };
  value.matrixModes=selection(value.matrixModes,MATRIX_MODES);
  value.pixelModes=selection(value.pixelModes,PIXEL_MODES);
  if(input.lineModes===undefined&&Array.isArray(input.patternModes)){const old=input.patternModes.filter(m=>LINE_MODES.some(v=>v===m));if(old.length){value.lineModes=old;value.lineRotate=input.patternRotate===true;value.lineSeconds=value.patternSeconds;if(value.songCycleCategories.includes('patterns'))value.songCycleCategories=[...value.songCycleCategories,'lines'];}}
  value.lineModes=selection(value.lineModes,LINE_MODES);
  value.patternModes=selection(value.patternModes,PATTERN_MODES);
  value.scopeModes = selection(value.scopeModes,SCOPE_MODES);
  value.artModes = selection(value.artModes, ART_MODES);
  value.spectrumModes = selection(value.spectrumModes, SPECTRUM_MODES);
  value.presetNames = selection(value.presetNames, presets.map((p) => p.name));
  if (!['battery', 'balanced', 'high'].includes(value.quality)) value.quality = 'balanced';
  if (!['plain', 'blurred', 'collage', 'butterchurn', 'radial', 'led', 'spectrum','xy','orbit','spiral','helix','rosette','torus','balls','waveform','cube','terrain','icosa','life','circles','merge','fireworks','ripples','snow','rain','tetris','missileDefense','asteroids','tokyo','twinkle','forest','headroomPyramid','headroomHex','headroomLines',...MEMPHIS_MODES,...MATRIX_MODES].includes(value.background)) value.background = 'blurred';
  if (!['fill', 'fit'].includes(value.imageFit)) value.imageFit = 'fill';
  for (const key of ['rotate', 'artistArt', 'showDetails', 'artRotate', 'spectrumRotate','scopeRotate','scopeGlow','scopeGrid','scope3d','patternRotate','patternMusic','circleLabels','pixelRotate','matrixRotate','matrixMotion','matrixMusic','matrixGlow','forestFly','forestSpin','forestGround','forestSnow','forestSky','forestHorizon','headroomVhs','lineRotate','asteroidClassic','skylineWater','skylineMusic','skylineStars','skylineAnimate'] as const) if (typeof value[key] !== 'boolean') value[key] = DEFAULT_VISUALIZATIONS[key];
  return value;
}
const KEY = 'kinema.media.visualizations';
const listeners = new Set<() => void>();
let previous: string | undefined;
let cached = DEFAULT_VISUALIZATIONS;
function snapshot() {
  try {
    const raw = localStorage.getItem(KEY);
    const legacy = [localStorage.getItem('kinema.music.rotatePresets'), localStorage.getItem('kinema.music.background'), localStorage.getItem('kinema.music.artistBackground')];
    const signature = JSON.stringify([raw, legacy]);
    if (signature !== previous) {
      previous = signature;
      let input = {};
      try { input = raw ? JSON.parse(raw) : {}; } catch { /* Retain defaults for damaged settings. */ }
      cached = normalizeVisualizations({ rotate: legacy[0] !== 'off', background: legacy[1] as VisualizationSettings['background'] || 'blurred', artistArt: legacy[2] !== 'off', ...input });
    }
  } catch { return DEFAULT_VISUALIZATIONS; }
  return cached;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => { listeners.delete(listener); window.removeEventListener('storage', listener); };
}
export function setVisualizationSettings(change: Partial<VisualizationSettings>) {
  const settings = normalizeVisualizations({ ...snapshot(), ...change });
  localStorage.setItem(KEY, JSON.stringify(settings));
  localStorage.setItem('kinema.music.rotatePresets', settings.rotate ? 'on' : 'off');
  localStorage.setItem('kinema.music.background', settings.background);
  localStorage.setItem('kinema.music.artistBackground', settings.artistArt ? 'on' : 'off');
  previous = undefined;
  listeners.forEach((listener) => listener());
}
export function useVisualizationSettings() { return useSyncExternalStore(subscribe, snapshot); }

export function scopeViewKey(settings:Pick<VisualizationSettings,'cubeAnimation'|'terrainMotion'>,style:string){return style==='cube'?`cube:${settings.cubeAnimation}`:style==='terrain'?`terrain:${settings.terrainMotion}`:style;}
export function scopeView(settings:VisualizationSettings,style:string):ScopeView{return settings.scopeViews[scopeViewKey(settings,style)]??{scale:style==='waveform'?settings.waveformScale:settings.scopeScale,zoom:style==='waveform'?settings.waveformZoom:settings.scopeZoom};}
export function setScopeView(style:string,change:Partial<ScopeView>){const settings=snapshot(),key=scopeViewKey(settings,style);if(!SCOPE_VIEW_KEYS.includes(key))return;setVisualizationSettings({scopeViews:{...settings.scopeViews,[key]:{...scopeView(settings,style),...change}}});}
