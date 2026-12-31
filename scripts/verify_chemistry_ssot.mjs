#!/usr/bin/env node
// Deterministic HKDSE Chemistry SSOT Verification Harness (Zero External Dependencies)
// Modes:
//   node scripts/verify_chemistry_ssot.mjs --selfcheck
//   node scripts/verify_chemistry_ssot.mjs --audit-chem-data shared/chem-data.js
//   node scripts/verify_chemistry_ssot.mjs --audit-text file1.js file2.html ...
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

// Canonical IUPAC / HKEAA reference for Z = 1..118:
// [z, sym, period, iupacGroupOrNull, ram1dp, groundStateShells]
// Notes:
//   - H accepts group 0 (HKDSE no-group convention) or 1 (IUPAC).
//   - Noble gases accept group 18 (IUPAC) or 0 (HKDSE).
//   - Lanthanides (57-71) & Actinides (89-103) use null group.
//   - Pd (46) is Period 5 with ground state [2,8,18,18] (4 occupied shells).
const ELEMENTS_REF = [
  [1, 'H', 1, 1, 1.0, [1]],
  [2, 'He', 1, 18, 4.0, [2]],
  [3, 'Li', 2, 1, 6.9, [2, 1]],
  [4, 'Be', 2, 2, 9.0, [2, 2]],
  [5, 'B', 2, 13, 10.8, [2, 3]],
  [6, 'C', 2, 14, 12.0, [2, 4]],
  [7, 'N', 2, 15, 14.0, [2, 5]],
  [8, 'O', 2, 16, 16.0, [2, 6]],
  [9, 'F', 2, 17, 19.0, [2, 7]],
  [10, 'Ne', 2, 18, 20.2, [2, 8]],
  [11, 'Na', 3, 1, 23.0, [2, 8, 1]],
  [12, 'Mg', 3, 2, 24.3, [2, 8, 2]],
  [13, 'Al', 3, 13, 27.0, [2, 8, 3]],
  [14, 'Si', 3, 14, 28.1, [2, 8, 4]],
  [15, 'P', 3, 15, 31.0, [2, 8, 5]],
  [16, 'S', 3, 16, 32.1, [2, 8, 6]],
  [17, 'Cl', 3, 17, 35.5, [2, 8, 7]],
  [18, 'Ar', 3, 18, 40.0, [2, 8, 8]],
  [19, 'K', 4, 1, 39.1, [2, 8, 8, 1]],
  [20, 'Ca', 4, 2, 40.1, [2, 8, 8, 2]],
  [21, 'Sc', 4, 3, 45.0, [2, 8, 9, 2]],
  [22, 'Ti', 4, 4, 47.9, [2, 8, 10, 2]],
  [23, 'V', 4, 5, 50.9, [2, 8, 11, 2]],
  [24, 'Cr', 4, 6, 52.0, [2, 8, 13, 1]],
  [25, 'Mn', 4, 7, 54.9, [2, 8, 13, 2]],
  [26, 'Fe', 4, 8, 55.8, [2, 8, 14, 2]],
  [27, 'Co', 4, 9, 58.9, [2, 8, 15, 2]],
  [28, 'Ni', 4, 10, 58.7, [2, 8, 16, 2]],
  [29, 'Cu', 4, 11, 63.5, [2, 8, 18, 1]],
  [30, 'Zn', 4, 12, 65.4, [2, 8, 18, 2]],
  [31, 'Ga', 4, 13, 69.7, [2, 8, 18, 3]],
  [32, 'Ge', 4, 14, 72.6, [2, 8, 18, 4]],
  [33, 'As', 4, 15, 74.9, [2, 8, 18, 5]],
  [34, 'Se', 4, 16, 79.0, [2, 8, 18, 6]],
  [35, 'Br', 4, 17, 79.9, [2, 8, 18, 7]],
  [36, 'Kr', 4, 18, 83.8, [2, 8, 18, 8]],
  [37, 'Rb', 5, 1, 85.5, [2, 8, 18, 8, 1]],
  [38, 'Sr', 5, 2, 87.6, [2, 8, 18, 8, 2]],
  [39, 'Y', 5, 3, 88.9, [2, 8, 18, 9, 2]],
  [40, 'Zr', 5, 4, 91.2, [2, 8, 18, 10, 2]],
  [41, 'Nb', 5, 5, 92.9, [2, 8, 18, 12, 1]],
  [42, 'Mo', 5, 6, 95.9, [2, 8, 18, 13, 1]],
  [43, 'Tc', 5, 7, 98.0, [2, 8, 18, 13, 2]],
  [44, 'Ru', 5, 8, 101.1, [2, 8, 18, 15, 1]],
  [45, 'Rh', 5, 9, 102.9, [2, 8, 18, 16, 1]],
  [46, 'Pd', 5, 10, 106.4, [2, 8, 18, 18]],
  [47, 'Ag', 5, 11, 107.9, [2, 8, 18, 18, 1]],
  [48, 'Cd', 5, 12, 112.4, [2, 8, 18, 18, 2]],
  [49, 'In', 5, 13, 114.8, [2, 8, 18, 18, 3]],
  [50, 'Sn', 5, 14, 118.7, [2, 8, 18, 18, 4]],
  [51, 'Sb', 5, 15, 121.8, [2, 8, 18, 18, 5]],
  [52, 'Te', 5, 16, 127.6, [2, 8, 18, 18, 6]],
  [53, 'I', 5, 17, 126.9, [2, 8, 18, 18, 7]],
  [54, 'Xe', 5, 18, 131.3, [2, 8, 18, 18, 8]],
  [55, 'Cs', 6, 1, 132.9, [2, 8, 18, 18, 8, 1]],
  [56, 'Ba', 6, 2, 137.3, [2, 8, 18, 18, 8, 2]],
  [57, 'La', 6, null, 138.9, [2, 8, 18, 18, 9, 2]],
  [58, 'Ce', 6, null, 140.1, [2, 8, 18, 19, 9, 2]],
  [59, 'Pr', 6, null, 140.9, [2, 8, 18, 21, 8, 2]],
  [60, 'Nd', 6, null, 144.2, [2, 8, 18, 22, 8, 2]],
  [61, 'Pm', 6, null, 145.0, [2, 8, 18, 23, 8, 2]],
  [62, 'Sm', 6, null, 150.4, [2, 8, 18, 24, 8, 2]],
  [63, 'Eu', 6, null, 152.0, [2, 8, 18, 25, 8, 2]],
  [64, 'Gd', 6, null, 157.3, [2, 8, 18, 25, 9, 2]],
  [65, 'Tb', 6, null, 158.9, [2, 8, 18, 27, 8, 2]],
  [66, 'Dy', 6, null, 162.5, [2, 8, 18, 28, 8, 2]],
  [67, 'Ho', 6, null, 164.9, [2, 8, 18, 29, 8, 2]],
  [68, 'Er', 6, null, 167.3, [2, 8, 18, 30, 8, 2]],
  [69, 'Tm', 6, null, 168.9, [2, 8, 18, 31, 8, 2]],
  [70, 'Yb', 6, null, 173.0, [2, 8, 18, 32, 8, 2]],
  [71, 'Lu', 6, null, 175.0, [2, 8, 18, 32, 9, 2]],
  [72, 'Hf', 6, 4, 178.5, [2, 8, 18, 32, 10, 2]],
  [73, 'Ta', 6, 5, 180.9, [2, 8, 18, 32, 11, 2]],
  [74, 'W', 6, 6, 183.8, [2, 8, 18, 32, 12, 2]],
  [75, 'Re', 6, 7, 186.2, [2, 8, 18, 32, 13, 2]],
  [76, 'Os', 6, 8, 190.2, [2, 8, 18, 32, 14, 2]],
  [77, 'Ir', 6, 9, 192.2, [2, 8, 18, 32, 15, 2]],
  [78, 'Pt', 6, 10, 195.1, [2, 8, 18, 32, 17, 1]],
  [79, 'Au', 6, 11, 197.0, [2, 8, 18, 32, 18, 1]],
  [80, 'Hg', 6, 12, 200.6, [2, 8, 18, 32, 18, 2]],
  [81, 'Tl', 6, 13, 204.4, [2, 8, 18, 32, 18, 3]],
  [82, 'Pb', 6, 14, 207.2, [2, 8, 18, 32, 18, 4]],
  [83, 'Bi', 6, 15, 209.0, [2, 8, 18, 32, 18, 5]],
  [84, 'Po', 6, 16, 209.0, [2, 8, 18, 32, 18, 6]],
  [85, 'At', 6, 17, 210.0, [2, 8, 18, 32, 18, 7]],
  [86, 'Rn', 6, 18, 222.0, [2, 8, 18, 32, 18, 8]],
  [87, 'Fr', 7, 1, 223.0, [2, 8, 18, 32, 18, 8, 1]],
  [88, 'Ra', 7, 2, 226.0, [2, 8, 18, 32, 18, 8, 2]],
  [89, 'Ac', 7, null, 227.0, [2, 8, 18, 32, 18, 9, 2]],
  [90, 'Th', 7, null, 232.0, [2, 8, 18, 32, 18, 10, 2]],
  [91, 'Pa', 7, null, 231.0, [2, 8, 18, 32, 20, 9, 2]],
  [92, 'U', 7, null, 238.0, [2, 8, 18, 32, 21, 9, 2]],
  [93, 'Np', 7, null, 237.0, [2, 8, 18, 32, 22, 9, 2]],
  [94, 'Pu', 7, null, 244.0, [2, 8, 18, 32, 24, 8, 2]],
  [95, 'Am', 7, null, 243.0, [2, 8, 18, 32, 25, 8, 2]],
  [96, 'Cm', 7, null, 247.0, [2, 8, 18, 32, 25, 9, 2]],
  [97, 'Bk', 7, null, 247.0, [2, 8, 18, 32, 27, 8, 2]],
  [98, 'Cf', 7, null, 251.0, [2, 8, 18, 32, 28, 8, 2]],
  [99, 'Es', 7, null, 252.0, [2, 8, 18, 32, 29, 8, 2]],
  [100, 'Fm', 7, null, 257.0, [2, 8, 18, 32, 30, 8, 2]],
  [101, 'Md', 7, null, 258.0, [2, 8, 18, 32, 31, 8, 2]],
  [102, 'No', 7, null, 259.0, [2, 8, 18, 32, 32, 8, 2]],
  [103, 'Lr', 7, null, 266.0, [2, 8, 18, 32, 32, 8, 3]],
  [104, 'Rf', 7, 4, 267.0, [2, 8, 18, 32, 32, 10, 2]],
  [105, 'Db', 7, 5, 268.0, [2, 8, 18, 32, 32, 11, 2]],
  [106, 'Sg', 7, 6, 269.0, [2, 8, 18, 32, 32, 12, 2]],
  [107, 'Bh', 7, 7, 270.0, [2, 8, 18, 32, 32, 13, 2]],
  [108, 'Hs', 7, 8, 277.0, [2, 8, 18, 32, 32, 14, 2]],
  [109, 'Mt', 7, 9, 278.0, [2, 8, 18, 32, 32, 15, 2]],
  [110, 'Ds', 7, 10, 281.0, [2, 8, 18, 32, 32, 16, 2]],
  [111, 'Rg', 7, 11, 282.0, [2, 8, 18, 32, 32, 17, 2]],
  [112, 'Cn', 7, 12, 285.0, [2, 8, 18, 32, 32, 18, 2]],
  [113, 'Nh', 7, 13, 286.0, [2, 8, 18, 32, 32, 18, 3]],
  [114, 'Fl', 7, 14, 289.0, [2, 8, 18, 32, 32, 18, 4]],
  [115, 'Mc', 7, 15, 290.0, [2, 8, 18, 32, 32, 18, 5]],
  [116, 'Lv', 7, 16, 293.0, [2, 8, 18, 32, 32, 18, 6]],
  [117, 'Ts', 7, 17, 294.0, [2, 8, 18, 32, 32, 18, 7]],
  [118, 'Og', 7, 18, 294.0, [2, 8, 18, 32, 32, 18, 8]]
];

