import {afterEach,beforeEach,expect,it,vi} from 'vitest';
vi.mock('@tauri-apps/api/event',()=>({emit:vi.fn().mockResolvedValue(undefined)}));
import {command,destroy,getProperty} from './fakeMpv';
beforeEach(()=>{vi.useFakeTimers();vi.stubGlobal('window',globalThis);command('stop',[]);});
afterEach(()=>{command('stop',[]);vi.clearAllTimers();vi.useRealTimers();vi.unstubAllGlobals();});
it('Stop cancels an accepted file that has not finished opening',()=>{command('loadfile',['first.flac','replace','-1','']);command('stop',[]);vi.advanceTimersByTime(1000);expect(getProperty('path')).toBeNull();expect(getProperty('idle-active')).toBe(true);});
it('a superseded pending load cannot overwrite the newest file',()=>{command('loadfile',['old.flac','replace','-1','']);vi.advanceTimersByTime(100);command('loadfile',['new.flac','replace','-1','']);vi.advanceTimersByTime(250);expect(getProperty('path')).toBeNull();vi.advanceTimersByTime(100);expect(getProperty('path')).toBe('new.flac');});
it('destroy cancels pending opening callbacks',()=>{command('loadfile',['first.flac','replace','-1','']);destroy();vi.advanceTimersByTime(1000);expect(getProperty('path')).toBeNull();});
