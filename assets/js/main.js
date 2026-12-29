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

// Copy the page address
document.querySelectorAll('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
  const status = button.parentElement.querySelector('[data-copied]');
  try { await navigator.clipboard.writeText(button.dataset.copy); status.textContent = 'Link copied'; }
  catch { status.textContent = 'Copy the address from your browser'; }
}));

// Full-size image viewer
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

// Before and after slider: the divider follows the handle
document.querySelectorAll('[data-compare] input').forEach((input) =>
  input.addEventListener('input', () => input.parentElement.style.setProperty('--pos', `${input.value}%`)));