const REF_BY_Z = new Map(ELEMENTS_REF.map((r) => [r[0], r]));
const KNOWN_SYMS = new Set(ELEMENTS_REF.map((r) => r[1]));

export function verifyElementRecord(rec) {
  const errors = [];
  const ref = REF_BY_Z.get(rec.z);
  if (!ref) return [`Unknown atomic number Z=${rec.z}`];
  const [z, sym, p, g, ram, shells] = ref;
  if (rec.sym !== sym) errors.push(`Z=${z}: sym mismatch (got ${rec.sym}, expected ${sym})`);
  if (rec.p !== p) errors.push(`${sym} (Z=${z}): period mismatch (got ${rec.p}, expected ${p})`);

  const groupOk =
    rec.g === g ||
    (z === 1 && (rec.g === 0 || rec.g === 1 || rec.g === null)) ||
    (g === 18 && rec.g === 0);
  if (!groupOk) errors.push(`${sym} (Z=${z}): group mismatch (got ${rec.g}, expected ${g})`);

  if (!Array.isArray(rec.shells) || rec.shells.length === 0) {
    errors.push(`${sym} (Z=${z}): missing shells array`);
  } else {
    const sum = rec.shells.reduce((a, b) => a + b, 0);
    if (sum !== z) errors.push(`${sym} (Z=${z}): shells sum ${sum} !== Z (${z})`);
    if (JSON.stringify(rec.shells) !== JSON.stringify(shells)) {
      errors.push(`${sym} (Z=${z}): shells mismatch (got [${rec.shells}], expected [${shells}])`);
    }
  }

  if (typeof rec.ram === 'number' && Number.isFinite(rec.ram)) {
    if (Math.abs(rec.ram - ram) > 0.25) {
      errors.push(`${sym} (Z=${z}): RAM mismatch (got ${rec.ram}, expected ~${ram})`);
    }
  } else {
    errors.push(`${sym} (Z=${z}): invalid RAM (${rec.ram})`);
  }
  return errors;
}

