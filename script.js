/* ======================================================================
   NAVIGATION — .scrolled class on scroll
   ====================================================================== */
// Performance: make image decoding async and ensure offscreen images lazy-load.
// (No build step; avoids having to touch every <img> tag by hand.)
document.querySelectorAll('img').forEach(img => {
  try {
    img.decoding = 'async';
    if (!img.loading) img.loading = 'lazy';
  } catch {
    // ignore
  }
});

// Lazy images fade in on load instead of snapping in
document.querySelectorAll('img[loading="lazy"]').forEach(img => {
  if (img.complete) return;
  img.style.opacity = '0';
  img.addEventListener('load', () => { img.style.opacity = ''; }, { once: true });
});

const nav = document.getElementById('site-nav');
function updateNav() {
  nav.classList.toggle('scrolled', window.scrollY > 52);
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

/* ======================================================================
   FOOTER YEAR
   ====================================================================== */
document.getElementById('footer-year').textContent = new Date().getFullYear();

document.querySelectorAll('.js-mailto').forEach(a => {
  a.href = `mailto:${a.dataset.u}@${a.dataset.d}`;
});

/* ======================================================================
   SCROLL-SPY — highlight active nav link as sections enter view
   ====================================================================== */
const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
const spyObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
    });
  });
}, { threshold: 0, rootMargin: `-${Math.round(window.innerHeight * 0.4)}px 0px -${Math.round(window.innerHeight * 0.4)}px 0px` });

navLinks.forEach(a => {
  const section = document.querySelector(a.getAttribute('href'));
  if (section) spyObserver.observe(section);
});

/* ======================================================================
   HERO PARALLAX
   ====================================================================== */
const hero = document.getElementById('hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let parallaxRaf;
function updateParallax() {
  if (reducedMotion.matches) return;
  if (window.scrollY < window.innerHeight) {
    hero.style.backgroundPositionY = `calc(35% + ${window.scrollY * 0.36}px)`;
  }
}
window.addEventListener('scroll', () => {
  cancelAnimationFrame(parallaxRaf);
  parallaxRaf = requestAnimationFrame(updateParallax);
}, { passive: true });
updateParallax();

/* ======================================================================
   MOBILE MENU
   ====================================================================== */
const hamburger   = document.querySelector('.hamburger');
const mobileMenu  = document.getElementById('mobile-menu');
const mobileClose = document.querySelector('.mobile-close');

function openMenu() {
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  mobileClose.focus();
}
function closeMenu() {
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  hamburger.focus();
}

hamburger.addEventListener('click', openMenu);
mobileClose.addEventListener('click', closeMenu);
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

document.addEventListener('keydown', e => {
  if (!mobileMenu.classList.contains('open')) return;
  if (e.key === 'Escape') { closeMenu(); return; }
  if (e.key === 'Tab') {
    const focusable = Array.from(mobileMenu.querySelectorAll('button, a'));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ======================================================================
   LIGHTBOX — click any .g-item; prev/next/Escape/arrows to navigate
   ====================================================================== */
const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lb-img');
const lbCaption  = document.getElementById('lb-caption');
const lbCloseBtn = document.querySelector('.lb-close');
const lbPrevBtn  = document.querySelector('.lb-prev');
const lbNextBtn  = document.querySelector('.lb-next');

const allItems  = Array.from(document.querySelectorAll('.g-item'));
let currentIndex = 0;
let lastFocused  = null;

function updateLbNav() {
  const prevWasActive = !lbPrevBtn.disabled && document.activeElement === lbPrevBtn;
  const nextWasActive = !lbNextBtn.disabled && document.activeElement === lbNextBtn;
  lbPrevBtn.disabled = currentIndex === 0;
  lbNextBtn.disabled = currentIndex === allItems.length - 1;
  if (prevWasActive && lbPrevBtn.disabled) lbCloseBtn.focus();
  if (nextWasActive && lbNextBtn.disabled) lbCloseBtn.focus();
}

function openLightbox(index) {
  if (!lightbox.classList.contains('open')) lastFocused = document.activeElement;
  currentIndex = index;
  const item = allItems[index];
  const img  = item.querySelector('img');
  const cap  = item.querySelector('figcaption');
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = cap ? cap.textContent : '';
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  updateLbNav();
  lbCloseBtn.focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => { lbImg.src = ''; }, 320);
  if (lastFocused) lastFocused.focus();
}

function showPrev() { if (currentIndex > 0) openLightbox(currentIndex - 1); }
function showNext() { if (currentIndex < allItems.length - 1) openLightbox(currentIndex + 1); }

allItems.forEach((item, i) => {
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', (item.querySelector('figcaption')?.textContent || item.querySelector('img')?.alt || 'Painting') + ' — open full view');
  item.addEventListener('click', () => openLightbox(i));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
});

lbCloseBtn.addEventListener('click', closeLightbox);
lbPrevBtn.addEventListener('click', showPrev);
lbNextBtn.addEventListener('click', showNext);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     { closeLightbox(); return; }
  if (e.key === 'ArrowLeft')  { showPrev(); return; }
  if (e.key === 'ArrowRight') { showNext(); return; }
  if (e.key === 'Tab') {
    const focusable = Array.from(lightbox.querySelectorAll('button:not([disabled])'));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
});

/* ======================================================================
   SCROLL FADE-IN — scale + translate entrance, staggered per column
   ====================================================================== */
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const isItem = el.classList.contains('g-item');
    let delay = 0;
    if (isItem) {
      const siblings = el.parentNode ? Array.from(el.parentNode.children) : [];
      const cols = el.parentNode.classList.contains('cols-3') ? 3 : 4;
      delay = (siblings.indexOf(el) % cols) * 70;
    }
    setTimeout(() => {
      el.classList.add('visible');
      fadeObserver.unobserve(el);
    }, delay);
  });
}, { threshold: 0.06, rootMargin: '0px 0px -32px 0px' });

document.querySelectorAll('.g-item, .section-head, .about-text, .about-painting')
  .forEach(el => fadeObserver.observe(el));
