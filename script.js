const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

const setMenu = (open) => {
  if (!toggle || !nav) return;
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
};

toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const storedTheme = localStorage.getItem('portfolio-theme');
const preferredTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    const dark = theme === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeToggle.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  if (themeIcon) themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
};

applyTheme(preferredTheme);
themeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('portfolio-theme', nextTheme);
  applyTheme(nextTheme);
});

const typed = document.getElementById('typed-role');
const phrases = ['responsive web apps', 'scalable APIs', 'no-code CMS tools', 'search-friendly websites'];
if (typed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let p = 0, i = 0, deleting = false;
  const tick = () => {
    const word = phrases[p];
    typed.textContent = word.slice(0, i);
    if (!deleting && i === word.length) { deleting = true; return setTimeout(tick, 1400); }
    if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; }
    i += deleting ? -1 : 1;
    setTimeout(tick, deleting ? 35 : 70);
  };
  tick();
}
