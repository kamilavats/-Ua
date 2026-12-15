{
  const gallery = document.querySelector('#collection-swiper');
  const track = gallery.querySelector('.swiper-wrapper');
  const links = [...gallery.querySelectorAll('[data-fancybox]')];
  const controls = ['prev', 'next', 'autoplay'].map(name => gallery.querySelector(`[data-${name}]`));
  const [previous, next, toggle] = controls;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('#gallery-fallback');
  const image = dialog.querySelector('img');
  let active = 0;
  if (window.Swiper) {
    const slider = new window.Swiper(gallery, {
      slidesPerView: 1, breakpoints: {640:{slidesPerView:2},1024:{slidesPerView:3}}, spaceBetween:16, rewind:true,
      speed: reduced.matches ? 0 : 480,
      autoplay: {delay:4500,pauseOnMouseEnter:true,disableOnInteraction:true,enabled:!reduced.matches},
      navigation:{nextEl:next,prevEl:previous}, pagination:{el:gallery.querySelector('.course-gallery-dots'),clickable:true},
      keyboard:{enabled:true,onlyInViewport:true},
      a11y:{prevSlideMessage:'Попередній слайд',nextSlideMessage:'Наступний слайд',paginationBulletMessage:'Перейти до слайда {{index}}'},
    });
    const sync = () => {toggle.textContent = slider.autoplay.running ? 'Пауза' : 'Автогортання';};
    slider.on('autoplayStart autoplayStop', sync);
    toggle.addEventListener('click', () => {if (slider.autoplay.running) slider.autoplay.stop(); else slider.autoplay.start(); sync();});
    gallery.addEventListener('focusin', event => { if (event.target !== toggle) slider.autoplay.stop(); });
    sync();
  } else {
    const dots = gallery.querySelector('.course-gallery-dots');
    let position = 0;
    let timer;
    let hovering = false;
    const update = (delta = 0) => {
      position = (position + delta + links.length) % links.length;
      track.scrollTo({left:links[position].closest('.swiper-slide').offsetLeft - track.firstElementChild.offsetLeft, behavior:reduced.matches ? 'instant' : 'smooth'});
      [...dots.children].forEach((dot,i) => dot.setAttribute('aria-pressed', String(i===position)));
    };
    links.forEach((_,i) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.textContent = String(i+1); dot.className = 'button outline';
      dot.setAttribute('aria-label', `Слайд ${i+1}`);
      dot.addEventListener('click', () => {position=i; update();}); dots.append(dot);
    });
    const run = on => {
      clearInterval(timer); timer = on ? setInterval(() => {if (!hovering && !document.hidden && !gallery.contains(document.activeElement) && gallery.getBoundingClientRect().top < innerHeight && gallery.getBoundingClientRect().bottom > 0) update(1);},4500) : undefined;
      toggle.textContent = on ? 'Пауза' : 'Автогортання';
    };
    previous.addEventListener('click', () => update(-1)); next.addEventListener('click', () => update(1));
    toggle.addEventListener('click', () => run(!timer)); gallery.addEventListener('mouseenter',()=>{hovering=true;}); gallery.addEventListener('mouseleave',()=>{hovering=false;});
    update(); run(!reduced.matches);
  }

  if (window.Fancybox) {
    window.Fancybox.bind('#collection-swiper [data-fancybox]', {
      animated: !reduced.matches, Images:{zoom:true}, Carousel:{transition:reduced.matches ? false : 'fade'},
      l10n:{CLOSE:'Закрити',NEXT:'Далі',PREV:'Назад',ZOOM:'Масштаб',TOGGLE_ZOOM:'Змінити масштаб',MODAL:'Галерея',IMAGE_ERROR:'Зображення недоступне'},
    });
  } else {
    function show() {
      const link = links[active]; image.src = link.href; image.alt = link.querySelector('img').alt;
      dialog.querySelector('figcaption').textContent = image.alt;
    }
    function move(delta) {active = (active + delta + links.length) % links.length; show();}
    links.forEach((link,i) => link.addEventListener('click', event => {event.preventDefault(); active=i; show(); dialog.showModal();}));
    dialog.querySelector('[data-lightbox-prev]').addEventListener('click',()=>move(-1));
    dialog.querySelector('[data-lightbox-next]').addEventListener('click',()=>move(1));
    dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')move(-1); if(event.key==='ArrowRight')move(1);});
  }
}
