import ChoiceRow from '../ui/ChoiceRow';
import ScopeSlider from './ScopeSlider';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
export default function DotGridSettings(){
 const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';
 return <><ChoiceRow label={ja?'共通ドットサイズ':'Shared dot size'} value={String(s.effectColumns)} choices={[{value:'12',label:ja?'大':'Large'},{value:'24',label:ja?'中':'Medium'},{value:'48',label:ja?'細かい':'Fine'},{value:'72',label:ja?'高密度':'Dense'},...([12,24,48,72].includes(s.effectColumns)?[]:[{value:String(s.effectColumns),label:ja?'カスタム':'Custom'}])]} onChange={v=>setVisualizationSettings({effectColumns:Number(v)})} note={ja?'すべてのドット表示でグリッドとパレットを共有します。':'One grid size for Life, Pulse, Merging, Fireworks, Ripples, Snow and Rain. Fewer columns make larger dots.'}/><ScopeSlider label={ja?'ドット列数':'Dot grid columns'} value={s.effectColumns} min={8} max={96} step={4} format="number" onChange={effectColumns=>setVisualizationSettings({effectColumns})}/><ChoiceRow label={ja?'共通の動作速度':'Shared motion speed'} value={String(s.dotMotionSpeed)} choices={[.5,1,1.5,2].map(n=>({value:String(n),label:`${n}×`}))} onChange={v=>setVisualizationSettings({dotMotionSpeed:Number(v)})} note={ja?'すべてのドット表示の動きとフェードに適用します。':'Links animation and fade speed across Dots modes; music playback speed stays unchanged.'}/></>;
}
