import ScopeSlider from './ScopeSlider';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
import {useMusicLanguage} from './language';
export default function WeatherAmountSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <ScopeSlider label={ja?'雪・雨の量':'Snow / Rain amount'} value={s.weatherAmount} min={.1} max={3} step={.1} onChange={weatherAmount=>setVisualizationSettings({weatherAmount})}/>;}
