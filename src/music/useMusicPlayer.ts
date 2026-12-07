import { useCallback, useEffect, useRef, useState } from 'react';
import { isPaused, mpvCommand, onPlaybackEvent, openPath, readProperty, setPaused, setMuted, startEngine, stopPlayback } from '../player/engine';
import type { MusicTrack } from './api';
import { getMusicLibrary, MUSIC_LIBRARY_CHANGED } from './api';
import { nextIndex, shuffled, type Repeat } from './model';
import {MUSIC_SESSION_KEY,readMusicSession,restoreMusicSession,saveMusicSession} from './musicSession';
import { sameMusicPath } from './path';

interface State { playbackId:number; playlistId: string | null; queue: MusicTrack[]; index: number; active: boolean; paused: boolean; muted: boolean; loading: boolean; position: number; duration: number; repeat: Repeat; error: string | null }
const EMPTY: State = { playbackId:0, playlistId: null, queue: [], index: 0, active: false, paused: false, muted: false, loading: false, position: 0, duration: 0, repeat: 'off', error: null };

/** Lives in Browse, above its route pages, so changing pages never unmounts audio. */
export function useMusicPlayer(videoActive: boolean) {
  const [state, setState] = useState<State>(EMPTY);
  const current = useRef(state);
  const generation = useRef(0);
  const hydrated=useRef(false),pendingResume=useRef(false),sessionChanged=useRef(false),videoOwner=useRef(videoActive);
  const commands = useRef(Promise.resolve());
  const advance = useRef<(ended?: boolean) => void>(() => {});
  const patch = useCallback((change: Partial<State>) => {
    current.current = { ...current.current, ...change };
    setState(current.current);
  }, []);
  useEffect(()=>{
    let alive=true;
    let saved=null;try{saved=readMusicSession(localStorage.getItem(MUSIC_SESSION_KEY));}catch{/* Storage can be unavailable. */}
    if(!saved){hydrated.current=true;return;}
    void getMusicLibrary().then(library=>{
      if(!alive)return;
      if(!current.current.queue.length&&!sessionChanged.current){const restored=restoreMusicSession(saved!,library.tracks);if(restored){restored.active=restored.active&&!videoOwner.current;pendingResume.current=restored.active;patch(restored);}}
      hydrated.current=true;
    }).catch(e=>{console.warn('music: could not restore the current queue',e);});
    return()=>{alive=false;};
  },[patch]);
  useEffect(()=>{if(hydrated.current)saveMusicSession(current.current);},[state.queue,state.index,state.playlistId,state.repeat,state.active,state.paused]);
  useEffect(()=>{const save=()=>{if(hydrated.current)saveMusicSession(current.current);};const timer=window.setInterval(save,1000);window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);return()=>{window.clearInterval(timer);window.removeEventListener('pagehide',save);window.removeEventListener('beforeunload',save);save();};},[]);
  useEffect(() => {
    let alive = true;
    const refresh = () => { void getMusicLibrary().then((library) => {
      if (!alive) return;
      const art = new Map(library.tracks.map((track) => [track.id, track]));
      patch({ queue: current.current.queue.map((track) => {
        const updated = art.get(track.id);
        return updated && sameMusicPath(updated.path,track.path) ? { ...track, artwork: updated.artwork } : track;
      }) });
    }).catch(console.warn); };
    window.addEventListener(MUSIC_LIBRARY_CHANGED,refresh); return () => { alive=false; window.removeEventListener(MUSIC_LIBRARY_CHANGED,refresh); };
  }, [patch]);
  const enqueue = useCallback((action: () => Promise<void>) => {
    const next = commands.current.then(action);
    commands.current = next.catch(() => {});
    return next;
  }, []);
  const load = useCallback((queue: MusicTrack[], index: number, resumeAt=0) => {
    sessionChanged.current=true;hydrated.current=true;pendingResume.current=false;
    const token = ++generation.current;
    const track = queue[index];
    if (!track) return;
    const start=Number.isFinite(resumeAt)?Math.max(0,resumeAt):0;
    patch({ playbackId:token, queue, index, active: true, paused: false, loading: true, position: start, duration: track.duration, error: null });
    void enqueue(async () => {
      await startEngine();
      if (token !== generation.current) return;
      // Per-file options: do not disable video globally for the next movie.
      await mpvCommand('loadfile', [track.path, 'replace', '-1', `vid=no,sid=no,aid=auto,start=${start}`]);
      await setPaused(false);
    }).catch((e) => { if (token === generation.current) patch({ loading: false, error: String(e) }); });
  }, [enqueue, patch]);
  useEffect(() => {
    if (!state.active) return;
    let live = true;
    void readProperty<boolean>('mute', 'flag').then((muted) => { if (live && muted !== null) patch({ muted }); }).catch(console.warn);
    return () => { live = false; };
  }, [state.active, patch]);
  const stop = useCallback(() => {
    sessionChanged.current=true;hydrated.current=true;pendingResume.current=false;
    ++generation.current;
    const wasActive = current.current.active;
    patch({ active: false, loading: false, error: null });
    return wasActive ? enqueue(stopPlayback) : Promise.resolve();
  }, [enqueue, patch]);
  const step = useCallback((direction: number, ended = false) => {
    const s = current.current;
    const next = nextIndex(s.queue.length, s.index, direction, s.repeat, ended);
    if (next === null) { void stop(); return; }
    load(s.queue, next);
  }, [load, stop]);
  const togglePause = useCallback(() => {
    if(pendingResume.current){load(current.current.queue,current.current.index,current.current.position);return;}
    if (!current.current.active) { load(current.current.queue, current.current.index); return; }
    const token = generation.current;
    void enqueue(async () => {
      if (!current.current.active || token !== generation.current) return;
      const paused = await isPaused();
      if (token !== generation.current) return;
      await setPaused(!paused);
      if (token === generation.current) patch({ paused: !paused });
    }).catch((e) => { if (token === generation.current) patch({ error: String(e) }); });
  }, [enqueue, patch, load]);
  const toggleMute = useCallback(() => {
    const token=generation.current;
    void enqueue(async()=>{if(!current.current.active||token!==generation.current)return;const muted=!(await readProperty<boolean>('mute','flag')??current.current.muted);if(token!==generation.current)return;await setMuted(muted);if(token===generation.current)patch({muted});}).catch(error=>{if(token===generation.current)patch({error:String(error)});});
  },[enqueue,patch]);
  useEffect(() => { advance.current = (ended = false) => step(1, ended); }, [step]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!current.current.active || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'AudioVolumeMute') {
        e.preventDefault(); e.stopPropagation();
        toggleMute();
        return;
      }
      const target = e.target;
      if (!e.key.startsWith('Media') && target instanceof HTMLElement && (target.matches('input,textarea,select') || target.isContentEditable)) return;
      if (e.key === ' ' || e.key === 'MediaPlayPause') { e.preventDefault(); e.stopPropagation(); togglePause(); }
      if (e.key === 'PageDown' || e.key === 'MediaTrackNext') { e.preventDefault(); e.stopPropagation(); step(1); }
      if (e.key === 'PageUp' || e.key === 'MediaTrackPrevious') { e.preventDefault(); e.stopPropagation(); step(-1); }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [togglePause, step, toggleMute]);
  useEffect(() => {
    // All video routes replace the shared engine themselves. Retire the audio
    // owner without issuing a delayed stop which could stop the new movie.
    videoOwner.current=videoActive;
    if (videoActive) { pendingResume.current=false; ++generation.current; patch({ active: false, loading: false }); }
  }, [videoActive, patch]);
  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    let openToken = -1;
    void startEngine().then(() => onPlaybackEvent((event) => {
      const s = current.current;
      if (!alive || !s.active) return;
      if (event.type === 'loaded') {
        const token = generation.current;
        void Promise.all([openPath(), readProperty<number>('duration', 'double'), readProperty<boolean>('pause', 'flag')]).then(([path, duration, paused]) => {
          if (!alive || token !== generation.current || !path || !sameMusicPath(path, current.current.queue[current.current.index]?.path ?? '')) return;
          openToken = token;
          patch({ loading: false, duration: duration ?? current.current.duration, paused: paused ?? false });
        }).catch((e) => patch({ error: String(e), loading: false }));
      } else if (openToken === generation.current) {
        if (event.type === 'position' && event.value !== null) patch({ position: event.value });
        if (event.type === 'paused') patch({ paused: event.value });
        if (event.type === 'reached-end' || (event.type === 'ended' && event.reason === 'eof')) { openToken = -1; advance.current(true); }
        if (event.type === 'ended' && event.reason === 'error') patch({ error: event.detail ?? 'This song could not be played.', loading: false });
      } else if (event.type === 'ended' && event.reason === 'error') {
        patch({ error: event.detail ?? 'This song could not be opened.', loading: false });
      }
    })).then((unlisten) => { if (alive) off = unlisten; else unlisten(); }).catch((e) => patch({ error: String(e) }));
    return () => { alive = false; off?.(); };
  }, [patch]);
  return {
    ...state, track: state.queue[state.index] ?? null,
    play: (tracks: MusicTrack[], index = 0, shuffle = false, playlistId: string | null = null) => {
      const playable = tracks.filter((t) => !t.missing);
      const target = tracks[index];
      const queue = shuffle ? shuffled(playable) : playable;
      if (queue.length) { patch({ playlistId }); load(queue, shuffle ? 0 : Math.max(0, queue.findIndex((t) => t.id === target?.id))); }
    },
    add: (tracks: MusicTrack[]) => {sessionChanged.current=true;hydrated.current=true;patch({ queue: [...current.current.queue, ...tracks.filter((t) => !t.missing)] });},
    remove: (index: number) => {
      const s = current.current;
      const queue = s.queue.filter((_, i) => i !== index);
      if (!queue.length) { void stop(); patch({ queue: [], index: 0 }); }
      else if (index === s.index && s.active) load(queue, Math.min(index, queue.length - 1));
      else patch({ queue, index: index < s.index ? s.index - 1 : Math.min(s.index, queue.length - 1) });
    },
    clearQueue:()=>{const stopped=stop();patch({queue:[],index:0,playlistId:null,position:0,duration:0});void stopped.catch(error=>patch({error:String(error)}));},
    setQueuePlaylist: (playlistId: string | null) => patch({ playlistId }),
    jump: (index: number) => load(current.current.queue, index),
    next: () => step(1), previous: () => step(-1), stop,
    pause: togglePause, toggleMute,
    unmute: () => { void enqueue(async () => { await setMuted(false); patch({ muted: false }); }).catch((error) => patch({ error: String(error) })); },
    seek: (seconds: number) => { if(pendingResume.current){patch({position:Math.max(0,Math.min(current.current.duration,seconds))});return;} void mpvCommand('seek', [String(seconds), 'absolute']).catch((e) => patch({ error: String(e) })); },
    cycleRepeat: () => patch({ repeat: current.current.repeat === 'off' ? 'all' : current.current.repeat === 'all' ? 'one' : 'off' }),
    shuffleQueue: () => {
      const s = current.current;
      if (s.active) patch({ queue: [...s.queue.slice(0, s.index + 1), ...shuffled(s.queue.slice(s.index + 1))] });
      else patch({ queue: shuffled(s.queue) });
    },
  };
}
export type MusicPlayer = ReturnType<typeof useMusicPlayer>;
