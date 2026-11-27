import {test,expect,type Page} from '@playwright/test';
const nav=(page:Page,name:string)=>page.locator('.top-nav').getByRole('button',{name,exact:true}).click();
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.setItem('kinemaMockMusic','1');localStorage.setItem('kinemaMockMusicFirstArtwork','C:/mock/first.jpg');localStorage.setItem('kinemaMockGames',JSON.stringify([{id:1,title:'One',kind:'game',platform:'PC',target:'steam://rungameid/1',arguments:[],working_directory:'',artwork:null},{id:2,title:'Two',kind:'game',platform:'PC',target:'steam://rungameid/2',arguments:[],working_directory:'',artwork:null}]));});await page.route('http://asset.localhost/**',(route)=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#406489"/></svg>'}));await page.goto('/');});
async function queue(page:Page){await nav(page,'Music');await page.getByRole('button',{name:'Album',exact:true}).click();await page.getByRole('button',{name:'First album Test artist',exact:true}).click();await page.getByRole('button',{name:'+ Queue',exact:true}).click();await nav(page,'Music');await page.getByRole('button',{name:'Queue (2)',exact:true}).click();}
async function save(page:Page,name:string){await page.getByRole('button',{name:'Save as',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Save queue as playlist',exact:true});await dialog.getByRole('textbox',{name:'Playlist name',exact:true}).fill(name);await dialog.getByRole('button',{name:'Save',exact:true}).click();await expect(dialog).toHaveCount(0);}
test('queue saves only on Save, survives restart, opens from sidebar and Home and plays in order',async({page})=>{
 await queue(page);await page.getByRole('button',{name:'Save as',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Save queue as playlist',exact:true});await dialog.getByRole('textbox',{name:'Playlist name',exact:true}).fill('Cancelled');await dialog.getByRole('button',{name:'Cancel',exact:true}).click();await expect(page.getByRole('button',{name:'Playlist: Cancelled',exact:true})).toHaveCount(0);
 await save(page,'Trip mix');await page.reload();await nav(page,'Music');await page.locator('.collection-sidebar').getByRole('button',{name:'Playlist: Trip mix',exact:true}).click();
 await expect(page.locator('.music-playlist-page h1')).toHaveText('Trip mix');await expect(page.locator('.music-playlist-cover>span')).toHaveCount(4);await expect(page.locator('.music-song-label strong')).toHaveText(['Song 1','Song 2']);
 await page.getByRole('button',{name:'▶ Play playlist',exact:true}).click();await expect(page.locator('.music-player')).toHaveAttribute('aria-busy','false');await expect(page.locator('.music-player')).toContainText('Song 1');
 await nav(page,'Home');await expect(page.locator('.home .rail-heading')).toHaveText(['Continue watching','Continue playing','Recent playlists','Recently added movies','Recently added TV','Recently added music','Recently added Games']);
 const recent=page.getByRole('region',{name:'Recent playlists',exact:true});await expect(recent.locator('.music-playlist-cover')).toHaveCount(1);await recent.getByRole('button',{name:'Trip mix 2 tracks',exact:true}).click();await expect(page.locator('.music-playlist-page h1')).toHaveText('Trip mix');
 await page.getByRole('button',{name:'← All playlists',exact:true}).click();await expect(page.locator('.music-playlist-page .library-view-tabs button')).toHaveText(['A–Z','Date created']);
 await page.screenshot({path:'work/music-playlist-library.png'});
});
test('Continue playing ranks successful launches and persists their frequency',async({page})=>{
 await nav(page,'Games');await page.getByRole('button',{name:'Launch Two',exact:true}).click();await page.getByRole('button',{name:'Launch One',exact:true}).click();await page.getByRole('button',{name:'Launch Two',exact:true}).click();await nav(page,'Home');
 const row=page.getByRole('region',{name:'Continue playing',exact:true});await expect(row.locator('.home-media-card strong')).toHaveText(['Two','One']);await expect(row.locator('.home-media-card>span:last-child')).toHaveText(['2 launches','1 launch']);
 await page.reload();await expect(row.locator('.home-media-card strong')).toHaveText(['Two','One']);
});
test('genre sorting makes separate titled grids with working card selection',async({page})=>{
 await nav(page,'TV shows');await page.getByRole('button',{name:'Genre',exact:true}).click();await expect(page.locator('.video-genre-groups h2')).toHaveText(['Comedy','Drama']);await expect(page.locator('.video-genre-groups .card')).toHaveCount(2);await page.locator('.video-genre-groups .card').first().focus();await page.keyboard.press('ArrowDown');await expect(page.locator('.video-genre-groups .card').last()).toHaveClass(/focused/);await page.keyboard.press('ArrowUp');await expect(page.locator('.video-genre-groups .card').first()).toHaveClass(/focused/);await page.screenshot({path:'work/video-genre-breaks.png'});await page.locator('.video-genre-groups .card').last().click();await expect(page.locator('.detail')).toBeVisible();
});

test('playlist tiles sort by name or creation date and deleting leaves files untouched',async({page})=>{
 await page.evaluate(()=>localStorage.setItem('kinemaMockMusicSavedState',JSON.stringify([['music_playlists_v1',JSON.stringify([{id:'a',name:'Alpha',createdAt:1,paths:['C:/Music/Song 1.flac']},{id:'z',name:'Zulu',createdAt:2,paths:['C:/Music/Song 2.flac']}])]])));
 await page.reload();await nav(page,'Music');await page.getByRole('button',{name:'All playlists (2)',exact:true}).click();
 const titles=page.locator('.music-playlist-page .music-album-tile strong');await expect(titles).toHaveText(['Zulu','Alpha']);
 await page.getByRole('button',{name:'A–Z',exact:true}).click();await expect(titles).toHaveText(['Alpha','Zulu']);
 await page.getByRole('button',{name:'Open playlist: Alpha',exact:true}).click();await page.getByRole('button',{name:'Delete playlist',exact:true}).click();await page.getByRole('button',{name:'Delete this playlist',exact:true}).click();await expect(titles).toHaveText(['Zulu']);
 await page.getByRole('button',{name:'← Music',exact:true}).click();await page.getByRole('button',{name:'Album',exact:true}).click();await expect(page.getByRole('button',{name:'First album Test artist',exact:true})).toBeVisible();
});

test('Save updates the queue source and Save as creates and selects a separate playlist',async({page})=>{
 await queue(page);await save(page,'Original');await page.getByRole('button',{name:'Playlist: Original',exact:true}).click();await page.getByRole('button',{name:'▶ Play playlist',exact:true}).click();
 const addAlbum=async(name:string,count:number)=>{await nav(page,'Music');await page.getByRole('button',{name:'Album',exact:true}).click();await page.getByRole('button',{name,exact:true}).click();await page.getByRole('button',{name:'+ Queue',exact:true}).click();await nav(page,'Music');if(!await page.getByRole('region',{name:'Music queue',exact:true}).isVisible())await page.getByRole('button',{name:`Queue (${count})`,exact:true}).click();};
 await addAlbum('Second album Test artist',3);await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('status')).toContainText('Saved playlist: Original');await expect(page.getByRole('dialog')).toHaveCount(0);
 const saved=()=>page.evaluate(()=>{const entries=JSON.parse(localStorage.getItem('kinemaMockMusicSavedState')??'[]') as [string,string][];return JSON.parse(entries.find(([key])=>key==='music_playlists_v1')![1]) as {name:string;paths:string[]}[];});
 await expect.poll(async()=>(await saved()).map((item)=>[item.name,item.paths.length])).toEqual([['Original',3]]);
 await save(page,'Copy');await addAlbum('First album Test artist',5);await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect.poll(async()=>(await saved()).map((item)=>[item.name,item.paths.length])).toEqual([['Original',3],['Copy',5]]);
 await expect(page.locator('.music-player')).toContainText('Song 1');
});
test('Manage playlists renames only on Save name and deletes with confirmation',async({page})=>{
 await queue(page);await save(page,'Original');await page.getByRole('button',{name:'All playlists (1)',exact:true}).click();await page.getByRole('button',{name:'Manage playlists',exact:true}).click();
 const row=page.locator('.playlist-manager-row');await row.getByRole('button',{name:'Rename',exact:true}).click();await row.getByRole('textbox',{name:'Playlist name',exact:true}).fill('Discard');await row.getByRole('button',{name:'Cancel',exact:true}).click();await expect(row.getByRole('button',{name:'Original',exact:true})).toBeVisible();
 await row.getByRole('button',{name:'Rename',exact:true}).click();await row.getByRole('textbox',{name:'Playlist name',exact:true}).fill('Renamed');await row.getByRole('button',{name:'Save name',exact:true}).click();await expect(row.getByRole('button',{name:'Renamed',exact:true})).toBeVisible();await page.screenshot({path:'work/manage-music-playlists.png'});
 await row.getByRole('button',{name:'Delete',exact:true}).click();await expect(row).toHaveCount(1);await row.getByRole('button',{name:'Delete Renamed',exact:true}).click();await expect(row).toHaveCount(0);await page.reload();await nav(page,'Music');await expect(page.getByRole('button',{name:'All playlists (0)',exact:true})).toBeVisible();
});

test('collection random-play checkbox persists and shuffles the entire collection despite search',async({page})=>{
 await nav(page,'Music');await expect(page.getByRole('button',{name:'Shuffle collection',exact:true})).toHaveCount(0);
 await nav(page,'Settings');await page.getByRole('navigation',{name:'Settings sections'}).getByRole('button',{name:'Library',exact:true}).click();
 const toggle=page.getByRole('checkbox',{name:'Allow full collection random play',exact:true});await expect(toggle).not.toBeChecked();await toggle.click();await expect(toggle).toBeChecked();
 await page.reload();await nav(page,'Settings');await page.getByRole('navigation',{name:'Settings sections'}).getByRole('button',{name:'Library',exact:true}).click();await expect(toggle).toBeChecked();
 await nav(page,'Music');await page.getByRole('button',{name:'Search music',exact:true}).click();await page.getByRole('searchbox').fill('Song 1');
 await page.getByRole('button',{name:'Shuffle collection',exact:true}).click();await expect(page.locator('.music-player')).toHaveAttribute('aria-busy','false');await page.getByRole('button',{name:'Queue (3)',exact:true}).click();await expect(page.locator('.music-song')).toHaveCount(3);
 await nav(page,'Settings');await page.getByRole('navigation',{name:'Settings sections'}).getByRole('button',{name:'Library',exact:true}).click();await toggle.click();await expect(toggle).not.toBeChecked();await nav(page,'Music');await expect(page.getByRole('button',{name:'Shuffle collection',exact:true})).toHaveCount(0);
});
