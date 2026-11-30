const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.addEventListener('load', () => setTimeout(() => document.body.classList.add('loaded'), 450));

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const financeProject = document.querySelector('.project-finance');
const cmsProject = document.querySelector('.project-cms');
if (financeProject && cmsProject) cmsProject.insertAdjacentElement('afterend', financeProject);
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
  document.body.style.overflow = open ? '' : 'hidden';
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}));

if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  const glow = document.querySelector('.cursor-glow');
  window.addEventListener('pointermove', (event) => {
    glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
  }, { passive: true });
}

if (!reduceMotion && window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.site-header', { y: -24, opacity: 0, duration: .7 })
    .from('.hero .eyebrow', { y: 18, opacity: 0, duration: .55 }, '-=.32')
    .from('.hero-title .line', { yPercent: 115, duration: .9, stagger: .1 }, '-=.2')
    .from('.hero-role', { y: 12, opacity: 0, duration: .5 }, '-=.45')
    .from('.hero-bottom, .hero-index', { y: 18, opacity: 0, duration: .6 }, '-=.25');

  gsap.utils.toArray('.reveal').forEach((element) => {
    gsap.to(element, {
      opacity: 1, y: 0, duration: .75, ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 86%', once: true }
    });
  });

  gsap.utils.toArray('.project-image').forEach((image) => {
    gsap.fromTo(image, { yPercent: 8 }, {
      yPercent: -8, ease: 'none',
      scrollTrigger: { trigger: image.closest('.project'), start: 'top bottom', end: 'bottom top', scrub: .8 }
    });
  });

  gsap.fromTo('.about-image', { yPercent: -5 }, {
    yPercent: 7, ease: 'none',
    scrollTrigger: { trigger: '.about-section', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });

  gsap.utils.toArray('.stack-card').forEach((card, index) => {
    gsap.from(card, {
      opacity: 0, y: 36, duration: .65, ease: 'power3.out',
      scrollTrigger: { trigger: card.closest('.stack-grid'), start: 'top 82%', once: true },
      delay: index * .1
    });
  });
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.style.cssText = 'opacity:1;transform:none');
}

const roleTarget = document.getElementById('typed-role');
const roles = ['responsive web products', 'scalable full-stack systems', 'clear user experiences'];
if (roleTarget && !reduceMotion) {
  let roleIndex = 0;
  const typeRole = () => {
    const phrase = roles[roleIndex];
    const chars = Array.from(phrase);
    roleTarget.textContent = '';
    const typeTimeline = gsap.timeline({ onComplete: () => {
      gsap.to({}, { duration: 1.35, onComplete: () => {
        gsap.to(roleTarget, { opacity: 0, duration: .18, onComplete: () => {
          roleIndex = (roleIndex + 1) % roles.length;
          roleTarget.style.opacity = 1;
          typeRole();
        }});
      }});
    }});
    chars.forEach((character, index) => {
      typeTimeline.call(() => { roleTarget.textContent += character; }, null, index * .047);
    });
  };
  typeRole();
}

document.getElementById('year').textContent = new Date().getFullYear();
