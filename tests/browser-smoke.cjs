const {chromium}=require('playwright');const assert=require('node:assert/strict');const base=process.argv[2];
const username='FeaturedTest',password=require('node:crypto').randomUUID();
const authorization='MediaBrowser Client="Featured CI", Device="CI", DeviceId="featured-ci", Version="1.0"';
async function req(path,method='GET',body,token){const headers={Authorization:authorization+(token?', Token='+JSON.stringify(token):'')};if(body)headers['Content-Type']='application/json';const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined});const text=await r.text();assert(r.ok,path+' returned '+r.status+' '+text);return text?JSON.parse(text):null;}
(async()=>{
 await req('/Startup/User');await req('/Startup/User','POST',{Name:username,Password:password});await req('/Startup/Complete','POST');
 const login=await req('/Users/AuthenticateByName','POST',{Username:username,Pw:password});
 const token=login.AccessToken;await req('/Library/VirtualFolders?name=Featured%20Movies&collectionType=movies&refreshLibrary=false','POST',{LibraryOptions:{PathInfos:[{Path:'/media'}]}},token);
 const empty=await req('/Featured/Batch','GET',undefined,token);assert.equal(empty.Enabled,true);assert(Array.isArray(empty.Items));assert.equal(empty.Items.length,0);
 const cfg=await req('/Featured/Settings','GET',undefined,token);assert.equal(cfg.Height,420);await req('/Featured/Settings','POST',{...cfg,Title:'Film du jour'},token);assert.equal((await req('/Featured/Settings','GET',undefined,token)).Title,'Film du jour');
 const browser=await chromium.launch({headless:true});const page=await browser.newPage();
 let calls=0,holdReload=false,releaseReload;const reloadGate=()=>new Promise(resolve=>{releaseReload=resolve;});let gate;const item={Id:'0123456789abcdef0123456789abcdef',Type:'Movie',Name:'Test Featured Movie',Overview:'Synopsis de test',ProductionYear:2026,RunTimeTicks:72000000000,ImageTags:{},BackdropImageTags:['test']};
 const items=[item,{...item,Id:'1123456789abcdef0123456789abcdef',Name:'Second Featured Movie'},{...item,Id:'2123456789abcdef0123456789abcdef',Name:'Third Featured Movie'}];
 await page.route(/\/Items\/[^/]+\/Images\/Backdrop\/0/i,route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#234567"/></svg>'}));
 await page.route('**/Featured/Batch',async route=>{calls++;if(holdReload)await gate;await route.fulfill({json:{Enabled:true,Items:items,Title:'Film du jour',Height:420,ShowSynopsis:true,ShowLogo:true}});});
 try{
 await page.goto(base+'/web/index.html');const manual=page.getByRole('button',{name:/manual login|manual sign in/i});if(await manual.isVisible().catch(()=>false))await manual.click();const pass=page.locator('input[type=password]:visible').first(),user=page.locator('input[autocomplete=username]:visible,input[type=text]:visible,input:not([type]):visible').first();await user.waitFor({timeout:30000});await user.fill(username);await pass.fill(password);await pass.press('Enter');
 const banner=page.locator('#jellyfin-featured-banner');await banner.locator('h2').waitFor({state:'visible',timeout:45000});assert.equal(await banner.count(),1);assert.equal(await banner.locator('h2').textContent(),item.Name);assert.equal(await banner.locator('.featured-overview').textContent(),item.Overview);assert((await banner.locator('a').getAttribute('href')).includes(item.Id));
 for(const width of [390,768,1440]){await page.setViewportSize({width,height:900});assert(await banner.isVisible());assert(await banner.locator('button').isVisible());const b=await banner.boundingBox();assert(b.width<=width&&b.height>200);if(width===390){const art=await banner.locator('.featured-visual').boundingBox();assert(art&&Math.abs(art.width/art.height-16/9)<0.05,'Mobile image must be 16:9');}}
 // Exercise wrapping and short landscape screens. Playwright visibility alone
 // also passes for controls clipped inside an overflow:auto container.
 const saved=await banner.evaluate(b=>{
   const title=b.querySelector('h2'), synopsis=b.querySelector('.featured-overview');
   const original=[title.textContent,synopsis.textContent];
   title.textContent='Une aventure extraordinaire autour du monde en quatre-vingts jours';
   synopsis.textContent='Un très long synopsis de film. '.repeat(20);
   return original;
 });
 for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[600,900],[667,375],[844,390],[932,430]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>document.fonts.ready.then(()=>true));
   const metrics=await banner.evaluate(b=>{
     const c=b.querySelector('.featured-content');
     const inside=(child,parent)=>{
       const r=child.getBoundingClientRect(),p=parent.getBoundingClientRect();
       return r.width>0 && r.height>0 && r.left>=p.left-1 && r.right<=p.right+1 &&
         r.top>=p.top-1 && r.bottom<=p.bottom+1;
     };
     const buttons=[...c.querySelectorAll('.featured-button')];
     return {
       overflowY:c.scrollHeight-c.clientHeight,overflowX:c.scrollWidth-c.clientWidth,
       complete:buttons.length===2 && buttons.every(btn=>inside(btn,b) && inside(btn,c) &&
         inside(btn.querySelector('span'),btn) && inside(btn.querySelector('svg'),btn))
     };
   });
   assert(metrics.overflowY<=1 && metrics.overflowX<=1 && metrics.complete,
     'Clipped mobile controls at '+width+'x'+height+' '+JSON.stringify(metrics));
 }
 await banner.evaluate((b,[title,synopsis])=>{
   b.querySelector('h2').textContent=title;
   b.querySelector('.featured-overview').textContent=synopsis;
 },saved);
 await page.setViewportSize({width:1440,height:900});
 await page.locator('#jellyfin-featured-banner .featured-art-ready').waitFor({state:'attached'});
 const motion=()=>page.evaluate(()=>{const b=document.getElementById('jellyfin-featured-banner'),art=getComputedStyle(b.querySelector('.featured-art'));return {art:art.animationName,actions:getComputedStyle(b.querySelector('.featured-actions')).animationName,iterations:art.animationIterationCount,duration:parseFloat(art.animationDuration),direction:art.animationDirection,playState:art.animationPlayState};});
 await page.emulateMedia({reducedMotion:'no-preference'});await banner.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#jellyfin-featured-banner .featured-art')).animationPlayState==='running');
 const animated=await motion();assert.equal(animated.art,'featuredAmbientMotion');assert.equal(animated.actions,'none');assert.equal(animated.iterations,'infinite');assert.equal(animated.direction,'alternate');assert(animated.duration>=15);
 await page.emulateMedia({reducedMotion:'reduce'});const reduced=await motion();assert.equal(reduced.art,'none');assert.equal(reduced.actions,'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 console.log('PASS: continuous ambient artwork animation, stationary text and reduced-motion support');
 const icons=await banner.locator('.featured-actions .featured-button').evaluateAll(buttons=>buttons.map(b=>{const s=b.querySelector('svg');return {label:b.textContent,ns:s?.namespaceURI,hidden:s?.getAttribute('aria-hidden'),width:s?.getBoundingClientRect().width,height:s?.getBoundingClientRect().height};}));
 assert.equal(icons.length,2);assert.deepEqual(icons.map(i=>i.label),['Lecture','Plus d’informations']);for(const i of icons){assert.equal(i.ns,'http://www.w3.org/2000/svg');assert.equal(i.hidden,'true');assert(i.width>0&&Math.abs(i.width-i.height)<1);}
 console.log('PASS: platform-independent SVG action icons');
 const countBefore=calls;
 await page.evaluate(()=>document.getElementById('homeTab').setAttribute('aria-hidden','true'));
 await page.waitForTimeout(1200);assert.equal(await banner.getAttribute('data-item-id'),item.Id);
 await page.evaluate(()=>document.getElementById('homeTab').removeAttribute('aria-hidden'));
 await page.evaluate(()=>location.hash='/configurationpage?name=FeaturedSettings');
 await page.locator('#featuredHeight').waitFor({state:'visible',timeout:45000});
 await page.evaluate(()=>location.hash='/home');await page.waitForFunction(id=>document.getElementById('jellyfin-featured-banner')?.dataset.itemId===id,items[1].Id);
 assert.equal(calls,countBefore,'Returning home should reuse cached batch');
 await page.evaluate(()=>location.hash='/configurationpage?name=FeaturedSettings');await page.locator('#featuredHeight').waitFor({state:'visible',timeout:45000});await page.waitForFunction(()=>document.querySelector('#featuredHeight')?.value==='420'&&!document.querySelector('#featuredHeight')?.disabled);await page.locator('#featuredHeight').fill('460');await page.locator('#featuredForm button[type=submit]').click();await page.waitForFunction(()=>document.querySelector('#featuredMessage')?.textContent==='Paramètres enregistrés.');assert.equal((await req('/Featured/Settings','GET',undefined,token)).Height,460);
 // A warm reload must render while the request is held, without moving the native section.
 await page.evaluate(()=>location.hash='/home');await banner.locator('h2').waitFor({state:'visible',timeout:45000});
 await page.waitForFunction(()=>sessionStorage.getItem('jellyfin-featured-v2')!==null);
 holdReload=true;gate=reloadGate();
 try{
   await page.reload();await banner.locator('h2').waitFor({state:'visible',timeout:45000});
   await page.waitForFunction(()=>window.__featuredStatus?.cacheHit==='session-storage');
   const native=page.locator('#homeTab .homeSectionsContainer > .verticalSection:not(#jellyfin-featured-banner),#homeTab .sections > .verticalSection:not(#jellyfin-featured-banner)').first();
   await native.waitFor({state:'visible',timeout:15000});
   const before=await native.evaluate(n=>n.getBoundingClientRect().top+window.scrollY);
   await page.evaluate(()=>window.__featuredBefore=document.getElementById('jellyfin-featured-banner'));
   holdReload=false;releaseReload();await page.waitForTimeout(500);
   const after=await native.evaluate(n=>n.getBoundingClientRect().top+window.scrollY);
   assert(Math.abs(after-before)<2,'Native section must not move when Featured API finishes');
   assert(await page.evaluate(()=>window.__featuredBefore===document.getElementById('jellyfin-featured-banner')),'Banner must retain its DOM node');
 }finally{holdReload=false;releaseReload();}
 console.log('PASS: stable cached banner during reload and revalidation');
 console.log('PASS: authenticated API, persisted configuration, responsive synthetic banner and details link');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
