import ChoiceRow from '../ui/ChoiceRow';
import FocusButton from '../ui/FocusButton';
import ScopeSlider from './ScopeSlider';
import DotPaletteSettings from './DotPaletteSettings';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
export default function PixelSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ChoiceRow label={ja?'落下タイミング':'Drop timing'} value={s.pixelTiming} choices={[{value:'beat',label:ja?'ビート連動':'Beat-driven'},{value:'ambient',label:ja?'自動':'Ambient'},{value:'both',label:ja?'両方':'Both'}]} onChange={v=>setVisualizationSettings({pixelTiming:v as typeof s.pixelTiming})}/>
 <ChoiceRow label={ja?'ピクセルグリッド':'Pixel grid'} value={String(s.pixelColumns)} choices={[{value:'48',label:ja?'大きい':'Large blocks'},{value:'96',label:ja?'細かい':'Fine blocks'},{value:'144',label:ja?'極小':'Tiny blocks'}]} onChange={v=>setVisualizationSettings({pixelColumns:Number(v)})}/>
 <ScopeSlider label={ja?'グリッドの列数':'Pixel grid columns'} value={s.pixelColumns} min={24} max={160} step={8} format="number" onChange={pixelColumns=>setVisualizationSettings({pixelColumns})}/>
 <ScopeSlider label={ja?'一度に落とすブロック':'Pieces per drop'} value={s.pixelDrops} min={1} max={8} step={1} format="number" onChange={pixelDrops=>setVisualizationSettings({pixelDrops})}/>
 <ChoiceRow label={ja?'自動落下の間隔':'Ambient drop interval'} value={String(s.pixelInterval)} choices={[.5,1,1.5,2,3,5].map(n=>({value:String(n),label:`${n}s`}))} onChange={v=>setVisualizationSettings({pixelInterval:Number(v)})}/>
 <ChoiceRow label={ja?'ビート感度':'Tetris beat sensitivity'} value={String(s.pixelSensitivity)} choices={[.5,1,1.5,2,3].map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({pixelSensitivity:Number(v)})}/>
 <DotPaletteSettings/><FocusButton onSelect={()=>window.dispatchEvent(new Event('kinema-tetris-reset'))}>{ja?'新しいウォール':'New wall'}</FocusButton>
 <p className="music-viz-hint">{ja?'画面全体で自動プレイ。拍で落下し、揃った行が光って消えます。パレットはドットと共通です。':'One wide playfield fills the screen. Pieces find their own positions, drop on musical onsets, and completed rows flash and clear. Both keeps playing between beats. Palettes are shared with Dots.'}</p>
 </>;}
