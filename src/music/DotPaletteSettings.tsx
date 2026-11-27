import {useRef,useState} from 'react';
import ChoiceRow from '../ui/ChoiceRow';
import FocusButton from '../ui/FocusButton';
import FocusInput from '../ui/FocusInput';
import FocusGroup from '../ui/FocusGroup';
import ConfirmButton from '../ui/ConfirmButton';
import {focusTo,returnFocusTo} from '../ui/focus';
import {useNavLeaf} from '../ui/focusStore';
import {useNavKey} from '../ui/focusGroups';
import {useMusicLanguage} from './language';
import {DOT_PALETTES,paletteDraft,paletteRGB,type CustomDotPalette,type DotPalette} from './dotPalettes';
import {setVisualizationSettings,useVisualizationSettings} from './visualizationSettings';
interface Draft{id:CustomDotPalette['id']|null;name:string;colors:string[];count:number}
function ColorPicker({value,onChange}:{value:string;onChange:(color:string)=>void}){
 const ref=useRef<HTMLInputElement>(null),key=useNavKey();const leaf=useNavLeaf(key,ref,{on:true,onSelect:()=>{try{if(ref.current?.showPicker)ref.current.showPicker();else ref.current?.click();}catch{ref.current?.click();}}});
 return <input ref={ref} type="color" value={/^#[0-9a-f]{6}$/i.test(value)?value:'#000000'} className={leaf.focused?'focused':''} onChange={e=>onChange(e.target.value)} {...leaf.props}/>;
}
export default function DotPaletteSettings(){
 const s=useVisualizationSettings(),ja=useMusicLanguage().language==='ja',selected=s.customDotPalettes.find(p=>p.id===s.dotPalette);
 const [draft,setDraft]=useState<Draft|null>(null),[error,setError]=useState('');
 const choices=[...DOT_PALETTES.map(p=>({value:p.value,label:ja?p.ja:p.label})),...s.customDotPalettes.map(p=>({value:p.id,label:p.name+(ja?'（保存済み）':' (saved)')}))];
 const begin=(edit:boolean)=>{const hex=selected?selected.colors:[...(DOT_PALETTES.find(p=>p.value===s.dotPalette)??DOT_PALETTES[0]).hex];setDraft({id:edit&&selected?selected.id:null,name:edit&&selected?selected.name:'',count:hex.length,colors:[...hex,...['#f4c57a','#a380c2','#d75d75','#438761']].slice(0,4)});setError('');requestAnimationFrame(()=>focusTo('dot-palette-name'));};
 const color=(i:number,value:string)=>setDraft(d=>d?{...d,colors:d.colors.map((c,index)=>index===i?value:c)}:d);
 const preview=draft?draft.colors.slice(0,draft.count):paletteRGB(s.dotPalette,s.customDotPalettes).map(c=>`rgb(${c.join(' ')})`);
 return <>
 <ChoiceRow label={ja?'配色':'Palette'} value={s.dotPalette} choices={choices} onChange={value=>{setVisualizationSettings({dotPalette:value as DotPalette});setDraft(null);setError('');}}/>
 <div className="dot-palette-preview" aria-label={ja?'配色プレビュー':'Palette preview'}>{preview.map((c,i)=><span key={i} style={{background:/^#[0-9a-f]{6}$/i.test(c)||c.startsWith('rgb(')?c:'#222'}}/>)}</div>
 <p className="music-viz-hint">{ja?'すべてのドットパターンで同じ配色を使用します。アルバムアートから主な色を2〜3色抽出します。':'Shared by all Dots patterns. Album art sampler uses 2–3 dominant cover colors; missing covers use teal / blue.'}</p>
 {!draft&&<FocusGroup kind="row" className="music-actions"><FocusButton className="btn-secondary" focusKey="dot-palette-new" onSelect={()=>begin(false)}>{ja?'新しい配色':'New palette'}</FocusButton>{selected&&<><FocusButton className="btn-secondary" focusKey="dot-palette-edit" onSelect={()=>begin(true)}>{ja?'配色を編集':'Edit palette'}</FocusButton><ConfirmButton key={selected.id} className="btn-secondary" confirmLabel={ja?`${selected.name}を削除`:`Delete ${selected.name}`} onConfirm={()=>{try{setVisualizationSettings({customDotPalettes:s.customDotPalettes.filter(p=>p.id!==selected.id),dotPalette:'analogous'});setError('');returnFocusTo('dot-palette-new');}catch(e){setError(String(e));}}}>{ja?'配色を削除':'Delete palette'}</ConfirmButton></>}</FocusGroup>}
 {draft&&<section className="dot-palette-editor" aria-label={ja?'配色エディター':'Palette editor'}><h3>{draft.id?(ja?'配色を編集':'Edit palette'):(ja?'新しい配色':'New palette')}</h3><label>{ja?'配色名':'Palette name'}<FocusInput focusKey="dot-palette-name" value={draft.name} onChange={name=>setDraft({...draft,name})}/></label><ChoiceRow label={ja?'色の数':'Number of colors'} value={String(draft.count)} choices={[2,3,4].map(n=>({value:String(n),label:String(n)}))} onChange={value=>setDraft({...draft,count:Number(value)})}/>
 {draft.colors.slice(0,draft.count).map((hex,i)=><FocusGroup kind="row" key={i} className="dot-palette-color-row"><label>{ja?`色 ${i+1}`:`Color ${i+1}`}<ColorPicker value={hex} onChange={value=>color(i,value)}/></label><label>{ja?`色 ${i+1} のコード`:`Color ${i+1} hex`}<FocusInput value={hex} onChange={value=>color(i,value)}/></label></FocusGroup>)}
 <p className="music-viz-hint">{ja?'保存するまで配色は変更されません。':'Changes apply only when you save.'}</p><FocusGroup kind="row" className="music-actions"><FocusButton className="btn-secondary" onSelect={()=>{setDraft(null);setError('');returnFocusTo(selected?'dot-palette-edit':'dot-palette-new');}}>{ja?'キャンセル':'Cancel'}</FocusButton><FocusButton className="btn-secondary" onSelect={()=>{try{const value=paletteDraft(draft.name,draft.colors.slice(0,draft.count),s.customDotPalettes,draft.id??undefined),id=draft.id??`custom:${crypto.randomUUID()}`;const palette:CustomDotPalette={id,...value};setVisualizationSettings({dotPalette:id,customDotPalettes:[...s.customDotPalettes.filter(p=>p.id!==id),palette]});setDraft(null);setError('');returnFocusTo('dot-palette-new');}catch(e){setError(e instanceof Error?e.message:String(e));}}}>{ja?'配色を保存':'Save palette'}</FocusButton></FocusGroup></section>}
 {error&&<p role="alert" className="music-error">{error}</p>}
 </>;
}
