import {beforeEach,expect,it,vi} from 'vitest';
import type {MusicTrack} from './api';
const state=vi.hoisted(()=>({raw:null as string|null,fail:false}));
vi.mock('../metadata/api',()=>({getSetting:vi.fn(async()=>state.raw),setSetting:vi.fn(async(_key:string,value:string)=>{if(state.fail)throw new Error('disk full');state.raw=value;})}));
const track=(id:number,artist='Artist',art:string|null=null):MusicTrack=>({id,path:`C:/Music/${id}.mp3`,title:`Song ${id}`,artist,album_artist:artist,album:'Album',track:id,disc:1,duration:60,genre:'',year:null,artwork:art,missing:false});
beforeEach(()=>{vi.resetModules();state.raw=null;state.fail=false;});
it('persists queue order and repeated tracks, and keeps both concurrent saves',async()=>{
 const {saveMusicPlaylist,parseMusicPlaylists}=await import('./playlists');
 await Promise.all([saveMusicPlaylist(' Mix ',[track(2),track(1),track(2)]),saveMusicPlaylist('Other',[track(3)])]);
 const lists=parseMusicPlaylists(state.raw);expect(lists.map((item)=>item.name)).toEqual(['Mix','Other']);expect(lists[0].paths).toEqual(['C:/Music/2.mp3','C:/Music/1.mp3','C:/Music/2.mp3']);
 vi.resetModules();const reloaded=await import('./playlists');await reloaded.loadMusicPlaylists();await reloaded.saveMusicPlaylist('Third',[track(4)]);expect(reloaded.parseMusicPlaylists(state.raw)).toHaveLength(3);
});
it('failed saves do not overwrite existing playlists and can be retried',async()=>{
 const p=await import('./playlists');await p.saveMusicPlaylist('Keep',[track(1)]);const original=state.raw;state.fail=true;await expect(p.saveMusicPlaylist('Fail',[track(2)])).rejects.toThrow('disk full');expect(state.raw).toBe(original);state.fail=false;await p.saveMusicPlaylist('Retry',[track(3)]);expect(p.parseMusicPlaylists(state.raw).map((item)=>item.name)).toEqual(['Keep','Retry']);
});
it('resolves canonical paths and keeps duplicate queue entries while skipping unavailable files',async()=>{
 const {playlistTracks}=await import('./playlists');const list={id:'one',name:'One',createdAt:1,paths:['c:/music/2.mp3','C:/Music/1.mp3','c:/music/2.mp3','missing.mp3']};const songs=[track(1),track(2)];songs[1].path='\\\\?\\C:\\Music\\2.mp3';expect(playlistTracks(list,songs).map((item)=>item.id)).toEqual([2,1,2]);
});
it('builds four cover cells from different artists, repeating available art for short playlists',async()=>{
 const {playlistArt}=await import('./playlists');expect(playlistArt([track(1,'A','a.jpg'),track(2,'A','a2.jpg'),track(3,'B','b.jpg'),track(4,'C','c.jpg'),track(5,'D','d.jpg')])).toEqual(['a.jpg','b.jpg','c.jpg','d.jpg']);expect(playlistArt([track(1,'A','a.jpg')])).toEqual(['a.jpg','a.jpg','a.jpg','a.jpg']);expect(playlistArt([])).toEqual([null,null,null,null]);
});
it('rejects empty names and empty queues without writing',async()=>{const p=await import('./playlists');await expect(p.saveMusicPlaylist(' ',[track(1)])).rejects.toThrow();await expect(p.saveMusicPlaylist('Empty',[])).rejects.toThrow();expect(state.raw).toBeNull();});

it('updates and renames in place while retaining identity and creation date',async()=>{
 const p=await import('./playlists');const original=await p.saveMusicPlaylist('Original',[track(1)]);const copy=await p.saveMusicPlaylist('Copy',[track(2)]);await p.updateMusicPlaylist(original.id,[track(2),track(1),track(2)]);await p.renameMusicPlaylist(original.id,'Renamed');const lists=p.parseMusicPlaylists(state.raw);expect(lists).toHaveLength(2);expect(lists[0]).toEqual({...original,name:'Renamed',paths:['C:/Music/2.mp3','C:/Music/1.mp3','C:/Music/2.mp3']});expect(lists[1]).toEqual(copy);await p.deleteMusicPlaylist(original.id);await expect(p.updateMusicPlaylist(original.id,[track(1)])).rejects.toThrow('no longer exists');expect(p.parseMusicPlaylists(state.raw)).toEqual([copy]);
});
