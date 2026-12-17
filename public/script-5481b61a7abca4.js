
const $ = id => document.getElementById(id);
function toggle(button, panel) {
  const open = panel.hidden;
  panel.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  return open;
}
$('menuToggle').addEventListener('click', () => {
  const open = toggle($('menuToggle'), $('mobileMenu'));
  $('menuToggle').setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
});
$('searchToggle').addEventListener('click', () => { if (toggle($('searchToggle'), $('searchPanel'))) $('search').focus(); });
$('cartToggle').addEventListener('click', () => toggle($('cartToggle'), $('cartPanel')));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { for (const [b,p] of [['menuToggle','mobileMenu'],['searchToggle','searchPanel'],['cartToggle','cartPanel']]) { if (!$(p).hidden) { toggle($(b),$(p)); $(b).focus(); } } document.querySelectorAll('details[open]').forEach(d => d.open=false); } });
$('mobileMenu').addEventListener('click', e => { if (e.target.closest('a')) toggle($('menuToggle'), $('mobileMenu')); });
const products = [...document.querySelectorAll('#catalog article[data-name]')];
const conceptGroup = document.querySelector('.brand-editorial[aria-labelledby="catalog-new"]');
function search(value) {
  const q = value.trim().toLocaleLowerCase('uk');
  let count = 0;
  products.forEach(p => { p.hidden = !(`${p.dataset.name} ${p.dataset.category}`.toLocaleLowerCase('uk').includes(q)); if (!p.hidden) count++; });
  if (conceptGroup) conceptGroup.hidden = !conceptGroup.querySelector('article:not([hidden])');
  $('searchStatus').hidden = !q; $('searchStatus').textContent = `Знайдено товарів: ${count}`; $('resetSearch').hidden = !q;
}
$('searchForm').addEventListener('submit', e => { e.preventDefault(); search($('search').value); $('catalog').scrollIntoView(); });
document.querySelectorAll('[data-filter]').forEach(a => a.addEventListener('click', () => { search(a.dataset.filter); document.querySelectorAll('details[open]').forEach(d => d.open=false); }));
$('resetSearch').addEventListener('click', () => { $('search').value=''; search(''); });
const cart = new Map();
function updateCart() {
  const count = [...cart.values()].reduce((a,b)=>a+b.qty,0);
  $('cartCount').textContent = count;
  $('cartToggle').setAttribute('aria-label', `Кошик, ${count}`);
  $('cartItems').replaceChildren();
  let total=0; for (const [name, item] of cart) { const li=document.createElement('li'); li.textContent=`${name}: ${item.qty} × ${item.price} грн`; $('cartItems').append(li); total+=item.qty*item.price; }
  $('cartStatus').textContent=cart.size?`Разом: ${total.toLocaleString('uk-UA')} грн`:'Кошик порожній';
}
document.querySelectorAll('.add-cart').forEach(b=>b.addEventListener('click',()=>{ const name=b.closest('article').dataset.name; const item=cart.get(name)||{qty:0,price:Number(b.dataset.price)}; item.qty++; cart.set(name,item); updateCart(); b.textContent='Додано в кошик ✓'; setTimeout(()=>b.textContent='Додати в кошик',1200); }));
$('clearCart').addEventListener('click',()=>{cart.clear();updateCart();});
$('sizeForm').addEventListener('submit',e=>{e.preventDefault();const h=Number($('height').value),w=Number($('weight').value); const size=h<165&&w<55?'XS':h<170&&w<62?'S':h<=178&&w<=75?'M':h<=186&&w<=88?'L':'XL'; $('sizeResult').textContent=`Орієнтовний розмір: ${size}. Остаточний вибір залежить від мірок виробу.`;});
$('subscribeForm').addEventListener('submit',e=>{e.preventDefault();$('subscribeStatus').textContent='Дякуємо! Демонстраційна форма: дані не надсилаються.';});
const video=$('heroVideo'); function updateVideo(){ $('videoToggle').textContent=video.paused?'Відтворити':'Пауза'; $('videoToggle').setAttribute('aria-label',video.paused?'Відтворити відео':'Пауза відео'); }
$('videoToggle').addEventListener('click',()=>{if(video.paused)video.play().catch(()=>{});else video.pause();}); video.addEventListener('pause',updateVideo);video.addEventListener('play',updateVideo); if(!matchMedia('(prefers-reduced-motion: reduce)').matches){video.play().catch(updateVideo);}else{video.pause();updateVideo();}
async function refreshWeather(){
  const status=$('weatherStatus'),btn=$('weatherRefresh');btn.disabled=true;status.textContent='Завантаження прогнозу…';
  try{const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=49.84&longitude=24.03&current=temperature_2m,wind_speed_10m&timezone=Europe%2FKyiv',{signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('network');const {current}=await response.json();if(!current)throw Error('data');status.textContent=`${current.temperature_2m} °C · вітер ${current.wind_speed_10m} км/год. Оновлено ${current.time.replace('T',' ')}`;}catch{status.textContent='Наразі погодні дані недоступні. Спробуйте пізніше.';}finally{btn.disabled=false;}
}
$('weatherRefresh').addEventListener('click',refreshWeather);

