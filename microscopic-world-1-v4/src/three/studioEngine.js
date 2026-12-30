// Route A Procedural Three.js r169 WebGL2 PBR Studio Engine
// Aligns to 3D-Motor PBR studio baseline: ACESFilmic, RoomEnvironment IBL, 3-point lighting,
// Dark Scientific Studio (#0b1120) <-> Light Textbook (#f1f5f9), WeakMap X-Ray,
// Clamped SVG leader-line labels, monotonic performance.now() flyTo, decoupled pulseTime.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const ELECTRODE_COLORS = {
  anode: 0xef4444,   // + Anode = RED (globally standardised across ALL scenes)
  cathode: 0x3b82f6, // - Cathode = BLUE (globally standardised across ALL scenes)
};

export const THEMES = {
  dark: {
    bg: 0x0d1526,
    fog: 0x0d1526,
    exposure: 1.12,
    hemiSky: 0xeef6ff,
    hemiGround: 0x1e293b,
    hemiInt: 0.92,
    keyInt: 2.25,
    rimInt: 1.15,
    fillInt: 0.65,
    pedestalTop: 0x141f36,
    pedestalRim: 0x38bdf8,
    pedestalGrid: 'rgba(148, 163, 184, 0.22)',
    pedestalRing: 'rgba(56, 189, 248, 0.42)',
    dashBox: 0x94a3b8,
  },
  light: {
    bg: 0xeef3f8,
    fog: 0xeef3f8,
    exposure: 1.03,
    hemiSky: 0xffffff,
    hemiGround: 0xcbd5e1,
    hemiInt: 1.08,
    keyInt: 2.0,
    rimInt: 0.85,
    fillInt: 0.22,
    pedestalTop: 0xe2e8f0,
    pedestalRim: 0x0284c7,
    pedestalGrid: 'rgba(51, 65, 85, 0.16)',
    pedestalRing: 'rgba(2, 132, 199, 0.35)',
    dashBox: 0x475569,
  },
};

