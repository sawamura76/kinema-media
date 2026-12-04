import {describe,it,expect} from 'vitest';
import {TREE_LAYERS} from './christmasForestRenderer';
import {normalizeVisualizations} from './visualizationSettings';
describe('Christmas Forest',()=>{
 it('keeps the approved five-tier proportions with overlapping cones and increasing width',()=>{expect(TREE_LAYERS).toHaveLength(5);expect(TREE_LAYERS.map(l=>l.r)).toEqual([.28,.43,.62,.78,.91]);for(let i=0;i<TREE_LAYERS.length;i++){const l=TREE_LAYERS[i];expect(l.base).toBeGreaterThan(l.tip);if(i){expect(l.tip).toBeLessThan(TREE_LAYERS[i-1].base);expect(l.r).toBeGreaterThan(TREE_LAYERS[i-1].r);}}});
 it('normalizes and independently saves forest controls without altering the separate rain/snow effects',()=>{const s=normalizeVisualizations({background:'forest',forestFly:false,forestRows:100,forestSpeed:NaN,forestSnowAmount:999,forestHillHeight:-1,forestGroundBrightness:99,forestSky:false,forestDotSize:0});expect(s).toMatchObject({background:'forest',forestRows:24,forestSpeed:.6,forestSnowAmount:600,forestHillHeight:0,forestGroundBrightness:5,forestSky:false,forestDotSize:1});expect(s.snowAmount).toBe(1);expect(normalizeVisualizations(JSON.parse(JSON.stringify(s)))).toEqual(s);expect(normalizeVisualizations({}).forestFly).toBe(true);});
});
