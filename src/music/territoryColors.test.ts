import {expect,it} from 'vitest';
import {createTerritory} from './territory';
import {territoryColors} from './territoryColors';
it('paints all three joined cells and both pills identically despite different underlying colors and audio levels',()=>{const s=createTerritory(3,1,()=>.1);s.cells=[{color:0,from:5,fade:.2},{color:3,from:1,fade:.5},{color:4,from:2,fade:1}];s.edges=[{from:0,to:1,color:0,age:2,extend:1,hold:4,finish:1,pass:true},{from:1,to:2,color:4,age:.5,extend:1,hold:4,finish:1,pass:true}];const paint=territoryColors(s,[0,.5,1],'analogous');expect(new Set([...paint.cells,...paint.edges]).size).toBe(1);});
it('releases an independent circle to its own fading color after the join retracts',()=>{const s=createTerritory(3,1,()=>.1);s.cells[1]={color:4,from:2,fade:.5};s.edges=[{from:0,to:1,color:0,age:3,extend:1,hold:1,finish:1,pass:false}];const paint=territoryColors(s,[0,0,0],'analogous');expect(paint.cells[0]).not.toBe(paint.cells[1]);});
