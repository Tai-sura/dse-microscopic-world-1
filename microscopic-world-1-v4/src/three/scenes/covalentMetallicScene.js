// Procedural 3D PBR Covalent/VSEPR Molecules (incl. CO), RMM (4-H CH₃COOH) & FCC Cu Metallic Lattice
// Fixes V3 bugs:
//  - True 3D VSEPR angles & translucent lone-pair lobes + dative arrows (N→H, O→H, F→B, O→C)
//  - CH₃COOH includes ALL 4 H atoms (including -OH hydrogen!)
//  - Cu metallic lattice is strictly electrically neutral: 16 Cu²⁺ (+32) + 32 delocalised e⁻ (−32)
//  - 3D Steel-and-Oak hammer shear for malleability & unified +RED / -BLUE voltage drift
import * as THREE from 'three';
import { COV_MOLS, RMM_CASES } from '../../chem/bondingData.js';
import {
  ELECTRODE_COLORS,
  buildCylinderBetween,
  buildDashedBox,
  makeSpriteLabel,
} from '../studioEngine.js';

function createHammerRig() {
  const rig = new THREE.Group();
  rig.name = 'lab-hammer';
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72, metalness: 0.05 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.92 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.35, 16), oakMat);
  handle.position.set(0, 1.15, 0);
  handle.castShadow = true;
  rig.add(handle);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.52), steelMat);
  head.position.set(0, 2.2, 0);
  head.castShadow = true;
  rig.add(head);
  return rig;
}

function buildMoleculeAssembly(atoms, bonds, { showLonePairs = true, showDative = true, theme = 'dark', lang = 'zh' } = {}) {
  const molGroup = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);
  const bondMat = new THREE.MeshStandardMaterial({
    color: theme === 'dark' ? 0xdbeafe : 0x475569,
    metalness: 0.78,
    roughness: 0.24,
  });
  const dativeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.65,
    metalness: 0.45,
    roughness: 0.22,
  });
  const lpMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: theme === 'dark' ? 0.24 : 0.18,
    roughness: 0.12,
    depthWrite: false,
  });

  atoms.forEach((a) => {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(a.r, 36, 26),
      new THREE.MeshPhysicalMaterial({
        color: a.col,
        roughness: 0.18,
        metalness: a.sym === 'C' ? 0.22 : 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      }),
    );
    sphere.position.set(a.x, a.y, a.z);
    sphere.castShadow = true;
    sphere.userData.pickInfo = {
      kind: 'atom',
      title: a.sym,
      detail: a.lp && a.lp.length
        ? `${lang === 'zh' ? '含' : 'Has'} ${a.lp.length} ${lang === 'zh' ? '對孤對電子' : 'lone pair(s)'}`
        : (lang === 'zh' ? '共價成鍵原子' : 'Covalently bonded atom'),
    };
    molGroup.add(sphere);

    // Lone-pair lobes + pair of glowing dots
    if (showLonePairs && Array.isArray(a.lp) && a.lp.length > 0) {
      for (const lpPos of a.lp) {
        const dir = new THREE.Vector3(...lpPos).sub(new THREE.Vector3(a.x, a.y, a.z));
        if (dir.lengthSq() < 0.001) dir.set(0, 1, 0);
        const unit = dir.clone().normalize();
        const lobePos = new THREE.Vector3(a.x, a.y, a.z).addScaledVector(unit, a.r + 0.34);
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), lpMat);
        lobe.scale.set(0.85, 1.35, 0.85);
        lobe.position.copy(lobePos);
        lobe.quaternion.setFromUnitVectors(up, unit);
        molGroup.add(lobe);

        let side = new THREE.Vector3(0, 0, 1).cross(unit);
        if (side.lengthSq() < 0.01) side = new THREE.Vector3(1, 0, 0).cross(unit);
        side.normalize();
        const dotMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0ea5e9, emissiveIntensity: 0.9 });
        for (const sgn of [-1, 1]) {
          const dMesh = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), dotMat);
          dMesh.position.copy(lobePos).addScaledVector(side, sgn * 0.09);
          molGroup.add(dMesh);
        }
      }
    }
  });

  bonds.forEach((b) => {
    const a1 = atoms[b.a];
    const a2 = atoms[b.b];
    const va = new THREE.Vector3(a1.x, a1.y, a1.z);
    const vb = new THREE.Vector3(a2.x, a2.y, a2.z);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const unit = dir.clone().normalize();
    let perp = new THREE.Vector3(0, 0, 1).cross(unit);
    if (perp.lengthSq() < 0.01) perp = new THREE.Vector3(0, 1, 0).cross(unit);
    perp.normalize();

    if (b.dative && showDative) {
      const start = va.clone().addScaledVector(unit, a1.r * 0.82);
      const end = vb.clone().addScaledVector(unit, -a2.r * 0.88);
      const tipStart = end.clone().addScaledVector(unit, -0.22);
      molGroup.add(buildCylinderBetween(start, tipStart, 0.058, dativeMat));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.25, 18), dativeMat);
      cone.position.copy(tipStart).addScaledVector(unit, 0.11);
      cone.quaternion.setFromUnitVectors(up, unit);
      molGroup.add(cone);
      return;
    }

    if (b.dativeLast && b.order === 3 && showDative) {
      // CO (:C≡O:): 2 normal covalent bonds + 1 golden dative bond pointing O → C!
      molGroup.add(buildCylinderBetween(va.clone().addScaledVector(perp, -0.14), vb.clone().addScaledVector(perp, -0.14), 0.052, bondMat));
      molGroup.add(buildCylinderBetween(va, vb, 0.052, bondMat));
      const negUnit = unit.clone().negate(); // points O (b) -> C (a)
      const start = vb.clone().addScaledVector(perp, 0.15).addScaledVector(negUnit, a2.r * 0.72);
      const end = va.clone().addScaledVector(perp, 0.15).addScaledVector(negUnit, -a1.r * 0.82);
      const tipStart = end.clone().addScaledVector(negUnit, -0.2);
      molGroup.add(buildCylinderBetween(start, tipStart, 0.048, dativeMat));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 16), dativeMat);
      cone.position.copy(tipStart).addScaledVector(negUnit, 0.1);
      cone.quaternion.setFromUnitVectors(up, negUnit);
      molGroup.add(cone);
      return;
    }

    const offs = b.order === 2 ? [-0.095, 0.095] : b.order === 3 ? [-0.14, 0, 0.14] : [0];
    for (const off of offs) {
      molGroup.add(buildCylinderBetween(
        va.clone().addScaledVector(perp, off),
        vb.clone().addScaledVector(perp, off),
        b.order >= 2 ? 0.052 : 0.078,
        bondMat,
      ));
    }
  });

  return molGroup;
}

