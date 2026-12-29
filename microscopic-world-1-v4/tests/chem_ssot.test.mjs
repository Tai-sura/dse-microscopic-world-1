#!/usr/bin/env node
// Deterministic unit tests for Microscopic World I V4 Chemistry SSOT (zero DOM)
import assert from 'node:assert/strict';
import { ELEMENTS, BY_SYM, ISOTOPES, GROUP_TRENDS } from '../src/chem/elementsData.js';
import {
  COV_MOLS, POLYATOMIC_IONS, NAMING_CATIONS, NAMING_ANIONS,
  ION_MIGRATION_EXPS, RMM_CASES, STRUCTURES, DEDUCE_CASES, CLICK_QUIZ, MCQ_QUIZ
} from '../src/chem/bondingData.js';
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

test('Deduction tree handles Hg, Graphite, SiO2 bp=2950, h-BN', () => {
  assert.equal(evaluateDeductionPath('Hg').deduced, 'GM');
  assert.equal(evaluateDeductionPath('graphite').deduced, 'GC');
  assert.equal(evaluateDeductionPath('hBN').deduced, 'GC');
  assert.equal(evaluateDeductionPath('glucose').deduced, 'SM');
  assert.equal(evaluateDeductionPath('SiO2').caseObj.bpC, 2950);
  assert.equal(evaluateDeductionPath('NaCl').deduced, 'GI');
});

test('Conductivity carrier wording & quiz idempotent scoring', () => {
  assert.match(getStructureConductivity('graphite', 25).carrierEn, /delocalised electrons/);
  assert.equal(getStructureConductivity('NaCl', 25).conducts, false);
  assert.equal(getStructureConductivity('NaCl', 900).conducts, true);
  assert.match(getStructureConductivity('NaCl', 900).carrierEn, /mobile ions/);

  const ansMap = { 0: MCQ_QUIZ[0].ans, 1: MCQ_QUIZ[1].ans, 2: 0 };
  const s1 = evaluateQuizScore(ansMap, MCQ_QUIZ);
  const s2 = evaluateQuizScore({ ...ansMap, 0: MCQ_QUIZ[0].ans }, MCQ_QUIZ);
  assert.equal(s1.correct, s2.correct);
  assert.ok(s1.correct <= MCQ_QUIZ.length);
  assert.equal(CLICK_QUIZ.length, 10);
  assert.equal(MCQ_QUIZ.length, 28);
  assert.ok(COV_MOLS.CO.isDative);
  assert.match(GROUP_TRENDS.I.physEn, /Rb 39°C/);
});

console.log(JSON.stringify({ ok: true, testsPassed: passed }));
