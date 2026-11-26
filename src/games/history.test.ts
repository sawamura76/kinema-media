import {beforeEach,expect,it,vi} from 'vitest';
const state=vi.hoisted(()=>({raw:null as string|null,fail:false}));
vi.mock('../metadata/api',()=>({getSetting:vi.fn(async()=>state.raw),setSetting:vi.fn(async(_key:string,value:string)=>{state.raw=value;})}));
vi.mock('@tauri-apps/api/core',()=>({invoke:vi.fn(async()=>{if(state.fail)throw new Error('Cannot launch');})}));
beforeEach(()=>{vi.resetModules();state.raw=null;state.fail=false;});
it('counts successful launches and restores the counts after restart',async()=>{const {launchGame}=await import('./history');await launchGame(1,'one.exe');await launchGame(2,'two.exe');await launchGame(1,'one.exe');expect(JSON.parse(state.raw!).find((item:{id:number})=>item.id===1).count).toBe(2);vi.resetModules();await (await import('./history')).launchGame(1,'one.exe');expect(JSON.parse(state.raw!).find((item:{id:number})=>item.id===1).count).toBe(3);});
it('does not count a failed launch',async()=>{state.fail=true;await expect((await import('./history')).launchGame(1,'one.exe')).rejects.toThrow('Cannot launch');expect(state.raw).toBeNull();});
