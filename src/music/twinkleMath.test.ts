import {describe,it,expect} from 'vitest';
import {createLights,lightPower} from './twinkleMath';
import {normalizeVisualizations} from './visualizationSettings';
describe('Twinkle Lights',()=>{
 it('scatters stable lights with bounded depth, speed and palette indices',()=>{const lights=createLights(240);expect(lights).toHaveLength(240);for(const l of lights){expect(l.x).toBeGreaterThanOrEqual(0);expect(l.x).toBeLessThan(1);expect(l.y).toBeLessThan(1);expect(l.depth).toBeGreaterThanOrEqual(.2);expect(l.depth).toBeLessThanOrEqual(1);expect(l.color).toBeLessThan(7);}expect(new Set(lights.map(l=>l.phase)).size).toBeGreaterThan(200);expect(createLights(1)).toHaveLength(24);expect(createLights(999)).toHaveLength(240);});
 it('breathes smoothly without extinguishing the scene and adds bounded beat light',()=>{const lights=createLights(96);for(const l of lights){for(const time of [0,1,100,999]){const base=lightPower(l,time,0),beat=lightPower(l,time,1);expect(base).toBeGreaterThanOrEqual(.12);expect(beat).toBeGreaterThanOrEqual(base);expect(beat).toBeLessThanOrEqual(1);expect(Math.abs(lightPower(l,time+.01,0)-base)).toBeLessThan(.01);}}});
 it('saves neutral palette-independent light controls and clamps malformed values',()=>{const s=normalizeVisualizations({background:'twinkle',twinkleAmount:999,twinkleBlur:-1,dotPalette:'winter'});expect(s.background).toBe('twinkle');expect(s.twinkleAmount).toBe(240);expect(s.twinkleBlur).toBe(0);expect(s.dotPalette).toBe('winter');expect(normalizeVisualizations(JSON.parse(JSON.stringify(s)))).toEqual(s);});
});
