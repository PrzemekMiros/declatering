const { chromium } = require('C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];const failed=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.url()+': '+r.status())});
await page.goto('http://localhost:4321');await page.evaluate(()=>document.fonts.ready);
await page.locator('img[loading="lazy"]').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
await page.screenshot({path:'home-desktop.png',fullPage:true});
console.log(await page.evaluate(()=>({title:document.title,sections:document.querySelectorAll('main section').length,carousel:document.querySelectorAll('[data-gallery]').length,brokenImages:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),brokenAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)})));
for (const width of [320,390,768,1024,1440]) {await page.setViewportSize({width,height:900});console.log('viewport',width,await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2||e.getBoundingClientRect().left < -2).slice(0,8).map(e=>e.className)})));}
await page.getByRole('link',{name:'ZACZNIJ OD MNIEJ',exact:true}).click();if(!await page.locator('#odgracanie').evaluate(e=>e.open))throw Error('Offer anchor did not open details');
await page.locator('#odgracanie summary').click();if(await page.locator('#odgracanie').evaluate(e=>e.open))throw Error('Offer did not close');
await page.setViewportSize({width:390,height:844});await page.goto('http://localhost:4321');await page.evaluate(()=>document.fonts.ready);
await page.screenshot({path:'home-mobile.png',fullPage:true});
await page.locator('.menu-toggle').click();if(await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='true')throw Error('Menu');
await page.keyboard.press('Escape');if(await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='false')throw Error('Menu escape');
await page.locator('.menu-toggle').click();await page.locator('#main-navigation a[href="#oferta"]').click();if(await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='false')throw Error('Menu link');
console.log({errors,failed,offer:true,mobileMenu:true});await browser.close();
})();
