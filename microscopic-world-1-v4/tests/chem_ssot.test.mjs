#!/usr/bin/env node
// Deterministic unit tests for Microscopic World I V4 Chemistry SSOT (zero DOM)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ELEMENTS, BY_SYM, ISOTOPES, GROUP_TRENDS } from '../src/chem/elementsData.js';
import {
  COV_MOLS, POLYATOMIC_IONS, NAMING_CATIONS, NAMING_ANIONS, ION_COLOURS,
  ION_MIGRATION_EXPS, RMM_CASES, STRUCTURES, DEDUCE_CASES, CLICK_QUIZ, MCQ_QUIZ
} from '../src/chem/bondingData.js';
import * as REF_DATA from '../src/chem/referenceData.js';
import {
  getMostAbundantIsotope, computeWeightedRAM, computeIonicPair,
  buildPolyFormula, getMigrationState, getStructureConductivity,
  evaluateDeductionPath, evaluateQuizScore
} from '../src/chem/chemSolver.js';

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};

test('118 elements complete & canonical shell sums', () => {
  assert.equal(ELEMENTS.length, 118);
  for (const el of ELEMENTS) {
    assert.equal(el.shells.reduce((a, b) => a + b, 0), el.z, `${el.sym} shell sum`);
    assert.equal(typeof el.ram, 'number');
  }
});

test('Official EDB/HKDSE Chinese nomenclature & British Sulphur', () => {
  assert.equal(BY_SYM.S.en, 'Sulphur');
  assert.equal(BY_SYM.Si.zh, '矽');
  assert.equal(BY_SYM.At.zh, '砹');
  assert.equal(BY_SYM.Fr.zh, '鈁');
  assert.equal(BY_SYM.H.g, null);
  assert.equal(BY_SYM.He.hkGroup, '0');
  assert.match(BY_SYM.Be.ion, /cov/i);
  assert.deepEqual(BY_SYM.Pb.pb2Shells, [2, 8, 18, 32, 18, 2]);
  assert.equal(BY_SYM.Pd.p, 5);
  assert.equal(BY_SYM.Pd.shells.length, 4);
});

test('Most-abundant isotope dynamic (NEVER 37Cl!)', () => {
  const clBest = getMostAbundantIsotope('Cl');
  assert.equal(clBest.m, 35);
  assert.equal(clBest.pct, 75.4);
  const hBest = getMostAbundantIsotope('H');
  assert.equal(hBest.m, 1);
  assert.equal(computeWeightedRAM(ISOTOPES.Cl.iso).display1dp, '35.5');
  assert.equal(computeWeightedRAM(ISOTOPES.B.iso).display1dp, '10.8');
  assert.equal(computeWeightedRAM(ISOTOPES.Br.iso).display1dp, '79.9');
});

test('Polyatomic ions exact atom counts (no CO4/MO4/HO4/SO4 bug!)', () => {
  const countSym = (ionKey, sym) => POLYATOMIC_IONS[ionKey].atoms.filter((a) => a.sym === sym).length;
  assert.equal(countSym('Cr2O7', 'Cr'), 2);
  assert.equal(countSym('Cr2O7', 'O'), 7);
  assert.equal(countSym('MnO4', 'Mn'), 1);
  assert.equal(countSym('MnO4', 'O'), 4);
  assert.equal(countSym('HCO3', 'H'), 1);
  assert.equal(countSym('HCO3', 'C'), 1);
  assert.equal(countSym('HCO3', 'O'), 3);
  assert.equal(countSym('SO3', 'S'), 1);
  assert.equal(countSym('SO3', 'O'), 3);
  assert.equal(countSym('SO4', 'O'), 4);
  assert.equal(countSym('NO3', 'O'), 3);
  assert.equal(countSym('NH4', 'H'), 4);
});

test('CH3COOH includes all 4 H atoms (including -OH)', () => {
  const ch3cooh = RMM_CASES.find((r) => r.key === 'CH3COOH');
  assert.equal(ch3cooh.atoms.filter((a) => a.sym === 'H').length, 4);
  assert.equal(ch3cooh.atoms.filter((a) => a.sym === 'C').length, 2);
  assert.equal(ch3cooh.atoms.filter((a) => a.sym === 'O').length, 2);
});

