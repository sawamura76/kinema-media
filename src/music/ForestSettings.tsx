import ScopeSlider from './ScopeSlider';
import ChoiceRow from '../ui/ChoiceRow';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings,type VisualizationSettings} from './visualizationSettings';
export default function ForestSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';
 const toggle=(key:'forestFly'|'forestSpin'|'forestGround'|'forestSnow'|'forestSky'|'forestHorizon',label:string)=> <ChoiceRow key={key} label={label} value={s[key]?'on':'off'} choices={[{value:'on',label:ja?'オン':'On'},{value:'off',label:ja?'オフ':'Off'}]} onChange={v=>setVisualizationSettings({[key]:v==='on'})}/>;
 const slider=(key:keyof VisualizationSettings,label:string,min:number,max:number,step:number,format:'number'|'percent'='percent')=><ScopeSlider key={key} label={label} value={s[key] as number} min={min} max={max} step={step} format={format} onChange={v=>setVisualizationSettings({[key]:v})}/>;
 return <>
 {toggle('forestFly',ja?'森を飛行':'Forest fly-through')}{slider('forestSpeed',ja?'飛行速度':'Fly-through speed',.1,2,.1)}
 {slider('forestDotSize',ja?'木のドットサイズ':'Tree dot size',1,8,.25,'number')}{slider('forestRows',ja?'表面の列数':'Tree surface rows',5,24,1,'number')}
 {toggle('forestSpin',ja?'ゆっくり回転':'Tree rotation')}{slider('forestAngle',ja?'木の向き':'Tree angle',0,360,5,'number')}
 {toggle('forestGround',ja?'地面のドット':'Dotted ground')}{slider('forestGroundSize',ja?'地面のドットサイズ':'Ground dot size',.5,6,.25,'number')}{slider('forestHillHeight',ja?'地形の高さ':'Ground hill height',0,2,.1)}{slider('forestGroundBrightness',ja?'地面の明るさ':'Ground brightness',.2,5,.1)}
 {toggle('forestSnow',ja?'雪':'Falling dot snow')}{slider('forestSnowAmount',ja?'雪の量':'Forest snow amount',0,600,20,'number')}
 {toggle('forestSky',ja?'星空':'Dotted sky')}{toggle('forestHorizon',ja?'地平線の光':'Horizon glow')}{slider('forestSkyBrightness',ja?'空の明るさ':'Sky brightness',.2,3,.1)}
 <p className="music-viz-hint">{ja?'赤と白のライトだけがランダムに点滅します。':'Five black cone tiers hide rear and overlapping lights. Red and white ornaments blink randomly; green lights and the star stay steady. Trees vary in height and width, with smaller trees inside the flight path. The sky and horizon glow are made of dots.'}</p>
 </>;}