export function buildCovalentMetallicScene(engine, opts = {}) {
  const {
    sub = 'covalent',
    molKey = 'H2O',
    rmmKey = 'CH3COOH',
    showLonePairs = true,
    showDative = true,
    voltage = 0.65,
    hammer = false,
    lang = 'zh',
    theme = 'dark',
  } = opts;

  const group = new THREE.Group();
  group.name = `cm-${sub}`;

  // ───────── SUB-MODE 1: VSEPR Covalent / Dative Molecules (ALL 14) ─────────
  if (sub === 'covalent') {
    const mol = COV_MOLS[molKey] || COV_MOLS.H2O;
    const assembly = buildMoleculeAssembly(mol.atoms, mol.bonds, { showLonePairs, showDative, theme, lang });
    group.add(assembly);

    if (mol.charge) {
      const box = buildDashedBox(2.55, 2.55, 2.55, 0x38bdf8, 0.35);
      group.add(box);
      const cTag = makeSpriteLabel(mol.charge, {
        color: '#fef08a', bg: 'rgba(15,23,42,0.88)', border: '#facc15', scale: 0.30,
      });
      cTag.position.set(1.65, 1.52, 0);
      group.add(cTag);
    }

    const covLegend = [];
    if (showLonePairs && mol.atoms.some((a) => a.lp && a.lp.length > 0)) {
      covLegend.push({ color: '#38bdf8', label: lang === 'zh' ? '孤對電子' : 'Lone pair' });
    }
    if (showDative && mol.bonds.some((b) => b.dative || b.dativeLast)) {
      covLegend.push({ color: '#facc15', label: lang === 'zh' ? '配位共價鍵' : 'Dative bond' });
    }

    engine.setContent(group, { pedestalY: -1.95 });
    engine.labels.add(assembly, `${mol.formula}`, {
      anchor: [0, 0.42, 0],
      note: lang === 'zh' ? mol.shapeZh : mol.shapeEn,
      accent: mol.isDative ? '#facc15' : '#38bdf8',
    });
    engine.flyTo([0.9, 1.8, 6.4], [0, 0, 0]);
    return {
      update: ({ simTime }) => {
        assembly.rotation.y = simTime * 0.25;
      },
      meta: { sub, mol, legend: covLegend },
    };
  }

  // ───────── SUB-MODE 2: RMM & Formula Mass (incl. 4-H CH₃COOH!) ─────────
  if (sub === 'rmm') {
    const rc = RMM_CASES.find((x) => x.key === rmmKey) || RMM_CASES[0];
    let assembly;
    if (rc.atoms) {
      assembly = buildMoleculeAssembly(rc.atoms, rc.bonds, { showLonePairs: false, showDative: false, theme, lang });
    } else {
      assembly = new THREE.Group();
      const catCount = rc.ratio.catN;
      const anCount = rc.ratio.anN;
      for (let i = 0; i < catCount; i++) {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 28, 22),
          new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.2, clearcoat: 0.8 }),
        );
        s.position.set(-1.3, (i - (catCount - 1) / 2) * 1.2, 0);
        assembly.add(s);
      }
      for (let j = 0; j < anCount; j++) {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.56, 28, 22),
          new THREE.MeshPhysicalMaterial({ color: 0xf97316, metalness: 0.12, roughness: 0.22, clearcoat: 0.75 }),
        );
        s.position.set(0.95, (j - (anCount - 1) / 2) * 1.25, 0);
        assembly.add(s);
      }
      if (rc.ratio.waters) {
        for (let w = 0; w < rc.ratio.waters; w++) {
          const wg = new THREE.Group();
          wg.position.set(2.4, (w - 1) * 1.15, 0.2);
          const o = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
          const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
          const h2 = h1.clone();
          h1.position.set(-0.24, -0.15, 0);
          h2.position.set(0.24, -0.15, 0);
          wg.add(o, h1, h2);
          assembly.add(wg);
        }
      }
    }
    group.add(assembly);
    engine.setContent(group, { pedestalY: -2.05 });
    engine.labels.add(assembly, `${rc.formula} = ${rc.value.toFixed(1)}`, {
      anchor: [0, 0.65, 0],
      note: rc.kind === 'rmm'
        ? (lang === 'zh' ? '相對分子質量 (無單位)' : 'RMM (unitless)')
        : (lang === 'zh' ? '式量 (無單位)' : 'Formula mass (unitless)'),
      accent: '#22c55e',
    });
    engine.flyTo([0.6, 1.7, 7.6], [0.2, 0, 0]);
    return {
      update: ({ simTime }) => {
        assembly.rotation.y = simTime * 0.22;
      },
      meta: { sub, rc, hCount: rc.atoms ? rc.atoms.filter((a) => a.sym === 'H').length : 0, legend: [] },
    };
  }

  // ───────── SUB-MODE 3: FCC Copper Metallic Lattice (Strictly Neutral!) ─────────
  // EXACT CHARGE BALANCE: 16 Cu²⁺ (+32) + 32 delocalised e⁻ (−32) = 0 net charge!
  const cationCount = 16;
  const electronCount = 32;
  const cuMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97736, // authentic brushed warm copper (matching 3D-Motor copper!)
    metalness: 0.9,
    roughness: 0.22,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });
  const cuGeo = new THREE.SphereGeometry(0.46, 32, 24);
  const topLayer = new THREE.Group();
  topLayer.name = 'cu-top-layer';
  const botLayer = new THREE.Group();
  botLayer.name = 'cu-bottom-layer';

  const gap = 1.28;
  for (let row = 0; row < 2; row++) {
    for (let ix = 0; ix < 4; ix++) {
      for (let iz = 0; iz < 2; iz++) {
        const mesh = new THREE.Mesh(cuGeo, cuMat);
        mesh.position.set(
          (ix - 1.5) * gap + (row === 1 ? gap * 0.28 : 0),
          (row - 0.5) * 1.12,
          (iz - 0.5) * gap,
        );
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.pickInfo = {
          kind: 'cation',
          title: 'Cu²⁺',
          detail: lang === 'zh'
            ? '正金屬離子（共 16 粒 Cu²⁺ = +32）；與 32 粒離域電子 (−32) 達電中性。'
            : 'Positive metal ion (16 Cu²⁺ = +32); balanced by 32 delocalised e⁻ (−32).',
        };
        if (row === 1) topLayer.add(mesh);
        else botLayer.add(mesh);
      }
    }
  }
  group.add(botLayer, topLayer);

  // Delocalised e⁻ sea (InstancedMesh, decoupled drift driven by pulseTime!)
  const eGeo = new THREE.SphereGeometry(0.095, 16, 12);
  const eMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: theme === 'dark' ? 1.4 : 0.75,
    roughness: 0.12,
  });
  const eMesh = new THREE.InstancedMesh(eGeo, eMat, electronCount);
  const eSeeds = Array.from({ length: electronCount }, (_, i) => ({
    x: -2.4 + (i / electronCount) * 4.8,
    y: -1.1 + ((i * 37) % 100) / 100 * 2.2,
    z: -1.0 + ((i * 53) % 100) / 100 * 2.0,
    phase: i * 0.71,
  }));
  group.add(eMesh);

  // Unified electrodes (+ RED right / - BLUE left -> e⁻ drift left-to-right towards +!)
  const leftNeg = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.5, 2.6),
    new THREE.MeshStandardMaterial({ color: ELECTRODE_COLORS.cathode, transparent: true, opacity: 0.36 }),
  );
  leftNeg.position.set(-3.35, 0, 0);
  const rightPos = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.5, 2.6),
    new THREE.MeshStandardMaterial({ color: ELECTRODE_COLORS.anode, transparent: true, opacity: 0.36 }),
  );
  rightPos.position.set(3.35, 0, 0);
  group.add(leftNeg, rightPos);

  const lTag = makeSpriteLabel('−', { color: '#fff', bg: 'rgba(37,99,235,0.88)', border: '#93c5fd', scale: 0.42 });
  lTag.position.set(-3.35, 1.62, 0);
  const rTag = makeSpriteLabel('+', { color: '#fff', bg: 'rgba(220,38,38,0.88)', border: '#fca5a5', scale: 0.42 });
  rTag.position.set(3.35, 1.62, 0);
  group.add(lTag, rTag);

  // 3D Steel-and-Oak Lab Hammer for malleability shear demo
  const hammerRig = createHammerRig();
  hammerRig.position.set(-3.2, 0.55, 0);
  hammerRig.rotation.z = Math.PI * 0.32;
  hammerRig.visible = hammer;
  group.add(hammerRig);

  const metallicLegend = [
    { color: '#d97736', label: 'Cu²⁺' },
    { color: '#38bdf8', label: lang === 'zh' ? '離域 e⁻' : 'deloc. e⁻' },
    { color: '#ef4444', label: lang === 'zh' ? '+ 正極' : '+ Anode' },
    { color: '#3b82f6', label: lang === 'zh' ? '− 負極' : '− Cathode' },
  ];

  engine.setContent(group, { pedestalY: -1.85 });
  engine.labels.add(topLayer, lang === 'zh' ? '16 粒 Cu²⁺ (+32)' : '16 Cu²⁺ (+32)', {
    anchor: [1.4, 0.85, 0],
    note: lang === 'zh' ? '雙層切片 · 電中性' : '2-layer slab · neutral',
    accent: '#f59e0b',
  });
  engine.labels.add(botLayer, lang === 'zh' ? '32 粒離域電子 (−32)' : '32 delocalised e⁻ (−32)', {
    anchor: [-1.4, -0.75, 0],
    note: lang === 'zh' ? '淨電荷 = 0' : 'Net charge = 0',
    accent: '#38bdf8',
  });
  engine.flyTo([2.2, 2.8, 10.4], [0, 0, 0]);

  const dummy = new THREE.Object3D();
  return {
    update: ({ simTime, pulseTime }) => {
      // Drift e⁻ towards + RED anode (left -> right) when voltage > 0
      const driftSpeed = voltage * 1.45;
      for (let i = 0; i < electronCount; i++) {
        const s = eSeeds[i];
        const rawX = s.x + pulseTime * driftSpeed;
        const wrappedX = -2.85 + (((rawX + 2.85) % 5.7) + 5.7) % 5.7;
        const bobY = s.y + Math.sin(pulseTime * 2.2 + s.phase) * 0.16;
        const bobZ = s.z + Math.cos(pulseTime * 1.9 + s.phase) * 0.14;
        dummy.position.set(wrappedX, bobY, bobZ);
        dummy.updateMatrix();
        eMesh.setMatrixAt(i, dummy.matrix);
      }
      eMesh.instanceMatrix.needsUpdate = true;

      if (hammer) {
        const cyc = (simTime * 0.85) % 2;
        const hit = cyc < 1 ? Math.sin(cyc * Math.PI) : 0;
        hammerRig.rotation.z = Math.PI * 0.34 - hit * 0.56;
        topLayer.position.x = 0.68 * Math.min(1, hit * 1.35);
      } else {
        topLayer.position.x = 0;
      }
    },
    meta: { sub, cationCount, electronCount, netCharge: cationCount * 2 - electronCount, legend: metallicLegend },
  };
}
