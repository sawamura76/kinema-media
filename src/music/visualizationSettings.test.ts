import { describe, expect, it } from 'vitest';
import { normalizeVisualizations } from './visualizationSettings';
import { presets } from './butterchurnPresets';

describe('saved visualizer rotation lists', () => {
  it('recovers usable lists from empty or obsolete preferences', () => {
    const settings = normalizeVisualizations({ artModes: [], spectrumModes: ['obsolete'], presetNames: ['deleted preset'] });
    expect(settings.artModes).toContain('plain');
    expect(settings.spectrumModes).toContain('radial');
    expect(settings.presetNames).toContain(presets[0].name);
  });
  it('retains a single selected preset and independent static/rotation choices', () => {
    const name = presets[3].name;
    const settings = normalizeVisualizations({ presetNames: [name, name], artRotate: false, spectrumRotate: true, rotate: false, spectrumSeconds: 15, spectrumSensitivity: 2 });
    expect(settings.presetNames).toEqual([name]);
    expect(settings).toMatchObject({ artRotate: false, spectrumRotate: true, rotate: false, spectrumSeconds: 15, spectrumSensitivity: 2 });
  });
  it('keeps corrupted sensitivity and timing within safe bounds', () => {
    const settings = normalizeVisualizations({ spectrumSensitivity: Infinity, butterchurnSensitivity: -12, spectrumSeconds: NaN });
    expect(settings.spectrumSensitivity).toBe(1);
    expect(settings.butterchurnSensitivity).toBe(.25);
    expect(settings.spectrumSeconds).toBe(30);
  });
});

it('normalizes oscilloscope preferences without losing legacy visualizer choices',()=>{const settings=normalizeVisualizations({background:'orbit',scopeModes:[],scopeSensitivity:Infinity,scopeTrail:-2,scopeSeconds:NaN});expect(settings.background).toBe('orbit');expect(settings.scopeModes).toEqual(['xy','orbit','spiral','helix','rosette','torus','balls','waveform','cube','terrain','icosa']);expect(settings.scopeSensitivity).toBe(1);expect(settings.scopeTrail).toBe(.05);expect(settings.scopeSeconds).toBe(30);expect(normalizeVisualizations({background:'butterchurn'}).background).toBe('butterchurn');});

it('migrates the scope grid once and preserves later grid and rotation choices',()=>{expect(normalizeVisualizations({scopeGrid:false}).scopeGrid).toBe(true);const current=normalizeVisualizations({scopeLookVersion:2,scopeGrid:false,scope3d:false,scopeSpeed:99});expect(current.scopeGrid).toBe(false);expect(current.scope3d).toBe(false);expect(current.scopeSpeed).toBe(.5);});

it('bounds mode crossfade duration and restores the default for invalid input',()=>{expect(normalizeVisualizations({scopeFadeSeconds:99}).scopeFadeSeconds).toBe(5);expect(normalizeVisualizations({scopeFadeSeconds:0}).scopeFadeSeconds).toBe(0);expect(normalizeVisualizations({scopeFadeSeconds:NaN}).scopeFadeSeconds).toBe(2);});

it('clamps scale and zoom independently',()=>{const s=normalizeVisualizations({scopeScale:10,scopeZoom:-1});expect(s.scopeScale).toBe(1.5);expect(s.scopeZoom).toBe(.5);});

it('restores a quieter default ball limit and clamps saved values to whole ball counts',()=>{expect(normalizeVisualizations({}).scopeBallLimit).toBe(12);expect(normalizeVisualizations({scopeBallLimit:100}).scopeBallLimit).toBe(32);expect(normalizeVisualizations({scopeBallLimit:0}).scopeBallLimit).toBe(1);expect(normalizeVisualizations({scopeBallLimit:3.7}).scopeBallLimit).toBe(4);});

it('normalizes the new pattern category and bounds simulation preferences',()=>{const s=normalizeVisualizations({background:'life',patternModes:[],lifeColumns:1000,lifeSpeed:-1,circleFadeSeconds:Infinity});expect(s.background).toBe('life');expect(s.patternModes).toEqual(['life','circles','merge','fireworks','ripples','snow','rain','twinkle','forest','headroomPyramid','headroomHex','headroomLines']);expect(s.lifeColumns).toBe(128);expect(s.lifeSpeed).toBe(2);expect(s.circleFadeSeconds).toBe(.6);});

it('keeps original cover size by default and validates independent per-song rotation choices',()=>{expect(normalizeVisualizations({})).toMatchObject({detailsSize:'large',keepDetailsVisible:false,songCycleCategories:[]});expect(normalizeVisualizations({detailsSize:'bad' as 'large',songCycleCategories:['patterns','bad','patterns','scope'],keepDetailsVisible:true})).toMatchObject({detailsSize:'large',keepDetailsVisible:true,songCycleCategories:['patterns','scope']});});

it('gives Pulse a stronger default and waveform its own smaller range without changing other scopes',()=>{expect(normalizeVisualizations({})).toMatchObject({pulseSensitivity:4,waveformScale:.35,waveformZoom:.5,waveformSensitivity:.5,scopeScale:1,scopeZoom:1});expect(normalizeVisualizations({waveformScale:3,waveformZoom:3,pulseSensitivity:100})).toMatchObject({waveformScale:.5,waveformZoom:.5,pulseSensitivity:16});});

it('makes beat-driven merging optional and bounds its independent sensitivity',()=>{expect(normalizeVisualizations({})).toMatchObject({mergeBeatDriven:false,mergeBeatSensitivity:1});expect(normalizeVisualizations({mergeBeatDriven:true,mergeBeatSensitivity:20})).toMatchObject({mergeBeatDriven:true,mergeBeatSensitivity:3});});

