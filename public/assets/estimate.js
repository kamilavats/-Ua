{
  const form = document.querySelector('#estimate-form');
  const quantity = form.elements.namedItem('count');
  const output = document.querySelector('#est-total');
  const breakdown = document.querySelector('#est-breakdown');
  const error = document.querySelector('#est-error');
  const prices = new Map([['suit', 3800], ['coat', 5400], ['shirt', 2200]]);
  const delivery = new Map([['pickup', 0], ['branch', 90], ['courier', 150]]);
  const format = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 });

  function updateEstimate() {
    const raw = quantity.value.trim();
    const units = Number(raw);
    const item = form.elements.namedItem('item').selectedOptions[0];
    const price = item?.dataset.price ? Number(item.dataset.price) : prices.get(item?.value);
    const shipping = delivery.get(form.elements.namedItem('delivery').value);
    const validQuantity = /^\d{1,2}$/.test(raw) && Number.isInteger(units) && units >= 1 && units <= 20;
    const packaging = form.elements.namedItem('gift').checked ? units * 75 : 0;
    const total = price * units + shipping + packaging;
    const valid = validQuantity && Number.isSafeInteger(total) && total >= 0;
    quantity.setAttribute('aria-invalid', String(!validQuantity));
    error.textContent = !validQuantity ? 'Введіть ціле число від 1 до 20.' : !valid ? 'Оберіть доступний виріб і спосіб доставки.' : '';
    output.textContent = valid ? format.format(total) : '—';
    breakdown.textContent = valid ? `Товари ${format.format(price * units)} · доставка ${format.format(shipping)} · пакування ${format.format(packaging)}` : '';
  }

  form.addEventListener('input', updateEstimate);
  form.addEventListener('change', updateEstimate);
  form.addEventListener('submit', event => event.preventDefault());
  updateEstimate();
}
