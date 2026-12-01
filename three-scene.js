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
  const ZONES = 5;           // one shape per major stretch of the page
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
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: BLUE, size: 0.07, transparent: true, opacity: 0.5 }));
  scene.add(dots);

  // Wireframe shapes parked at the sides of the content, one per zone
  const wire = (color, opacity) => new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
  const geos = [
    new THREE.IcosahedronGeometry(1.7, 0),
    new THREE.TorusGeometry(1.3, 0.38, 10, 36),
    new THREE.OctahedronGeometry(1.6, 0),
    new THREE.TorusKnotGeometry(1, 0.28, 70, 8),
    new THREE.IcosahedronGeometry(1.5, 1)
  ];
  const shapes = geos.map((geo, i) => {
    const mesh = new THREE.Mesh(geo, wire(i % 2 ? INK : BLUE, i % 2 ? 0.16 : 0.28));
    mesh.userData.side = i % 2 ? -1 : 1;
    scene.add(mesh);
    return mesh;
  });

  const mouse = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
  }, { passive: true });

  // Keep shapes beside the text column at any screen width
  const layout = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    const visibleW = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(22.5)) * camera.aspect;
    const narrow = window.innerWidth < 900;
    shapes.forEach((mesh, i) => {
      mesh.position.set(mesh.userData.side * visibleW * (narrow ? 0.42 : 0.4), -(i / (ZONES - 1)) * SPAN, narrow ? -3 : -1);
      mesh.scale.setScalar(narrow ? 0.6 : 1);
    });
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

    // Camera travels down the scene as the page scrolls, so each shape meets its section
    camera.position.y = -current * SPAN;
    camera.position.x += (mouse.x - camera.position.x) * 0.04;
    camera.lookAt(camera.position.x * 0.5, camera.position.y - mouse.y, 0);

    dots.rotation.y = current * 1.4 + t * 0.02;
    shapes.forEach((mesh, i) => {
      mesh.rotation.x = t * 0.12 + current * 5 + i;
      mesh.rotation.y = t * 0.09 + current * 4;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
}