it('retains saved custom palette selections and falls back safely when the selected palette is deleted',()=>{const customDotPalettes=[{id:'custom:test' as const,name:'Test',colors:['#112233','#778899','#ff8800','#11ccbb']}];expect(normalizeVisualizations({customDotPalettes,dotPalette:'custom:test'})).toMatchObject({customDotPalettes,dotPalette:'custom:test'});expect(normalizeVisualizations({customDotPalettes:[],dotPalette:'custom:test'}).dotPalette).toBe('analogous');});

it('accepts the new Dots modes and clamps adjustable effect grids',()=>{expect(normalizeVisualizations({background:'fireworks',effectColumns:200})).toMatchObject({background:'fireworks',effectColumns:96,effectTiming:'both'});expect(normalizeVisualizations({background:'ripples',effectColumns:0,effectTiming:'beat'})).toMatchObject({background:'ripples',effectColumns:8,effectTiming:'beat'});});

it('clamps shared Dots motion speed and accepts weather modes',()=>{expect(normalizeVisualizations({background:'snow',dotMotionSpeed:10})).toMatchObject({background:'snow',dotMotionSpeed:2});expect(normalizeVisualizations({background:'rain',dotMotionSpeed:0})).toMatchObject({background:'rain',dotMotionSpeed:.5});});

it('normalizes saved precipitation amount',()=>{expect(normalizeVisualizations({}).weatherAmount).toBe(1);expect(normalizeVisualizations({weatherAmount:0}).weatherAmount).toBe(.1);expect(normalizeVisualizations({weatherAmount:99}).weatherAmount).toBe(3);expect(normalizeVisualizations({weatherAmount:NaN}).weatherAmount).toBe(1);});

it('migrates shared weather amount and preserves independently saved snow/rain amounts',()=>{expect(normalizeVisualizations({weatherAmount:2})).toMatchObject({snowAmount:2,rainAmount:2});expect(normalizeVisualizations({weatherAmount:2,snowAmount:.3,rainAmount:3})).toMatchObject({snowAmount:.3,rainAmount:3});expect(normalizeVisualizations({snowAmount:0,rainAmount:100})).toMatchObject({snowAmount:.1,rainAmount:3});});

it('accepts cube/terrain settings and bounds corner movement',()=>{expect(normalizeVisualizations({background:'cube',cubeCornerAmount:9})).toMatchObject({background:'cube',cubeCornerAmount:2,terrainMotion:'travel'});expect(normalizeVisualizations({background:'terrain',cubeCornerAmount:-1,terrainMotion:'rotate'})).toMatchObject({background:'terrain',cubeCornerAmount:0,terrainMotion:'rotate'});});

it('accepts spiked solid and independent cube animation settings',()=>{expect(normalizeVisualizations({background:'icosa',spikeAmount:100})).toMatchObject({background:'icosa',spikeAmount:2,cubeAnimation:'edges'});expect(normalizeVisualizations({cubeAnimation:'vertices',spikeAmount:-1})).toMatchObject({cubeAnimation:'vertices',spikeAmount:0});});

it('migrates current shared scope size into independent profiles without changing waveform sizing',()=>{const s=normalizeVisualizations({scopeScale:1.3,scopeZoom:1.6,waveformScale:.2,waveformZoom:.4});for(const key of ['xy','orbit','spiral','helix','rosette','torus','balls','cube:edges','cube:vertices','terrain:travel','terrain:rotate','icosa'])expect(s.scopeViews[key]).toEqual({scale:1.3,zoom:1.6});expect(s.scopeViews.waveform).toEqual({scale:.2,zoom:.4});expect(s.scopeViews['cube:edges']).not.toBe(s.scopeViews['cube:vertices']);});
it('preserves independent sizes through serialization and clamps malformed profile data',()=>{const s=normalizeVisualizations({scopeViews:{xy:{scale:1.4,zoom:.7},icosa:{scale:.6,zoom:1.8},'cube:edges':{scale:.8,zoom:1.1},'cube:vertices':{scale:1.2,zoom:.6}}});expect(normalizeVisualizations(JSON.parse(JSON.stringify(s))).scopeViews).toEqual(s.scopeViews);const bad=normalizeVisualizations(JSON.parse('{"scopeViews":{"xy":{"scale":99,"zoom":-1},"waveform":{"scale":99,"zoom":-1},"orbit":null,"unknown":{"scale":1,"zoom":1}}}'));expect(bad.scopeViews.xy).toEqual({scale:1.5,zoom:.5});expect(bad.scopeViews.waveform).toEqual({scale:.5,zoom:.1});expect(bad.scopeViews.orbit).toEqual({scale:1,zoom:1});expect(bad.scopeViews.unknown).toBeUndefined();expect(normalizeVisualizations(JSON.parse('{"scopeViews":null}')).scopeViews.xy).toEqual({scale:1,zoom:1});});

it('accepts collage and clamps saved collage/blur controls',()=>{expect(normalizeVisualizations({background:'collage',artBlur:100,collageSize:9,collageLayers:999,collageSeconds:-1,collageSensitivity:99})).toMatchObject({background:'collage',artBlur:80,collageSize:.6,collageLayers:160,collageSeconds:.2,collageSensitivity:3,collageTiming:'beat'});expect(normalizeVisualizations({artBlur:-1}).artBlur).toBe(0);expect(normalizeVisualizations({}).artBlur).toBe(40);});
