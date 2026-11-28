import FavoriteButton from './FavoriteButton';
import {useMusicFavorites,artistFavoriteKey} from './favorites';
import {musicPathKey} from './path';
import LibraryHeader from '../ui/LibraryHeader';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { useArtistArt } from './artistArt';
import FocusButton from '../ui/FocusButton';
import FocusGroup from '../ui/FocusGroup';
import TileGrid from '../ui/TileGrid';
import { useLanding } from '../ui/focusStore';
import { focusTo, returnFocusTo } from '../ui/focus';
import { stopGlide } from '../ui/focusScroll';
import { getMusicLibrary, saveCollectionPreferences, MUSIC_LIBRARY_CHANGED, type MusicLibrary, type MusicTrack, type MusicSort } from './api';
import { albumsOf, clock, folderMp3s, isMp3, type Album } from './model';
import type { MusicPlayer } from './useMusicPlayer';
import Cover from './Cover';
import MusicQueuePanel from './MusicQueuePanel';
import {toggleMusicQueue,useMusicQueueOpen} from './queuePanelState';
import {useCollectionRandomPlay} from './collectionPlayback';
import MusicTagEditor, { type TagEditorMode } from './MusicTagEditor';
import { musicSearchText, useMusicLanguage } from './language';
import CollectionLayout from '../ui/CollectionLayout';
import LibraryIcon from '../ui/LibraryIcon';
import FocusInput from '../ui/FocusInput';
import { MUSIC_SORTS, sortTracks, sortAlbums, groupAlbums } from './sorting';
import { setMusicCollection, useMusicCollection } from './collectionSelection';
import { saveCollectionSort, useCollectionSort } from './collectionSort';
import './music.css';
import {useMusicPlaylists} from './playlists';
import SavePlaylistButton from './SavePlaylistButton';
import PlaylistLibrary from './PlaylistLibrary';

