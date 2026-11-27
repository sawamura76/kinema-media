import {useCallback,useEffect,useState} from 'react';
import FocusButton from '../ui/FocusButton';
import FocusGroup from '../ui/FocusGroup';
import {focusTo} from '../ui/focus';
import {useOutsideDismiss} from '../ui/useOutsideDismiss';
import SavePlaylistButton from './SavePlaylistButton';
import Cover from './Cover';
import {clock} from './model';
import {useMusicLanguage} from './language';
import {closeMusicQueue} from './queuePanelState';
import type {MusicPlayer} from './useMusicPlayer';
export default function MusicQueuePanel({player,fullscreen=false}:{player:MusicPlayer;fullscreen?:boolean}){
 const {language,t}=useMusicLanguage(),ja=language==='ja';const close=useCallback(()=>closeMusicQueue(),[]);
 const [page,setPage]=useState(()=>Math.floor(player.index/100));
 const currentPage=Math.min(page,Math.max(0,Math.ceil(player.queue.length/100)-1)),start=currentPage*100;
 const songs=player.queue.slice(start,start+100);
 useEffect(()=>{const frame=requestAnimationFrame(()=>focusTo('music-queue-close'));return()=>cancelAnimationFrame(frame);},[]);
 useEffect(()=>{const back=(event:KeyboardEvent)=>{if(!['Escape','Backspace','BrowserBack'].includes(event.key)||document.querySelector('.music-save-playlist'))return;event.preventDefault();event.stopImmediatePropagation();close();};window.addEventListener('keydown',back,true);return()=>window.removeEventListener('keydown',back,true);},[close]);
 useOutsideDismiss(fullscreen||matchMedia('(max-width:1000px)').matches,'.music-queue-panel,.music-queue-trigger,.music-save-playlist',close);
 return <aside id="music-queue-panel" className={'music-queue-panel'+(fullscreen?' fullscreen-queue':'')} role="region" aria-label={ja?'再生キュー':'Music queue'}>
 <FocusGroup kind="row" className="music-queue-heading"><h2>{t('Queue')} <small>({player.queue.length})</small></h2><FocusButton focusKey="music-queue-close" label={ja?'キューを閉じる':'Close queue'} onSelect={close}>→</FocusButton></FocusGroup>
 <FocusGroup kind="row" className="music-actions music-queue-actions"><FocusButton focusKey="music-queue-play" className="music-queue-play" label={player.active&&!player.paused&&!player.error?(ja?'キューを一時停止':'Pause queue'):(ja?'キューを再生':'Play queue')} disabled={!player.queue.length||player.loading} onSelect={()=>{if(player.active&&!player.error)player.pause();else player.jump(0);}}>{player.active&&!player.paused&&!player.error?'Ⅱ '+(ja?'一時停止':'Pause'):'▶ '+(ja?'再生':'Play')}</FocusButton><SavePlaylistButton player={player}/><FocusButton disabled={!player.queue.length} onSelect={player.shuffleQueue}>{t('shuffleQueue')}</FocusButton><FocusButton onSelect={player.cycleRepeat}>{t('repeat')}: {t(player.repeat)}</FocusButton><FocusButton disabled={!player.queue.length} onSelect={player.clearQueue}>{ja?'キューをクリア':'Clear queue'}</FocusButton></FocusGroup>
 {!player.queue.length&&<p>{t('emptyQueue')}</p>}
 <FocusGroup kind="list" className="music-queue-tracks">{songs.map((track,i)=>{const index=start+i;return <FocusGroup key={`${index}:${track.id}`} kind="row" className={'music-song'+(player.active&&index===player.index?' playing':'')}><FocusButton focusKey={`music:queue:${track.id}:${index}`} className="music-song-main" pressed={player.active&&index===player.index} onSelect={()=>player.jump(index)}><span className="queue-track-cover"><Cover path={track.artwork} label={track.album}/></span><span className="music-song-label"><strong>{index+1}. {track.title}</strong><small>{track.artist} · {track.album}</small></span><span className="music-time">{clock(track.duration)}</span></FocusButton><FocusButton label={t('removeSong',{title:track.title})} onSelect={()=>player.remove(index)}>{t('remove')}</FocusButton></FocusGroup>;})}</FocusGroup>
 {player.queue.length>100&&<FocusGroup kind="row" className="music-actions music-queue-pages"><FocusButton disabled={currentPage===0} onSelect={()=>setPage(currentPage-1)}>{ja?'前の100曲':'Previous 100'}</FocusButton><span>{start+1}–{Math.min(start+100,player.queue.length)} / {player.queue.length}</span><FocusButton disabled={start+100>=player.queue.length} onSelect={()=>setPage(currentPage+1)}>{ja?'次の100曲':'Next 100'}</FocusButton><FocusButton onSelect={()=>setPage(Math.floor(player.index/100))}>{ja?'再生中へ':'Jump to playing'}</FocusButton></FocusGroup>}
 </aside>;
}
