import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas = document.getElementById('three-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !reduced && window.matchMedia('(pointer:fine)').matches) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.setClearColor(0x000000, 0);

  const group = new THREE.Group();
  scene.add(group);
  const count = 110;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color('#2e6bff'), new THREE.Color('#cced68'), new THREE.Color('#f7f7f3')];

  for (let i = 0; i < count; i += 1) {
    const radius = 1.25 + Math.random() * 2.4;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius * (0.85 + Math.random() * .4);
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = (Math.random() - .5) * 2.2;
    const color = palette[i % palette.length];
    colors.set([color.r, color.g, color.b], i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: .07, transparent: true, opacity: .86, vertexColors: true, sizeAttenuation: true });
  group.add(new THREE.Points(geometry, material));

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, .012, 8, 90),
    new THREE.MeshBasicMaterial({ color: 0x2e6bff, transparent: true, opacity: .33 })
  );
  ring.rotation.x = .7;
  group.add(ring);

  const mouse = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    mouse.x = (event.clientX / window.innerWidth - .5) * .45;
    mouse.y = (event.clientY / window.innerHeight - .5) * .28;
  }, { passive: true });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const clock = new THREE.Clock();
  const render = () => {
    const time = clock.getElapsedTime();
    group.rotation.y += (.16 + mouse.x - group.rotation.y) * .018;
    group.rotation.x += (-.18 + mouse.y - group.rotation.x) * .018;
    ring.rotation.z = time * .18;
    group.position.y = Math.sin(time * .7) * .16;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();
}