export function calcRelativeAtomicMass(isotopes) {
  if (!Array.isArray(isotopes) || isotopes.length === 0) {
    throw new Error('Isotope list must be non-empty');
  }
  let pctSum = 0;
  let weighted = 0;
  for (const iso of isotopes) {
    if (typeof iso.mass !== 'number' || typeof iso.pct !== 'number' || iso.pct < 0) {
      throw new Error(`Invalid isotope entry: ${JSON.stringify(iso)}`);
    }
    pctSum += iso.pct;
    weighted += iso.mass * iso.pct;
  }
  if (Math.abs(pctSum - 100) > 0.2) {
    throw new Error(`Isotope abundances sum to ${pctSum.toFixed(3)}%, expected 100%`);
  }
  const exact = weighted / pctSum;
  return { exact, rounded1dp: Number(exact.toFixed(1)), unitless: true };
}

function parseGroupAtoms(str) {
  const stack = [{}];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
    } else if (ch === ')' || ch === ']') {
      i++;
      let numStr = '';
      while (i < str.length && /\d/.test(str[i])) numStr += str[i++];
      const mult = numStr ? parseInt(numStr, 10) : 1;
      const top = stack.pop();
      const parent = stack[stack.length - 1];
      if (!parent) throw new Error(`Unbalanced bracket in formula "${str}"`);
      for (const [el, cnt] of Object.entries(top)) {
        parent[el] = (parent[el] || 0) + cnt * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let sym = ch;
      i++;
      while (i < str.length && /[a-z]/.test(str[i])) sym += str[i++];
      if (!KNOWN_SYMS.has(sym)) throw new Error(`Unknown element symbol "${sym}" in "${str}"`);
      let numStr = '';
      while (i < str.length && /\d/.test(str[i])) numStr += str[i++];
      const cnt = numStr ? parseInt(numStr, 10) : 1;
      const cur = stack[stack.length - 1];
      cur[sym] = (cur[sym] || 0) + cnt;
    } else {
      throw new Error(`Unexpected char "${ch}" in formula "${str}"`);
    }
  }
  if (stack.length !== 1) throw new Error(`Unclosed bracket in formula "${str}"`);
  return stack[0];
}

