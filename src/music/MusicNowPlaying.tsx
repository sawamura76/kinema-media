import TokyoSkyline from './TokyoSkyline';
import Asteroids from './Asteroids';
import Memphis from './Memphis';
import {MEMPHIS_MODES,type MemphisMode} from './memphisScene';
import MissileDefense from './MissileDefense';
import {LINE_MODES,PIXEL_MODES} from './visualizationSettings';
import Headroom from './Headroom';
import ChristmasForest from './ChristmasForest';
import MatrixVisualizer from './MatrixVisualizer';
import {MATRIX_MODES,type MatrixMode} from './matrixScene';
import TwinkleLights from './TwinkleLights';
import TetrisWall from './TetrisWall';
import StickerCollage from './StickerCollage';
import type {CSSProperties} from 'react';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import FocusButton from '../ui/FocusButton';
import FocusGroup from '../ui/FocusGroup';
import { FocusScreen } from '../ui/focusEngine';
import { useLanding } from '../ui/focusStore';
import Cover from './Cover';
import Butterchurn from './Butterchurn';
import LivingPatterns from './LivingPatterns';
import Oscilloscope from './Oscilloscope';
import Spectrum from './Spectrum';
import VisualizerPanel from './VisualizerPanel';
import { returnFocusTo } from '../ui/focus';
import { presets } from './butterchurnPresets';
import { useArtistArt } from './artistArt';
import MusicQueuePanel from './MusicQueuePanel';
import {useMusicQueueOpen,closeMusicQueue} from './queuePanelState';
import MusicBar from './MusicBar';
import { BackgroundVideo } from './BackgroundVideo';
import { useCollectionBackground } from './useCollectionBackground';
import { useMusicLanguage } from './language';
import type { MusicPlayer } from './useMusicPlayer';
import { setVisualizationSettings, useVisualizationSettings } from './visualizationSettings';

// Restoring one stage must finish before a quickly reopened stage enters.
let fullscreenWork: Promise<void> = Promise.resolve();
function Landing() { useLanding('music-play'); return null; }

