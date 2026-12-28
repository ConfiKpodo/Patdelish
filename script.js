// ---- Change your business details here ----
const BUSINESS = {
  whatsapp: '233553309658',            // Country code first, no + or spaces
  phoneDisplay: '+233 55 330 9658',
  address: 'Fountain Street, Accra, Ghana', // SAMPLE
  gps: '5.6037, -0.1870',              // SAMPLE: latitude, longitude
  social: {                            // Replace with links to your own pages
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/',
    instagram: 'https://www.instagram.com/',
  },
};
// Prices are in index.html: each appears in the slider and in the item's section.

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function openInNewTab(link, url) {
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
}

const whatsappUrl = `https://wa.me/${BUSINESS.whatsapp}`;
$$('[data-whatsapp]').forEach((a) =>
  openInNewTab(a, `${whatsappUrl}?text=${encodeURIComponent(a.dataset.whatsapp)}`));
$$('[data-social]').forEach((a) =>
  openInNewTab(a, a.dataset.social === 'whatsapp' ? whatsappUrl : BUSINESS.social[a.dataset.social]));
openInNewTab($('[data-map]'),
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.gps)}`);
$('[data-phone]').textContent = BUSINESS.phoneDisplay;
$('[data-address]').textContent = BUSINESS.address;
$('[data-gps]').textContent = BUSINESS.gps;
$('[data-year]').textContent = new Date().getFullYear();

// Mobile menu
const toggle = $('.menu-toggle');
const menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
});

// Highlight the current menu item
const contact = $('#contact');
function markCurrent() {
  const inContact = contact.getBoundingClientRect().top < window.innerHeight / 2;
  $$('#menu a').forEach((a) => {
    if ((a.hash === '#contact') === inContact) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markCurrent, { passive: true });
markCurrent();

// Slider: swipe is native scrolling; buttons and autoplay scroll the track
const track = $('.track');
const pauseButton = $('.pause');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slides = [...track.children];
const dots = $$('.dots button');
let playing = !reducedMotion;
let hovering = false;

function show(index) {
  track.scrollTo({ left: index * track.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth' });
}
function move(step) {
  const current = Math.round(track.scrollLeft / track.clientWidth);
  show((current + step + slides.length) % slides.length);
}

dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); restart(); }));
const slideObserver = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', slide === target);
      if (slide === target) dots[i].setAttribute('aria-current', 'true');
      else dots[i].removeAttribute('aria-current');
    });
  });
}, { root: track, threshold: 0.6 });
slides.forEach((slide) => slideObserver.observe(slide));

let timer;
function restart() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (playing && !hovering && !document.hidden && !track.querySelector(':focus-visible')) move(1);
  }, 5000);
}
function setPlaying(value) {
  playing = value;
  pauseButton.textContent = playing ? 'Pause' : 'Play';
}

$('.prev').addEventListener('click', () => { move(-1); restart(); });
$('.next').addEventListener('click', () => { move(1); restart(); });
pauseButton.addEventListener('click', () => { setPlaying(!playing); });
track.addEventListener('pointerenter', (e) => { hovering = e.pointerType === 'mouse'; });
track.addEventListener('pointerleave', () => { hovering = false; });
track.addEventListener('touchstart', restart, { passive: true });
setPlaying(playing);
restart();

// Bulk quote form: builds a WhatsApp message from the answers
const quoteForm = $('#quote-form');
const quantities = $$('#quote-form [data-unit]');
const now = new Date();
quoteForm.elements.date.min = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, '0')).join('-');

const dateLabel = () =>
  (quoteForm.elements.type.value === 'Regular supply contract' ? 'Start date' : 'Date needed');

function updateForm() {
  $('[data-date-label]').textContent = dateLabel();
  const anyQuantity = quantities.some((input) => input.value !== '');
  quantities[0].setCustomValidity(anyQuantity ? '' : 'Enter a quantity for at least one item.');
}
quoteForm.addEventListener('input', updateForm);
updateForm();

quoteForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const { type, occasion, date, calabash, location, notes } = quoteForm.elements;
  const [year, month, day] = date.value.split('-');
  const lines = [
    'Hello PatDelish, I would like a quote.',
    `Order type: ${type.value}`,
    `Occasion: ${occasion.value}`,
    `${dateLabel()}: ${day}/${month}/${year}`,
    ...quantities.filter((i) => i.value !== '').map((i) => `${i.name}: ${i.value} ${i.dataset.unit}`),
  ];
  if (calabash.checked && quoteForm.elements.Sobolo.value !== '') lines.push('Serve the sobolo in calabashes: Yes');
  if (location.value.trim()) lines.push(`Location: ${location.value.trim()}`);
  if (notes.value.trim()) lines.push(`Notes: ${notes.value.trim()}`);
  window.open(`${whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

// Scroll effects
const progress = $('.progress');
const photos = $$('.photo');
let framePending = false;
function updateScrollEffects() {
  framePending = false;
  const viewport = window.innerHeight;
  const scrollable = document.documentElement.scrollHeight - viewport;
  progress.style.transform = `scaleX(${scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0})`;
  if (reducedMotion) return;
  photos.forEach((photo) => {
    const { top, height } = photo.getBoundingClientRect();
    if (top > viewport || top + height < 0) return;
    // -1 as the photo enters at the bottom, 1 as it leaves at the top
    const position = 1 - (2 * (top + height)) / (viewport + height);
    photo.firstElementChild.style.transform = `translateY(${position * height * 0.07}px)`;
  });
}
function requestScrollEffects() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateScrollEffects);
}
window.addEventListener('scroll', requestScrollEffects, { passive: true });
window.addEventListener('resize', requestScrollEffects);
updateScrollEffects();

// Photos and text appear once as they scroll into view
if (!reducedMotion) {
  document.documentElement.classList.add('motion');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('in');
      revealObserver.unobserve(target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.photo, .product-text > *, .quote-intro > *, #quote-form, #contact-title, .contact-grid > *, .social li')
    .forEach((el) => {
      const position = el.matches('.photo') ? 0 : [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--i', position);
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
}
