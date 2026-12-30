// Zero-DOM Pure-Function HKDSE Chemistry Solver (IEEE-754 internally; display formatting isolated)
import { BY_SYM, ISOTOPES } from './elementsData.js';
import { DEDUCE_CASES, ION_MIGRATION_EXPS, STRUCTURES, UNSTABLE_ION_PAIRS } from './bondingData.js';

const SUP_DIGITS = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','−':'⁻' };
const SUB_DIGITS = { '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉' };

export function toSup(str) {
  return String(str).replace(/[0-9+\-−]/g, (c) => SUP_DIGITS[c] || c);
}

export function toSub(str) {
  return String(str).replace(/[0-9]/g, (c) => SUB_DIGITS[c] || c);
}

export function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { const t = x % y; x = y; y = t; }
  return x || 1;
}

// P0-1 FIX: Always determine most-abundant isotope dynamically from max pct!
export function getMostAbundantIsotope(sym) {
  const entry = ISOTOPES[sym];
  if (!entry || !entry.iso.length) return null;
  return entry.iso.reduce((best, cur) => (cur.pct > best.pct ? cur : best), entry.iso[0]);
}

export function computeWeightedRAM(isoEntries) {
  if (!Array.isArray(isoEntries) || isoEntries.length === 0) {
    throw new Error('isoEntries must be non-empty');
  }
  let pctSum = 0;
  let weighted = 0;
  for (const row of isoEntries) {
    if (typeof row.m !== 'number' || typeof row.pct !== 'number' || row.pct < 0) {
      throw new Error(`Invalid isotope entry: ${JSON.stringify(row)}`);
    }
    pctSum += row.pct;
    weighted += row.m * row.pct;
  }
  if (pctSum <= 0) return { exact: 0, display1dp: '0.0', pctSum: 0, unitless: true };
  const exact = weighted / pctSum;
  return { exact, display1dp: exact.toFixed(1), pctSum, unitless: true };
}

// Guarded ionic pair solver (rejects H, He, Be, B, C, Si, noble gases, transition metals)
export function computeIonicPair(metalSym, nonMetalSym) {
  const m = typeof metalSym === 'string' ? BY_SYM[metalSym] : metalSym;
  const nm = typeof nonMetalSym === 'string' ? BY_SYM[nonMetalSym] : nonMetalSym;
  if (!m || !nm) return null;
  if (m.z > 20 || nm.z > 20) return null;
  if (![1, 2, 13].includes(m.g) || m.sym === 'H' || m.sym === 'Be' || m.sym === 'B') return null;
  if (![15, 16, 17].includes(nm.g)) return null;

  const cM = m.shells[m.shells.length - 1];
  const cNM = 8 - nm.shells[nm.shells.length - 1];
  if (cM < 1 || cM > 3 || cNM < 1 || cNM > 3) return null;

  const d = gcd(cM, cNM);
  const nM = cNM / d;
  const nNM = cM / d;
  const formula = `${m.sym}${nM > 1 ? toSub(nM) : ''}${nm.sym}${nNM > 1 ? toSub(nNM) : ''}`;
  const mChargeDisp = `${cM > 1 ? toSup(cM) : ''}⁺`;
  const nmChargeDisp = `${cNM > 1 ? toSup(cNM) : ''}⁻`;
  const mIonShells = m.shells.slice(0, -1);
  const nmIonShells = [...nm.shells.slice(0, -1), 8];
  const mIonRadiusPm = m.ionicRadiusPm || Math.round(m.atomicRadiusPm * 0.56);
  const nmIonRadiusPm = nm.ionicRadiusPm || Math.round(nm.atomicRadiusPm * 1.65);

  return {
    m, nm, cM, cNM, nM, nNM,
    formula,
    mChargeDisp, nmChargeDisp,
    mIonShells, nmIonShells,
    mIonRadiusPm, nmIonRadiusPm,
    transferredTotal: nM * cM,
    cationSmallerThanAnion: mIonRadiusPm < nmIonRadiusPm,
  };
}

