import ScopeSlider from './ScopeSlider';
import ChoiceRow from '../ui/ChoiceRow';
import {useMusicLanguage} from './language';
import {useVisualizationSettings,setVisualizationSettings,type VisualizationSettings} from './visualizationSettings';
export default function HeadroomSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja',mode=s.background==='headroomHex'?'hex':s.background==='headroomLines'?'lines':'pyramid';
 const slider=(key:keyof VisualizationSettings,label:string,min:number,max:number,step:number)=><ScopeSlider key={key} label={label} value={s[key] as number} min={min} max={max} step={step} format="number" onChange={v=>setVisualizationSettings({[key]:v})}/>;
 return <><ScopeSlider label={ja?'ズーム（表示ごと）':'Zoom (saved per background)'} value={s.headroomZoom[mode]} min={.4} max={2.5} step={.05} format="percent" onChange={v=>setVisualizationSettings({headroomZoom:{...s.headroomZoom,[mode]:v}})}/>
 {slider('headroomSpeed',ja?'アニメーション速度':'Animation speed',0,2,.05)}{slider('headroomCameraSpeed',ja?'カメラ速度':'Camera speed',0,2,.05)}{slider('headroomMovement',ja?'カメラ移動量':'Camera movement',0,3,.05)}{slider('headroomSpacing',ja?'線の間隔':'Line spacing',14,90,1)}{slider('headroomExtrusion',ja?'六角形の押し出し':'Hex extrusion (× face width)',0,6,.1)}{slider('headroomGlow',ja?'発光':'Glow',0,20,1)}
 <ChoiceRow label={ja?'VHS歪み':'VHS distortion'} value={s.headroomVhs?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({headroomVhs:v==='on'})}/>
 {slider('headroomDamage',ja?'テープの損傷':'Tape damage',0,1,.01)}{slider('headroomBleed',ja?'色にじみ':'Color bleed',0,12,.5)}{slider('headroomGrain',ja?'走査線とノイズ':'Scanlines / grain',0,1,.01)}</>;
}