const _v = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function makePedestalTexture(gridColor, ringColor, bgHex) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const col = new THREE.Color(bgHex);
  ctx.fillStyle = `#${col.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.48);
  grad.addColorStop(0, ringColor.replace(/[\d.]+\)$/, '0.16)'));
  grad.addColorStop(0.7, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1.5;
  for (let r = 56; r <= 236; r += 45) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
    ctx.lineTo(cx + Math.cos(a) * 236, cy + Math.sin(a) * 236);
    ctx.stroke();
  }
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class XRayManager {
  constructor() {
    this.saved = new WeakMap();
  }

  apply(mesh, opts = {}) {
    if (!mesh || !mesh.isMesh || !mesh.material) return;
    const mat = mesh.material;
    if (!this.saved.has(mat)) {
      this.saved.set(mat, {
        transparent: mat.transparent,
        opacity: mat.opacity,
        depthWrite: mat.depthWrite,
        colorHex: mat.color ? mat.color.getHex() : null,
        emissiveHex: mat.emissive ? mat.emissive.getHex() : null,
        emissiveIntensity: mat.emissiveIntensity ?? 0,
      });
    }
    if (opts.transparent !== undefined) mat.transparent = opts.transparent;
    if (opts.opacity !== undefined) mat.opacity = opts.opacity;
    if (opts.depthWrite !== undefined) mat.depthWrite = opts.depthWrite;
    if (opts.colorHex !== undefined && mat.color) mat.color.setHex(opts.colorHex);
    if (opts.emissiveHex !== undefined && mat.emissive) mat.emissive.setHex(opts.emissiveHex);
    if (opts.emissiveIntensity !== undefined && 'emissiveIntensity' in mat) {
      mat.emissiveIntensity = opts.emissiveIntensity;
    }
    mat.needsUpdate = true;
  }

  restore(mesh) {
    if (!mesh || !mesh.isMesh || !mesh.material) return;
    const mat = mesh.material;
    const prev = this.saved.get(mat);
    if (!prev) return;
    mat.transparent = prev.transparent;
    mat.opacity = prev.opacity;
    mat.depthWrite = prev.depthWrite;
    if (prev.colorHex !== null && mat.color) mat.color.setHex(prev.colorHex);
    if (prev.emissiveHex !== null && mat.emissive) mat.emissive.setHex(prev.emissiveHex);
    if ('emissiveIntensity' in mat) mat.emissiveIntensity = prev.emissiveIntensity;
    mat.needsUpdate = true;
    this.saved.delete(mat);
  }

  restoreTree(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.isMesh) this.restore(obj);
    });
  }
}

export class ClampedLabels {
  constructor(container, camera, canvas) {
    this.container = container;
    this.camera = camera;
    this.canvas = canvas;
    this.items = [];
    this.enabled = true;
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'leader-svg');
    container.appendChild(this.svg);
  }

  clear() {
    for (const it of this.items) {
      it.el.remove();
      it.line.remove();
      it.dot.remove();
    }
    this.items = [];
  }

  setEnabled(flag) {
    this.enabled = !!flag;
    this.container.style.display = this.enabled ? '' : 'none';
  }

  add(targetObj, text, { anchor = [0, 0, 0], note = '', accent = '' } = {}) {
    const el = document.createElement('div');
    el.className = 'scene-label';
    if (accent) el.style.setProperty('--lbl-accent', accent);
    const b = document.createElement('b');
    b.textContent = text;
    el.appendChild(b);
    if (note) {
      const sp = document.createElement('span');
      sp.textContent = note;
      el.appendChild(sp);
    }
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('class', 'leader-path');
    if (accent) line.style.stroke = accent;
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('class', 'leader-dot');
    dot.setAttribute('r', '2.8');
    if (accent) dot.style.fill = accent;
    this.container.appendChild(el);
    this.svg.appendChild(line);
    this.svg.appendChild(dot);
    const item = {
      object: targetObj,
      el,
      line,
      dot,
      anchor: new THREE.Vector3(...anchor),
    };
    this.items.push(item);
    return item;
  }

  update() {
    if (!this.enabled || this.items.length === 0) return;
    const r = this.canvas.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const isNarrow = r.width < 520;
    const isShort = r.height < 480;
    const maxPerSide = isNarrow ? 2 : 5;
    const marginX = isNarrow ? 12 : 16;
    const marginTop = (isNarrow || isShort) ? 58 : 48;
    const marginBottom = isNarrow ? 74 : 24;
    const gap = isNarrow ? 5 : 7;
    const mid = r.width / 2;

    const shown = [];
    for (const it of this.items) {
      let visible = !!it.object;
      if (visible) {
        let p = it.object;
        while (p) {
          if (!p.visible) { visible = false; break; }
          p = p.parent;
        }
      }
      if (visible) {
        _v.copy(it.anchor);
        it.object.localToWorld(_v);
        _v.project(this.camera);
        visible = _v.z > -1 && _v.z < 1 && Math.abs(_v.x) < 0.98 && Math.abs(_v.y) < 0.98;
      }
      it.el.style.display = it.line.style.display = it.dot.style.display = visible ? '' : 'none';
      if (!visible) continue;
      it.sx = THREE.MathUtils.clamp((_v.x * 0.5 + 0.5) * r.width, 14, r.width - 14);
      it.sy = THREE.MathUtils.clamp((-_v.y * 0.5 + 0.5) * r.height, 14, r.height - 14);
      it.w = Math.min(it.el.offsetWidth || 88, isNarrow ? Math.floor(r.width * 0.42) : 210);
      it.h = it.el.offsetHeight || 22;
      shown.push(it);
    }

    for (const left of [true, false]) {
      const colAll = shown.filter((it) => (it.sx < mid) === left).sort((a, b) => a.sy - b.sy);
      // Cap label count on narrow mobile so canvas remains clean and >= 68% clear
      const col = colAll.slice(0, maxPerSide);
      for (let i = maxPerSide; i < colAll.length; i++) {
        colAll[i].el.style.display = colAll[i].line.style.display = colAll[i].dot.style.display = 'none';
      }
      let y = marginTop;
      for (const it of col) {
        it.ly = Math.max(it.sy - it.h / 2, y);
        y = it.ly + it.h + gap;
      }
      const maxY = r.height - marginBottom;
      const over = y - gap - maxY;
      if (over > 0) {
        for (const it of col) it.ly = Math.max(marginTop, it.ly - over);
      }
      for (const it of col) {
        const x = left ? marginX : r.width - marginX - it.w;
        const clampedX = THREE.MathUtils.clamp(x, marginX, Math.max(marginX, r.width - marginX - it.w));
        it.el.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(it.ly)}px, 0)`;
        it.el.style.maxWidth = `${isNarrow ? Math.floor(r.width * 0.43) : 210}px`;
        it.el.style.textAlign = left ? 'left' : 'right';
        const ex = left ? clampedX + it.w + 4 : clampedX - 4;
        const ey = it.ly + it.h / 2;
        const bend = left ? Math.min(ex + 12, it.sx) : Math.max(ex - 12, it.sx);
        it.line.setAttribute('d', `M${ex.toFixed(1)},${ey.toFixed(1)} L${bend.toFixed(1)},${ey.toFixed(1)} L${it.sx.toFixed(1)},${it.sy.toFixed(1)}`);
        it.dot.setAttribute('cx', it.sx.toFixed(1));
        it.dot.setAttribute('cy', it.sy.toFixed(1));
      }
    }
  }
}

