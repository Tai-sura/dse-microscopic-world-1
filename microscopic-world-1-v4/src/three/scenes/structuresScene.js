// Hero Showcase: Procedural 3D PBR Crystal Structures (Aristo HKDSE Ch. 9 Aligned)
//  - Diamond: textbook 14-atom adamantane cage + 3-phase BFS force-dispersal hammer test
//  - SiO2: textbook 8-Si closed Si-O-Si chair-ring network + 3-phase BFS force-dispersal hammer test
//  - NaCl & CsCl: ZERO solid sticks between ions + smooth 3-phase vertical V3/Fig 9.9 cleavage hammer test
//  - I2 & CO2: solid simple molecular + 3-phase weak vdW snap & intact molecule scatter hammer test
//  - Graphite / Cu: smooth sliding hammer test + live 3D glass conductivity bulb rig
import * as THREE from 'three';
import { STRUCTURES } from '../../chem/bondingData.js';
import { getStructureConductivity } from '../../chem/chemSolver.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  ELECTRODE_COLORS,
  buildCylinderBetween,
  buildDashedBox,
  buildDashedLine,
  createMicroRoughnessMap,
  makeSpriteLabel,
} from '../studioEngine.js';

const easeOutCubic = (x) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);
const easeInQuad = (x) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t;
};

// Horizontal-swing hammer rig used for metallic Cu slab
function createHammerRig(microRough) {
  const rig = new THREE.Group();
  rig.name = 'crystal-hammer';
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72, roughnessMap: microRough, metalness: 0.04 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.18, metalness: 0.94 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.2, 16), oakMat);
  handle.position.set(0, 1.1, 0);
  handle.castShadow = true;
  rig.add(handle);
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.52, 0.52, 3, 0.06), steelMat);
  head.position.set(0, 2.08, 0);
  head.castShadow = true;
  rig.add(head);
  return rig;
}

// Top-down vertical strike hammer rig matching V3 & Aristo Fig 9.9
function createVerticalHammerRig(microRough) {
  const rig = new THREE.Group();
  rig.name = 'vertical-hammer';
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72, roughnessMap: microRough, metalness: 0.04 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.24, metalness: 0.92 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.96 });
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.54, 0.68, 3, 0.07), steelMat);
  head.castShadow = true;
  rig.add(head);
  const face = new THREE.Mesh(new RoundedBoxGeometry(1.10, 0.10, 0.72, 2, 0.02), faceMat);
  face.position.y = -0.25;
  face.castShadow = true;
  rig.add(face);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.0, 16), oakMat);
  handle.rotation.z = -Math.PI * 0.42;
  handle.position.set(1.22, 0.28, 0);
  handle.castShadow = true;
  rig.add(handle);
  return rig;
}

function createForceArrowRig(color = 0xf59e0b, length = 0.95) {
  const rig = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.25 });
  const shaftLen = Math.max(0.25, length - 0.30);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, shaftLen, 14), mat);
  shaft.position.y = 0.30 + shaftLen / 2;
  rig.add(shaft);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 16), mat);
  cone.rotation.z = Math.PI; // points -Y
  cone.position.y = 0.16;
  rig.add(cone);
  return rig;
}

function createRepulsionArrowRig(width = 0.88) {
  const rig = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.75, transparent: true, opacity: 0.0, roughness: 0.2,
  });
  const half = width * 0.5;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, Math.max(0.2, width - 0.32), 10), mat);
  shaft.rotation.z = Math.PI / 2;
  rig.add(shaft);
  const leftCone = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.20, 12), mat);
  leftCone.rotation.z = Math.PI / 2;
  leftCone.position.x = -half + 0.08;
  rig.add(leftCone);
  const rightCone = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.20, 12), mat);
  rightCone.rotation.z = -Math.PI / 2;
  rightCone.position.x = half - 0.08;
  rig.add(rightCone);
  rig.userData.mat = mat;
  return rig;
}

function createImpactHalo(radius = 0.85, color = 0xf59e0b) {
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.42, radius, 32), mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.visible = false;
  return mesh;
}

function createPhaseBannerGroup(texts, style, pos) {
  const holder = new THREE.Group();
  holder.position.set(pos[0], pos[1], pos[2]);
  const sprites = texts.map((txt, idx) => {
    const sp = makeSpriteLabel(txt, style);
    sp.visible = idx === 0;
    holder.add(sp);
    return sp;
  });
  return {
    holder,
    setPhase: (phaseIdx) => {
      sprites.forEach((sp, i) => { sp.visible = i === phaseIdx; });
    },
  };
}

// Compute exact BFS hop distances from startNode over undirected bond edges
function computeBfsBondHops(numNodes, bondDefs, startNode) {
  const adj = Array.from({ length: numNodes }, () => []);
  for (const [a, b] of bondDefs) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const dist = new Array(numNodes).fill(99);
  dist[startNode] = 0;
  const q = [startNode];
  while (q.length) {
    const cur = q.shift();
    for (const nxt of adj[cur]) {
      if (dist[nxt] > dist[cur] + 1) {
        dist[nxt] = dist[cur] + 1;
        q.push(nxt);
      }
    }
  }
  return bondDefs.map(([a, b]) => {
    const da = dist[a];
    const db = dist[b];
    const from = da <= db ? a : b;
    const to = da <= db ? b : a;
    return { from, to, hop: Math.min(da, db) };
  });
}

// Shared exact [111]-vertical tetrahedral unit vectors (+Y up — Aristo Fig 9.17 & 9.22)
function getTetraBasis() {
  const rH = Math.sqrt(8 / 9);
  const phis = [0.32, 0.32 + (2 * Math.PI) / 3, 0.32 + (4 * Math.PI) / 3];
  return [
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(rH * Math.cos(phis[0]), -1 / 3, rH * Math.sin(phis[0])),
    new THREE.Vector3(rH * Math.cos(phis[1]), -1 / 3, rH * Math.sin(phis[1])),
    new THREE.Vector3(rH * Math.cos(phis[2]), -1 / 3, rH * Math.sin(phis[2])),
  ];
}

