import FocusButton from '../ui/FocusButton';
import ScopeSlider from './ScopeSlider';
import ChoiceRow from '../ui/ChoiceRow';
import {useMusicLanguage} from './language';
import {useVisualizationSettings,setVisualizationSettings} from './visualizationSettings';
export default function TokyoSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';
 const toggle=(key:'skylineWater'|'skylineMusic'|'skylineStars'|'skylineAnimate',label:string)=><ChoiceRow key={key} label={label} value={s[key]?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({[key]:v==='on'})}/>;
 return <><ScopeSlider label={ja?'視差スクロール速度':'Parallax speed'} value={s.skylineSpeed} min={0} max={2} step={.05} onChange={skylineSpeed=>setVisualizationSettings({skylineSpeed})}/>
 <ChoiceRow label={ja?'移動方向':'Scroll direction'} value={s.skylineDirection} choices={[{value:'left',label:ja?'左':'Left'},{value:'right',label:ja?'右':'Right'}]} onChange={skylineDirection=>setVisualizationSettings({skylineDirection})}/>
 <ScopeSlider label={ja?'街の明るさ':'City light brightness'} value={s.skylineBrightness} min={.25} max={2} step={.05} onChange={skylineBrightness=>setVisualizationSettings({skylineBrightness})}/>
 <ChoiceRow label={ja?'夜景の色':'Night palette'} value={s.skylineTone} choices={[{value:'midnight',label:ja?'真夜中':'Midnight'},{value:'bluehour',label:ja?'ブルーアワー':'Blue hour'},{value:'neon',label:ja?'ネオン':'Neon'}]} onChange={skylineTone=>setVisualizationSettings({skylineTone})}/>
 {toggle('skylineAnimate',ja?'キャラクターアニメーション':'Character animation')}<ScopeSlider label={ja?'アニメーション速度':'Character animation speed'} value={s.skylineAnimationSpeed} min={.25} max={3} step={.25} onChange={skylineAnimationSpeed=>setVisualizationSettings({skylineAnimationSpeed})}/>
 {toggle('skylineWater',ja?'水面の反射':'Water reflections')}{toggle('skylineMusic',ja?'音楽に反応する光':'Music-reactive lights')}{toggle('skylineStars',ja?'星':'Stars')}
 <FocusButton onSelect={()=>window.dispatchEvent(new Event('kinema-tokyo-next'))}>{ja?'次のランドマーク':'Next skyline landmark'}</FocusButton>
 <p className="music-viz-hint">{ja?'オレンジ色の塔と水辺を備えた5層の夜景。':'Five skyline layers include taller high-rises. Tokyo Tower, a fire-breathing kaiju, a shooting/ducking robot and a paired Eva-versus-Angel battle appear about one screen apart and loop continuously in either direction. Water reflects the moving city. Musical onsets gently brighten windows; ambient motion continues without audio capture.'}</p>
 </>;}
