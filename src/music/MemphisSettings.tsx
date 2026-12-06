import ScopeSlider from './ScopeSlider';
import {useMusicLanguage} from './language';
import {useVisualizationSettings,setVisualizationSettings} from './visualizationSettings';
export default function MemphisSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ScopeSlider label={ja?'図形の移動速度':'Shape drift speed'} value={s.memphisSpeed} min={0} max={2} step={.05} onChange={memphisSpeed=>setVisualizationSettings({memphisSpeed})}/>
 <ScopeSlider label={ja?'図形の回転速度':'Shape spin speed'} value={s.memphisSpin} min={0} max={2} step={.05} onChange={memphisSpin=>setVisualizationSettings({memphisSpin})}/>
 <ScopeSlider label={ja?'図形のサイズ':'Shape size'} value={s.memphisSize} min={.4} max={2} step={.05} onChange={memphisSize=>setVisualizationSettings({memphisSize})}/>
 <ScopeSlider label={ja?'図形の数':'Shape count'} value={s.memphisCount} min={12} max={100} step={1} format="number" onChange={memphisCount=>setVisualizationSettings({memphisCount})}/>
 <p className="music-viz-hint">{ja?'ゆっくり動くメンフィス風の幾何学模様。':'Six Memphis-style scenes with flat colors, offset shadows, zigzags, rings and triangles. Drift and spin are independent; zero holds either still. Select checked scenes for timer or per-song rotation.'}</p>
 </>;}