export function parseFormula(raw) {
  let s = raw.trim().replace(/\s*\((s|l|g|aq)\)$/i, '').replace(/−/g, '-');
  if (s === 'e-' || s === 'e^-') return { atoms: {}, charge: -1 };
  let charge = 0;
  // Extract trailing charge e.g. ^2-, ^2+, ^-, ^+, or bare trailing + / -
  const cm = s.match(/\^(\d*)([+-])$/) || s.match(/([+-])$/);
  if (cm) {
    const mag = cm[1] && /^\d+$/.test(cm[1]) ? parseInt(cm[1], 10) : 1;
    const sign = cm[cm.length - 1] === '-' ? -1 : 1;
    charge = sign * mag;
    s = s.slice(0, s.length - cm[0].length);
  }
  const atoms = {};
  const parts = s.split(/[·.]/);
  for (const part of parts) {
    const pm = part.match(/^(\d+)?(.+)$/);
    if (!pm) throw new Error(`Invalid formula segment "${part}"`);
    const mult = pm[1] ? parseInt(pm[1], 10) : 1;
    const sub = parseGroupAtoms(pm[2]);
    for (const [el, cnt] of Object.entries(sub)) {
      atoms[el] = (atoms[el] || 0) + cnt * mult;
    }
  }
  return { atoms, charge };
}

