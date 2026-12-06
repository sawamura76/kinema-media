import ChoiceRow from '../ui/ChoiceRow';
import FocusButton from '../ui/FocusButton';
import ScopeSlider from './ScopeSlider';
import DotPaletteSettings from './DotPaletteSettings';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
export default function MissileSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ChoiceRow label={ja?'発射タイミング':'Launch timing'} value={s.pixelTiming} choices={[{value:'beat',label:ja?'ビート連動':'Beat-driven'},{value:'ambient',label:ja?'自動':'Ambient'},{value:'both',label:ja?'両方':'Both'}]} onChange={v=>setVisualizationSettings({pixelTiming:v as typeof s.pixelTiming})}/>
 <ScopeSlider label={ja?'グリッドの列数':'Pixel grid columns'} value={s.pixelColumns} min={24} max={160} step={8} format="number" onChange={v=>setVisualizationSettings({pixelColumns:v})}/>
 <ScopeSlider label={ja?'一度の発射数':'Missiles per beat'} value={s.missileSalvo} min={1} max={3} step={1} format="number" onChange={v=>setVisualizationSettings({missileSalvo:v})}/>
 <ScopeSlider label={ja?'飛来ミサイルの量':'Incoming missile rate'} value={s.missileIncoming} min={.25} max={3} step={.25} onChange={v=>setVisualizationSettings({missileIncoming:v})}/>
 <ScopeSlider label={ja?'ミサイル速度':'Missile speed'} value={s.missileSpeed} min={.5} max={2} step={.1} onChange={v=>setVisualizationSettings({missileSpeed:v})}/>
 <ScopeSlider label={ja?'爆発の大きさ':'Explosion radius'} value={s.missileRadius} min={.5} max={2} step={.1} onChange={v=>setVisualizationSettings({missileRadius:v})}/>
 <ChoiceRow label={ja?'自動発射の間隔':'Ambient launch interval'} value={String(s.pixelInterval)} choices={[.5,1,1.5,2,3,5].map(n=>({value:String(n),label:`${n}s`}))} onChange={v=>setVisualizationSettings({pixelInterval:Number(v)})}/>
 <ChoiceRow label={ja?'ビート感度':'Missile beat sensitivity'} value={String(s.pixelSensitivity)} choices={[.5,1,1.5,2,3].map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({pixelSensitivity:Number(v)})}/>
 <DotPaletteSettings/><FocusButton onSelect={()=>window.dispatchEvent(new Event('kinema-missile-reset'))}>{ja?'新しい防衛戦':'New defense'}</FocusButton>
 <p className="music-viz-hint">{ja?'拍で自動発射。近くの脅威を優先し、爆発が連鎖します。':'Three batteries defend six cities. Each battery allows one missile in flight at a time. Beats launch salvos from available batteries toward randomly selected nearby threats; expanding blasts cause chain reactions. Cities rebuild between waves. Grid, palette and beat settings are shared with Pixels.'}</p>
 </>;}