// Built with local y=0 as exact bottom contact plane so it rests flush on the pedestal top!
function createConductivityBulbRig(conducts, theme, lang, microRough) {
  const rig = new THREE.Group();
  rig.name = 'conductivity-bulb-rig';
  rig.position.set(3.22, -2.32, 0.35);
  rig.scale.setScalar(0.84);

  const isLight = theme === 'light';
  const bezelMat = new THREE.MeshStandardMaterial({ color: isLight ? 0x64748b : 0x475569, roughness: 0.32, metalness: 0.85 });
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.07, 1.12, 3, 0.02), bezelMat);
  bezel.position.y = 0.035;
  bezel.castShadow = true;
  bezel.receiveShadow = true;
  rig.add(bezel);

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: isLight ? 0xe2e8f0 : 0x1e293b,
    roughness: 0.56,
    roughnessMap: microRough,
    metalness: 0.12,
  });
  const ceramic = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.32, 1.02, 4, 0.06), ceramicMat);
  ceramic.position.y = 0.22;
  ceramic.castShadow = true;
  ceramic.receiveShadow = true;
  ceramic.userData.pickInfo = {
    kind: 'instrument',
    title: lang === 'zh' ? '導電測試燈泡裝置' : 'Conductivity Tester Bulb',
    detail: conducts
      ? (lang === 'zh' ? '存在流動電荷載體（自由離子或離域電子）→ 迴路導通，燈泡發亮。' : 'Mobile charge carriers present → circuit closed, bulb glows.')
      : (lang === 'zh' ? '無流動電荷載體 → 迴路斷開，燈泡熄滅。' : 'No mobile charge carriers → open circuit, bulb OFF.'),
  };
  rig.add(ceramic);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.24, metalness: 0.92 });
  const postConfigs = [
    { x: -0.46, col: ELECTRODE_COLORS.anode, tipX: -1.18, tipZ: 0.42 },
    { x: 0.46, col: ELECTRODE_COLORS.cathode, tipX: -0.92, tipZ: 0.72 },
  ];
  for (const cfg of postConfigs) {
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 6), brassMat);
    nut.position.set(cfg.x, 0.42, 0.30);
    rig.add(nut);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: cfg.col, roughness: 0.35, metalness: 0.18 }),
    );
    cap.position.set(cfg.x, 0.51, 0.30);
    cap.castShadow = true;
    rig.add(cap);

    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cfg.x, 0.49, 0.30),
      new THREE.Vector3(cfg.x - 0.18, 0.34, 0.62),
      new THREE.Vector3(cfg.tipX + 0.18, 0.10, cfg.tipZ + 0.12),
      new THREE.Vector3(cfg.tipX, 0.07, cfg.tipZ),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(wireCurve, 24, 0.032, 10, false),
      new THREE.MeshStandardMaterial({ color: cfg.col, roughness: 0.48, metalness: 0.08 }),
    );
    wire.castShadow = true;
    rig.add(wire);

    const probeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.24, 12), brassMat);
    probeTip.rotation.z = Math.PI * 0.46;
    probeTip.position.set(cfg.tipX - 0.10, 0.07, cfg.tipZ);
    rig.add(probeTip);
  }

  const socketCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.37, 0.42, 0.18, 28),
    new THREE.MeshStandardMaterial({ color: isLight ? 0xcbd5e1 : 0x334155, roughness: 0.45, roughnessMap: microRough, metalness: 0.16 }),
  );
  socketCollar.position.set(0, 0.47, -0.06);
  socketCollar.castShadow = true;
  rig.add(socketCollar);

  const screwCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 24), brassMat);
  screwCore.position.set(0, 0.72, -0.06);
  rig.add(screwCore);
  for (let i = 0; i < 4; i++) {
    const thread = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.026, 8, 24), brassMat);
    thread.rotation.x = Math.PI / 2;
    thread.position.set(0, 0.61 + i * 0.075, -0.06);
    rig.add(thread);
  }

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, 0.36, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.52, roughness: 0.1, clearcoat: 1.0, depthWrite: false }),
  );
  stem.position.set(0, 1.02, -0.06);
  rig.add(stem);

  const leadMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 });
  rig.add(buildCylinderBetween(new THREE.Vector3(-0.07, 0.88, -0.06), new THREE.Vector3(-0.14, 1.38, -0.06), 0.015, leadMat, 8));
  rig.add(buildCylinderBetween(new THREE.Vector3(0.07, 0.88, -0.06), new THREE.Vector3(0.14, 1.38, -0.06), 0.015, leadMat, 8));

  const coilPts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = THREE.MathUtils.lerp(-0.14, 0.14, u);
    const y = 1.38 + Math.sin(u * Math.PI) * 0.12 + Math.sin(u * Math.PI * 8) * 0.025;
    const z = -0.06 + Math.cos(u * Math.PI * 8) * 0.025;
    coilPts.push(new THREE.Vector3(x, y, z));
  }
  const filament = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 36, 0.022, 8, false),
    new THREE.MeshStandardMaterial({
      color: conducts ? 0xfef08a : 0x64748b,
      emissive: conducts ? 0xfbbf24 : 0x000000,
      emissiveIntensity: conducts ? 2.6 : 0,
      roughness: 0.22,
    }),
  );
  rig.add(filament);

  const profile = [
    new THREE.Vector2(0.27, 0.86),
    new THREE.Vector2(0.29, 0.98),
    new THREE.Vector2(0.41, 1.18),
    new THREE.Vector2(0.50, 1.38),
    new THREE.Vector2(0.49, 1.56),
    new THREE.Vector2(0.39, 1.72),
    new THREE.Vector2(0.22, 1.84),
    new THREE.Vector2(0.01, 1.88),
  ];
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 32),
    new THREE.MeshPhysicalMaterial({
      color: conducts ? 0xfef08a : (isLight ? 0xcbd5e1 : 0xe2e8f0),
      transparent: true,
      opacity: conducts ? 0.44 : 0.26,
      roughness: 0.05,
      metalness: 0.04,
      clearcoat: 1.0,
      reflectivity: 1.0,
      depthWrite: false,
    }),
  );
  glass.position.z = -0.06;
  rig.add(glass);

  let bulbLight = null;
  if (conducts) {
    const coreGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.34, depthWrite: false }),
    );
    coreGlow.position.set(0, 1.42, -0.06);
    rig.add(coreGlow);

    bulbLight = new THREE.PointLight(0xfde047, 2.35, 7.0);
    bulbLight.position.set(0, 1.45, 0.25);
    rig.add(bulbLight);
  }

  const statusTag = makeSpriteLabel(
    conducts ? (lang === 'zh' ? '導電 ON' : 'Conducts ON') : (lang === 'zh' ? '絕緣 OFF' : 'Non-conductor OFF'),
    {
      color: isLight ? '#0f172a' : (conducts ? '#fef08a' : '#e2e8f0'),
      bg: isLight ? 'rgba(255,255,255,0.94)' : (conducts ? 'rgba(133,77,14,0.92)' : 'rgba(15,23,42,0.90)'),
      border: conducts ? (isLight ? '#ca8a04' : '#facc15') : (isLight ? '#475569' : '#64748b'),
      scale: 0.30,
      maxWidth: 2.0,
    },
  );
  statusTag.position.set(0, 2.28, -0.06);
  rig.add(statusTag);

  return { rig, filament, bulbLight };
}