function sumSide(sideStr) {
  const atoms = {};
  let charge = 0;
  // Split on " + " so ion charges like "H+" or "Fe^2+" stay attached
  const terms = sideStr.trim().split(/\s+\+\s+/);
  for (const term of terms) {
    const tm = term.trim().match(/^(\d+)?\s*(.+)$/);
    if (!tm) throw new Error(`Invalid term "${term}"`);
    const coeff = tm[1] ? parseInt(tm[1], 10) : 1;
    const parsed = parseFormula(tm[2]);
    for (const [el, cnt] of Object.entries(parsed.atoms)) {
      atoms[el] = (atoms[el] || 0) + cnt * coeff;
    }
    charge += parsed.charge * coeff;
  }
  return { atoms, charge };
}

export function checkEquationBalance(eqStr) {
  const parts = eqStr.split(/\s*(?:->|→|⇌|<=>)\s*/);
  if (parts.length !== 2) return { balanced: false, error: `Expected single arrow in "${eqStr}"` };
  const lhs = sumSide(parts[0]);
  const rhs = sumSide(parts[1]);
  const allEls = new Set([...Object.keys(lhs.atoms), ...Object.keys(rhs.atoms)]);
  const atomDiffs = {};
  for (const el of allEls) {
    const diff = (rhs.atoms[el] || 0) - (lhs.atoms[el] || 0);
    if (diff !== 0) atomDiffs[el] = diff;
  }
  const chargeDiff = rhs.charge - lhs.charge;
  const balanced = Object.keys(atomDiffs).length === 0 && chargeDiff === 0;
  return { balanced, atomDiffs, lhsCharge: lhs.charge, rhsCharge: rhs.charge, chargeDiff };
}

const VSEPR_REF = {
  '2:0': { shape: 'linear', angleDeg: 180 },
  '3:0': { shape: 'trigonal planar', angleDeg: 120 },
  '2:1': { shape: 'bent', angleDeg: 117 },
  '4:0': { shape: 'tetrahedral', angleDeg: 109.5 },
  '3:1': { shape: 'trigonal pyramidal', angleDeg: 107 },
  '2:2': { shape: 'bent', angleDeg: 104.5 },
  '5:0': { shape: 'trigonal bipyramidal', angleDeg: [90, 120] },
  '6:0': { shape: 'octahedral', angleDeg: 90 }
};

export function verifyVseprGeometry(bp, lp) {
  return VSEPR_REF[`${bp}:${lp}`] || null;
}

const CRYSTAL_REF = {
  NaCl: { type: 'giant ionic', coordination: '6:6', unitCellFormulaUnits: 4, solidBondSticksAllowed: false },
  CsCl: { type: 'giant ionic', coordination: '8:8', unitCellFormulaUnits: 1, solidBondSticksAllowed: false },
  diamond: { type: 'giant covalent', coordination: '4', unitCellAtoms: 8, solidBondSticksAllowed: true },
  graphite: { type: 'giant covalent layered', coordination: '3', interlayerForce: "van der Waals'", solidBondSticksAllowed: true },
  SiO2: { type: 'giant covalent', coordination: '4:2', solidBondSticksAllowed: true },
  FCC: { type: 'metallic unit cell', atomsPerUnitCell: 4, formula: '8*(1/8) + 6*(1/2) = 4' },
  BCC: { type: 'metallic unit cell', atomsPerUnitCell: 2, formula: '8*(1/8) + 1 = 2' },
  SC: { type: 'metallic unit cell', atomsPerUnitCell: 1, formula: '8*(1/8) = 1' }
};

