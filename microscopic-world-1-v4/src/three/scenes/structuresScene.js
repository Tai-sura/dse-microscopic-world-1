// Hero Showcase: Procedural 3D PBR Crystal Structures, Brittle Cleavage Hammer,
// Unit-Cell Slicer, Exploded View, WeakMap Ghosting & Live 3D Glass Conductivity Bulb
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

// Built with local y=0 as exact bottom contact plane so it rests flush on the pedestal top!
function createConductivityBulbRig(conducts, theme, lang, microRough) {
  const rig = new THREE.Group();
  rig.name = 'conductivity-bulb-rig';
  rig.position.set(3.22, -2.32, 0.35);
  rig.scale.setScalar(0.84);

  const isLight = theme === 'light';
  // 1. Bevelled ceramic/bakelite instrument base + metallic lower bezel trim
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

  // 2. Twin binding posts (+ RED / - BLUE) mounted on front deck + curved probe leads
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

  // 3. Porcelain socket collar & 4-ring threaded Edison brass screw base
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

  // 4. Glass pinch stem + twin vertical lead wires + coiled tungsten filament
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

  // 5. Pear-shaped Edison bulb envelope (single-pass LatheGeometry glass!)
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

  // Theme-aware high-contrast status pill (V4-P1-05)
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

  // Planar clipping plane for Unit-Cell Slicer (enabled when slice > 0.02)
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
  let cleavagePlane = null;
  let shearTarget = 0;
  let piElectrons = null;
  let vapourGroup = null;
  let vapourSeeds = [];

  // ───────── NaCl (6:6 FCC — ZERO solid sticks between ions!) ─────────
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

    topHalf = new THREE.Group();
    topHalf.name = 'nacl-top-half';
    const botHalf = new THREE.Group();
    botHalf.name = 'nacl-bottom-half';
    latticeGroup.add(botHalf, topHalf);

    const raysGroup = new THREE.Group();
    const coordMeshes = [];
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const isNa = (Math.abs(ix + iy + iz) % 2) === 0;
          const m = new THREE.Mesh(isNa ? naGeo : clGeo, isNa ? naMat.clone() : clMat.clone());
          const bx = ix * gap;
          const by = iy * gap;
          const bz = iz * gap;
          const ex = explode * 0.55;
          m.position.set(bx * (1 + ex), by * (1 + ex), bz * (1 + ex));
          m.castShadow = true;
          m.receiveShadow = true;
          m.userData.base = new THREE.Vector3(bx, by, bz);
          m.userData.pickInfo = {
            kind: 'ion',
            title: isNa ? 'Na⁺ (6:6)' : 'Cl⁻ (6:6)',
            detail: lang === 'zh' ? '氯化鈉 FCC 晶格；離子間為無方向性靜電引力，絕無實線共價棒！' : 'NaCl FCC lattice; non-directional electrostatic attraction — NO covalent sticks!',
          };
          const isCenter = ix === 0 && iy === 0 && iz === 0;
          const isNeighbour = (Math.abs(ix) + Math.abs(iy) + Math.abs(iz)) === 1;
          if (isCenter || isNeighbour) coordMeshes.push(m);
          if (isNeighbour) {
            raysGroup.add(buildDashedLine(
              new THREE.Vector3(0, 0, 0),
              m.position,
              0xfacc15, 0.12, 0.08, 0.95,
            ));
          }
          if (iy >= 1) topHalf.add(m);
          else botHalf.add(m);
          driftNodes.push({ m, base: m.position.clone(), seed: ix * 11 + iy * 7 + iz * 13 });
        }
      }
    }
    latticeGroup.add(buildDashedBox(gap * 2.15 * (1 + explode * 0.55), gap * 2.15 * (1 + explode * 0.55), gap * 2.15 * (1 + explode * 0.55), theme === 'dark' ? 0x94a3b8 : 0x334155, 0.78));
    if (highlightUnit) {
      latticeGroup.add(raysGroup);
      latticeGroup.traverse((o) => {
        if (o.isMesh && !coordMeshes.includes(o)) {
          engine.xray.apply(o, { transparent: true, opacity: 0.2, depthWrite: false });
        }
      });
    }
    // 1.0 × gap shift aligns Na⁺ over Na⁺ and Cl⁻ over Cl⁻!
    shearTarget = shear ? gap : 0;
    cleavagePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.2),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: shear ? 0.34 : 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    cleavagePlane.rotation.x = Math.PI / 2;
    cleavagePlane.position.y = gap * 0.5;
    latticeGroup.add(cleavagePlane);

    if (shear) {
      const repTag = makeSpriteLabel(lang === 'zh' ? '同號相斥 → 脆裂！' : 'Like charges repel → cleavage!', {
        color: '#fecaca', bg: 'rgba(153,27,27,0.9)', border: '#f87171', scale: 0.36, maxWidth: 3.8,
      });
      repTag.position.set(0, gap * 0.5 + 0.15, 2.05);
      latticeGroup.add(repTag);
    }

    hammerRig = createHammerRig(microRough);
    hammerRig.position.set(-2.9, gap * 0.9, 0);
    hammerRig.rotation.z = Math.PI * 0.32;
    hammerRig.visible = shear;
    latticeGroup.add(hammerRig);
    legend = [
      { color: theme === 'light' ? '#7c3aed' : '#a78bfa', label: 'Na⁺ (r≈102 pm)' },
      { color: theme === 'light' ? '#059669' : '#10b981', label: 'Cl⁻ (r≈181 pm)' },
    ];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? 'NaCl (6:6 立方密堆積)' : 'NaCl (6:6 FCC)',
      { anchor: [1.3, 1.35, 0], note: lang === 'zh' ? '離子間無共價實棒！' : 'NO covalent sticks!', accent: theme === 'light' ? '#059669' : '#10b981' },
    ]);
  }

  // ───────── CsCl (8:8 Simple Cubic + 2-ion basis — NOT BCC!) ─────────
  else if (s.key === 'CsCl') {
    const gap = 1.95;
    const csMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b, roughness: 0.22, roughnessMap: microRough, metalness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    const clMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? 0x059669 : 0x10b981, roughness: 0.22, roughnessMap: microRough, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }));
    // V4-10 FIX: Cs⁺ (167 pm) is slightly SMALLER than Cl⁻ (181 pm)!
    const csGeo = new THREE.SphereGeometry(0.42, 30, 22);
    const clGeo = new THREE.SphereGeometry(0.46, 30, 22);

    topHalf = new THREE.Group();
    const botHalf = new THREE.Group();
    latticeGroup.add(botHalf, topHalf);
    const raysGroup = new THREE.Group();
    const ex = 1 + explode * 0.45;

    // V4-05 FIX: Show a mixed (110)-style vertical checkerboard cleavage slice:
    // shifting the upper half along X by 1.0 * stepX aligns Cs⁺ over Cs⁺ and Cl⁻ over Cl⁻!
    const stepX = gap * 0.72;
    const stepY = gap * 0.62;
    if (!shear) {
      for (let cx = 0; cx < 2; cx++) {
        const offX = (cx - 0.5) * gap;
        const centerCs = new THREE.Mesh(csGeo, csMat.clone());
        centerCs.position.set(offX * ex, 0, 0);
        centerCs.castShadow = true;
        centerCs.userData.pickInfo = {
          kind: 'ion', title: 'Cs⁺ (8:8)',
          detail: lang === 'zh' ? '簡單立方晶格配雙離子基元（非 BCC！），被 8 個 Cl⁻ 包圍。' : 'Simple cubic lattice + 2-ion basis (NOT BCC!), 8 nearest Cl⁻.',
        };
        botHalf.add(centerCs);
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
                detail: lang === 'zh' ? '頂角 Cl⁻ 離子（切勿用實線棒連向 Cs⁺！）' : 'Corner Cl⁻ ion (ZERO solid sticks to Cs⁺!)',
              };
              botHalf.add(cornerCl);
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
      for (let ix = -1; ix <= 2; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (const iz of [-0.65, 0.65]) {
            const isCs = (Math.abs(ix + iy) % 2) === 0;
            const m = new THREE.Mesh(isCs ? csGeo : clGeo, isCs ? csMat.clone() : clMat.clone());
            m.position.set((ix - 0.5) * stepX * ex, iy * stepY * ex, iz * ex);
            m.castShadow = true;
            m.userData.pickInfo = {
              kind: 'ion',
              title: isCs ? 'Cs⁺ (110 滑移面)' : 'Cl⁻ (110 滑移面)',
              detail: lang === 'zh'
                ? '沿 (110) 混合面滑移 1 格距後，同號離子對齊產生強靜電排斥令晶體脆裂！'
                : 'After 1-step (110) shear, like charges align and repel, causing brittle cleavage!',
            };
            if (iy >= 1) topHalf.add(m);
            else botHalf.add(m);
          }
        }
      }
      const repTag = makeSpriteLabel(lang === 'zh' ? '(110) 滑移 1 格 → Cs⁺對Cs⁺ / Cl⁻對Cl⁻ 相斥！' : '(110) shift: Cs⁺↔Cs⁺ & Cl⁻↔Cl⁻ repel!', {
        color: '#fecaca', bg: 'rgba(153,27,27,0.9)', border: '#f87171', scale: 0.34, maxWidth: 4.4,
      });
      repTag.position.set(0, stepY * 0.5 + 0.15, 1.5);
      latticeGroup.add(repTag);
    }

    shearTarget = shear ? stepX : 0;
    cleavagePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 2.8),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: shear ? 0.34 : 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    cleavagePlane.rotation.x = Math.PI / 2;
    cleavagePlane.position.y = stepY * 0.5;
    latticeGroup.add(cleavagePlane);

    hammerRig = createHammerRig(microRough);
    hammerRig.position.set(-3.45, 0.9, 0);
    hammerRig.rotation.z = Math.PI * 0.32;
    hammerRig.visible = shear;
    latticeGroup.add(hammerRig);
    legend = [
      { color: '#f59e0b', label: 'Cs⁺ (r≈167 pm)' },
      { color: theme === 'light' ? '#059669' : '#10b981', label: 'Cl⁻ (r≈181 pm)' },
    ];
    pendingLabels.push([
      latticeGroup,
      shear ? (lang === 'zh' ? 'CsCl (110) 滑移脆裂' : 'CsCl (110) Cleavage') : (lang === 'zh' ? 'CsCl (8:8 簡單立方+雙基元)' : 'CsCl (8:8 SC+basis)'),
      {
        anchor: shear ? [1.25, 1.45, 0] : [0, 1.35, 0],
        note: shear ? (lang === 'zh' ? '同號離子對齊相斥！' : 'Like charges aligned!') : (lang === 'zh' ? 'r(Cs⁺)<r(Cl⁻) · 非 BCC' : 'r(Cs⁺) < r(Cl⁻) · NOT BCC'),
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

  // ───────── Diamond (High-Gloss Refractive-Look Tetrahedral Network, Single-Pass WebGL2!) ─────────
  else if (s.key === 'diamond') {
    const sc = 0.85;
    const rawPts = [
      [0, 0, 0], [1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1],
      [2, 2, 0], [2, 0, 2], [0, 2, 2], [-2, -2, 0], [-2, 0, 2],
      [0, -2, 2], [-2, 2, 0], [0, 2, -2], [2, -2, 0], [2, 0, -2],
      [-2, 0, -2], [0, -2, -2],
    ];
    const pts = rawPts.map(([x, y, z]) => new THREE.Vector3(x * sc * (1 + explode * 0.25), y * sc * (1 + explode * 0.25), z * sc * (1 + explode * 0.25)));
    const cMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: theme === 'dark' ? 0xdbeafe : 0x334155,
      transparent: theme === 'dark',
      opacity: theme === 'dark' ? 0.84 : 1.0,
      roughness: 0.06,
      metalness: 0.25,
      ior: 2.41,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
    }));
    const bondMat = applyClip(new THREE.MeshStandardMaterial({ color: theme === 'dark' ? 0x94a3b8 : 0x475569, metalness: 0.82, roughness: 0.2 }));
    const cGeo = new THREE.SphereGeometry(0.28, 24, 18);
    const meshes = pts.map((p, i) => {
      const m = new THREE.Mesh(cGeo, cMat.clone());
      m.position.copy(p);
      m.castShadow = true;
      m.userData.pickInfo = {
        kind: 'atom', title: 'C (sp³, 109.5°)',
        detail: lang === 'zh' ? '每個碳以 4 條強共價鍵連至 4 個鄰近碳；無離域電子 → 不導電。' : 'Each C forms 4 strong covalent bonds tetrahedrally; no delocalised e⁻.',
      };
      latticeGroup.add(m);
      if (highlightUnit && i > 4) engine.xray.apply(m, { transparent: true, opacity: 0.18, depthWrite: false });
      return m;
    });
    const maxD = sc * Math.sqrt(3) * 1.18 * (1 + explode * 0.25);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) <= maxD) {
          const b = buildCylinderBetween(pts[i], pts[j], 0.068, bondMat.clone(), 10);
          latticeGroup.add(b);
          if (highlightUnit && (i > 4 || j > 4)) engine.xray.apply(b, { transparent: true, opacity: 0.14, depthWrite: false });
        }
      }
    }
    if (highlightUnit) engine.xray.apply(meshes[0], { emissiveHex: 0x38bdf8, emissiveIntensity: 0.75 });
    legend = [{ color: theme === 'dark' ? '#dbeafe' : '#334155', label: 'C (sp³, 109.5°)' }];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? '金剛石 (C)' : 'Diamond (C)',
      { anchor: [0, 1.5, 0], note: lang === 'zh' ? '每個 C 連 4 條強共價鍵' : '4 covalent bonds / C', accent: '#38bdf8' },
    ]);
  }

  // ───────── Graphite (AB Staggered Layers + π Cloud) OR Insulating h-BN (AA′ Eclipsed B/N!) ─────────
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
      // h-BN uses AA′ eclipsed stacking (abShiftX = 0, B directly over N!); graphite uses AB staggered stacking.
      const abShiftX = (!isHBN && layerIdx % 2 === 1) ? aLen : 0;
      const pts = [];
      for (let q = -1; q <= 1; q++) {
        for (let r = -1; r <= 1; r++) {
          const cx = aLen * 1.5 * q + abShiftX;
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
      const trimmed = pts.filter((p) => Math.hypot(p.v.x - abShiftX * 0.3, p.v.z) < 2.65);
      trimmed.forEach((p) => {
        const isBoron = isHBN && p.alt === 0;
        const m = new THREE.Mesh(cGeo, isHBN ? (isBoron ? bMat : nMat) : cMat);
        m.position.copy(p.v);
        m.castShadow = true;
        m.userData.pickInfo = isHBN
          ? {
            kind: 'atom',
            title: isBoron ? 'B (h-BN · AA′)' : 'N (h-BN · AA′)',
            detail: lang === 'zh'
              ? '六方氮化硼為 AA′ 重疊層狀結構（B 正對 N），層內強共價鍵但電子局域 → 絕緣體！'
              : 'h-BN adopts AA′ eclipsed stacking (B over N); localised e⁻ → electrical insulator!',
          }
          : {
            kind: 'atom',
            title: 'C (sp², Graphite)',
            detail: lang === 'zh'
              ? '層內每個 C 連 3 個鄰近 C；第 4 粒外層電子離域化形成層間 π 電子雲 → 導電。'
              : 'Each C bonds to 3 neighbours in-plane; 4th valence e⁻ is delocalised → conducts.',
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
      // Sublimation at >= 3652°C breaks strong in-plane C–C bonds into gaseous C / C₂ / C₃ species (no intact sheets!)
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
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), glowMat);
        frag.add(puff);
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

      // Interlayer weak van der Waals' forces (dashed lines)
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
        : [{ color: '#334155', label: 'C (sp²)' }, { color: '#38bdf8', label: lang === 'zh' ? '離域 π e⁻' : 'π e⁻' }];
      pendingLabels.push([
        latticeGroup,
        isHBN ? (lang === 'zh' ? 'h-BN (層狀絕緣體)' : 'h-BN (Layered Insulator)') : (lang === 'zh' ? '石墨 (AB 錯層堆積)' : 'Graphite (AB layers)'),
        {
          anchor: [1.6, layerGap, 0],
          note: isHBN
            ? (lang === 'zh' ? 'AA′ 重疊 · B/N 無離域 e⁻' : 'AA′ eclipsed · NO delocalised e⁻')
            : (lang === 'zh' ? '層間弱范德華力 + π 電子' : "Weak interlayer vdW + π e⁻"),
          accent: isHBN ? '#f472b6' : '#38bdf8',
        },
      ]);
    }
  }

  // ───────── SiO₂ Quartz (Tan/Silver-Blue CPK Si, NOT Yellow!) ─────────
  else if (s.key === 'SiO2') {
    const siMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xc4b5a0,
      roughness: 0.25, roughnessMap: microRough, metalness: 0.48, clearcoat: 0.75,
    }));
    const oMat = applyClip(new THREE.MeshPhysicalMaterial({
      color: 0xef4444, roughness: 0.18, metalness: 0.1, clearcoat: 0.85,
    }));
    const bondMat = applyClip(new THREE.MeshStandardMaterial({ color: theme === 'dark' ? 0xcbd5e1 : 0x475569, metalness: 0.7, roughness: 0.26 }));
    const siGeo = new THREE.SphereGeometry(0.36, 26, 20);
    const oGeo = new THREE.SphereGeometry(0.24, 22, 16);

    const siNodes = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1.5, 1.5, 1.5),
      new THREE.Vector3(-1.5, -1.5, 1.5),
      new THREE.Vector3(-1.5, 1.5, -1.5),
      new THREE.Vector3(1.5, -1.5, -1.5),
    ].map((p) => p.multiplyScalar(0.86 * (1 + explode * 0.25)));

    siNodes.forEach((p, idx) => {
      const m = new THREE.Mesh(siGeo, siMat.clone());
      m.position.copy(p);
      m.castShadow = true;
      m.userData.pickInfo = {
        kind: 'atom', title: 'Si (4-coordinated)',
        detail: lang === 'zh' ? '每個 Si（棕灰 CPK）連 4 個 O，每個 O 連 2 個 Si → 1:2 比例，無獨立 SiO₂ 分子！' : 'Each Si (tan CPK) bonds to 4 O; each O to 2 Si → 1:2 ratio, NOT discrete SiO₂ molecules!',
      };
      latticeGroup.add(m);
      if (highlightUnit && idx > 0) engine.xray.apply(m, { transparent: true, opacity: 0.22, depthWrite: false });
    });

    for (let i = 1; i < siNodes.length; i++) {
      const mid = siNodes[0].clone().add(siNodes[i]).multiplyScalar(0.5);
      const oMesh = new THREE.Mesh(oGeo, oMat.clone());
      oMesh.position.copy(mid);
      oMesh.castShadow = true;
      latticeGroup.add(oMesh);
      latticeGroup.add(buildCylinderBetween(siNodes[0], mid, 0.06, bondMat.clone(), 10));
      const b2 = buildCylinderBetween(mid, siNodes[i], 0.06, bondMat.clone(), 10);
      latticeGroup.add(b2);
      if (highlightUnit) engine.xray.apply(b2, { transparent: true, opacity: 0.18, depthWrite: false });
    }
    legend = [{ color: '#c4b5a0', label: 'Si' }, { color: '#ef4444', label: 'O' }];
    pendingLabels.push([
      latticeGroup,
      lang === 'zh' ? '石英 SiO₂ (4:2 網狀)' : 'SiO₂ (4:2 network)',
      { anchor: [0, 1.4, 0], note: lang === 'zh' ? '無獨立 SiO₂ 分子！' : 'NO discrete molecules!', accent: '#c4b5a0' },
    ]);
  }

  // ───────── I₂ (Lustrous BLACK solid <114°C -> dark-violet liquid + purple vapour -> PURPLE gas >=184°C!) ─────────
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
    const bondMat = new THREE.MeshStandardMaterial({ color: isBoiling ? 0xc084fc : (heated ? 0x7c3aed : 0x52525b), metalness: 0.65, roughness: 0.25 });
    const iGeo = new THREE.SphereGeometry(0.32, 22, 16);
    const positions = [
      [-1.35, -1.0, -0.8], [1.35, -1.0, -0.8], [-1.35, 1.0, -0.8], [1.35, 1.0, -0.8],
      [-1.35, -1.0, 0.8], [1.35, -1.0, 0.8], [-1.35, 1.0, 0.8], [1.35, 1.0, 0.8],
    ];
    positions.forEach(([x, y, z], idx) => {
      const mol = new THREE.Group();
      const spread = (isBoiling ? 1.56 : (heated ? 1.24 : 1.0)) + explode * 0.45;
      mol.position.set(x * spread, y * spread, z * spread);
      mol.rotation.set(0.35 * (idx % 2 ? 1 : -1), 0.4, idx % 2 ? 0.52 : -0.52);
      const a1 = new THREE.Mesh(iGeo, iMat);
      a1.position.x = -0.34;
      a1.castShadow = true;
      const a2 = new THREE.Mesh(iGeo, iMat);
      a2.position.x = 0.34;
      a2.castShadow = true;
      const bond = buildCylinderBetween(new THREE.Vector3(-0.34, 0, 0), new THREE.Vector3(0.34, 0, 0), 0.08, bondMat, 10);
      mol.add(a1, a2, bond);
      latticeGroup.add(mol);
      driftNodes.push({ m: mol, base: mol.position.clone(), seed: idx * 3.7 });
    });

    if (!heated) {
      latticeGroup.add(buildDashedBox(4.3, 3.6, 3.2, theme === 'dark' ? 0x64748b : 0x334155, 0.78));
    } else {
      vapourGroup = new THREE.Group();
      const vc = document.createElement('canvas');
      vc.width = 128;
      vc.height = 128;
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
      note: heated ? (lang === 'zh' ? '克服范德華力 · I–I 鍵不斷' : 'vdW overcome · I–I intact!') : (lang === 'zh' ? '8 分子示意 · 弱范德華力' : '8-mol schematic · weak vdW'),
      accent: heated ? '#c084fc' : '#94a3b8',
    }]);
  }

  // ───────── Dry Ice CO₂ (Linear O=C=O, Sublimes >= −78.5°C @ 1 atm) ─────────
  else if (s.key === 'CO2') {
    const isAltSm = deduceOverride === 'glucose' || deduceOverride === 'HCl';
    const subliming = tempC >= s.mpC || forceMolten;
    const cMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0x475569, roughness: 0.24, metalness: 0.25, clearcoat: 0.8 }));
    const oMat = applyClip(new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.18, metalness: 0.08, clearcoat: 0.85 }));
    const bMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.26 });
    const cGeo = new THREE.SphereGeometry(0.24, 20, 14);
    const oGeo = new THREE.SphereGeometry(0.22, 20, 14);
    const positions = [
      [-1.4, -1.0, -0.8], [1.4, -1.0, -0.8], [-1.4, 1.0, -0.8], [1.4, 1.0, -0.8],
      [-1.4, -1.0, 0.8], [1.4, -1.0, 0.8], [-1.4, 1.0, 0.8], [1.4, 1.0, 0.8],
    ];
    positions.forEach(([x, y, z], idx) => {
      const mol = new THREE.Group();
      const spread = (subliming && !isAltSm ? 1.42 : 1.0) + explode * 0.4;
      mol.position.set(x * spread, y * spread, z * spread);
      mol.rotation.set(idx * 0.52, idx * 0.71, idx * 0.35);
      const cMesh = new THREE.Mesh(cGeo, cMat);
      const oL = new THREE.Mesh(oGeo, oMat); oL.position.x = -0.58;
      const oR = new THREE.Mesh(oGeo, oMat); oR.position.x = 0.58;
      for (const oy of [-0.065, 0.065]) {
        mol.add(buildCylinderBetween(new THREE.Vector3(-0.58, oy, 0), new THREE.Vector3(0.58, oy, 0), 0.036, bMat, 8));
      }
      mol.add(cMesh, oL, oR);
      latticeGroup.add(mol);
      driftNodes.push({ m: mol, base: mol.position.clone(), seed: idx * 2.9 });
    });
    if (!subliming || isAltSm) {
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

  // Immediate shear placement so frozen captures & first frame show aligned like charges!
  if (shear && topHalf) {
    topHalf.position.x = shearTarget;
  }

  // Mount live 3D Glass Conductivity Bulb rig right beside crystal (y=0 rests flush on pedestal top y=-2.32!)
  const bulb = createConductivityBulbRig(cond.conducts, theme, lang, microRough);
  group.add(bulb.rig);

  engine.setContent(group, { pedestalY: -2.45 });
  // Register labels AFTER setContent so labels.clear() never wipes them!
  for (const args of pendingLabels) {
    engine.labels.add(...args);
  }
  if (s.key === 'CsCl' && shear) {
    engine.flyTo([3.8, 3.1, 12.6], [0.45, -0.1, 0]);
  } else {
    engine.flyTo([3.6, 3.0, 11.4], [0.45, -0.1, 0]);
  }

  const dummy = new THREE.Object3D();
  return {
    update: ({ simTime, pulseTime }) => {
      // Smooth hammer strike & brittle/malleable layer shift
      if (topHalf) {
        if (shear && hammerRig) {
          const cyc = (simTime * 0.72) % 2.4;
          const strike = cyc < 0.8 ? Math.sin((cyc / 0.8) * Math.PI) : 0;
          hammerRig.rotation.z = Math.PI * 0.34 - strike * 0.56;
          topHalf.position.x = THREE.MathUtils.lerp(topHalf.position.x, shearTarget, 0.14);
        } else {
          topHalf.position.x = THREE.MathUtils.lerp(topHalf.position.x, shearTarget, 0.14);
        }
      }
      if (cleavagePlane && shear) {
        cleavagePlane.material.opacity = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(pulseTime * 3.8));
      }

      // Thermal motion: fixed vibration (solid) vs mobile drift (molten/gas)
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

      // Drifting delocalised π or metallic e⁻ sea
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

      // Volumetric purple I₂ vapour drift
      if (vapourGroup) {
        for (const vs of vapourSeeds) {
          vs.puff.position.y = vs.base.y + Math.sin(pulseTime * 0.9 + vs.ph) * 0.45;
          vs.puff.position.x = vs.base.x + Math.cos(pulseTime * 0.7 + vs.ph) * 0.28;
        }
      }

      // Gentle ambient rotation for non-shearing views
      if (!shear && !melted) {
        latticeGroup.rotation.y = Math.sin(simTime * 0.22) * 0.24;
      }
    },
    meta: { struct: s, cond, melted, isGas, shear, slice, explode, legend },
  };
}
