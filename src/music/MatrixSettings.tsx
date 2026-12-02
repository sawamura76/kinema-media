import ChoiceRow from '../ui/ChoiceRow';
import ScopeSlider from './ScopeSlider';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
export default function MatrixSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ScopeSlider label={ja?'コードの列数':'Code columns'} value={s.matrixColumns} min={24} max={160} step={8} format="number" onChange={matrixColumns=>setVisualizationSettings({matrixColumns})}/>
 <ScopeSlider label={ja?'コードの速度':'Code speed'} value={s.matrixSpeed} min={.25} max={3} step={.25} onChange={matrixSpeed=>setVisualizationSettings({matrixSpeed})}/>
 <ScopeSlider label={ja?'明るさ':'Code brightness'} value={s.matrixBrightness} min={.5} max={2} step={.1} onChange={matrixBrightness=>setVisualizationSettings({matrixBrightness})}/>
 <ChoiceRow label={ja?'コードの色':'Code color'} value={s.matrixColor} choices={[{value:'green',label:ja?'緑':'Green'},{value:'teal',label:ja?'青緑':'Teal'},{value:'amber',label:ja?'琥珀':'Amber'},{value:'white',label:ja?'白':'Ice white'}]} onChange={matrixColor=>setVisualizationSettings({matrixColor:matrixColor as typeof s.matrixColor})}/>
 <ChoiceRow label={ja?'カメラの動き':'Camera motion'} value={s.matrixMotion?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({matrixMotion:v==='on'})}/>
 <ScopeSlider label={ja?'カメラの速度':'Camera speed'} value={s.matrixCameraSpeed} min={.05} max={.5} step={.05} onChange={matrixCameraSpeed=>setVisualizationSettings({matrixCameraSpeed})}/>
 <ChoiceRow label={ja?'音楽への反応':'Music response'} value={s.matrixMusic?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({matrixMusic:v==='on'})}/>
 <ChoiceRow label={ja?'発光':'Code glow'} value={s.matrixGlow?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({matrixGlow:v==='on'})}/>
 <p className="music-viz-hint">{ja?'コードは立体の面に沿って流れます。音声が取得できなくても動きます。':'Code flows on the actual room, hallway and building surfaces. Musical onsets brighten the code; animation continues without audio capture. Fewer columns make larger characters. Camera motion applies to the 3D scenes.'}</p>
 </>;}
