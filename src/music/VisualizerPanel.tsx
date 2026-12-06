import TokyoSettings from './TokyoSettings';
import AsteroidSettings from './AsteroidSettings';
import MemphisSettings from './MemphisSettings';
import MissileSettings from './MissileSettings';
import HeadroomSettings from './HeadroomSettings';
import ForestSettings from './ForestSettings';
import MatrixSettings from './MatrixSettings';
import PixelSettings from './PixelSettings';
import {ArtBlurSettings,CollageSettings} from './ArtEffectsSettings';
import WeatherAmountSettings from './WeatherAmountSettings';
import DotGridSettings from './DotGridSettings';
import DotPaletteSettings from './DotPaletteSettings';
import VisualizerDetailSettings from './VisualizerDetailSettings';
import VisualizerPlaybackSettings from './VisualizerPlaybackSettings';
import ScopeSlider from './ScopeSlider';
import { useOutsideDismiss } from '../ui/useOutsideDismiss';
import { BackgroundSourceSelect } from './BackgroundSources';
import { useEffect, useRef, useState } from 'react';
import FocusButton from '../ui/FocusButton';
import { FocusProvider } from '../ui/FocusGroup';
import FocusGroup from '../ui/FocusGroup';
import { useFocusGroup } from '../ui/focusGroups';
import ChoiceRow from '../ui/ChoiceRow';
import { presets } from './butterchurnPresets';
import { LINE_MODES, MATRIX_MODES, PIXEL_MODES, ART_MODES, SPECTRUM_MODES, SCOPE_MODES, PATTERN_MODES, scopeView, setScopeView, setVisualizationSettings, useVisualizationSettings } from './visualizationSettings';
import { useMusicLanguage } from './language';

