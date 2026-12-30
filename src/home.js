(() => {
  'use strict';
  if(window.__featuredPlugin)return;window.__featuredPlugin=true;
  const ID='jellyfin-featured-banner',TTL=10*60*1000;
  const style=document.createElement('style');style.textContent="#jellyfin-featured-banner{position:relative;isolation:isolate;overflow:hidden;border-radius:12px;margin:12px 3.3% 28px;min-height:min(var(--featured-height,420px),65vh);background:#181818;color:white;display:flex;align-items:flex-end}\n#jellyfin-featured-banner .featured-visual{position:absolute;inset:0;overflow:hidden;z-index:-2}\n#jellyfin-featured-banner .featured-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 35%;display:block}\n#jellyfin-featured-banner::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.92),rgba(0,0,0,.72) 30%,rgba(0,0,0,.18) 68%,transparent),linear-gradient(0deg,rgba(0,0,0,.8),transparent 65%);z-index:-1}\n#jellyfin-featured-banner .featured-content{box-sizing:border-box;padding:clamp(20px,4vw,55px);max-width:620px;width:62%}\n#jellyfin-featured-banner .featured-label{font-size:.77em;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:#e3e3e3;margin:0 0 12px}\n#jellyfin-featured-banner h2{font-size:clamp(25px,3.8vw,52px);line-height:1.04;margin:0 0 10px;color:white;overflow-wrap:anywhere}\n#jellyfin-featured-banner .featured-logo{max-width:min(100%,360px);max-height:120px;object-fit:contain;object-position:left center;display:block;margin-bottom:12px}\n#jellyfin-featured-banner .featured-meta{font-size:.9em;color:#e4e4e4;margin:0 0 10px}\n#jellyfin-featured-banner .featured-overview{font-size:clamp(13px,1.15vw,16px);line-height:1.5;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;margin:0 0 18px}\n#jellyfin-featured-banner .featured-actions{display:flex;gap:10px;flex-wrap:wrap}\n#jellyfin-featured-banner .featured-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;box-sizing:border-box;padding:10px 20px;font:inherit;font-weight:700;border-radius:5px;border:0;text-decoration:none;cursor:pointer;background:white;color:#111}\n#jellyfin-featured-banner .featured-info{background:#ffffff30;color:white}#jellyfin-featured-banner .featured-button:hover{opacity:.85}#jellyfin-featured-banner .featured-button:focus-visible{outline:2px solid white;outline-offset:3px}\n@media(max-width:600px){#jellyfin-featured-banner{display:block;min-height:0;margin:8px 3% 20px}#jellyfin-featured-banner::before{display:none}#jellyfin-featured-banner .featured-visual{position:relative;inset:auto;display:block;width:100%;aspect-ratio:16/9;z-index:auto;-webkit-mask-image:linear-gradient(to bottom,#000 82%,transparent);mask-image:linear-gradient(to bottom,#000 82%,transparent)}#jellyfin-featured-banner .featured-art{object-position:center}#jellyfin-featured-banner .featured-content{width:100%;max-width:none;padding:10px 16px 16px}#jellyfin-featured-banner .featured-logo{max-height:65px;max-width:72%}#jellyfin-featured-banner .featured-overview{-webkit-line-clamp:2;margin-bottom:12px}#jellyfin-featured-banner .featured-button{padding:9px 13px;font-size:.9em}}\n\n/* Slow cinematic movement while the image is visible. The text stays stationary. */\n@keyframes featuredAmbientMotion{from{transform:scale(1.015) translateX(0)}to{transform:scale(1.075) translateX(-.8%)}}\n#jellyfin-featured-banner .featured-art.featured-art-ready{animation:featuredAmbientMotion 18s ease-in-out infinite alternate;animation-play-state:paused;transform-origin:center}\n#jellyfin-featured-banner.featured-in-view .featured-art.featured-art-ready{animation-play-state:running}\n#jellyfin-featured-banner .featured-button{transition:transform 150ms ease,opacity 150ms ease}\n@media(hover:hover) and (pointer:fine){#jellyfin-featured-banner .featured-button:hover{transform:translateY(-2px)}}\n#jellyfin-featured-banner .featured-button:active{transform:scale(.97)}\n@media(prefers-reduced-motion:reduce){#jellyfin-featured-banner .featured-art.featured-art-ready{animation:none;transform:none}#jellyfin-featured-banner .featured-button{transition:none;transform:none!important}}\n\n#jellyfin-featured-banner .featured-button .featured-icon{display:block;width:1.15em;height:1.15em;flex:0 0 1.15em;color:inherit;pointer-events:none}\n";document.head.append(style);
  // Reserve space during loading, but allow phone layouts to grow with the text.
  const layout=document.createElement('style');layout.textContent=`
    #${ID}{box-sizing:border-box;height:min(var(--featured-height,420px),65vh);min-height:0;}
    #${ID} .featured-content{max-height:100%;overflow:auto;scrollbar-width:none;}
    #${ID} .featured-content::-webkit-scrollbar{display:none;}
    #${ID}[data-placeholder="true"]::before{display:none;}
    #${ID} .featured-loading{align-self:center;width:100%;text-align:center;opacity:.5;}
    @media(max-width:600px){
      #${ID}{height:auto;min-height:0;display:block;}
      #${ID} .featured-visual,#${ID} .featured-placeholder-art{width:100%;aspect-ratio:16/9;}
      #${ID} .featured-content,#${ID} .featured-loading{min-height:210px;box-sizing:border-box;}
      #${ID} .featured-loading{display:grid;place-items:center;}
    }
    @media(min-width:601px) and (max-width:1024px) and (max-height:600px){
      #${ID}{height:auto;min-height:min(var(--featured-height,420px),65vh);}
      #${ID} .featured-overview{-webkit-line-clamp:2;}
    }
    @media(max-width:600px), (max-width:1024px) and (max-height:600px){
      #${ID} .featured-content{max-height:none;overflow:visible;overflow-wrap:anywhere;}
      #${ID} .featured-button{max-width:100%;white-space:normal;}
      #${ID} .featured-button span{min-width:0;}
    }
  `;document.head.append(layout);
  const STORAGE='jellyfin-featured-v2',DISK_TTL=120000;
  let storageKey=null,hydrated=false,hydrating=null,revalidate=false,layoutHeight=420;
  function clearSaved(){try{sessionStorage.removeItem(STORAGE);}catch{}}
  function persist(ctx){
    if(!storageKey||!cache)return;
    try{const items=cache.data.Items.map(i=>({Id:i.Id,Type:i.Type,Name:i.Name,Overview:i.Overview,ServerId:i.ServerId,ProductionYear:i.ProductionYear,RunTimeTicks:i.RunTimeTicks,OfficialRating:i.OfficialRating,ImageTags:i.ImageTags,BackdropImageTags:i.BackdropImageTags}));
      sessionStorage.setItem(STORAGE,JSON.stringify({key:storageKey,time:cache.time,data:{...cache.data,Items:items}}));
      if(idOk(ctx.user))sessionStorage.setItem('jellyfin-featured-height-'+ctx.user,String(layoutHeight));
    }catch{}
  }
  async function restore(ctx,g){
    try{
      if(!crypto.subtle)return;
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ctx.url.href+'|'+ctx.token));
      if(g!==generation)return;
      storageKey=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
      const saved=JSON.parse(sessionStorage.getItem(STORAGE)||'null');
      if(saved&&saved.key===storageKey&&Number.isFinite(saved.time)&&Date.now()>=saved.time&&Date.now()-saved.time<DISK_TTL&&Array.isArray(saved.data?.Items)){
        const items=saved.data.Items.filter(i=>i?.Type==='Movie'&&idOk(i.Id)&&i.BackdropImageTags?.[0]).slice(0,30);
        if(items.length>1&&items[0].Id===lastId)items.push(items.shift());
        cache={data:{...saved.data,Items:items},time:saved.time,index:0};revalidate=true;status.cacheHit='session-storage';
        layoutHeight=Math.max(280,Math.min(650,Number(saved.data.Height)||420));
      }else if(saved)clearSaved();
    }catch{}finally{if(g===generation)hydrated=true;}
  }
  const status=window.__featuredStatus={stage:'loaded',version:'1.2.2.0'};
  let cache=null,pending=null,generation=0,lastToken=null,lastUser=null,retryAt=0,scheduled=false,playRequest=null,insideHome=false,current=null,preload=null,lastId=null;
  const idOk=id=>typeof id==='string'&&/^[a-f0-9-]{32,36}$/i.test(id);
  const visible=x=>!!x&&x.getClientRects().length>0&&!x.closest('.hide,[hidden],[aria-hidden="true"]');
  function homeRoute(){const [route,q]=location.hash.split('?');const p=new URLSearchParams(q||'');return ['#/home','#/home.html'].includes(route)&&(!p.has('tab')||['0','home'].includes(p.get('tab')));}
  function host(){if(!homeRoute())return null;const h=document.getElementById('homeTab');if(!visible(h))return null;const c=h.querySelector('.homeSectionsContainer')||h.querySelector('.sections');return visible(c)?c:null;}
  function context(){const api=window.ApiClient;if(!api||typeof api.getUrl!=='function'||typeof api.accessToken!=='function')return null;const token=api.accessToken();if(!token)return null;const user=api.getCurrentUserId?.()||(token===lastToken?lastUser:null);const url=new URL(api.getUrl('Featured/Batch'),location.href);const expected=new URL('../Featured/Batch',location.href);if(url.origin!==expected.origin||url.pathname!==expected.pathname)return null;return {api,token,user,url};}
  let observedBanner=null,inView=false;
  function syncMotion(){if(observedBanner)observedBanner.classList.toggle('featured-in-view',inView&&!document.hidden);}
  const motionObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries)if(entry.target===observedBanner){inView=entry.isIntersecting;syncMotion();}},{threshold:0.1}):null;
  function watchMotion(banner){if(observedBanner===banner)return;if(observedBanner)motionObserver?.unobserve(observedBanner);observedBanner=banner;inView=!motionObserver;motionObserver?.observe(banner);syncMotion();}
  function invalidate(purge=true){if(purge)clearSaved();storageKey=null;hydrated=false;hydrating=null;revalidate=false;generation++;cache=null;pending=null;retryAt=0;playRequest=null;insideHome=false;current=null;preload=null;lastId=null;document.getElementById(ID)?.remove();}
  function actionIcon(kind){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('class','featured-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    function shape(tag,attrs){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);svg.append(node);}
    if(kind==='play'){shape('path',{d:'M5 3 L21 12 L5 21 Z',fill:'currentColor'});}
    else{shape('circle',{cx:'12',cy:'12',r:'9',fill:'none',stroke:'currentColor','stroke-width':'2'});shape('path',{d:'M12 11 V17',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round'});shape('circle',{cx:'12',cy:'7.5',r:'1.2',fill:'currentColor'});}
    return svg;
  }
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function image(ctx,item,type,tag,maxWidth){const path='Items/'+encodeURIComponent(item.Id)+'/Images/'+type;const url=new URL(ctx.api.getUrl(path,{tag,maxWidth,quality:85}),location.href);if(url.origin!==location.origin)return null;const img=el('img');img.alt='';img.src=url.href;img.decoding='async';return img;}
  function lastKey(ctx){return idOk(ctx.user)?'jellyfin-featured-last-'+ctx.user:null;}
  function previousId(ctx){try{const key=lastKey(ctx);return key?sessionStorage.getItem(key):null;}catch{return null;}}
  function remember(ctx,id){lastId=id;try{const key=lastKey(ctx);if(key)sessionStorage.setItem(key,id);}catch{}}
  function preloadNext(ctx){
    if(document.hidden||!cache||Date.now()-cache.time>=TTL||navigator.connection?.saveData)return;
    const next=cache.data.Items?.[cache.index],tag=next?.BackdropImageTags?.[0];
    if(!tag||next.Id===lastId||preload?.id===next.Id)return;
    const img=image(ctx,next,'Backdrop/0',tag,1600);
    if(img){img.fetchPriority='low';preload={id:next.Id,img};}
  }
  function ensureSlot(target){
    if(!target||document.getElementById(ID)||cache&&!cache.data.Items.length||Date.now()<retryAt)return;
    const slot=el('section','verticalSection');slot.id=ID;slot.dataset.placeholder='true';slot.setAttribute('aria-busy','true');
    slot.style.setProperty('--featured-height',layoutHeight+'px');
    slot.append(el('div','featured-placeholder-art'),el('div','featured-loading','Chargement…'));
    target.prepend(slot);
  }
  function showCurrent(target,ctx){
    if(!target)return;
    if(!insideHome&&cache&&Date.now()-cache.time<TTL&&cache.index<cache.data.Items.length){
      const item=cache.data.Items[cache.index++];if(cache.data.Items.length===1)cache.index=0;
      current={...cache.data,Items:[item]};insideHome=true;remember(ctx,item.Id);
    }
    if(current)render(target,ctx,current);
    else if(cache&&!cache.data.Items.length){document.getElementById(ID)?.remove();status.stage='empty';}
    preloadNext(ctx);
  }
  function detailsUrl(ctx,item){const server=ctx.api.serverId?.()||item.ServerId;return '#/details?id='+encodeURIComponent(item.Id)+(server?'&serverId='+encodeURIComponent(server):'');}
  function startPlay(ctx,item){
    if(typeof window.playbackManager?.play==='function'){
      try{Promise.resolve(window.playbackManager.play({ids:[item.Id],serverId:ctx.api.serverId?.()})).catch(()=>{location.hash=detailsUrl(ctx,item);});return;}catch{}
    }
    playRequest={id:item.Id,name:String(item.Name||''),until:Date.now()+6500,generation};location.hash=detailsUrl(ctx,item);schedule();
  }
  function maybePlay(){if(!playRequest)return;const p=playRequest;if(Date.now()>p.until||p.generation!==generation){playRequest=null;return;}
    if(homeRoute())return;
    const [route,q]=location.hash.split('?');if(!route.startsWith('#/details')||new URLSearchParams(q||'').get('id')!==p.id){playRequest=null;return;}
    for(const button of document.querySelectorAll('.btnPlay')){if(!visible(button)||button.disabled)continue;const page=button.closest('.page');if(!visible(page)||!p.name||!page.textContent.includes(p.name))continue;playRequest=null;button.click();return;}
  }
  function render(target,ctx,data){if(!target.isConnected||host()!==target)return;const item=data.Items?.[0];const old=document.getElementById(ID);
    if(!data.Enabled||!idOk(item?.Id)||item.Type!=='Movie'){old?.remove();status.stage='empty';return;}
    const signature=JSON.stringify([item.Id,item.Name,item.Overview,item.ImageTags,item.BackdropImageTags,data.Title,data.ShowLogo,data.ShowSynopsis,data.Height]);
    if(old?.parentElement===target&&old.dataset.signature===signature){if(target.firstElementChild!==old)target.prepend(old);return;}
    const banner=old?.parentElement===target?old:el('section','verticalSection');
    if(old&&old!==banner)old.remove();
    banner.replaceChildren();delete banner.dataset.placeholder;banner.removeAttribute('aria-busy');
    banner.id=ID;banner.dataset.signature=signature;banner.dataset.itemId=item.Id;banner.style.setProperty('--featured-height',Math.max(280,Math.min(650,Number(data.Height)||420))+'px');banner.setAttribute('aria-label',data.Title||'Film à la une');
    const backdrop=item.BackdropImageTags?.[0];const tag=backdrop||item.ImageTags?.Primary;
    const visual=el('div','featured-visual');banner.append(visual);
    if(tag){const img=preload?.id===item.Id?preload.img:image(ctx,item,backdrop?'Backdrop/0':'Primary',tag,1600);if(preload?.id===item.Id)preload=null;if(img){img.fetchPriority='high';img.className='featured-art';img.onerror=()=>img.remove();const ready=()=>img.classList.add('featured-art-ready');if(img.complete&&img.naturalWidth>0)ready();else img.addEventListener('load',ready,{once:true});if(!img.complete||img.naturalWidth>0){visual.append(img);}}}
    const content=el('div','featured-content');content.append(el('p','featured-label',data.Title||'Film à la une'));
    const title=el('h2','',item.Name||'Film');content.append(title);
    if(data.ShowLogo&&item.ImageTags?.Logo){const logo=image(ctx,item,'Logo',item.ImageTags.Logo,600);if(logo){logo.className='featured-logo';logo.alt=item.Name||'';logo.onload=()=>title.hidden=true;logo.onerror=()=>{logo.remove();title.hidden=false;};content.insertBefore(logo,title);}}
    const min=Math.round(Number(item.RunTimeTicks||0)/600000000);const meta=[item.ProductionYear,min>0?Math.floor(min/60)+' h '+String(min%60).padStart(2,'0'):null,item.OfficialRating].filter(Boolean).join('  ·  ');if(meta)content.append(el('p','featured-meta',meta));
    if(data.ShowSynopsis&&item.Overview)content.append(el('p','featured-overview',item.Overview));
    const actions=el('div','featured-actions'),play=el('button','featured-button'),info=el('a','featured-button featured-info');play.append(actionIcon('play'),el('span','','Lecture'));info.append(actionIcon('info'),el('span','','Plus d’informations'));play.type='button';play.addEventListener('click',()=>startPlay(ctx,item));info.href=detailsUrl(ctx,item);actions.append(play,info);content.append(actions);banner.append(content);if(banner.parentElement!==target||target.firstElementChild!==banner)target.prepend(banner);watchMotion(banner);status.stage='rendered';
  }
  async function tick(){
    let ctx;try{ctx=context();}catch{return;}
    const token=ctx?.token||null,user=ctx?.user||null;
    if(token!==lastToken||user!==lastUser){const hadSession=!!lastToken;lastToken=token;lastUser=user;invalidate(hadSession);layoutHeight=420;if(ctx){lastId=previousId(ctx);try{const h=Number(sessionStorage.getItem('jellyfin-featured-height-'+ctx.user));if(h>=280&&h<=650)layoutHeight=h;}catch{}}}
    maybePlay();if(!ctx)return;
    const target=host();
    if(!homeRoute()){insideHome=false;current=null;document.getElementById(ID)?.remove();}
    // A hidden home DOM (profile/menu overlay) is not a new visit.
    ensureSlot(target);
    if(!hydrated){if(!hydrating){const g=generation;hydrating=restore(ctx,g).finally(()=>{if(g===generation){hydrating=null;schedule();}});}return;}
    showCurrent(target,ctx);
    const fresh=cache&&Date.now()-cache.time<TTL;
    const exhausted=cache&&cache.data.Items.length>1&&cache.index>=cache.data.Items.length;
    if((fresh&&!exhausted&&!revalidate)||pending||Date.now()<retryAt||document.hidden||/login|selectserver|startup/i.test(location.hash))return;
    const g=generation,marker={};pending=marker;revalidate=false;
    if(!current)status.stage='requesting';
    try{
      const r=await fetch(ctx.url,{headers:{Authorization:'MediaBrowser Client="Featured", Device="Browser", DeviceId="Featured-Web", Version="1.2.2", Token='+JSON.stringify(ctx.token)},cache:'no-store',redirect:'error'});
      if(!r.ok){const err=Error('HTTP '+r.status);err.status=r.status;throw err;}
      const data=await r.json();if(g!==generation||context()?.token!==ctx.token)return;
      if(typeof data.Enabled!=='boolean'||(data.Enabled&&!Array.isArray(data.Items)))throw Error('Invalid response');
      const seen=new Set(),items=(data.Enabled?data.Items:[]).filter(i=>i.Type==='Movie'&&idOk(i.Id)&&i.BackdropImageTags?.[0]&&!seen.has(i.Id)&&seen.add(i.Id)).slice(0,30);
      if(items.length>1&&items[0].Id===lastId)items.push(items.shift());
      cache={data:{...data,Items:items},index:0,time:Date.now()};preload=null;layoutHeight=Math.max(280,Math.min(650,Number(data.Height)||420));persist(ctx);
      if(!data.Enabled||!items.length){current=null;insideHome=false;document.getElementById(ID)?.remove();}
      const active=host();if(active)showCurrent(active,ctx);else{preloadNext(ctx);status.stage='prefetched';}
      retryAt=0;
    }catch(error){if(g===generation){retryAt=Date.now()+30000;revalidate=true;status.stage='api-error';if([401,403].includes(error.status)){clearSaved();cache=null;current=null;insideHome=false;document.getElementById(ID)?.remove();}else if(!current)document.getElementById(ID)?.remove();}}finally{if(pending===marker)pending=null;}
  }
  function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;tick();});}
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-hidden']});window.addEventListener('hashchange',schedule);window.addEventListener('featured-settings-saved',()=>{invalidate();schedule();});document.addEventListener('visibilitychange',()=>{syncMotion();schedule();});setInterval(schedule,1000);schedule();
})();
