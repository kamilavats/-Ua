
document.querySelectorAll('.product-photo-panel').forEach(panel => {
  const button = panel.querySelector('.product-flip-toggle');
  const label = button.querySelector('span');
  const back = panel.querySelector('.product-back');
  const front = panel.querySelector('.product-front');
  let hovered = false;
  let pinned = false;
  let dismissed = false;

  function render() {
    const open = pinned || (hovered && !dismissed);
    panel.toggleAttribute('data-open', open);
    button.setAttribute('aria-expanded', String(open));
    back.setAttribute('aria-hidden', String(!open));
    front.setAttribute('aria-hidden', String(open));
    label.textContent = pinned ? 'Закрити деталі' : open ? 'Залишити деталі' : 'Деталі товару';
  }

  panel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    render();
  });
  panel.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    dismissed = false;
    render();
  });
  button.addEventListener('click', () => {
    pinned = !pinned;
    dismissed = !pinned;
    render();
  });
  button.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    pinned = false;
    dismissed = true;
    render();
  });
});

