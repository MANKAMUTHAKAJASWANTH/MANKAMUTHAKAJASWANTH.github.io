/* ===================================================
   THREE.JS PROJECT CANVASES — VisionGuard & LogicGate
   =================================================== */

'use strict';

window.ProjectScenes = (() => {
  const scenes = {};

  // ── VisionGuard Scene ──────────────────────────────
  function initVisionGuard(canvas) {
    if (!canvas || !window.THREE) return;
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 260;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 50);
    camera.position.set(0, 0, 5.5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);

    // Lights
    scene.add(new THREE.AmbientLight(0x0a0a1a, 1));
    const keyLight = new THREE.PointLight(0x10b981, 4, 12);
    keyLight.position.set(2, 2, 3);
    scene.add(keyLight);
    const alertLight = new THREE.PointLight(0xef4444, 3, 10);
    alertLight.position.set(-2, 0, 2);
    scene.add(alertLight);

    // Background gradient
    scene.background = new THREE.Color(0x061010);

    // Security camera body
    const camGroup = new THREE.Group();
    const bodyGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.55, 10);
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    camGroup.add(body);

    const lensGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.22, 12);
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0d1117, metalness: 0.95, roughness: 0.05 });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.y = 0.38;
    camGroup.add(lens);

    const glassGeo = new THREE.CircleGeometry(0.1, 16);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 1.2, metalness: 0.1, roughness: 0 });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.y = 0.5;
    camGroup.add(glass);

    camGroup.position.set(-2.2, 0.8, 0);
    camGroup.rotation.z = -0.3;
    scene.add(camGroup);

    // Face scan frame
    const scanGroup = new THREE.Group();
    const makeCorner = (x, y) => {
      const cornerGeo = new THREE.BoxGeometry(0.04, 0.3, 0.04);
      const cornerMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const c1 = new THREE.Mesh(cornerGeo, cornerMat);
      c1.position.set(x, y + (y > 0 ? -0.15 : 0.15), 0);

      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.04), cornerMat.clone());
      c2.position.set(x + (x > 0 ? -0.15 : 0.15), y, 0);
      return [c1, c2];
    };

    [[-0.9, 0.7], [0.9, 0.7], [-0.9, -0.7], [0.9, -0.7]].forEach(([x, y]) => {
      makeCorner(x, y).forEach(m => scanGroup.add(m));
    });

    // Face oval
    const faceGeo = new THREE.RingGeometry(0.42, 0.46, 32);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const faceRing = new THREE.Mesh(faceGeo, faceMat);
    scanGroup.add(faceRing);

    // Scan line
    const scanLineGeo = new THREE.PlaneGeometry(1.6, 0.025);
    const scanLineMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.8 });
    const scanLine = new THREE.Mesh(scanLineGeo, scanLineMat);
    scanGroup.add(scanLine);

    scanGroup.position.set(0.3, 0, 0);
    scene.add(scanGroup);

    // Authorized badge
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 220; badgeCanvas.height = 80;
    const bCtx = badgeCanvas.getContext('2d');
    bCtx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    roundRect2(bCtx, 0, 0, 220, 80, 10); bCtx.fill();
    bCtx.strokeStyle = 'rgba(16, 185, 129, 0.8)'; bCtx.lineWidth = 2;
    bCtx.stroke();
    bCtx.fillStyle = '#10b981'; bCtx.font = 'bold 14px monospace';
    bCtx.fillText('✓ AUTHORIZED', 16, 30);
    bCtx.fillStyle = '#64748b'; bCtx.font = '11px monospace';
    bCtx.fillText('Face Match: Verified', 16, 54);
    bCtx.fillText('Access: GRANTED', 16, 70);

    const badgeTex = new THREE.CanvasTexture(badgeCanvas);
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.65),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
    );
    badge.position.set(0.4, -1.2, 0);
    scene.add(badge);

    // Shield icon
    const shieldCanvas = document.createElement('canvas');
    shieldCanvas.width = 96; shieldCanvas.height = 96;
    const sCtx = shieldCanvas.getContext('2d');
    sCtx.fillStyle = 'rgba(16, 185, 129, 0.8)';
    sCtx.font = '56px serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('🛡', 48, 52);

    const shieldMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shieldCanvas), transparent: true })
    );
    shieldMesh.position.set(2.4, 0.8, 0);
    scene.add(shieldMesh);

    // Data flow lines
    for (let i = 0; i < 5; i++) {
      const pts = [
        new THREE.Vector3(-1.8, -0.5 + i * 0.3, 0),
        new THREE.Vector3(0.3, -0.5 + i * 0.3, 0)
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.08 + i * 0.04
      });
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    let t = 0;
    function animate() {
      t += 0.016;
      scanLine.position.y = Math.sin(t * 1.5) * 0.6;
      faceRing.rotation.z = t * 0.4;
      keyLight.intensity = 3.5 + Math.sin(t * 2) * 0.8;
      shieldMesh.position.y = 0.8 + Math.sin(t * 0.8) * 0.12;

      renderer.render(scene, camera);
      scenes.visionguard_anim = requestAnimationFrame(animate);
    }

    animate();

    scenes.visionguard = { renderer, scene, camera };
  }

  // ── Logic Gate Scene ───────────────────────────────
  function initLogicGate(canvas) {
    if (!canvas || !window.THREE) return;
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060a16);
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 50);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);

    scene.add(new THREE.AmbientLight(0x0a0a1a, 1));
    const keyLight = new THREE.PointLight(0x6366f1, 4, 12);
    keyLight.position.set(0, 3, 3);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x06b6d4, 2.5, 10);
    fillLight.position.set(-3, -1, 2);
    scene.add(fillLight);

    // Gate cards
    const gates = [
      { label: 'AND', color: 0x3b82f6, x: -2.8, truth: ['0·0=0', '1·1=1'] },
      { label: 'OR',  color: 0x8b5cf6, x: -0.9, truth: ['0+0=0', '0+1=1'] },
      { label: 'XOR', color: 0x06b6d4, x:  0.9, truth: ['0⊕0=0', '1⊕0=1'] },
      { label: 'NOT', color: 0xf59e0b, x:  2.8, truth: ['¬0=1',  '¬1=0'] },
    ];

    const gateGroup = new THREE.Group();

    gates.forEach((g, i) => {
      const cardCanvas = document.createElement('canvas');
      cardCanvas.width = 160; cardCanvas.height = 200;
      const ctx = cardCanvas.getContext('2d');

      // Card background
      const r = (g.color >> 16) & 255;
      const gr = (g.color >> 8) & 255;
      const b = g.color & 255;
      ctx.fillStyle = `rgba(${r}, ${gr}, ${b}, 0.12)`;
      roundRect2(ctx, 0, 0, 160, 200, 12); ctx.fill();
      ctx.strokeStyle = `rgba(${r}, ${gr}, ${b}, 0.7)`;
      ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = `rgb(${r}, ${gr}, ${b})`;
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(g.label, 80, 38);

      ctx.fillStyle = `rgba(${r}, ${gr}, ${b}, 0.3)`;
      ctx.fillRect(20, 50, 120, 1);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      g.truth.forEach((t, ti) => ctx.fillText(t, 80, 80 + ti * 26));

      // AI label
      ctx.fillStyle = `rgba(${r}, ${gr}, ${b}, 0.6)`;
      ctx.font = '10px monospace';
      ctx.fillText('ML Classified ✓', 80, 175);

      const tex = new THREE.CanvasTexture(cardCanvas);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.2),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
      );
      mesh.position.set(g.x, 0, 0);
      mesh.userData = { baseY: 0, phase: i * 1.0 };
      gateGroup.add(mesh);
    });

    scene.add(gateGroup);

    // Connecting circuit lines
    const lineMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.25 });
    for (let i = 0; i < gates.length - 1; i++) {
      const pts = [
        new THREE.Vector3(gates[i].x + 0.5, 0, 0),
        new THREE.Vector3(gates[i + 1].x - 0.5, 0, 0)
      ];
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }

    // Binary floating particles
    const binCanvas = document.createElement('canvas');
    binCanvas.width = 64; binCanvas.height = 64;
    const bCtx = binCanvas.getContext('2d');
    const binValues = ['0', '1'];
    const binMeshes = [];

    for (let i = 0; i < 18; i++) {
      bCtx.clearRect(0, 0, 64, 64);
      bCtx.fillStyle = i % 2 === 0 ? 'rgba(6, 182, 212, 0.9)' : 'rgba(99, 102, 241, 0.9)';
      bCtx.font = 'bold 28px monospace';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText(binValues[i % 2], 32, 32);

      const tex = new THREE.CanvasTexture(binCanvas.cloneNode(true));
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.25, 0.25),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      );
      mesh.position.set(
        (Math.random() - 0.5) * 7,
        (Math.random() - 0.5) * 2.5,
        -1 + Math.random() * 0.5
      );
      mesh.userData = { vx: (Math.random() - 0.5) * 0.008, vy: (Math.random() - 0.5) * 0.008 };
      binMeshes.push(mesh);
      scene.add(mesh);
    }

    // AI network dots
    const netPositions = [];
    const nodeGeo = new THREE.SphereGeometry(0.05, 8, 8);
    for (let i = 0; i < 8; i++) {
      const nodeMat = new THREE.MeshBasicMaterial({
        color: [0x3b82f6, 0x6366f1, 0x06b6d4][i % 3],
        transparent: true, opacity: 0.7
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 2,
        -1.5
      );
      netPositions.push(node.position.clone());
      scene.add(node);
    }

    let t = 0;
    function animate() {
      t += 0.015;
      gateGroup.children.forEach((mesh, i) => {
        mesh.position.y = Math.sin(t * 0.8 + mesh.userData.phase) * 0.14;
        mesh.rotation.y = Math.sin(t * 0.3 + i) * 0.08;
      });

      binMeshes.forEach(mesh => {
        mesh.position.x += mesh.userData.vx;
        mesh.position.y += mesh.userData.vy;
        if (Math.abs(mesh.position.x) > 3.8) mesh.userData.vx *= -1;
        if (Math.abs(mesh.position.y) > 1.4) mesh.userData.vy *= -1;
      });

      keyLight.intensity = 3.5 + Math.sin(t * 1.5) * 0.8;
      renderer.render(scene, camera);
      scenes.logicgate_anim = requestAnimationFrame(animate);
    }

    animate();
    scenes.logicgate = { renderer, scene, camera };
  }

  function roundRect2(ctx, x, y, w, h, r) {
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

  function init() {
    const vgCanvas = document.getElementById('visionguard-canvas');
    const lgCanvas = document.getElementById('logicgate-canvas');
    if (vgCanvas) initVisionGuard(vgCanvas);
    if (lgCanvas) initLogicGate(lgCanvas);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  if (window.THREE) {
    window.ProjectScenes.init();
  }
});
