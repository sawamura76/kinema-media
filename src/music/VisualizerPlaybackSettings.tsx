import ChoiceRow from '../ui/ChoiceRow';
import {useMusicLanguage} from './language';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
export default function VisualizerPlaybackSettings({category}:{category:string}){
 const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja';
 const key=category==='lines'?'lineRotate':category==='matrix'?'matrixRotate':category==='pixel'?'pixelRotate':category==='art'?'artRotate':category==='butterchurn'?'rotate':category==='scope'?'scopeRotate':category==='patterns'?'patternRotate':'spectrumRotate';
 const song=s.songCycleCategories.includes(category),value=s[key]?(song?'both':'rotate'):(song?'song':'static');
 return <ChoiceRow label={ja?'表示モード':'Playback mode'} value={value} choices={[{value:'static',label:ja?'固定':'Static'},{value:'rotate',label:ja?'タイマー':'Rotate'},{value:'song',label:ja?'曲ごと':'Each song'},{value:'both',label:ja?'タイマー＋曲ごと':'Timer + song'}]} onChange={v=>setVisualizationSettings({[key]:v==='rotate'||v==='both',songCycleCategories:v==='song'||v==='both'?[...new Set([...s.songCycleCategories,category])]:s.songCycleCategories.filter(c=>c!==category)})} note={ja?'このカテゴリーでチェックした表示を切り替えます。':'Cycles the checked visualizers in this category. Each song changes once when a new playback starts; Timer + song also keeps the existing timer.'}/>;
}