export function verifyCrystalStructure(name) {
  return CRYSTAL_REF[name] || null;
}

const TRAP_PATTERNS = [
  { id: 'K01-POLAR-BONDS', severity: 'P1', re: /polar\s+bonds\s+cancel/i, msg: 'Use "bond polarities cancel each other" (not "polar bonds cancel").' },
  { id: 'K25-ADSORBANCE', severity: 'P1', re: /\badsorbance\b/i, msg: 'Typo: use "absorbance" (吸光度) or "adsorption" (吸附).' },
  { id: 'SPELLING-VOLTAMETER', severity: 'P1', re: /\bvoltameter\b/i, msg: 'Typo: use "voltmeter" (伏特計).' },
  { id: 'SPELLING-SUBSITUATION', severity: 'P1', re: /\bsubsituation\b/i, msg: 'Typo: use "substitution".' },
  { id: 'GIANT-MOLECULE', severity: 'P1', re: /\b(NaCl|KI|SiO2|SiO₂|diamond)\s+molecules?\b/i, msg: 'Giant ionic/covalent lattices do NOT consist of molecules.' },
  { id: 'BANNED-METALLIC-BOND', severity: 'P1', re: /\b(giant\s+metallic\s+bond|metallic\s+bone)\b/i, msg: 'Use "metallic bond" (not "giant metallic bond" / "metallic bone").' },
  { id: 'IODINE-PURPLE-SOLID', severity: 'P1', re: /purple\s+solid\s+iodine|碘.*?紫色固體/i, msg: 'Solid iodine I₂(s) is BLACK/dark grey; only iodine vapour is purple.' },
  { id: 'GROUP-IDENTICAL-PROP', severity: 'P1', re: /identical\s+chemical\s+properties|化學性質完全相同/i, msg: 'Same group elements have SIMILAR (not identical) chemical properties.' },
  { id: 'MALFORMED-ION-CHARGE', severity: 'P2', re: /\b(?:Mg|Ca|Fe|Cu|Zn|Pb|Ba|Sr)\+2\b|\b(?:Al|Fe|Cr)\+3\b|\b(?:O|S)-2\b|\b(?:Cl|Br|I|F)-1\b/, msg: 'Write ion charge sign AFTER digit (e.g., Mg²⁺, O²⁻, Cl⁻).' },
  { id: 'SILICON-MAINLAND', severity: 'P2', re: /硅(?!酸)/, msg: 'HK Traditional Chinese standard for silicon is 矽 (not 硅).' }
];

const EXEMPT_CONTEXT_RE = /(not\b|never\b|wrong|incorrect|avoid|ban|trap|✗|✘|×|切勿|不是|並非|非|錯寫|誤寫|誤稱|誤以為|不要|禁語|勿寫|不可寫|not accept)/i;

export function scanHkeaaTextTraps(text, filename = '<input>') {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const rule of TRAP_PATTERNS) {
      if (rule.re.test(line)) {
        // Skip explicit "trap / NOT X" warning lines unless it's an unambiguous spelling typo
        const isTypo = rule.id.startsWith('SPELLING-') || rule.id === 'K25-ADSORBANCE' || rule.id === 'BANNED-METALLIC-BOND';
        if (!isTypo && EXEMPT_CONTEXT_RE.test(line)) continue;
        // Isotopes (same proton & e⁻ count) DO share identical chemical properties; only same-GROUP elements are "similar"
        if (rule.id === 'GROUP-IDENTICAL-PROP') {
          const ctxWin = lines.slice(Math.max(0, idx - 4), idx + 1).join(' ');
          const mentionsIsotope = /isotop|同位素|氯三十五|³⁵|³⁷/i.test(ctxWin);
          const mentionsGroup = /same\s+group|同族|同屬一族|group\s+[0I1-7V]|alkali\s+metal|halogen|noble\s+gas|鹼金屬|鹵素|貴氣體/i.test(ctxWin);
          if (mentionsIsotope && !mentionsGroup) continue;
        }
        findings.push({
          file: filename,
          line: idx + 1,
          id: rule.id,
          severity: rule.severity,
          msg: rule.msg,
          snippet: line.trim().slice(0, 140)
        });
      }
    }
  });
  return findings;
}