export function buildPolyFormula(cat, an) {
  if (!cat || !an) return null;
  const d = gcd(cat.charge, an.charge);
  const nC = an.charge / d;
  const nA = cat.charge / d;
  const cPart = nC > 1 ? (cat.poly ? `(${cat.sym})${toSub(nC)}` : `${cat.sym}${toSub(nC)}`) : cat.sym;
  const aPart = nA > 1 ? (an.poly ? `(${an.sym})${toSub(nA)}` : `${an.sym}${toSub(nA)}`) : an.sym;
  const pairKey = `${cat.key}_${an.key}`;
  const unstableWarning = UNSTABLE_ION_PAIRS.has(pairKey);
  return {
    formula: `${cPart}${aPart}`,
    nC, nA,
    nameZh: `${an.nameZh}${cat.nameZh}`,
    nameEn: `${cat.nameEn} ${an.nameEn}`,
    unstableWarning,
    warningZh: unstableWarning ? '注意：此交叉配方在常溫水溶液中會水解、分解或發生氧化還原，僅作正式交叉書寫練習。' : null,
    warningEn: unstableWarning ? 'Note: This formal criss-cross pair hydrolyses, decomposes, or undergoes redox in water.' : null,
  };
}

// P1-5 FIX: Dynamic observation text for Ethanol vs aqueous electrolyte!
export function getMigrationState(expKey, { ethanol = false, reversed = false } = {}) {
  const exp = ION_MIGRATION_EXPS[expKey] || ION_MIGRATION_EXPS.KMnO4;
  const isEthanolActive = exp.type === 'paper' && ethanol;
  if (isEthanolActive) {
    return {
      exp,
      isConducting: false,
      isEthanolActive: true,
      reversed,
      mediumZh: '乙醇 (Ethanol · 非電解質分子液體)',
      mediumEn: 'Ethanol (non-electrolyte molecular liquid)',
      obsZh: '無明顯遷移：乙醇由中性分子組成，不含可自由移動的離子，不導電，因此有色離子停留在原位！(DSE 2019 1A Q2 原理)',
      obsEn: 'NO observable migration: ethanol consists of neutral molecules with NO mobile ions, so it does not conduct and coloured ions stay put! (DSE 2019 1A Q2 concept)',
    };
  }
  const revNoteZh = reversed
    ? (exp.key === 'FeK3FeCN6'
        ? '【已反接電源】Fe²⁺ 與 Fe(CN)₆³⁻ 被拉向各自相鄰電極而分開，無色 K⁺ 與 SO₄²⁻ 移向中央，故無藍色沉澱出現！'
        : '【已反接電源】電極正負互換，陰／陽離子立即改向對側電極遷移！')
    : '';
  const revNoteEn = reversed
    ? (exp.key === 'FeK3FeCN6'
        ? '[Polarity reversed] Fe²⁺ and Fe(CN)₆³⁻ are pulled away from the centre while colourless K⁺ and SO₄²⁻ migrate towards the centre → NO blue precipitate forms!'
        : '[Polarity reversed] Electrodes swapped — cations and anions reverse direction immediately!')
    : '';
  return {
    exp,
    isConducting: true,
    isEthanolActive: false,
    reversed,
    mediumZh: exp.mediumZh,
    mediumEn: exp.mediumEn,
    obsZh: revNoteZh ? (exp.key === 'FeK3FeCN6' ? revNoteZh : `${revNoteZh} ${exp.obsZh}`) : exp.obsZh,
    obsEn: revNoteEn ? (exp.key === 'FeK3FeCN6' ? revNoteEn : `${revNoteEn} ${exp.obsEn}`) : exp.obsEn,
  };
}

