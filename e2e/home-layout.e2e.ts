import {test,expect} from '@playwright/test';
const nav=(page:import('@playwright/test').Page,name:string)=>page.locator('.top-nav').getByRole('button',{name,exact:true}).click();
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('kinemaMockMusic','1');localStorage.setItem('kinemaMockTitles','10');
  localStorage.setItem('kinemaMockGames',JSON.stringify(Array.from({length:7},(_,i)=>({id:i+1,title:`Game ${i+1}`,kind:'game',platform:'PC',target:`steam://rungameid/${i+1}`,arguments:[],working_directory:'',artwork:null}))));
 });await page.goto('/');
});
test('Home has only the requested rows, caps recent covers at five and opens full libraries',async({page})=>{
 await expect(page.locator('.hero')).toBeVisible();
 await expect(page.locator('.home .rail-heading')).toHaveText(['Continue watching','Continue playing','Recent playlists','Recently added movies','Recently added TV','Recently added music','Recently added Games']);
 const movies=page.getByRole('region',{name:'Recently added movies',exact:true});
 await expect(movies.locator('.card')).toHaveCount(5);await expect(movies.locator('.card-title')).toHaveText(['Extra Film 10','Extra Film 9','Extra Film 8','Extra Film 7','Extra Film 6']);
 await expect(movies.getByRole('button',{name:'See more',exact:true})).toBeVisible();
 const music=page.getByRole('region',{name:'Recently added music',exact:true});
 await expect(music.locator('.home-media-card strong')).toHaveText(['Second album','First album']);
 const games=page.getByRole('region',{name:'Recently added Games',exact:true});await expect(games.locator('.home-media-card strong')).toHaveText(['Game 7','Game 6','Game 5','Game 4','Game 3']);
 await page.screenshot({path:'work/home-recent-layout.png',fullPage:true});await music.scrollIntoViewIfNeeded();await page.screenshot({path:'work/home-recent-music-games.png'});
 await games.getByRole('button',{name:'Game 7 PC',exact:true}).click();expect(await page.evaluate(()=>localStorage.getItem('kinemaMockLaunchedGame'))).toBe('7');
 await music.getByRole('button',{name:'Second album Test artist',exact:true}).click();await expect(page.locator('.music-album-detail')).toContainText('Second album');
 await nav(page,'Home');await page.getByRole('button',{name:'See more music',exact:true}).click();await expect(page.locator('.sidebar-music')).toBeVisible();
 await nav(page,'Home');await page.getByRole('button',{name:'See more Games',exact:true}).click();await expect(page.locator('.games-grid .game-tile')).toHaveCount(7);
 await nav(page,'Home');await page.getByRole('region',{name:'Recently added movies',exact:true}).getByRole('button',{name:'See more',exact:true}).click();await expect(page.locator('.search-grid .card')).toHaveCount(11);
});
test('Movies and TV use four sorting buttons with no dropdown and keep separate choices',async({page})=>{
 await nav(page,'Movies');const sorting=page.locator('.video-sort-buttons');
 await expect(sorting.getByRole('button')).toHaveText(['A–Z','Date added','Genre','Year released']);
 await expect(page.getByRole('combobox')).toHaveCount(0);
 await sorting.getByRole('button',{name:'Year released',exact:true}).click();await expect(sorting.getByRole('button',{name:'Year released',exact:true})).toHaveAttribute('aria-pressed','true');
 await nav(page,'TV shows');await expect(sorting.getByRole('button',{name:'Date added',exact:true})).toHaveAttribute('aria-pressed','true');
 await sorting.getByRole('button',{name:'Genre',exact:true}).click();
 await nav(page,'Movies');await expect(sorting.getByRole('button',{name:'Year released',exact:true})).toHaveAttribute('aria-pressed','true');
 await nav(page,'TV shows');await expect(sorting.getByRole('button',{name:'Genre',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.setViewportSize({width:854,height:480});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'work/video-sort-buttons.png'});
});