type Tab = 'Artists' | 'Albums' | 'Songs' | 'Queue';
type MusicPageProps={ player: MusicPlayer; initialTab?: Tab; initialAlbumTrackId?: number; initialPlaylistId?: string; onManage: () => void };
export default function MusicPage(props:MusicPageProps){
 const queueOpen=useMusicQueueOpen(),[navHeight,setNavHeight]=useState(()=>document.querySelector('.top-nav')?.getBoundingClientRect().height??64);
 useLayoutEffect(()=>{const nav=document.querySelector('.top-nav');if(!nav)return;const observer=new ResizeObserver(()=>setNavHeight(nav.getBoundingClientRect().height));observer.observe(nav);return()=>observer.disconnect();},[]);
 return <div className="music-page-shell" style={{'--music-nav-height':`${navHeight}px`} as CSSProperties}><MusicPageContent {...props}/>{queueOpen&&<MusicQueuePanel player={props.player}/>}</div>;
}
function MusicPageContent({ player, initialTab = 'Artists', initialAlbumTrackId, initialPlaylistId, onManage }: MusicPageProps) {
  const { language, t } = useMusicLanguage();
  const queueOpen=useMusicQueueOpen();
  const playlists=useMusicPlaylists();
  const favorites=useMusicFavorites(),[favoritesOnly,setFavoritesOnly]=useState(false);
  const favoriteKeys=useMemo(()=>new Set(favorites.map(x=>JSON.stringify([x.kind,x.key]))),[favorites]);
  const isFavorite=(kind:string,key:string)=>favoriteKeys.has(JSON.stringify([kind,key]));
  const [playlistView,setPlaylistView]=useState<string|null>(initialPlaylistId??null);
  const [library, setLibrary] = useState<MusicLibrary>({ roots: [], tracks: [] });
  const collectionId = useMusicCollection();
  const collections = useMemo(() => library.collections ?? [{ id: 1, name: 'Music' }], [library.collections]);
  const selectedCollection = collectionId === 0 || collections.some((item) => item.id === collectionId) ? collectionId : 1;
  const sort = useCollectionSort(selectedCollection, collections.find((item) => item.id === selectedCollection)?.default_sort ?? 'artist');
  const collectionRandom=useCollectionRandomPlay(selectedCollection);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sorting, setSorting] = useState(false);
  const [album, setAlbum] = useState<Album | null>(null);
  const [tagEditor, setTagEditor] = useState<TagEditorMode | null>(null);
  const [tagNotice, setTagNotice] = useState('');
  const [savedTrackId, setSavedTrackId] = useState<number | null>(null);
  const [artist, setArtist] = useState<string | null>(null);
  const detailArrival=useRef(false);
  useLayoutEffect(()=>{
    if(!detailArrival.current)return;
    detailArrival.current=false;
    const page=document.querySelector('.music-detail-page')?.closest<HTMLElement>('.browse');
    if(page){stopGlide(page);page.scrollTop=0;}
    focusTo(album ? 'music-album-play' : 'music-detail-back');
  },[artist,album]);
  const local = useRef({ current: { tab, album, artist }, past: [] as { tab: Tab; album: Album | null; artist: string | null }[], future: [] as { tab: Tab; album: Album | null; artist: string | null }[] });
  useEffect(() => { local.current.current = { tab, album, artist }; }, [tab, album, artist]);
  const visit = (next: { tab: Tab; album: Album | null; artist: string | null }) => {
    if (tab === next.tab && album?.key === next.album?.key && artist === next.artist) return;
    setPlaylistView(null);
    setSavedTrackId(null);
    setTagNotice('');
    local.current.past.push({ tab, album, artist }); local.current.future = [];
    if(next.album || next.artist) {detailArrival.current=true;returnFocusTo(next.album ? 'music-album-play' : 'music-detail-back',0);}
    setTab(next.tab); setAlbum(next.album); setArtist(next.artist);
    window.dispatchEvent(new Event('kinema-local-navigation'));
  };
  const back = useCallback(() => {
    const current=local.current.current;
    if(!current.album && !current.artist)return;
    returnFocusTo(current.album ? `music:album:${current.album.key}` : `music:artist:${current.artist}`);
    const next={tab:current.album ? current.tab : 'Artists' as Tab,album:null,artist:current.album ? current.artist : null};
    local.current.past.push(current);local.current.future=[];
    setSavedTrackId(null);
    setTagNotice('');
    setTab(next.tab);setAlbum(null);setArtist(next.artist);
    window.dispatchEvent(new Event('kinema-local-navigation'));
  },[]);
  useEffect(()=>{
    if(!album && !artist)return;
    const key=(event:KeyboardEvent)=>{
      if(!['Escape','Backspace','BrowserBack'].includes(event.key) || document.querySelector('.floating-player,.music-queue-panel,[role="dialog"]'))return;
      event.preventDefault();event.stopImmediatePropagation();back();
    };
    window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true);
  },[album,artist,back]);
  useEffect(() => {
    const move = (event: Event) => {
      const direction = (event as CustomEvent<string>).detail;
      const history = local.current;
      const source = direction === 'back' ? history.past : history.future;
      if (document.querySelector('.music-tag-editor')) {
        event.preventDefault();
        return;
      }
      const next = source.pop(); if (!next) return;
      event.preventDefault();
      (direction === 'back' ? history.future : history.past).push(history.current);
      setSavedTrackId(null);
      setTagNotice('');
      setTab(next.tab); setAlbum(next.album); setArtist(next.artist);
    };
    window.addEventListener('kinema-mouse-navigation', move);
    return () => window.removeEventListener('kinema-mouse-navigation', move);
  }, []);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const chooseCollection = (id: number) => {
    setFavoritesOnly(false);
    setPlaylistView(null);
    setMusicCollection(id);
    setTab('Artists');
    setAlbum(null);
    setArtist(null);
    setQuery('');
    setSavedTrackId(null);
    setTagNotice('');
    local.current.past = [];
    local.current.future = [];
  };

  const openedAlbum = useRef<number | undefined>(undefined);
  useEffect(() => {
    let live = true, request = 0;
    const refresh = () => {
      const token = ++request;
      void getMusicLibrary().then((data) => { if (live && token === request) { setLibrary(data); setError('');
        if (initialAlbumTrackId !== undefined && openedAlbum.current !== initialAlbumTrackId) {
          const found = albumsOf(data.tracks).find((item) => item.tracks.some((track) => track.id === initialAlbumTrackId));
          if (found) {
            openedAlbum.current = initialAlbumTrackId;
            detailArrival.current = true; returnFocusTo('music-album-play', 0);
            setAlbum(found); setArtist(null);
          }
        } } }).catch((e) => { if (live && token === request) setError(String(e)); });
    };
    refresh();
    window.addEventListener(MUSIC_LIBRARY_CHANGED, refresh);
    return () => { live = false; window.removeEventListener(MUSIC_LIBRARY_CHANGED, refresh); };
  }, [initialAlbumTrackId]);
  const available = useMemo(() => {
    const ids = selectedCollection !== 0 && library.collection_tracks
      ? new Set(library.collection_tracks.filter((item) => item.collection_id === selectedCollection).map((item) => item.track_id))
      : null;
    return library.tracks.filter((track) => !track.missing && (ids ? ids.has(track.id) : selectedCollection === 0 || selectedCollection === 1));
  }, [library.tracks, library.collection_tracks, selectedCollection]);
  useLanding(playlistView!==null ? 'music-results' : album ? 'music-album-play' : artist ? 'music-detail-back' : available.length || tab === 'Queue' ? 'music-results' : 'music:sort:artist');
  const filtered = useMemo(() => {
    const needle = musicSearchText(query.trim());
    return sortTracks(available.filter((track) => artist ? track.album_artist.normalize('NFC').toLowerCase()===artist.normalize('NFC').toLowerCase() : !needle || musicSearchText(`${track.title} ${track.artist} ${track.album} ${track.album_artist}`).includes(needle)), sort);
  }, [available, query, artist, sort]);
  const albums = useMemo(() => sortAlbums(albumsOf(filtered), sort), [filtered, sort]);
  const artists = useMemo(() => [...new Set(filtered.map((t) => t.album_artist))], [filtered]);
  const allAlbums = useMemo(() => albumsOf(available), [available]);
  const shownAlbum = album ? (
    allAlbums.find((item) => savedTrackId !== null && item.tracks.some((track) => track.id === savedTrackId))
      ?? allAlbums.find((item) => item.key === album.key) ?? album
  ) : null;
  const songs = shownAlbum?.tracks ?? filtered;
  const view: Tab = tab === 'Queue' ? 'Queue' : sort === 'artist' ? 'Artists' : sort === 'title' ? 'Songs' : 'Albums';
  const albumGroups = groupAlbums(albums, sort, language === 'ja');
  const artistName = shownAlbum?.artist || artist || null;
  const { art } = useArtistArt(artistName);
  const albumsByArtist = useMemo(() => {
    const result = new Map<string, Album[]>();
    for (const item of allAlbums) {
      const key = item.artist.normalize('NFC').toLocaleLowerCase();
      const group = result.get(key) ?? []; group.push(item); result.set(key,group);
    }
    return result;
  }, [allAlbums]);
  const firstTrackByArtist = useMemo(() => {
    const result = new Map<string, MusicTrack>();
    for (const item of filtered) if (!result.has(item.album_artist)) result.set(item.album_artist,item);
    return result;
  }, [filtered]);
  const sidebarItems = useMemo(() => [{ id: 0, name: language === 'ja' ? 'すべての音楽' : 'All music', count: library.tracks.filter((track) => !track.missing).length }, ...collections.map((collection) => {
    const ids = library.collection_tracks ? new Set(library.collection_tracks.filter((item) => item.collection_id === collection.id).map((item) => item.track_id)) : null;
    return { id: collection.id, name: collection.name, count: library.tracks.filter((track) => !track.missing && (ids ? ids.has(track.id) : collection.id === 1)).length };
  })], [library.tracks, library.collection_tracks, collections, language]);

  const albumTiles=(items: Album[],detail=false) => <TileGrid className="music-album-grid" count={items.length}>{items.map((a)=><FocusGroup kind="row" className="music-favorite-tile" key={a.key}><FocusButton focusKey={`music:album:${a.key}`} className="music-album-tile" label={`${a.title} ${a.artist}`} onSelect={()=>visit({tab,album:a,artist})}><div className="music-album-art"><Cover key={a.artwork} path={a.artwork} label={a.title}/></div><strong>{a.title}</strong><span>{detail ? t('albumTracks',{n:a.tracks.length}) : a.artist}</span></FocusButton><FavoriteButton kind="album" itemKey={a.key} name={a.title}/></FocusGroup>)}</TileGrid>;
  const playlistSection=(close:()=>void)=><><h2 className="collection-section-heading">{language==='ja'?'お気に入り':'Favorites'}</h2><FocusButton focusKey="music-favorites" className={'collection-sidebar-item'+(favoritesOnly?' selected':'')} pressed={favoritesOnly} onSelect={()=>{chooseCollection(0);setFavoritesOnly(true);close();}}><span aria-hidden="true">♥</span> {language==='ja'?'Favorites':'Favorites'} ({favorites.length})</FocusButton><h2 className="collection-section-heading">Playlists</h2><FocusButton focusKey="music-playlists-all" className="collection-sidebar-item" pressed={playlistView==='all'} onSelect={()=>{setAlbum(null);setArtist(null);setFavoritesOnly(false);setPlaylistView('all');close();}}>All playlists ({playlists.length})</FocusButton>{playlists.map((item)=><FocusButton key={item.id} className="collection-sidebar-item" pressed={playlistView===item.id} label={`Playlist: ${item.name}`} onSelect={()=>{setAlbum(null);setArtist(null);setFavoritesOnly(false);setPlaylistView(item.id);close();}}>{item.name}</FocusButton>)}</>;
  const hasRoots = library.roots.some((root) => selectedCollection === 0 || (root.collection_id ?? 1) === selectedCollection);
  const collectionName = collections.find((item) => item.id === selectedCollection)?.name;
  const selectedName = favoritesOnly ? (language==='ja'?'お気に入り':'Favorites') : selectedCollection === 0 || selectedCollection === 1 && collectionName === 'Music' ? t('music') : collectionName ?? t('music');
  const summary = favoritesOnly ? `${favorites.length} ${language==='ja'?'件のお気に入り':'favorites'}` : view === 'Artists' ? `${artists.length} ${t('Artists').toLowerCase()}` : view === 'Albums' ? `${albums.length} ${t('Albums').toLowerCase()}` : `${view === 'Queue' ? player.queue.length : filtered.length} ${t('Songs').toLowerCase()}`;
  const chooseSort = async (value: MusicSort) => {
    if (sorting) return;
    setSorting(true); setError('');
    try {
      if (selectedCollection === 0) saveCollectionSort(0, value);
      else {
        const collection = collections.find((item) => item.id === selectedCollection);
        if (!collection) return;
        await saveCollectionPreferences({ ...collection, default_sort: value });
        setLibrary((current) => ({ ...current, collections: current.collections?.map((item) => item.id === selectedCollection ? { ...item, default_sort: value } : item) }));
        window.dispatchEvent(new Event(MUSIC_LIBRARY_CHANGED));
      }
      visit({tab:'Artists',album:null,artist:null});setPlaylistView(null);
    } catch (reason) { setError(String(reason)); }
    finally { setSorting(false); }
  };
  const musicToolbar=(toggle?:React.ReactNode)=><LibraryHeader><FocusGroup kind="row" className="library-toolbar">
      {(shownAlbum||artist)&&<FocusButton focusKey="music-detail-back" className="music-detail-back" stickyTop onSelect={back}>{t('back')}</FocusButton>}
      {toggle}
      <div className="library-title">{shownAlbum||artist?<strong className="music-toolbar-title">{selectedName}</strong>:<h1>{view==='Queue'?t('Queue'):selectedName}</h1>}<span className="muted">{summary}</span></div>
      {collectionRandom&&view!=='Queue'&&<FocusButton disabled={!available.length} onSelect={()=>player.play(available,0,true)}>{language==='ja'?'コレクションをシャッフル':'Shuffle collection'}</FocusButton>}
      {!favoritesOnly&&<FocusGroup kind="row" className="library-view-tabs" aria-label={language === 'ja' ? '音楽の表示' : 'Browse music by'} current={'music:sort:' + sort}>
        {MUSIC_SORTS.map((item) => <FocusButton key={item.value} focusKey={'music:sort:' + item.value} disabled={sorting} pressed={view !== 'Queue' && sort === item.value} className={view !== 'Queue' && sort === item.value ? 'active' : ''} onSelect={() => void chooseSort(item.value)}>{language === 'ja' ? item.ja : item.label}</FocusButton>)}
      </FocusGroup>}
      <FocusButton className="library-icon-button" label={t('search')} expanded={searchOpen} onSelect={() => {
        if(shownAlbum||artist)visit({tab:'Artists',album:null,artist:null});
        setSearchOpen(!searchOpen);
        if (searchOpen) setQuery('');
        else requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.sidebar-music .library-search input')?.focus());
      }}><LibraryIcon name={searchOpen ? 'close' : 'search'} /></FocusButton>
      <FocusButton focusKey="music:tab:Queue" className="library-queue music-queue-trigger" expanded={queueOpen} controls="music-queue-panel" onSelect={toggleMusicQueue}>{t('Queue')} ({player.queue.length}) <LibraryIcon name="menu" /></FocusButton>
    </FocusGroup></LibraryHeader>;
  if(playlistView!==null)return <CollectionLayout scope="music" items={sidebarItems} selected={-1} initialSidebarFocus="music-playlists-all" onSelect={chooseCollection} onManage={onManage} mainFocus="music-results" extraSection={playlistSection}>{(toggle)=><PlaylistLibrary selected={playlistView} onSelect={setPlaylistView} onClose={()=>setPlaylistView(null)} toggle={toggle} tracks={library.tracks} player={player} renderTracks={(tracks,playlistId)=><SongList tracks={tracks} player={player} playlistId={playlistId}/>} />}</CollectionLayout>;
  if(shownAlbum) {
    const mp3s = shownAlbum.tracks.filter(isMp3);
    const folderTracks = tagEditor ? folderMp3s(mp3s, available) : [];
    const years=[...new Set(shownAlbum.tracks.map((track)=>track.year).filter((year):year is number=>year!==null && year>0))];
    const genres=[...new Set(shownAlbum.tracks.map((track)=>track.genre).filter(Boolean))];
    const total=Math.floor(shownAlbum.tracks.reduce((sum,track)=>sum+Math.max(0,track.duration),0));
    const metadata=[years.length===1 ? String(years[0]) : null,genres.slice(0,2).join(' / '),t('albumTracks',{n:shownAlbum.tracks.length}),t('albumDuration',{minutes:Math.floor(total/60),seconds:total%60})].filter(Boolean);
    return <main className="music-page music-detail-page music-album-detail" lang={language}>
      <DetailBackdrop path={shownAlbum.artwork}/>
      {musicToolbar()}
      {error && <p role="alert" className="music-error">{error}</p>}
      <section className="music-detail-hero music-album-heading">
        <div className="music-detail-image music-album-art"><Cover key={shownAlbum.artwork} path={shownAlbum.artwork} label={shownAlbum.title}/></div>
        <div className="music-detail-info"><h1>{shownAlbum.title}</h1>
          <p className="music-detail-artist-name">{shownAlbum.artist}</p>
          <p className="music-detail-metadata">{metadata.map((value,index)=><span key={index}>{value}</span>)}</p>
          <PlayActions tracks={songs} player={player} playFocusKey="music-album-play" favorite={<FavoriteButton kind="album" itemKey={shownAlbum.key} name={shownAlbum.title}/>}/>
          {mp3s.length > 0 && (
            <FocusGroup kind="row" className="music-actions music-tag-actions">
              <FocusButton onSelect={() => setTagEditor('auto')}>{t('tagMatch')}</FocusButton>
              <FocusButton onSelect={() => setTagEditor('manual')}>{t('tagManual')}</FocusButton>
              <FocusButton onSelect={() => setTagEditor('edit')}>{t('tagEdit')}</FocusButton>
            </FocusGroup>
          )}
          {tagNotice && <p role="status">{tagNotice}</p>}
        </div>
      </section>
      <section className="music-detail-tracks"><h2>{t('tracks')}</h2><SongList tracks={songs} player={player}/></section>
      {tagEditor && mp3s.length > 0 && (
        <MusicTagEditor
          tracks={mp3s}
          extraTracks={folderTracks}
          mode={tagEditor}
          onClose={() => setTagEditor(null)}
          onSaved={(id, warning) => {
            setSavedTrackId(id);
            setTagEditor(null);
            setTagNotice(warning ? t('tagSavedWarning', { warning }) : t('tagSaved'));
            window.dispatchEvent(new Event(MUSIC_LIBRARY_CHANGED));
          }}
        />
      )}
    </main>;
  }
  if(artist) {
    const image=art?.thumb || albums[0]?.artwork || null;
    const biography=language==='ja' ? art?.biography_ja || art?.biography_en : art?.biography_en;
    return <main className="music-page music-detail-page music-artist-detail" lang={language}>
      <DetailBackdrop path={art?.background || art?.thumb || albums[0]?.artwork || null}/>
      {musicToolbar()}
      {error && <p role="alert" className="music-error">{error}</p>}
      <section className="music-detail-hero">
        <div className="music-detail-image"><Cover key={image} path={image} label={artist}/></div>
        <div className="music-detail-info"><h1>{artist}</h1><FavoriteButton kind="artist" itemKey={artistFavoriteKey(artist)} name={artist}/><Biography key={artist} text={biography}/>{art?.biography_url && biography===art.biography_en && <p className="music-bio-credit">Wikipedia · <a href={art.biography_url} target="_blank" rel="noreferrer">Source</a> · CC BY-SA</p>}</div>
      </section>
      <section className="music-detail-albums"><h2>{t('Albums')}</h2>{albumTiles(albums,true)}</section>
    </main>;
  }
  const artistTiles = (names: string[]) => <TileGrid className="music-artist-list music-album-grid" count={names.length}>{names.map((name) => {
    const artistAlbums = albumsByArtist.get(name.normalize('NFC').toLocaleLowerCase()) ?? [];
    return <FocusGroup kind="row" className="music-favorite-tile" key={name}><FocusButton focusKey={`music:artist:${name}`} className="music-album-tile" onSelect={() => visit({ tab, album: null, artist: name })}><div className="music-album-art"><Cover path={artistAlbums[0]?.artwork ?? null} label={name} /></div><strong>{name}</strong><span>{t('artistAlbums', { n: artistAlbums.length })}</span></FocusButton><FavoriteButton kind="artist" itemKey={artistFavoriteKey(name)} name={name}/></FocusGroup>;
  })}</TileGrid>;
  const artistGroups = groupMusicItems(artists, sort, (name) => firstTrackByArtist.get(name), language === 'ja');
  const songGroups = groupMusicItems(filtered, sort, (track) => track, language === 'ja');
  return <CollectionLayout scope="music" items={sidebarItems} selected={favoritesOnly?-2:selectedCollection} initialSidebarFocus={favoritesOnly?'music-favorites':undefined} onSelect={chooseCollection} onManage={onManage} mainFocus="music-results" extraSection={playlistSection}>{(toggle) => <main className="music-page sidebar-music" lang={language}>
    {musicToolbar(toggle)}
    {(searchOpen || query) && view !== 'Queue' && <label className="library-search music-search">{t('search')}<FocusInput type="search" value={query} placeholder={t('searchHint')} onChange={setQuery} /></label>}
    {error && <p role="alert" className="music-error">{error}</p>}
    {!hasRoots && view !== 'Queue' && <section className="music-empty"><h2>{t('emptyTitle')}</h2><p>{t('empty')}</p></section>}
    <FocusGroup kind="list" focusKey="music-results" focusable={view === 'Queue' || filtered.length > 0} className="library-results">
      {favoritesOnly ? <section className="music-favorites-list"><h2>{language==='ja'?'アーティスト':'Artists'}</h2>{artistTiles(artists.filter(name=>isFavorite('artist',artistFavoriteKey(name))))}<h2>{t('Albums')}</h2>{albumTiles(albums.filter(a=>isFavorite('album',a.key)))}<h2>{t('Songs')}</h2><PlayActions tracks={filtered.filter(track=>isFavorite('song',musicPathKey(track.path)))} player={player}/><SongList tracks={filtered.filter(track=>isFavorite('song',musicPathKey(track.path)))} player={player}/>{!favorites.length&&<p className="muted">{language==='ja'?'ハートを選んでお気に入りに追加します。':'Choose a heart beside an artist, album or song to add it here.'}</p>}</section> : view === 'Queue' ? <section><FocusGroup kind="row" className="music-actions"><SavePlaylistButton player={player}/><FocusButton onSelect={player.shuffleQueue}>{t('shuffleQueue')}</FocusButton><FocusButton onSelect={player.cycleRepeat}>{t('repeat')}: {t(player.repeat)}</FocusButton></FocusGroup>{!player.queue.length && <p>{t('emptyQueue')}</p>}<SongList tracks={player.queue} player={player} queue /></section>
        : view === 'Songs' ? <section><PlayActions tracks={filtered} player={player} />{songGroups.map((group) => <section className="music-library-group" key={group.label + group.start}>{group.label && <h2>{group.label}</h2>}<SongList tracks={group.items} player={player} playbackTracks={filtered} startIndex={group.start} /></section>)}</section>
        : view === 'Artists' ? <>{artistGroups.map((group) => <section className="music-library-group" key={group.label + group.start}>{group.label && <h2>{group.label}</h2>}{artistTiles(group.items)}</section>)}</>
        : <section>{albumGroups.map((group) => <section className="music-library-group" key={group.label || 'all'}>{group.label && <h2>{group.label}</h2>}{albumTiles(group.albums)}</section>)}</section>}
      {hasRoots && !available.length && <p>{t('noSongs')}</p>}
    </FocusGroup>
  </main>}</CollectionLayout>;

}

