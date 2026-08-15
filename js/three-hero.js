/* ===================================================
   THREE.JS HERO SCENE — Developer Technology Scene
   =================================================== */

'use strict';

window.HeroScene = (() => {
  let scene, camera, renderer, animId;
  let laptop, codePanel, dbSphere, floatingSymbols = [];
  let particles, particleMaterial;
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  let canvas;

  function init() {
    canvas = document.getElementById('hero-canvas');
    if (!canvas || !window.THREE) return;

    // Scene
    scene = new THREE.Scene();

    // Camera
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 520;
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 6);

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Lights
    setupLights();

    // Objects
    createLaptop();
    createCodePanel();
    createFloatingSymbols();
    createOrbitingIcons();
    createParticles();
    createCircuitLines();

    // Events
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    animate();
  }

  function setupLights() {
    // Ambient
    const ambient = new THREE.AmbientLight(0x1a1a2e, 0.8);
    scene.add(ambient);

    // Key light — blue
    const keyLight = new THREE.DirectionalLight(0x3b82f6, 2.5);
    keyLight.position.set(-3, 4, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Fill light — cyan/violet
    const fillLight = new THREE.PointLight(0x06b6d4, 2.5, 10);
    fillLight.position.set(3, 1, 2);
    scene.add(fillLight);

    // Rim light — purple
    const rimLight = new THREE.PointLight(0x8b5cf6, 2, 8);
    rimLight.position.set(-2, -1, -2);
    scene.add(rimLight);

    // Screen glow
    const screenGlow = new THREE.PointLight(0x06b6d4, 1.5, 4);
    screenGlow.position.set(0, 0.4, 2.2);
    scene.add(screenGlow);
  }

  function createLaptop() {
    const laptopGroup = new THREE.Group();

    // Base (body)
    const baseGeo = new THREE.BoxGeometry(2.8, 0.14, 2.0);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1f2e,
      metalness: 0.9,
      roughness: 0.15,
      reflectivity: 0.8,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.receiveShadow = true;
    laptopGroup.add(base);

    // Keyboard area
    const kbGeo = new THREE.BoxGeometry(2.4, 0.01, 1.5);
    const kbMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.3,
      roughness: 0.8,
    });
    const keyboard = new THREE.Mesh(kbGeo, kbMat);
    keyboard.position.set(0, 0.08, 0.1);
    laptopGroup.add(keyboard);

    // Create keyboard keys
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 12; col++) {
        const keyGeo = new THREE.BoxGeometry(0.16, 0.02, 0.14);
        const keyMat = new THREE.MeshPhysicalMaterial({
          color: 0x1e293b,
          metalness: 0.2,
          roughness: 0.9,
          emissive: Math.random() > 0.85 ? 0x3b82f6 : 0x000000,
          emissiveIntensity: 0.6,
        });
        const key = new THREE.Mesh(keyGeo, keyMat);
        key.position.set(
          -1.0 + col * 0.19,
          0.095,
          -0.45 + row * 0.22
        );
        laptopGroup.add(key);
      }
    }

    // Touchpad
    const padGeo = new THREE.BoxGeometry(0.7, 0.01, 0.45);
    const padMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.5,
      roughness: 0.3,
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(0, 0.08, 0.72);
    laptopGroup.add(pad);

    // Screen lid
    const lidGroup = new THREE.Group();

    const lidGeo = new THREE.BoxGeometry(2.8, 1.85, 0.10);
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1f2e,
      metalness: 0.9,
      roughness: 0.1,
    });
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.castShadow = true;
    lidGroup.add(lid);

    // Screen bezel
    const bezelGeo = new THREE.BoxGeometry(2.65, 1.7, 0.06);
    const bezelMat = new THREE.MeshPhysicalMaterial({ color: 0x0d1117 });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = 0.04;
    lidGroup.add(bezel);

    // Screen (code editor look)
    const screenGeo = new THREE.PlaneGeometry(2.45, 1.55);
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 360;
    drawCodeEditor(screenCanvas);
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.07;
    lidGroup.add(screen);

    // Lid hinge position
    lidGroup.position.set(0, 1.0, -1.0);
    lidGroup.rotation.x = -0.2;

    laptopGroup.add(lidGroup);
    laptopGroup.position.set(0, -0.4, 0);
    laptop = laptopGroup;
    scene.add(laptop);
  }

  function drawCodeEditor(c) {
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;

    // Background
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);

    // Title bar
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, w, 28);
    ['#ef4444', '#eab308', '#22c55e'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(12 + i * 18, 14, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#8b949e';
    ctx.font = '10px monospace';
    ctx.fillText('Main.java — VS Code', 80, 18);

    // Line numbers
    const lines = [
      { num: '1',  code: 'public class Main {',                color: '#c9d1d9' },
      { num: '2',  code: '  public static void main(String[] args) {', color: '#c9d1d9' },
      { num: '3',  code: '    System.out.println("Hello, World!");',    color: '#c9d1d9' },
      { num: '4',  code: '  }',                                color: '#c9d1d9' },
      { num: '5',  code: '}',                                  color: '#c9d1d9' },
      { num: '6',  code: '',                                   color: '' },
      { num: '7',  code: '// VisionGuard — AI Security',       color: '#8b949e' },
      { num: '8',  code: 'import cv2, face_recognition',       color: '#58a6ff' },
      { num: '9',  code: 'encodings = load_database()',        color: '#c9d1d9' },
      { num: '10', code: 'frame = capture_frame()',            color: '#c9d1d9' },
      { num: '11', code: 'result = identify_face(frame)',      color: '#22c55e' },
    ];

    lines.forEach((line, i) => {
      const y = 50 + i * 26;
      ctx.fillStyle = '#4a4f58';
      ctx.font = '10px monospace';
      ctx.fillText(line.num, 8, y);

      if (line.code) {
        ctx.fillStyle = line.color;
        ctx.font = '11px monospace';
        ctx.fillText(line.code, 36, y);
      }
    });

    // Cursor blink simulation
    ctx.fillStyle = '#58a6ff';
    ctx.fillRect(280, 320, 2, 14);

    // Status bar
    ctx.fillStyle = '#1f6feb';
    ctx.fillRect(0, h - 20, w, 20);
    ctx.fillStyle = '#fff';
    ctx.font = '9px monospace';
    ctx.fillText('⬡ Java    Git: main    UTF-8', 8, h - 6);
  }

  function createCodePanel() {
    // Floating glass panel with code snippet
    const panelGeo = new THREE.PlaneGeometry(1.6, 1.0);
    const panelCanvas = document.createElement('canvas');
    panelCanvas.width = 320;
    panelCanvas.height = 200;
    drawCodeSnippet(panelCanvas);
    const panelTex = new THREE.CanvasTexture(panelCanvas);

    const panelMat = new THREE.MeshPhysicalMaterial({
      map: panelTex,
      transparent: true,
      opacity: 0.88,
      roughness: 0.1,
      metalness: 0.1,
    });

    codePanel = new THREE.Mesh(panelGeo, panelMat);
    codePanel.position.set(2.2, 0.8, 1.2);
    codePanel.rotation.y = -0.5;
    scene.add(codePanel);
  }

  function drawCodeSnippet(c) {
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(13, 17, 23, 0.92)';
    roundRect(ctx, 0, 0, c.width, c.height, 12);
    ctx.fill();

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 1;
    roundRect(ctx, 0, 0, c.width, c.height, 12);
    ctx.stroke();

    const codeLines = [
      { text: '# Logic Gate Classifier', color: '#8b949e' },
      { text: 'import numpy as np',       color: '#58a6ff' },
      { text: 'from sklearn import tree', color: '#58a6ff' },
      { text: '',                         color: '' },
      { text: 'X = [[0,0],[0,1],[1,0]]', color: '#c9d1d9' },
      { text: 'y = [0, 1, 1]  # OR',     color: '#22c55e' },
      { text: 'clf.fit(X, y)',            color: '#c9d1d9' },
    ];

    codeLines.forEach((line, i) => {
      if (line.text) {
        ctx.fillStyle = line.color;
        ctx.font = '11px monospace';
        ctx.fillText(line.text, 14, 30 + i * 22);
      }
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function createFloatingSymbols() {
    const symbols = ['</>',  '{ }', '⬡', '##', '01'];
    const colors  = [0x6366f1, 0x06b6d4, 0x8b5cf6, 0x3b82f6, 0x10b981];

    symbols.forEach((sym, i) => {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 128, 128);
      ctx.fillStyle = `rgba(${hexToRgb(colors[i])}, 0.9)`;
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, 64, 64);

      const tex = new THREE.CanvasTexture(c);
      const geo = new THREE.PlaneGeometry(0.45, 0.45);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);

      const angle = (i / symbols.length) * Math.PI * 2;
      const radius = 2.4 + Math.random() * 0.5;
      mesh.position.set(
        Math.cos(angle) * radius * 0.9,
        (Math.random() - 0.5) * 2.2,
        Math.sin(angle) * radius * 0.4 + 0.5
      );
      mesh.userData = { baseY: mesh.position.y, speed: 0.6 + Math.random() * 0.6, phase: i * 1.2 };
      floatingSymbols.push(mesh);
      scene.add(mesh);
    });
  }

  function hexToRgb(hex) {
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    return `${r}, ${g}, ${b}`;
  }

  function createOrbitingIcons() {
    const iconColors = [0x3b82f6, 0x06b6d4, 0x8b5cf6, 0xf59e0b];
    const iconLabels = ['J', 'Py', 'DB', 'Git'];

    iconLabels.forEach((label, i) => {
      const c = document.createElement('canvas');
      c.width = 96; c.height = 96;
      const ctx = c.getContext('2d');
      ctx.fillStyle = `rgba(${hexToRgb(iconColors[i])}, 0.15)`;
      ctx.beginPath();
      ctx.arc(48, 48, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${hexToRgb(iconColors[i])}, 0.8)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = `rgba(${hexToRgb(iconColors[i])}, 1)`;
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 48, 48);

      const tex = new THREE.CanvasTexture(c);
      const geo = new THREE.PlaneGeometry(0.4, 0.4);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { angle: (i / iconLabels.length) * Math.PI * 2, radius: 3.2, speed: 0.18 + i * 0.04 };
      scene.add(mesh);
      floatingSymbols.push(mesh);
    });
  }

  function createParticles() {
    const count = 120;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;

      const c = [
        [0.24, 0.51, 0.96],
        [0.02, 0.71, 0.83],
        [0.55, 0.36, 0.96],
      ][Math.floor(Math.random() * 3)];
      colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    particleMaterial = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    });

    particles = new THREE.Points(geo, particleMaterial);
    scene.add(particles);
  }

  function createCircuitLines() {
    const material = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.2,
    });

    for (let i = 0; i < 8; i++) {
      const points = [];
      let x = (Math.random() - 0.5) * 6;
      let y = (Math.random() - 0.5) * 3;
      const z = (Math.random() - 0.5) * 2 - 1;

      points.push(new THREE.Vector3(x, y, z));
      for (let j = 0; j < 4; j++) {
        const dir = Math.random() > 0.5;
        x += dir ? (Math.random() - 0.5) * 1.5 : 0;
        y += dir ? 0 : (Math.random() - 0.5) * 1.0;
        points.push(new THREE.Vector3(x, y, z));
      }

      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geo, material);
      scene.add(line);
    }
  }

  function onMouseMove(e) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    mouseX = (e.clientX - cx) / cx;
    mouseY = (e.clientY - cy) / cy;
  }

  function onResize() {
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  let t = 0;
  function animate() {
    animId = requestAnimationFrame(animate);
    t += 0.01;

    // Smooth mouse follow
    targetX += (mouseX * 0.4 - targetX) * 0.04;
    targetY += (mouseY * 0.3 - targetY) * 0.04;

    // Laptop gentle sway
    if (laptop) {
      laptop.rotation.y = targetX * 0.25;
      laptop.rotation.x = targetY * 0.12;
    }

    // Code panel
    if (codePanel) {
      codePanel.rotation.y = -0.5 + targetX * 0.15;
      codePanel.position.y = 0.8 + Math.sin(t * 0.7) * 0.12;
    }

    // Floating symbols
    floatingSymbols.forEach((mesh, i) => {
      const ud = mesh.userData;
      if (ud.radius) {
        // Orbiting icon
        ud.angle += ud.speed * 0.012;
        mesh.position.x = Math.cos(ud.angle) * ud.radius * 0.7;
        mesh.position.y = Math.sin(ud.angle * 0.5) * 0.8;
        mesh.position.z = Math.sin(ud.angle) * ud.radius * 0.3 + 0.5;
        mesh.rotation.y = -ud.angle;
      } else {
        // Floating symbol
        mesh.position.y = ud.baseY + Math.sin(t * ud.speed + ud.phase) * 0.18;
        mesh.rotation.z = Math.sin(t * 0.4 + ud.phase) * 0.1;
        mesh.lookAt(camera.position);
      }
    });

    // Particles slow rotation
    if (particles) {
      particles.rotation.y = t * 0.03;
      particles.rotation.x = Math.sin(t * 0.02) * 0.05;
    }

    renderer.render(scene, camera);
  }

  function destroy() {
    if (animId) cancelAnimationFrame(animId);
    renderer?.dispose();
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onResize);
  }

  return { init, destroy };
})();

// Initialize when Three.js is available
document.addEventListener('DOMContentLoaded', () => {
  if (window.THREE) {
    window.HeroScene.init();
  }
});
