// Procedural 3D PBR Ionic Transfer, All 11 Polyatomic Ions & Ion Migration Scene
// Global electrode standard: + Anode = RED (#ef4444), - Cathode = BLUE (#3b82f6)
import * as THREE from 'three';
import {
  NAMING_ANIONS,
  NAMING_CATIONS,
  POLYATOMIC_IONS,
} from '../../chem/bondingData.js';
import {
  buildPolyFormula,
  computeIonicPair,
  getMigrationState,
  toSup,
} from '../../chem/chemSolver.js';
import {
  ELECTRODE_COLORS,
  buildCylinderBetween,
  buildDashedLine,
  makeSpriteLabel,
} from '../studioEngine.js';

function addBondSet(parent, atoms, bonds, theme) {
  const bondMat = new THREE.MeshStandardMaterial({
    color: theme === 'dark' ? 0xcbd5e1 : 0x475569,
    metalness: 0.72,
    roughness: 0.28,
  });
  const dativeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.55,
    roughness: 0.25,
  });
  const up = new THREE.Vector3(0, 1, 0);

  for (const b of bonds) {
    const a1 = atoms[b.a];
    const a2 = atoms[b.b];
    const va = new THREE.Vector3(a1.x, a1.y, a1.z);
    const vb = new THREE.Vector3(a2.x, a2.y, a2.z);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const unit = dir.clone().normalize();
    let perp = new THREE.Vector3(0, 0, 1).cross(unit);
    if (perp.lengthSq() < 0.01) perp = new THREE.Vector3(0, 1, 0).cross(unit);
    perp.normalize();

    if (b.dative) {
      const start = va.clone().addScaledVector(unit, a1.r * 0.85);
      const end = vb.clone().addScaledVector(unit, -a2.r * 0.88);
      const tipStart = end.clone().addScaledVector(unit, -0.22);
      parent.add(buildCylinderBetween(start, tipStart, 0.055, dativeMat));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 18), dativeMat);
      cone.position.copy(tipStart).addScaledVector(unit, 0.11);
      cone.quaternion.setFromUnitVectors(up, unit);
      parent.add(cone);
      continue;
    }

    const offs = b.order === 2 ? [-0.09, 0.09] : b.order === 3 ? [-0.12, 0, 0.12] : [0];
    for (const off of offs) {
      const pa = va.clone().addScaledVector(perp, off);
      const pb = vb.clone().addScaledVector(perp, off);
      parent.add(buildCylinderBetween(pa, pb, b.order >= 2 ? 0.05 : 0.072, bondMat));
    }
  }
}

