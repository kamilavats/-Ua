{
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const inquiryForm = document.querySelector('#feedback-form');
  document.querySelectorAll('[data-look-inquiry]').forEach(link => {
    link.addEventListener('click', () => {
      const {topic, message} = inquiryForm.elements;
      if (message.value.trim()) return;
      topic.value = 'product';
      message.value = `Вітаю! Цікавить ${link.dataset.lookInquiry}. Підкажіть, будь ласка, чи планується випуск і коли можна буде уточнити ціну та розміри?`;
      message.dispatchEvent(new Event('input', {bubbles: true}));
    });
  });
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const themeButton = document.querySelector('#brand-theme');
  const themeKey = 'brandua-theme';
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
    themeButton.title = theme === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему';
    themeButton.setAttribute('aria-label', themeButton.title);
  }
  setTheme(get(themeKey) || (systemTheme.matches ? 'dark' : 'light'));
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save(themeKey, theme);
    setTheme(theme);
  });
  systemTheme.addEventListener('change', ({matches}) => {
    if (!get(themeKey)) setTheme(matches ? 'dark' : 'light');
  });

  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  function setMode(mode) {
    const isPartner = mode === 'partner';
    document.querySelectorAll('[data-audience]').forEach(item => {
      item.hidden = item.dataset.audience !== mode;
    });
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    if (isPartner) {
      for (const id of ['searchToggle', 'cartToggle', 'menuToggle']) {
        const button = document.getElementById(id);
        if (button.getAttribute('aria-expanded') === 'true') button.click();
      }
    }
  }
  const partnerAnchors = new Set(['#partnership', '#partners', '#partner-form']);
  setMode(partnerAnchors.has(location.hash) ? 'partner' : 'buyer');
  modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  window.addEventListener('hashchange', () => {
    if (partnerAnchors.has(location.hash)) setMode('partner');
  });

  const headings = [...document.querySelectorAll('[data-type-label]')];
  const counters = [...document.querySelectorAll('[data-count]')];
  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (motion.matches) continue;
        if (target.hasAttribute('data-count')) {
          const end = Number(target.dataset.count);
          if (!Number.isFinite(end) || end < 1) continue;
          const start = performance.now();
          const visual = target.querySelector('[aria-hidden="true"]');
          const tick = now => {
            const progress = Math.min(1, (now - start) / 700);
            visual.textContent = String(Math.round(end * progress));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        } else if (window.Typed) {
          const visual = target.querySelector('.brand-type-visual');
          new window.Typed(visual, {strings:[visual.textContent], contentType:null, typeSpeed:22, showCursor:false, loop:false});
        }
      }
    }, {threshold: .35});
    [...headings, ...counters].forEach(node => observer.observe(node));
  }

  const form = document.querySelector('#partner-form');
  const status = document.getElementById('partner-status');
  const submit = form.querySelector('button[type="submit"]');
  document.querySelectorAll('[data-partner-topic]').forEach(link => {
    link.addEventListener('click', () => {
      const field = form.elements.namedItem('message');
      if (!field.value.trim()) {
        field.value = `Цікавить напрям: ${link.dataset.partnerTopic}.\n\nМоя пропозиція: `;
        field.dispatchEvent(new Event('input', {bubbles: true}));
      }
    });
  });
  const rules = {
    name: [v => v.length >= 2 && v.length <= 70, 'Вкажіть ім’я від 2 до 70 символів.'],
    company: [v => v.length >= 2 && v.length <= 120, 'Вкажіть назву компанії від 2 до 120 символів.'],
    phone: [v => /^\+[1-9]\d{7,14}$/.test(v.replace(/[\s()-]/g, '')), 'Введіть номер у міжнародному форматі, наприклад +380 67 123 45 67.'],
    email: [v => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Введіть коректну електронну адресу.'],
    city: [v => v.length >= 2 && v.length <= 100, 'Вкажіть місто від 2 до 100 символів.'],
    message: [v => v.length >= 10 && v.length <= 1000, 'Введіть повідомлення від 10 до 1000 символів.'],
    consent: [(_, field) => field.checked, 'Підтвердьте згоду.'],
  };
  function validate(field) {
    const [check, message] = rules[field.name];
    const valid = check(field.value.trim(), field);
    field.setAttribute('aria-invalid', String(!valid));
    document.getElementById(field.getAttribute('aria-describedby')).textContent = valid ? '' : message;
    return valid;
  }
  function setStatus(kind, text) {
    status.dataset.kind = kind;
    status.textContent = text;
  }
  form.addEventListener('input', ({target}) => {
    if (rules[target.name] && target.getAttribute('aria-invalid') === 'true') validate(target);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const invalid = Object.keys(rules).map(name => form.elements.namedItem(name)).filter(field => !validate(field));
    if (invalid.length) {
      setStatus('error', 'Перевірте позначені поля.');
      invalid[0].focus();
      return;
    }
    if (form.dataset.submitMode !== 'netlify') {
      setStatus('success', 'Дані пройшли перевірку. Надсилання заявок ще не підключено.');
      return;
    }
    submit.disabled = true;
    setStatus('', 'Надсилаємо заявку…');
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'},
        body: new URLSearchParams(new FormData(form)),
      });
      if (!response.ok) throw new Error('Заявку не прийнято');
      form.reset();
      setStatus('success', 'Заявку надіслано.');
    } catch {
      setStatus('error', 'Заявку не надіслано. Введені дані збережено у формі. Спробуйте ще раз.');
    } finally {
      submit.disabled = false;
    }
  });
}