test('Ionic pair guards & true cation < anion radius trend', () => {
  const nacl = computeIonicPair('Na', 'Cl');
  assert.equal(nacl.formula, 'NaCl');
  assert.ok(nacl.cationSmallerThanAnion);
  const al2o3 = computeIonicPair('Al', 'O');
  assert.equal(al2o3.formula, 'Al₂O₃');
  assert.ok(al2o3.cationSmallerThanAnion);
  assert.equal(computeIonicPair('Be', 'Cl'), null);
  assert.equal(computeIonicPair('H', 'Cl'), null);
  assert.equal(computeIonicPair('Pb', 'O'), null);
});

test('Criss-cross unstable warning works', () => {
  const nh4 = NAMING_CATIONS.find((c) => c.key === 'NH4');
  const oh = NAMING_ANIONS.find((a) => a.key === 'OH');
  const res = buildPolyFormula(nh4, oh);
  assert.equal(res.formula, 'NH₄OH');
  assert.equal(res.unstableWarning, true);
});

test('No covalent stick allowed on ionic/molecular lattices', () => {
  assert.equal(STRUCTURES.NaCl.solidBondSticksAllowed, false);
  assert.equal(STRUCTURES.CsCl.solidBondSticksAllowed, false);
  assert.equal(STRUCTURES.I2.solidBondSticksAllowed, false);
  assert.equal(STRUCTURES.CO2.solidBondSticksAllowed, false);
  assert.doesNotMatch(STRUCTURES.CsCl.coordZh, /體心立方晶胞(?!.*非)/);
});

test('Ethanol migration state dynamically updates text (P1-5 fix)', () => {
  const eth = getMigrationState('KMnO4', { ethanol: true });
  assert.equal(eth.isConducting, false);
  assert.match(eth.obsEn, /NO observable migration/i);
  assert.match(eth.mediumEn, /Ethanol/i);
  const rev = getMigrationState('FeK3FeCN6', { reversed: true });
  assert.match(rev.obsEn, /NO blue precipitate/i);
});

test('Verified HKEAA citations fixed', () => {
  assert.doesNotMatch(ION_MIGRATION_EXPS.CuCr2O7.titleZh, /2021/);
  assert.doesNotMatch(ION_MIGRATION_EXPS.KMnO4.titleZh, /2016/);
  assert.match(ION_MIGRATION_EXPS.FeK3FeCN6.titleZh, /2016 1B Q2/);
});

test('Deduction tree handles all 11 cases incl. NaCl(500°C), glucose decomp., SiC, Al, I2', () => {
  assert.equal(DEDUCE_CASES.length, 11);
  for (const dc of DEDUCE_CASES) {
    assert.equal(evaluateDeductionPath(dc.key).deduced, dc.expect, `${dc.key} deduction`);
  }
  const gluc = DEDUCE_CASES.find((d) => d.key === 'glucose');
  assert.equal(gluc.bpC, null);
  assert.equal(gluc.decomposes, true);
  assert.equal(evaluateDeductionPath('SiO2').caseObj.bpC, 2950);
  assert.equal(evaluateDeductionPath('NaCl').deduced, 'GI');
});

test('Conductivity carrier wording, graphite sublimation & quiz idempotent scoring', () => {
  assert.equal(getStructureConductivity('graphite', 25).conducts, true);
  assert.match(getStructureConductivity('graphite', 25).carrierEn, /delocalised electrons/);
  assert.equal(getStructureConductivity('graphite', 3700).state, 'gas (sublimed)');
  assert.equal(getStructureConductivity('graphite', 3700).conducts, false);
  assert.equal(getStructureConductivity('NaCl', 25).conducts, false);
  assert.equal(getStructureConductivity('NaCl', 900).conducts, true);
  assert.match(getStructureConductivity('NaCl', 900).carrierEn, /mobile ions/);

  const ansMap = { 0: MCQ_QUIZ[0].ans, 1: MCQ_QUIZ[1].ans, 2: 0 };
  const s1 = evaluateQuizScore(ansMap, MCQ_QUIZ);
  const s2 = evaluateQuizScore({ ...ansMap, 0: MCQ_QUIZ[0].ans }, MCQ_QUIZ);
  assert.equal(s1.correct, s2.correct);
  assert.ok(s1.correct <= MCQ_QUIZ.length);
  assert.equal(CLICK_QUIZ.length, 10);
  assert.equal(MCQ_QUIZ.length, 32);
  assert.doesNotMatch(MCQ_QUIZ[28].qZh, /2021/);
  assert.ok(COV_MOLS.CO.isDative);
  assert.match(GROUP_TRENDS.I.physEn, /Rb 39°C/);
});

