import TokyoSettings from '../music/TokyoSettings';
import AsteroidSettings from '../music/AsteroidSettings';
import MemphisSettings from '../music/MemphisSettings';
import MissileSettings from '../music/MissileSettings';
import HeadroomSettings from '../music/HeadroomSettings';
import ForestSettings from '../music/ForestSettings';
import MatrixSettings from '../music/MatrixSettings';
import PixelSettings from '../music/PixelSettings';
import {ArtBlurSettings} from '../music/ArtEffectsSettings';
import WeatherAmountSettings from '../music/WeatherAmountSettings';
import DotGridSettings from '../music/DotGridSettings';
import {useState} from 'react';
import DotPaletteSettings from '../music/DotPaletteSettings';
import VisualizerDetailSettings from '../music/VisualizerDetailSettings';
import VisualizerPlaybackSettings from '../music/VisualizerPlaybackSettings';
import FocusSelect from './FocusSelect';
import BackgroundSources from '../music/BackgroundSources';
import ChoiceRow from './ChoiceRow';
import { DEFAULT_VISUALIZATIONS, setVisualizationSettings, useVisualizationSettings, type VisualizationSettings as Preferences } from '../music/visualizationSettings';
import FocusButton from './FocusButton';

export default function VisualizationSettings() {
  const value = useVisualizationSettings();
  const [rotationCategory,setRotationCategory]=useState('butterchurn');
  const seconds = (label: string, key: 'slideshowSeconds' | 'presetSeconds' | 'imageFadeSeconds' | 'presetBlendSeconds' | 'controlsSeconds', choices: number[], note?: string) => <ChoiceRow label={label} value={String(value[key])} onChange={(n) => setVisualizationSettings({ [key]: Number(n) })} choices={choices.map((n) => ({ value: String(n), label: key === 'controlsSeconds' && n === 0 ? 'Always visible' : `${n} seconds` }))} note={note} />;
  return <section className="settings-section">
    <h2>Visualizations</h2>
    <p className="settings-intro">Music backgrounds, Butterchurn, spectrum analyzers and oscilloscopes. Changes save automatically. Pausing music or hiding the window pauses the slideshow and rendering; reduced motion remains respected.</p>
    <ChoiceRow label="Default music background" value={value.background} onChange={(background) => setVisualizationSettings({ background })} choices={[{value:'tokyo',label:'Tokyo Night'},{value:'asteroids',label:'Asteroids'},{value:'memphisPink',label:'Memphis Pink'},{value:'memphisLemon',label:'Memphis Lemon'},{value:'memphisTeal',label:'Memphis Teal'},{value:'memphisBlue',label:'Memphis Blue'},{value:'memphisNeon',label:'Memphis Neon'},{value:'memphisGrid',label:'Memphis Graph Paper'},{value:'missileDefense',label:'Missile Defense'},{value:'headroomPyramid',label:'Headroom Pyramids'},{value:'headroomHex',label:'Headroom Hex'},{value:'headroomLines',label:'Headroom Walls'},{value:'matrixRain',label:'Code Rain'},{value:'matrixRoom',label:'Code Room'},{value:'matrixHallway',label:'Endless Hallway'},{value:'matrixCity',label:'Code City'},{value:'forest',label:'Christmas Forest'},{value:'twinkle',label:'Twinkle Lights'},{value:'tetris',label:'Tetris Wall'},{ value: 'plain', label: 'Plain image' }, { value: 'blurred', label: 'Blurred image' },{value:'collage',label:'Sticker collage'}, { value: 'butterchurn', label: 'Butterchurn' }, { value: 'radial', label: 'Radial spectrum' }, { value: 'led', label: 'Retro LED' }, { value: 'spectrum', label: 'Color spectrum' }, { value: 'waveform', label: 'Horizontal waveform' }, { value: 'xy', label: 'Stereo X–Y' }, { value: 'orbit', label: 'Orbit' },{value:'spiral',label:'Spiral'},{value:'helix',label:'3D helix'},{value:'rosette',label:'Rosette'},{value:'torus',label:'Donut helix'},{value:'cube',label:'3D waveform cube'},{value:'terrain',label:'3D audio terrain'},{value:'icosa',label:'Displaced sphere'},{value:'balls',label:'Bouncing balls'},{value:'life',label:'Conway’s Game of Life'},{value:'circles',label:'Pulse Dots'},{value:'merge',label:'Merging Dots'},{value:'fireworks',label:'Fireworks Dots'},{value:'ripples',label:'Water Ripple Dots'},{value:'snow',label:'Snow Dots'},{value:'rain',label:'Rain Dots'}]} />
    <ChoiceRow label="Artwork source" value={value.artistArt ? 'artist' : 'album'} onChange={(v) => setVisualizationSettings({ artistArt: v === 'artist' })} choices={[{ value: 'artist', label: 'Artist artwork' }, { value: 'album', label: 'Album cover' }]} />
    <BackgroundSources /><ArtBlurSettings/>
    {seconds('Slideshow image duration', 'slideshowSeconds', [5, 10, 15, 30, 60, 120])}
    {seconds('Image crossfade', 'imageFadeSeconds', [0, 1, 2, 3, 5])}
    <ChoiceRow label="Image sizing" value={value.imageFit} onChange={(imageFit) => setVisualizationSettings({ imageFit })} choices={[{ value: 'fit', label: 'Fit whole image' }, { value: 'fill', label: 'Fill screen' }]} note="Fill screen may crop the image edges; Fit whole image keeps the complete picture." />
    <label>Rotation category<FocusSelect label="Rotation category" value={rotationCategory} choices={[{value:'matrix',label:'Matrix'},{value:'pixel',label:'Pixels'},{value:'art',label:'Art'},{value:'butterchurn',label:'Butterchurn'},{value:'lines',label:'Lines'},{value:'patterns',label:'Dots'},{value:'scope',label:'Oscilloscope'},{value:'spectrum',label:'Spectrum analyzer'}]} onChange={setRotationCategory}/></label>
    <VisualizerPlaybackSettings category={rotationCategory}/>

    {seconds('Visualization duration', 'presetSeconds', [10, 15, 30, 45, 60, 120], 'Time before moving to the next Butterchurn preset. Manual Next preset works in either rotation mode.')}
    {seconds('Preset blend', 'presetBlendSeconds', [0, 1, 2, 3, 5])}
    <ChoiceRow label="Visualizer performance" value={value.quality} onChange={(quality) => setVisualizationSettings({ quality })} choices={[{ value: 'battery', label: 'Battery saver' }, { value: 'balanced', label: 'Balanced' }, { value: 'high', label: 'High quality' }]} note="Battery saver: 640×360 / 24 fps. Balanced: 960×540 / 30 fps. High quality: 1280×720 / 60 fps, with greater GPU and battery use." />
    {seconds('Hide playback controls after', 'controlsSeconds', [0, 5, 10, 15, 30])}
    <VisualizerDetailSettings/>
    <h3>Lines — Memphis backgrounds</h3><MemphisSettings/>
    <h3>Lines — Headroom backgrounds</h3><HeadroomSettings/>
    <h3>Christmas Forest</h3><ForestSettings/>
    <h3>Matrix</h3><MatrixSettings/>
    <h3>Pixels — Tetris Wall</h3><PixelSettings/><h3>Pixels — Tokyo Night</h3><TokyoSettings/><h3>Pixels — Asteroids</h3><AsteroidSettings/><h3>Pixels — Missile Defense</h3><MissileSettings/>
    <h3>Shared Dots settings</h3><DotGridSettings/><WeatherAmountSettings/><DotPaletteSettings/>
    <FocusButton className="btn-secondary" onSelect={() => setVisualizationSettings({...DEFAULT_VISUALIZATIONS,customDotPalettes:value.customDotPalettes} as Preferences)}>Reset visualization settings</FocusButton>
  </section>;
}

