// Procedural 3D PBR Bohr Atom, Isotope Nucleus & Period/Group Trends Scene
// Fixes V3 bugs:
//  - Defaults to most abundant isotope via getMostAbundantIsotope() (³⁵Cl 75.4%, NEVER ³⁷Cl!)
//  - Exact nucleon cluster for Z<=20; explicitly labelled schematic cluster for Z>20
//  - Pb -> Pb²⁺ retains ALL 6 occupied electron shells (DSE 2016 1A Q20)
//  - Period-proportional shell radii + Explode Shells Z-stack + Nucleus Zoom
import * as THREE from 'three';
import { BY_SYM, GROUP_TRENDS, ISOTOPES } from '../../chem/elementsData.js';
import { getMostAbundantIsotope, toSub, toSup } from '../../chem/chemSolver.js';
import { makeSpriteLabel } from '../studioEngine.js';

function fibonacciPoints(n, radius) {
  const pts = [];
  if (n <= 0) return pts;
  if (n === 1) return [new THREE.Vector3(0, 0, 0)];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const jitter = 0.72 + 0.28 * ((i * 7) % 5) / 4;
    pts.push(new THREE.Vector3(
      Math.cos(theta) * rAtY * radius * jitter,
      y * radius * jitter,
      Math.sin(theta) * rAtY * radius * jitter,
    ));
  }
  return pts;
}

