import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas = document.getElementById('bg-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !reduced) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 12;

  const SPAN = 30;           // world height covered by the whole page
  const BLUE = '#2358f5', INK = '#0f1b33';

  // Drifting dots spread over the full page height
  const count = window.innerWidth < 700 ? 130 : 260;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 1] = 6 - Math.random() * (SPAN + 12);
    pos[i * 3 + 2] = -7 + Math.random() * 9;
  }
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: BLUE, size: 0.07, transparent: true, opacity: 0.4 }));
  scene.add(dots);

  const mouse = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
  }, { passive: true });

  const layout = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', layout, { passive: true });
  layout();

  let target = 0, current = 0;
  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    target = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  };
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('load', readScroll);
  readScroll();

  const clock = new THREE.Clock();
  const tick = () => {
    const t = clock.getElapsedTime();
    current += (target - current) * 0.06;

    // Camera travels down the dots as the page scrolls
    camera.position.y = -current * SPAN;
    camera.position.x += (mouse.x - camera.position.x) * 0.04;
    camera.lookAt(camera.position.x * 0.5, camera.position.y - mouse.y, 0);

    dots.rotation.y = current * 1.4 + t * 0.02;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
}
