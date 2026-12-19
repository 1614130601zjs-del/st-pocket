(() => {
'use strict';
const APP='STPocket';
if(window[APP]?.initialized)return;
const state={initialized:true,overlay:null,roots:new WeakSet()};
const listeners=new Map();
const bus={
 on(type,fn){if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);return()=>listeners.get(type)?.delete(fn);},
 emit(type,data){listeners.get(type)?.forEach(fn=>fn(data));}
};
const storage={
 get(key,fallback=null){try{const v=localStorage.getItem('st-pocket:'+key);return v===null?fallback:JSON.parse(v);}catch{return fallback;}},
 set(key,value){try{localStorage.setItem('st-pocket:'+key,JSON.stringify(value));}catch(e){console.warn('[ST Pocket] Storage failed',e);}}
};
const apps=new Map();
function registerApp(def){
 if(!def?.id||!def.name||apps.has(def.id)){console.warn('[ST Pocket] Invalid/duplicate app',def);return false;}
 apps.set(def.id,{icon:'◇',color:'slate',description:'',render:()=>'<div class="stp-app-intro"><span>◇</span><h3>'+String(def.name)+'</h3><p>这里暂时还是空的，后续再慢慢填充。</p></div>',...def});
 bus.emit('apps:change',{id:def.id});return true;
}
function placeholder(name,icon){
 return ()=>'<div class="stp-app-intro"><span>'+icon+'</span><h3>'+name+'</h3><p>这里暂时还是空的，后续再慢慢填充。</p></div>';
}
function settingsPage(){
 return '<div class="stp-settings"><h3>桌面外观</h3><p>选择手机的基础主题。后续可接入完整皮肤编辑器。</p><div class="stp-theme-options">'+
 '<button data-stp-theme="paper"><i class="stp-theme-dot paper"></i>纸感</button><button data-stp-theme="night"><i class="stp-theme-dot night"></i>夜色</button><button data-stp-theme="mint"><i class="stp-theme-dot mint"></i>薄荷</button></div>'+
 '<div class="stp-setting-row">应用注册 <small>'+apps.size+' 个应用</small></div><div class="stp-setting-row">系统版本 <small>0.3.2</small></div></div>';
}
[
 {id:'messages',name:'消息',icon:'✉',color:'green',description:'聊天与消息',render:placeholder('消息','✉')},
 {id:'contacts',name:'联系人',icon:'♙',color:'blue',description:'角色与联系人',render:placeholder('联系人','♙')},
 {id:'gallery',name:'相册',icon:'▧',color:'orange',description:'图片与收藏',render:placeholder('相册','▧')},
 {id:'notes',name:'备忘录',icon:'▤',color:'yellow',description:'随手记录',render:placeholder('备忘录','▤')},
 {id:'calendar',name:'日历',icon:'▦',color:'red',description:'日期与日程',render:placeholder('日历','▦')},
 {id:'music',name:'音乐',icon:'♫',color:'purple',description:'音乐与播放列表',render:placeholder('音乐','♫')},
 {id:'worldbook',name:'世界书',icon:'▥',color:'brown',description:'世界书入口',render:placeholder('世界书','▥')},
 {id:'character-files',name:'角色档案',icon:'♧',color:'pink',description:'角色资料',render:placeholder('角色档案','♧')},
 {id:'chat-history',name:'聊天记录',icon:'☷',color:'blue',description:'聊天记录入口',render:placeholder('聊天记录','☷')},
 {id:'floor-manager',name:'楼层管理',icon:'▥',color:'slate',description:'楼层管理入口',render:placeholder('楼层管理','▥')},
 {id:'settings',name:'手机设置',icon:'⚙',color:'gray',description:'手机外观与系统',render:settingsPage},
 {id:'reader',name:'阅读',icon:'▣',color:'orange',description:'阅读入口',render:placeholder('阅读','▣')},
 {id:'theme-shop',name:'主题商店',icon:'✿',color:'pink',description:'主题与外观',render:placeholder('主题商店','✿')}
].forEach(registerApp);
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const pageSize=12;
function markup(compact){return '<section class="stp-phone '+(compact?'stp-phone--inline':'')+'" aria-label="小手机"><div class="stp-island"></div><header class="stp-status"><span data-stp-clock></span><span>▮ ▮ ▰</span></header><div class="stp-screen"><div class="stp-desktop" data-stp-desktop><header class="stp-home-header"><div><div class="stp-eyebrow">YOUR POCKET SPACE</div><h2>小手机</h2></div><button class="stp-icon-button" data-stp-action="close" aria-label="关闭">×</button></header><div class="stp-date" data-stp-date></div><section class="stp-widget"><span>POCKET NOTE</span><strong>把故事装进口袋。</strong><small>一个属于当前故事的自由空间</small></section><div class="stp-app-grid" data-stp-grid></div><nav class="stp-pages" data-stp-pages aria-label="桌面分页"></nav><footer class="stp-dock" data-stp-dock></footer></div><main class="stp-app-view" data-stp-view hidden></main></div><div class="stp-home-indicator" data-stp-action="home"></div></section>';}
function appButton(app,dock){return '<button class="stp-app '+(dock?'stp-app--dock':'')+'" data-stp-app="'+esc(app.id)+'" title="'+esc(app.description||app.name)+'"><span class="stp-app-icon stp-app-icon--'+esc(app.color)+'">'+esc(app.icon)+'</span>'+(dock?'':'<span class="stp-app-name">'+esc(app.name)+'</span>')+'</button>';}
function renderDesktop(root){
 const grid=root.querySelector('[data-stp-grid]'),dock=root.querySelector('[data-stp-dock]'),pages=root.querySelector('[data-stp-pages]');
 if(!grid||!dock||!pages)return;
 const all=Array.from(apps.values()),pageCount=Math.max(1,Math.ceil(all.length/pageSize));
 let current=Math.min(Number(root.dataset.stpPage)||0,pageCount-1);root.dataset.stpPage=String(current);
 grid.innerHTML=all.slice(current*pageSize,(current+1)*pageSize).map(a=>appButton(a,false)).join('');
 pages.innerHTML=Array.from({length:pageCount},(_,i)=>'<button type="button" class="stp-page-dot '+(i===current?'is-active':'')+'" data-stp-page="'+i+'" aria-label="第 '+(i+1)+' 页" aria-current="'+(i===current?'page':'false')+'"></button>').join('');
 dock.innerHTML=['messages','contacts','gallery','settings'].map(id=>apps.get(id)).filter(Boolean).map(a=>appButton(a,true)).join('');
}
function date(root){const n=new Date(),d=root.querySelector('[data-stp-date]'),t=root.querySelector('[data-stp-clock]');if(d)d.textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(n);if(t)t.textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit'}).format(n);}
function theme(root,value){const v=['paper','night','mint'].includes(value)?value:'paper';root.querySelector('.stp-phone')?.setAttribute('data-stp-theme',v);storage.set('theme',v);}
function openApp(root,id){
 const app=apps.get(id),desktop=root.querySelector('[data-stp-desktop]'),view=root.querySelector('[data-stp-view]');if(!app||!desktop||!view)return;
 desktop.hidden=true;view.hidden=false;view.innerHTML='<header class="stp-appbar"><button data-stp-action="back" aria-label="返回桌面">‹</button><div><small>APPLICATION</small><strong>'+esc(app.name)+'</strong></div><span></span></header><div class="stp-app-content">'+app.render({bus,storage,root,app})+'</div>';bus.emit('app:open',{id,root});
}
function home(root){const d=root.querySelector('[data-stp-desktop]'),v=root.querySelector('[data-stp-view]');if(!d||!v)return;v.hidden=true;v.innerHTML='';d.hidden=false;bus.emit('app:close',{root});}
function mount(target,compact=false){
 if(!target||state.roots.has(target))return;state.roots.add(target);target.innerHTML=markup(compact);target.classList.add('stp-mount');renderDesktop(target);date(target);theme(target,storage.get('theme','paper'));
 let swipeStart=null,suppressClick=false;
 target.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||e.target.closest('[data-stp-view]:not([hidden])'))return;
  swipeStart={x:e.clientX,y:e.clientY};
 },{passive:true});
 target.addEventListener('pointerup',e=>{
  if(!swipeStart)return;
  const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;
  if(Math.abs(dx)<26||Math.abs(dx)<Math.abs(dy)*1.1)return;
  const desktop=target.querySelector('[data-stp-desktop]');
  if(!desktop||desktop.hidden)return;
  const count=Math.max(1,Math.ceil(apps.size/pageSize));
  const current=Number(target.dataset.stpPage)||0;
  const next=Math.max(0,Math.min(count-1,current+(dx<0?1:-1)));
  if(next!==current){suppressClick=true;target.dataset.stpPage=String(next);renderDesktop(target);}
 },{passive:true});
 target.addEventListener('pointercancel',()=>{swipeStart=null;},{passive:true});
 target.addEventListener('click',e=>{
  const app=e.target.closest('[data-stp-app]');if(app)return openApp(target,app.dataset.stpApp);
  const page=e.target.closest('[data-stp-page]');if(page){target.dataset.stpPage=page.dataset.stpPage;renderDesktop(target);return;}
  const th=e.target.closest('[data-stp-theme]')?.dataset.stpTheme;if(th)return theme(target,th);
  const action=e.target.closest('[data-stp-action]')?.dataset.stpAction;
  if(action==='close')target.dispatchEvent(new CustomEvent('stp:close',{bubbles:true}));
  if(action==='back'||action==='home')home(target);
 });
 const off=bus.on('apps:change',()=>renderDesktop(target));target.addEventListener('stp:unmount',off,{once:true});
}
function close(){if(state.overlay?.open)state.overlay.close();else{state.overlay?.remove();state.overlay=null;}}
function open(){
 if(state.overlay?.isConnected){if(!state.overlay.open)state.overlay.showModal();return;}
 const dialog=document.createElement('dialog');dialog.className='stp-overlay';dialog.setAttribute('aria-label','小手机');dialog.innerHTML='<div class="stp-overlay-backdrop" data-stp-dismiss></div><div class="stp-overlay-content"></div>';document.body.append(dialog);state.overlay=dialog;
 const host=dialog.querySelector('.stp-overlay-content');mount(host);
 dialog.addEventListener('stp:close',close);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('click',e=>{if(e.target.matches('[data-stp-dismiss]')&&Date.now()-dialog._openedAt>600)close();});
 dialog.addEventListener('close',()=>{host.dispatchEvent(new Event('stp:unmount'));dialog.remove();if(state.overlay===dialog)state.overlay=null;bus.emit('phone:close',{mode:'standalone'});},{once:true});
 dialog._openedAt=Date.now();dialog.showModal();bus.emit('phone:open',{mode:'standalone'});
}
function launcher(){
 if(!document.querySelector('.stp-launcher')){const b=document.createElement('button');b.className='stp-launcher';b.type='button';b.title='打开小手机';b.setAttribute('aria-label','打开小手机');b.textContent='▣';b.addEventListener('click',open);document.body.append(b);}
}
function magic(){
 if(document.querySelector('#stp-magic-button'))return true;const menu=document.querySelector('#extensionsMenu');if(!menu)return false;
 const b=document.createElement('button');b.type='button';b.id='stp-magic-button';b.className='list-group-item flex-container flexGap5 stp-wand-button';b.innerHTML='<i class="fa-solid fa-mobile-screen-button"></i><span>小手机</span>';b.addEventListener('click',e=>{e.preventDefault();open();});
 const wrap=document.createElement('div');wrap.id='stp-wand-container';wrap.className='extension_container';wrap.append(b);menu.append(wrap);return true;
}
function scan(root=document){const nodes=[];if(root.matches?.('st-pocket'))nodes.push(root);root.querySelectorAll?.('st-pocket').forEach(n=>nodes.push(n));nodes.forEach(marker=>{if(marker.dataset.stpMounted)return;marker.dataset.stpMounted='true';const host=document.createElement('div');host.className='stp-inline-host';marker.replaceWith(host);mount(host,true);});}
function start(){
 launcher();scan();const observer=new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n);})));observer.observe(document.body,{childList:true,subtree:true});
 if(!magic()){const mo=new MutationObserver(()=>{if(magic())mo.disconnect();});mo.observe(document.body,{childList:true,subtree:true});}
 window[APP]={initialized:true,open,close,registerApp,getApps:()=>Array.from(apps.values()).map(({render,...meta})=>meta),events:bus,storage,version:'0.3.2'};
 console.info('[ST Pocket] Desktop app placeholders loaded');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();