export function buildStructureScene(engine, opts = {}) {
  const {
    structKey = 'NaCl',
    tempC = 25,
    forceMolten = false,
    explode = 0,
    slice = 0,
    shear = false,
    highlightUnit = false,
    deduceOverride = null, // 'hBN' | 'Hg' | 'glucose' | 'HCl'
    lang = 'zh',
    theme = 'dark',
  } = opts;

  const microRough = createMicroRoughnessMap();
  const s = STRUCTURES[structKey] || STRUCTURES.NaCl;
  const baseCond = getStructureConductivity(s.key, tempC, forceMolten);
  const cond = deduceOverride === 'hBN'
    ? { conducts: false, carrierZh: '無（h-BN 絕緣體，無離域電子）', carrierEn: 'none (h-BN is an insulator)', state: 'solid' }
    : deduceOverride === 'Hg'
      ? { conducts: true, carrierZh: '離域電子 (delocalised e⁻)', carrierEn: 'delocalised electrons', state: 'liquid' }
      : baseCond;
  const melted = cond.state === 'molten' || cond.state === 'liquid';
  const isGas = cond.state.startsWith('gas');
  const group = new THREE.Group();
  group.name = `structure-${deduceOverride || s.key}`;

  const clipPlane = slice > 0.02 ? new THREE.Plane(new THREE.Vector3(0, 0, -1), THREE.MathUtils.lerp(3.2, -0.2, slice)) : null;
  const applyClip = (mat) => {
    if (clipPlane) {
      mat.clippingPlanes = [clipPlane];
      mat.clipShadows = true;
    }
    return mat;
  };

  const latticeGroup = new THREE.Group();
  latticeGroup.name = 'crystal-lattice';
  group.add(latticeGroup);

  const driftNodes = [];
  const pendingLabels = [];
  let legend = [];
  let topHalf = null;
  let hammerRig = null;
  let shearTarget = 0;
  let piElectrons = null;
  let vapourGroup = null;
  let vapourSeeds = [];
  let hammerController = null; // dedicated 3-phase hammer animator

  const isLight = theme === 'light';
  const bannerStyleRed = {
    color: isLight ? '#991b1b' : '#fecaca',
    bg: isLight ? 'rgba(254,242,242,0.95)' : 'rgba(127,29,29,0.92)',
    border: '#ef4444',
    scale: 0.30,
    maxWidth: 4.9,
  };
  const bannerStyleAmber = {
    color: isLight ? '#92400e' : '#fef08a',
    bg: isLight ? 'rgba(255,251,235,0.96)' : 'rgba(120,53,15,0.92)',
    border: '#f59e0b',
    scale: 0.30,
    maxWidth: 5.0,
  };
  const bannerStyleCyan = {
    color: isLight ? '#0c4a6e' : '#e0f2fe',
    bg: isLight ? 'rgba(240,249,255,0.96)' : 'rgba(12,74,110,0.92)',
    border: '#0284c7',
    scale: 0.30,
    maxWidth: 5.2,
  };

  // Helper to attach 3-phase BFS network force-dispersal hammer test for Diamond & SiO₂
  const attachNetworkHammer = (targetApexPos, bondRecords, maxHop, structureZh, structureEn) => {
    const vHammer = createVerticalHammerRig(microRough);
    const baseY = targetApexPos.y + 1.48;
    const hitY = targetApexPos.y + 0.56;
    vHammer.position.set(targetApexPos.x, baseY, targetApexPos.z);
    group.add(vHammer);

    const forceArrow = createForceArrowRig(0xf59e0b, 0.90);
    forceArrow.position.set(targetApexPos.x, baseY + 0.42, targetApexPos.z);
    group.add(forceArrow);

    const halo = createImpactHalo(0.75, 0xf59e0b);
    halo.position.set(targetApexPos.x, targetApexPos.y + 0.14, targetApexPos.z);
    group.add(halo);

    const pulseGeo = new THREE.SphereGeometry(0.11, 14, 10);
    const pulses = bondRecords.map((rec) => {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.95 });
      const bead = new THREE.Mesh(pulseGeo, mat);
      bead.visible = false;
      latticeGroup.add(bead);
      return { ...rec, bead, pMat: mat };
    });

    const banner = createPhaseBannerGroup(
      lang === 'zh'
        ? [
          `① 鐵鎚敲擊${structureZh}頂端原子`,
          `② 外力經 3D 強共價鍵網絡向四面八方分散`,
          `③ 所有共價鍵完好無損 → 極高硬度！`,
        ]
        : [
          `① Hammer strikes top ${structureEn} atom`,
          `② Force disperses across 3D covalent network`,
          `③ All covalent bonds intact → extremely hard!`,
        ],
      bannerStyleAmber,
      [0.2, targetApexPos.y + 2.50, 0.3],
    );
    group.add(banner.holder);

    const cycleSec = 5.2;
    const tmpColor = new THREE.Color();
    const cAmber = new THREE.Color(0xf59e0b);
    const cCyan = new THREE.Color(0x38bdf8);

    hammerController = (u) => {
      let phase = 0;
      if (u < 0.22) {
        phase = 0;
        const k = easeInQuad(u / 0.22);
        vHammer.position.y = THREE.MathUtils.lerp(baseY, hitY, k);
        forceArrow.position.y = vHammer.position.y + 0.42;
        forceArrow.visible = true;
        latticeGroup.position.y = u > 0.17 ? -0.055 * Math.sin(((u - 0.17) / 0.05) * Math.PI) : 0;
        halo.visible = u > 0.17;
        halo.material.opacity = u > 0.17 ? 0.85 * Math.sin(((u - 0.17) / 0.05) * Math.PI * 0.5) : 0;
        halo.scale.setScalar(1 + Math.max(0, u - 0.17) * 5.0);
        for (const p of pulses) {
          p.bead.visible = false;
          p.mesh.material.emissive.setHex(0x000000);
          p.mesh.material.emissiveIntensity = 0;
        }
      } else if (u < 0.72) {
        phase = 1;
        const k = (u - 0.22) / 0.50;
        const rebound = easeOutCubic(Math.min(1, k * 2.2));
        vHammer.position.y = THREE.MathUtils.lerp(hitY, baseY + 0.15, rebound);
        forceArrow.visible = k < 0.24;
        forceArrow.position.y = vHammer.position.y + 0.42;
        latticeGroup.position.y = k < 0.18 ? -0.055 * (1 - k / 0.18) : 0;
        halo.visible = k < 0.28;
        halo.material.opacity = k < 0.28 ? 0.72 * (1 - k / 0.28) : 0;
        halo.scale.setScalar(1.25 + k * 2.8);

        const wave = k * (maxHop + 1.35);
        for (const p of pulses) {
          const local = wave - p.hop;
          if (local >= 0 && local <= 1.15) {
            const frac = THREE.MathUtils.clamp(local, 0, 1);
            p.bead.visible = true;
            p.bead.position.lerpVectors(p.va, p.vb, frac);
            const fade = local <= 1 ? 1 : Math.max(0, 1 - (local - 1) / 0.15);
            tmpColor.copy(cAmber).lerp(cCyan, frac);
            p.pMat.color.copy(tmpColor);
            p.bead.scale.setScalar(0.85 + 0.45 * fade);
            p.mesh.material.emissive.copy(tmpColor);
            p.mesh.material.emissiveIntensity = 1.25 * fade;
          } else {
            p.bead.visible = false;
            const trailFade = local > 1.15 ? Math.max(0, 0.35 * (1 - (local - 1.15) / 1.4)) : 0;
            p.mesh.material.emissive.copy(cCyan);
            p.mesh.material.emissiveIntensity = trailFade;
          }
        }
      } else {
        phase = 2;
        const k = (u - 0.72) / 0.28;
        vHammer.position.y = THREE.MathUtils.lerp(baseY + 0.15, baseY, easeOutCubic(k));
        forceArrow.visible = false;
        latticeGroup.position.y = 0;
        halo.visible = false;
        for (const p of pulses) {
          p.bead.visible = false;
          p.mesh.material.emissive.copy(cCyan);
          p.mesh.material.emissiveIntensity = Math.max(0, 0.25 * (1 - k));
        }
      }
      banner.setPhase(phase);
    };

    return { cycleSec, showcaseU: 0.46 };
  };

  // Helper to attach V3 / Aristo Fig 9.9 smooth 3-phase vertical cleavage hammer test for NaCl & CsCl
  const attachIonicCleavageHammer = (leftGroup, rightGroup, planeX, shiftDist, hitTopX, hitTopY, repulsionCoords, labelName) => {
    const vHammer = createVerticalHammerRig(microRough);
    const baseY = hitTopY + 1.50;
    const strikeY = hitTopY + 0.34;
    vHammer.position.set(hitTopX, baseY, 0);
    group.add(vHammer);

    const forceArrow = createForceArrowRig(0xf59e0b, 0.92);
    forceArrow.position.set(hitTopX, baseY + 0.42, 0);
    group.add(forceArrow);

    const halo = createImpactHalo(0.95, 0xf59e0b);
    halo.position.set(hitTopX, hitTopY, 0);
    group.add(halo);

    const cleavagePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.6),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    cleavagePlane.rotation.y = Math.PI / 2;
    cleavagePlane.position.set(planeX, -shiftDist * 0.25, 0);
    group.add(cleavagePlane);

    const repArrows = repulsionCoords.map((pt) => {
      const rig = createRepulsionArrowRig(0.96);
      rig.position.set(planeX, pt.y, pt.z);
      rig.visible = false;
      group.add(rig);
      return rig;
    });

    const banner = createPhaseBannerGroup(
      lang === 'zh'
        ? [
          `① 鐵鎚垂直敲擊 ${labelName} 離子層`,
          `② 右柱下移 1 格 → 同性電荷正面對齊！`,
          `③ 同性相斥 → 沿切面脆裂斷開！`,
        ]
        : [
          `① Hammer strikes ${labelName} ion column`,
          `② Column shifts 1 step → like charges align!`,
          `③ Like charges repel → brittle cleavage!`,
        ],
      bannerStyleRed,
      [0.35, baseY + 1.08, 0.3],
    );
    group.add(banner.holder);

    const cycleSec = 6.5;
    hammerController = (u, pulseTime) => {
      let phase = 0;
      let effShift = 0;
      let effCleave = 0;
      if (u < 0.20) {
        phase = 0;
        const k = easeInQuad(u / 0.20);
        vHammer.position.y = THREE.MathUtils.lerp(baseY, strikeY, k);
        forceArrow.visible = true;
        forceArrow.position.y = vHammer.position.y + 0.42;
        halo.visible = u > 0.16;
        halo.material.opacity = u > 0.16 ? 0.78 * ((u - 0.16) / 0.04) : 0;
        halo.scale.setScalar(1 + Math.max(0, u - 0.16) * 4.5);
      } else if (u < 0.48) {
        phase = 1;
        effShift = easeOutCubic((u - 0.20) / 0.28);
        const follow = u < 0.29 ? (u - 0.20) / 0.09 : 1;
        const retract = u > 0.29 ? easeOutCubic((u - 0.29) / 0.19) : 0;
        vHammer.position.y = THREE.MathUtils.lerp(strikeY, strikeY - shiftDist * 0.42, follow) + retract * 1.42;
        forceArrow.visible = u < 0.33;
        forceArrow.position.y = vHammer.position.y + 0.42;
        halo.visible = u < 0.30;
        halo.material.opacity = u < 0.30 ? 0.72 * (1 - (u - 0.20) / 0.10) : 0;
      } else if (u < 0.88) {
        phase = 2;
        effShift = 1;
        effCleave = easeOutCubic((u - 0.48) / 0.26);
        vHammer.position.y = baseY + 0.12;
        forceArrow.visible = false;
        halo.visible = false;
      } else {
        phase = 2;
        const fade = Math.max(0, 1 - (u - 0.88) / 0.12);
        effShift = fade;
        effCleave = fade;
        vHammer.position.y = THREE.MathUtils.lerp(baseY, baseY + 0.12, fade);
        forceArrow.visible = false;
        halo.visible = false;
      }

      rightGroup.position.set(1.38 * effCleave, -shiftDist * effShift, 0);
      rightGroup.rotation.z = -0.075 * effCleave;
      const showRep = effShift > 0.50;
      const repAlpha = showRep ? Math.min(1, (effShift - 0.50) / 0.35) : 0;
      const pulse = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(pulseTime * 5.0));
      cleavagePlane.material.opacity = repAlpha * 0.28 * pulse;
      for (const r of repArrows) {
        r.visible = showRep;
        r.userData.mat.opacity = repAlpha * pulse;
        r.scale.setScalar(0.92 + 0.22 * effCleave + 0.08 * Math.sin(pulseTime * 6.0));
      }
      banner.setPhase(phase);
    };

    return { cycleSec, showcaseU: 0.62 };
  };

  // Helper to attach 3-phase simple molecular hammer test for solid I₂ & CO₂
  const attachSimpleMolecularHammer = (molRecords, vdwLines, topY, formulaLabel, bondLabel, vdwHex) => {
    const vHammer = createVerticalHammerRig(microRough);
    const baseY = topY + 1.55;
    const hitY = topY + 0.52;
    vHammer.position.set(0, baseY, 0);
    group.add(vHammer);

    const forceArrow = createForceArrowRig(0xf59e0b, 0.88);
    forceArrow.position.set(0, baseY + 0.42, 0);
    group.add(forceArrow);

    const halo = createImpactHalo(1.15, vdwHex);
    halo.position.set(0, topY + 0.05, 0);
    group.add(halo);

    const banner = createPhaseBannerGroup(
      lang === 'zh'
        ? [
          `① 鐵鎚輕敲固態 ${formulaLabel}（虛線＝弱范德華力）`,
          `② 撞擊瞬間：分子間弱范德華力斷開！`,
          `③ 獨立 ${formulaLabel} 完整散開（${bondLabel} 完好不斷！）`,
        ]
        : [
          `① Hammer taps solid ${formulaLabel} (dashes = weak vdW)`,
          `② Weak intermolecular van der Waals' forces snap!`,
          `③ Intact ${formulaLabel} molecules scatter (${bondLabel} unbroken!)`,
        ],
      bannerStyleCyan,
      [0.2, baseY + 1.08, 0.3],
    );
    group.add(banner.holder);

    const cVdwOrig = new THREE.Color(vdwHex);
    const cSnapRed = new THREE.Color(0xef4444);
    const cBondGlow = new THREE.Color(0x10b981);
    const cycleSec = 5.5;

    hammerController = (u) => {
      let phase = 0;
      let scatter = 0;
      let vdwVisible = true;
      let vdwOpacity = 0.72;
      let vdwColor = cVdwOrig;
      let bondEmissive = 0;

      if (u < 0.22) {
        phase = 0;
        const k = easeInQuad(u / 0.22);
        vHammer.position.y = THREE.MathUtils.lerp(baseY, hitY, k);
        forceArrow.visible = true;
        forceArrow.position.y = vHammer.position.y + 0.42;
        halo.visible = u > 0.17;
        halo.material.opacity = u > 0.17 ? 0.65 * ((u - 0.17) / 0.05) : 0;
      } else if (u < 0.45) {
        phase = 1;
        const k = (u - 0.22) / 0.23;
        vHammer.position.y = THREE.MathUtils.lerp(hitY, baseY + 0.15, easeOutCubic(k));
        forceArrow.visible = k < 0.30;
        forceArrow.position.y = vHammer.position.y + 0.42;
        halo.visible = k < 0.65;
        halo.material.opacity = k < 0.65 ? 0.65 * (1 - k / 0.65) : 0;
        halo.scale.setScalar(1 + k * 2.2);
        vdwColor = cSnapRed;
        vdwOpacity = Math.max(0, 0.85 * (1 - k * 1.9));
        vdwVisible = k < 0.55;
        bondEmissive = Math.sin(k * Math.PI) * 1.15;
        scatter = easeOutCubic(Math.max(0, (k - 0.35) / 0.65)) * 0.35;
      } else if (u < 0.88) {
        phase = 2;
        const k = (u - 0.45) / 0.43;
        vHammer.position.y = baseY + 0.15;
        forceArrow.visible = false;
        halo.visible = false;
        vdwVisible = false;
        scatter = 0.35 + 1.30 * easeOutCubic(Math.min(1, k * 1.4));
        bondEmissive = 0.65 * (1 - k * 0.45);
      } else {
        phase = 2;
        const fade = Math.max(0, 1 - (u - 0.88) / 0.12);
        vHammer.position.y = THREE.MathUtils.lerp(baseY, baseY + 0.15, fade);
        forceArrow.visible = false;
        halo.visible = false;
        vdwVisible = fade < 0.35;
        vdwOpacity = 0.72 * Math.max(0, 1 - fade / 0.35);
        scatter = 1.65 * fade;
        bondEmissive = 0.2 * fade;
      }

      for (const ln of vdwLines) {
        ln.visible = vdwVisible;
        ln.material.opacity = vdwOpacity;
        ln.material.color.copy(vdwColor);
      }
      for (const rec of molRecords) {
        rec.mol.position.copy(rec.base).addScaledVector(rec.dir, scatter);
        rec.mol.rotation.set(
          rec.baseRot.x + rec.tumble.x * scatter,
          rec.baseRot.y + rec.tumble.y * scatter,
          rec.baseRot.z + rec.tumble.z * scatter,
        );
        for (const bm of rec.bondMats) {
          bm.emissive.copy(cBondGlow);
          bm.emissiveIntensity = bondEmissive;
        }
      }
      banner.setPhase(phase);
    };

    return { cycleSec, showcaseU: 0.62 };
  };

  let hammerMeta = null;

  // ───────── NaCl (6:6 Cubic Ionic Lattice — ZERO solid sticks between ions!) ─────────
  if (s.key === 'NaCl') {
    const gap = 1.18;
    const naColor = theme === 'light' ? 0x7c3aed : 0xa78bfa;
    const clColor = theme === 'light' ? 0x059669 : 0x10b981;
    const naMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: naColor, roughness: 0.22, roughnessMap: microRough, metalness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    const clMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: clColor, roughness: 0.22, roughnessMap: microRough, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    const naGeo = new THREE.SphereGeometry(0.27, 28, 22);
    const clGeo = new THREE.SphereGeometry(0.46, 28, 22);

    const leftStable = new THREE.Group();
    leftStable.name = 'nacl-left-stable';
    const rightMobile = new THREE.Group();
    rightMobile.name = 'nacl-right-mobile';
    topHalf = rightMobile;
    latticeGroup.add(leftStable, rightMobile);

    const raysGroup = new THREE.Group();
    const coordMeshes = [];
    const ex = explode * 0.55;
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const isNa = (Math.abs(ix + iy + iz) % 2) === 0;
          const m = new THREE.Mesh(isNa ? naGeo : clGeo, isNa ? naMat.clone() : clMat.clone());
          const bx = ix * gap;
          const by = iy * gap;
          const bz = iz * gap;
          m.position.set(bx * (1 + ex), by * (1 + ex), bz * (1 + ex));
          m.castShadow = true;
          m.receiveShadow = true;
          m.userData.pickInfo = {
            kind: 'ion',
            title: isNa ? 'Na⁺ (6:6)' : 'Cl⁻ (6:6)',
            detail: lang === 'zh' ? '氯化鈉 6:6 立方離子晶格；離子間為無方向性靜電引力，絕無實線共價棒！' : 'NaCl 6:6 cubic ionic lattice; non-directional electrostatic attraction — NO covalent sticks!',
          };
          const isCenter = ix === 0 && iy === 0 && iz === 0;
          const isNeighbour = (Math.abs(ix) + Math.abs(iy) + Math.abs(iz)) === 1;
          if (isCenter || isNeighbour) coordMeshes.push(m);
          if (isNeighbour) {
            raysGroup.add(buildDashedLine(new THREE.Vector3(0, 0, 0), m.position, 0xfacc15, 0.12, 0.08, 0.95));
          }
          if (ix === 1) rightMobile.add(m);
          else leftStable.add(m);
          driftNodes.push({ m, base: m.position.clone(), seed: ix * 11 + iy * 7 + iz * 13 });
        }
      }
    }
    if (!shear) {
      latticeGroup.add(buildDashedBox(gap * 2.15 * (1 + ex), gap * 2.15 * (1 + ex), gap * 2.15 * (1 + ex), theme === 'dark' ? 0x94a3b8 : 0x334155, 0.78));
    }
    if (highlightUnit && !shear) {
      latticeGroup.add(raysGroup);
      latticeGroup.traverse((o) => {
        if (o.isMesh && !coordMeshes.includes(o)) {
          engine.xray.apply(o, { transparent: true, opacity: 0.2, depthWrite: false });
        }
      });
    }
    if (shear && !melted) {
      const repCoords = [];
      for (const iy of [0, -1]) {
        for (const iz of [-1, 0, 1]) repCoords.push({ y: iy * gap, z: iz * gap });
      }
      hammerMeta = attachIonicCleavageHammer(leftStable, rightMobile, gap * 0.5, gap, gap, gap + 0.46, repCoords, 'NaCl');
    }
    legend = [
      { color: theme === 'light' ? '#7c3aed' : '#a78bfa', label: 'Na⁺' },
      { color: theme === 'light' ? '#059669' : '#10b981', label: 'Cl⁻' },
    ];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? 'NaCl (6:6 立方晶格)' : 'NaCl (6:6 cubic lattice)',
      { anchor: [1.3, 1.35, 0], note: lang === 'zh' ? '離子間無共價實棒！' : 'NO covalent sticks!', accent: theme === 'light' ? '#059669' : '#10b981' },
    ]);
  }

  // ───────── CsCl (8:8 Cubic Ionic Lattice — 1:1 ratio, ZERO solid sticks!) ─────────
  else if (s.key === 'CsCl') {
    const gap = 1.95;
    const csMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b, roughness: 0.22, roughnessMap: microRough, metalness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    const clMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? 0x059669 : 0x10b981, roughness: 0.22, roughnessMap: microRough, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    const csGeo = new THREE.SphereGeometry(0.42, 30, 22);
    const clGeo = new THREE.SphereGeometry(0.46, 30, 22);

    const leftStable = new THREE.Group();
    const rightMobile = new THREE.Group();
    topHalf = rightMobile;
    latticeGroup.add(leftStable, rightMobile);
    const raysGroup = new THREE.Group();
    const ex = 1 + explode * 0.45;

    if (!shear || melted) {
      for (let cx = 0; cx < 2; cx++) {
        const offX = (cx - 0.5) * gap;
        const centerCs = new THREE.Mesh(csGeo, csMat.clone());
        centerCs.position.set(offX * ex, 0, 0);
        centerCs.castShadow = true;
        centerCs.userData.pickInfo = {
          kind: 'ion', title: 'Cs⁺ (8:8)',
          detail: lang === 'zh' ? 'CsCl 8:8 立方離子晶格：每個 Cs⁺ 被 8 個 Cl⁻ 包圍，比例 1:1（非 CsCl₈）。' : 'CsCl 8:8 cubic ionic lattice: each Cs⁺ surrounded by 8 Cl⁻ (1:1 ratio, NOT CsCl₈).',
        };
        leftStable.add(centerCs);
        driftNodes.push({ m: centerCs, base: centerCs.position.clone(), seed: cx * 7 + 1 });

        for (const ix of [-0.5, 0.5]) {
          for (const iy of [-0.5, 0.5]) {
            for (const iz of [-0.5, 0.5]) {
              if (cx === 1 && ix === -0.5) continue;
              const p = new THREE.Vector3((offX + ix * gap) * ex, iy * gap * ex, iz * gap * ex);
              const cornerCl = new THREE.Mesh(clGeo, clMat.clone());
              cornerCl.position.copy(p);
              cornerCl.castShadow = true;
              cornerCl.userData.pickInfo = {
                kind: 'ion', title: 'Cl⁻ (8:8)',
                detail: lang === 'zh' ? '頂角 Cl⁻ 離子（切勿畫實線共價棒連向 Cs⁺！）' : 'Corner Cl⁻ ion (ZERO solid sticks to Cs⁺!)',
              };
              leftStable.add(cornerCl);
              driftNodes.push({ m: cornerCl, base: cornerCl.position.clone(), seed: ix * 17 + iy * 19 + iz * 23 + cx });
            }
          }
        }
        if (cx === 0) {
          const box = buildDashedBox(gap * ex, gap * ex, gap * ex, theme === 'dark' ? 0xfbbf24 : 0xb45309, 0.78);
          box.position.set(offX * ex, 0, 0);
          latticeGroup.add(box);
          for (const ix of [-0.5, 0.5]) {
            for (const iy of [-0.5, 0.5]) {
              for (const iz of [-0.5, 0.5]) {
                raysGroup.add(buildDashedLine(
                  new THREE.Vector3(offX * ex, 0, 0),
                  new THREE.Vector3((offX + ix * gap) * ex, iy * gap * ex, iz * gap * ex),
                  0xfef08a, 0.14, 0.09, 0.9,
                ));
              }
            }
          }
        }
      }
      if (highlightUnit) latticeGroup.add(raysGroup);
    } else {
      const stepX = gap * 0.68;
      const stepY = gap * 0.60;
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (const iz of [-0.62, 0.62]) {
            const isCs = (Math.abs(ix + iy) % 2) === 0;
            const m = new THREE.Mesh(isCs ? csGeo : clGeo, isCs ? csMat.clone() : clMat.clone());
            m.position.set(ix * stepX, iy * stepY, iz);
            m.castShadow = true;
            m.userData.pickInfo = {
              kind: 'ion',
              title: isCs ? 'Cs⁺' : 'Cl⁻',
              detail: lang === 'zh' ? '滑移 1 格距後同號離子對齊相斥，令晶體沿切面脆裂！' : 'After a 1-step shift, like charges align and repel → brittle cleavage!',
            };
            if (ix === 1) rightMobile.add(m);
            else leftStable.add(m);
          }
        }
      }
      const repCoords = [];
      for (const iy of [0, -1]) {
        for (const iz of [-0.62, 0.62]) repCoords.push({ y: iy * stepY, z: iz });
      }
      hammerMeta = attachIonicCleavageHammer(leftStable, rightMobile, stepX * 0.5, stepY, stepX, stepY + 0.46, repCoords, 'CsCl');
    }

    legend = [
      { color: '#f59e0b', label: 'Cs⁺' },
      { color: theme === 'light' ? '#059669' : '#10b981', label: 'Cl⁻' },
    ];
    pendingLabels.push([
      latticeGroup,
      shear && !melted ? (lang === 'zh' ? 'CsCl 脆裂測試' : 'CsCl Brittle Test') : (lang === 'zh' ? 'CsCl (8:8 立方晶格)' : 'CsCl (8:8 lattice)'),
      {
        anchor: [0, 1.35, 0],
        note: shear && !melted ? (lang === 'zh' ? '同號離子對齊相斥！' : 'Like charges repel!') : (lang === 'zh' ? '1:1 比例 · 非 CsCl₈' : '1:1 ratio · NOT CsCl₈'),
        accent: '#f59e0b',
      },
    ]);
  }

  // ───────── Copper Metallic (Strictly Neutral 16 Cu²⁺ / 32 e⁻) OR Liquid Hg Specimen ─────────
  else if (s.key === 'Cu') {
    const isHg = deduceOverride === 'Hg';
    const mMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: isHg ? 0xe2e8f0 : 0xd97736,
      metalness: isHg ? 0.98 : 0.92,
      roughness: isHg ? 0.08 : 0.24,
      roughnessMap: isHg ? null : microRough,
      clearcoat: isHg ? 0.9 : 0.35,
    }));
    const cuGeo = new THREE.SphereGeometry(0.42, 26, 20);
    topHalf = new THREE.Group();
    const botHalf = new THREE.Group();
    latticeGroup.add(botHalf, topHalf);
    for (let row = 0; row < 2; row++) {
      for (let ix = 0; ix < 4; ix++) {
        for (let iz = 0; iz < 2; iz++) {
          const m = new THREE.Mesh(cuGeo, mMat);
          m.position.set((ix - 1.5) * 1.18 + (row === 1 ? 0.28 : 0), (row - 0.5) * 1.05 * (1 + explode * 0.5), (iz - 0.5) * 1.18);
          m.castShadow = true;
          if (row === 1) topHalf.add(m);
          else botHalf.add(m);
          driftNodes.push({ m, base: m.position.clone(), seed: ix * 5 + iz * 9 + row * 3 });
        }
      }
    }
    const eGeo = new THREE.SphereGeometry(0.085, 12, 10);
    const eMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.3 });
    piElectrons = new THREE.InstancedMesh(eGeo, eMat, 32);
    vapourSeeds = Array.from({ length: 32 }, (_, i) => ({
      x: -2.2 + (i / 32) * 4.4, y: -0.9 + ((i * 31) % 100) / 100 * 1.8, z: -0.9 + ((i * 47) % 100) / 100 * 1.8, ph: i * 0.63,
    }));
    latticeGroup.add(piElectrons);
    shearTarget = shear ? 0.68 : 0;
    hammerRig = createHammerRig(microRough);
    hammerRig.position.set(-3.1, 0.55, 0);
    hammerRig.rotation.z = Math.PI * 0.32;
    hammerRig.visible = shear;
    latticeGroup.add(hammerRig);
    legend = isHg
      ? [{ color: '#e2e8f0', label: 'Hg (metal)' }, { color: '#38bdf8', label: lang === 'zh' ? '離域 e⁻' : 'deloc. e⁻' }]
      : [{ color: '#d97736', label: 'Cu²⁺' }, { color: '#38bdf8', label: lang === 'zh' ? '離域 e⁻' : 'deloc. e⁻' }];
    pendingLabels.push([
      latticeGroup,
      isHg ? (lang === 'zh' ? 'Hg(l) 液態金屬' : 'Hg(l) Liquid Metal') : (lang === 'zh' ? 'Cu (16 Cu²⁺ + 32 e⁻ 切片)' : 'Cu (16 Cu²⁺ + 32 e⁻ slab)'),
      {
        anchor: [0, 1.3, 0],
        note: isHg ? (lang === 'zh' ? '熔點 −39°C · 可導電！' : 'm.p. −39°C · conducts!') : (lang === 'zh' ? '示意圖 · 淨電荷 = 0' : 'Schematic · Net charge = 0'),
        accent: isHg ? '#cbd5e1' : '#f59e0b',
      },
    ]);
  }

  // ───────── Diamond (Textbook 14-Atom Adamantane Cage + Force-Dispersal Hammer Test!) ─────────
  else if (s.key === 'diamond') {
    const [u0, u1, u2, u3] = getTetraBasis();
    const d = 1.18 * (1 + explode * 0.25);
    const addV = (a, dir, len) => a.clone().addScaledVector(dir, len);

    const p0 = new THREE.Vector3(0, 0, 0);
    const p1 = addV(p0, u0, d);
    const p2 = addV(p0, u1, d);
    const p3 = addV(p0, u2, d);
    const p4 = addV(p0, u3, d);
    const p5 = addV(p2, u0, -d);
    const p6 = addV(p3, u0, -d);
    const p7 = addV(p4, u0, -d);
    const p8 = addV(p5, u2, d);
    const p9 = addV(p6, u3, d);
    const p10 = addV(p7, u1, d);
    const p11 = addV(p5, u1, d);
    const p12 = addV(p6, u2, d);
    const p13 = addV(p7, u3, d);

    const raw = [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13];
    const center = raw.reduce((acc, p) => acc.add(p), new THREE.Vector3()).multiplyScalar(1 / raw.length);
    const pts = raw.map((p) => p.sub(center));

    const cMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: theme === 'dark' ? 0xdbeafe : 0x334155,
      transparent: theme === 'dark',
      opacity: theme === 'dark' ? 0.88 : 1.0,
      roughness: 0.08,
      metalness: 0.28,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.75,
    }));
    const cGeo = new THREE.SphereGeometry(0.25, 24, 18);
    pts.forEach((p, i) => {
      const m = new THREE.Mesh(cGeo, cMat.clone());
      m.position.copy(p);
      m.castShadow = true;
      m.userData.pickInfo = {
        kind: 'atom',
        title: lang === 'zh' ? 'C（4 條共價鍵）' : 'C (4 covalent bonds)',
        detail: lang === 'zh' ? '每個碳以 4 條強共價鍵連成四面體 3D 網狀結構；無離域電子 → 不導電。' : 'Each C forms 4 strong covalent bonds tetrahedrally in a 3D network; no delocalised e⁻.',
      };
      latticeGroup.add(m);
      if (highlightUnit && !shear && i > 4) {
        engine.xray.apply(m, { transparent: true, opacity: 0.18, depthWrite: false });
      }
      if (highlightUnit && !shear && i === 0) {
        engine.xray.apply(m, { emissiveHex: 0x38bdf8, emissiveIntensity: 0.75 });
      }
    });

    const dPairs = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [2, 5], [3, 6], [4, 7],
      [5, 8], [6, 8], [6, 9], [7, 9], [7, 10], [5, 10],
      [5, 11], [6, 12], [7, 13],
    ];
    const bfs = computeBfsBondHops(pts.length, dPairs, 1);
    const bondRecords = [];
    dPairs.forEach(([a, b], idx) => {
      const bMat = applyClip(new THREE.MeshStandardMaterial({
        color: theme === 'dark' ? 0x94a3b8 : 0x475569, metalness: 0.80, roughness: 0.22,
      }));
      const mesh = buildCylinderBetween(pts[a], pts[b], 0.068, bMat, 10);
      latticeGroup.add(mesh);
      if (highlightUnit && !shear && (a > 4 || b > 4)) {
        engine.xray.apply(mesh, { transparent: true, opacity: 0.14, depthWrite: false });
      }
      const info = bfs[idx];
      bondRecords.push({ va: pts[info.from], vb: pts[info.to], hop: info.hop, mesh });
    });

    if (shear && !melted) {
      const maxHop = Math.max(...bondRecords.map((r) => r.hop));
      hammerMeta = attachNetworkHammer(pts[1], bondRecords, maxHop, '金剛石', 'diamond');
    }

    legend = [{ color: theme === 'dark' ? '#dbeafe' : '#334155', label: lang === 'zh' ? 'C（4 條共價鍵）' : 'C (4 covalent bonds)' }];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? '金剛石 (14 原子金剛烷籠狀)' : 'Diamond (4 tetrahedral units)',
      { anchor: [0, pts[1].y - 0.1, 0], note: lang === 'zh' ? '每個 C 連 4 條強共價鍵' : '4 covalent bonds / C', accent: '#38bdf8' },
    ]);
  }

  // ───────── Graphite (Flat Hexagonal Layers + Delocalised e⁻) OR Insulating h-BN ─────────
  else if (s.key === 'graphite') {
    const isHBN = deduceOverride === 'hBN';
    const grSublimed = !isHBN && isGas;
    const aLen = 0.85;
    const layerGap = 1.65 + explode * 0.9 + (grSublimed ? 0.45 : 0);
    const cMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0x334155, roughness: 0.28, roughnessMap: microRough, metalness: 0.45, clearcoat: 0.7 }));
    const bMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.24, roughnessMap: microRough, metalness: 0.15, clearcoat: 0.8 }));
    const nMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, roughness: 0.24, roughnessMap: microRough, metalness: 0.15, clearcoat: 0.8 }));
    const bondMat = applyClip(new THREE.MeshStandardMaterial({ color: isHBN ? 0x94a3b8 : 0x64748b, metalness: 0.75, roughness: 0.25 }));
    const cGeo = new THREE.SphereGeometry(0.21, 20, 14);
    const layerGroups = [];

    const makeHexSheet = (layerIdx) => {
      const sheet = new THREE.Group();
      const y = (layerIdx - 1) * layerGap;
      const shiftX = (!isHBN && layerIdx % 2 === 1) ? aLen : 0;
      const pts = [];
      for (let q = -1; q <= 1; q++) {
        for (let r = -1; r <= 1; r++) {
          const cx = aLen * 1.5 * q + shiftX;
          const cz = aLen * Math.sqrt(3) * (r + q / 2);
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const px = +(cx + Math.cos(ang) * aLen).toFixed(2);
            const pz = +(cz + Math.sin(ang) * aLen).toFixed(2);
            if (!pts.some((p) => Math.hypot(p.x - px, p.z - pz) < 0.15)) {
              pts.push({ v: new THREE.Vector3(px, y, pz), alt: (k + layerIdx) % 2 });
            }
          }
        }
      }
      const trimmed = pts.filter((p) => Math.hypot(p.v.x - shiftX * 0.3, p.v.z) < 2.65);
      trimmed.forEach((p) => {
        const isBoron = isHBN && p.alt === 0;
        const m = new THREE.Mesh(cGeo, isHBN ? (isBoron ? bMat : nMat) : cMat);
        m.position.copy(p.v);
        m.castShadow = true;
        m.userData.pickInfo = isHBN
          ? {
            kind: 'atom',
            title: isBoron ? 'B (h-BN)' : 'N (h-BN)',
            detail: lang === 'zh'
              ? '六方氮化硼為層狀巨型共價結構，無離域電子 → 絕緣體！'
              : 'h-BN has a layered giant covalent structure with NO delocalised e⁻ → insulator!',
          }
          : {
            kind: 'atom',
            title: lang === 'zh' ? 'C（3 條共價鍵）' : 'C (3 covalent bonds)',
            detail: lang === 'zh'
              ? '層內每個 C 連 3 個鄰近 C；第 4 粒最外層電子為沿層自由移動的離域電子 (delocalised electrons) → 導電。'
              : 'Each C bonds to 3 neighbours in-plane; 4th outermost e⁻ is a delocalised electron moving along layers → conducts.',
          };
        sheet.add(m);
      });
      for (let i = 0; i < trimmed.length; i++) {
        for (let j = i + 1; j < trimmed.length; j++) {
          if (trimmed[i].v.distanceTo(trimmed[j].v) < aLen * 1.18) {
            sheet.add(buildCylinderBetween(trimmed[i].v, trimmed[j].v, 0.048, bondMat, 8));
          }
        }
      }
      return { sheet, pts: trimmed.map((p) => p.v), y };
    };

    if (grSublimed) {
      const gGeo = new THREE.SphereGeometry(0.22, 20, 14);
      const bondGeoMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.55 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.14, depthWrite: false });
      for (let i = 0; i < 18; i++) {
        const frag = new THREE.Group();
        const fx = -2.1 + ((i * 37) % 100) / 100 * 4.2;
        const fy = -1.15 + ((i * 53) % 100) / 100 * 2.55;
        const fz = -1.25 + ((i * 71) % 100) / 100 * 2.5;
        frag.position.set(fx, fy, fz);
        frag.rotation.set(i * 0.6, i * 0.9, i * 0.4);
        const atom0 = new THREE.Mesh(gGeo, cMat);
        atom0.castShadow = true;
        frag.add(atom0);
        if (i % 3 === 0) {
          const atom1 = new THREE.Mesh(gGeo, cMat);
          atom1.position.set(0.54, 0, 0);
          frag.add(atom1);
          frag.add(buildCylinderBetween(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.54, 0, 0), 0.05, bondGeoMat, 8));
        }
        frag.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), glowMat));
        latticeGroup.add(frag);
        driftNodes.push({ m: frag, base: frag.position.clone(), seed: i * 1.37 });
      }
      legend = [{ color: '#334155', label: 'C / C₂(g)' }];
      pendingLabels.push([
        latticeGroup,
        lang === 'zh' ? '石墨昇華氣體 (≥ 3652°C)' : 'Graphite vapour (≥ 3652°C)',
        {
          anchor: [0.9, 1.35, 0],
          note: lang === 'zh' ? 'C–C 鍵斷裂 · C / C₂(g) · 不導電' : 'C–C broken · C/C₂(g) · non-conductor',
          accent: '#94a3b8',
        },
      ]);
    } else {
      const sheets = [0, 1, 2].map(makeHexSheet);
      sheets.forEach((sh) => {
        latticeGroup.add(sh.sheet);
        layerGroups.push(sh.sheet);
      });
      topHalf = layerGroups[2];
      shearTarget = shear ? 1.05 : 0;

      for (let li = 0; li < 2; li++) {
        const sA = sheets[li];
        const sB = sheets[li + 1];
        for (let k = 0; k < sA.pts.length; k += 4) {
          const p = sA.pts[k];
          const near = sB.pts.reduce((best, q) => {
            const d = Math.hypot(q.x - p.x, q.z - p.z);
            return d < best.d ? { d, q } : best;
          }, { d: 99, q: null });
          if (near.q && near.d < 1.1) {
            latticeGroup.add(buildDashedLine(p, near.q, isHBN ? 0xf472b6 : 0x38bdf8, 0.14, 0.12, 0.55));
          }
        }
        if (!isHBN) {
          const cloud = new THREE.Mesh(
            new THREE.CylinderGeometry(2.35, 2.35, 0.06, 32),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: theme === 'dark' ? 0.12 : 0.09, depthWrite: false }),
          );
          cloud.position.y = (sA.y + sB.y) / 2;
          latticeGroup.add(cloud);
        }
      }

      if (!isHBN) {
        piElectrons = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.08, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0ea5e9, emissiveIntensity: 1.5 }),
          24,
        );
        vapourSeeds = Array.from({ length: 24 }, (_, i) => ({
          x: -1.8 + (i % 8) * 0.52,
          y: (i % 2 === 0 ? -0.5 : 0.5) * layerGap,
          z: -1.4 + Math.floor(i / 8) * 1.15,
          ph: i * 0.5,
        }));
        latticeGroup.add(piElectrons);
      }
      legend = isHBN
        ? [{ color: '#f472b6', label: 'B' }, { color: '#3b82f6', label: 'N' }]
        : [{ color: '#334155', label: lang === 'zh' ? 'C（3 條共價鍵）' : 'C (3 bonds)' }, { color: '#38bdf8', label: lang === 'zh' ? '離域 e⁻' : 'deloc. e⁻' }];
      pendingLabels.push([
        latticeGroup,
        isHBN ? (lang === 'zh' ? 'h-BN（層狀絕緣體）' : 'h-BN (Layered Insulator)') : (lang === 'zh' ? '石墨（平面六角層狀）' : 'Graphite (hexagonal layers)'),
        {
          anchor: [1.6, layerGap, 0],
          note: isHBN
            ? (lang === 'zh' ? '無離域電子 · 絕緣體' : 'NO delocalised e⁻')
            : (lang === 'zh' ? '層間弱范德華力 + 離域電子' : "Weak interlayer vdW + delocalised e⁻"),
          accent: isHBN ? '#f472b6' : '#38bdf8',
        },
      ]);
    }
  }

  // ───────── SiO₂ Quartz (Textbook 8-Si Closed Chair-Ring Network + Force-Dispersal Hammer Test!) ─────────
  else if (s.key === 'SiO2') {
    const [u0, u1, u2, u3] = getTetraBasis();
    const d = 1.50 * (1 + explode * 0.22);
    const addV = (a, dir, len) => a.clone().addScaledVector(dir, len);

    const s0 = new THREE.Vector3(0, 0, 0);
    const s1 = addV(s0, u0, d);
    const s2 = addV(s0, u1, d);
    const s3 = addV(s0, u2, d);
    const s4 = addV(s0, u3, d);
    const s5 = addV(s2, u0, -d);
    const s6 = addV(s3, u0, -d);
    const s7 = addV(s5, u2, d);

    const rawSi = [s0, s1, s2, s3, s4, s5, s6, s7];
    const center = rawSi.reduce((acc, p) => acc.add(p), new THREE.Vector3()).multiplyScalar(1 / rawSi.length);
    const allPts = rawSi.map((p) => p.sub(center));

    const siMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xc4b5a0, roughness: 0.24, roughnessMap: microRough, metalness: 0.48, clearcoat: 0.78,
    }));
    const oMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xef4444, roughness: 0.18, metalness: 0.1, clearcoat: 0.85,
    }));
    const siGeo = new THREE.SphereGeometry(0.28, 26, 20);
    const oGeo = new THREE.SphereGeometry(0.18, 20, 14);

    // 8 Si nodes (indices 0..7)
    allPts.forEach((p, idx) => {
      const m = new THREE.Mesh(siGeo, siMat.clone());
      m.position.copy(p);
      m.castShadow = true;
      m.userData.pickInfo = {
        kind: 'atom',
        title: 'Si (4 O)',
        detail: lang === 'zh' ? '每個 Si 連 4 個 O，每個 O 連 2 個 Si → 最簡比例 1:2，無獨立 SiO₂ 分子！' : 'Each Si bonds to 4 O; each O to 2 Si → 1:2 ratio, NOT discrete SiO₂ molecules!',
      };
      latticeGroup.add(m);
      if (highlightUnit && !shear && idx > 0) {
        engine.xray.apply(m, { transparent: true, opacity: 0.22, depthWrite: false });
      }
    });

    const bondDefs = [];
    // 8 bridging O atoms closing a full 6-Si (12-atom Si-O-Si) tetrahedral chair ring
    const bridges = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 5], [3, 6], [5, 7], [6, 7]];
    bridges.forEach(([a, b], bi) => {
      const oIdx = allPts.length;
      const mid = allPts[a].clone().add(allPts[b]).multiplyScalar(0.5);
      allPts.push(mid);
      const oMesh = new THREE.Mesh(oGeo, oMat.clone());
      oMesh.position.copy(mid);
      oMesh.castShadow = true;
      latticeGroup.add(oMesh);
      if (highlightUnit && !shear && bi >= 4) {
        engine.xray.apply(oMesh, { transparent: true, opacity: 0.18, depthWrite: false });
      }
      bondDefs.push([a, oIdx, bi < 4]);
      bondDefs.push([oIdx, b, bi < 4]);
    });

    // 16 outward terminal O atoms completing 4-bond tetrahedral coordination on outer Si atoms
    const termSpecs = [
      [1, u1, -1], [1, u2, -1], [1, u3, -1],
      [2, u2, -1], [2, u3, -1],
      [3, u1, -1], [3, u3, -1],
      [4, u0, -1], [4, u1, -1], [4, u2, -1],
      [5, u1, 1], [5, u3, 1],
      [6, u2, 1], [6, u3, 1],
      [7, u0, -1], [7, u3, -1],
    ];
    termSpecs.forEach(([siIdx, dir, sign]) => {
      const oIdx = allPts.length;
      const pos = allPts[siIdx].clone().addScaledVector(dir, sign * d * 0.48);
      allPts.push(pos);
      const oMesh = new THREE.Mesh(oGeo, oMat.clone());
      oMesh.position.copy(pos);
      oMesh.castShadow = true;
      latticeGroup.add(oMesh);
      if (highlightUnit && !shear) {
        engine.xray.apply(oMesh, { transparent: true, opacity: 0.16, depthWrite: false });
      }
      bondDefs.push([siIdx, oIdx, false]);
    });

    const pairOnly = bondDefs.map(([a, b]) => [a, b]);
    const bfs = computeBfsBondHops(allPts.length, pairOnly, 1);
    const bondRecords = [];
    bondDefs.forEach(([a, b, isCore], idx) => {
      const bMat = applyClip(new THREE.MeshStandardMaterial({
        color: theme === 'dark' ? 0xcbd5e1 : 0x475569, metalness: 0.68, roughness: 0.25,
      }));
      const mesh = buildCylinderBetween(allPts[a], allPts[b], 0.056, bMat, 10);
      latticeGroup.add(mesh);
      if (highlightUnit && !shear && !isCore) {
        engine.xray.apply(mesh, { transparent: true, opacity: 0.14, depthWrite: false });
      }
      const info = bfs[idx];
      bondRecords.push({ va: allPts[info.from], vb: allPts[info.to], hop: info.hop, mesh });
    });

    if (shear && !melted) {
      const maxHop = Math.max(...bondRecords.map((r) => r.hop));
      hammerMeta = attachNetworkHammer(allPts[1], bondRecords, maxHop, '石英 SiO₂', 'SiO₂');
    }

    legend = [{ color: '#c4b5a0', label: 'Si' }, { color: '#ef4444', label: 'O' }];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? '石英 SiO₂ (閉合 Si–O 環網)' : 'SiO₂ (4:2 closed ring network)',
      { anchor: [0, allPts[1].y - 0.1, 0], note: lang === 'zh' ? '無獨立 SiO₂ 分子！' : 'NO discrete molecules!', accent: '#c4b5a0' },
    ]);
  }

  // ───────── I₂ (Lustrous BLACK solid <114°C + NEW 3-Phase Simple Molecular Hammer Test!) ─────────
  else if (s.key === 'I2') {
    const heated = tempC >= s.mpC || forceMolten;
    const isBoiling = tempC >= s.bpC;
    const iMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: isBoiling ? 0x581c87 : (heated ? 0x2e1065 : 0x18181b),
      emissive: isBoiling ? 0x7e22ce : (heated ? 0x4c1d95 : 0x09090b),
      emissiveIntensity: isBoiling ? 0.5 : (heated ? 0.22 : 0.05),
      roughness: heated ? 0.28 : 0.24,
      roughnessMap: heated ? null : microRough,
      metalness: heated ? 0.22 : 0.48,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }));
    const iGeo = new THREE.SphereGeometry(0.32, 22, 16);
    const positions = [
      [-1.35, -1.0, -0.8], [1.35, -1.0, -0.8], [-1.35, 1.0, -0.8], [1.35, 1.0, -0.8],
      [-1.35, -1.0, 0.8], [1.35, -1.0, 0.8], [-1.35, 1.0, 0.8], [1.35, 1.0, 0.8],
    ];
    const molRecords = [];
    positions.forEach(([x, y, z], idx) => {
      const mol = new THREE.Group();
      const spread = (isBoiling ? 1.56 : (heated ? 1.24 : 1.0)) + explode * 0.45;
      const base = new THREE.Vector3(x * spread, y * spread, z * spread);
      mol.position.copy(base);
      const baseRot = new THREE.Euler(0.35 * (idx % 2 ? 1 : -1), 0.4, idx % 2 ? 0.52 : -0.52);
      mol.rotation.copy(baseRot);
      const bondMat = new THREE.MeshStandardMaterial({
        color: isBoiling ? 0xc084fc : (heated ? 0x7c3aed : 0x52525b), metalness: 0.65, roughness: 0.25,
      });
      const a1 = new THREE.Mesh(iGeo, iMat); a1.position.x = -0.34; a1.castShadow = true;
      const a2 = new THREE.Mesh(iGeo, iMat); a2.position.x = 0.34; a2.castShadow = true;
      const bond = buildCylinderBetween(new THREE.Vector3(-0.34, 0, 0), new THREE.Vector3(0.34, 0, 0), 0.08, bondMat, 10);
      mol.add(a1, a2, bond);
      latticeGroup.add(mol);
      driftNodes.push({ m: mol, base: base.clone(), seed: idx * 3.7 });
      molRecords.push({
        mol,
        base,
        dir: base.clone().normalize(),
        baseRot,
        tumble: new THREE.Vector3((idx % 2 ? 1 : -1) * 0.45, ((idx % 3) - 1) * 0.55, (idx % 2 ? -1 : 1) * 0.40),
        bondMats: [bondMat],
      });
    });

    if (!heated) {
      if (shear) {
        const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
        const vdwLines = edges.map(([a, b]) => {
          const ln = buildDashedLine(molRecords[a].base, molRecords[b].base, 0xc084fc, 0.16, 0.12, 0.72);
          latticeGroup.add(ln);
          return ln;
        });
        hammerMeta = attachSimpleMolecularHammer(molRecords, vdwLines, 1.32, 'I₂', 'I–I 鍵', 0xc084fc);
      } else {
        latticeGroup.add(buildDashedBox(4.3, 3.6, 3.2, theme === 'dark' ? 0x64748b : 0x334155, 0.78));
      }
    } else {
      vapourGroup = new THREE.Group();
      const vc = document.createElement('canvas');
      vc.width = 128; vc.height = 128;
      const vctx = vc.getContext('2d');
      const vgrad = vctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      vgrad.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
      vgrad.addColorStop(0.45, 'rgba(147, 51, 234, 0.18)');
      vgrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
      vctx.fillStyle = vgrad;
      vctx.fillRect(0, 0, 128, 128);
      const vTex = new THREE.CanvasTexture(vc);
      vTex.colorSpace = THREE.SRGBColorSpace;
      const vMat = new THREE.SpriteMaterial({ map: vTex, transparent: true, opacity: isBoiling ? 0.85 : 0.55, depthWrite: false });
      for (let i = 0; i < 14; i++) {
        const puff = new THREE.Sprite(vMat);
        const scP = 1.9 + (i % 3) * 0.75;
        puff.scale.set(scP, scP, 1);
        puff.position.set(((i * 37) % 100 - 50) / 15, ((i * 53) % 100 - 50) / 18, ((i * 23) % 100 - 50) / 18);
        vapourGroup.add(puff);
        vapourSeeds.push({ puff, base: puff.position.clone(), ph: i });
      }
      latticeGroup.add(vapourGroup);
    }
    legend = isBoiling
      ? [{ color: '#7e22ce', label: lang === 'zh' ? 'I₂(g) 紫色蒸氣' : 'I₂(g) purple vapour' }]
      : (heated
        ? [{ color: '#2e1065', label: lang === 'zh' ? 'I₂(l) 暗紫液體' : 'I₂(l) dark violet' }, { color: '#a855f7', label: lang === 'zh' ? 'I₂(g) 紫色蒸氣' : 'purple vapour' }]
        : [{ color: '#18181b', label: lang === 'zh' ? 'I₂(s) 黑色固體' : 'I₂(s) (black)' }]);
    const i2Title = isBoiling
      ? (lang === 'zh' ? 'I₂(g) 紫色蒸氣' : 'I₂(g) Vapour (PURPLE)')
      : (heated ? (lang === 'zh' ? 'I₂(l/g) 熔化及紫蒸氣' : 'I₂(l/g) Liquid + Purple Vapour') : (lang === 'zh' ? 'I₂(s) 黑色光澤固體' : 'I₂(s) (BLACK solid)'));
    pendingLabels.push([latticeGroup, i2Title, {
      anchor: [1.5, 1.5, 0],
      note: heated || shear ? (lang === 'zh' ? '克服范德華力 · I–I 鍵不斷' : 'vdW overcome · I–I intact!') : (lang === 'zh' ? '8 分子示意 · 弱范德華力' : '8-mol schematic · weak vdW'),
      accent: heated ? '#c084fc' : '#94a3b8',
    }]);
  }

  // ───────── Dry Ice CO₂ (Linear O=C=O + NEW 3-Phase Simple Molecular Hammer Test!) ─────────
  else if (s.key === 'CO2') {
    const isAltSm = deduceOverride === 'glucose' || deduceOverride === 'HCl';
    const subliming = tempC >= s.mpC || forceMolten;
    const cMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0x475569, roughness: 0.24, metalness: 0.25, clearcoat: 0.8 }));
    const oMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.18, metalness: 0.08, clearcoat: 0.85 }));
    const cGeo = new THREE.SphereGeometry(0.24, 20, 14);
    const oGeo = new THREE.SphereGeometry(0.22, 20, 14);
    const positions = [
      [-1.4, -1.0, -0.8], [1.4, -1.0, -0.8], [-1.4, 1.0, -0.8], [1.4, 1.0, -0.8],
      [-1.4, -1.0, 0.8], [1.4, -1.0, 0.8], [-1.4, 1.0, 0.8], [1.4, 1.0, 0.8],
    ];
    const molRecords = [];
    positions.forEach(([x, y, z], idx) => {
      const mol = new THREE.Group();
      const spread = (subliming && !isAltSm ? 1.42 : 1.0) + explode * 0.4;
      const base = new THREE.Vector3(x * spread, y * spread, z * spread);
      mol.position.copy(base);
      const baseRot = new THREE.Euler(idx * 0.52, idx * 0.71, idx * 0.35);
      mol.rotation.copy(baseRot);
      const bMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.26 });
      const cMesh = new THREE.Mesh(cGeo, cMat);
      const oL = new THREE.Mesh(oGeo, oMat); oL.position.x = -0.58;
      const oR = new THREE.Mesh(oGeo, oMat); oR.position.x = 0.58;
      for (const oy of [-0.065, 0.065]) {
        mol.add(buildCylinderBetween(new THREE.Vector3(-0.58, oy, 0), new THREE.Vector3(0.58, oy, 0), 0.036, bMat, 8));
      }
      mol.add(cMesh, oL, oR);
      latticeGroup.add(mol);
      driftNodes.push({ m: mol, base: base.clone(), seed: idx * 2.9 });
      molRecords.push({
        mol,
        base,
        dir: base.clone().normalize(),
        baseRot,
        tumble: new THREE.Vector3((idx % 2 ? 1 : -1) * 0.45, ((idx % 3) - 1) * 0.52, (idx % 2 ? -1 : 1) * 0.42),
        bondMats: [bMat],
      });
    });
    if (!subliming && !isAltSm && shear) {
      const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
      const vdwLines = edges.map(([a, b]) => {
        const ln = buildDashedLine(molRecords[a].base, molRecords[b].base, 0x38bdf8, 0.16, 0.12, 0.72);
        latticeGroup.add(ln);
        return ln;
      });
      hammerMeta = attachSimpleMolecularHammer(molRecords, vdwLines, 1.32, 'CO₂', 'C=O 雙鍵', 0x38bdf8);
    } else if (!subliming || isAltSm) {
      latticeGroup.add(buildDashedBox(4.3, 3.6, 3.2, theme === 'dark' ? 0x38bdf8 : 0x0284c7, 0.72));
    }
    legend = [{ color: '#475569', label: 'C' }, { color: '#ef4444', label: 'O' }];
    const smTitle = deduceOverride === 'glucose'
      ? (lang === 'zh' ? '簡單分子 (例：葡萄糖)' : 'Simple Molecular (e.g. Glucose)')
      : deduceOverride === 'HCl'
        ? (lang === 'zh' ? '簡單分子 (HCl · 溶水電離)' : 'Simple Molecular (HCl · ionises in H₂O)')
        : (subliming ? (lang === 'zh' ? 'CO₂(g) (≥ −78.5°C 昇華)' : 'CO₂(g) (Sublimed ≥ −78.5°C)') : (lang === 'zh' ? '乾冰 CO₂(s)' : 'Dry Ice CO₂(s)'));
    pendingLabels.push([latticeGroup, smTitle, {
      anchor: [1.5, 1.4, 0],
      note: isAltSm ? (lang === 'zh' ? '簡單分子示意模型' : 'Representative SM model') : (lang === 'zh' ? '8 分子示意 · C=O 雙鍵不斷' : '8-mol schematic · C=O intact!'),
      accent: '#38bdf8',
    }]);
  }

  // Mount live 3D Glass Conductivity Bulb rig right beside crystal
  const bulb = createConductivityBulbRig(cond.conducts, theme, lang, microRough);
  group.add(bulb.rig);

  engine.setContent(group, { pedestalY: -2.45 });
  for (const args of pendingLabels) {
    engine.labels.add(...args);
  }
  if (hammerMeta) {
    engine.flyTo([2.4, 3.0, 14.8], [0.45, 0.55, 0]);
  } else {
    engine.flyTo([3.6, 3.0, 11.4], [0.45, -0.1, 0]);
  }

  let shearOriginTime = null;
  const dummy = new THREE.Object3D();
  return {
    update: ({ dt = 0, simTime, pulseTime }) => {
      if (hammerController && hammerMeta) {
        if (dt === 0) {
          // Frame-0 / capture showcase snapshot
          hammerController(hammerMeta.showcaseU, pulseTime);
        } else {
          if (shearOriginTime === null) shearOriginTime = simTime;
          const elapsed = Math.max(0, simTime - shearOriginTime);
          const u = (elapsed % hammerMeta.cycleSec) / hammerMeta.cycleSec;
          hammerController(u, pulseTime);
        }
      } else if (topHalf && (s.key === 'Cu' || s.key === 'graphite')) {
        if (shear && hammerRig) {
          const cyc = (simTime * 0.85) % 2.0;
          const strike = cyc < 1 ? Math.sin(cyc * Math.PI) : 0;
          hammerRig.rotation.z = Math.PI * 0.34 - strike * 0.56;
          topHalf.position.x = shearTarget * Math.min(1, strike * 1.35);
        } else {
          topHalf.position.x = THREE.MathUtils.lerp(topHalf.position.x, shearTarget, 0.14);
        }
      }

      if (melted || isGas) {
        const amp = isGas ? 0.55 : 0.26;
        for (const n of driftNodes) {
          n.m.position.set(
            n.base.x + Math.sin(pulseTime * 1.4 + n.seed) * amp,
            n.base.y + Math.cos(pulseTime * 1.2 + n.seed * 1.3) * amp,
            n.base.z + Math.sin(pulseTime * 1.6 + n.seed * 0.8) * amp,
          );
          if (isGas) n.m.rotation.y = pulseTime * 0.8 + n.seed;
        }
      }

      if (piElectrons) {
        for (let i = 0; i < vapourSeeds.length; i++) {
          const sItem = vapourSeeds[i];
          const x = -2.0 + (((sItem.x + pulseTime * 1.05 + 2.0) % 4.0) + 4.0) % 4.0;
          dummy.position.set(x, sItem.y + Math.sin(pulseTime * 2.0 + sItem.ph) * 0.08, sItem.z);
          dummy.updateMatrix();
          piElectrons.setMatrixAt(i, dummy.matrix);
        }
        piElectrons.instanceMatrix.needsUpdate = true;
      }

      if (vapourGroup) {
        for (const vs of vapourSeeds) {
          vs.puff.position.y = vs.base.y + Math.sin(pulseTime * 0.9 + vs.ph) * 0.45;
          vs.puff.position.x = vs.base.x + Math.cos(pulseTime * 0.7 + vs.ph) * 0.28;
        }
      }

      if (!shear && !melted) {
        latticeGroup.rotation.y = Math.sin(simTime * 0.22) * 0.24;
      }
    },
    meta: { struct: s, cond, melted, isGas, shear, slice, explode, legend },
  };
}
