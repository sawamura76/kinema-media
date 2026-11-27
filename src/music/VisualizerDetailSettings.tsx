import ChoiceRow from '../ui/ChoiceRow';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
export default function VisualizerDetailSettings(){const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';return <>
 <ChoiceRow label={ja?'曲の情報':'Cover and song details'} value={s.showDetails?'show':'hide'} choices={[{value:'show',label:ja?'表示':'Show'},{value:'hide',label:ja?'非表示':'Hide'}]} onChange={v=>setVisualizationSettings({showDetails:v==='show'})}/>
 <ChoiceRow label={ja?'曲の情報を常に表示':'Keep cover and details visible'} value={s.keepDetailsVisible?'on':'off'} choices={[{value:'off',label:ja?'オフ':'Off'},{value:'on',label:ja?'オン':'On'}]} onChange={v=>setVisualizationSettings({keepDetailsVisible:v==='on',...(v==='on'?{showDetails:true}:{})})} note={ja?'再生操作が消えても、ジャケットと曲の情報を表示します。':'Keep artwork and track information on screen when the playback controls hide.'}/>
 <ChoiceRow label={ja?'ジャケットと文字のサイズ':'Cover and text size'} value={s.detailsSize} choices={[{value:'small',label:ja?'小':'Small'},{value:'medium',label:ja?'中':'Medium'},{value:'large',label:ja?'大（元のサイズ）':'Large (original)'}]} onChange={v=>setVisualizationSettings({detailsSize:v as typeof s.detailsSize})}/>
 </>;}