test('Table 2 parity datasets: 9 cations, 13 anions, FeCl3, 11 ion colours, 7 RMM & British spellings', () => {
  assert.equal(NAMING_CATIONS.length, 9);
  assert.equal(NAMING_ANIONS.length, 13);
  const fe3 = NAMING_CATIONS.find((c) => c.key === 'Fe3');
  const cl = NAMING_ANIONS.find((a) => a.key === 'Cl');
  assert.ok(fe3 && cl && cl.poly === false);
  const fecl3 = buildPolyFormula(fe3, cl);
  assert.equal(fecl3.formula, 'FeCl₃');
  assert.match(fecl3.nameEn, /iron\(III\) chloride/i);

  assert.equal(ION_COLOURS.length, 11);
  assert.equal(RMM_CASES.length, 7);
  assert.ok(RMM_CASES.some((r) => r.key === 'N2' && r.value === 28.0));
  assert.ok(RMM_CASES.some((r) => r.key === 'SO3' && r.value === 80.1));
  assert.ok(RMM_CASES.some((r) => r.key === 'SO4' && r.value === 96.1));

  assert.equal(REF_DATA.IONIC_TRANSFER_PRESETS.length, 10);
  assert.equal(REF_DATA.CH9_TOP_TRAPS.length, 10);
  assert.equal(REF_DATA.CARBON_ALLOTROPES_ROWS.length, 4);
  assert.equal(BY_SYM.Ar.ram, 40);
  const refSrc = fs.readFileSync(new URL('../src/chem/referenceData.js', import.meta.url), 'utf8');
  assert.doesNotMatch(refSrc, /\b(sulfur|sulfate|sulfite|aluminum|colorless|delocalized|ionizes|cesium)\b/i);
  for (const ip of REF_DATA.IONIC_TRANSFER_PRESETS) {
    assert.ok(computeIonicPair(ip.m, ip.nm), `Preset ${ip.label} must form valid ionic pair`);
  }
});

import {
  getElementBondingClass,
  getElementCellMeta,
  getElementTopicLinks,
  getPeriodicContext,
  resolvePeriodicClick,
} from '../src/chem/periodicLinks.js';

