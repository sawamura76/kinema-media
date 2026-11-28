import { expect, it } from 'vitest';
import { gamepadKeys,controllerKeys } from './gamepad';
it('maps Ally/Xbox controls and ignores stick drift', () => {
  expect(gamepadKeys([], [0.2, -0.3])).toEqual([]);
  const buttons: boolean[] = []; buttons[0] = true; buttons[15] = true;
  expect(gamepadKeys(buttons, [0, 0])).toEqual(['ArrowRight', 'Enter']);
  expect(gamepadKeys([], [0, -0.8])).toEqual(['ArrowUp']);
});

it('maps bumpers to top navigation rather than page scrolling',()=>{
 const buttons:boolean[]=[];buttons[4]=true;expect(gamepadKeys(buttons,[])).toEqual(['KinemaPreviousTab']);
 buttons[4]=false;buttons[5]=true;expect(gamepadKeys(buttons,[])).toEqual(['KinemaNextTab']);
});

it('maps triggers and face buttons to media controls',()=>{
 for(const [index,key] of [[2,'AudioVolumeMute'],[3,'MediaPlayPause'],[6,'MediaTrackPrevious'],[7,'MediaTrackNext']] as const){
 const buttons:boolean[]=[];buttons[index]=true;expect(gamepadKeys(buttons,[])).toEqual([key]);
 }
});

it('reads a second standard controller even when the first is idle and deduplicates shared inputs',()=>{const pad=(on:boolean)=>({connected:true,mapping:'standard',axes:[0,0],buttons:[{pressed:on}]});expect(controllerKeys([null,pad(false),pad(true)])).toEqual(['Enter']);expect(controllerKeys([pad(true),pad(true)])).toEqual(['Enter']);expect(controllerKeys([{...pad(true),connected:false},{...pad(true),mapping:''}])).toEqual([]);});
it('recognizes analog triggers whose pressed flag is not provided by the driver',()=>{const buttons=Array.from({length:16},()=>({pressed:false,value:0}));buttons[7].value=.8;expect(controllerKeys([{connected:true,mapping:'standard',axes:[],buttons}])).toEqual(['MediaTrackNext']);});