function runSelfcheck() {
  const failures = [];
  const assert = (cond, label) => {
    if (!cond) failures.push(label);
  };

  // 1. All 118 reference elements internal consistency
  assert(ELEMENTS_REF.length === 118, 'ELEMENTS_REF must have 118 elements');
  for (const [z, sym, p, g, ram, shells] of ELEMENTS_REF) {
    const sum = shells.reduce((a, b) => a + b, 0);
    assert(sum === z, `REF shell sum mismatch for ${sym}: ${sum} !== ${z}`);
    if (z <= 20) assert(shells.length === p, `Core element ${sym} shell count mismatch`);
    assert(ram > 0, `Invalid RAM for ${sym}`);
  }

  // 2. Pb vs Pb2+ 6 occupied shells (2016 1A Q20)
  const pb = REF_BY_Z.get(82);
  const pbShells = pb[5];
  const pb2Shells = [...pbShells.slice(0, -1), pbShells[pbShells.length - 1] - 2];
  assert(pbShells.length === 6 && pb2Shells.length === 6, 'Pb and Pb2+ must both have 6 occupied shells');
  assert(JSON.stringify(pb2Shells) === JSON.stringify([2, 8, 18, 32, 18, 2]), 'Pb2+ shells must be [2,8,18,32,18,2]');

  // 3. Isotope Ar calculations (unitless)
  const clAr = calcRelativeAtomicMass([{ mass: 35, pct: 75.4 }, { mass: 37, pct: 24.6 }]);
  assert(clAr.rounded1dp === 35.5 && clAr.unitless === true, `Cl Ar got ${clAr.rounded1dp}`);
  const bAr = calcRelativeAtomicMass([{ mass: 10, pct: 19.7 }, { mass: 11, pct: 80.3 }]);
  assert(bAr.rounded1dp === 10.8, `B Ar got ${bAr.rounded1dp}`);
  const brAr = calcRelativeAtomicMass([{ mass: 79, pct: 55.0 }, { mass: 81, pct: 45.0 }]);
  assert(brAr.rounded1dp === 79.9, `Br Ar got ${brAr.rounded1dp}`);

  // 4. Chemical & Redox equation balancing (atoms + net charge)
  const eq1 = checkEquationBalance('Cr2O7^2- + 14H+ + 6Fe^2+ -> 2Cr^3+ + 6Fe^3+ + 7H2O');
  assert(eq1.balanced === true, `Dichromate redox failed: ${JSON.stringify(eq1)}`);
  const eq2 = checkEquationBalance('CaCO3 + 2HCl -> CaCl2 + H2O + CO2');
  assert(eq2.balanced === true, `CaCO3 + HCl failed: ${JSON.stringify(eq2)}`);
  const eq3 = checkEquationBalance('CuSO4·5H2O -> CuSO4 + 5H2O');
  assert(eq3.balanced === true, `Hydrate decomposition failed: ${JSON.stringify(eq3)}`);
  const eq4 = checkEquationBalance('Ca(OH)2 + 2HNO3 -> Ca(NO3)2 + 2H2O');
  assert(eq4.balanced === true, `Neutralisation failed: ${JSON.stringify(eq4)}`);
  const eq5 = checkEquationBalance('2Na + 2H2O -> 2NaOH + H2');
  assert(eq5.balanced === true, `Na + H2O failed: ${JSON.stringify(eq5)}`);
  const eqBad = checkEquationBalance('Fe^2+ -> Fe^3+');
  assert(eqBad.balanced === false && eqBad.chargeDiff === 1, 'Unbalanced half-eq must fail');

  // 5. VSEPR & Crystal checks
  assert(verifyVseprGeometry(4, 0)?.angleDeg === 109.5, 'Tetrahedral angle check');
  assert(verifyVseprGeometry(3, 1)?.shape === 'trigonal pyramidal', 'NH3 shape check');
  assert(verifyVseprGeometry(2, 2)?.angleDeg === 104.5, 'H2O angle check');
  assert(verifyCrystalStructure('NaCl')?.coordination === '6:6', 'NaCl coordination');
  assert(verifyCrystalStructure('NaCl')?.solidBondSticksAllowed === false, 'NaCl no covalent sticks');
  assert(verifyCrystalStructure('CsCl')?.coordination === '8:8', 'CsCl coordination');
  assert(verifyCrystalStructure('FCC')?.atomsPerUnitCell === 4, 'FCC atoms === 4');
  assert(verifyCrystalStructure('BCC')?.atomsPerUnitCell === 2, 'BCC atoms === 2');

  // 6. Trap scanner positive & negative exemption tests
  assert(scanHkeaaTextTraps('polar bonds cancel each other').length === 1, 'Should catch polar bonds cancel');
  assert(scanHkeaaTextTraps('Do NOT write polar bonds cancel each other').length === 0, 'Should exempt warning line');
  assert(scanHkeaaTextTraps('measured adsorbance at 520 nm').length === 1, 'Should catch adsorbance');
  assert(scanHkeaaTextTraps('solid NaCl molecule').length === 1, 'Should catch NaCl molecule');
  assert(scanHkeaaTextTraps('Mg+2 ion').length === 1, 'Should catch Mg+2');
  assert(scanHkeaaTextTraps('Mg²⁺ ion').length === 0, 'Should accept Mg²⁺');

  const ok = failures.length === 0;
  console.log(JSON.stringify({ ok, mode: 'selfcheck', elementsRef: ELEMENTS_REF.length, failures }, null, 2));
  process.exit(ok ? 0 : 1);
}