export function buildCylinderBetween(a, b, radius, material, radialSegs = 14) {
  const va = a instanceof THREE.Vector3 ? a : new THREE.Vector3(a.x, a.y, a.z);
  const vb = b instanceof THREE.Vector3 ? b : new THREE.Vector3(b.x, b.y, b.z);
  const dir = new THREE.Vector3().subVectors(vb, va);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, radialSegs);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(va).add(vb).multiplyScalar(0.5);
  if (len > 1e-6) {
    mesh.quaternion.setFromUnitVectors(_up, dir.normalize());
  }
  return mesh;
}

export function buildDashedLine(a, b, color = 0x38bdf8, dashSize = 0.14, gapSize = 0.1, opacity = 0.85) {
  const va = a instanceof THREE.Vector3 ? a : new THREE.Vector3(a.x, a.y, a.z);
  const vb = b instanceof THREE.Vector3 ? b : new THREE.Vector3(b.x, b.y, b.z);
  const geo = new THREE.BufferGeometry().setFromPoints([va, vb]);
  const mat = new THREE.LineDashedMaterial({ color, dashSize, gapSize, transparent: true, opacity });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

export function buildDashedBox(w, h, d, color = 0x94a3b8, opacity = 0.45) {
  const boxGeo = new THREE.BoxGeometry(w, h, d);
  const edges = new THREE.EdgesGeometry(boxGeo);
  boxGeo.dispose();
  const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity });
  const lines = new THREE.LineSegments(edges, mat);
  lines.computeLineDistances();
  return lines;
}

