'use strict';
const $=s=>document.querySelector(s);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=['Camisetas','Polos','Camisas','Jerséis','Sudaderas','Pantalones','Bermudas','Chaquetas','Abrigos','Zapatillas','Zapatos','Accesorios','Otros'];
const seasons=['Todo el año','Primavera','Verano','Otoño','Invierno'];
const palette=[['Negro','#252525'],['Blanco','#ffffff'],['Gris','#9c9b99'],['Crema','#f2e8d5'],['Beige','#d0b998'],['Marrón','#795139'],['Camel','#b47e48'],['Burdeos','#77283c'],['Rojo','#c8403b'],['Rosa','#e1a3b4'],['Naranja','#e78a3b'],['Amarillo','#e9c94e'],['Verde','#4d8459'],['Verde oliva','#72764b'],['Azul claro','#a5c9e6'],['Azul','#3967a3'],['Azul marino','#243754'],['Morado','#815ba2'],['Turquesa','#409b9b'],['Multicolor','conic-gradient(#c8403b,#e9c94e,#4d8459,#3967a3,#815ba2,#c8403b)']];
const labelsVA={"Camisetas": "Samarretes", "Polos": "Polos", "Camisas": "Camises", "Jerséis": "Jerseis", "Sudaderas": "Dessuadores", "Pantalones": "Pantalons", "Bermudas": "Bermudes", "Chaquetas": "Jaquetes", "Abrigos": "Abrics", "Zapatillas": "Sabatilles", "Zapatos": "Sabates", "Accesorios": "Accessoris", "Otros": "Altres", "Todas": "Totes", "Todo el año": "Tot l’any", "Primavera": "Primavera", "Verano": "Estiu", "Otoño": "Tardor", "Invierno": "Hivern", "Negro": "Negre", "Blanco": "Blanc", "Gris": "Gris", "Crema": "Crema", "Beige": "Beix", "Marrón": "Marró", "Camel": "Camel", "Burdeos": "Bordeus", "Rojo": "Roig", "Rosa": "Rosa", "Naranja": "Taronja", "Amarillo": "Groc", "Verde": "Verd", "Verde oliva": "Verd oliva", "Azul claro": "Blau clar", "Azul": "Blau", "Azul marino": "Blau marí", "Morado": "Morat", "Turquesa": "Turquesa", "Multicolor": "Multicolor"};
const tr=v=>Object.prototype.hasOwnProperty.call(labelsVA,v)?labelsVA[v]:v;
const seasonList=seasons.slice(1);
const splitValues=v=>typeof v==='string'?v.split(',').map(s=>s.trim()).filter(Boolean):[];
function garmentSeasons(x){let values=splitValues(x.season);return !values.length||values.includes('Todo el año')?seasonList.slice():seasonList.filter(s=>values.includes(s))}
const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('ca-ES');
function garmentColors(x){return splitValues(x.color).map(c=>palette.find(([n])=>fold(n)===fold(c)||fold(tr(n))===fold(c))?.[0]||c)}
const displayColors=x=>garmentColors(x).map(tr).join(', ');
const displaySeasons=x=>splitValues(x.season).map(tr).join(', ');
function colorFields(x){let selected=garmentColors(x);let extras=selected.filter(c=>!palette.some(([n])=>n===c));return '<fieldset class="choiceField"><legend>Colors</legend><p class="muted hint">Pots seleccionar-ne diversos.</p><div class="palette">'+palette.map(([n,c])=>'<label class="colorChoice"><input name="colors" type="checkbox" value="'+e(n)+'" '+(selected.includes(n)?'checked':'')+'><span class="swatch" style="--swatch:'+c+'" aria-hidden="true"></span><span class="colorName">'+e(tr(n))+'</span></label>').join('')+'</div><label class="customColor">Un altre color (opcional)<input name="customColor" type="text" maxlength="100" placeholder="P. ex. arena, blau petroli" value="'+e(extras.join(', '))+'"></label></fieldset>'}
function seasonFields(x){let selected=garmentSeasons(x);return '<fieldset class="choiceField"><legend>Temporades</legend><p class="muted hint">Selecciona’n una o més.</p><label class="seasonChoice allSeason"><input id="allSeasons" type="checkbox" '+(selected.length===seasonList.length?'checked':'')+'><span>Tot l’any</span></label><div class="seasonGrid">'+seasonList.map(n=>'<label class="seasonChoice"><input name="seasons" type="checkbox" value="'+e(n)+'" '+(selected.includes(n)?'checked':'')+'><span>'+e(tr(n))+'</span></label>').join('')+'</div></fieldset>'}
function bindSeasons(){const boxes=[...document.querySelectorAll('input[name=seasons]')],all=$('#allSeasons');const sync=()=>{all.checked=boxes.every(b=>b.checked);all.indeterminate=boxes.some(b=>b.checked)&&!all.checked};all.addEventListener('change',()=>{boxes.forEach(b=>b.checked=all.checked);sync()});boxes.forEach(b=>b.addEventListener('change',sync));sync()}
function storedSeason(values){return values.length===seasonList.length?'Todo el año':values.join(', ')}
function validStoredSeason(value){let values=splitValues(value);return value==='Todo el año'||(values.length>0&&new Set(values).size===values.length&&values.every(v=>seasonList.includes(v)))}
function colorDots(x){let colors=garmentColors(x).map(c=>palette.find(([n])=>n===c)).filter(Boolean);return colors.length?'<div class="cardColors">'+colors.map(([n,c])=>'<span class="miniSwatch" style="--swatch:'+c+'" title="'+e(tr(n))+'" aria-label="'+e(tr(n))+'"></span>').join('')+'</div>':''}