export function buildAtomScene(engine, opts = {}) {
  const {
    sym = 'Na',
    isotopeIdx = null,
    showIon = false,
    explode = 0,
    nucleusZoom = false,
    trendGroup = null,
    lang = 'zh',
    theme = 'dark',
  } = opts;

  const group = new THREE.Group();
  group.name = 'atoms-scene';

  // Period/Group Trends Comparison Line-up Mode
  if (trendGroup && GROUP_TRENDS[trendGroup]) {
    const tr = GROUP_TRENDS[trendGroup];
    const syms = tr.syms.filter((s) => BY_SYM[s]);
    const radii = syms.map((s) => {
      const el = BY_SYM[s];
      return THREE.MathUtils.clamp(0.24 + (el.atomicRadiusPm || 110) * 0.0020, 0.28, 0.84);
    });
    const gapPad = syms.length > 6 ? 0.36 : 0.42;
    const xCenters = [];
    for (let i = 0; i < syms.length; i++) {
      if (i === 0) xCenters.push(0);
      else xCenters.push(xCenters[i - 1] + radii[i - 1] + radii[i] + gapPad);
    }
    const minEdge = xCenters.length ? xCenters[0] - radii[0] : 0;
    const maxEdge = xCenters.length ? xCenters[xCenters.length - 1] + radii[radii.length - 1] : 0;
    const totalSpan = Math.max(4, maxEdge - minEdge);
    const centerShift = (minEdge + maxEdge) / 2;

    const ringMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x38bdf8 : 0x0284c7,
      roughness: 0.2,
      metalness: 0.7,
      transparent: true,
      opacity: 0.65,
    });
    const elObjects = [];
    syms.forEach((s, idx) => {
      const el = BY_SYM[s];
      const holder = new THREE.Group();
      holder.position.set(xCenters[idx] - centerShift, 0, 0);
      const rScale = radii[idx];
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: el.cat === 'halogen' ? 0x22c55e : el.cat === 'noble' ? 0xa78bfa : el.cat === 'alkali' ? 0xf97316 : el.cat === 'alkaline' ? 0xeab308 : 0x38bdf8,
        roughness: 0.18,
        metalness: el.cat === 'nonmetal' || el.cat === 'halogen' || el.cat === 'noble' ? 0.12 : 0.78,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(rScale, 36, 28), coreMat);
      sphere.castShadow = true;
      sphere.userData.pickInfo = {
        kind: 'element',
        title: `${el.sym} · ${lang === 'zh' ? el.zh : el.en}`,
        detail: lang === 'zh'
          ? `Z=${el.z} · 電子排布 ${el.shells.join(', ')} · 原子半徑 ~${el.atomicRadiusPm || '?'} pm`
          : `Z=${el.z} · Shells ${el.shells.join(', ')} · Radius ~${el.atomicRadiusPm || '?'} pm`,
      };
      holder.add(sphere);

      const nOuter = el.shells[el.shells.length - 1];
      const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(rScale + 0.15, 0.016, 12, 48), ringMat);
      outerTorus.rotation.x = Math.PI / 2.6;
      holder.add(outerTorus);

      const sprite = makeSpriteLabel(`${el.sym} (${nOuter}e⁻)`, {
        color: theme === 'dark' ? '#f8fafc' : '#0f172a',
        bg: theme === 'dark' ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.88)',
        border: theme === 'dark' ? 'rgba(56,189,248,0.6)' : 'rgba(2,132,199,0.55)',
        scale: syms.length > 6 ? 0.34 : 0.38,
      });
      sprite.position.set(0, rScale + 0.50, 0);
      holder.add(sprite);
      elObjects.push({ holder, outerTorus, idx });
      group.add(holder);
    });

    const aspect = Math.max(0.55, engine.camera.aspect || 1.2);
    const halfFovRad = THREE.MathUtils.degToRad((engine.camera.fov || 36) / 2);
    const halfHorizTan = Math.tan(halfFovRad) * aspect;
    const halfNeed = totalSpan * 0.5 + 0.78;
    const distZ = Math.min(28.5, Math.max(13.5, (halfNeed / halfHorizTan) * 1.14));
    const camY = 2.4 + Math.max(0, distZ - 13.5) * 0.12;
    engine.setContent(group, { pedestalY: -1.8, showPedestal: true });
    engine.flyTo([0, camY, distZ], [0, 0.15, 0]);
    return {
      update: ({ simTime }) => {
        for (const item of elObjects) {
          item.outerTorus.rotation.z = simTime * (0.8 + item.idx * 0.12);
        }
      },
      meta: { mode: 'trend', trendGroup, count: syms.length },
    };
  }

  // Single Bohr Atom / Ion Mode
  const el = BY_SYM[sym] || BY_SYM.Na;
  const isoData = ISOTOPES[el.sym];
  let massNo = el.massNo;
  let activeIso = null;
  if (isoData && isoData.iso.length) {
    if (isotopeIdx === null || isotopeIdx === undefined || !isoData.iso[isotopeIdx]) {
      activeIso = getMostAbundantIsotope(el.sym);
    } else {
      activeIso = isoData.iso[isotopeIdx];
    }
    massNo = activeIso.m;
  }
  const protons = el.z;
  const neutrons = Math.max(0, massNo - protons);

  // Determine exact shells for atom vs ion (preserving Pb -> Pb²⁺ 6 shells & accurate Z>20 ions!)
  const Z20_PLUS_IONS = {
    Pb: { tag: 'Pb²⁺', shells: [2, 8, 18, 32, 18, 2] }, // DSE 2016 1A Q20: STILL 6 occupied shells!
    Rb: { tag: 'Rb⁺', shells: [2, 8, 18, 8] },
    Sr: { tag: 'Sr²⁺', shells: [2, 8, 18, 8] },
    Cs: { tag: 'Cs⁺', shells: [2, 8, 18, 18, 8] },
    Ba: { tag: 'Ba²⁺', shells: [2, 8, 18, 18, 8] },
    Br: { tag: 'Br⁻', shells: [2, 8, 18, 8] },
    I: { tag: 'I⁻', shells: [2, 8, 18, 18, 8] },
    Zn: { tag: 'Zn²⁺', shells: [2, 8, 18] },
    Fe: { tag: 'Fe²⁺', shells: [2, 8, 14] },
    Cu: { tag: 'Cu²⁺', shells: [2, 8, 17] },
    Ag: { tag: 'Ag⁺', shells: [2, 8, 18, 18] },
  };
  let shells = [...el.shells];
  let ionTag = '';
  let ionWarning = null;
  if (showIon) {
    if (Z20_PLUS_IONS[el.sym]) {
      shells = [...Z20_PLUS_IONS[el.sym].shells];
      ionTag = Z20_PLUS_IONS[el.sym].tag;
    } else if (el.sym === 'H') {
      shells = [];
      ionTag = 'H⁺';
    } else if (el.sym === 'He' || el.hkGroup === '0') {
      ionTag = el.sym;
      ionWarning = lang === 'zh' ? '貴氣體極穩定，不易形成離子。' : 'Noble gas: stable duplet/octet.';
    } else if (['B', 'C', 'Si', 'Be'].includes(el.sym)) {
      ionTag = el.sym;
      ionWarning = lang === 'zh'
        ? `${el.sym} 通常形成共價鍵，不會形成簡單離子！`
        : `${el.sym} normally shares electrons covalently (no simple ion)!`;
    } else if ([1, 2, 13].includes(el.g) && el.z <= 20) {
      const charge = shells[shells.length - 1];
      shells = shells.slice(0, -1);
      ionTag = `${el.sym}${charge > 1 ? toSup(charge) : ''}⁺`;
    } else if ([15, 16, 17].includes(el.g) && el.z <= 20) {
      const need = 8 - shells[shells.length - 1];
      shells = [...shells.slice(0, -1), 8];
      ionTag = `${el.sym}${need > 1 ? toSup(need) : ''}⁻`;
    } else {
      ionTag = el.sym;
      ionWarning = lang === 'zh'
        ? `${el.sym}（Z>20）離子殼層模型未收錄，維持中性原子排布示意。`
        : `${el.sym} (Z>20) ion shells not modeled here; displaying neutral atom arrangement.`;
    }
  }

  const totalElectrons = shells.reduce((s, n) => s + n, 0);
  const chargeVal = protons - totalElectrons;

  // Nucleus InstancedMesh (exact for Z<=20; clean schematic cluster for Z>20)
  const isSchematicNucleus = protons > 20;
  const drawP = isSchematicNucleus ? 18 : protons;
  const drawN = isSchematicNucleus ? 20 : neutrons;
  const nucR = isSchematicNucleus ? 0.56 : 0.16 + Math.pow(Math.max(1, drawP + drawN), 1 / 3) * 0.145;
  const nucleonGeo = new THREE.SphereGeometry(isSchematicNucleus ? 0.14 : (protons === 1 && neutrons === 0 ? 0.24 : 0.135), 24, 18);

  const pMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x881337,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.15,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const nMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.32,
    metalness: 0.72,
  });

  const nucleusGroup = new THREE.Group();
  nucleusGroup.name = 'nucleus-cluster';
  const allPts = fibonacciPoints(drawP + drawN, nucR * 0.78);
  const pMesh = new THREE.InstancedMesh(nucleonGeo, pMat, Math.max(1, drawP));
  pMesh.castShadow = true;
  const nMesh = drawN > 0 ? new THREE.InstancedMesh(nucleonGeo, nMat, drawN) : null;
  if (nMesh) nMesh.castShadow = true;

  const dummy = new THREE.Object3D();
  let pi = 0, ni = 0;
  for (let i = 0; i < drawP + drawN; i++) {
    const placeProton = (pi < drawP && (i % 2 === 0 || ni >= drawN));
    dummy.position.copy(allPts[i]);
    dummy.updateMatrix();
    if (placeProton) {
      pMesh.setMatrixAt(pi++, dummy.matrix);
    } else if (nMesh && ni < drawN) {
      nMesh.setMatrixAt(ni++, dummy.matrix);
    }
  }
  pMesh.instanceMatrix.needsUpdate = true;
  nucleusGroup.add(pMesh);
  if (nMesh) {
    nMesh.instanceMatrix.needsUpdate = true;
    nucleusGroup.add(nMesh);
  }
  // Subtle halo core around nucleus
  const coreHalo = new THREE.Mesh(
    new THREE.SphereGeometry(nucR + 0.18, 28, 20),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: theme === 'dark' ? 0.12 : 0.08, depthWrite: false }),
  );
  nucleusGroup.add(coreHalo);
  nucleusGroup.userData.pickInfo = {
    kind: 'nucleus',
    title: `${toSup(massNo)}${toSub(protons)}${el.sym} ${lang === 'zh' ? '原子核' : 'Nucleus'}`,
    detail: isSchematicNucleus
      ? (lang === 'zh'
          ? `示意核團：實際含 ${protons} 質子 p⁺ 及 ${neutrons} 中子 n⁰（模型簡化繪製）`
          : `Schematic cluster: actual ${protons} p⁺ & ${neutrons} n⁰ (simplified 3D count)`)
      : (lang === 'zh'
          ? `精確數目：${protons} 質子 p⁺、${neutrons} 中子 n⁰（質量數 A=${massNo}）`
          : `Exact count: ${protons} p⁺, ${neutrons} n⁰ (Mass number A=${massNo})`),
  };
  group.add(nucleusGroup);

  // Shells & Electrons
  const shellGroups = [];
  const shellCount = shells.length;
  const maxVisualR = 3.2;
  const baseStep = shellCount > 0 ? Math.min(0.88, (maxVisualR - 0.85) / Math.max(1, shellCount)) : 0.8;
  const eGeo = new THREE.SphereGeometry(0.115, 22, 16);
  const eMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: theme === 'dark' ? 1.25 : 0.55,
    roughness: 0.15,
    metalness: 0.25,
  });
  const eOuterMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: theme === 'dark' ? 1.1 : 0.45,
    roughness: 0.15,
    metalness: 0.25,
  });

  shells.forEach((nElec, idx) => {
    const sGroup = new THREE.Group();
    sGroup.name = `electron-shell-${idx + 1}`;
    const r = Math.max(0.82, nucR + 0.55 + idx * baseStep);
    const isOuter = idx === shellCount - 1;
    const isPbShell6 = el.sym === 'Pb' && showIon && idx === 5;
    const torusMat = new THREE.MeshPhysicalMaterial({
      color: isPbShell6 ? 0xf59e0b : (isOuter ? (theme === 'dark' ? 0x38bdf8 : 0x0284c7) : (theme === 'dark' ? 0x64748b : 0x475569)),
      transparent: true,
      opacity: isOuter ? 0.65 : 0.36,
      roughness: 0.22,
      metalness: 0.45,
      emissive: isPbShell6 ? 0xf59e0b : 0x000000,
      emissiveIntensity: isPbShell6 ? 0.45 : 0,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, isOuter ? 0.024 : 0.015, 16, 96), torusMat);
    sGroup.add(ring);

    // Subtle glass Fresnel shell hint for outer shell only
    if (isOuter && !nucleusZoom) {
      const glassSphere = new THREE.Mesh(
        new THREE.SphereGeometry(r, 36, 26),
        new THREE.MeshPhysicalMaterial({
          color: isPbShell6 ? 0xfbbf24 : 0x38bdf8,
          transparent: true,
          opacity: theme === 'dark' ? 0.045 : 0.035,
          roughness: 0.08,
          depthWrite: false,
        }),
      );
      sGroup.add(glassSphere);
    }

    const ePivot = new THREE.Group();
    for (let k = 0; k < nElec; k++) {
      const ang = (k / nElec) * Math.PI * 2;
      const eMesh = new THREE.Mesh(eGeo, isOuter ? eOuterMat : eMat);
      eMesh.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0);
      eMesh.userData.pickInfo = {
        kind: 'electron',
        title: `${lang === 'zh' ? `第 ${idx + 1} 電子層` : `Shell ${idx + 1}`} (${nElec} e⁻)`,
        detail: isOuter
          ? (lang === 'zh' ? '最外層電子決定元素化學性質！' : 'Outermost electrons govern chemical properties!')
          : (lang === 'zh' ? '內層電子（已填滿或次外層）' : 'Inner shell electrons'),
      };
      ePivot.add(eMesh);
    }
    sGroup.add(ePivot);

    // Z-axis exploded-view displacement (keeps shells crisp & unclipped)
    const expOffset = (idx - (shellCount - 1) / 2) * explode * 1.15;
    sGroup.position.z = expOffset;
    if (!explode) {
      // Slight elegant orbital tilt so inner and outer rings read strongly in 3D
      sGroup.rotation.x = idx * 0.16;
      sGroup.rotation.y = idx * 0.22;
    }

    group.add(sGroup);
    shellGroups.push({ sGroup, ePivot, idx, speed: (shellCount - idx) * 0.34 + 0.35 });
  });

  // 3D-clamped labels (non-occluding edge leader lines)
  engine.setContent(group, { pedestalY: -3.15, showPedestal: !nucleusZoom });
  engine.labels.add(
    nucleusGroup,
    `${toSup(massNo)}${toSub(protons)}${el.sym}${isSchematicNucleus ? '*' : ''}`,
    {
      anchor: [0, nucR * 0.85, 0],
      note: `${protons}p⁺ · ${neutrons}n⁰`,
      accent: '#fb7185',
    },
  );
  if (shellGroups.length > 0) {
    const outer = shellGroups[shellGroups.length - 1];
    const outerR = Math.max(0.82, nucR + 0.55 + (shellGroups.length - 1) * baseStep);
    engine.labels.add(
      outer.sGroup,
      `${ionTag || el.sym} (${shells.join(', ')})`,
      {
        anchor: [outerR * 0.72, outerR * 0.68, 0],
        note: `${totalElectrons} e⁻ · ${shellCount} ${lang === 'zh' ? '層殼' : 'shells'}`,
        accent: '#facc15',
      },
    );
  }

  if (nucleusZoom) {
    engine.flyTo([0, 0.9, Math.max(2.9, nucR * 4.4)], [0, 0, 0]);
  } else {
    const dist = Math.max(7.6, shellCount * 1.45 + 4.4 + explode * 1.8);
    engine.flyTo([explode > 0.2 ? 4.6 : 0.8, 2.2, dist], [0, 0, 0]);
  }

  return {
    update: ({ simTime }) => {
      nucleusGroup.rotation.y = simTime * 0.28;
      nucleusGroup.rotation.x = Math.sin(simTime * 0.19) * 0.12;
      for (const sh of shellGroups) {
        sh.ePivot.rotation.z = simTime * sh.speed * (sh.idx % 2 === 0 ? 1 : -1);
      }
    },
    meta: {
      sym: el.sym,
      protons,
      neutrons,
      massNo,
      totalElectrons,
      chargeVal,
      shells,
      ionTag: ionTag || el.sym,
      ionWarning,
      isSchematicNucleus,
      activeIso,
      legend: [
        { color: '#e11d48', label: lang === 'zh' ? '質子 p⁺' : 'p⁺' },
        { color: '#94a3b8', label: lang === 'zh' ? '中子 n⁰' : 'n⁰' },
        { color: '#facc15', label: lang === 'zh' ? '最外層 e⁻' : 'valence e⁻' },
        { color: '#38bdf8', label: lang === 'zh' ? '內層 e⁻' : 'inner e⁻' },
      ],
    },
  };
}