/** A full-window music stage with ambient and measured-audio artwork modes. */
export default function MusicNowPlaying({ player, onClose, onQueue, onAlbum, suspended = false }: { player: MusicPlayer; onClose: () => void; onQueue: () => void; onAlbum: () => void; suspended?: boolean }) {
  const { language, t } = useMusicLanguage();
  const settings = useVisualizationSettings();
  const background = settings.background;
  const queueOpen=useMusicQueueOpen();
  const [panel, setPanel] = useState(false);
  const closePanel = useCallback(() => { if (document.querySelector('.music-viz-panel')) returnFocusTo('music-visualizer'); setPanel(false); }, []);
  const [hidden, setHidden] = useState(document.hidden);
  const track = player.track;
  const previousSong=useRef(player.playbackId);
  const custom = useCollectionBackground(track?.id);
  const [failedVideo, setFailedVideo] = useState<string | null>(null);
  const videoError = failedVideo !== null && failedVideo === custom.media.video;
  const failVideo = useCallback(() => setFailedVideo(custom.media.video), [custom.media.video]);
  const artistBackground = settings.mediaSource === 'album' || custom.collection?.background_kind === 'album' ? false : settings.mediaSource === 'artist' ? true : settings.artistArt;
  const { art } = useArtistArt(artistBackground ? track?.album_artist || track?.artist || null : null);
  const gallery = useMemo(() => {
    if (custom.media.images.length) return custom.media.images;
    const downloaded = artistBackground ? [...(art?.gallery ?? []), art?.background, art?.thumb].filter((p): p is string => !!p) : [];
    return [...new Set(downloaded.length ? downloaded : track?.artwork ? [track.artwork] : [])];
  }, [artistBackground, art, track, custom.media.images]);
  const galleryKey = gallery.join('|');
  const [slide, setSlide] = useState({ key: '', index: 0 });
  const slideIndex = slide.key === galleryKey ? slide.index % Math.max(1, gallery.length) : 0;
  const [preset, setPreset] = useState(() => Math.max(0, presets.findIndex((p) => p.name === localStorage.getItem('kinema.music.preset'))));
  useEffect(() => { localStorage.setItem('kinema.music.preset', presets[preset].name); }, [preset]);
  const rotate = settings.rotate;
  const nextPreset = () => setPreset((index) => {
    for (let step = 1; step <= presets.length; step++) {
      const next = (index + step) % presets.length;
      if (settings.presetNames.includes(presets[next].name)) return next;
    }
    return index;
  });
  useEffect(() => {
    if (suspended || !settings.artRotate || hidden || !player.active || player.paused || !['plain', 'blurred', 'collage'].includes(background)) return;
    const timer = window.setInterval(() => {
      if (gallery.length > 1) setSlide((current) => ({ key: galleryKey, index: current.key === galleryKey ? (current.index + 1) % gallery.length : 1 }));
      if (settings.artModes.length > 1) setVisualizationSettings({ background: settings.artModes[(settings.artModes.indexOf(background) + 1) % settings.artModes.length] as 'plain' | 'blurred' | 'collage' });
    }, settings.slideshowSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [galleryKey, gallery.length, hidden, player.active, player.paused, background, settings.slideshowSeconds, settings.artRotate, settings.artModes, suspended]);
  useEffect(() => {
    if (suspended || !settings.spectrumRotate || hidden || !player.active || player.paused || !['radial', 'led', 'spectrum'].includes(background)) return;
    const timer = window.setInterval(() => setVisualizationSettings({ background: settings.spectrumModes[(settings.spectrumModes.indexOf(background) + 1) % settings.spectrumModes.length] as 'radial' }), settings.spectrumSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [background, settings.spectrumModes, settings.spectrumRotate, settings.spectrumSeconds, player.active, player.paused, hidden, suspended]);
  const [idle, setIdle] = useState(false);
  const controlsVisible = settings.controlsSeconds === 0 || !idle || !player.active || player.loading || !!player.error;
  useEffect(() => {
    let timer: number;
    let closing: number;
    const hide = () => {if(document.querySelector('.music-save-playlist'))return;setIdle(true);closing=window.setTimeout(()=>{closePanel();closeMusicQueue(false);},350);};
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      window.clearTimeout(closing);
      if (settings.controlsSeconds > 0) timer = window.setTimeout(hide, settings.controlsSeconds * 1000);
    };
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'kinema-gamepad-activity'];
    events.forEach((event) => window.addEventListener(event, wake, true));
    if (settings.controlsSeconds > 0) timer = window.setTimeout(hide, settings.controlsSeconds * 1000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(closing);
      events.forEach((event) => window.removeEventListener(event, wake, true));
    };
  }, [settings.controlsSeconds, closePanel]);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  useEffect(() => {
    const win = getCurrentWindow();
    let cancelled = false;
    let changed = false;
    fullscreenWork = fullscreenWork.then(async () => {
      if (cancelled) return;
      const alreadyFull = await win.isFullscreen();
      if (!alreadyFull && !cancelled) { await win.setFullscreen(true); changed = true; }
    }).catch((e) => console.warn('music: could not enter fullscreen', e));
    return () => { cancelled = true; fullscreenWork = fullscreenWork.then(async () => { if (changed) await win.setFullscreen(false); }).catch(console.warn); };
  }, []);
  useEffect(()=>{
    if(suspended||!settings.scopeRotate||hidden||!player.active||player.paused||!['xy','orbit','spiral','helix','rosette','torus','balls','waveform','cube','terrain','icosa'].includes(background))return;
    const timer=window.setInterval(()=>setVisualizationSettings({background:settings.scopeModes[(settings.scopeModes.indexOf(background)+1)%settings.scopeModes.length] as 'xy'}),settings.scopeSeconds*1000);return()=>window.clearInterval(timer);
  },[background,settings.scopeModes,settings.scopeRotate,settings.scopeSeconds,player.active,player.paused,hidden,suspended]);
  useEffect(()=>{if(suspended||!settings.patternRotate||hidden||!player.active||player.paused||!['life','circles','merge','fireworks','ripples','snow','rain','twinkle','forest'].includes(background))return;const timer=window.setInterval(()=>setVisualizationSettings({background:settings.patternModes[(settings.patternModes.indexOf(background)+1)%settings.patternModes.length] as 'life'}),settings.patternSeconds*1000);return()=>window.clearInterval(timer);},[background,settings.patternModes,settings.patternRotate,settings.patternSeconds,player.active,player.paused,hidden,suspended]);
  useEffect(()=>{if(suspended||!settings.pixelRotate||hidden||!player.active||player.paused||!PIXEL_MODES.some(v=>v===background))return;const timer=window.setInterval(()=>setVisualizationSettings({background:settings.pixelModes[(settings.pixelModes.indexOf(background)+1)%settings.pixelModes.length] as 'tetris'}),settings.pixelSeconds*1000);return()=>window.clearInterval(timer);},[background,settings.pixelModes,settings.pixelRotate,settings.pixelSeconds,player.active,player.paused,hidden,suspended]);
  useEffect(()=>{if(suspended||!settings.lineRotate||hidden||!player.active||player.paused||!LINE_MODES.some(v=>v===background))return;const timer=window.setInterval(()=>setVisualizationSettings({background:settings.lineModes[(settings.lineModes.indexOf(background)+1)%settings.lineModes.length] as 'headroomPyramid'}),settings.lineSeconds*1000);return()=>window.clearInterval(timer);},[background,settings.lineModes,settings.lineRotate,settings.lineSeconds,player.active,player.paused,hidden,suspended]);
  useEffect(()=>{if(suspended||!settings.matrixRotate||hidden||!player.active||player.paused||!MATRIX_MODES.some(v=>v===background))return;const timer=window.setInterval(()=>setVisualizationSettings({background:settings.matrixModes[(settings.matrixModes.indexOf(background)+1)%settings.matrixModes.length] as 'matrixRain'}),settings.matrixSeconds*1000);return()=>window.clearInterval(timer);},[background,settings.matrixModes,settings.matrixRotate,settings.matrixSeconds,player.active,player.paused,hidden,suspended]);
  useEffect(()=>{
    if(!player.active||player.loading||!track)return;
    if(previousSong.current===player.playbackId)return;
    let live=true;queueMicrotask(()=>{if(!live)return;previousSong.current=player.playbackId;
    const category=LINE_MODES.some(v=>v===background)?'lines':MATRIX_MODES.some(v=>v===background)?'matrix':PIXEL_MODES.some(v=>v===background)?'pixel':background==='butterchurn'?'butterchurn':['plain','blurred','collage'].includes(background)?'art':['life','circles','merge','fireworks','ripples','snow','rain','twinkle','forest'].includes(background)?'patterns':['xy','orbit','spiral','helix','rosette','torus','balls','waveform','cube','terrain','icosa'].includes(background)?'scope':'spectrum';
    if(!settings.songCycleCategories.includes(category))return;
    if(category==='butterchurn'){setPreset(index=>{for(let step=1;step<=presets.length;step++){const next=(index+step)%presets.length;if(settings.presetNames.includes(presets[next].name))return next;}return index;});return;}
    const modes=category==='lines'?settings.lineModes:category==='matrix'?settings.matrixModes:category==='pixel'?settings.pixelModes:category==='art'?settings.artModes:category==='patterns'?settings.patternModes:category==='scope'?settings.scopeModes:settings.spectrumModes;
    setVisualizationSettings({background:modes[(modes.indexOf(background)+1)%modes.length] as typeof background});
    if(category==='art'&&gallery.length>1)setSlide(current=>({key:galleryKey,index:current.key===galleryKey?(current.index+1)%gallery.length:1}));
    });return()=>{live=false;};
  },[player.playbackId,player.active,player.loading,track,background,settings,gallery.length,galleryKey]);
  return <FocusScreen keys={controlsVisible && !suspended}><Landing /><main className={`music-now-playing background-${background}${settings.imageFit === 'fit' ? ' music-art-fit' : ''}${controlsVisible ? '' : ' music-controls-hidden'}${settings.keepDetailsVisible?' music-details-always':''} details-size-${settings.detailsSize}`} lang={language} style={{'--art-blur':`${settings.artBlur}px`} as CSSProperties} data-paused={player.paused || !player.active || hidden || suspended ? 'true' : 'false'}>
    <div className="music-now-backdrop" aria-hidden="true">
      {gallery.map((path, index) => (
        index === slideIndex || index === (slideIndex + 1) % gallery.length || index === (slideIndex + gallery.length - 1) % gallery.length
      ) ? <img className={index === slideIndex ? 'music-slide current' : 'music-slide'} key={path} src={convertFileSrc(path)} style={{ transitionDuration: `${settings.imageFadeSeconds}s`, objectFit: settings.imageFit === 'fit' ? 'contain' : 'cover' }} alt="" /> : null)}
    </div>
    {MATRIX_MODES.some(v=>v===background)&&<MatrixVisualizer style={background as MatrixMode} running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {MEMPHIS_MODES.some(m=>m===background)&&<Memphis mode={background as MemphisMode} running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {background.startsWith('headroom')&&<Headroom running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {background==='forest'&&<ChristmasForest running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {background==='twinkle'&&<TwinkleLights running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} artwork={track?.artwork??null}/>}
    {background==='tokyo'&&<TokyoSkyline running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {background==='asteroids'&&<Asteroids running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} artwork={track?.artwork??null}/>}
    {background==='missileDefense'&&<MissileDefense running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} artwork={track?.artwork??null}/>}
    {background==='tetris'&&<TetrisWall running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} artwork={track?.artwork??null}/>}
    {background==='collage'&&<StickerCollage key={galleryKey} images={gallery} running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended}/>}
    {(background==='life'||background==='circles'||background==='merge'||background==='fireworks'||background==='ripples'||background==='snow'||background==='rain')&&<LivingPatterns running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} style={background} artwork={track?.artwork??null}/>}
    {(background==='xy'||background==='orbit'||background==='spiral'||background==='helix'||background==='rosette'||background==='torus'||background==='balls'||background==='waveform'||background==='cube'||background==='terrain'||background==='icosa')&&<Oscilloscope running={player.active&&!player.paused&&!player.loading&&!hidden&&!suspended} style={background}/>}
    {background === 'butterchurn' && <Butterchurn running={player.active && !player.paused && !player.loading && !hidden && !suspended} preset={preset} rotate={rotate} onNext={nextPreset} />}
    {(background === 'radial' || background === 'led' || background === 'spectrum') && <Spectrum running={player.active && !player.paused && !player.loading && !hidden && !suspended} style={background} />}
    {!videoError && custom.media.video && ['plain', 'blurred'].includes(background) && <BackgroundVideo
      src={convertFileSrc(custom.media.video)}
      paused={!player.active || player.paused || hidden || suspended} onError={failVideo} />}
    {(custom.error || videoError) && <p className="music-viz-status" role="status">
      {custom.error || 'The background video could not play. Try an H.264 MP4 or WebM file.'}
    </p>}
    <div className="music-now-shade" aria-hidden="true" />
    <div inert={!controlsVisible} aria-hidden={!controlsVisible}><FocusGroup kind="row" className="music-now-toolbar">
      <div className="music-now-left-tools"><FocusButton focusKey="music-now-back" onSelect={onClose}>← {t('exitNowPlaying')}</FocusButton>
      <FocusButton focusKey="music-visualizer" expanded={panel} controls="music-visualizer-panel" onSelect={() => {closeMusicQueue(false);setPanel(!panel);}}>{language === 'ja' ? 'ビジュアライザー' : 'Visualizer'}</FocusButton></div><FocusButton focusKey="music-queue-toggle" className="music-queue-trigger" expanded={queueOpen} controls="music-queue-panel" onSelect={()=>{setPanel(false);onQueue();}}>{t('Queue')} ({player.queue.length}) ☰</FocusButton>
    </FocusGroup></div>
    {panel && !suspended && <div id="music-visualizer-panel" inert={!controlsVisible} aria-hidden={!controlsVisible}><VisualizerPanel preset={preset} onPreset={setPreset} onNext={nextPreset} onClose={closePanel} /></div>}
    {queueOpen&&!suspended&&<MusicQueuePanel player={player} fullscreen/>}
    {settings.showDetails && (track ? <section className="music-now-content" aria-label={t('nowPlaying')}>
      <div className="music-now-cover"><Cover key={track.artwork} path={track.artwork} label={track.album} /></div>
      <div className="music-now-details">
        <p className="music-now-artist">{track.artist}</p>
        <p className="music-now-album">{track.album}</p>
        <h1 className="music-now-track">{track.title}</h1>
      </div>
    </section> : <section className="music-now-content"><h1>{t('music')}</h1><p>{t('noSongs')}</p></section>)}
    <div inert={!controlsVisible} aria-hidden={!controlsVisible}><MusicBar player={player} onAlbum={onAlbum} onFullscreen={onClose} fullscreen /></div>
  </main></FocusScreen>;
}