export function makeSpriteLabel(text, { color = '#f8fafc', bg = 'rgba(15,23,42,0.78)', border = 'rgba(56,189,248,0.55)', scale = 0.55, maxWidth = 3.2 } = {}) {
  const canvas = document.createElement('canvas');
  const padX = 18;
  const ctx = canvas.getContext('2d');
  ctx.font = '700 32px Inter, "Noto Sans TC", system-ui, sans-serif';
  const w = Math.max(88, Math.ceil(ctx.measureText(text).width + padX * 2));
  const h = 52;
  canvas.width = w;
  canvas.height = h;
  ctx.font = '700 32px Inter, "Noto Sans TC", system-ui, sans-serif';
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const rawW = (w / h) * scale;
  const sx = Math.min(rawW, maxWidth);
  const sy = rawW > maxWidth ? scale * (maxWidth / rawW) : scale;
  sprite.scale.set(sx, sy, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export function createMicroRoughnessMap() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 205 + Math.floor(rnd() * 42);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeStudioDomeTexture(theme) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  if (theme === 'light') {
    g.addColorStop(0, '#c8d6e8');
    g.addColorStop(0.45, '#e8eff7');
    g.addColorStop(1, '#f8fafc');
  } else {
    g.addColorStop(0, '#050b16');
    g.addColorStop(0.42, '#0e1a32');
    g.addColorStop(0.75, '#162849');
    g.addColorStop(1, '#070e1c');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        for (const mapKey of ['map', 'roughnessMap', 'normalMap', 'bumpMap', 'metalnessMap']) {
          if (m[mapKey] && typeof m[mapKey].dispose === 'function') m[mapKey].dispose();
        }
        if (typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}

export function createStudioEngine({ canvas, stageEl, labelsEl, theme = 'light', captureMode = false, onPick = null }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: captureMode,
  });
  renderer.setPixelRatio(captureMode ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = THEMES[theme].exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(THEMES[theme].bg);
  scene.fog = new THREE.FogExp2(THEMES[theme].fog, 0.015);

  // Subtle vertical/radial studio gradient dome matching 3D-Motor showroom atmosphere
  const domeMat = new THREE.MeshBasicMaterial({
    map: makeStudioDomeTexture(theme),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const studioDome = new THREE.Mesh(new THREE.SphereGeometry(65, 32, 20), domeMat);
  studioDome.name = 'studio-backdrop-dome';
  scene.add(studioDome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 140);
  camera.position.set(0, 3.6, 10.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.4;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI * 0.88;
  controls.target.set(0, 0.1, 0);

  // 3-point PBR studio rig matching 3D-Motor warmth + cyan edge rim
  const hemi = new THREE.HemisphereLight(THEMES[theme].hemiSky, THEMES[theme].hemiGround, THEMES[theme].hemiInt);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff7ed, THEMES[theme].keyInt);
  keyLight.position.set(7.5, 11.5, 8.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 36;
  const sc = 9;
  keyLight.shadow.camera.left = -sc;
  keyLight.shadow.camera.right = sc;
  keyLight.shadow.camera.top = sc;
  keyLight.shadow.camera.bottom = -sc;
  keyLight.shadow.bias = -0.00045;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, THEMES[theme].rimInt);
  rimLight.position.set(-8, 6.2, -7.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x38bdf8, THEMES[theme].fillInt, 24);
  fillLight.position.set(-4.5, 2.2, 5.5);
  scene.add(fillLight);

  // Showroom pedestal disc receiving soft shadows (3D-Motor presentation touch)
  const pedestalGroup = new THREE.Group();
  pedestalGroup.name = 'studio-pedestal';
  pedestalGroup.position.set(0, -2.65, 0);

  const pedTex = makePedestalTexture(THEMES[theme].pedestalGrid, THEMES[theme].pedestalRing, THEMES[theme].pedestalTop);
  const pedRough = createMicroRoughnessMap();
  const pedTopMat = new THREE.MeshStandardMaterial({
    map: pedTex,
    roughnessMap: pedRough,
    roughness: 0.44,
    metalness: 0.28,
  });
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.95, 0.26, 72), pedTopMat);
  pedBase.receiveShadow = true;
  pedestalGroup.add(pedBase);

  const pedRimMat = new THREE.MeshStandardMaterial({
    color: THEMES[theme].pedestalRim,
    emissive: THEMES[theme].pedestalRim,
    emissiveIntensity: theme === 'dark' ? 0.55 : 0.14,
    roughness: 0.22,
    metalness: 0.88,
  });
  const pedRim = new THREE.Mesh(new THREE.TorusGeometry(5.62, 0.032, 16, 96), pedRimMat);
  pedRim.rotation.x = Math.PI / 2;
  pedRim.position.y = 0.12;
  pedestalGroup.add(pedRim);
  scene.add(pedestalGroup);

  const contentRoot = new THREE.Group();
  contentRoot.name = 'chemistry-content-root';
  scene.add(contentRoot);

  const labels = new ClampedLabels(labelsEl, camera, canvas);
  const xray = new XRayManager();

  // Picking (hover / click to inspect atoms, ions, or bonds)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!onPick) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 6) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(contentRoot.children, true);
    for (const h of hits) {
      let obj = h.object;
      while (obj && obj !== contentRoot) {
        if (obj.userData && obj.userData.pickInfo) {
          onPick(obj.userData.pickInfo, obj);
          return;
        }
        obj = obj.parent;
      }
    }
  });

  // WebGL context loss safety
  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
  });

  // Monotonic performance.now() camera flight & decoupled clocks
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let flight = null;
  let simTime = 0;
  let pulseTime = 0;
  let paused = false;
  let frozen = false;
  let lastNow = performance.now();
  let currentTheme = theme;
  let frameCallback = null;
  let rafId = 0;
  let disposed = false;

  const renderOnce = () => {
    controls.update();
    renderer.render(scene, camera);
    labels.update();
  };

  // Portrait-adaptive FOV prevents left/right hero cropping on 390x844 / 390x743!
  const baseHalfRad = THREE.MathUtils.degToRad(36 / 2);
  const resize = () => {
    const w = Math.max(100, Math.floor(stageEl.clientWidth || 640));
    const h = Math.max(100, Math.floor(stageEl.clientHeight || 400));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 1
      ? Math.min(68, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(baseHalfRad) / Math.max(0.45, aspect))))
      : 36;
    camera.updateProjectionMatrix();
    if (captureMode || frozen) renderOnce();
    else labels.update();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stageEl);
  resize();

  function flyTo(posArr, targetArr = [0, 0.1, 0], durationMs = 680) {
    const destPos = new THREE.Vector3(...posArr);
    const destTgt = new THREE.Vector3(...targetArr);
    const effDur = captureMode ? 0 : durationMs;
    if (reducedMotionMq.matches || effDur <= 0) {
      camera.position.copy(destPos);
      controls.target.copy(destTgt);
      controls.update();
      flight = null;
      return;
    }
    flight = {
      startPos: camera.position.clone(),
      startTgt: controls.target.clone(),
      destPos,
      destTgt,
      t0: performance.now(),
      dur: effDur,
    };
  }

  function setTheme(nextTheme) {
    currentTheme = nextTheme === 'light' ? 'light' : 'dark';
    const th = THEMES[currentTheme];
    scene.background.setHex(th.bg);
    scene.fog.color.setHex(th.fog);
    if (domeMat.map) domeMat.map.dispose();
    domeMat.map = makeStudioDomeTexture(currentTheme);
    domeMat.needsUpdate = true;
    renderer.toneMappingExposure = th.exposure;
    hemi.color.setHex(th.hemiSky);
    hemi.groundColor.setHex(th.hemiGround);
    hemi.intensity = th.hemiInt;
    keyLight.intensity = th.keyInt;
    rimLight.intensity = th.rimInt;
    fillLight.intensity = th.fillInt;
    if (pedTopMat.map) pedTopMat.map.dispose();
    pedTopMat.map = makePedestalTexture(th.pedestalGrid, th.pedestalRing, th.pedestalTop);
    pedTopMat.needsUpdate = true;
    pedRimMat.color.setHex(th.pedestalRim);
    pedRimMat.emissive.setHex(th.pedestalRim);
    pedRimMat.emissiveIntensity = currentTheme === 'dark' ? 0.55 : 0.14;
  }

  function setContent(group, { pedestalY = -2.65, showPedestal = true } = {}) {
    xray.restoreTree(contentRoot);
    labels.clear();
    while (contentRoot.children.length > 0) {
      const ch = contentRoot.children[0];
      contentRoot.remove(ch);
      disposeObject(ch);
    }
    if (group) contentRoot.add(group);
    pedestalGroup.visible = showPedestal;
    pedestalGroup.position.y = pedestalY;
  }

  function setPaused(p) {
    paused = !!p;
  }

  function setFrozen(f) {
    frozen = !!f;
  }

  function setOnFrame(cb) {
    frameCallback = cb;
  }

  const loop = (now) => {
    if (disposed) return;
    rafId = requestAnimationFrame(loop);
    if (contextLost || frozen) return;
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const rm = reducedMotionMq.matches;
    if (!paused) {
      simTime += rm ? rawDt * 0.12 : rawDt;
      // Independent flow accumulator decoupled from scene rotation clock (V4-P1-07)
      pulseTime += rm ? rawDt * 0.25 : rawDt * 1.15;
    }

    if (flight) {
      const u = Math.min(1, (now - flight.t0) / flight.dur);
      const ease = 1 - Math.pow(1 - u, 3);
      camera.position.lerpVectors(flight.startPos, flight.destPos, ease);
      controls.target.lerpVectors(flight.startTgt, flight.destTgt, ease);
      if (u >= 1) flight = null;
    }

    if (frameCallback) {
      frameCallback({ dt: rawDt, simTime, pulseTime, paused, reducedMotion: rm, theme: currentTheme });
    }

    controls.update();
    renderer.render(scene, camera);
    labels.update();
  };
  rafId = requestAnimationFrame(loop);

  return {
    THREE,
    scene,
    camera,
    renderer,
    controls,
    contentRoot,
    labels,
    xray,
    pedestalGroup,
    getTheme: () => currentTheme,
    getMetrics: () => ({
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      simTime,
      pulseTime,
    }),
    setTheme,
    setContent,
    setPaused,
    setFrozen,
    setOnFrame,
    flyTo,
    resize,
    renderOnce,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      setContent(null);
      disposeObject(pedestalGroup);
      disposeObject(studioDome);
      envTex.dispose();
      pmrem.dispose();
      controls.dispose();
      renderer.dispose();
    },
  };
}