const money=v=>new Intl.NumberFormat('ca-ES-valencia',{style:'currency',currency:'EUR'}).format(v);
const id=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
let db,state={items:[],outfits:[]},page='home',filter='Todas',query='',favorite=false,editing=null,photo='',photoOriginal='',outfitEditing=null,toastTimer;
let brandFilter='',colorFilter='',seasonFilter='',styleFilter='',lookFilter='',sortBy='recent',filtersOpen=false;
const collections=[['classic','Clàssic'],['casual','Casual'],['elegant','Elegant'],['vintage','Vintage']];
const styleName=k=>collections.find(([key])=>key===k)?.[1]||'';
function styleOptions(value,emptyLabel='Sense col·lecció'){return '<option value="">'+e(emptyLabel)+'</option>'+collections.map(([key,label])=>'<option value="'+key+'" '+(key===value?'selected':'')+'>'+label+'</option>').join('')}
function collectionCards(){return '<div class="collectionStrip">'+collections.map(([key,label])=>{const n=state.items.filter(x=>x.style===key).length;return '<button class="collectionCard" data-collection="'+key+'"><img loading="lazy" src="./collection-'+key+'.jpg?v=2.12.1" alt=""><span class="collectionTitle">'+label+'</span><small>'+n+(n===1?' peça':' peces')+'</small></button>'}).join('')+'</div>'}
const defaults={name:'',theme:'system',columns:'2',palette:'olive'};
const themes=[['olive','Oliva','#485744','#d8cbb7','#f5f3ee'],['sand','Arena','#835d40','#d7ba98','#f5ede2'],['graphite','Grafit','#3d4841','#9aa79b','#e9ebe7']];
let prefs={...defaults};
try{const saved=JSON.parse(localStorage.getItem('mywardrobe-ui-v2')||'{}');prefs={...defaults,...saved};}catch{}
function applyPrefs(){let root=document.documentElement;root.dataset.theme=['light','dark','system'].includes(prefs.theme)?prefs.theme:'system';root.dataset.columns=prefs.columns==='3'?'3':'2';root.dataset.palette=themes.some(t=>t[0]===prefs.palette)?prefs.palette:'olive';const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=getComputedStyle(root).getPropertyValue('--bg').trim()||'#f2f0e7';}
function savePrefs(){try{localStorage.setItem('mywardrobe-ui-v2',JSON.stringify(prefs))}catch{}applyPrefs();syncAppearance()}
const appearanceModes=[['system','Automàtica'],['light','Clara'],['dark','Fosca']];
const appearanceIcons={
 system:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
 light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 dark:'<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>'
};
function paletteButtons(){
 return themes.map(([k,n,a,b,c])=>'<button type="button" data-palette="'+k+'" class="themeCard" aria-pressed="'+(prefs.palette===k)+'"><span class="themePreview" style="--a:'+a+';--b:'+b+';--c:'+c+'"><i></i><i></i></span><strong>'+n+'</strong></button>').join('');
}
function syncAppearance(){
 const profileTheme=$('#profileTheme');if(profileTheme)profileTheme.value=prefs.theme;
 document.querySelectorAll('[data-appearance-theme]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.appearanceTheme===prefs.theme)));
 document.querySelectorAll('[data-palette]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.palette===prefs.palette)));
}
function openAppearance(){
 const dialog=$('#appearanceDialog');
 if(!dialog||dialog.open)return;
 dialog.innerHTML='<div class="appearanceHead"><h2 id="appearanceTitle">Aparença</h2><button type="button" class="iconBtn" id="appearanceClose" aria-label="Tancar">×</button></div><div class="appearanceBody"><p class="appearanceLabel" id="appearanceModeLabel">Mode</p><div class="appearanceModes" role="group" aria-labelledby="appearanceModeLabel">'+appearanceModes.map(([key,label])=>'<button type="button" class="appearanceMode" data-appearance-theme="'+key+'" aria-pressed="'+(prefs.theme===key)+'"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+appearanceIcons[key]+'</svg><span>'+label+'</span></button>').join('')+'</div><p class="appearanceLabel" id="appearancePaletteLabel">Paleta de colors</p><div class="themeGrid" role="group" aria-labelledby="appearancePaletteLabel">'+paletteButtons()+'</div><button type="button" class="primary wide appearanceDone" id="appearanceDone">Fet</button></div>';
 syncAppearance();
 dialog.showModal();
}
function chooseAppearance(key){
 if(!appearanceModes.some(([k])=>k===key))return;
 prefs.theme=key;savePrefs();syncAppearance();
}

function resetFilters(){filter='Todas';query='';favorite=false;brandFilter='';colorFilter='';seasonFilter='';styleFilter='';sortBy='recent';}
function currentFilters(){return Number(filter!=='Todas')+Number(!!brandFilter)+Number(!!colorFilter)+Number(!!seasonFilter)+Number(!!styleFilter)+Number(favorite);}

const paths={heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',home:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>',closet:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 10v3m6-3v3"/>',add:'<path d="M12 5v14M5 12h14"/>',outfits:'<path d="M12 4a2 2 0 1 1 2 2c-2 0-2 2-2 2L3 15v4h18v-4l-9-7"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',shirt:'<path d="m8 3-6 4 3 6 3-2v10h8V11l3 2 3-6-6-4c-1 3-7 3-8 0z"/>'};
const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>';
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open('mywardrobe-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>{db=r.result;resolve()};r.onerror=()=>reject(r.error)})}
function read(){return new Promise((resolve,reject)=>{const r=db.transaction('data').objectStore('data').get('wardrobe');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function write(next){return new Promise((resolve,reject)=>{const t=db.transaction('data','readwrite');t.objectStore('data').put(next,'wardrobe');t.oncomplete=()=>{state=next;resolve()};t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
async function update(next,msg){try{await write(next);toast(msg,/guardad[ae]s?|restaurada/i.test(msg));return true}catch{toast('No s’ha pogut guardar. Comprova l’espai disponible.');return false}}
function toast(s,success=false){$('#toast').classList.toggle('success',success);$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function motionAllowed(){return !window.matchMedia('(prefers-reduced-motion: reduce)').matches}
function animateIn(el,frames,options){if(el&&motionAllowed()&&typeof el.animate==='function')el.animate(frames,options)}
function renderNav(){
 const tabs=[['home','Inici'],['closet','Armari'],['add','Afegir'],['outfits','Conjunts'],['profile','Perfil']];
 const nav=$('#nav');
 if(!nav.querySelector('button'))nav.innerHTML=tabs.map(([key,label])=>'<button data-go="'+key+'" class="'+(key==='add'?'add':'')+'">'+icon(key)+'<span>'+e(label)+'</span></button>').join('');
 nav.style.setProperty('--nav-index',String(Math.max(0,tabs.findIndex(([key])=>key===page))));
 nav.dataset.active=page;
 nav.querySelectorAll('button').forEach(button=>{const active=button.dataset.go===page;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')});
}
function go(p){page=p;editing=null;outfitEditing=null;photo='';photoOriginal='';render();window.scrollTo(0,0);animateIn($('#app'),[{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210,easing:'ease-out'})}
function render(){renderNav();({home,closet,add,outfits,profile})[page]()}
function empty(title,desc,btn,action){return '<div class="empty"><b>'+e(title)+'</b><p class="muted">'+e(desc)+'</p>'+(btn?'<button class="primary" data-go="'+action+'">'+e(btn)+'</button>':'')+'</div>'}
function safePhoto(p){return typeof p==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p)?p:''}
function photoHtml(x){return safePhoto(x.photo)?'<img alt="'+e(x.name)+'" src="'+e(x.photo)+'">':'<span class="placeholder categoryPlaceholder">'+categoryIcon(x.category)+'</span>'}
// Brand identifiers are exact aliases of known apparel brands. Unknown names
// are never sent to a search service or guessed as domains.
const brandDirectory=[
 ['fredperry.com','Fred Perry'],
 ['ralphlauren.com','Ralph Lauren,Polo Ralph Lauren,Polo by Ralph Lauren,PRL'],
 ['lacoste.com','Lacoste'],['tommy.com','Tommy Hilfiger,Tommy Jeans'],
 ['nike.com','Nike'],['adidas.com','Adidas,Adidas Originals'],
 ['puma.com','Puma'],['newbalance.com','New Balance'],['reebok.com','Reebok'],
 ['asics.com','ASICS'],['joma-sport.com','Joma'],['vans.com','Vans'],
 ['converse.com','Converse'],['underarmour.com','Under Armour'],
 ['thenorthface.com','The North Face,North Face'],['patagonia.com','Patagonia'],
 ['columbia.com','Columbia'],['levis.com',"Levi's,Levis,Levi Strauss"],
 ['wrangler.com','Wrangler'],['lee.com','Lee'],['diesel.com','Diesel'],
 ['massimodutti.com','Massimo Dutti'],['zara.com','Zara'],['mango.com','Mango,Mango Man'],
 ['hm.com','H&M,HM,Hennes & Mauritz'],['uniqlo.com','Uniqlo'],
 ['pullandbear.com','Pull&Bear,Pull and Bear'],['bershka.com','Bershka'],
 ['myspringfield.com','Springfield'],['cortefiel.com','Cortefiel'],
 ['pedrodelhierro.com','Pedro del Hierro'],['scalperscompany.com','Scalpers'],
 ['silbonshop.com','Silbon'],['elganso.com','El Ganso'],['hugoboss.com','Hugo Boss,Boss,Hugo'],
 ['gant.com','Gant'],['hackett.com','Hackett,Hackett London'],['barbour.com','Barbour'],
 ['bensherman.com','Ben Sherman'],['lyleandscott.com','Lyle & Scott,Lyle and Scott'],
 ['merc.com','Merc,Merc London'],['carhartt-wip.com','Carhartt WIP'],['carhartt.com','Carhartt'],
 ['dickies.com','Dickies'],['timberland.com','Timberland'],['drmartens.com','Dr. Martens,Dr Martens'],
 ['clarks.com','Clarks'],['geox.com','Geox'],['camper.com','Camper'],
 ['calvinklein.com','Calvin Klein,CK'],['armani.com','Armani,Emporio Armani,Armani Exchange'],
 ['superdry.com','Superdry'],['jackjones.com','Jack & Jones,Jack and Jones'],
 ['selected.com','Selected,Selected Homme'],['marc-o-polo.com','Marc O’Polo,Marc O Polo'],
 ['seikowatches.com','Seiko'],['casio.com','Casio,G-Shock'],['tissotwatches.com','Tissot'],['citizenwatch.com','Citizen']
];
const normalizeBrand=v=>fold(v).replace(/[^a-z0-9]/g,'').slice(0,100);
const brandIndex=new Map(brandDirectory.flatMap(([domain,names])=>names.split(',').map(name=>[normalizeBrand(name),domain])));
function brandDomain(name){return brandIndex.get(normalizeBrand(name))||''}
function brandKey(name){const key=normalizeBrand(name);return key?'brand:'+ (brandDomain(name)||key):''}
function safeBrandLogo(v){return typeof v==='string'&&v.length<=350000&&safePhoto(v)?v:''}
function savedBrandLogo(name,logos=state.brandLogos){const key=brandKey(name);return key&&logos&&Object.prototype.hasOwnProperty.call(logos,key)?safeBrandLogo(logos[key]):''}
function brandSource(name,override){
 const custom=override===undefined?savedBrandLogo(name):safeBrandLogo(override);
 const domain=brandDomain(name);
 return custom?{url:custom,remote:false}:domain?{url:'https://www.google.com/s2/favicons?domain='+encodeURIComponent(domain)+'&sz=128',remote:true}:null;
}
function brandMark(name,override){
 const src=brandSource(name,override);
 return src?'<img class="brandMark" '+(src.remote?'data-web-brand="1" ':'')+'src="'+e(src.url)+'" alt="" referrerpolicy="no-referrer" decoding="async">':'';
}
function brandLine(name,fallback='',className=''){
 const label=String(name||'').trim();
 return '<span class="brandLine '+className+'"><span class="brandName">'+e(label||fallback)+'</span>'+(label?brandMark(label):'')+'</span>';
}
// Do not show a broken image, or the tiny generic favicon fallback.
function syncBrandImage(img){
 if(!img.matches?.('img.brandMark'))return;
 const good=img.complete&&img.naturalWidth>0&&(!img.dataset.webBrand||img.naturalWidth>=32);
 img.classList.toggle('isReady',good);
}
document.addEventListener('load',ev=>syncBrandImage(ev.target),true);
document.addEventListener('error',ev=>syncBrandImage(ev.target),true);
function brandLogoEditor(){
 return '<div class="brandLogoEditor"><div class="brandLogoHeader"><span id="brandLogoPreview"></span><div><strong>Logotip de la marca</strong><p id="brandLogoStatus" class="muted" role="status"></p></div></div><div class="brandLogoActions"><label class="secondary brandLogoUpload">Afegir logotip<input id="brandLogoFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Afegir logotip de la marca"></label><button type="button" class="secondary" id="brandLogoReset" hidden>Usar automàtic</button></div></div>';
}
function bindBrandLogo(form){
 const input=form.elements.brand,file=form.querySelector('#brandLogoFile'),preview=form.querySelector('#brandLogoPreview'),status=form.querySelector('#brandLogoStatus'),reset=form.querySelector('#brandLogoReset');
 const draft=new Map();form.brandLogoDraft=draft;let generation=0;
 const value=()=>{const key=brandKey(input.value);return draft.has(key)?draft.get(key):savedBrandLogo(input.value)};
 function renderLogo(){
  const name=input.value.trim(),custom=value(),domain=brandDomain(name);
  preview.innerHTML=name?brandMark(name,custom):'';
  preview.querySelectorAll('img').forEach(syncBrandImage);
  status.textContent=!name?'Escriu primer la marca.':custom?'Logotip personalitzat, compartit amb les peces de la mateixa marca.':domain?'Icona del web de la marca quan està disponible.':'Afig una imatge del logotip.';
  file.disabled=!brandKey(name);reset.hidden=!custom;
 }
 input.addEventListener('input',()=>{generation++;form.dataset.logoBusy='';file.value='';renderLogo()});
 file.addEventListener('change',async()=>{
  const selected=file.files[0],key=brandKey(input.value);if(!selected||!key)return;
  const token=++generation;form.dataset.logoBusy='1';status.textContent='Preparant el logotip…';
  let url;
  try{
   if(selected.size>12*1024*1024||!/^image\/(png|jpeg|webp|gif)$/.test(selected.type))throw Error('Invalid image');
   url=URL.createObjectURL(selected);const img=new Image();img.src=url;await img.decode();
   if(generation!==token||!form.isConnected)return;
   const scale=Math.min(1,256/Math.max(img.naturalWidth,img.naturalHeight));
   const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   const logo=safeBrandLogo(canvas.toDataURL('image/png'));if(!logo)throw Error('Invalid logo');
   draft.set(key,logo);renderLogo();
  }catch{if(generation===token&&form.isConnected)status.textContent='No s’ha pogut obrir la imatge. Prova amb PNG o JPEG.'}
  finally{if(url)URL.revokeObjectURL(url);if(generation===token){form.dataset.logoBusy='';file.value=''}}
 });
 reset.addEventListener('click',()=>{generation++;form.dataset.logoBusy='';draft.set(brandKey(input.value),'');file.value='';renderLogo()});
 renderLogo();
}
function brandLogosAfterSave(form,brand){
 const logos={...(state.brandLogos||{})},key=brandKey(brand),draft=form.brandLogoDraft;
 if(key&&draft?.has(key)){const logo=safeBrandLogo(draft.get(key));if(logo)logos[key]=logo;else delete logos[key]}
 return logos;
}
function validBrandLogos(value){
 if(value===undefined)return {};
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid brand logos');
 const entries=Object.entries(value);
 if(entries.length>1000||entries.some(([key,v])=>!/^brand:[a-z0-9.-]{1,100}$/.test(key)||!safeBrandLogo(v)))throw Error('Invalid brand logo');
 return Object.fromEntries(entries);
}

function itemCard(x){
 const size=x.size?'Talla '+x.size:'';
 return '<article class="item"><button class="tile" data-detail="'+e(x.id)+'"><div class="photo">'+photoHtml(x)+'</div><div class="meta">'+brandLine(x.brand,tr(x.category),'cardLabel')+'<strong>'+e(x.name)+'</strong>'+(size?'<small>'+e(size)+'</small>':'')+'<div class="cardBottom">'+(colorDots(x)||'<span></span>')+(x.price!==''&&x.price!=null?'<span class="cardPrice">'+e(money(x.price))+'</span>':'')+'</div></div></button><button class="heart '+(x.favorite?'on':'')+'" aria-label="'+(x.favorite?'Traure de preferits':'Afegir a preferits')+'" aria-pressed="'+!!x.favorite+'" data-fav="'+e(x.id)+'">'+icon('heart')+'</button></article>'
}
function stats(interactive=false){let blocks=[['closet','Peces',state.items.length,'closet'],['outfits','Conjunts',state.outfits.length,'outfits'],['heart','Preferides',state.items.filter(x=>x.favorite).length,'favorites']];return '<div class="stats">'+blocks.map(([ic,label,total,key])=>{let content='<span class="statIcon">'+icon(ic)+'</span><b>'+total+'</b><small>'+label+'</small>';return interactive?'<button class="stat" data-stat="'+key+'">'+content+'</button>':'<div class="stat">'+content+'</div>'}).join('')+'</div>'}
let categoriesExpanded=false;
const mainCategories=['Camisetas','Sudaderas','Pantalones','Zapatillas'];
function home(){const shortcuts=categoriesExpanded?[...mainCategories,...cats.filter(c=>!mainCategories.includes(c))]:mainCategories;$('#app').innerHTML='<section class="homeDate"><p class="eyebrow">'+new Date().toLocaleDateString('ca-ES-valencia',{weekday:'long',day:'numeric',month:'long'})+'</p></section>'+stats(true)+'<div class="sectionHead"><h2>Categories</h2><button class="textLink" data-all>Vore tot ›</button></div><div id="homeCategories" class="categoryGrid">'+shortcuts.map(c=>'<button class="categoryTile" data-shortcut="'+e(c)+'"><span class="categoryIcon">'+categoryIcon(c)+'</span><span>'+e(tr(c))+'</span><small>'+state.items.filter(x=>x.category===c).length+'</small></button>').join('')+'</div><button class="categoryExpand" data-expand-categories aria-expanded="'+categoriesExpanded+'" aria-controls="homeCategories">'+(categoriesExpanded?'Mostrar menys categories':'Vore totes les categories')+' <span aria-hidden="true">'+(categoriesExpanded?'⌃':'⌄')+'</span></button><div class="sectionHead"><h2>Col·leccions</h2></div>'+collectionCards()+'<div class="sectionHead"><h2>Últimes peces</h2><button class="textLink" data-all>Vore totes ›</button></div><div class="grid homeGrid">'+state.items.slice().reverse().slice(0,5).map(itemCard).join('')+'<button class="addTile" data-go="add"><span class="plusCircle">'+icon('add')+'</span><strong>Afegir peça</strong></button></div>'}
const categoryAssets={Camisetas:'tee',Polos:'polo',Camisas:'shirt','Jerséis':'jumper',Sudaderas:'hoodie',Pantalones:'trousers',Bermudas:'shorts',Chaquetas:'blazer',Abrigos:'coat',Zapatillas:'sneaker',Zapatos:'oxford',Accesorios:'watch',Otros:'folded'};
function categoryIcon(c){return '<span class="fashionGlyph" style="--glyph:url(./wardrobe-'+(categoryAssets[c]||'tee')+'.png)" aria-hidden="true"></span>'}

function filterOption(list,selected,all){return '<option value="">'+e(all)+'</option>'+list.map(v=>'<option value="'+e(v)+'" '+(selected===v?'selected':'')+'>'+e(tr(v))+'</option>').join('')}
function closet(){const totalInCollection=styleFilter?state.items.filter(x=>x.style===styleFilter).length:state.items.length;const brands=[...new Set(state.items.map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ca'));const colors=[...new Set(state.items.flatMap(garmentColors))].sort((a,b)=>tr(a).localeCompare(tr(b),'ca'));$('#app').innerHTML='<h1>'+e(styleName(styleFilter)||'El meu armari')+'</h1><p class="muted" id="wardrobeCount">'+totalInCollection+(totalInCollection===1?' peça registrada':' peces registrades')+'</p><div class="search"><input id="search" type="search" placeholder="Busca marca, color, peça…" aria-label="Busca peces" value="'+e(query)+'"><button class="secondary squareButton" id="favFilter" aria-label="Preferides" aria-pressed="'+favorite+'">'+icon('heart')+'</button><button class="secondary squareButton filterToggle" id="toggleFilters" aria-label="Filtres" aria-expanded="'+filtersOpen+'">☷'+(currentFilters()?'<i>'+currentFilters()+'</i>':'')+'</button></div>'+(styleFilter?'<div class="collectionActive"><span>'+e(styleName(styleFilter))+'</span><button class="textLink" data-clear-style>Vore tot ×</button></div>':'')+'<div class="chips">'+['Todas',...cats].map(c=>'<button class="chip '+(filter===c?'active':'')+'" data-cat="'+e(c)+'">'+(c==='Todas'?'':categoryIcon(c))+e(tr(c))+'</button>').join('')+'</div><div id="filterPanel" class="filterPanel '+(filtersOpen?'':'hidden')+'"><div class="fields"><label>Marca<select id="brandFilter">'+filterOption(brands,brandFilter,'Totes les marques')+'</select></label><label>Color<select id="colorFilter">'+filterOption(colors,colorFilter,'Tots els colors')+'</select></label><label>Temporada<select id="seasonFilter">'+filterOption(seasonList,seasonFilter,'Totes les temporades')+'</select></label><label>Col·lecció<select id="styleFilter">'+styleOptions(styleFilter,'Totes les col·leccions')+'</select></label><label>Ordena per<select id="sortFilter">'+[['recent','Més recents'],['name','Nom (A-Z)'],['low','Preu més baix'],['high','Preu més alt']].map(([v,t])=>'<option value="'+v+'" '+(sortBy===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><button class="secondary wide" id="clearFilters">Restablir filtres</button></div><div class="catalogToolbar"><span id="resultCount" class="muted"></span><div class="viewToggle" role="group" aria-label="Columnes"><button data-columns="2" aria-label="Dues columnes" aria-pressed="'+(prefs.columns==='2')+'">▦</button><button data-columns="3" aria-label="Tres columnes" aria-pressed="'+(prefs.columns==='3')+'">▥</button></div></div><div id="results"></div>';results();$('#search').addEventListener('input',ev=>{query=ev.target.value;results()});$('#brandFilter').onchange=ev=>{brandFilter=ev.target.value;results()};$('#colorFilter').onchange=ev=>{colorFilter=ev.target.value;results()};$('#seasonFilter').onchange=ev=>{seasonFilter=ev.target.value;results()};$('#styleFilter').onchange=ev=>{styleFilter=ev.target.value;closet()};$('#sortFilter').onchange=ev=>{sortBy=ev.target.value;results()};$('#toggleFilters').onclick=()=>{filtersOpen=!filtersOpen;$('#filterPanel').classList.toggle('hidden',!filtersOpen);$('#toggleFilters').setAttribute('aria-expanded',filtersOpen)};$('#clearFilters').onclick=()=>{resetFilters();closet()}}

function matchingItems(){let q=fold(query.trim());let found=state.items.filter(x=>(filter==='Todas'||x.category===filter)&&(!favorite||x.favorite)&&(!brandFilter||x.brand===brandFilter)&&(!colorFilter||garmentColors(x).includes(colorFilter))&&(!seasonFilter||garmentSeasons(x).includes(seasonFilter))&&(!styleFilter||x.style===styleFilter)&&fold([x.name,x.brand,x.color,displayColors(x),x.category,tr(x.category),x.size,x.season,displaySeasons(x)].join(' ')).includes(q)).reverse();if(sortBy==='name')found.sort((a,b)=>a.name.localeCompare(b.name,'ca'));if(sortBy==='low'||sortBy==='high'){found.sort((a,b)=>{let ap=a.price===''||a.price==null,bp=b.price===''||b.price==null;if(ap!==bp)return ap?1:-1;return sortBy==='low'?Number(a.price)-Number(b.price):Number(b.price)-Number(a.price)})}return found}
function results(){let found=matchingItems();$('#resultCount').textContent=found.length+(found.length===1?' peça':' peces');$('#toggleFilters').innerHTML='☷'+(currentFilters()?'<i>'+currentFilters()+'</i>':'');$('#results').innerHTML=found.length?'<div class="grid catalogGrid">'+found.map(itemCard).join('')+'</div>':empty('No hi ha peces','Afig peces o modifica els filtres.','Afegir peça','add')}
function opts(arr,selected){return arr.map(v=>'<option value="'+e(v)+'" '+(selected===v?'selected':'')+'>'+e(tr(v))+'</option>').join('')}
function field(label,key,x,type='text'){return '<label>'+label+'<input name="'+key+'" type="'+type+'" '+(key==='name'?'required maxlength="100"':'maxlength="100"')+(type==='number'?' min="0" step="0.01"':'')+' value="'+e(x[key])+'"></label>'}
// Collection suggestions are local, explainable and always editable.
// Category and descriptive words have more weight than photo colour.
const collectionPriors={
 Camisetas:[3,0,2,7],Polos:[9,3,4,5],Camisas:[7,7,3,3],'Jerséis':[7,3,5,4],Sudaderas:[0,-4,2,10],
 Pantalones:[5,5,3,5],Bermudas:[4,0,3,7],Chaquetas:[7,6,6,4],Abrigos:[7,7,5,2],Zapatillas:[2,-3,3,10],Zapatos:[8,9,4,1],Accesorios:[5,5,4,3],Otros:[2,2,2,2]
};
const collectionOrder=['classic','elegant','vintage','casual'];
const collectionClues=[
 {pattern:/\b(lino|lli|linen|chino|polo|cardigan|rebeca|gabardina|trench|mocasi|loafer|sailor|marinero|punt|punto|cable knit|tweed)/,weights:[12,3,3,1]},
 {pattern:/\b(pinces|pinzas|pleated|llana|lana|wool|americana|blazer)/,weights:[8,8,2,0]},
 {pattern:/\b(traje|vestit|sastre|tailored|smoking|esmoquin|frac|corbata|cufflinks|gemelos|dress shirt|formal|elegant)/,weights:[2,16,0,-6]},
 {pattern:/\b(oxford|derby|brogue)/,weights:[6,10,2,-3]},
 {pattern:/\b(vintage|retro|antigu|antic|old school|pana|corduroy|suede|camussa|ante|bomber|aviador|western)/,weights:[1,0,17,1]},
 {pattern:/\b(cuero|pell|leather)/,weights:[3,4,6,1]},
 {pattern:/\b(cargo|jogger|chandal|xandall|hoodie|dessuadora|sudadera|streetwear|esportiu|deportivo|running|sneaker|bamba|sabatilla|zapatilla|camiseta|samarreta|oversize)/,weights:[-3,-9,1,16]},
 {pattern:/\b(texans|vaquero|jeans|denim)/,weights:[1,-5,5,9]}
];
function textStyleScores(value){
 const t=fold(value).replace(/[_-]+/g,' '),scores=[0,0,0,0];
 for(const clue of collectionClues)if(clue.pattern.test(t))clue.weights.forEach((v,i)=>scores[i]+=v);
 return scores;
}
function detectCollection(item,photoColors=[],filename=''){
 const scores=(collectionPriors[item.category]||[0,0,0,0]).slice();
 const words=textStyleScores([item.name,item.notes].filter(Boolean).join(' ')),fileWords=textStyleScores(filename);
 words.forEach((n,i)=>scores[i]+=n);fileWords.forEach((n,i)=>scores[i]+=.45*n);
 const entered=garmentColors(item),colors=entered.length?entered:photoColors;
 for(const c of colors){
  const weights={
   'Crema':[3,1,2,1],'Beige':[3,2,2,1],'Camel':[3,2,3,0],'Marrón':[2,1,3,1],'Verde oliva':[2,0,3,2],
   'Azul marino':[3,3,1,1],'Negro':[1,3,1,2],'Blanco':[2,2,1,2],'Gris':[1,2,1,2],'Burdeos':[1,2,3,0],
   'Azul':[1,0,2,3],'Azul claro':[2,1,1,3],'Multicolor':[0,-2,1,3]
  }[c]||[0,-1,1,2];
  weights.forEach((n,i)=>scores[i]+=n/Math.max(1,colors.length));
 }
 // Context resolves the common ambiguity between Oxford shirts and dress shoes.
 const t=fold(item.name);
 if(item.category==='Camisas'&&/\boxford/.test(t))scores[0]+=7;
 if(item.category==='Zapatos'&&/\boxford|\bderby/.test(t))scores[1]+=5;
 const order=collectionOrder.map((key,i)=>({key,score:scores[i]})).sort((a,b)=>b.score-a.score);
 return {key:order[0].key,uncertain:order[0].score-order[1].score<3,colors,source:entered.length?'metadata':photoColors.length?'photo':'metadata'};
}
const photoPalette=palette.filter(x=>/^#[0-9a-f]{6}$/i.test(x[1])).map(([name,value])=>({name,r:parseInt(value.slice(1,3),16),g:parseInt(value.slice(3,5),16),b:parseInt(value.slice(5,7),16)}));
function nearestPhotoColor(r,g,b){
 let best=Infinity,key='Gris';
 for(const c of photoPalette){const d=2*(r-c.r)**2+4*(g-c.g)**2+3*(b-c.b)**2;if(d<best){best=d;key=c.name}}
 return key;
}
function estimatePhotoColors(data,w,h){
 let transparent=0,opaque=0,white=0,counts=new Map();
 for(let i=3;i<data.length;i+=4){if(data[i]<60)transparent++;else opaque++}
 const cutout=transparent>data.length/4*.08;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(data[i+3]<170)continue;
  if(!cutout&&(x<w*.16||x>w*.84||y<h*.12||y>h*.88))continue;
  const r=data[i],g=data[i+1],b=data[i+2];
  if(!cutout&&Math.min(r,g,b)>240){white++;continue}
  const key=nearestPhotoColor(r,g,b);counts.set(key,(counts.get(key)||0)+1);
 }
 const sorted=[...counts].sort((a,b)=>b[1]-a[1]),total=sorted.reduce((n,x)=>n+x[1],0);
 if(!total)return white?['Blanco']:[];
 // One dominant colour is a deliberately weak clue, not a garment-style classifier.
 const first=sorted[0][0],out=[first];
 if(sorted[1]&&sorted[1][1]/total>.28&&sorted[1][0]!==first)out.push(sorted[1][0]);
 return out;
}
async function analyseGarmentPhoto(form){
 const source=photo;if(!form||!safePhoto(source))return;
 const token=String(Number(form.dataset.photoToken||0)+1);form.dataset.photoToken=token;
 try{
  const img=new Image();img.src=source;await img.decode();
  if($('#garmentForm')!==form||photo!==source||token!==form.dataset.photoToken)return;
  const c=document.createElement('canvas'),ratio=Math.min(1,96/Math.max(img.naturalWidth,img.naturalHeight));
  c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
  form.dataset.photoColors=JSON.stringify(estimatePhotoColors(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height));
 }catch{if($('#garmentForm')===form&&token===form.dataset.photoToken)form.dataset.photoColors='[]'}
 if($('#garmentForm')===form&&photo===source&&token===form.dataset.photoToken)updateAutoCollection(form);
}
function updateAutoCollection(form,force=false){
 if(!form||$('#garmentForm')!==form)return;
 const select=form.elements.style,status=$('#collectionStatus');if(!select||!status)return;
 if(force)form.dataset.styleMode='auto';
 if(form.dataset.styleMode==='manual'){status.textContent='Col·lecció triada manualment. No es canviarà automàticament.';return}
 const data=new FormData(form),name=String(data.get('name')||''),category=String(data.get('category')||''),notes=String(data.get('notes')||'');
 let photoColors=[];try{photoColors=JSON.parse(form.dataset.photoColors||'[]')}catch{}
 if(!name.trim()&&!notes.trim()&&!photo&&!form.dataset.categoryKnown&&!data.getAll('colors').length&&!String(data.get('customColor')||'').trim()){
  select.value='';status.textContent='S’assignarà automàticament quan afiges la foto o els detalls.';return;
 }
 const color=[...data.getAll('colors'),...splitValues(String(data.get('customColor')||''))].join(', ');
 const result=detectCollection({name,category:(form.dataset.categoryKnown||name.trim())?category:'',notes,color},photoColors,form.dataset.photoFilename||'');
 select.value=result.key;
 status.textContent='Proposta automàtica: '+styleName(result.key)+'. '+(result.uncertain||!name.trim()?'Revisa-la si cal.':'Pots canviar-la si ho preferixes.');
}
function bindAutoCollection(form,item){
 form.dataset.styleMode=editing&&item.style&&!item.styleAuto?'manual':'auto';
 if(editing)form.dataset.categoryKnown='true';
 form.dataset.photoColors='[]';
 form.addEventListener('change',ev=>{
  if(ev.target.name==='style'){form.dataset.styleMode='manual';updateAutoCollection(form);return}
  if(ev.target.name==='category')form.dataset.categoryKnown='true';
  if(['category','colors','customColor','name','notes'].includes(ev.target.name))updateAutoCollection(form);
 });
 form.addEventListener('input',ev=>{if(['name','notes','customColor'].includes(ev.target.name))updateAutoCollection(form)});
 $('#detectCollection').onclick=()=>{updateAutoCollection(form,true);if(photo)analyseGarmentPhoto(form)};
 updateAutoCollection(form);
 if(photo)analyseGarmentPhoto(form);
}

function add(){const x=state.items.find(i=>i.id===editing)||{};$('#app').innerHTML='<h1>'+(editing?'Editar peça':'Nova peça')+'</h1><p class="muted">Guarda els detalls de la teua roba.</p><form id="garmentForm"><div class="upload"><img class="preview '+(photo?'':'hidden')+'" id="preview" alt="Vista prèvia de la peça" src="'+(safePhoto(photo)||'')+'"><label>Foto de la peça<input id="photoFile" type="file" accept="image/*"></label><label class="space">O fes una foto<input id="cameraFile" type="file" accept="image/*" capture="environment"></label><button type="button" class="secondary wide space '+(photo?'':'hidden')+'" id="removePhoto">Traure foto</button><button type="button" class="secondary wide space '+(photo?'':'hidden')+'" id="cleanPhoto">Llevar fons amb IA</button><button type="button" class="secondary wide space '+(photo?'':'hidden')+'" id="cleanHanger">Llevar perxa</button><button type="button" class="secondary wide space '+(photoOriginal?'':'hidden')+'" id="restorePhoto">Recuperar foto original</button><p class="muted photoStatus" id="photoStatus" role="status">En afegir una foto, s’intenta llevar el fons automàticament. La primera vegada cal Internet.</p></div>'+field('Nom *','name',x)+'<label>Categoria<select name="category">'+opts(cats,x.category)+'</select></label><label>Col·lecció<select name="style">'+styleOptions(x.style??(!editing?styleFilter:''))+'</select></label><div class="autoCollectionInfo"><p class="muted" id="collectionStatus" role="status"></p><button class="textLink" type="button" id="detectCollection">Detectar automàticament</button></div><div class="fields">'+field('Marca','brand',x)+field('Talla','size',x)+field('Preu (€)','price',x,'number')+'</div>'+brandLogoEditor()+colorFields(x)+seasonFields(x)+'<label>Notes<textarea name="notes" rows="3" maxlength="1000">'+e(x.notes)+'</textarea></label><button class="primary wide" type="submit">Guardar peça</button>'+(editing?'<button type="button" class="secondary wide" data-go="closet">Cancel·lar</button>':'')+'</form>';$('#photoFile').onchange=pickPhoto;$('#cameraFile').onchange=pickPhoto;$('#removePhoto').onclick=()=>{photo='';photoOriginal='';$('#cleanPhoto').classList.add('hidden');$('#cleanHanger').classList.add('hidden');$('#restorePhoto').classList.add('hidden');$('#preview').classList.add('hidden');$('#removePhoto').classList.add('hidden');$('#photoFile').value='';$('#cameraFile').value='';const form=$('#garmentForm');form.dataset.photoColors='[]';form.dataset.photoFilename='';form.dataset.photoToken=String(Number(form.dataset.photoToken||0)+1);updateAutoCollection(form)};$('#cleanPhoto').onclick=cleanBackground;$('#cleanHanger').onclick=openHangerEditor;$('#restorePhoto').onclick=restorePhoto;$('#garmentForm').onsubmit=saveGarment;bindSeasons();bindAutoCollection($('#garmentForm'),x);bindBrandLogo($('#garmentForm'))}
async function pickPhoto(ev){const file=ev.target.files[0];if(!file)return;const form=$('#garmentForm');if(!form)return;const submit=form.querySelector('[type=submit]');submit.disabled=true;try{const url=URL.createObjectURL(file);let img=new Image();try{img.src=url;await img.decode();if($('#garmentForm')!==form)return;let ratio=Math.min(1,1100/Math.max(img.width,img.height));let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);photo=canvas.toDataURL('image/jpeg',.83);photoOriginal='';$('#cleanPhoto').classList.remove('hidden');$('#cleanHanger').classList.remove('hidden');$('#restorePhoto').classList.add('hidden');$('#preview').src=photo;$('#preview').classList.remove('hidden');$('#removePhoto').classList.remove('hidden');form.dataset.photoFilename=file.name||'';form.dataset.photoColors='[]';updateAutoCollection(form);analyseGarmentPhoto(form);await cleanBackground()}finally{URL.revokeObjectURL(url)}}catch{toast('No s’ha pogut obrir la foto. Prova amb JPEG o PNG.')}finally{submit.disabled=false}}
let segmentWorker,segmentBusy=false;
function inferMask(pixels,onProgress){
 if(segmentBusy)return Promise.reject(Error('Segmentation already running'));segmentBusy=true;
 return new Promise((resolve,reject)=>{
  try{if(!segmentWorker)segmentWorker=new Worker('./segment-worker.js?v=2.1');const worker=segmentWorker;
   let timer=setTimeout(()=>{worker.terminate();segmentWorker=null;segmentBusy=false;reject(Error('Timeout'))},150000);
   const finish=(err,mask)=>{clearTimeout(timer);segmentBusy=false;worker.onmessage=null;worker.onerror=null;if(err){worker.terminate();segmentWorker=null;reject(err)}else resolve(mask)};
   worker.onerror=()=>finish(Error('Worker unavailable'));
   worker.onmessage=ev=>{const m=ev.data;if(m.type==='progress')onProgress(m.stage==='model'?'Preparant el model d’IA…':'Detectant la peça…');else if(m.type==='result')finish(null,new Uint8ClampedArray(m.alpha));else if(m.type==='error')finish(Error(m.message))};
   worker.postMessage({pixels:pixels.buffer},[pixels.buffer])
  }catch(err){if(segmentWorker)segmentWorker.terminate();segmentWorker=null;segmentBusy=false;reject(err)}
 });
}
async function cutoutPhoto(source,onProgress=()=>{}){
 const img=new Image();img.src=source;await img.decode();
 const small=document.createElement('canvas');small.width=small.height=320;const ctx=small.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,320,320);ctx.drawImage(img,0,0,320,320);
 const data=ctx.getImageData(0,0,320,320).data;const alpha=await inferMask(data,onProgress);
 const mask=document.createElement('canvas');mask.width=mask.height=320;const mc=mask.getContext('2d');const rgba=mc.createImageData(320,320);for(let i=0;i<alpha.length;i++){rgba.data[i*4]=rgba.data[i*4+1]=rgba.data[i*4+2]=255;rgba.data[i*4+3]=alpha[i]}mc.putImageData(rgba,0,0);
 const result=document.createElement('canvas');result.width=img.width;result.height=img.height;const rc=result.getContext('2d');rc.drawImage(img,0,0);rc.globalCompositeOperation='destination-in';rc.imageSmoothingEnabled=true;rc.drawImage(mask,0,0,result.width,result.height);rc.globalCompositeOperation='source-over';
 return result.toDataURL('image/png');
}
async function cleanBackground(){
 if(!safePhoto(photo))return;const form=$('#garmentForm'),button=$('#cleanPhoto'),submit=form.querySelector('[type=submit]');button.disabled=true;submit.disabled=true;const locked=['#photoFile','#cameraFile','#removePhoto','#restorePhoto','#cleanHanger'].map(k=>$(k)).filter(Boolean);locked.forEach(x=>x.disabled=true);
 try{const activePhoto=photo;const source=photoOriginal||photo;const newPhoto=await cutoutPhoto(source,msg=>{if($('#garmentForm')===form)$('#photoStatus').textContent=msg});if($('#garmentForm')!==form||photo!==activePhoto)return;photoOriginal=source;photo=newPhoto;$('#preview').src=photo;$('#restorePhoto').classList.remove('hidden');$('#photoStatus').textContent='Fons llevat amb IA. Si queda la perxa, toca «Llevar perxa» abans de guardar.';toast('Fons llevat. Pots recuperar la foto original.');analyseGarmentPhoto(form)}
 catch{if($('#garmentForm')===form){$('#photoStatus').textContent='No s’ha pogut llevar el fons. La foto original continua intacta.';toast('No s’ha pogut carregar o executar la IA. Torna-ho a provar amb Internet.')}}
 finally{button.disabled=false;submit.disabled=false;locked.forEach(x=>x.disabled=false)}
}
// Local, conservative hanger post-processing. The existing AI cutout supplies
// the foreground mask; this step uses colour, location and connected regions.
function hangerBounds(data,w,h){
 let x0=w,y0=h,x1=-1,y1=-1,opaque=0,clear=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=data[4*(y*w+x)+3];if(a<16)clear++;
  if(a<64)continue;opaque++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
 }
 return {x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1,opaque,clear};
}
function hangerLuma(d,p){return .2126*d[p]+.7152*d[p+1]+.0722*d[p+2]}
function hangerChroma(d,p){return Math.max(d[p],d[p+1],d[p+2])-Math.min(d[p],d[p+1],d[p+2])}
// Fabric colour protection. Hue is compared independently of brightness so
// dark folds and shadows of a blue polo are not mistaken for a grey hanger.
function hangerFabricProfile(data,w,h,b=hangerBounds(data,w,h)){
 if(b.w<30||b.h<40)return null;
 const samples=[];
 for(let y=Math.round(b.y0+b.h*.39);y<b.y0+b.h*.72;y+=3){
  for(let x=Math.round(b.x0+b.w*.35);x<b.x0+b.w*.65;x+=3){
   const p=(y*w+x)*4;if(data[p+3]<220)continue;
   samples.push([data[p],data[p+1],data[p+2]]);
  }
 }
 if(samples.length<15)return null;
 const rgb=[0,1,2].map(c=>{const a=samples.map(v=>v[c]).sort((a,b)=>a-b);return a[Math.floor(a.length/2)]});
 const mean=(rgb[0]+rgb[1]+rgb[2])/3,vec=rgb.map(v=>v-mean),norm=Math.hypot(...vec);
 return {lum:.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2],chroma:Math.max(...rgb)-Math.min(...rgb),vec,norm};
}
function matchesHangerFabric(data,p,fabric){
 if(!fabric||fabric.chroma<24||fabric.norm<15)return false;
 const r=data[p],g=data[p+1],b=data[p+2],mean=(r+g+b)/3;
 const ch=Math.max(r,g,b)-Math.min(r,g,b),vec=[r-mean,g-mean,b-mean],norm=Math.hypot(...vec);
 if(ch<7||norm<5||ch/Math.max(1,mean)<.09)return false;
 return (vec[0]*fabric.vec[0]+vec[1]*fabric.vec[1]+vec[2]*fabric.vec[2])/(norm*fabric.norm)>.86;
}
function protectedHangerPixel(data,p,fabric,reference){
 // Preserve coloured fabric, including moderately saturated edge pixels.
 // The uncut source provides an extra check even when alpha blending muted a colour.
 return matchesHangerFabric(data,p,fabric)||Boolean(reference&&matchesHangerFabric(reference,p,fabric))||hangerChroma(data,p)>34;
}
// Restore only confidently identifiable, visible fabric from the original in a
// small zone around the collar. Unlike generative fill, no hidden fabric is invented.
function recoverHangerFabric(image,reference,w,h){
 if(!reference||reference.length!==image.data.length)return 0;
 const d=image.data,b=hangerBounds(d,w,h),fabric=hangerFabricProfile(d,w,h,b);
 if(!fabric||fabric.chroma<34||b.clear<w*h*.006)return 0;
 const n=w*h,seen=new Uint8Array(n),distance=new Uint8Array(n),queue=new Int32Array(n);
 const cx=(b.x0+b.x1)/2,left=Math.max(0,Math.floor(cx-b.w*.34)),right=Math.min(w-1,Math.ceil(cx+b.w*.34));
 const top=Math.max(0,Math.floor(b.y0-b.h*.04)),bottom=Math.min(h-1,Math.ceil(b.y0+b.h*.23)),limit=Math.min(28,Math.max(4,Math.round(b.w*.027)));
 let head=0,tail=0,count=0;
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const i=y*w+x,p=i*4;
  if(d[p+3]>=240&&matchesHangerFabric(d,p,fabric)&&matchesHangerFabric(reference,p,fabric)){seen[i]=1;queue[tail++]=i}
 }
 function visit(i,dist){
  if(seen[i]||!matchesHangerFabric(reference,i*4,fabric)||reference[i*4+3]<220)return;
  if(hangerChroma(reference,i*4)<Math.max(13,fabric.chroma*.22))return;
  seen[i]=1;distance[i]=dist;queue[tail++]=i;
 }
 const restore=[];
 while(head<tail){
  const i=queue[head++],x=i%w,y=Math.floor(i/w),dist=distance[i];if(dist>=limit)continue;
  if(x>left)visit(i-1,dist+1);if(x<right)visit(i+1,dist+1);if(y>top)visit(i-w,dist+1);if(y<bottom)visit(i+w,dist+1);
  if(dist&&d[i*4+3]<240)restore.push(i);
 }
 // If the colour spans an unexpectedly large area, abstain.
 if(restore.length>b.opaque*.035)return 0;
 for(const i of restore){const p=i*4;d[p]=reference[p];d[p+1]=reference[p+1];d[p+2]=reference[p+2];d[p+3]=reference[p+3];count++}
 return count;
}
function proposeHangerMask(data,w,h,reference=null){
 const b=hangerBounds(data,w,h),n=w*h;
 if(b.w<30||b.h<40||b.opaque<n*.025||b.clear<n*.006)return null;
 const fabric=hangerFabricProfile(data,w,h,b);
 if(!fabric||fabric.lum>155)return null;
 const luminance=fabric.lum;
 const cx=(b.x0+b.x1)/2,left=Math.max(0,Math.floor(cx-b.w*.29)),right=Math.min(w-1,Math.ceil(cx+b.w*.29));
 let shoulderY=b.y0+b.h*.27;
 for(let y=b.y0;y<Math.min(b.y1,b.y0+b.h*.42);y++){
  let count=0;for(let x=b.x0;x<=b.x1;x++)if(data[(y*w+x)*4+3]>150)count++;
  if(count>b.w*.55){shoulderY=y;break}
 }
 const bottom=Math.min(b.y0+b.h*.27,shoulderY+b.h*.025,b.y1),seedLimit=Math.min(bottom,b.y0+b.h*.20);
 if(bottom-b.y0<6)return null;
 const eligible=new Uint8Array(n),selected=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 for(let y=b.y0;y<=bottom;y++)for(let x=left;x<=right;x++){
  const i=y*w+x,p=i*4;if(data[p+3]<16)continue;
  const lum=hangerLuma(data,p),ch=hangerChroma(data,p);
  if(ch<=34&&lum>Math.max(125,luminance+48)&&!protectedHangerPixel(data,p,fabric,reference))eligible[i]=1;
 }
 // Only components that touch the outside of the garment near its top.
 for(let y=b.y0;y<=seedLimit;y++)for(let x=left;x<=right;x++){
  const i=y*w+x;if(!eligible[i])continue;
  const edge=x===0||x===w-1||y===0||y===h-1||data[(i-1)*4+3]<20||data[(i+1)*4+3]<20||data[(i-w)*4+3]<20||data[(i+w)*4+3]<20;
  if(edge){selected[i]=1;queue[tail++]=i}
 }
 while(head<tail){
  const i=queue[head++],x=i%w,y=Math.floor(i/w);
  if(x>left&&eligible[i-1]&&!selected[i-1]){selected[i-1]=1;queue[tail++]=i-1}
  if(x<right&&eligible[i+1]&&!selected[i+1]){selected[i+1]=1;queue[tail++]=i+1}
  if(y>b.y0&&eligible[i-w]&&!selected[i-w]){selected[i-w]=1;queue[tail++]=i-w}
  if(y<Math.floor(bottom)&&eligible[i+w]&&!selected[i+w]){selected[i+w]=1;queue[tail++]=i+w}
 }
 if(tail<Math.max(18,b.opaque*.0005)||tail>b.opaque*.07)return null;
 return {mask:selected,count:tail};
}
// Optional local texture reconstruction for a clearly coloured, collared garment.
// Never changes visible fabric. Only approximates the small area hidden by the hanger.
function reconstructHangerNeck(image,w,h,reference){
 const d=image.data,b=hangerBounds(d,w,h),fabric=hangerFabricProfile(d,w,h,b);
 if(!reference||reference.length!==d.length||!fabric||fabric.chroma<34||b.w<60||b.h<70||b.clear<w*h*.006)return null;
 const cx=(b.x0+b.x1)/2,step=Math.max(2,Math.round(b.w*.007));
 const top=Math.max(0,Math.floor(b.y0-b.h*.02)),bottom=Math.min(h-1,Math.ceil(b.y0+b.h*.24));
 const colored=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&reference[(y*w+x)*4+3]>220&&matchesHangerFabric(reference,(y*w+x)*4,fabric)&&hangerChroma(reference,(y*w+x)*4)>Math.max(14,fabric.chroma*.23);
 const first=new Int32Array(w);first.fill(-1);
 for(let x=Math.max(0,Math.floor(cx-b.w*.27));x<=Math.min(w-1,Math.ceil(cx+b.w*.27));x++){
  for(let y=top;y<bottom-step;y++){if(colored(x,y)&&colored(x,y+step)&&colored(x,y+Math.floor(step/2))){first[x]=y;break}}
 }
 function anchor(sign){
  const a=Math.max(0,Math.round(cx+Math.min(sign*b.w*.19,sign*b.w*.04))),z=Math.min(w-1,Math.round(cx+Math.max(sign*b.w*.19,sign*b.w*.04)));
  let min=Infinity;for(let x=a;x<=z;x++)if(first[x]>=0)min=Math.min(min,first[x]);
  if(!Number.isFinite(min))return null;
  const near=Math.max(2,Math.round(b.h*.010));
  let best=-1;for(let x=a;x<=z;x++)if(first[x]>=0&&first[x]<=min+near&&(best<0||Math.abs(x-cx)<Math.abs(best-cx)))best=x;
  return best<0?null:{x:best,y:first[best]};
 }
 const l=anchor(-1),r=anchor(1);
 if(!l||!r)return null;
 const span=r.x-l.x,mid=Math.round((l.x+r.x)/2),baseline=(l.y+r.y)/2;
 if(span<b.w*.10||span>b.w*.36||Math.abs(l.y-r.y)>b.h*.055||first[mid]<0||first[mid]-baseline<b.h*.014||first[mid]-baseline>b.h*.12)return null;
 let gap=0,columns=0;
 const depth=Math.max(2,Math.min(span*.15,(first[mid]-baseline)*.65));
 // Perform all analysis before writing, so unsuccessful proposals never change the image.
 const changes=[];
 for(let x=l.x+1;x<r.x;x++){
  const t=(x-l.x)/span,curve=Math.round(l.y*(1-t)+r.y*t+depth*Math.sin(Math.PI*t)),end=first[x];
  if(end<0||end>baseline+b.h*.13||end<curve)continue;
  columns++;
  for(let y=curve;y<end;y++){
   const p=(y*w+x)*4;
   if(colored(x,y)){if(d[p+3]<240)changes.push([p,reference[p],reference[p+1],reference[p+2],255]);continue}
   // Never paint over recognisable existing coloured fabric.
   if(d[p+3]>=32&&matchesHangerFabric(d,p,fabric))continue;
   if(d[p+3]<32)gap++;
   // Sample local fabric below this column, avoiding the dark label and seams.
   let donor=-1;
   const offset=(end-y+Math.round(b.w*.012))%Math.max(3,Math.round(b.w*.023));
   for(let dy=step+offset;dy<Math.max(step+offset+3,b.h*.055);dy++){
    const sy=end+dy;if(sy>=h)break;
    if(colored(x,sy)&&hangerChroma(reference,(sy*w+x)*4)>fabric.chroma*.35){donor=(sy*w+x)*4;break}
   }
   if(donor<0)continue;
   // For the first pixel at the proposed silhouette, feather the edge.
   const alpha=y===curve?210:255;
   changes.push([p,reference[donor],reference[donor+1],reference[donor+2],alpha]);
  }
 }
 if(columns<span*.55||gap<Math.max(8,span*.7)||changes.length<Math.max(20,span)||changes.length>b.opaque*.035)return null;
 for(const [p,red,green,blue,a] of changes){d[p]=red;d[p+1]=green;d[p+2]=blue;d[p+3]=a}
 return {count:changes.length,gap,anchors:[l,r]};
}

function eraseHangerRegion(data,w,h,x,y,tolerance=24,reference=null){
 x=Math.max(0,Math.min(w-1,Math.floor(x)));y=Math.max(0,Math.min(h-1,Math.floor(y)));
 const start=y*w+x,p=start*4,bounds=hangerBounds(data,w,h),fabric=hangerFabricProfile(data,w,h,bounds);if(data[p+3]<16||protectedHangerPixel(data,p,fabric,reference))return null;
 const n=w*h,mask=new Uint8Array(n),queue=new Int32Array(n),r=data[p],g=data[p+1],b=data[p+2],threshold=tolerance*tolerance*3;
 let head=0,tail=1;queue[0]=start;mask[start]=1;
 const limit=Math.max(100,Math.floor(bounds.opaque*.07));
 function visit(i){if(mask[i])return;const p=i*4;if(data[p+3]<16||protectedHangerPixel(data,p,fabric,reference))return;const distance=(data[p]-r)**2+(data[p+1]-g)**2+(data[p+2]-b)**2;if(distance>threshold)return;mask[i]=1;queue[tail++]=i}
 while(head<tail){
  const i=queue[head++],cx=i%w,cy=Math.floor(i/w);
  if(cx>0)visit(i-1);if(cx<w-1)visit(i+1);if(cy>0)visit(i-w);if(cy<h-1)visit(i+w);
  if(tail>limit)return null;
 }
 return {mask,count:tail};
}
function applyHangerMask(image,mask){for(let i=0;i<mask.length;i++)if(mask[i])image.data[i*4+3]=0;return image}
let hangerEditorBusy=false;
async function openHangerEditor(){
 const source=photo,sourceOriginal=photoOriginal,form=$('#garmentForm'),dialog=$('#hangerDialog');
 if(!safePhoto(source)||!form||dialog.open||hangerEditorBusy)return;
 hangerEditorBusy=true;
 try{
  const img=new Image();img.src=source;await img.decode();
  if($('#garmentForm')!==form||source!==photo)return;
  dialog.innerHTML='<div class="hangerHead"><h2 id="hangerTitle">Llevar perxa</h2><button type="button" class="iconBtn" id="hangerClose" aria-label="Tancar">×</button></div><div class="hangerBody"><p class="muted" id="hangerStatus" role="status">Preparant la foto...</p><div class="hangerCanvasWrap"><canvas id="hangerCanvas" aria-label="Vista prèvia de la peça; toca la perxa o usa el pinzell"></canvas></div><div class="hangerTools" role="group" aria-label="Ferramenta"><button type="button" class="secondary" id="hangerAuto">Detectar perxa</button><button type="button" class="secondary" id="hangerTap" aria-pressed="true">Tocar color</button><button type="button" class="secondary" id="hangerBrush" aria-pressed="false">Pinzell</button><button type="button" class="secondary" id="hangerRecover" aria-pressed="false">Recuperar teixit</button></div><button type="button" class="secondary wide hangerReconstruct" id="hangerReconstruct">Reconstruir coll</button><label id="hangerSizeLabel">Tolerància del color<input id="hangerSize" type="range" min="8" max="55" value="24"></label><div class="hangerTools two"><button type="button" class="secondary" id="hangerUndo" disabled>Desfer</button><button type="button" class="secondary" id="hangerReset">Restaurar retall</button></div><button type="button" class="primary wide" id="hangerApply" disabled>Aplicar a la peça</button></div>';
  const canvas=$('#hangerCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const ratio=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const w=canvas.width,h=canvas.height,original=ctx.getImageData(0,0,w,h),history=[];
  const recoveryCanvas=document.createElement('canvas');recoveryCanvas.width=w;recoveryCanvas.height=h;
  const recoveryCtx=recoveryCanvas.getContext('2d',{willReadFrequently:true});recoveryCtx.drawImage(img,0,0,w,h);
  let reference=null;
  if(safePhoto(sourceOriginal)){
   try{const originalImg=new Image();originalImg.src=sourceOriginal;await originalImg.decode();
    if($('#garmentForm')!==form||source!==photo)return;
    if(Math.abs(originalImg.naturalWidth/originalImg.naturalHeight-w/h)<.015){recoveryCtx.clearRect(0,0,w,h);recoveryCtx.drawImage(originalImg,0,0,w,h);reference=recoveryCtx.getImageData(0,0,w,h).data}
   }catch{}
  }
  const recoveryPattern=ctx.createPattern(recoveryCanvas,'no-repeat');
  const status=$('#hangerStatus'),undo=$('#hangerUndo'),apply=$('#hangerApply'),size=$('#hangerSize'),tap=$('#hangerTap'),brush=$('#hangerBrush'),recover=$('#hangerRecover');
  let mode='tap',changed=false,activePointer=null,last=null,brushErased=false;
  function refresh(){undo.disabled=!history.length;apply.disabled=!changed}
  function remember(){if(history.length>=5)history.shift();history.push({image:ctx.getImageData(0,0,w,h),changed});}
  function execute(result,prior,msg){
   if(!result){status.textContent='No s’ha detectat una zona segura. Toca la perxa o usa el pinzell.';return false}
   remember();ctx.putImageData(applyHangerMask(prior,result.mask),0,0);changed=true;refresh();status.textContent=msg;return true;
  }
  function auto(){
   const pixels=ctx.getImageData(0,0,w,h);
   const restored=recoverHangerFabric(pixels,reference,w,h);
   const result=proposeHangerMask(pixels.data,w,h,reference);
   if(!result&&!restored){status.textContent='No hi ha una perxa separable amb seguretat. Si tapava el coll, prova «Reconstruir coll».';return false}
   remember();if(result)applyHangerMask(pixels,result.mask);ctx.putImageData(pixels,0,0);changed=true;refresh();
   status.textContent=result?'Retall amb protecció del teixit. Si la perxa tapava el coll, prova «Reconstruir coll».':'S’han recuperat vores visibles del teixit; no s’ha detectat més perxa.';
   return true;
  }
  function selectTool(next){mode=next;tap.setAttribute('aria-pressed',String(mode==='tap'));brush.setAttribute('aria-pressed',String(mode==='brush'));recover.setAttribute('aria-pressed',String(mode==='recover'));const label=$('#hangerSizeLabel');label.firstChild.textContent=mode==='tap'?'Tolerància del color':'Grandària del pinzell';size.min=mode==='tap'?'8':'5';size.max=mode==='tap'?'55':'65';size.value=mode==='tap'?'24':'12';status.textContent=mode==='tap'?'Toca la perxa. El color del teixit es protegix.':mode==='recover'?'Passa el dit per la zona que vols recuperar de la foto original. Evita el fons i la perxa.':'Passa el dit només per damunt de la perxa.'}
  function point(ev){const r=canvas.getBoundingClientRect();return {x:(ev.clientX-r.left)*w/r.width,y:(ev.clientY-r.top)*h/r.height}}
  function draw(from,to){
   const radius=Number(size.value)*w/Math.max(1,canvas.getBoundingClientRect().width);
   ctx.save();ctx.globalCompositeOperation=mode==='recover'?'source-over':'destination-out';if(mode==='recover')ctx.strokeStyle=recoveryPattern;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=radius;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x+.01,to.y+.01);ctx.stroke();ctx.restore();brushErased=true;
  }
  canvas.addEventListener('pointerdown',ev=>{
   if(activePointer!==null||ev.button!==0)return;ev.preventDefault();const p=point(ev);
   if(mode==='tap'){const pixels=ctx.getImageData(0,0,w,h);execute(eraseHangerRegion(pixels.data,w,h,p.x,p.y,Number(size.value),reference),pixels,'Color llevat. Revisa el resultat.');return}
   remember();activePointer=ev.pointerId;canvas.setPointerCapture?.(ev.pointerId);last=p;brushErased=false;draw(p,p);
  });
  canvas.addEventListener('pointermove',ev=>{if(activePointer!==ev.pointerId||!last)return;ev.preventDefault();const p=point(ev);draw(last,p);last=p});
  function endStroke(ev){if(activePointer!==ev.pointerId)return;activePointer=null;last=null;if(brushErased){changed=true;refresh();status.textContent='Retall ajustat.'}}
  canvas.addEventListener('pointerup',endStroke);canvas.addEventListener('pointercancel',endStroke);canvas.addEventListener('lostpointercapture',endStroke);
  $('#hangerReconstruct').onclick=()=>{
   const pixels=ctx.getImageData(0,0,w,h);
   const result=reconstructHangerNeck(pixels,w,h,reference);
   if(!result){status.textContent='No s’ha pogut reconstruir el coll amb seguretat. La foto no s’ha modificat.';return}
   remember();ctx.putImageData(pixels,0,0);changed=true;refresh();
   status.textContent='Coll reconstruït aproximadament amb la textura de la peça. Revisa el resultat abans d’aplicar-lo.';
  };
  $('#hangerAuto').onclick=auto;tap.onclick=()=>selectTool('tap');brush.onclick=()=>selectTool('brush');recover.onclick=()=>selectTool('recover');
  undo.onclick=()=>{const prev=history.pop();if(!prev)return;ctx.putImageData(prev.image,0,0);changed=prev.changed;refresh();status.textContent='Canvi desfet.'};
  $('#hangerReset').onclick=()=>{ctx.putImageData(original,0,0);history.length=0;changed=false;refresh();status.textContent='Retall inicial recuperat.'};
  $('#hangerClose').onclick=()=>dialog.close();
  apply.onclick=()=>{
   if(!changed||$('#garmentForm')!==form||photo!==source)return;
   try{const result=canvas.toDataURL('image/png');if(!safePhoto(result))throw Error();photoOriginal=photoOriginal||source;photo=result;$('#preview').src=photo;$('#restorePhoto').classList.remove('hidden');$('#photoStatus').textContent='Perxa retallada. Pots recuperar la foto original.';dialog.close();analyseGarmentPhoto(form)}
   catch{status.textContent='No s’ha pogut guardar el retall.'}
  };
  dialog.showModal();
  // Automatic proposal, always previewed; the user must apply it explicitly.
  requestAnimationFrame(()=>{if(dialog.open&&$('#hangerCanvas')===canvas)auto()});
 }catch{toast('No s’ha pogut obrir la foto per retallar la perxa.')}
 finally{hangerEditorBusy=false}
}

async function cleanExisting(){
 const candidates=state.items.filter(x=>safePhoto(x.photo)&&!x.originalPhoto);if(!candidates.length){toast('No hi ha fotos pendents de processar.');return}
 if(!confirm('Vols llevar el fons de '+candidates.length+' fotos? Es conservaran les fotos originals.'))return;
 const modal=$('#modal'),content=$('#modalContent');modal.classList.remove('detailModal');delete modal.dataset.detail;content.innerHTML='<h2>Llevant els fons</h2><p class="muted" id="bulkProgress" role="status">Preparant les fotos…</p><p class="muted">No tanques l’aplicació fins que acabe. Les fotos originals es conservaran.</p>';modal.showModal();const prevent=ev=>ev.preventDefault();modal.addEventListener('cancel',prevent);let done=0,failed=0;
 try{for(let i=0;i<candidates.length;i++){let x=candidates[i];try{$('#bulkProgress').textContent=(i+1)+' de '+candidates.length+' · Preparant…';const cut=await cutoutPhoto(x.photo,msg=>{$('#bulkProgress').textContent=(i+1)+' de '+candidates.length+' · '+msg});const next={...state,items:state.items.map(y=>y.id===x.id?{...y,originalPhoto:y.photo,photo:cut}:y)};await write(next);done++}catch{failed++;if(done===0&&failed===1){failed=candidates.length;break}}}}
 finally{modal.removeEventListener('cancel',prevent);modal.close();render();toast(done+' fotos processades'+(failed?' · '+failed+' sense processar':'')+'.')}
}

function restorePhoto(){if(!photoOriginal)return;photo=photoOriginal;photoOriginal='';$('#preview').src=photo;$('#restorePhoto').classList.add('hidden');$('#photoStatus').textContent='Foto original recuperada.';toast('Foto original recuperada');analyseGarmentPhoto($('#garmentForm'))}

async function saveGarment(ev){ev.preventDefault();if(ev.target.dataset.logoBusy){toast('Espera que acabe de preparar-se el logotip');return}updateAutoCollection(ev.target);const data=new FormData(ev.target),f=Object.fromEntries(data),chosenSeasons=data.getAll('seasons');if(!chosenSeasons.length){toast('Selecciona almenys una temporada');return}f.season=storedSeason(chosenSeasons);f.color=[...new Set([...data.getAll('colors'),...splitValues(f.customColor)])].join(', ');delete f.colors;delete f.seasons;delete f.customColor;if(!f.name.trim()){toast('Introduïx un nom');return}const old=state.items.find(x=>x.id===editing);const x={...f,brand:f.brand.trim(),style:styleName(f.style)?f.style:'',styleAuto:ev.target.dataset.styleMode==='auto',name:f.name.trim(),price:f.price===''?'':Number(f.price),id:old?.id||id(),favorite:old?.favorite||false,photo,originalPhoto:photoOriginal,createdAt:old?.createdAt||Date.now()};const items=old?state.items.map(i=>i.id===old.id?x:i):[...state.items,x];if(await update({...state,items,brandLogos:brandLogosAfterSave(ev.target,f.brand)},'Peça guardada')){resetFilters();go('closet')}}
function details(key){
 const x=state.items.find(i=>i.id===key);if(!x)return;
 const meta=[['Marca',x.brand],['Talla',x.size],['Categoria',tr(x.category)],['Col·lecció',styleName(x.style)]].filter(a=>a[1]);
 const colors=garmentColors(x);const seasonsText=garmentSeasons(x).length===4?['Tot l’any']:garmentSeasons(x).map(tr);
 const colorPills=colors.map(c=>{const sw=palette.find(([n])=>n===c);return '<span class="detailChip">'+(sw?'<i class="miniSwatch" style="--swatch:'+sw[1]+'"></i>':'')+e(tr(c))+'</span>'}).join('');
 const modal=$('#modal');modal.classList.add('detailModal');$('#modalContent').innerHTML='<div class="detailTop"><span>'+e(tr(x.category))+'</span><button class="iconBtn" data-close aria-label="Tancar">×</button></div><div class="detailHero">'+photoHtml(x)+'<button class="heart detailHeart '+(x.favorite?'on':'')+'" data-fav="'+e(x.id)+'" aria-label="'+(x.favorite?'Traure de preferits':'Afegir a preferits')+'">'+icon('heart')+'</button></div><div class="detailBody"><p class="eyebrow">'+e(tr(x.category))+'</p><h1>'+e(x.name)+'</h1>'+(x.price!==''&&x.price!=null?'<p class="detailPrice">'+e(money(x.price))+'</p>':'')+'<div class="detailMeta">'+meta.map(([a,b])=>'<div><span>'+e(a)+'</span><strong>'+(a==='Marca'?brandLine(b):e(b))+'</strong></div>').join('')+'</div>'+(colors.length?'<h2>Colors</h2><div class="detailChips">'+colorPills+'</div>':'')+'<h2>Temporades</h2><div class="detailChips">'+seasonsText.map(n=>'<span class="detailChip">'+e(n)+'</span>').join('')+'</div>'+(x.notes?'<h2>Notes</h2><p class="muted noteText">'+e(x.notes)+'</p>':'')+'<div class="detailActions"><button class="primary" data-edit="'+e(key)+'">Editar peça</button><button class="danger" data-delete="'+e(key)+'">Eliminar</button></div></div>';modal.dataset.detail=key;if(!modal.open)modal.showModal()
}

function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function arrangement(items,layout=[]){
 const cols=items.length>4?3:2,rows=Math.max(1,Math.ceil(items.length/cols));
 return items.map((item,i)=>{const saved=Array.isArray(layout)?layout.find(k=>k&&k.id===item.id):null;return {id:item.id,x:clamp(Number.isFinite(saved?.x)?saved.x:(i%cols+.5)*100/cols,5,95),y:clamp(Number.isFinite(saved?.y)?saved.y:(Math.floor(i/cols)+.5)*100/rows,5,95),scale:clamp(Number.isFinite(saved?.scale)?saved.scale:items.length>4?.76:1,.45,1.8)}});
}
function outfitBoard(items,layout=[],editable=false){
 if(!items.length)return '<div class="outfitBoard"><p class="muted">Selecciona peces per vore el conjunt.</p></div>';
 const positions=arrangement(items,layout);
 return '<div class="outfitCanvas '+(editable?'editable':'')+'" '+(editable?'id="editorCanvas"':'')+'>'+items.map((item,i)=>{const v=positions[i];return '<'+(editable?'button type="button" data-piece="'+e(item.id)+'" aria-label="Moure '+e(item.name)+'"':'div')+' class="canvasPiece" style="--x:'+v.x+'%;--y:'+v.y+'%;--scale:'+v.scale+'">'+photoHtml(item)+'</'+(editable?'button':'div')+'>'}).join('')+'</div>';
}
// Editorial flat lay: category-aware, adaptive layout, no synthetic garments.
// Slots are non-overlapping; the renderer fits the real cutout inside each slot.
const flatlayRoles=[
 ['bottom',['Pantalones','Bermudas']],
 ['top',['Polos','Camisas','Camisetas','Jerséis','Sudaderas']],
 ['outer',['Chaquetas','Abrigos']],
 ['shoes',['Zapatos','Zapatillas']],
 ['accessory',['Accesorios','Otros']]
];
function flatlayRole(item){return flatlayRoles.find(([,cats])=>cats.includes(item.category))?.[0]||'accessory'}
function automaticLayout(items,foldedOuter=false){
 const width=960,pad=34,gap=24,slots=[],primary={},extra=[];
 for(const item of items){const role=flatlayRole(item);if(!primary[role])primary[role]=item;else extra.push(item)}
 const add=(item,x,y,w,h,angle=0)=>{if(item)slots.push({item,x,y,w,h,angle})};
 const {bottom,top,outer,shoes,accessory}=primary;
 const major=[bottom,top,outer,shoes].filter(Boolean);
 let height=660;
 if(bottom&&top&&outer&&shoes){
  // The reference composition: trousers left, top centre, jacket and shoes right.
  if(foldedOuter){
   add(bottom,34,132,235,486);
   add(top,294,260,288,358);
   add(outer,370,26,550,218,12);
   add(shoes,604,320,322,298,-3);
   add(accessory,82,24,142,92);
  }else{
   add(bottom,34,60,220,560);
   add(top,276,accessory?196:132,292,accessory?424:488);
   add(outer,590,26,336,355,10);
   add(shoes,590,404,336,216,-3);
   add(accessory,292,34,155,140);
  }
 }else if(bottom&&top&&shoes&&!outer&&accessory){
  add(bottom,34,50,235,570);
  add(top,293,120,308,500);
  add(accessory,630,58,222,230);
  add(shoes,625,315,301,305,-3);
 }else{
  // Missing garment types do not leave empty reserved slots.
  const ordered=[bottom,top,outer,shoes,accessory].filter(Boolean);
  if(ordered.length===1){height=620;add(ordered[0],185,36,590,548,0)}
  else if(ordered.length===2){
   const w=(width-2*pad-gap)/2;
   ordered.forEach((item,i)=>add(item,pad+i*(w+gap),46,w,560,flatlayRole(item)==='outer'?9:0));
  }else if(ordered.length===3){
   const w=(width-2*pad-2*gap)/3;
   ordered.forEach((item,i)=>{const role=flatlayRole(item),small=role==='accessory'||role==='shoes';add(item,pad+i*(w+gap),small?244:46,w,small?350:560,role==='outer'?9:role==='shoes'?-3:0)});
  }else if(ordered.length>=4){
   // Compact two-column asymmetric composition with an accessory or missing role.
   const a=ordered.slice(0,2),b=ordered.slice(2);
   const w=(width-2*pad-gap)/2;
   a.forEach((item,i)=>add(item,pad,34+i*302,w,278,flatlayRole(item)==='outer'?8:0));
   b.forEach((item,i)=>add(item,pad+w+gap,34+i*302,w,278,flatlayRole(item)==='outer'?9:0));
  }
 }
 if(!major.length&&!accessory)height=360;
 // Additional selected pieces are never dropped; extend the same continuous background.
 for(let i=0;i<extra.length;i+=3){
  const row=extra.slice(i,i+3),w=Math.min(300,(width-2*pad-gap*(row.length-1))/row.length),used=w*row.length+gap*(row.length-1);
  row.forEach((item,j)=>add(item,(width-used)/2+j*(w+gap),height+16,w,290,flatlayRole(item)==='outer'?7:0));
  height+=320;
 }
 return {width,height,slots};
}
function loadOutfitImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('No s’ha pogut obrir la foto'));img.src=src})}
function visibleImageRect(img){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,ratio=Math.min(1,320/Math.max(w,h)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
 const data=ctx.getImageData(0,0,c.width,c.height).data;
 let l=c.width,r=-1,t=c.height,b=-1,clear=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>28){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}else clear++;
 if(r<l||b<t)return {x:0,y:0,w,h};
 l=Math.max(0,l-2);t=Math.max(0,t-2);r=Math.min(c.width-1,r+2);b=Math.min(c.height-1,b+2);
 return {x:l*w/c.width,y:t*h/c.height,w:(r-l+1)*w/c.width,h:(b-t+1)*h/c.height,transparent:clear>c.width*c.height*.018};
}
async function outfitImage(item){
 const fallback='./wardrobe-'+(categoryAssets[item.category]||'folded')+'.png';
 const src=safePhoto(item.photo)||fallback;
 try{return await loadOutfitImage(src)}catch{if(src!==fallback)return loadOutfitImage(fallback);throw Error('Imatge no disponible')}
}
function flatlayFit(box,crop){
 const radians=(box.angle||0)*Math.PI/180,c=Math.abs(Math.cos(radians)),s=Math.abs(Math.sin(radians));
 // Fit the rotated bounding rectangle, rather than clipping sleeves/edges.
 const margin=crop.transparent?14:3;
 const scale=Math.min((box.w-2*margin)/(crop.w*c+crop.h*s),(box.h-2*margin)/(crop.w*s+crop.h*c));
 return {w:crop.w*scale,h:crop.h*scale,radians};
}
function getOutfitCrop(img){try{return visibleImageRect(img)}catch{return {x:0,y:0,w:img.naturalWidth,h:img.naturalHeight,transparent:false}}}
// Virtual folding affects only an outfit preview, never the stored garment.
// The original pixels of the visible front are reused; hidden cloth is not generated.
function foldCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function foldOpaqueCutout(img,crop){
 // Conservative temporary cutout for a uniform light product-photo background.
 // If a light garment is too similar to its background, abstain.
 if(crop.transparent)return null;
 const ratio=Math.min(1,480/Math.max(crop.w,crop.h)),c=foldCanvas(crop.w*ratio,crop.h*ratio),w=c.width,h=c.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data,edges=[];
 for(let x=0;x<w;x+=5){edges.push((x)*4,((h-1)*w+x)*4)}for(let y=0;y<h;y+=5){edges.push(y*w*4,(y*w+w-1)*4)}
 const bg=[0,1,2].map(k=>{const values=edges.map(p=>d[p+k]).sort((a,b)=>a-b);return values[Math.floor(values.length/2)]});
 if(Math.min(...bg)<194||Math.max(...bg)-Math.min(...bg)>32)return null;
 const dist=p=>Math.hypot(d[p]-bg[0],d[p+1]-bg[1],d[p+2]-bg[2]);
 if(edges.filter(p=>dist(p)<28).length<edges.length*.9)return null;
 let central=0,strong=0;
 for(let y=Math.floor(h*.24);y<h*.60;y+=3)for(let x=Math.floor(w*.38);x<w*.62;x+=3){central++;if(dist((y*w+x)*4)>45)strong++}
 if(strong<central*.58)return null;
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
 function visit(i){if(seen[i]||dist(i*4)>35)return;seen[i]=1;queue[tail++]=i}
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
 while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(y>0)visit(i-w);if(y<h-1)visit(i+w)}
 if(tail<w*h*.10||tail>w*h*.83)return null;
 for(let i=0;i<seen.length;i++)if(seen[i])d[i*4+3]=0;
 ctx.putImageData(pixels,0,0);const b=visibleImageRect(c);
 if(!b.transparent||b.w<40||b.h<40)return null;
 return {img:c,crop:b};
}
function foldRoundedPath(ctx,x,y,w,h,r){
 r=Math.max(1,Math.min(r,w/3,h/3));ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function foldMaskStats(c){
 const w=c.width,h=c.height,ctx=c.getContext('2d',{willReadFrequently:true}),d=ctx.getImageData(0,0,w,h).data;
 const opaque=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&d[(y*w+x)*4+3]>100;
 function runs(y){let result=[],start=-1;for(let x=0;x<=w;x++){const on=x<w&&opaque(x,y);if(on&&start<0)start=x;if(!on&&start>=0){result.push([start,x-1]);start=-1}}return result}
 function central(y){const r=runs(y);return r.find(([l,r])=>l<=w*.5&&r>=w*.5)||r.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]}
 return {runs,central,opaque};
}
function foldFrontTexture(src,x,y,w,h,kind){
 const dst=foldCanvas(w,h),ctx=dst.getContext('2d');
 // Rounded silhouette at the new folded hem; original neckline is untouched.
 ctx.save();foldRoundedPath(ctx,0,0,dst.width,dst.height,Math.max(3,Math.min(w,h)*.035));ctx.clip();
 ctx.drawImage(src,x,y,w,h,0,0,dst.width,dst.height);ctx.restore();
 ctx.globalCompositeOperation='source-atop';
 // Subtle crease shading only along the new side edges and hem, not across the logo.
 const side=ctx.createLinearGradient(0,0,dst.width,0);side.addColorStop(0,'rgba(0,0,0,.15)');side.addColorStop(.055,'rgba(0,0,0,.025)');side.addColorStop(.14,'rgba(0,0,0,0)');side.addColorStop(.86,'rgba(0,0,0,0)');side.addColorStop(.945,'rgba(0,0,0,.025)');side.addColorStop(1,'rgba(0,0,0,.13)');ctx.fillStyle=side;ctx.fillRect(0,0,dst.width,dst.height);
 const hem=ctx.createLinearGradient(0,dst.height*.88,0,dst.height);hem.addColorStop(0,'rgba(0,0,0,0)');hem.addColorStop(.73,'rgba(0,0,0,.04)');hem.addColorStop(.88,'rgba(255,255,255,.07)');hem.addColorStop(1,'rgba(0,0,0,.19)');ctx.fillStyle=hem;ctx.fillRect(0,dst.height*.88,dst.width,dst.height*.12);ctx.globalCompositeOperation='source-over';
 if(kind!=='outer')return dst;
 // Jacket is shown lying sideways, with lapels and front visible.
 const turned=foldCanvas(dst.height,dst.width),t=turned.getContext('2d');t.translate(0,turned.height);t.rotate(-Math.PI/2);t.drawImage(dst,0,0);return turned;
}
function virtualFold(item,img,crop){
 const role=flatlayRole(item);
 if(!['top','outer','bottom'].includes(role)||!safePhoto(item.photo))return null;
 let input={img,crop};if(!crop.transparent){input=foldOpaqueCutout(img,crop);if(!input)return null}
 const b=input.crop,ratio=Math.min(1,580/Math.max(b.w,b.h)),c=foldCanvas(b.w*ratio,b.h*ratio),w=c.width,h=c.height;
 c.getContext('2d',{willReadFrequently:true}).drawImage(input.img,b.x,b.y,b.w,b.h,0,0,w,h);
 if(w<50||h<65)return null;
 const m=foldMaskStats(c);
 let result;
 if(role==='bottom'){
  if(item.category==='Bermudas'||h/w<1.6)return null;
  // Detect two separate trouser legs before simulating a lengthwise fold.
  let split=0;for(let k=0;k<8;k++){const rs=m.runs(Math.round(h*(.55+k*.045))).filter(([l,r])=>r-l>w*.10);if(rs.length===2&&rs[0][1]<w*.60&&rs[1][0]>w*.40)split++}
  if(split<3)return null;
  const left=m.central(Math.round(h*.13));if(!left)return null;
  const middle=Math.round((left[0]+left[1])/2);
  const x=Math.max(0,Math.floor(left[0]-w*.04)),right=Math.min(w,Math.floor(middle-w*.025));
  const cutH=Math.round(h*.46);
  if(right-x<w*.28||cutH<75)return null;
  result=foldFrontTexture(c,x,0,right-x,cutH,'bottom');
 }else{
  // Locate the torso using the central connected silhouette across multiple rows.
  const torso=[];for(let i=0;i<12;i++){const r=m.central(Math.round(h*(.45+i*.042)));if(r)torso.push(r)}
  if(torso.length<6)return null;
  const lows=torso.map(r=>r[0]).sort((a,b)=>a-b),highs=torso.map(r=>r[1]).sort((a,b)=>a-b);
  const l=lows[Math.floor(lows.length*.72)],r=highs[Math.floor(highs.length*.28)],body=r-l+1;
  if(body<w*.36||body>w*.88)return null;
  // Require shoulders or sleeves wider than torso, otherwise likely already folded.
  let shoulder=0;for(let i=0;i<8;i++){const rs=m.runs(Math.round(h*(.16+i*.045)));if(rs.length)shoulder=Math.max(shoulder,rs[rs.length-1][1]-rs[0][0]+1)}
  if(shoulder<body*1.12)return null;
  const x=Math.max(0,Math.round(l+body*.045)),right=Math.min(w,Math.round(r-body*.045));
  // Keep the entire front collar and upper chest. The bottom is tucked behind.
  const cutH=Math.min(h,Math.round(Math.max(body*1.05,h*(role==='outer'?.60:.52))));
  if(cutH>h*.87||cutH<h*.36||right-x<45)return null;
  // A cut just below a weak alpha band is unsafe; keep the original instead.
  const lower=m.central(Math.min(h-1,cutH-3));if(!lower||(lower[1]-lower[0]+1)<body*.62)return null;
  result=foldFrontTexture(c,x,0,right-x,cutH,role);
 }
 if(!result)return null;
 const out=visibleImageRect(result);if(!out.w||!out.h)return null;
 return {img:result,crop:{...out,transparent:true},folded:true};
}
function outfitPieceForBoard(item,img,crop,doFold){
 if(doFold){try{const folded=virtualFold(item,img,crop);if(folded)return folded;if(!crop.transparent){const cut=foldOpaqueCutout(img,crop);if(cut)return {...cut,folded:false}}}catch{}}
 return {img,crop,folded:false};
}

async function drawAutomaticOutfit(canvas,items,doFold=true){
 // Detect the aspect ratio of the actual outer layer, so a folded garment and a
 // hanging garment get different slots without pretending to fold the garment.
 const outer=items.find(item=>flatlayRole(item)==='outer');let prepared=null;
 if(outer){try{const img=await outfitImage(outer);prepared=outfitPieceForBoard(outer,img,getOutfitCrop(img),doFold)}catch{}}
 if(!canvas.isConnected)return false;
 const folded=Boolean(prepared&&(prepared.folded||prepared.crop.w/prepared.crop.h>1.18)),layout=automaticLayout(items,folded);let foldedCount=0;
 const factor=Math.min(1,4096/layout.height);
 canvas.width=Math.round(layout.width*factor);canvas.height=Math.round(layout.height*factor);
 const ctx=canvas.getContext('2d');ctx.scale(canvas.width/layout.width,canvas.height/layout.height);
 const background=ctx.createLinearGradient(0,0,layout.width,layout.height);
 background.addColorStop(0,'#f4f3ef');background.addColorStop(.55,'#eeede9');background.addColorStop(1,'#e5e3de');
 ctx.fillStyle=background;ctx.fillRect(0,0,layout.width,layout.height);
 // Sequential loading keeps memory bounded on phones.
 for(const box of layout.slots){
  if(!canvas.isConnected)return false;
  try{
   let piece=prepared&&box.item===outer?prepared:null;
   if(!piece){const source=await outfitImage(box.item);if(!canvas.isConnected)return false;piece=outfitPieceForBoard(box.item,source,getOutfitCrop(source),doFold)}
   const {img,crop}=piece;if(piece.folded)foldedCount++;
   const fit=flatlayFit(box,crop);
   ctx.save();try{ctx.translate(box.x+box.w/2,box.y+box.h/2);ctx.rotate(fit.radians);
   if(crop.transparent){ctx.shadowColor='rgba(35,32,28,.23)';ctx.shadowBlur=9*factor;ctx.shadowOffsetX=3*factor;ctx.shadowOffsetY=6*factor}
   ctx.drawImage(img,crop.x,crop.y,crop.w,crop.h,-fit.w/2,-fit.h/2,fit.w,fit.h);
   }finally{ctx.restore()}
   if(box.item===outer)prepared=null;
  }catch{
   ctx.fillStyle='#485744';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(tr(box.item.category),box.x+box.w/2,box.y+box.h/2,box.w-10);
  }
 }
 return {foldedCount};
}
function autoBoard(){return '<div class="autoBoard" aria-busy="true"><canvas class="autoOutfitCanvas" role="img" aria-label="Composició editorial del conjunt, vista des de dalt"></canvas><p class="autoBoardLoading muted" role="status">Preparant el conjunt…</p></div>'}
async function mountAutoBoard(host,items,doFold=true){
 if(!host||!items.length)return;
 const canvas=host.querySelector('canvas'),status=host.querySelector('.autoBoardLoading');
 try{const result=await drawAutomaticOutfit(canvas,items,doFold);if(result&&host.isConnected){host.setAttribute('aria-busy','false');status.remove();host.dataset.folded=String(result.foldedCount);return true}}
 catch{if(host.isConnected){host.setAttribute('aria-busy','false');status.textContent='No s’ha pogut crear la imatge. Torna a provar-ho.'}}
 return false;
}
function downloadOutfit(canvas,name){
 if(!canvas)return;
 const filename=(name||'conjunt').trim().replace(/[^a-zA-Z0-9À-ÿ_-]+/g,'-').replace(/^-+|-+$/g,'')||'conjunt';
 try{canvas.toBlob(blob=>{if(!blob){toast('No s’ha pogut crear la imatge');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)},'image/png')}catch{toast('No s’ha pogut descarregar la imatge')}
}
// Local recommendation engine. Compatibility filters first; score only compatible pieces.
// Exclusions precede scoring: a colour or collection label cannot make an
// incompatible garment eligible. Conservative with unidentified outerwear.
const outfitClues={
 tailored:/\b(american[a-z]*|blazer[a-z]*|traje[a-z]*|vestit[a-z]*|sastre[a-z]*|esmoquin[a-z]*|smoking[a-z]*|tuxedo[a-z]*|frac|tailored|suit(?:s| jacket)?|jaqueta de vestir|chaqueta de vestir|chaqueta de traje|jaqueta de vestit|jaqueta de sastre|sport coat)\b/,
 formal:/\b(corbata[a-z]*|pajarita[a-z]*|bow tie|llaco[a-z]*|gemelos|bessons|cufflinks|camisa de vestir|pantalons? de vestir|pantalones? de vestir|dress trousers|dress shirt|formal|cerimonia|ceremonia)\b/,
 formalShoes:/\b(oxford[a-z]*|derby[a-z]*|brogue[a-z]*|zapatos? de vestir|sabates? de vestir|dress shoes|mocasi[a-z]*|loafer[a-z]*)\b/,
 sport:/\b(chandal[a-z]*|xandall[a-z]*|jogger[a-z]*|running|deportiv[a-z]*|esporti[a-z]*|training|gym|fitness|tecnic[a-z]*|technical|track pants|track jacket|hoodie[a-z]*|sudadera[a-z]*|dessuadora[a-z]*)\b/,
 street:/\b(cargo[a-z]*|streetwear|oversize[d]?|baggy|skater)\b/,
 denim:/\b(vaquer[a-z]*|texa(?:ns?|es?)?|jeans?|denim|tejano[a-z]*|tejana[a-z]*)\b/,
 casualOuter:/\b(bomber[a-z]*|aviador[a-z]*|vaquer[a-z]*|texa(?:ns?|es?)?|denim|tejano[a-z]*|tejana[a-z]*|parka[a-z]*|anorak[a-z]*|plumas|plom[a-z]*|cazadora[a-z]*|biker[a-z]*|harrington|varsity|windbreaker|cortavientos|paravent|workwear|sobrecamisa[a-z]*|over[s]?hirt|safari|casual|esporti[a-z]*|deportiv[a-z]*)\b/,
 casualShoes:/\b(casual|sneaker[a-z]*|sabatill[a-z]*|zapatill[a-z]*|bamba[a-z]*|alpargata[a-z]*|espardeny[a-z]*|nautic[a-z]*|boat shoes|desert boots|chukka[a-z]*|sandalia[a-z]*)\b/,
 retro:/\b(vintage|retro|old school|classics|ante|camussa|suede|pana|corduroy|tweed|aviador[a-z]*|bomber[a-z]*|western|samba)\b/,
 modernSport:/\b(running|training|gym|fitness|technical|tecnic[a-z]*|neon|performance|crossfit)\b/
};
function garmentOutfitClues(item){
 const name=fold(item.name).replace(/[_-]+/g,' '),notes=fold(item.notes).replace(/[_-]+/g,' '),t=name+' '+notes;
 return Object.fromEntries(Object.entries(outfitClues).map(([key,re])=>[key,re.test(t)]));
}
function fitsOutfitStyle(item,style){
 const c=garmentOutfitClues(item),cat=item.category,outer=['Chaquetas','Abrigos'].includes(cat),shoes=['Zapatos','Zapatillas'].includes(cat),manualMatch=item.style===style&&item.styleAuto===false;
 if(style==='casual'){
  if(c.formal||c.tailored||(shoes&&c.formalShoes))return false;
  // A generic "Jaqueta" may actually be a blazer. Never assume casual.
  if(outer&&!c.casualOuter)return false;
  if(cat==='Zapatos'&&!c.casualShoes&&!manualMatch)return false;
  return true;
 }
 if(style==='elegant'){
  if(['Sudaderas','Bermudas','Zapatillas'].includes(cat)||c.sport||c.street||c.denim||c.casualOuter||(shoes&&c.casualShoes&&!c.formalShoes))return false;
  if(cat==='Camisetas'&&!manualMatch)return false;
  return true;
 }
 if(style==='classic'){
  if(cat==='Sudaderas'||c.sport||c.street)return false;
  if(cat==='Zapatillas'&&!manualMatch)return false;
  return true;
 }
 if(style==='vintage'){
  if(c.modernSport)return false;
  if((c.sport||c.street)&&!c.retro&&!manualMatch)return false;
  if((c.tailored||c.formal)&&!c.retro&&!manualMatch)return false;
  if(outer&&!c.retro&&!c.casualOuter&&!manualMatch&&item.style!=='vintage')return false;
  return true;
 }
 return false;
}

const recommendationRoles=[
 {key:'top',categories:['Camisetas','Polos','Camisas','Jerséis','Sudaderas'],label:'part de dalt'},
 {key:'bottom',categories:['Pantalones','Bermudas'],label:'pantalons o bermudes'},
 {key:'shoes',categories:['Zapatillas','Zapatos'],label:'calçat'},
 {key:'outer',categories:['Chaquetas','Abrigos'],label:'jaqueta o abric',optional:true},
 {key:'accessory',categories:['Accesorios'],label:'accessori',optional:true}
];
const styleProfiles={
 classic:{category:{Camisetas:4,Polos:10,Camisas:10,'Jerséis':9,Sudaderas:0,Pantalones:10,Bermudas:4,Chaquetas:9,Abrigos:9,Zapatillas:3,Zapatos:10,Accesorios:7},colors:['Azul marino','Blanco','Crema','Beige','Camel','Marrón','Verde oliva','Gris','Negro','Azul claro'],positive:/\b(chino|pinces|pinzas|sastre|polo|oxford|mocasi|loafer|trenca|llana|lana|punt|punto|blazer|americana|reloj|rellotge|gabardina)/,negative:/\b(cargo|jogger|chandal|esportiu|deportivo|hoodie|sudadera|oversize)/},
 elegant:{category:{Camisetas:0,Polos:5,Camisas:13,'Jerséis':6,Sudaderas:-7,Pantalones:12,Bermudas:-5,Chaquetas:12,Abrigos:11,Zapatillas:-5,Zapatos:13,Accesorios:8},colors:['Negro','Blanco','Gris','Azul marino','Beige','Crema','Camel','Marrón','Burdeos'],positive:/\b(traje|vestit|sastre|pinces|pinzas|americana|blazer|oxford|derby|mocasi|loafer|corbata|cinturo|cinturon|rellotge|reloj|pell|cuero|elegant)/,negative:/\b(texans|vaquero|jeans|cargo|chandal|jogger|deportivo|esportiu|hoodie|sudadera|bamba)/},
 vintage:{category:{Camisetas:6,Polos:8,Camisas:9,'Jerséis':9,Sudaderas:4,Pantalones:9,Bermudas:5,Chaquetas:11,Abrigos:8,Zapatillas:7,Zapatos:8,Accesorios:9},colors:['Marrón','Camel','Beige','Crema','Verde oliva','Burdeos','Azul','Azul marino','Gris','Blanco'],positive:/\b(vintage|retro|ante|ant|camussa|suede|denim|texans|vaquero|jeans|pell|cuero|pana|corduroy|punt|punto|bomber|aviador|reloj|rellotge|mocasi|loafer|samba)/,negative:/\b(tecnic|tecnico|running|tecnica|neon)/},
 casual:{category:{Camisetas:10,Polos:9,Camisas:5,'Jerséis':8,Sudaderas:11,Pantalones:9,Bermudas:9,Chaquetas:8,Abrigos:5,Zapatillas:12,Zapatos:2,Accesorios:5},colors:['Blanco','Negro','Gris','Azul','Azul claro','Verde oliva','Beige','Crema','Marrón'],positive:/\b(texans|vaquero|jeans|denim|samarreta|camiseta|sudadera|dessuadora|hoodie|cargo|jogger|sneaker|bamba|zapatilla|sabatilla|polo|casual)/,negative:/\b(traje|vestit|corbata|frac|smoking)/}
};
const neutralColors=new Set(['Negro','Blanco','Gris','Crema','Beige','Marrón','Camel','Azul marino']);
const warmColors=new Set(['Marrón','Camel','Beige','Crema','Burdeos','Rojo','Naranja','Amarillo']);
const coolColors=new Set(['Azul','Azul marino','Azul claro','Verde','Verde oliva','Turquesa','Morado']);
function colorAffinity(a,b){
 if(!a||!b)return 0;
 if(a===b)return 1;
 if(a==='Multicolor'||b==='Multicolor')return -.8;
 if(neutralColors.has(a)&&neutralColors.has(b))return 2;
 if(neutralColors.has(a)||neutralColors.has(b))return 1.7;
 if((warmColors.has(a)&&warmColors.has(b))||(coolColors.has(a)&&coolColors.has(b)))return .5;
 return -1.5;
}
function recommendationItemScore(item,style,season){
 const p=styleProfiles[style],colors=garmentColors(item),name=fold([item.name,item.notes].join(' ')),clues=garmentOutfitClues(item);
 let score=(p.category[item.category]??0)+(item.style===style?16:(styleName(item.style)?-3:0));
 if(p.positive.test(name))score+=7;if(p.negative.test(name))score-=8;
 if(style==='casual'&&(clues.casualOuter||clues.casualShoes||clues.denim||clues.sport))score+=5;
 if(style==='vintage'&&clues.retro)score+=9;
 if(style==='elegant'&&(clues.tailored||clues.formal||clues.formalShoes))score+=7;
 if(colors.length)score+=colors.reduce((sum,c)=>sum+(p.colors.includes(c)?2:neutralColors.has(c)?1:-1),0)/colors.length;
 if(item.favorite)score+=.6;
 if(season){
  if(season==='Invierno'&&['Abrigos','Jerséis','Sudaderas'].includes(item.category))score+=3;
  if(season==='Verano'&&['Abrigos','Jerséis','Sudaderas'].includes(item.category))score-=5;
 }
 return score;
}
function recommendationPair(a,b){
 const ac=garmentColors(a),bc=garmentColors(b);
 if(!ac.length||!bc.length)return 0;
 let score=0;for(const x of ac)for(const y of bc)score+=colorAffinity(x,y);
 return score/(ac.length*bc.length);
}
function recommendOutfits(items,style,season=''){
 if(!styleProfiles[style])return [];
 const available=items.filter(x=>x&&x.id&&fitsOutfitStyle(x,style)&&(!season||garmentSeasons(x).includes(season)));
 let beam=[{items:[],score:0,common:seasonList.slice(),missing:[]}];
 for(const role of recommendationRoles){
  const pool=available.filter(x=>role.categories.includes(x.category)).map(item=>({item,score:recommendationItemScore(item,style,season),seasons:garmentSeasons(item)}));
  if(!pool.length){if(!role.optional)beam=beam.map(x=>({...x,missing:[...x.missing,role.label]}));continue}
  const next=[];
  for(const path of beam){
   if(role.optional)next.push(path);
   for(const candidate of pool){
    const common=path.common.filter(s=>candidate.seasons.includes(s));
    const mismatch=!common.length&&path.common.length?8:0;
    const harmony=path.items.reduce((sum,x)=>sum+recommendationPair(x,candidate.item),0);
    // Outerwear and accessories are optional; require enough value to add them.
    const extraCost=role.optional?(role.key==='outer'?11:8):0;
    next.push({items:[...path.items,candidate.item],score:path.score+candidate.score+harmony-mismatch-extraCost,common,missing:path.missing});
   }
  }
  next.sort((a,b)=>b.score-a.score||b.items.length-a.items.length);
  beam=next.slice(0,64);
 }
 const unique=new Set(),results=[];
 for(const p of beam){
  if(!p.items.some(x=>recommendationRoles.slice(0,2).some(r=>r.categories.includes(x.category))))continue;
  const key=p.items.map(x=>x.id).sort().join('|');if(unique.has(key))continue;unique.add(key);
  results.push(p);
 }
 // Best result first; following results reward a different garment combination.
 const options=[];while(results.length&&options.length<12){
  let bestIndex=0,best=-Infinity;
  for(let i=0;i<results.length;i++){
   const r=results[i],similarity=options.length?Math.max(...options.map(o=>r.items.filter(x=>o.items.some(y=>y.id===x.id)).length/Math.max(r.items.length,o.items.length))):0;
   const rank=r.score-7*similarity;if(rank>best){best=rank;bestIndex=i}
  }
  options.push(results.splice(bestIndex,1)[0]);
 }
 return options;
}
let suggestionStyle='classic',suggestionSeason='',suggestionIndex=0,suggestionResults=[],suggestDraft=null;
function openSuggestions(){
 suggestionStyle=styleName(lookFilter)?lookFilter:'classic';suggestionSeason='';suggestionIndex=0;suggestDraft=null;outfitEditing='suggest';suggestionForm();window.scrollTo(0,0);
}
function suggestionForm(){
 $('#app').innerHTML='<div class="sectionHead topHead"><h1>Genera un conjunt</h1><button class="textLink" data-go="outfits">Tornar</button></div><p class="muted">Tria un estil i combina les peces del teu armari.</p><div class="suggestStyles" role="group" aria-label="Estil del conjunt">'+collections.map(([key,label])=>'<button class="suggestStyle" data-suggest-style="'+key+'" aria-pressed="'+(key===suggestionStyle)+'"><img src="./collection-'+key+'.jpg?v=2.12.1" alt=""><span>'+label+'</span></button>').join('')+'</div><label class="suggestSeason">Temporada<select id="suggestSeason">'+filterOption(seasonList,suggestionSeason,'Qualsevol temporada')+'</select></label><div id="suggestResult" aria-live="polite"></div>';
 $('#suggestSeason').onchange=ev=>{suggestionSeason=ev.target.value;refreshSuggestions()};
 refreshSuggestions();
}
function refreshSuggestions(){
 suggestionResults=recommendOutfits(state.items,suggestionStyle,suggestionSeason);suggestionIndex=0;
 document.querySelectorAll('[data-suggest-style]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.suggestStyle===suggestionStyle)));
 renderSuggestion();
}
function renderSuggestion(){
 const target=$('#suggestResult'),result=suggestionResults[suggestionIndex];
 if(!target)return;
 if(!result){target.innerHTML=empty('No hi ha peces compatibles','Afig peces que encaixen amb l’estil triat o canvia l’estil o la temporada.','Afegir peça','add');return}
 let flags=[];
 if(result.missing.length)flags.push('No hi ha peces compatibles d’estes categories: '+result.missing.join(', ')+'.');
 if(!result.common.length&&result.items.length>1)flags.push('Les peces no compartixen una mateixa temporada.');
 const matched=result.items.filter(x=>x.style===suggestionStyle).length;
 if(!matched)flags.push('Proposta basada en categories, colors i descripcions; no hi ha peces etiquetades amb este estil en la selecció.');
 target.innerHTML='<div class="sectionHead"><h2>Proposta '+e(styleName(suggestionStyle))+'</h2><span class="muted">'+(suggestionIndex+1)+' / '+suggestionResults.length+'</span></div>'+autoBoard()+
 '<div class="suggestPieces">'+result.items.map(x=>'<div class="suggestPiece"><div class="photo">'+photoHtml(x)+'</div><div><strong>'+e(x.name)+'</strong><small>'+e(tr(x.category))+'</small></div></div>').join('')+'</div>'+
 (flags.length?'<p class="suggestNote muted">'+flags.map(e).join(' ')+'</p>':'')+
 '<form id="suggestSave"><label>Nom del conjunt<input name="name" maxlength="100" required value="Conjunt '+e(styleName(suggestionStyle))+'"></label><button class="primary wide" type="submit">Guardar conjunt</button><div class="suggestActions"><button type="button" class="secondary wide" data-next-suggestion '+(suggestionResults.length<2?'disabled':'')+'>Una altra proposta</button><button type="button" class="secondary wide" data-custom-suggestion>Personalitzar</button></div></form>';
 const foldLabel=document.createElement('label');foldLabel.className='foldChoice';foldLabel.innerHTML='<input id="suggestFold" type="checkbox" checked><span>Plegat virtual <small>Simulació amb les fotos originals. Si no es pot plegar, es manté la peça.</small></span>';target.querySelector('.autoBoard').after(foldLabel);
 const previewFold=$('#suggestFold');function refreshFold(){const board=target.querySelector('.autoBoard');board.outerHTML=autoBoard();mountAutoBoard(target.querySelector('.autoBoard'),result.items,previewFold.checked)}
 previewFold.onchange=refreshFold;mountAutoBoard(target.querySelector('.autoBoard'),result.items,previewFold.checked);
 $('#suggestSave').onsubmit=async ev=>{
  ev.preventDefault();const form=ev.target,name=String(new FormData(form).get('name')||'').trim();if(!name){toast('Escriu un nom');return}
  const button=form.querySelector('[type=submit]');button.disabled=true;
  const selected=result.items.map(x=>x.id).filter(k=>state.items.some(x=>x.id===k));
  if(!selected.length){button.disabled=false;toast('No hi ha peces disponibles');return}
  const next={id:id(),name,items:selected,style:suggestionStyle,layoutMode:'auto',foldMode:$('#suggestFold')?.checked===false?'original':'folded'};
  if(await update({...state,outfits:[...state.outfits,next]},'Conjunt guardat')){lookFilter='';go('outfits')}else button.disabled=false;
 };
}
function customizeSuggestion(){
 const result=suggestionResults[suggestionIndex];if(!result)return;
 const name=$('#suggestSave input[name=name]')?.value?.trim()||'Conjunt '+styleName(suggestionStyle);
 suggestDraft={name,items:result.items.map(x=>x.id),style:suggestionStyle,foldMode:$('#suggestFold')?.checked===false?'original':'folded'};outfitEditing='draft';outfitForm();window.scrollTo(0,0);
}

function outfits(){
 if(outfitEditing==='suggest'){suggestionForm();return}if(outfitEditing!==null){outfitForm();return}
 const visible=state.outfits.filter(o=>!lookFilter||o.style===lookFilter);
 $('#app').innerHTML='<div class="sectionHead topHead"><h1>Els meus conjunts</h1><button class="primary" data-newoutfit>+ Nou</button></div><p class="muted">'+visible.length+(visible.length===1?' conjunt':' conjunts')+'</p><button class="generateLook" data-generate-look><span><strong>Generar conjunt</strong><small>Troba una combinació segons el teu estil</small></span><span class="generateArrow" aria-hidden="true">↗</span></button><div class="chips lookFilters">'+[['','Tots'],...collections].map(([key,label])=>'<button class="chip '+(lookFilter===key?'active':'')+'" data-look-style="'+key+'">'+label+'</button>').join('')+'</div>'+
 (visible.length?'<div class="lookbookGrid">'+visible.map(o=>{const items=o.items.map(k=>state.items.find(x=>x.id===k)).filter(Boolean);const auto=o.layoutMode==='auto'||!Array.isArray(o.layout)||!o.layout.length;return '<article class="box outfitCard" data-outfit-card="'+e(o.id)+'">'+(items.length?(auto?autoBoard():outfitBoard(items,o.layout)):'<div class="outfitBoard"><p class="muted">Sense peces</p></div>')+'<h2>'+e(o.name)+'</h2><p class="muted">'+(styleName(o.style)?e(styleName(o.style))+' · ':'')+items.length+(items.length===1?' peça':' peces')+'</p><div class="actions"><button class="secondary" data-editoutfit="'+e(o.id)+'">Editar</button>'+(auto&&items.length?'<button class="secondary" data-download-outfit disabled>Descarregar imatge</button>':'')+'<button class="danger" data-deleteoutfit="'+e(o.id)+'">Eliminar</button></div></article>'}).join('')+'</div>':empty(lookFilter?'No hi ha conjunts en esta col·lecció':'Encara no hi ha conjunts',lookFilter?'Assigna una col·lecció a un conjunt per a vore’l ací.':'Crea una combinació amb les peces del teu armari.')+'<button class="primary wide" data-newoutfit>Crear conjunt</button>');
 for(const card of document.querySelectorAll('[data-outfit-card]')){
  const host=card.querySelector('.autoBoard');if(!host)continue;
  const o=state.outfits.find(x=>x.id===card.dataset.outfitCard),items=o.items.map(k=>state.items.find(x=>x.id===k)).filter(Boolean),button=card.querySelector('[data-download-outfit]');
  mountAutoBoard(host,items,o.foldMode!=='original').then(ok=>{if(ok&&button.isConnected){button.disabled=false;button.onclick=()=>downloadOutfit(host.querySelector('canvas'),o.name)}});
 }
}
function outfitForm(){
 const o=outfitEditing==='draft'&&suggestDraft?suggestDraft:(state.outfits.find(x=>x.id===outfitEditing)||{name:'',items:[]});
 $('#app').innerHTML='<h1>'+(o.id?'Editar conjunt':'Nou conjunt')+'</h1><form id="outfitForm"><label>Nom del conjunt<input name="name" required maxlength="100" value="'+e(o.name)+'"></label><label>Col·lecció<select name="style">'+styleOptions(o.style||(!o.id?lookFilter:''))+'</select></label><h2 class="outfitHeading" id="outfitPickerTitle">Selecciona peces</h2>'+(state.items.length>4?'<p class="muted outfitPickerHint">Desplaça’t dins de la llista per a vore totes les peces.</p>':'')+'<div class="outfitChoices" role="group" aria-labelledby="outfitPickerTitle">'+state.items.map(x=>'<label class="outfitPick"><input type="checkbox" name="items" value="'+e(x.id)+'" '+(o.items.includes(x.id)?'checked':'')+'><div class="photo">'+photoHtml(x)+'</div><span class="outfitPickName">'+e(x.name)+'</span>'+(x.brand?brandLine(x.brand,'','outfitBrand'):'')+'</label>').join('')+'</div>'+(state.items.length?'':'<p class="muted">Primer afig peces a l’armari.</p>')+'<div class="sectionHead outfitHeading"><h2>Vista del conjunt</h2><span class="muted" id="selectedCount"></span></div><div id="outfitPreview"></div><label class="foldChoice"><input name="foldMode" type="checkbox" '+(o.foldMode!=='original'?'checked':'')+'><span>Plegat virtual <small>Simulació amb les fotos originals. Si no es pot plegar, es manté la peça.</small></span></label><button class="primary wide" type="submit">Guardar conjunt</button><button class="secondary wide" type="button" data-go="outfits">Cancel·lar</button></form>';
 const form=$('#outfitForm');
 const selected=()=>[...form.querySelectorAll('input[name=items]:checked')].map(b=>state.items.find(x=>x.id===b.value)).filter(Boolean);
 function renderBoard(){const items=selected(),preview=$('#outfitPreview');$('#selectedCount').textContent=items.length+(items.length===1?' peça':' peces');preview.innerHTML=items.length?autoBoard():'<div class="outfitBoard"><p class="muted">Selecciona peces i es crearà el conjunt automàticament.</p></div>';if(items.length)mountAutoBoard(preview.querySelector('.autoBoard'),items,form.querySelector('[name=foldMode]').checked)}
 form.addEventListener('change',ev=>{if(ev.target.name==='items'||ev.target.name==='foldMode')renderBoard()});renderBoard();
 form.onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target),name=String(f.get('name')).trim(),items=selected().map(x=>x.id);if(!name||!items.length){toast('Escriu un nom i selecciona peces');return}const next={id:o.id||id(),name,items,style:styleName(f.get('style'))?String(f.get('style')):'',layoutMode:'auto',foldMode:f.has('foldMode')?'folded':'original'};if(await update({...state,outfits:o.id?state.outfits.map(x=>x.id===o.id?next:x):[...state.outfits,next]},'Conjunt guardat')){if(lookFilter&&lookFilter!==next.style)lookFilter='';go('outfits')}}
}
function countSorted(values){const map=new Map();values.filter(Boolean).forEach(v=>map.set(v,(map.get(v)||0)+1));return [...map.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ca'))}
function extraStats(){
 const colors=countSorted(state.items.flatMap(x=>[...new Set(garmentColors(x))])),brands=countSorted(state.items.map(x=>x.brand)),priced=state.items.filter(x=>x.price!==''&&x.price!=null).sort((a,b)=>Number(b.price)-Number(a.price));let x=priced[0];
 return '<div class="box statBox"><h2>Colors predominants</h2>'+(colors.length?colors.slice(0,8).map(([n,count])=>{let sw=palette.find(([k])=>k===n);return '<div class="statLine">'+(sw?'<i class="miniSwatch" style="--swatch:'+sw[1]+'"></i>':'')+'<span>'+e(tr(n))+'</span><b>'+count+'</b></div><div class="bar"><i style="width:'+Math.min(100,count/Math.max(1,state.items.length)*100)+'%"></i></div>'}).join(''):'<p class="muted">Sense colors registrats.</p>')+'</div><div class="box statBox"><h2>Marques més presents</h2>'+(brands.length?brands.slice(0,5).map(([n,count])=>'<div class="statLine"><span>'+e(n)+'</span><b>'+count+'</b></div><div class="bar"><i style="width:'+count/Math.max(1,state.items.length)*100+'%"></i></div>').join(''):'<p class="muted">Sense marques registrades.</p>')+'</div>'+(x?'<div class="box statBox"><h2>Peça de més valor</h2><button class="valuable" data-detail="'+e(x.id)+'"><div class="photo">'+photoHtml(x)+'</div><span><strong>'+e(x.name)+'</strong><b>'+e(money(x.price))+'</b></span></button></div>':'')
}
function profile(){const total=state.items.reduce((s,x)=>s+Number(x.price||0),0);let breakdown=cats.map(c=>[c,state.items.filter(x=>x.category===c).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);$('#app').innerHTML='<h1>El meu perfil</h1><p class="muted">Estadístiques i dades del teu armari.</p><div class="box settingsBox"><h2>Preferències</h2><label>Nom<input id="profileName" maxlength="40" value="'+e(prefs.name)+'"></label><label>Aparença<select id="profileTheme">'+[['system','Automàtica'],['light','Clara'],['dark','Fosca']].map(([k,v])=>'<option value="'+k+'" '+(prefs.theme===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><div><label>Paleta de colors</label><div class="themeGrid">'+paletteButtons()+'</div></div><button class="secondary wide" id="savePrefs">Guardar preferències</button></div>'+stats()+'<div class="box"><p class="muted">Despesa registrada</p><h1>'+money(total)+'</h1></div><div class="box"><h2 style="margin-top:0">Categories</h2>'+(breakdown.map(([c,n])=>'<p>'+e(tr(c))+' · '+n+'</p><div class="bar"><i style="width:'+n/state.items.length*100+'%"></i></div>').join('')||'<p class="muted">Sense peces registrades.</p>')+'</div>'+extraStats()+'<div class="box"><h2 style="margin-top:0">Còpia de seguretat</h2><p class="muted">Les peces i les fotos es guarden en este dispositiu. Exporta una còpia per a conservar-les si esborres les dades o canvies de mòbil.</p><button class="primary wide" id="export">Exportar dades</button><label class="space">Restaurar una còpia (substituïx les dades actuals)<input type="file" id="import" accept=".json,application/json"></label></div><div class="box"><h2 style="margin-top:0">Fons de les fotos</h2><p class="muted">Detecta les peces amb IA. Les fotos es processen en este dispositiu i es conserva la imatge original. Cal Internet per a descarregar el model.</p><button class="primary wide" id="cleanExisting">Llevar fons de fotos existents</button></div><div class="box versionBox"><p class="muted">MyWardrobe · Heritage · Versió 2.13.7</p><button class="secondary wide" id="reloadApp">Comprovar actualització</button></div>';$('#export').onclick=exportData;$('#import').onchange=importData;$('#profileTheme').onchange=ev=>{prefs.theme=ev.target.value;savePrefs()};$('#savePrefs').onclick=()=>{prefs.name=$('#profileName').value.trim().slice(0,40);prefs.theme=$('#profileTheme').value;savePrefs();toast('Preferències guardades')};$('#cleanExisting').onclick=cleanExisting;$('#reloadApp').onclick=async()=>{try{const r=await navigator.serviceWorker?.getRegistration();await r?.update()}catch{}location.reload()}}
function exportData(){let blob=new Blob([JSON.stringify({version:1,...state})],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mywardrobe-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function validateImport(x){if(x.version!==1||!Array.isArray(x.items)||!Array.isArray(x.outfits))throw Error();let keys=new Set();for(let i of x.items){if(!i||typeof i.id!=='string'||keys.has(i.id)||typeof i.name!=='string'||!cats.includes(i.category)||!validStoredSeason(i.season)||typeof i.favorite!=='boolean'||(i.photo!==''&&!safePhoto(i.photo))||(i.originalPhoto!==undefined&&i.originalPhoto!==''&&!safePhoto(i.originalPhoto))||!(i.price===''||typeof i.price==='number'&&Number.isFinite(i.price)&&i.price>=0))throw Error();keys.add(i.id)}let outfitKeys=new Set();for(let o of x.outfits){if(!o||typeof o.id!=='string'||outfitKeys.has(o.id)||typeof o.name!=='string'||!Array.isArray(o.items)||!o.items.every(k=>keys.has(k)))throw Error();outfitKeys.add(o.id)}return {items:x.items,brandLogos:validBrandLogos(x.brandLogos),outfits:x.outfits.map(o=>({...o,...(Array.isArray(o.layout)?{layout:arrangement(o.items.map(k=>x.items.find(i=>i.id===k)).filter(Boolean),o.layout)}:{})}))}}
async function importData(ev){const f=ev.target.files[0];if(!f)return;try{const next=validateImport(JSON.parse(await f.text()));if(confirm('Vols restaurar la còpia i substituir totes les dades actuals?')&&await update(next,'Còpia restaurada'))render()}catch{toast('La còpia no és vàlida')}finally{ev.target.value=''}}
document.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
if(d.go)go(d.go);else if('all'in d){resetFilters();go('closet')}else if(d.collection){resetFilters();styleFilter=d.collection;go('closet')}else if('clearStyle'in d){styleFilter='';closet()}else if('lookStyle'in d){lookFilter=d.lookStyle;outfits()}else if('expandCategories'in d){categoriesExpanded=!categoriesExpanded;home();if(categoriesExpanded)document.querySelectorAll('#homeCategories .categoryTile').forEach((el,i)=>{if(i>=4)animateIn(el,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'ease-out'})});document.querySelector('[data-expand-categories]')?.focus({preventScroll:true})}else if(d.shortcut){resetFilters();filter=d.shortcut;go('closet')}else if(d.stat){resetFilters();if(d.stat==='favorites'){favorite=true;go('closet')}else go(d.stat)}else if(d.columns){prefs.columns=d.columns==='3'?'3':'2';savePrefs();document.querySelectorAll('[data-columns]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.columns===prefs.columns)))}else if(d.palette){if(themes.some(t=>t[0]===d.palette)){prefs.palette=d.palette;savePrefs();if(!$('#appearanceDialog')?.open)toast('Paleta aplicada')}}else if(b.id==='appearanceShortcut')openAppearance();else if(d.appearanceTheme)chooseAppearance(d.appearanceTheme);else if(b.id==='appearanceClose'||b.id==='appearanceDone')$('#appearanceDialog').close();else if(d.cat){filter=d.cat;closet()}else if(b.id==='favFilter'){favorite=!favorite;closet()}else if(d.detail)details(d.detail);else if('close'in d)$('#modal').close();else if(d.fav){if(await update({...state,items:state.items.map(x=>x.id===d.fav?{...x,favorite:!x.favorite}:x)},'Preferits actualitzats')){if(page==='closet')results();else render();if($('#modal').open&&$('#modal').dataset.detail===d.fav)details(d.fav);if(state.items.find(x=>x.id===d.fav)?.favorite)document.querySelectorAll('[data-fav]').forEach(el=>{if(el.dataset.fav===d.fav)animateIn(el,[{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})})}}else if(d.edit){$('#modal').close();editing=d.edit;photo=state.items.find(x=>x.id===editing).photo;photoOriginal=state.items.find(x=>x.id===editing).originalPhoto||'';page='add';render();window.scrollTo(0,0)}else if(d.delete&&confirm('Vols eliminar esta peça? També es retirarà dels seus conjunts.')){if(await update({...state,items:state.items.filter(x=>x.id!==d.delete),outfits:state.outfits.map(o=>({...o,items:o.items.filter(k=>k!==d.delete),layout:Array.isArray(o.layout)?o.layout.filter(v=>v&&v.id!==d.delete):undefined}))},'Peça eliminada')){$('#modal').close();render()}}else if('generateLook'in d){openSuggestions()}else if(d.suggestStyle&&styleName(d.suggestStyle)){suggestionStyle=d.suggestStyle;refreshSuggestions()}else if('nextSuggestion'in d){if(suggestionResults.length>1){suggestionIndex=(suggestionIndex+1)%suggestionResults.length;renderSuggestion()}}else if('customSuggestion'in d){customizeSuggestion()}else if('newoutfit'in d){outfitEditing='new';outfits()}else if(d.editoutfit){outfitEditing=d.editoutfit;outfits()}else if(d.deleteoutfit&&confirm('Vols eliminar este conjunt?')){if(await update({...state,outfits:state.outfits.filter(x=>x.id!==d.deleteoutfit)},'Conjunt eliminat'))render()}});
$('#appearanceDialog').addEventListener('click',ev=>{const dialog=ev.currentTarget;if(ev.target!==dialog)return;const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()});
$('#modal').addEventListener('close',()=>{$('#modal').classList.remove('detailModal');delete $('#modal').dataset.detail});
// Start the minimum display time after the icon is ready, not while it is downloading.
const LAUNCH_MIN_MS=3000;
function launchMinimum(splash){
 if(!splash)return Promise.resolve();
 const img=splash.querySelector('img');
 const ready=img?new Promise(resolve=>{
  let timer;
  const done=()=>{clearTimeout(timer);img.removeEventListener('load',done);img.removeEventListener('error',done);resolve()};
  timer=setTimeout(done,1500);
  img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
  if(img.complete){if(img.naturalWidth&&typeof img.decode==='function')img.decode().then(done,done);else done()}
 }):Promise.resolve();
 return ready.then(()=>new Promise(resolve=>setTimeout(resolve,LAUNCH_MIN_MS)));
}
(async()=>{
 const splash=$('#launchScreen'),minimum=launchMinimum(splash);
 try{applyPrefs();await openDB();state=await read()||state;render()}
 catch{$('#app').innerHTML='<h1>No s’ha pogut obrir l’armari</h1><p class="muted">Comprova que el navegador permeta guardar dades i torna a carregar la pàgina.</p>'}
 finally{await minimum;if(splash){splash.classList.add('finished');splash.setAttribute('aria-hidden','true');if(!motionAllowed())splash.remove();else{splash.addEventListener('transitionend',()=>splash.remove(),{once:true});setTimeout(()=>splash.remove(),450)}}}
 const scheme=window.matchMedia('(prefers-color-scheme: dark)');scheme.addEventListener?.('change',()=>{if(prefs.theme==='system')applyPrefs()});
 if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
})();
