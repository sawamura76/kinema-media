import {test,expect} from '@playwright/test';
test('Rewind branding stays legible on desktop and handheld and preserves existing settings',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('kinemaMockMusic','1');localStorage.setItem('kinema.sidebar.collapsed','no');});
 await page.goto('/');await expect(page).toHaveTitle('Rewind:Replay Media Center');
 const brand=page.locator('.top-nav .brand');await expect(brand).toHaveAttribute('aria-label','Rewind:Replay Media Center');await expect(brand.locator('.brand-name')).toHaveText('Rewind:Replay');await expect(brand.locator('.brand-subtitle')).toHaveText('Media Center');await expect(brand.locator('.brand-colon')).toHaveCSS('color','rgb(255, 113, 91)');
 for(const width of [1280,854]){await page.setViewportSize({width,height:width===854?480:720});await expect(brand).toBeVisible();const box=(await brand.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThan(width);expect(await brand.locator('img').evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);await page.screenshot({path:`work/rewind-brand-${width}.png`});}
 const image=await page.request.get('/rewind-replay-brand.png');expect(image.ok()).toBe(true);expect(image.headers()['content-type']).toContain('image/png');expect(await page.evaluate(()=>localStorage.getItem('kinema.sidebar.collapsed'))).toBe('no');
});
