import {it,expect} from 'vitest';
import {normalizeVisualizations,PATTERN_MODES} from './visualizationSettings';
it('saves independent Headroom zoom and clamps malformed settings',()=>{const s=normalizeVisualizations({background:'headroomHex',headroomZoom:{pyramid:.7,hex:2,lines:99},headroomExtrusion:99,headroomSpeed:NaN});expect(s.headroomZoom).toEqual({pyramid:.7,hex:2,lines:2.5});expect(s.headroomExtrusion).toBe(6);expect(s.headroomSpeed).toBe(.5);expect(normalizeVisualizations(JSON.parse(JSON.stringify(s)))).toEqual(s);expect(PATTERN_MODES).toContain('headroomHex');});