export default function VisualizerPanel({ preset, onPreset, onNext, onClose }: { preset: number; onPreset: (index: number) => void; onNext: () => void; onClose: () => void }) {
  const { language, t } = useMusicLanguage(), ja = language === 'ja';
  const settings = useVisualizationSettings(),sizing=scopeView(settings,settings.background);
  const { ref, focusKey } = useFocusGroup('menu', { current: 'viz-category', wrap: 'vertical' });
  const [dropdown, setDropdown] = useState(false);
  useOutsideDismiss(true, '.music-viz-panel, [aria-controls=music-visualizer-panel]', onClose);
  useOutsideDismiss(dropdown, '.music-viz-category, .music-viz-dropdown', () => setDropdown(false));
  const scroll = useRef<HTMLDivElement>(null);
  const category = LINE_MODES.some(v=>v===settings.background)?'lines':MATRIX_MODES.some(v=>v===settings.background)?'matrix':PIXEL_MODES.some(v=>v===settings.background) ? 'pixel' : settings.background === 'butterchurn' ? 'butterchurn' : ART_MODES.some((v) => v === settings.background) ? 'art' : SCOPE_MODES.some((v)=>v===settings.background) ? 'scope' : PATTERN_MODES.some((v)=>v===settings.background) ? 'patterns' : 'spectrum';
  useEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [category]);
  const title = ja ? 'ビジュアライザー' : 'Visualizer';
  const categories = [{ key: 'art', label: ja ? 'アート' : 'Art' }, { key: 'butterchurn', label: 'Butterchurn' }, {key:'lines',label:ja?'ライン':'Lines'}, { key: 'patterns', label: ja?'ドット':'Dots' }, { key: 'scope', label: ja ? 'オシロスコープ' : 'Oscilloscope' }, { key: 'spectrum', label: ja ? 'スペクトラムアナライザー' : 'Spectrum analyzer' }, {key:'pixel',label:ja?'ピクセル':'Pixels'}, {key:'matrix',label:ja?'マトリックス':'Matrix'}];
  useEffect(() => {
    const back = (e: KeyboardEvent) => {
      if(e.key==='Backspace'&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement))return;
      if (['Escape', 'Backspace', 'BrowserBack'].includes(e.key)) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (dropdown) setDropdown(false); else onClose();
      }
    };
    window.addEventListener('keydown', back, true); return () => window.removeEventListener('keydown', back, true);
  }, [dropdown, onClose]);
  const changeCategory = (key: string) => {
    setVisualizationSettings({ background: key === 'lines' ? settings.lineModes[0] as 'headroomPyramid' : key === 'matrix' ? settings.matrixModes[0] as 'matrixRain' : key === 'pixel' ? settings.pixelModes[0] as 'tetris' : key === 'art' ? settings.artModes[0] as 'plain' : key === 'butterchurn' ? 'butterchurn' : key === 'scope' ? settings.scopeModes[0] as 'xy' : key === 'patterns' ? settings.patternModes[0] as 'life' : settings.spectrumModes[0] as 'radial' });
    setDropdown(false);
  };
  const modes = category === 'lines' ? LINE_MODES : category === 'matrix' ? MATRIX_MODES : category === 'pixel' ? PIXEL_MODES : category === 'art' ? ART_MODES : category === 'scope' ? SCOPE_MODES : category === 'patterns' ? PATTERN_MODES : SPECTRUM_MODES;
  const included = category === 'lines' ? settings.lineModes : category === 'matrix' ? settings.matrixModes : category === 'pixel' ? settings.pixelModes : category === 'art' ? settings.artModes : category === 'scope' ? settings.scopeModes : category === 'patterns' ? settings.patternModes : settings.spectrumModes;
  const seconds = category === 'lines' ? settings.lineSeconds : category === 'matrix' ? settings.matrixSeconds : category === 'pixel' ? settings.pixelSeconds : category === 'art' ? settings.slideshowSeconds : category === 'butterchurn' ? settings.presetSeconds : category === 'scope' ? settings.scopeSeconds : category === 'patterns' ? settings.patternSeconds : settings.spectrumSeconds;
  const toggle = (name: string) => {
    const list = category === 'butterchurn' ? settings.presetNames : included;
    const next = list.includes(name) ? list.filter((v) => v !== name) : [...list, name];
    if (!next.length) return;
    if (category === 'butterchurn') {
      setVisualizationSettings({ presetNames: next });
      if (!next.includes(presets[preset].name)) onPreset(presets.findIndex((p) => p.name === next[0]));
    } else {
      setVisualizationSettings({ [category === 'lines' ? 'lineModes' : category === 'matrix' ? 'matrixModes' : category === 'pixel' ? 'pixelModes' : category === 'art' ? 'artModes' : category === 'scope' ? 'scopeModes' : category === 'patterns' ? 'patternModes' : 'spectrumModes']: next, ...(!next.includes(settings.background) ? { background: next[0] as typeof settings.background } : {}) });
    }
  };
  return <FocusProvider value={focusKey}><aside ref={ref} className="music-viz-panel" role="dialog" aria-modal="true" aria-label={title}>
    <header><h2>{title}</h2><FocusButton label={ja ? 'パネルを閉じる' : 'Close visualizer panel'} onSelect={onClose}>←</FocusButton></header>
    <FocusButton focusKey="viz-category" className="music-viz-category" expanded={dropdown} controls="viz-categories" label={`${ja ? 'カテゴリー' : 'Category'}: ${categories.find((c) => c.key === category)?.label}`} onSelect={() => setDropdown(!dropdown)}>{categories.find((c) => c.key === category)?.label}<span>▾</span></FocusButton>
    {dropdown && <div id="viz-categories" className="music-viz-dropdown">{categories.map((c) => <FocusButton key={c.key} pressed={c.key === category} onSelect={() => changeCategory(c.key)}>{c.label}</FocusButton>)}</div>}
    <div ref={scroll} className="music-viz-scroll">
    <p className="music-viz-hint">{ja ? '名前で表示を選択。チェックした項目を順番に表示します。各カテゴリーに最低1つ必要です。' : 'Select a name to display it. Checked items join rotation. Keep at least one in each category.'}</p>
    <div className="music-viz-items" aria-label={ja ? 'エフェクト' : 'Visual effects'}>
      {(category === 'butterchurn' ? presets.map((p) => p.name) : [...modes]).map((name) => {
        const selected = category === 'butterchurn' ? presets[preset].name === name : settings.background === name;
        const list = category === 'butterchurn' ? settings.presetNames : included;
        const label = category === 'butterchurn' ? name : t(name as typeof modes[number]);
        return <FocusGroup kind="row" className="music-viz-item" key={name}>
          <FocusButton className="music-viz-check" pressed={list.includes(name)} disabled={list.length === 1 && list.includes(name)} label={`${ja ? '含める' : 'Include'} ${label}`} onSelect={() => toggle(name)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{list.includes(name) ? <path d="M5 12l4 4L19 6" /> : <path d="M12 5v14M5 12h14" />}</svg></FocusButton>
          <FocusButton className={selected ? 'selected' : ''} pressed={selected} label={`${ja ? '表示' : 'Show'} ${label}`} onSelect={() => {
            if (!list.includes(name)) toggle(name);
            if (category === 'butterchurn') onPreset(presets.findIndex((p) => p.name === name));
            else setVisualizationSettings({ background: name as typeof settings.background });
          }}>{label}</FocusButton>
        </FocusGroup>;
      })}
    </div>
    <VisualizerPlaybackSettings category={category}/>
    <ChoiceRow label={ja ? '切り替え間隔' : 'Rotation time'} value={String(seconds)} choices={[...(category === 'butterchurn' ? [] : [5]), 10, 15, 30, 45, 60, 120].map((n) => ({ value: String(n), label: ja ? `${n}秒` : `${n}s` }))} onChange={(v) => setVisualizationSettings({ [category === 'lines' ? 'lineSeconds' : category === 'matrix' ? 'matrixSeconds' : category === 'pixel' ? 'pixelSeconds' : category === 'art' ? 'slideshowSeconds' : category === 'butterchurn' ? 'presetSeconds' : category === 'scope' ? 'scopeSeconds' : category === 'patterns' ? 'patternSeconds' : 'spectrumSeconds']: Number(v) })} />
    {category !== 'art' && category !== 'pixel' && category !== 'lines' && !settings.background.startsWith('headroom') && settings.background!=='forest' && <ChoiceRow label={ja?'感度':'Sensitivity'} value={String(settings.background==='circles'?settings.pulseSensitivity:settings.background==='waveform'?settings.waveformSensitivity:category==='matrix'?settings.matrixSensitivity:category==='butterchurn'?settings.butterchurnSensitivity:category==='scope'?settings.scopeSensitivity:category==='patterns'?settings.patternSensitivity:settings.spectrumSensitivity)} choices={(settings.background==='circles'?[.5,1,2,4,8,12,16]:settings.background==='waveform'?[.1,.25,.5,.75,1]:[.5,1,1.5,2,3]).map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({[settings.background==='circles'?'pulseSensitivity':settings.background==='waveform'?'waveformSensitivity':category==='matrix'?'matrixSensitivity':category==='butterchurn'?'butterchurnSensitivity':category==='scope'?'scopeSensitivity':category==='patterns'?'patternSensitivity':'spectrumSensitivity']:Number(v)})} note={ja?'表示だけを調整します。音量は変わりません。':'Changes visual response only; listening volume stays the same.'}/>}

    {category === 'lines' && (settings.background.startsWith('memphis')?<MemphisSettings/>:<HeadroomSettings/>)}
    {category === 'matrix' && <MatrixSettings/>}
    {category === 'pixel' && (settings.background==='tokyo'?<TokyoSettings/>:settings.background==='asteroids'?<AsteroidSettings/>:settings.background==='missileDefense'?<MissileSettings/>:<PixelSettings/>)}
    {category === 'patterns' && <>
      {!settings.background.startsWith('headroom')&&settings.background!=='forest'&&<>{settings.background!=='twinkle'&&<DotGridSettings/>}<DotPaletteSettings/></>}
      {settings.background.startsWith('headroom')?<HeadroomSettings/>:settings.background==='forest'?<ForestSettings/>:settings.background==='twinkle'?<>
       <ScopeSlider label={ja?'大きなぼかしライト':'Large blurred lights'} value={settings.twinkleLargeGlow} min={0} max={2} step={.1} onChange={twinkleLargeGlow=>setVisualizationSettings({twinkleLargeGlow})}/>
       <ScopeSlider label={ja?'ライトの数':'Light count'} value={settings.twinkleAmount} min={24} max={240} step={8} format="number" onChange={twinkleAmount=>setVisualizationSettings({twinkleAmount})}/>
       <ScopeSlider label={ja?'ライトの大きさ':'Light size'} value={settings.twinkleSize} min={.4} max={2.5} step={.1} onChange={twinkleSize=>setVisualizationSettings({twinkleSize})}/>
       <ScopeSlider label={ja?'奥行き':'Depth'} value={settings.twinkleDepth} min={0} max={1} step={.05} onChange={twinkleDepth=>setVisualizationSettings({twinkleDepth})}/>
       <ScopeSlider label={ja?'ライトのぼかし':'Light softness'} value={settings.twinkleBlur} min={0} max={1} step={.05} onChange={twinkleBlur=>setVisualizationSettings({twinkleBlur})}/>
       <ChoiceRow label={ja?'音楽への反応':'Music response'} value={settings.patternMusic?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({patternMusic:v==='on'})}/>
       <p className="music-viz-hint">{ja?'どのパレットでも、ぼかした光がゆっくりきらめきます。':'Soft, scattered lights breathe and twinkle in any palette. Musical onsets add gentle brightness; ambient twinkling continues without capture.'}</p>
      </>:settings.background==='life'?<>
       <FocusButton onSelect={()=>window.dispatchEvent(new Event('kinema-life-reseed'))}>{ja?'新しいパターン':'New pattern'}</FocusButton>
       <ChoiceRow label={ja?'世代の速度':'Generation speed'} value={String(settings.lifeSpeed)} choices={[4,8,12,20].map((n)=>({value:String(n),label:`${n}/s`}))} onChange={(v)=>setVisualizationSettings({lifeSpeed:Number(v)})}/>

       <ChoiceRow label={ja?'音楽への反応':'Music response'} value={settings.patternMusic?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={(v)=>setVisualizationSettings({patternMusic:v==='on'})} note={ja?'ルールは同じまま、音楽で速度と明るさを調整します。':'Music changes pace and brightness; Conway’s rules stay intact.'}/>
      </>:settings.background==='fireworks'||settings.background==='ripples'||settings.background==='snow'||settings.background==='rain'?<>

       {(settings.background==='snow'||settings.background==='rain')&&<WeatherAmountSettings kind={settings.background}/>}
       <ChoiceRow label={ja?'動作のきっかけ':'Effect timing'} value={settings.effectTiming} choices={[{value:'ambient',label:ja?'自動':'Ambient'},{value:'beat',label:ja?'ビート連動':'Beat-driven'},{value:'both',label:ja?'両方':'Both'}]} onChange={v=>setVisualizationSettings({effectTiming:v as typeof settings.effectTiming})} note={ja?'ビート連動は拍に反応します。両方では静かな場面でもゆっくり動きます。':'Beat-driven reacts to musical hits. Both adds gentle automatic launches or drops between beats.'}/>
       <p className="music-viz-hint">{settings.background==='snow'?(ja?'雪がゆっくり舞い落ちます。':'Snow drifts gently across the shared dot grid.'):settings.background==='rain'?(ja?'雨粒が尾を引いて落ちます。':'Rain falls in slanted streaks across the shared dot grid.'):settings.background==='fireworks'?(ja?'花火が打ち上がり、火花と残光がドット上に広がります。':'Rockets burst into glowing sparks and falling trails, drawn entirely on the dot grid.'):(ja?'水滴から波紋が広がり、重なり合って消えていきます。':'Drops create expanding, overlapping ripples across the dot grid.')}</p>
      </>:settings.background==='merge'?<><ChoiceRow label={ja?'動作のきっかけ':'Merge timing'} value={settings.mergeBeatDriven?'beat':'free'} choices={[{value:'free',label:ja?'従来の動作':'Current behavior'},{value:'beat',label:ja?'ビート連動':'Beat-driven'}]} onChange={v=>setVisualizationSettings({mergeBeatDriven:v==='beat'})} note={ja?'ビートでプレイヤーが動き、色が一致すると結合します。動きは滑らかに続きます。':'Beats trigger color rolls and matching merges. Movement stays smooth; silence starts no new moves.'}/>{settings.mergeBeatDriven&&<ChoiceRow label={ja?'ビート感度':'Beat sensitivity'} value={String(settings.mergeBeatSensitivity)} choices={[.5,1,1.5,2,3].map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({mergeBeatSensitivity:Number(v)})}/>}<p className="music-viz-hint">{ja?'5人のプレイヤーが隣の色を変化させ、一致すると結合し、違う色になると分離します。':'Five players roll neighboring colors. Matching colors merge; later mismatches split them. Captures persist and players can meet. At most 30% of dots participate at once.'}</p></>:<><p className="music-viz-hint">{ja?'各円が異なる周波数帯域に反応します。低音から高音へ。':'Each dot follows a distinct frequency band, bass to treble across the grid.'}</p><ChoiceRow label={ja?'周波数ラベル':'Frequency labels'} value={settings.circleLabels?'show':'hide'} choices={[{value:'hide',label:ja?'非表示':'Hide'},{value:'show',label:ja?'表示':'Show'}]} onChange={(v)=>setVisualizationSettings({circleLabels:v==='show'})}/><ChoiceRow label={ja?'フェードの長さ':'Dot fade'} value={String(settings.circleFadeSeconds)} choices={[.3,.6,1,2].map((n)=>({value:String(n),label:`${n}s`}))} onChange={(v)=>setVisualizationSettings({circleFadeSeconds:Number(v)})}/></>}
    </>}
    {category === 'scope' && <>
      {settings.background==='cube'&&<ChoiceRow label={ja?'キューブの動き':'Cube animation'} value={settings.cubeAnimation} choices={[{value:'edges',label:ja?'辺の波形':'Edge waveform'},{value:'vertices',label:ja?'頂点のパルス':'Vertex pulse'}]} onChange={v=>setVisualizationSettings({cubeAnimation:v as typeof settings.cubeAnimation})}/>}
      {settings.background==='icosa'&&<ScopeSlider label={ja?'表面の変位':'Surface displacement'} value={settings.spikeAmount} min={0} max={2} step={.1} onChange={spikeAmount=>setVisualizationSettings({spikeAmount})}/>}
      {settings.background==='cube'&&settings.cubeAnimation==='vertices'&&<ScopeSlider label={ja?'頂点の動き':'Corner movement'} value={settings.cubeCornerAmount} min={0} max={2} step={.1} onChange={cubeCornerAmount=>setVisualizationSettings({cubeCornerAmount})}/>}
      {settings.background==='terrain'&&<ChoiceRow label={ja?'地形の動き':'Terrain motion'} value={settings.terrainMotion} choices={[{value:'travel',label:ja?'前進':'Travel through'},{value:'rotate',label:ja?'回転':'Rotate'}]} onChange={v=>setVisualizationSettings({terrainMotion:v as typeof settings.terrainMotion})}/>}
      {settings.background==='balls'&&<ScopeSlider label={ja?'ボールの上限':'Maximum balls'} value={settings.scopeBallLimit} min={1} max={32} step={1} format="number" onChange={(scopeBallLimit)=>setVisualizationSettings({scopeBallLimit})}/>}
      <ScopeSlider label={ja?'スケール':'Scale'} value={sizing.scale} min={settings.background==='waveform'?.1:.5} max={settings.background==='waveform'?.5:1.5} step={.05} onChange={v=>setScopeView(settings.background,{scale:v})}/>
      <ScopeSlider label={ja?'ズーム':'Zoom'} value={sizing.zoom} min={settings.background==='waveform'?.1:.5} max={settings.background==='waveform'?.5:2} step={.05} onChange={v=>setScopeView(settings.background,{zoom:v})}/>
      <p className="music-viz-hint">{ja?'スケールとズームは、この表示ごとに保存します。':'Scale and zoom save separately for this visualization.'}</p>
      <ChoiceRow label={ja?'切り替えフェード':'Mode crossfade'} value={String(settings.scopeFadeSeconds)} choices={[0,.5,1,2,3,5].map((n)=>({value:String(n),label:n===0?(ja?'なし':'Off'):`${n}s`}))} onChange={(v)=>setVisualizationSettings({scopeFadeSeconds:Number(v)})}/>
      <ChoiceRow label={settings.background==='terrain'?(ja?'3Dモーション':'3D motion'):(ja?'3D回転':'3D rotation')} value={settings.scope3d?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={(v)=>setVisualizationSettings({scope3d:v==='on'})}/>
      <ChoiceRow label={settings.background==='terrain'?(ja?'動作速度':'Motion speed'):(ja?'回転速度':'Turn speed')} value={String(settings.scopeSpeed)} choices={[{value:'0.08',label:ja?'ゆっくり':'Slow'},{value:'0.15',label:ja?'標準':'Gentle'},{value:'0.3',label:ja?'速い':'Faster'}]} onChange={(v)=>setVisualizationSettings({scopeSpeed:Number(v)})}/>
      <ChoiceRow label={ja?'残光':'Trail length'} value={String(settings.scopeTrail)} choices={[.1,.3,.6,1].map((n)=>({value:String(n),label:`${n}s`}))} onChange={(v)=>setVisualizationSettings({scopeTrail:Number(v)})}/>
      <ChoiceRow label={ja?'発光':'Glow'} value={settings.scopeGlow?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={(v)=>setVisualizationSettings({scopeGlow:v==='on'})}/>
      <ChoiceRow label={ja?'グリッド':'Grid'} value={settings.scopeGrid?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={(v)=>setVisualizationSettings({scopeGrid:v==='on'})}/>
      <ChoiceRow label={ja?'色':'Trace color'} value={settings.scopeColor} choices={[{value:'teal',label:ja?'青緑':'Teal'},{value:'green',label:ja?'緑':'Green'},{value:'amber',label:ja?'琥珀':'Amber'}]} onChange={(v)=>setVisualizationSettings({scopeColor:v as typeof settings.scopeColor})}/>
    </>}
    {category === 'art' && <>
      <BackgroundSourceSelect />
      {settings.background==='blurred'&&<ArtBlurSettings/>}
      {settings.background==='collage'&&<CollageSettings/>}
      <ChoiceRow label={ja ? '画像ソース' : 'Artwork source'} value={settings.artistArt ? 'artist' : 'album'} choices={[{ value: 'artist', label: t('artistBackground') }, { value: 'album', label: t('albumBackground') }]} onChange={(v) => setVisualizationSettings({ artistArt: v === 'artist' })} />
      {settings.background!=='collage'&&<ChoiceRow label={ja ? '画像サイズ' : 'Image sizing'} value={settings.imageFit} choices={[{ value: 'fit', label: ja ? '全体表示' : 'Fit' }, { value: 'fill', label: ja ? '画面を埋める' : 'Fill' }]} onChange={(imageFit) => setVisualizationSettings({ imageFit })} />}
    </>}
    {category === 'butterchurn' && <FocusButton onSelect={onNext}>{t('nextPreset')}: {presets[preset].name}</FocusButton>}
    <VisualizerDetailSettings/>
    </div>
  </aside></FocusProvider>;
}