function DetailBackdrop({path}:{path:string|null}) {
  return <div className="music-detail-backdrop music-artist-backdrop" aria-hidden="true">{path && <img src={convertFileSrc(path)} alt=""/>}<div className="music-detail-scrim"/></div>;
}
function Biography({text}:{text?:string|null}) {
  const {t}=useMusicLanguage();const [expanded,setExpanded]=useState(false);
  if(!text)return <p className="music-detail-bio music-bio-empty">{t('biographyUnavailable')}</p>;
  const long=text.length>550;
  const shown=long && !expanded ? text.slice(0,550).replace(/\s+\S*$/,'')+'…' : text;
  return <><p className="music-detail-bio">{shown}</p>{long && <FocusButton className="music-bio-more" onSelect={()=>setExpanded(!expanded)}>{t(expanded ? 'readLess':'readMore')}</FocusButton>}</>;
}

function PlayActions({ tracks, player, playFocusKey, favorite }: { tracks: MusicTrack[]; player: MusicPlayer; playFocusKey?: string; favorite?:React.ReactNode }) {
  const { t } = useMusicLanguage();
  return <FocusGroup kind="row" className="music-actions"><FocusButton focusKey={playFocusKey} disabled={!tracks.length} onSelect={() => player.play(tracks)}>▶ {t('play')}</FocusButton><FocusButton disabled={!tracks.length} onSelect={() => player.play(tracks, 0, true)}>{t('shuffle')}</FocusButton><FocusButton disabled={!tracks.length} onSelect={() => player.add(tracks)}>{t('addQueue')}</FocusButton>{favorite}</FocusGroup>;
}
function SongList({ tracks, player, queue = false, playbackTracks, startIndex = 0, playlistId }: { tracks: MusicTrack[]; player: MusicPlayer; queue?: boolean; playbackTracks?: MusicTrack[]; startIndex?: number; playlistId?: string }) {
  const { t } = useMusicLanguage();
  return <FocusGroup kind="list" className="music-song-list">{tracks.map((track, index) => <FocusGroup kind="row" key={`${track.id}:${index}`} className={`music-song ${player.active && player.track?.id === track.id ? 'playing' : ''}`}>
    <FocusButton focusKey={`music:${queue ? 'queue' : 'song'}:${track.id}:${index}`} className="music-song-main" onSelect={() => queue ? player.jump(index) : player.play(playbackTracks ?? tracks, startIndex + index, false, playlistId)}><span className="music-song-number">{queue ? index + 1 : track.track || startIndex + index + 1}</span><span className="music-song-label"><strong>{track.title}</strong><small>{track.artist} · {track.album}</small></span><span>{clock(track.duration)}</span></FocusButton>
    <FavoriteButton kind="song" itemKey={musicPathKey(track.path)} name={track.title}/>
    <FocusButton label={t(queue ? 'removeSong' : 'addSong', { title: track.title })} onSelect={() => queue ? player.remove(index) : player.add([track])}>{t(queue ? 'remove' : 'addQueue')}</FocusButton>
  </FocusGroup>)}</FocusGroup>;
}


function groupMusicItems<T>(items: T[], sort: MusicSort, trackOf: (item: T) => MusicTrack | undefined, japanese: boolean) {
  if (sort !== 'year' && sort !== 'genre') return [{ label: '', items, start: 0 }];
  const groups: { label: string; items: T[]; start: number }[] = [];
  items.forEach((item, index) => {
    const track = trackOf(item);
    const label = sort === 'year' ? track?.year ? String(track.year) : japanese ? '年不明' : 'Unknown year' : track?.genre.trim() || (japanese ? 'ジャンル不明' : 'Unknown genre');
    const previous = groups[groups.length - 1];
    if (previous?.label.toLowerCase() === label.toLowerCase()) previous.items.push(item); else groups.push({ label, items: [item], start: index });
  });
  return groups;
}