export function buildIonicScene(engine, opts = {}) {
  const {
    sub = 'transfer',
    metalSym = 'Na',
    nonMetalSym = 'Cl',
    transferred = false,
    transferProgress = null,
    allShells = false,
    cationKey = 'K',
    anionKey = 'Cr2O7',
    migExp = 'KMnO4',
    ethanol = false,
    reversed = false,
    lang = 'zh',
    theme = 'dark',
  } = opts;

  const group = new THREE.Group();
  group.name = `ionic-${sub}`;

  // ───────── SUB-MODE 1: Electron Transfer ─────────
  if (sub === 'transfer') {
    const p = typeof transferProgress === 'number'
      ? THREE.MathUtils.clamp(transferProgress, 0, 1)
      : (transferred ? 1 : 0);
    const isIonic = p >= 0.98;
    const pair = computeIonicPair(metalSym, nonMetalSym);
    if (!pair) {
      const warnSprite = makeSpriteLabel(
        lang === 'zh' ? '此組合不形成簡單離子鍵 (請選 I/II/III 族金屬配 V/VI/VII 族)' : 'Select Group I/II/III metal (Z≤20, not Be/B) + V/VI/VII non-metal',
        { color: '#fef08a', bg: 'rgba(120,53,15,0.85)', border: '#f59e0b', scale: 0.45 },
      );
      group.add(warnSprite);
      engine.setContent(group, { pedestalY: -2.2 });
      engine.flyTo([0, 1.5, 8], [0, 0, 0]);
      return { update: () => {}, meta: { sub, pair: null } };
    }

    const total = pair.nM + pair.nNM;
    const spacing = allShells ? (total > 3 ? 3.1 : 3.65) : (total > 3 ? 2.55 : 3.1);
    const ions = [];
    const arcs = [];
    const eSources = [];
    const eTargets = [];

    // Place cations left, anions right
    const placements = [];
    for (let i = 0; i < pair.nM; i++) {
      const y = (i - (pair.nM - 1) / 2) * (allShells ? 2.15 : 1.9);
      placements.push({ kind: 'cat', x: -spacing * 0.58, y, z: 0 });
    }
    for (let j = 0; j < pair.nNM; j++) {
      const y = (j - (pair.nNM - 1) / 2) * (allShells ? 2.0 : 1.75);
      placements.push({ kind: 'an', x: spacing * 0.58, y, z: 0 });
    }

    // Visual radius smoothly interpolates r(parent) -> r(ion) enforcing cation shrink / anion expand
    const pmScale = 0.0044;
    const catPm = THREE.MathUtils.lerp(pair.m.atomicRadiusPm, pair.mIonRadiusPm, p);
    const anPm = THREE.MathUtils.lerp(pair.nm.atomicRadiusPm, pair.nmIonRadiusPm, p);
    const catR = THREE.MathUtils.clamp(catPm * pmScale, 0.36, 0.86);
    const anR = THREE.MathUtils.clamp(anPm * pmScale, 0.42, 0.94);

    const catMat = new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      metalness: THREE.MathUtils.lerp(0.78, 0.2, p),
      roughness: THREE.MathUtils.lerp(0.22, 0.18, p),
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });
    const anMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      metalness: 0.08,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });
    const eMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.15,
    });
    const anElectronMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });
    const eGeo = new THREE.SphereGeometry(0.09, 18, 14);
    const shellMat = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0x94a3b8 : 0x475569,
      transparent: true,
      opacity: 0.52,
    });
    const innerShellMat = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0x64748b : 0x64748b,
      transparent: true,
      opacity: 0.42,
    });
    const outerFadeMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: Math.max(0, 0.55 * (1 - p)),
    });
    const slotRingMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: Math.max(0, 0.65 * (1 - p / 0.92)),
    });
    const slotGeo = new THREE.TorusGeometry(0.115, 0.016, 10, 24);

    // Textbook N/E/S/W cardinal paired slots for non-metal outermost octet
    const getOuterSlots = (cNM) => {
      const N = Math.PI / 2;
      const E = 0;
      const S = -Math.PI / 2;
      const W = Math.PI;
      const pairAngs = (a) => [a - 0.13, a + 0.13];
      const groups = [];
      if (cNM === 1) {
        groups.push({ angs: pairAngs(N), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(E), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(S), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(W), kinds: ['x', 'slot'] });
      } else if (cNM === 2) {
        groups.push({ angs: pairAngs(N), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(S), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(W), kinds: ['x', 'slot'] });
        groups.push({ angs: pairAngs(E), kinds: ['x', 'slot'] });
      } else {
        groups.push({ angs: pairAngs(E), kinds: ['x', 'x'] });
        groups.push({ angs: pairAngs(N), kinds: ['x', 'slot'] });
        groups.push({ angs: pairAngs(W), kinds: ['x', 'slot'] });
        groups.push({ angs: pairAngs(S), kinds: ['x', 'slot'] });
      }
      return groups;
    };

    const addInnerShells = (holder, shellsArr, baseR, maxOuterOffset, eColorMat) => {
      const nIn = shellsArr.length;
      if (nIn <= 0) return null;
      const pivot = new THREE.Group();
      shellsArr.forEach((cnt, sIdx) => {
        const r = nIn === 1
          ? baseR + maxOuterOffset * 0.55
          : baseR + 0.14 + (sIdx / (nIn - 1)) * (maxOuterOffset - 0.24);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 10, 48), innerShellMat);
        holder.add(ring);
        const eSmallGeo = new THREE.SphereGeometry(0.068, 14, 10);
        for (let k = 0; k < cnt; k++) {
          const ang = (sIdx === 0 && cnt === 2)
            ? (Math.PI / 2 + (k === 0 ? -0.15 : 0.15))
            : (Math.PI / 2 + (k / cnt) * Math.PI * 2);
          const em = new THREE.Mesh(eSmallGeo, eColorMat);
          em.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0);
          pivot.add(em);
        }
      });
      holder.add(pivot);
      return pivot;
    };

    placements.forEach((pl, idx) => {
      const holder = new THREE.Group();
      holder.position.set(pl.x, pl.y, pl.z);
      const isCat = pl.kind === 'cat';
      const r = isCat ? catR : anR;
      const body = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 26), isCat ? catMat : anMat);
      body.castShadow = true;
      const activeShells = isCat
        ? (isIonic ? pair.mIonShells : pair.m.shells)
        : (isIonic ? pair.nmIonShells : pair.nm.shells);
      const ionSym = isCat
        ? (isIonic ? `${pair.m.sym}${pair.mChargeDisp}` : pair.m.sym)
        : (isIonic ? `${pair.nm.sym}${pair.nmChargeDisp}` : pair.nm.sym);
      const pmVal = Math.round(isCat ? catPm : anPm);
      body.userData.pickInfo = {
        kind: 'ion',
        title: `${ionSym} (${activeShells.join(', ')})`,
        detail: `${lang === 'zh' ? '半徑' : 'Radius'} ≈ ${pmVal} pm · ${lang === 'zh' ? '電子排布' : 'Shells'}: ${activeShells.join(', ')}`,
      };
      holder.add(body);

      const outerOffset = allShells ? 0.56 : 0.34;
      const outerR = r + outerOffset;
      let innerPivot = null;

      if (isCat) {
        if (allShells) {
          innerPivot = addInnerShells(holder, pair.mIonShells, r, outerOffset - 0.08, eMat);
        }
        // Metal's old outermost shell ring fades out as p -> 1 and is COMPLETELY GONE at p >= 0.96!
        // ZERO static electrons placed on it — the exact cM electrons sit in eSources and travel along arcs!
        if (p < 0.96) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(outerR, 0.017, 12, 56), outerFadeMat);
          holder.add(ring);
        }
        const mAngs = pair.cM === 1 ? [0] : (pair.cM === 2 ? [-0.55, 0.55] : [-0.85, 0, 0.85]);
        for (const ang of mAngs) {
          eSources.push(new THREE.Vector3(
            pl.x + Math.cos(ang) * outerR,
            pl.y + Math.sin(ang) * outerR,
            pl.z,
          ));
        }
      } else {
        if (allShells) {
          innerPivot = addInnerShells(holder, pair.nm.shells.slice(0, -1), r, outerOffset - 0.08, anElectronMat);
        }
        const ring = new THREE.Mesh(new THREE.TorusGeometry(outerR, 0.017, 12, 56), shellMat);
        holder.add(ring);
        // Exact 4 cardinal pairs: (8 - cNM) blue electrons + cNM vacant target slots for incoming yellow electrons!
        const slotGroups = getOuterSlots(pair.cNM);
        for (const g of slotGroups) {
          g.kinds.forEach((kind, ki) => {
            const ang = g.angs[ki];
            const lx = Math.cos(ang) * outerR;
            const ly = Math.sin(ang) * outerR;
            if (kind === 'x') {
              const em = new THREE.Mesh(eGeo, anElectronMat);
              em.position.set(lx, ly, 0);
              holder.add(em);
            } else {
              eTargets.push(new THREE.Vector3(pl.x + lx, pl.y + ly, pl.z));
              if (p < 0.90) {
                const slotMarker = new THREE.Mesh(slotGeo, slotRingMat);
                slotMarker.position.set(lx, ly, 0.01);
                holder.add(slotMarker);
              }
            }
          });
        }
      }

      // Qualitative HKDSE-friendly 3D sprite labels (exact pm kept in pickInfo & sidebar)
      const labelText = isCat
        ? (isIonic
          ? `${ionSym} · ${lang === 'zh' ? '失層縮細' : 'smaller'}`
          : `${pair.m.sym} (${pair.m.shells.join(',')})`)
        : (isIonic
          ? `${ionSym} · ${lang === 'zh' ? '得電子變大' : 'larger'}`
          : `${pair.nm.sym} (${pair.nm.shells.join(',')})`);
      const sp = makeSpriteLabel(labelText, {
        color: '#f8fafc',
        bg: isCat ? 'rgba(154,52,18,0.88)' : 'rgba(6,95,70,0.88)',
        border: isCat ? '#fb923c' : '#34d399',
        scale: 0.36,
        maxWidth: 3.1,
      });
      const labelY = isCat && isIonic && !allShells ? r + 0.44 : outerR + 0.36;
      sp.position.set(0, labelY, 0);
      holder.add(sp);
      group.add(holder);
      ions.push({ holder, innerPivot, idx });
    });

    // Strict 1-to-1 electron transfer Bezier arcs (exact nM × cM === nNM × cNM electrons!)
    const totalE = Math.min(eSources.length, eTargets.length);
    for (let k = 0; k < totalE; k++) {
      const start = eSources[k];
      const end = eTargets[k];
      const midY = (start.y + end.y) / 2;
      const arcLift = Math.abs(end.y - start.y) < 0.3 ? (k % 2 === 0 ? 1.35 : -1.25) : (k % 2 === 0 ? 0.95 : -0.95);
      const ctrl = new THREE.Vector3((start.x + end.x) / 2, midY + arcLift, 0.25 * (k % 2 === 0 ? 1 : -1));
      const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);

      // Subtle dashed arc guide (never a glowing solid duplicate!)
      const guidePts = curve.getPoints(28);
      const guideGeo = new THREE.BufferGeometry().setFromPoints(guidePts);
      const guideMat = new THREE.LineDashedMaterial({
        color: isIonic ? 0x38bdf8 : 0xfacc15,
        dashSize: 0.14,
        gapSize: 0.1,
        transparent: true,
        opacity: isIonic ? 0.28 : 0.62,
      });
      const guideLine = new THREE.Line(guideGeo, guideMat);
      guideLine.computeLineDistances();
      group.add(guideLine);

      // Single conserved yellow electron packet: sits on metal at p=0, travels arc at 0<p<1, lands in exact vacant slot at p=1!
      const packet = new THREE.Mesh(eGeo, eMat);
      packet.position.copy(curve.getPoint(p));
      group.add(packet);
      arcs.push({ curve, packet });
    }

    // Electrostatic attraction dashed line(s) between cation and anion once transferred
    if (isIonic) {
      const catPlacements = placements.filter((pl) => pl.kind === 'cat');
      const anPlacements = placements.filter((pl) => pl.kind === 'an');
      const linkCount = Math.min(catPlacements.length, anPlacements.length);
      for (let li = 0; li < linkCount; li++) {
        group.add(buildDashedLine(
          new THREE.Vector3(catPlacements[li].x + catR, catPlacements[li].y, 0),
          new THREE.Vector3(anPlacements[li].x - anR, anPlacements[li].y, 0),
          0xf43f5e, 0.16, 0.1, 0.85,
        ));
      }
    }

    engine.setContent(group, { pedestalY: -Math.max(2.25, total * 0.55 + 1.0) });
    engine.flyTo([0, 1.5, Math.max(8.2, total * 1.45 + 4.8 + (allShells ? 0.8 : 0))], [0, 0, 0]);
    const legend = [
      { color: '#f97316', label: isIonic ? `${pair.m.sym}${pair.mChargeDisp}` : pair.m.sym },
      { color: '#10b981', label: isIonic ? `${pair.nm.sym}${pair.nmChargeDisp}` : pair.nm.sym },
      { color: '#facc15', label: lang === 'zh' ? '轉移電子 e⁻' : 'transferred e⁻' },
      { color: '#38bdf8', label: lang === 'zh' ? '非金屬原有 e⁻' : 'non-metal e⁻' },
    ];
    return {
      update: ({ simTime, pulseTime }) => {
        for (const it of ions) {
          if (it.innerPivot) it.innerPivot.rotation.z = simTime * (0.28 + it.idx * 0.04);
        }
        // Subtle glow pulse on transferred electrons while keeping exact 1-to-1 positions
        const glow = 1.05 + 0.25 * (0.5 + 0.5 * Math.sin(pulseTime * 3.0));
        eMat.emissiveIntensity = glow;
        for (const a of arcs) {
          a.packet.position.copy(a.curve.getPoint(p));
        }
      },
      meta: { sub, pair, transferred: isIonic, transferProgress: p, allShells, legend },
    };
  }

  // ───────── SUB-MODE 2: Ionic Naming & 3D Ion Showcase (10 Polyatomic + 3 Monatomic Anions) ─────────
  if (sub === 'naming') {
    const cat = NAMING_CATIONS.find((x) => x.key === cationKey) || NAMING_CATIONS[1];
    const an = NAMING_ANIONS.find((x) => x.key === anionKey) || NAMING_ANIONS.find((x) => x.key === 'Cr2O7') || NAMING_ANIONS[0];
    const formulaRes = buildPolyFormula(cat, an);
    const polyDef = an.poly !== false ? (POLYATOMIC_IONS[an.ionKey || an.key] || null) : null;

    const buildIonMesh = (def, posX) => {
      const holder = new THREE.Group();
      holder.position.set(posX, 0.1, 0);
      for (const a of def.atoms) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(a.r, 32, 24),
          new THREE.MeshPhysicalMaterial({
            color: a.col,
            roughness: 0.18,
            metalness: ['Cr', 'Mn'].includes(a.sym) ? 0.6 : 0.12,
            clearcoat: 0.85,
            clearcoatRoughness: 0.12,
          }),
        );
        m.position.set(a.x, a.y, a.z);
        m.castShadow = true;
        m.userData.pickInfo = {
          kind: 'atom',
          title: `${a.sym} (${def.sym})`,
          detail: `${lang === 'zh' ? `${def.nameZh} · 正確多原子離子幾何` : `${def.nameEn} · exact 3D ion geometry`}${(lang === 'zh' ? def.noteZh : def.noteEn) ? ` · ${lang === 'zh' ? def.noteZh : def.noteEn}` : ''}`,
        };
        holder.add(m);
        const symTag = makeSpriteLabel(a.sym, {
          color: a.sym === 'H' ? '#0f172a' : '#f8fafc',
          bg: a.sym === 'H' ? 'rgba(241,245,249,0.88)' : 'rgba(15,23,42,0.75)',
          border: a.col,
          scale: 0.25,
        });
        symTag.position.set(a.x, a.y, a.z + a.r + 0.12);
        holder.add(symTag);
      }
      addBondSet(holder, def.atoms, def.bonds, theme);
      return holder;
    };

    let anionGroup;
    let anHex = '#22c55e';
    let anLabel = an.disp;
    let anNote = '';
    if (polyDef) {
      anionGroup = buildIonMesh(polyDef, 1.35);
      const anRepAtom = polyDef.atoms.find((a) => a.sym !== 'O' && a.sym !== 'H') || polyDef.atoms[0];
      anHex = anRepAtom ? anRepAtom.col : '#f97316';
      anLabel = polyDef.sym;
      anNote = `${lang === 'zh' ? polyDef.nameZh : polyDef.nameEn} (${polyDef.atoms.length} ${lang === 'zh' ? '原子' : 'atoms'})`;
    } else {
      const monoCols = { Cl: 0x22c55e, F: 0x4ade80, O: 0xef4444 };
      const col = monoCols[an.key] ?? 0x10b981;
      anHex = `#${col.toString(16).padStart(6, '0')}`;
      anionGroup = new THREE.Group();
      anionGroup.position.set(1.35, 0.1, 0);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 36, 26),
        new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.1, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
      );
      sphere.castShadow = true;
      sphere.userData.pickInfo = {
        kind: 'ion',
        title: an.disp,
        detail: `${lang === 'zh' ? an.nameZh : an.nameEn} · ${lang === 'zh' ? '單原子陰離子 (-ide)' : 'Monatomic anion (-ide)'}`,
      };
      anionGroup.add(sphere);
      const symTag = makeSpriteLabel(an.disp, {
        color: '#f8fafc',
        bg: 'rgba(15,23,42,0.78)',
        border: anHex,
        scale: 0.28,
      });
      symTag.position.set(0, 0, 0.80);
      anionGroup.add(symTag);
      anNote = `${lang === 'zh' ? an.nameZh : an.nameEn} (${lang === 'zh' ? '單原子陰離子' : 'monatomic anion'})`;
    }
    group.add(anionGroup);

    let cationGroup;
    let catHex = '#3b82f6';
    if (cat.key === 'NH4') {
      cationGroup = buildIonMesh(POLYATOMIC_IONS.NH4, -1.95);
    } else {
      cationGroup = new THREE.Group();
      cationGroup.position.set(-1.95, 0.1, 0);
      const col = cat.key === 'Cu2' ? 0x38bdf8 : cat.key === 'Fe2' ? 0x4ade80 : cat.key === 'Fe3' ? 0xd97706 : cat.key === 'Al' ? 0xcbd5e1 : 0xa78bfa;
      catHex = `#${col.toString(16).padStart(6, '0')}`;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 36, 26),
        new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.65, roughness: 0.22, clearcoat: 0.8 }),
      );
      sphere.castShadow = true;
      sphere.userData.pickInfo = {
        kind: 'ion',
        title: cat.disp,
        detail: `${lang === 'zh' ? cat.nameZh : cat.nameEn}`,
      };
      cationGroup.add(sphere);
    }
    group.add(cationGroup);

    // Subtle electrostatic dashed attraction line (NO solid covalent stick between ions!)
    group.add(buildDashedLine(new THREE.Vector3(-1.15, 0.1, 0), new THREE.Vector3(0.0, 0.1, 0), 0x38bdf8, 0.16, 0.12, 0.72));

    const pairNote = (formulaRes.nC > 1 || formulaRes.nA > 1)
      ? (lang === 'zh' ? ' · 1:1 示意' : ' · 1:1 pair')
      : '';
    engine.setContent(group, { pedestalY: -2.05 });
    engine.labels.add(cationGroup, `${cat.disp}`, { anchor: [0, 0.58, 0], note: lang === 'zh' ? cat.nameZh : cat.nameEn, accent: catHex });
    engine.labels.add(anionGroup, anLabel, {
      anchor: [0, 0.68, 0],
      note: `${anNote}${pairNote}`,
      accent: anHex,
    });
    engine.flyTo([0.3, 2.1, 10.8], [0.15, 0.1, 0]);
    const namingLegend = [
      { color: catHex, label: cat.disp },
      { color: anHex, label: anLabel },
    ];
    return {
      update: ({ simTime }) => {
        anionGroup.rotation.y = Math.sin(simTime * 0.45) * 0.65;
        cationGroup.rotation.y = simTime * 0.32;
      },
      meta: { sub, formulaRes, polyDef, legend: namingLegend },
    };
  }

  // ───────── SUB-MODE 3: Ion Migration (Filter Paper + Glass U-Tube) ─────────
  const migState = getMigrationState(migExp, { ethanol, reversed });
  const exp = migState.exp;
  // Standardised polarity globally: + Anode = RED (#ef4444), - Cathode = BLUE (#3b82f6)
  const anodeX = reversed ? 2.95 : -2.95;
  const cathodeX = reversed ? -2.95 : 2.95;
  const migratingParticles = [];

  if (exp.type === 'utube') {
    // Refractive glass U-tube (CuCr2O7)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 2.15, 0),
      new THREE.Vector3(-2.1, -0.5, 0),
      new THREE.Vector3(-1.35, -1.65, 0),
      new THREE.Vector3(0, -1.9, 0),
      new THREE.Vector3(1.35, -1.65, 0),
      new THREE.Vector3(2.1, -0.5, 0),
      new THREE.Vector3(2.1, 2.15, 0),
    ]);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'dark' ? 0xe0f2fe : 0xcce9fa,
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      depthWrite: false,
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.52, 24, false), glassMat);
    group.add(tube);

    // Clear aqueous electrolyte inside U-tube arms
    const aqMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.14, roughness: 0.1, depthWrite: false,
    });
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.44, 18, false), aqMat));

    // Green CuCr2O7 mixed agar band at bottom bend
    const greenBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 1.35, 24),
      new THREE.MeshStandardMaterial({ color: 0x059669, transparent: true, opacity: 0.62, roughness: 0.35 }),
    );
    greenBand.rotation.z = Math.PI / 2;
    greenBand.position.set(0, -1.86, 0);
    group.add(greenBand);

    // Electrodes plunged into left & right arms (+ RED / - BLUE)
    const leftIsAnode = !reversed;
    const rodL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.9, 18),
      new THREE.MeshStandardMaterial({ color: leftIsAnode ? ELECTRODE_COLORS.anode : ELECTRODE_COLORS.cathode, metalness: 0.65, roughness: 0.26 }),
    );
    rodL.position.set(-2.1, 1.95, 0);
    group.add(rodL);
    const rodR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.9, 18),
      new THREE.MeshStandardMaterial({ color: leftIsAnode ? ELECTRODE_COLORS.cathode : ELECTRODE_COLORS.anode, metalness: 0.65, roughness: 0.26 }),
    );
    rodR.position.set(2.1, 1.95, 0);
    group.add(rodR);

    const lblL = makeSpriteLabel(
      leftIsAnode ? (lang === 'zh' ? '+ 正極 (紅)' : '+ Anode (RED)') : (lang === 'zh' ? '− 負極 (藍)' : '− Cathode (BLUE)'),
      {
        color: '#ffffff',
        bg: leftIsAnode ? 'rgba(220,38,38,0.88)' : 'rgba(37,99,235,0.88)',
        border: leftIsAnode ? '#fca5a5' : '#93c5fd',
        scale: 0.34,
      },
    );
    lblL.position.set(-2.1, 2.85, 0);
    group.add(lblL);
    const lblR = makeSpriteLabel(
      leftIsAnode ? (lang === 'zh' ? '− 負極 (藍)' : '− Cathode (BLUE)') : (lang === 'zh' ? '+ 正極 (紅)' : '+ Anode (RED)'),
      {
        color: '#ffffff',
        bg: leftIsAnode ? 'rgba(37,99,235,0.88)' : 'rgba(220,38,38,0.88)',
        border: leftIsAnode ? '#93c5fd' : '#fca5a5',
        scale: 0.34,
      },
    );
    lblR.position.set(2.1, 2.85, 0);
    group.add(lblR);

    // Migrating Cu²⁺ (blue) & Cr₂O₇²⁻ (orange) ions
    const ionGeo = new THREE.SphereGeometry(0.11, 16, 12);
    const cuMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75 });
    const crMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.75 });
    const posTargetX = leftIsAnode ? 2.1 : -2.1; // Cu²⁺ -> cathode
    const negTargetX = leftIsAnode ? -2.1 : 2.1; // Cr₂O₇²⁻ -> anode

    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(ionGeo, cuMat);
      group.add(m);
      migratingParticles.push({ m, kind: 'utube', dir: posTargetX > 0 ? 1 : -1, phase: i / 16, radOff: ((i % 3) - 1) * 0.16 });
    }
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(ionGeo, crMat);
      group.add(m);
      migratingParticles.push({ m, kind: 'utube', dir: negTargetX > 0 ? 1 : -1, phase: i / 16, radOff: ((i % 3) - 1) * 0.16 });
    }

    engine.setContent(group, { pedestalY: -2.65 });
    engine.flyTo([0, 1.4, 12.6], [0, 0.35, 0]);
  } else {
    // Filter-paper experiment on transparent glass microscope slide
    const slide = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.16, 2.5),
      new THREE.MeshPhysicalMaterial({
        color: theme === 'dark' ? 0xdbeafe : 0xe2e8f0,
        transparent: true,
        opacity: 0.32,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
      }),
    );
    slide.position.y = -0.1;
    slide.receiveShadow = true;
    group.add(slide);

    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.05, 2.05),
      new THREE.MeshStandardMaterial({
        color: ethanol ? 0xfef3c7 : 0xf1f5f9,
        roughness: 0.88,
        metalness: 0.0,
      }),
    );
    paper.position.y = 0.02;
    paper.receiveShadow = true;
    group.add(paper);

    // Unified electrode clips (+ RED / - BLUE)
    const clipGeo = new THREE.BoxGeometry(0.45, 0.36, 2.15);
    const anodeClip = new THREE.Mesh(clipGeo, new THREE.MeshStandardMaterial({ color: ELECTRODE_COLORS.anode, metalness: 0.5, roughness: 0.28 }));
    anodeClip.position.set(anodeX, 0.18, 0);
    anodeClip.castShadow = true;
    group.add(anodeClip);

    const cathodeClip = new THREE.Mesh(clipGeo, new THREE.MeshStandardMaterial({ color: ELECTRODE_COLORS.cathode, metalness: 0.5, roughness: 0.28 }));
    cathodeClip.position.set(cathodeX, 0.18, 0);
    cathodeClip.castShadow = true;
    group.add(cathodeClip);

    const aLbl = makeSpriteLabel(lang === 'zh' ? '+ 正極 (紅)' : '+ Anode (RED)', {
      color: '#fff', bg: 'rgba(220,38,38,0.9)', border: '#fca5a5', scale: 0.30, maxWidth: 2.1,
    });
    aLbl.position.set(anodeX, 0.92, 0);
    group.add(aLbl);
    const cLbl = makeSpriteLabel(lang === 'zh' ? '− 負極 (藍)' : '− Cathode (BLUE)', {
      color: '#fff', bg: 'rgba(37,99,235,0.9)', border: '#93c5fd', scale: 0.30, maxWidth: 2.1,
    });
    cLbl.position.set(cathodeX, 0.92, 0);
    group.add(cLbl);

    // Blue precipitate band for authentic DSE 2016 1B Q2 (FeSO4 + K3Fe(CN)6) when NOT reversed & NOT ethanol
    let blueBand = null;
    if (exp.key === 'FeK3FeCN6') {
      blueBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.04, 1.85),
        new THREE.MeshStandardMaterial({
          color: 0x1d4ed8,
          emissive: 0x1e40af,
          emissiveIntensity: 0.7,
          transparent: true,
          opacity: (!reversed && !ethanol) ? 0.85 : 0.0,
        }),
      );
      blueBand.position.set(0, 0.06, 0);
      group.add(blueBand);
    }

    const posStart = exp.posIon.startX ?? 0;
    const negStart = exp.negIon.startX ?? 0;
    const posDir = cathodeX > posStart ? 1 : -1;
    const negDir = anodeX > negStart ? 1 : -1;

    // Initial drop discs
    const dotGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24);
    const pDrop = new THREE.Mesh(dotGeo, new THREE.MeshStandardMaterial({ color: exp.posIon.col, roughness: 0.45 }));
    pDrop.position.set(posStart, 0.06, -0.32);
    group.add(pDrop);
    const nDrop = new THREE.Mesh(dotGeo, new THREE.MeshStandardMaterial({ color: exp.negIon.col, roughness: 0.45 }));
    nDrop.position.set(negStart, 0.06, 0.32);
    group.add(nDrop);

    const ionGeo = new THREE.SphereGeometry(0.11, 16, 12);
    const pMat = new THREE.MeshStandardMaterial({ color: exp.posIon.col, emissive: exp.posIon.col, emissiveIntensity: 0.5 });
    const nMat = new THREE.MeshStandardMaterial({ color: exp.negIon.col, emissive: exp.negIon.col, emissiveIntensity: 0.55 });

    const hash01 = (n) => {
      const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return s - Math.floor(s);
    };
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(ionGeo, pMat);
      group.add(m);
      migratingParticles.push({
        m,
        kind: 'paper',
        startX: posStart,
        endX: exp.key === 'FeK3FeCN6' ? (reversed ? -2.55 : 0.0) : cathodeX - posDir * 0.45,
        z: -0.68 + hash01(i + 1) * 1.36,
        phase: (i / 14 + hash01(i + 31) * 0.22) % 1,
      });
    }
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(ionGeo, nMat);
      group.add(m);
      migratingParticles.push({
        m,
        kind: 'paper',
        startX: negStart,
        endX: exp.key === 'FeK3FeCN6' ? (reversed ? 2.55 : 0.0) : anodeX - negDir * 0.45,
        z: -0.68 + hash01(i + 101) * 1.36,
        phase: (i / 14 + hash01(i + 137) * 0.22) % 1,
      });
    }

    const mediumTag = makeSpriteLabel(
      ethanol ? (lang === 'zh' ? '乙醇 (無流動離子 → 零遷移！)' : 'Ethanol (NO mobile ions → halted!)') : (lang === 'zh' ? exp.mediumZh : exp.mediumEn),
      {
        color: ethanol ? '#fef08a' : '#e2e8f0',
        bg: ethanol ? 'rgba(120,53,15,0.9)' : 'rgba(15,23,42,0.82)',
        border: ethanol ? '#f59e0b' : '#38bdf8',
        scale: 0.28,
        maxWidth: 4.8,
      },
    );
    mediumTag.position.set(0, -0.78, 0.9);
    group.add(mediumTag);

    const paperLegend = [
      { color: '#ef4444', label: lang === 'zh' ? '+ 正極' : '+ Anode' },
      { color: '#3b82f6', label: lang === 'zh' ? '− 負極' : '− Cathode' },
      { color: exp.posIon.col, label: exp.posIon.label },
      { color: exp.negIon.col, label: exp.negIon.label },
    ];
    engine.setContent(group, { pedestalY: -1.45 });
    engine.flyTo([0, 5.2, 9.8], [0, -0.15, 0]);
    return {
      update: ({ pulseTime }) => {
        for (const p of migratingParticles) {
          const u = ethanol ? 0.04 : ((pulseTime * 0.32 + p.phase) % 1);
          const x = THREE.MathUtils.lerp(p.startX, p.endX, u);
          p.m.position.set(x, 0.16 + Math.sin(u * Math.PI) * 0.04, p.z);
        }
        if (blueBand && !reversed && !ethanol) {
          blueBand.material.opacity = 0.55 + 0.3 * (0.5 + 0.5 * Math.sin(pulseTime * 2.2));
        }
      },
      meta: { sub, migState, legend: paperLegend },
    };
  }

  // U-tube curve helper for animation frame
  const uCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.86, 0),
    new THREE.Vector3(1.15, -1.65, 0),
    new THREE.Vector3(1.95, -0.6, 0),
    new THREE.Vector3(2.1, 0.95, 0),
  ]);
  const utubeLegend = [
    { color: '#ef4444', label: lang === 'zh' ? '+ 正極' : '+ Anode' },
    { color: '#3b82f6', label: lang === 'zh' ? '− 負極' : '− Cathode' },
    { color: '#38bdf8', label: 'Cu²⁺' },
    { color: '#f97316', label: 'Cr₂O₇²⁻' },
  ];
  return {
    update: ({ pulseTime }) => {
      for (const p of migratingParticles) {
        const u = (pulseTime * 0.28 + p.phase) % 1;
        const pt = uCurve.getPoint(u);
        p.m.position.set(pt.x * p.dir + p.radOff * 0.5, pt.y, p.radOff);
      }
    },
    meta: { sub, migState, legend: utubeLegend },
  };
}
