import ScopeSlider from './ScopeSlider';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
export default function WeatherAmountSettings({kind}:{kind?:'snow'|'rain'}){
 const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';
 return <>{(!kind||kind==='snow')&&<ScopeSlider label={ja?'雪の量':'Snow amount'} value={s.snowAmount} min={.1} max={3} step={.1} onChange={snowAmount=>setVisualizationSettings({snowAmount})}/>}{(!kind||kind==='rain')&&<ScopeSlider label={ja?'雨の量':'Rain amount'} value={s.rainAmount} min={.1} max={3} step={.1} onChange={rainAmount=>setVisualizationSettings({rainAmount})}/>}</>;
}
