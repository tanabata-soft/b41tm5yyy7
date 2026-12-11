'use strict';
const CAT_ICONS={'ランゲーム':'🦖','チェスRPG':'♟️','将棋・歴史':'🏯','分岐ノベル':'🔀','ミニゲーム集':'🎮'};
let works=[];let knownIds=new Set();
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function showMsg(t){$('msg').textContent=t}
async function loadCatalog(fresh){
  const r=await fetch('catalog.json'+(fresh?'?t='+Date.now():''),{cache:fresh?'no-store':'default'});
  if(!r.ok)throw new Error('catalog '+r.status);
  const d=await r.json();return d.works||[];
}
function renderCats(){
  const cats=[...new Set(works.map(w=>w.category).filter(Boolean))];
  const cur=$('cat').value;
  $('cat').innerHTML='<option value="">すべてのカテゴリ</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  if(cats.includes(cur))$('cat').value=cur;
}
function filtered(){
  const q=$('q').value.trim().toLowerCase(),cat=$('cat').value,sort=$('sort').value;
  let list=works.filter(w=>{
    if(cat&&w.category!==cat)return false;
    if(q){const hay=(w.title+' '+w.description+' '+w.category+' '+(w.howto||'')).toLowerCase();if(!hay.includes(q))return false;}
    return true;
  });
  list.sort((a,b)=>{
    if(sort==='title')return a.title.localeCompare(b.title,'ja');
    if(sort==='date-asc')return (a.date||'').localeCompare(b.date||'');
    return (b.date||'').localeCompare(a.date||'');
  });
  return list;
}
function render(){
  const list=filtered();
  $('count').textContent=`全${works.length}作品（表示中 ${list.length}件）`;
  $('list').innerHTML=list.length?list.map(w=>`
   <article class="card" data-id="${esc(w.id)}">
     <img class="thumb" src="${esc(w.thumb)}" alt="" style="background:${esc(w.color||'#333')}" loading="lazy">
     <div class="cbody">
       <h2 class="ctitle">${esc(w.title)}</h2>
       <div class="meta"><span class="chip">${esc(CAT_ICONS[w.category]||'🎮')} ${esc(w.category)}</span><span>${esc(w.status)}</span><span>更新 ${esc(w.date)}</span></div>
       <p class="cdesc">${esc(w.description)}</p>
       <div class="cfoot"><a class="open" href="${esc(w.url)}" target="_blank" rel="noopener">遊ぶ ›</a></div>
     </div>
   </article>`).join(''):'<p class="empty">該当する作品がありません</p>';
  document.querySelectorAll('.card').forEach(c=>c.addEventListener('click',e=>{if(e.target.closest('a'))return;openDetail(c.dataset.id)}));
}
function openDetail(id){
  const w=works.find(x=>x.id===id);if(!w)return;
  $('detailBody').innerHTML=`
   <img class="dthumb" src="${esc(w.thumb)}" alt="" style="background:${esc(w.color||'#333')}">
   <h2 class="dtitle">${esc(w.title)}</h2>
   <div class="meta"><span class="chip">${esc(CAT_ICONS[w.category]||'🎮')} ${esc(w.category)}</span><span>${esc(w.status)}</span><span>更新 ${esc(w.date)}</span></div>
   <p class="ddesc">${esc(w.description)}</p>
   ${w.howto?`<div class="howto"><h3>遊び方</h3>${esc(w.howto)}</div>`:''}
   <div class="dactions">
     <a class="open" href="${esc(w.url)}" target="_blank" rel="noopener">遊ぶ ›</a>
     <button type="button" id="qrBtn">QRコード</button>
   </div>
   <div id="qrbox" hidden></div>`;
  $('qrBtn').addEventListener('click',()=>{
    const box=$('qrbox');
    if(box.hidden){
      box.innerHTML='';const qr=qrcode(0,'M');qr.addData(w.url);qr.make();
      box.innerHTML=qr.createImgTag(5,8)+`<p class="qrurl">${esc(w.url)}</p>`;
      box.hidden=false;
    }else box.hidden=true;
  });
  $('detail').showModal();
}
async function init(){
  $('ver').textContent='v'+self.APP_VERSION;$('footver').textContent='ゲーム作品一覧 v'+self.APP_VERSION;
  try{works=await loadCatalog(false);knownIds=new Set(works.map(w=>w.id));renderCats();render();}
  catch(e){showMsg('カタログを読み込めませんでした');}
}
$('updateBtn').addEventListener('click',async()=>{
  showMsg('更新を確認しています…');
  try{
    const fresh=await loadCatalog(true);
    const added=fresh.filter(w=>!knownIds.has(w.id));
    works=fresh;knownIds=new Set(works.map(w=>w.id));renderCats();render();
    showMsg(added.length?`新しい作品が${added.length}件追加されました`:'新しい作品はありませんでした');
  }catch(e){showMsg('更新に失敗しました');}
});
['q','cat','sort'].forEach(id=>$(id).addEventListener('input',render));
$('closeBtn').addEventListener('click',()=>$('detail').close());
init();
// Service Worker 自動更新
if('serviceWorker' in navigator){
  let reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(reloaded)return;reloaded=true;
    if(sessionStorage.getItem('sw-first')){showMsg('新しい版に更新しています…');setTimeout(()=>location.reload(),300);}
    sessionStorage.setItem('sw-first','1');
  });
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const check=()=>reg.update().catch(()=>{});
    check();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
  }).catch(()=>{});
}
