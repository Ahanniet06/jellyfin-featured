const {chromium}=require('playwright');const assert=require('node:assert/strict');const base=process.argv[2];
const username='FeaturedTest',password=require('node:crypto').randomUUID();
const authorization='MediaBrowser Client="Featured CI", Device="CI", DeviceId="featured-ci", Version="1.0"';
async function req(path,method='GET',body,token){const headers={Authorization:authorization+(token?', Token='+JSON.stringify(token):'')};if(body)headers['Content-Type']='application/json';const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined});const text=await r.text();assert(r.ok,path+' returned '+r.status+' '+text);return text?JSON.parse(text):null;}
(async()=>{
 await req('/Startup/User');await req('/Startup/User','POST',{Name:username,Password:password});await req('/Startup/Complete','POST');
 const login=await req('/Users/AuthenticateByName','POST',{Username:username,Pw:password});
 const token=login.AccessToken;await req('/Library/VirtualFolders?name=Featured%20Movies&collectionType=movies&refreshLibrary=false','POST',{LibraryOptions:{PathInfos:[{Path:'/media'}]}},token);
 const empty=await req('/Featured/Today','GET',undefined,token);assert.equal(empty.Enabled,true);assert(Array.isArray(empty.Items));assert.equal(empty.Items.length,0);
 const cfg=await req('/Featured/Settings','GET',undefined,token);assert.equal(cfg.Height,420);await req('/Featured/Settings','POST',{...cfg,Title:'Film du jour'},token);assert.equal((await req('/Featured/Settings','GET',undefined,token)).Title,'Film du jour');
 const browser=await chromium.launch({headless:true});const page=await browser.newPage();
 let calls=0;const item={Id:'0123456789abcdef0123456789abcdef',Type:'Movie',Name:'Test Featured Movie',Overview:'Synopsis de test',ProductionYear:2026,RunTimeTicks:72000000000,ImageTags:{}};
 await page.route('**/Featured/Today',async route=>{calls++;await route.fulfill({json:{Enabled:true,Items:[item],Title:'Film du jour',Height:420,ShowSynopsis:true,ShowLogo:true}});});
 try{
 await page.goto(base+'/web/index.html');const manual=page.getByRole('button',{name:/manual login|manual sign in/i});if(await manual.isVisible().catch(()=>false))await manual.click();const pass=page.locator('input[type=password]:visible').first(),user=page.locator('input[autocomplete=username]:visible,input[type=text]:visible,input:not([type]):visible').first();await user.waitFor({timeout:30000});await user.fill(username);await pass.fill(password);await pass.press('Enter');
 const banner=page.locator('#jellyfin-featured-banner');await banner.waitFor({state:'visible',timeout:45000});assert.equal(await banner.count(),1);assert.equal(await banner.locator('h2').textContent(),item.Name);assert.equal(await banner.locator('.featured-overview').textContent(),item.Overview);assert((await banner.locator('a').getAttribute('href')).includes(item.Id));
 for(const width of [390,768,1440]){await page.setViewportSize({width,height:900});assert(await banner.isVisible());assert(await banner.locator('button').isVisible());const b=await banner.boundingBox();assert(b.width<=width&&b.height>200);}
 await page.goto(base+'/web/index.html#/configurationpage?name=FeaturedSettings');await page.locator('#featuredHeight').waitFor({state:'visible',timeout:45000});await page.waitForFunction(()=>document.querySelector('#featuredHeight')?.value==='420'&&!document.querySelector('#featuredHeight')?.disabled);await page.locator('#featuredHeight').fill('460');await page.locator('#featuredForm button[type=submit]').click();await page.waitForFunction(()=>document.querySelector('#featuredMessage')?.textContent==='Paramètres enregistrés.');assert.equal((await req('/Featured/Settings','GET',undefined,token)).Height,460);
 console.log('PASS: authenticated API, persisted configuration, responsive synthetic banner and details link');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