test('Option A periodicLinks bonding classes, Pd exception & element-to-topic sync', () => {
  assert.equal(getElementBondingClass(BY_SYM.Na), 'gm');
  assert.equal(getElementBondingClass(BY_SYM.Hg), 'gm');
  assert.equal(getElementBondingClass(BY_SYM.C), 'gc');
  assert.equal(getElementBondingClass(BY_SYM.Si), 'gc');
  assert.equal(getElementBondingClass(BY_SYM.As), 'metalloid');
  assert.equal(getElementBondingClass(BY_SYM.Cl), 'sm');
  assert.equal(getElementBondingClass(BY_SYM.I), 'sm');
  assert.equal(getElementBondingClass(BY_SYM.He), 'noble');

  // Pd Period 5 -> 4 occupied shells [2, 8, 18, 18]
  assert.equal(BY_SYM.Pd.p, 5);
  assert.equal(BY_SYM.Pd.shells.length, 4);
  assert.equal(getElementCellMeta(BY_SYM.Pd, 'shells', 'zh'), '2,8,18,18');
  assert.equal(getElementCellMeta(BY_SYM.C, 'bonding', 'en'), 'GC');

  // Ionic transfer click rules (K, F, Be covalent trap)
  const kClick = resolvePeriodicClick('K', { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl' });
  assert.equal(kClick.action, 'patch');
  assert.equal(kClick.patch.metalSym, 'K');
  const fClick = resolvePeriodicClick('F', { mode: 'ionic', ionicSub: 'transfer', metalSym: 'K', nonMetalSym: 'Cl' });
  assert.equal(fClick.action, 'patch');
  assert.equal(fClick.patch.nonMetalSym, 'F');
  const beClick = resolvePeriodicClick('Be', { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl' });
  assert.equal(beClick.action, 'notice');
  assert.match(beClick.noticeZh, /BeCl₂/);

  // Click PT quiz never leaks highlight set
  const qCtx = getPeriodicContext({ mode: 'atoms', elSym: 'Na' }, { quizOpen: true, quizBank: 'click', quizIdx: 0, quizAnswersClick: {} });
  assert.equal(qCtx.highlightSet, null);
  assert.equal(qCtx.primarySyms.size, 0);

  // Structures mode highlights exact constituent elements
  const sCtx = getPeriodicContext({ mode: 'structures', structKey: 'SiO2', elSym: 'Na' });
  assert.ok(sCtx.primarySyms.has('Si'));
  assert.ok(sCtx.secondarySyms.has('O'));

  // Bridge bar links contain valid SSOT keys
  const cLinks = getElementTopicLinks('C');
  assert.ok(cLinks.some((l) => l.patch?.structKey === 'diamond'));
  assert.ok(cLinks.some((l) => l.patch?.structKey === 'graphite'));
  assert.ok(cLinks.some((l) => l.patch?.molKey === 'CO'));
  const clLinks = getElementTopicLinks('Cl');
  assert.ok(clLinks.some((l) => l.patch?.deduceKey === 'HCl'));
  const pbLinks = getElementTopicLinks('Pb');
  assert.ok(pbLinks.some((l) => l.patch?.elSym === 'Pb' && l.patch?.showIon === true));
});

test('All 118 elements Bridge Bar links resolve to valid SSOT keys', () => {
  const validStructs = new Set(Object.keys(STRUCTURES));
  const validMols = new Set(Object.keys(COV_MOLS));
  const validRmm = new Set(RMM_CASES.map((r) => r.key));
  const validMig = new Set(Object.keys(ION_MIGRATION_EXPS));
  const validDeduce = new Set(DEDUCE_CASES.map((d) => d.key));
  const validCats = new Set(NAMING_CATIONS.map((c) => c.key));
  const validAns = new Set(NAMING_ANIONS.map((a) => a.key));
  const validTrends = new Set(Object.keys(GROUP_TRENDS));

  for (const el of ELEMENTS) {
    const links = getElementTopicLinks(el.sym);
    assert.ok(links.length >= 2, `${el.sym} should have >=2 links`);
    for (const lk of links) {
      const p = lk.patch || {};
      if (p.elSym) assert.ok(BY_SYM[p.elSym], `${el.sym}:${lk.id} invalid elSym ${p.elSym}`);
      if (p.structKey) assert.ok(validStructs.has(p.structKey), `${el.sym}:${lk.id} invalid structKey`);
      if (p.molKey) assert.ok(validMols.has(p.molKey), `${el.sym}:${lk.id} invalid molKey`);
      if (p.rmmKey) assert.ok(validRmm.has(p.rmmKey), `${el.sym}:${lk.id} invalid rmmKey`);
      if (p.migExp) assert.ok(validMig.has(p.migExp), `${el.sym}:${lk.id} invalid migExp`);
      if (p.deduceKey) assert.ok(validDeduce.has(p.deduceKey), `${el.sym}:${lk.id} invalid deduceKey`);
      if (p.cationKey) assert.ok(validCats.has(p.cationKey), `${el.sym}:${lk.id} invalid cationKey`);
      if (p.anionKey) assert.ok(validAns.has(p.anionKey), `${el.sym}:${lk.id} invalid anionKey`);
      if (p.trendGroup) assert.ok(validTrends.has(p.trendGroup), `${el.sym}:${lk.id} invalid trendGroup`);
    }
  }
});

import { TOUR_ACTS, TOUR_CHAPTERS } from '../src/tour/guidedTour.js';
import { renderCovalentVennSVG, renderIonicDotCrossSVG } from '../src/diagrams/diagrams2d.js';

test('10-chapter bilingual story tour: 4 acts, valid SSOT cue keys, audio paths & British spelling', () => {
  assert.equal(TOUR_ACTS.length, 4);
  assert.equal(TOUR_CHAPTERS.length, 10);
  const covered = TOUR_ACTS.flatMap((a) => a.chapterIndices);
  assert.deepEqual(covered, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);

  const validModes = new Set(['atoms', 'trends', 'ionic', 'covalent', 'metallic', 'structures', 'deduce']);
  const validStructs = new Set(Object.keys(STRUCTURES));
  const validMols = new Set(Object.keys(COV_MOLS));
  const validRmm = new Set(RMM_CASES.map((r) => r.key));
  const validMig = new Set(Object.keys(ION_MIGRATION_EXPS));
  const validDeduce = new Set(DEDUCE_CASES.map((d) => d.key));
  const validCats = new Set(NAMING_CATIONS.map((c) => c.key));
  const validAns = new Set(NAMING_ANIONS.map((a) => a.key));
  const validTrends = new Set(Object.keys(GROUP_TRENDS));
  const coveredModes = new Set();

  for (const ch of TOUR_CHAPTERS) {
    assert.ok(ch.act >= 1 && ch.act <= 4, `${ch.id} invalid act`);
    assert.ok(typeof ch.durationSecZh === 'number' && ch.durationSecZh > 0, `${ch.id} invalid durationSecZh`);
    assert.ok(typeof ch.durationSecEn === 'number' && ch.durationSecEn > 0, `${ch.id} invalid durationSecEn`);
    assert.match(ch.audioUrlZh, /^\.\/audio\/zh\/ch\d{2}\.mp3\?v=/);
    assert.match(ch.audioUrlEn, /^\.\/audio\/en\/ch\d{2}\.mp3\?v=/);
    assert.ok(ch.ttsInputZh.length > 30 && ch.ttsInputEn.length > 60, `${ch.id} missing scripts`);
    assert.doesNotMatch(`${ch.ttsInputEn} ${ch.subtitles.en} ${ch.academic}`, /\b(sulfur|sulfate|sulfite|aluminum|colorless|delocalized|ionizes|cesium)\b/i, `${ch.id} non-British spelling`);
    assert.ok(Array.isArray(ch.cues) && ch.cues.length >= 2, `${ch.id} needs >=2 cues`);
    assert.equal(ch.cues[0].atPct, 0, `${ch.id} first cue must start at 0`);
    let prevPct = -1;
    for (const cq of ch.cues) {
      assert.ok(cq.atPct > prevPct && cq.atPct < 1, `${ch.id} cue atPct must strictly ascend inside [0,1)`);
      prevPct = cq.atPct;
      if (cq.ptState) {
        if (cq.ptState.scope !== undefined) assert.ok([20, 36, 118].includes(cq.ptState.scope), `${ch.id} invalid ptState.scope`);
        if (cq.ptState.colorMode !== undefined) assert.ok(['category', 'shells', 'bonding'].includes(cq.ptState.colorMode), `${ch.id} invalid ptState.colorMode`);
      }
      const p = cq.applyState || {};
      assert.ok(validModes.has(p.mode), `${ch.id} invalid cue mode ${p.mode}`);
      coveredModes.add(p.mode);
      if (p.elSym) assert.ok(BY_SYM[p.elSym], `${ch.id} invalid elSym ${p.elSym}`);
      if (p.metalSym) assert.ok(BY_SYM[p.metalSym], `${ch.id} invalid metalSym ${p.metalSym}`);
      if (p.nonMetalSym) assert.ok(BY_SYM[p.nonMetalSym], `${ch.id} invalid nonMetalSym ${p.nonMetalSym}`);
      if (p.structKey) assert.ok(validStructs.has(p.structKey), `${ch.id} invalid structKey ${p.structKey}`);
      if (p.molKey) assert.ok(validMols.has(p.molKey), `${ch.id} invalid molKey ${p.molKey}`);
      if (p.rmmKey) assert.ok(validRmm.has(p.rmmKey), `${ch.id} invalid rmmKey ${p.rmmKey}`);
      if (p.migExp) assert.ok(validMig.has(p.migExp), `${ch.id} invalid migExp ${p.migExp}`);
      if (p.deduceKey) assert.ok(validDeduce.has(p.deduceKey), `${ch.id} invalid deduceKey ${p.deduceKey}`);
      if (p.cationKey) assert.ok(validCats.has(p.cationKey), `${ch.id} invalid cationKey ${p.cationKey}`);
      if (p.anionKey) assert.ok(validAns.has(p.anionKey), `${ch.id} invalid anionKey ${p.anionKey}`);
      if (p.trendGroup) assert.ok(validTrends.has(p.trendGroup), `${ch.id} invalid trendGroup ${p.trendGroup}`);
    }
  }
  assert.equal(coveredModes.size, 7, 'Tour must cover all 7 Chemistry modes');
});

function parseElectronMarks(svg) {
  const marks = [];
  for (const m of svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="3\.4"/g)) {
    marks.push({ kind: 'dot', x: Number(m[1]), y: Number(m[2]) });
  }
  for (const g of svg.matchAll(/<g stroke="[^"]+" stroke-width="2"[^>]*>[\s\S]*?<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/g)) {
    marks.push({ kind: 'cross', x: (Number(g[1]) + Number(g[3])) / 2, y: (Number(g[2]) + Number(g[4])) / 2 });
  }
  return marks;
}

test('All 14 covalent/dative 2D Venn SVGs have exact electron counts & CCl4/BF4 have 32 non-overlapping marks', () => {
  const molList = Object.values(COV_MOLS);
  assert.equal(molList.length, 14);
  for (const mol of molList) {
    const svg = renderCovalentVennSVG(mol, 'zh');
    const marks = parseElectronMarks(svg);
    const expected = 2 * (mol.bpTotal + mol.lpTotal);
    assert.equal(marks.length, expected, `${mol.key} electron count mismatch: got ${marks.length}, expected ${expected}`);
    for (let i = 0; i < marks.length; i++) {
      for (let j = i + 1; j < marks.length; j++) {
        const d = Math.hypot(marks[i].x - marks[j].x, marks[i].y - marks[j].y);
        assert.ok(d > 2.0, `${mol.key} overlapping marks #${i} & #${j}: d=${d.toFixed(2)} px`);
      }
    }
    if (mol.key === 'CCl4' || mol.key === 'BF4') {
      assert.equal(marks.length, 32, `${mol.key} must have exactly 32 valence electrons`);
      const crosses = marks.filter((m) => m.kind === 'cross').length;
      const dots = marks.filter((m) => m.kind === 'dot').length;
      assert.equal(crosses, mol.key === 'CCl4' ? 28 : 29, `${mol.key} cross count`);
      assert.equal(dots, mol.key === 'CCl4' ? 4 : 3, `${mol.key} dot count`);
    }
  }
});

test('All 10 ionic dot-and-cross 2D SVGs enforce Fig 7.11 [M]+ & Fig 7.7 all-shells conservation', () => {
  for (const ip of REF_DATA.IONIC_TRANSFER_PRESETS) {
    const pair = computeIonicPair(ip.m, ip.nm);
    assert.ok(pair, `Valid pair required for ${ip.label}`);
    const outerSvg = renderIonicDotCrossSVG(pair, 'zh', false);
    const outerMarks = parseElectronMarks(outerSvg);
    assert.equal(outerMarks.length, 8, `${ip.label} outermost-only must have exact 8 electron marks`);
    assert.equal(outerMarks.filter((m) => m.kind === 'dot').length, pair.cNM, `${ip.label} dot count`);
    assert.equal(outerMarks.filter((m) => m.kind === 'cross').length, 8 - pair.cNM, `${ip.label} cross count`);

    const allSvg = renderIonicDotCrossSVG(pair, 'zh', true);
    const allMarks = parseElectronMarks(allSvg);
    const sumM = pair.mIonShells.reduce((a, b) => a + b, 0);
    const sumNM = pair.nmIonShells.reduce((a, b) => a + b, 0);
    assert.equal(allMarks.length, sumM + sumNM, `${ip.label} all-shells mark count mismatch`);
  }
});

test('Out-of-syllabus guard: zero university/AL/Elective-B jargon in shipped chemistry modules', () => {
  const banned = /sp³|sp²|4f¹⁴|\bCmca\b|\bPa-3\b|共振模型|π 離域|π-electron/i;
  for (const rel of [
    '../src/chem/bondingData.js',
    '../src/chem/elementsData.js',
    '../src/chem/referenceData.js',
    '../src/three/scenes/structuresScene.js',
    '../src/diagrams/diagrams2d.js',
  ]) {
    const txt = fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
    const match = txt.match(banned);
    assert.equal(match, null, `Banned out-of-syllabus term "${match?.[0]}" found in ${rel}`);
  }
  assert.equal(STRUCTURES.graphite.condMolten, false);
  assert.equal(STRUCTURES.I2.solubleWater, 'slight');
});

console.log(JSON.stringify({ ok: true, testsPassed: passed }));
