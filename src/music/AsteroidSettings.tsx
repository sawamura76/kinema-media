import ChoiceRow from '../ui/ChoiceRow';
import FocusButton from '../ui/FocusButton';
import ScopeSlider from './ScopeSlider';
import DotPaletteSettings from './DotPaletteSettings';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
export default function AsteroidSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ChoiceRow label={ja?'発射タイミング':'Launch timing'} value={s.pixelTiming} choices={[{value:'beat',label:ja?'ビート連動':'Beat-driven'},{value:'ambient',label:ja?'自動':'Ambient'},{value:'both',label:ja?'両方':'Both'}]} onChange={v=>setVisualizationSettings({pixelTiming:v as typeof s.pixelTiming})}/>
 <ScopeSlider label={ja?'岩の数':'Asteroid count'} value={s.asteroidCount} min={4} max={30} step={1} format="number" onChange={asteroidCount=>setVisualizationSettings({asteroidCount})}/>
 <ScopeSlider label={ja?'宇宙の速度':'Space motion speed'} value={s.asteroidSpeed} min={.25} max={2} step={.05} onChange={asteroidSpeed=>setVisualizationSettings({asteroidSpeed})}/>
 <ScopeSlider label={ja?'一度の発射数':'Shots per beat'} value={s.asteroidShots} min={1} max={5} step={1} format="number" onChange={asteroidShots=>setVisualizationSettings({asteroidShots})}/>
 <ChoiceRow label={ja?'線の色':'Vector colors'} value={s.asteroidClassic?'classic':'palette'} choices={[{value:'classic',label:ja?'クラシック白':'Classic white'},{value:'palette',label:ja?'パレット':'Shared palette'}]} onChange={v=>setVisualizationSettings({asteroidClassic:v==='classic'})}/>
 <ChoiceRow label={ja?'自動発射の間隔':'Ambient launch interval'} value={String(s.pixelInterval)} choices={[.5,1,1.5,2,3,5].map(n=>({value:String(n),label:`${n}s`}))} onChange={v=>setVisualizationSettings({pixelInterval:Number(v)})}/>
 <ChoiceRow label={ja?'ビート感度':'Asteroid beat sensitivity'} value={String(s.pixelSensitivity)} choices={[.5,1,1.5,2,3].map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({pixelSensitivity:Number(v)})}/>
 <DotPaletteSettings/><FocusButton onSelect={()=>window.dispatchEvent(new Event('kinema-asteroids-reset'))}>{ja?'新しい宇宙':'New space'}</FocusButton>
 <p className="music-viz-hint">{ja?'自動操縦の宇宙船が拍に合わせて発射。岩が分裂します。':'An automatic wireframe ship aims at nearby rocks and fires on musical beats. Large rocks split into smaller ones; fragments scatter and the playfield wraps. Classic white or shared palettes. Ambient/Both keeps shots going without beat capture.'}</p>
 </>;}
