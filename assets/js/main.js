const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const reveal = new IntersectionObserver((entries) => {
  // Items that arrive together enter one after another
  entries.filter((e) => e.isIntersecting).forEach((e, i) => {
    e.target.style.setProperty('--delay', `${Math.min(i, 5) * 0.09}s`);
    e.target.classList.add('is-visible');
    reveal.unobserve(e.target);
    // Drop the delay afterwards so hover effects respond at once
    setTimeout(() => e.target.style.removeProperty('--delay'), 1800);
  });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

// Count the figures up the first time they are seen
const counter = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach(({ target }, order) => {
    counter.unobserve(target);
    const [, number, suffix] = target.dataset.value.match(/^([\d.]+)(.*)$/);
    const decimals = (number.split('.')[1] ?? '').length;
    const from = !suffix && number > 1900 ? number - 40 : 0; // years run up from 40 before
    const start = performance.now() + order * 150;
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / 2200));
      const value = from + (number - from) * (1 - (1 - t) ** 3);
      target.textContent = value.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.6 });
if (motionOk) document.querySelectorAll('dd.figure').forEach((el) => {
  const value = el.textContent.trim();
  const match = value.match(/^([\d.]+)(.*)$/);
  if (!match) return;
  el.dataset.value = value;
  const [, number, suffix] = match;
  el.textContent = (!suffix && number > 1900 ? number - 40 : (0).toFixed((number.split('.')[1] ?? '').length)) + suffix;
  counter.observe(el);
});

const header = document.querySelector('body > header');
const shade = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
window.addEventListener('scroll', shade, { passive: true });
shade();

const toTop = document.querySelector('[data-to-top]');
const onScroll = () => {
  toTop.hidden = window.scrollY < window.innerHeight;
  const read = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  toTop.style.setProperty('--p', `${Math.min(1, read) * 100}%`);
};
window.addEventListener('resize', onScroll);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu closes on a link, a tap outside, or Escape
const menu = document.querySelector('[data-menu]');
if (menu) {
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

// The contact form opens WhatsApp with the enquiry already written
const whatsapp = document.querySelector('[data-whatsapp]');
if (whatsapp) {
  whatsapp.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(whatsapp);
    const fields = { name: 'Name', email: 'Email', phone: 'Phone', subject: 'Subject', text: 'Message' };
    const text = Object.entries(fields)
      .filter(([key]) => data.get(key))
      .map(([key, label]) => `${label}: ${data.get(key)}`)
      .join('\n');
    window.open(`https://wa.me/${whatsapp.dataset.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

document.querySelectorAll('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
  const status = button.parentElement.querySelector('[data-copied]');
  try { await navigator.clipboard.writeText(button.dataset.copy); status.textContent = 'Link copied'; }
  catch { status.textContent = 'Copy the address from your browser'; }
}));

const lightbox = document.querySelector('[data-lightbox]');
if (lightbox) {
  document.querySelectorAll('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
    const img = lightbox.querySelector('img');
    img.src = button.dataset.zoom;
    img.alt = button.querySelector('img').alt;
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
}

document.querySelectorAll('[data-compare] input').forEach((input) =>
  input.addEventListener('input', () => input.parentElement.style.setProperty('--pos', `${input.value}%`)));

const progress = document.querySelector('[data-progress]');
if (progress) {
  const article = document.querySelector('[data-article]');
  addEventListener('scroll', () => {
    const done = scrollY / Math.max(1, article.offsetHeight - innerHeight);
    progress.style.width = `${Math.min(1, done) * 100}%`;
  }, { passive: true });
}

// Project tiles lean toward the pointer (mouse only)
if (motionOk && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('[data-tilt]').forEach((tile) => {
    tile.addEventListener('pointermove', (e) => {
      const box = tile.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      tile.style.setProperty('--x', `${x * 100}%`);
      tile.style.setProperty('--y', `${y * 100}%`);
      tile.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
    });
    tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
  });
}

// Header: slide the pill to the hovered or focused link, then back to the current page
const rail = document.querySelector('[data-rail]');
if (rail) {
  const pill = rail.querySelector('.nav-pill');
  const links = [...rail.querySelectorAll('a')];
  const current = rail.querySelector('[aria-current]');
  const go = (link) => {
    links.forEach((a) => a.classList.toggle('is-target', a === link));
    if (!link) { pill.style.opacity = 0; return; }
    // Coming out of hiding, appear in place instead of sliding in from the edge
    if (pill.style.opacity !== '1') pill.style.transition = 'opacity .25s';
    Object.assign(pill.style, { width: `${link.offsetWidth}px`, translate: `${link.offsetLeft}px`, opacity: 1 });
    pill.offsetWidth;
    pill.style.transition = '';
  };
  links.forEach((a) => ['pointerenter', 'focus'].forEach((type) => a.addEventListener(type, () => go(a))));
  rail.addEventListener('pointerleave', () => go(current));
  rail.addEventListener('focusout', (e) => { if (!rail.contains(e.relatedTarget)) go(current); });
  window.addEventListener('resize', () => go(current));
  document.fonts.ready.then(() => { go(current); rail.classList.add('is-ready'); });
}

// Buttons: the colour fill starts at, and follows, the pointer
document.querySelectorAll('.btn, .btn-fill').forEach((button) => {
  const place = (e) => {
    const box = button.getBoundingClientRect();
    button.style.setProperty('--bx', `${e.clientX - box.left}px`);
    button.style.setProperty('--by', `${e.clientY - box.top}px`);
  };
  ['pointerenter', 'pointermove', 'pointerleave'].forEach((type) => button.addEventListener(type, place));
  button.addEventListener('focus', () => {
    if (!button.matches(':focus-visible')) return;
    button.style.removeProperty('--bx');
    button.style.removeProperty('--by');
  });
});

// Accordions open and close smoothly
if (motionOk) {
  const slide = (box, open) => {
    const from = box.offsetHeight;
    box.animation?.cancel();
    box.open = true;
    const style = getComputedStyle(box);
    const edges = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
      .reduce((sum, key) => sum + parseFloat(style[key]), 0);
    const to = open ? box.offsetHeight : box.querySelector('summary').offsetHeight + edges;
    box.classList.add('is-animating');
    box.classList.toggle('is-closing', !open);
    box.animation = box.animate({ height: [`${from}px`, `${to}px`] }, { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)' });
    box.animation.onfinish = () => {
      box.open = open;
      box.classList.remove('is-animating', 'is-closing');
    };
  };
  const boxes = [...document.querySelectorAll('.accordion')];
  boxes.forEach((box) => {
    // Take over the one-at-a-time behaviour so the closing panel can animate too
    if (box.getAttribute('name')) {
      box.dataset.group = box.getAttribute('name');
      box.removeAttribute('name');
    }
    box.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault();
      const open = !box.open || box.classList.contains('is-closing');
      if (open && box.dataset.group) {
        boxes.filter((b) => b !== box && b.open && b.dataset.group === box.dataset.group)
          .forEach((b) => slide(b, false));
      }
      slide(box, open);
    });
  });
}

// Section headings animate as they come into view
const headings = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
    target.classList.add('heading-in');
    headings.unobserve(target);
  });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('h2.h-xl, h2.h-lg, h2.h-sm').forEach((h) => {
  h.classList.add('heading');
  headings.observe(h);
});