export function getStructureConductivity(structKey, tempC, forceMolten = false) {
  const s = STRUCTURES[structKey] || STRUCTURES.NaCl;
  const melted = tempC >= s.mpC || forceMolten;
  if (s.type === 'GM') {
    return {
      conducts: true,
      carrierZh: '離域電子 (delocalised electrons)',
      carrierEn: 'delocalised electrons',
      state: tempC >= s.bpC ? 'gas' : (melted ? 'liquid' : 'solid'),
    };
  }
  if (s.key === 'graphite') {
    const sublimed = tempC >= s.mpC;
    return {
      conducts: !sublimed,
      carrierZh: sublimed ? '無（1 atm 高溫昇華成氣態碳原子）' : '離域電子 (delocalised electrons)',
      carrierEn: sublimed ? 'none (sublimes at 1 atm)' : 'delocalised electrons',
      state: sublimed ? 'gas (sublimed)' : 'solid',
    };
  }
  if (s.type === 'GI') {
    return {
      conducts: melted,
      carrierZh: melted ? '可自由移動的離子 (mobile ions)' : '無（離子固定於晶格中）',
      carrierEn: melted ? 'mobile ions' : 'none (ions fixed in lattice)',
      state: tempC >= s.bpC ? 'gas' : (melted ? 'molten' : 'solid'),
    };
  }
  if (s.key === 'CO2') {
    return {
      conducts: false,
      carrierZh: '無（無離域電子，亦無流動離子）',
      carrierEn: 'none (no delocalised e⁻ or mobile ions)',
      state: tempC >= s.mpC ? 'gas (sublimed)' : 'solid',
    };
  }
  if (s.key === 'I2') {
    return {
      conducts: false,
      carrierZh: '無（無離域電子，亦無流動離子）',
      carrierEn: 'none (no delocalised e⁻ or mobile ions)',
      state: tempC >= s.bpC ? 'gas' : (melted ? 'liquid + purple vapour' : 'solid'),
    };
  }
  return {
    conducts: false,
    carrierZh: '無（無離域電子，亦無流動離子）',
    carrierEn: 'none (no delocalised e⁻ or mobile ions)',
    state: tempC >= s.bpC ? 'gas' : (melted ? 'liquid' : 'solid'),
  };
}

// P1-12 FIX: Pure numeric deduction tree with explicit Hg / Graphite / HCl detours (threshold 500°C covers NaCl 801°C & CsCl 645°C!)
export function evaluateDeductionPath(dc) {
  const c = typeof dc === 'string' ? DEDUCE_CASES.find((x) => x.key === dc) : dc;
  if (!c) return null;
  const highMp = c.mpC >= 500;
  const path = [];
  if (c.solidCond) {
    path.push('solidCond_yes');
    if (c.isMetal) {
      path.push('isMetal_yes', 'GM');
    } else {
      path.push('isMetal_no', 'detour_graphite', 'GC');
    }
  } else if (highMp) {
    path.push('solidCond_no', 'highMp_yes');
    if (c.moltenCond) {
      path.push('moltenCond_yes', 'GI');
    } else {
      path.push('moltenCond_no', 'GC');
    }
  } else {
    path.push('solidCond_no', 'highMp_no', 'SM');
  }
  return {
    caseObj: c,
    path,
    deduced: c.expect,
    hasDetour: c.isException === 'Hg' || c.isException === 'graphite' || c.isException === 'HCl',
  };
}

// P1-13 FIX: Idempotent map-based quiz scoring — Prev/Next can NEVER double-count!
export function evaluateQuizScore(answersMap, bank) {
  let answered = 0;
  let correct = 0;
  for (let i = 0; i < bank.length; i++) {
    if (Object.prototype.hasOwnProperty.call(answersMap, i)) {
      answered++;
      if (answersMap[i] === bank[i].ans) correct++;
    }
  }
  return { answered, correct, total: bank.length, pct: bank.length ? Math.round((correct / bank.length) * 100) : 0 };
}