function runAuditChemData(targetPath) {
  const full = path.resolve(targetPath);
  if (!fs.existsSync(full)) {
    console.error(`File not found: ${full}`);
    process.exit(1);
  }
  const code = fs.readFileSync(full, 'utf8');
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: targetPath, timeout: 2000 });
  const elements = sandbox.window?.CHEM_DATA?.ELEMENTS;
  if (!Array.isArray(elements)) {
    console.error(`No window.CHEM_DATA.ELEMENTS array found in ${targetPath}`);
    process.exit(1);
  }
  const issues = [];
  if (elements.length !== 118) {
    issues.push(`Expected 118 elements, got ${elements.length}`);
  }
  for (const rec of elements) {
    for (const err of verifyElementRecord(rec)) issues.push(err);
  }
  const ok = issues.length === 0;
  console.log(JSON.stringify({ ok, mode: 'audit-chem-data', file: targetPath, elementsChecked: elements.length, issuesCount: issues.length, issues }, null, 2));
  process.exit(ok ? 0 : 1);
}

function runAuditText(files) {
  const allFindings = [];
  for (const f of files) {
    const full = path.resolve(f);
    if (!fs.existsSync(full)) {
      allFindings.push({ file: f, line: 0, id: 'FILE-MISSING', severity: 'P0', msg: 'File not found', snippet: '' });
      continue;
    }
    const text = fs.readFileSync(full, 'utf8');
    allFindings.push(...scanHkeaaTextTraps(text, f));
  }
  const p0p1 = allFindings.filter((x) => x.severity === 'P0' || x.severity === 'P1').length;
  const ok = p0p1 === 0;
  console.log(JSON.stringify({ ok, mode: 'audit-text', filesChecked: files.length, p0p1Count: p0p1, totalFindings: allFindings.length, findings: allFindings }, null, 2));
  process.exit(ok ? 0 : 1);
}

const args = process.argv.slice(2);
if (args[0] === '--selfcheck') {
  runSelfcheck();
} else if (args[0] === '--audit-chem-data' && args[1]) {
  runAuditChemData(args[1]);
} else if (args[0] === '--audit-text' && args.length >= 2) {
  runAuditText(args.slice(1));
} else {
  console.error('Usage: node scripts/verify_chemistry_ssot.mjs --selfcheck | --audit-chem-data <path> | --audit-text <file...>');
  process.exit(2);
}
