{
  const form = document.querySelector('#feedback-form');
  const dialog = document.querySelector('#feedback-success');
  const namePattern = /^\p{L}[\p{L}\p{M}]*(?:[ ’ʼ'-]\p{L}[\p{L}\p{M}]*)*$/u;
  const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u;
  const phonePattern = /^\+380\d{9}$/;
  const validTopics = new Set(['size', 'product', 'exchange']);
  const rules = {
    name: value => value.length >= 2 && value.length <= 70 && namePattern.test(value) ? '' : 'Введіть ім’я від 2 до 70 символів.',
    email: value => value.length <= 254 && emailPattern.test(value) ? '' : 'Введіть адресу на кшталт name@example.com.',
    phone: value => phonePattern.test(value.replace(/[\s()-]/g, '')) ? '' : 'Введіть +380 і дев’ять цифр.',
    topic: value => validTopics.has(value) ? '' : 'Оберіть тему звернення.',
    message: value => value.length >= 10 && value.length <= 1000 ? '' : 'Введіть повідомлення від 10 до 1000 символів.',
    consent: (_, field) => field.checked ? '' : 'Підтвердьте згоду.',
  };
  const fields = Object.keys(rules).map(name => form.elements.namedItem(name));

  function validate(field) {
    const message = rules[field.name](field.value.trim(), field);
    document.getElementById(`${field.id}-error`).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    field.dataset.state = message ? 'error' : 'success';
    return !message;
  }

  fields.forEach(field => {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('change', () => validate(field));
    field.addEventListener('input', () => { if (field.dataset.state) validate(field); });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) { invalid[0].focus(); return; }
    form.reset();
    fields.forEach(field => { delete field.dataset.state; field.removeAttribute('aria-invalid'); });
    dialog.showModal();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
