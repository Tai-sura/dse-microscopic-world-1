// Zero-DOM Pure-Function Periodic Table Backbone & Element-to-Topic Linking SSOT
// Connects all 118 elements to HKDSE Microscopic World I 3D PBR modes, presets & killer traps.
import { BY_SYM, GROUP_TRENDS } from './elementsData.js';
import {
  COV_MOLS,
  DEDUCE_CASES,
  ION_MIGRATION_EXPS,
  NAMING_ANIONS,
  NAMING_CATIONS,
  POLYATOMIC_IONS,
  RMM_CASES,
  STRUCTURES,
} from './bondingData.js';
import { computeIonicPair } from './chemSolver.js';

export const VALID_PT_SCOPES = new Set([20, 36, 118]);
export const VALID_PT_MODES = new Set(['category', 'shells', 'bonding']);

export const IONIC_TRANSFER_METALS = new Set(['Li', 'Na', 'K', 'Mg', 'Ca', 'Al']);
export const IONIC_TRANSFER_NONMETALS = new Set(['N', 'O', 'F', 'S', 'Cl']);

const GC_SYMS = new Set(['B', 'C', 'Si', 'Ge']);
const METALLOID_SM_SYMS = new Set(['As', 'Sb', 'Te']);
const METAL_CATS = new Set(['alkali', 'alkaline', 'transition', 'post', 'lanthanide', 'actinide']);

const STRUCT_SYMS = {
  NaCl: { primary: ['Na'], secondary: ['Cl'] },
  CsCl: { primary: ['Cs'], secondary: ['Cl'] },
  Cu: { primary: ['Cu'], secondary: [] },
  diamond: { primary: ['C'], secondary: [] },
  graphite: { primary: ['C'], secondary: [] },
  SiO2: { primary: ['Si'], secondary: ['O'] },
  I2: { primary: ['I'], secondary: [] },
  CO2: { primary: ['C'], secondary: ['O'] },
};

const COV_SYMS = {
  H2: ['H'],
  Cl2: ['Cl'],
  HCl: ['H', 'Cl'],
  O2: ['O'],
  N2: ['N'],
  H2O: ['H', 'O'],
  NH3: ['N', 'H'],
  CH4: ['C', 'H'],
  CCl4: ['C', 'Cl'],
  CO2: ['C', 'O'],
  NH4: ['N', 'H'],
  H3O: ['H', 'O'],
  BF4: ['B', 'F'],
  CO: ['C', 'O'],
};

const RMM_SYMS = {
  N2: ['N'],
  SO3: ['S', 'O'],
  CH3COOH: ['C', 'H', 'O'],
  MgCl2: ['Mg', 'Cl'],
  Al2SO43: ['Al', 'S', 'O'],
  SO4: ['S', 'O'],
  CuNO32_3H2O: ['Cu', 'N', 'O', 'H'],
};

const MIG_SYMS = {
  KMnO4: { primary: ['Mn'], secondary: ['K'] },
  FeK3FeCN6: { primary: ['Fe'], secondary: [] },
  CuCr2O7: { primary: ['Cu'], secondary: ['Cr'] },
  Cr2SO43: { primary: ['Cr'], secondary: ['S'] },
};

const DEDUCE_SYMS = {
  NaCl: ['Na', 'Cl'],
  SiC: ['Si', 'C'],
  SiO2: ['Si', 'O'],
  Cu: ['Cu'],
  Al: ['Al'],
  Hg: ['Hg'],
  graphite: ['C'],
  hBN: ['B', 'N'],
  I2: ['I'],
  glucose: ['C', 'H', 'O'],
  HCl: ['H', 'Cl'],
};

const STRUCT_CLICK_MAP = {
  Na: 'NaCl',
  Cl: 'NaCl',
  Cs: 'CsCl',
  Cu: 'Cu',
  Si: 'SiO2',
  O: 'SiO2',
  I: 'I2',
};

const COV_CLICK_MAP = {
  H: 'H2',
  B: 'BF4',
  C: 'CO',
  N: 'NH3',
  O: 'H2O',
  F: 'BF4',
  Cl: 'HCl',
};

export const GROUP_HEADERS = [
  { col: 1, label: 'I' },
  { col: 2, label: 'II' },
  { col: 3, span: 10, labelZh: '過渡金屬 Transition Metals', labelEn: 'Transition Metals' },
  { col: 13, label: 'III' },
  { col: 14, label: 'IV' },
  { col: 15, label: 'V' },
  { col: 16, label: 'VI' },
  { col: 17, label: 'VII' },
  { col: 18, label: '0' },
];

export const PT_LEGENDS = {
  category: [
    { cls: 'pt-cat-alkali', zh: '第 I 族鹼金屬', en: 'Group I Alkali' },
    { cls: 'pt-cat-alkaline', zh: '第 II 族鹼土金屬', en: 'Group II Alkaline' },
    { cls: 'pt-cat-transition', zh: '過渡金屬', en: 'Transition' },
    { cls: 'pt-cat-post', zh: '其他金屬', en: 'Other Metals' },
    { cls: 'pt-cat-metalloid', zh: '類金屬', en: 'Metalloids' },
    { cls: 'pt-cat-nonmetal', zh: '非金屬（H 無族置中）', en: 'Non-metals (H: No Group)' },
    { cls: 'pt-cat-halogen', zh: '第 VII 族鹵素', en: 'Group VII Halogens' },
    { cls: 'pt-cat-noble', zh: '第 0 族貴氣體', en: 'Group 0 Noble' },
    { cls: 'pt-cat-lanthanide', zh: '鑭系 (57–71)', en: 'Lanthanides' },
    { cls: 'pt-cat-actinide', zh: '錒系 (89–103)', en: 'Actinides' },
  ],
  shells: [
    { swatch: '#0ea5e9', zh: '1 層', en: '1 shell' },
    { swatch: '#10b981', zh: '2 層', en: '2 shells' },
    { swatch: '#f59e0b', zh: '3 層', en: '3 shells' },
    { swatch: '#ef4444', zh: '4 層', en: '4 shells' },
    { swatch: '#8b5cf6', zh: '5 層', en: '5 shells' },
    { swatch: '#06b6d4', zh: '6 層', en: '6 shells' },
    { swatch: '#ec4899', zh: '7 層', en: '7 shells' },
    { swatch: '#dc2626', dashed: false, zh: 'Pd 例外：第 5 週期但只有 4 層 (2,8,18,18)', en: 'Pd exception: Period 5, 4 shells (2,8,18,18)' },
  ],
  bonding: [
    { cls: 'pt-bond-gm', zh: '巨型金屬 (GM)', en: 'Giant Metallic (GM)' },
    { cls: 'pt-bond-gc', zh: '巨型共價 (GC：B, C, Si, Ge)', en: 'Giant Covalent (GC)' },
    { cls: 'pt-bond-metalloid', zh: '其他類金屬 (As, Sb, Te)', en: 'Other metalloids (As, Sb, Te)' },
    { cls: 'pt-bond-sm', zh: '簡單分子 (SM)', en: 'Simple Molecular (SM)' },
    { cls: 'pt-bond-noble', zh: '貴氣體單原子 (0)', en: 'Group 0 Monatomic' },
  ],
};

export function getElementBondingClass(el) {
  if (!el) return 'sm';
  if (el.cat === 'noble') return 'noble';
  if (GC_SYMS.has(el.sym)) return 'gc';
  if (METALLOID_SM_SYMS.has(el.sym)) return 'metalloid';
  if (METAL_CATS.has(el.cat)) return 'gm';
  return 'sm';
}

export function getElementCellMeta(el, colorMode = 'category', lang = 'zh') {
  if (!el) return '';
  if (colorMode === 'shells') {
    return el.shells.length <= 4
      ? el.shells.join(',')
      : `${el.shells.length}s·${el.shells[el.shells.length - 1]}e`;
  }
  if (colorMode === 'bonding') {
    const b = getElementBondingClass(el);
    if (b === 'gm') return 'GM';
    if (b === 'gc') return 'GC';
    if (b === 'metalloid') return 'Semi';
    if (b === 'noble') return '0';
    return 'SM';
  }
  return lang === 'zh'
    ? el.zh
    : (Number.isInteger(el.ram) ? `${el.ram}.0` : String(el.ram));
}

export function getPeriodicContext(scientific, learning = {}) {
  const sc = scientific || {};
  const lr = learning || {};
  const primarySyms = new Set();
  const secondarySyms = new Set();
  const pulseSyms = new Set();
  let highlightSet = null;
  let anchorSym = BY_SYM[sc.elSym] ? sc.elSym : 'Na';

  const curEl = BY_SYM[anchorSym] || BY_SYM.Na;
  let statusZh = `${curEl.sym} · Z=${curEl.z} (${curEl.shells.join(', ')})`;
  let statusEn = `${curEl.sym} · Z=${curEl.z} (${curEl.shells.join(', ')})`;
  let hintZh = '點選任意元素即時同步下方 3D 模型與相關課題連結';
  let hintEn = 'Click any element to sync the 3D PBR stage and linked topics below';

  // Click PT Quiz overrides highlighting so answers are NEVER leaked!
  if (lr.quizOpen && lr.quizBank === 'click') {
    const ans = lr.quizAnswersClick?.[lr.quizIdx];
    if (ans && BY_SYM[ans]) primarySyms.add(ans);
    statusZh = ans ? `已選答案：${ans}` : '點擊週期表作答中';
    statusEn = ans ? `Selected: ${ans}` : 'Click an element to answer';
    hintZh = '直接於上方週期表點選題目所指元素作答';
    hintEn = 'Click the element matching the quiz prompt above';
    return { primarySyms, secondarySyms, highlightSet: null, pulseSyms, anchorSym: ans && BY_SYM[ans] ? ans : anchorSym, statusZh, statusEn, hintZh, hintEn };
  }

  if (sc.mode === 'atoms') {
    primarySyms.add(curEl.sym);
    if (curEl.sym === 'Pb' && sc.showIon) pulseSyms.add('Pb');
    hintZh = '已選取單一原子／離子 · 可點「電子層數」對照週期與殼數';
    hintEn = 'Active Bohr atom / ion · Switch to Shells view to match period & shells';
  } else if (sc.mode === 'trends') {
    const tr = GROUP_TRENDS[sc.trendGroup] || GROUP_TRENDS.I;
    highlightSet = new Set(tr.syms.filter((s) => BY_SYM[s]));
    if (highlightSet.has(curEl.sym)) {
      primarySyms.add(curEl.sym);
    } else if (tr.syms[0] && BY_SYM[tr.syms[0]]) {
      primarySyms.add(tr.syms[0]);
      anchorSym = tr.syms[0];
    }
    statusZh = `趨勢高亮：${tr.syms.join(' · ')}`;
    statusEn = `Trend highlight: ${tr.syms.join(' · ')}`;
    hintZh = '點選第 I / II / VII / 0 族任一元素即可切換至該族 3D 原子半徑比較';
    hintEn = 'Click any Group I, II, VII, or 0 element to jump to its 3D radius trend';
  } else if (sc.mode === 'ionic') {
    if (sc.ionicSub === 'transfer') {
      highlightSet = new Set([...IONIC_TRANSFER_METALS, ...IONIC_TRANSFER_NONMETALS, 'Be']);
      primarySyms.add(sc.metalSym);
      secondarySyms.add(sc.nonMetalSym);
      const pair = computeIonicPair(sc.metalSym, sc.nonMetalSym);
      if (pair) {
        statusZh = `${sc.metalSym} + ${sc.nonMetalSym} → ${pair.formula}`;
        statusEn = `${sc.metalSym} + ${sc.nonMetalSym} → ${pair.formula}`;
      }
      anchorSym = BY_SYM[sc.elSym] && highlightSet.has(sc.elSym) ? sc.elSym : sc.metalSym;
      hintZh = '雙選模式：點選金屬更新陽離子（藍框）、點非金屬更新陰離子（橙框）；試點 Be 看例外！';
      hintEn = 'Dual-select: click a metal (blue) or non-metal (orange); try Be for the covalent trap!';
    } else if (sc.ionicSub === 'naming') {
      const cat = NAMING_CATIONS.find((c) => c.key === sc.cationKey);
      const an = NAMING_ANIONS.find((a) => a.key === sc.anionKey);
      if (cat) {
        if (cat.key === 'NH4') { primarySyms.add('N'); primarySyms.add('H'); }
        else if (BY_SYM[cat.sym]) primarySyms.add(cat.sym);
      }
      const polyDef = an ? POLYATOMIC_IONS[an.ionKey || an.key] : null;
      if (polyDef) {
        for (const atom of polyDef.atoms) {
          if (BY_SYM[atom.sym]) secondarySyms.add(atom.sym);
        }
      } else if (an && BY_SYM[an.sym]) {
        secondarySyms.add(an.sym);
      }
      anchorSym = (cat && BY_SYM[cat.sym]) ? cat.sym : 'N';
      statusZh = `組成元素：${cat?.disp || ''} + ${an?.disp || ''}`;
      statusEn = `Constituents: ${cat?.disp || ''} + ${an?.disp || ''}`;
      hintZh = '亮框標示目前多原子離子化合物的組成元素';
      hintEn = 'Outlined cells show the elements inside the selected polyatomic salt';
    } else {
      const m = MIG_SYMS[sc.migExp] || MIG_SYMS.FeK3FeCN6;
      m.primary.forEach((s) => primarySyms.add(s));
      m.secondary.forEach((s) => secondarySyms.add(s));
      anchorSym = m.primary[0] || 'Fe';
      const exp = ION_MIGRATION_EXPS[sc.migExp];
      statusZh = exp ? exp.chipLabel : '離子遷移';
      statusEn = exp ? exp.chipLabel : 'Ion Migration';
      hintZh = '亮框標示目前遷移實驗的有色離子核心元素';
      hintEn = 'Outlined cells show the key elements of the coloured migrating ions';
    }
  } else if (sc.mode === 'covalent') {
    if (sc.covSub === 'covalent') {
      highlightSet = new Set(['H', 'B', 'C', 'N', 'O', 'F', 'Si', 'P', 'S', 'Cl']);
      const syms = COV_SYMS[sc.molKey] || ['C', 'O'];
      syms.forEach((s) => primarySyms.add(s));
      anchorSym = syms.includes(sc.elSym) ? sc.elSym : syms[0];
      const mol = COV_MOLS[sc.molKey];
      statusZh = `共價分子：${mol?.formula || sc.molKey}（${syms.join(' + ')}）`;
      statusEn = `Molecule: ${mol?.formula || sc.molKey} (${syms.join(' + ')})`;
      hintZh = '亮框顯示分子組成原子 · 點選 H / B / C / N / O / F / Cl 切換對應 3D 分子';
      hintEn = 'Outlined atoms form the active molecule · Click H/B/C/N/O/F/Cl to switch';
    } else {
      const syms = RMM_SYMS[sc.rmmKey] || ['C', 'H', 'O'];
      syms.forEach((s) => primarySyms.add(s));
      anchorSym = syms[0];
      const rc = RMM_CASES.find((r) => r.key === sc.rmmKey);
      statusZh = `RMM / 式量：${rc?.formula || sc.rmmKey}`;
      statusEn = `RMM / Formula Mass: ${rc?.formula || sc.rmmKey}`;
      hintZh = '亮框顯示化學式所含元素（注意含括號與結晶水）';
      hintEn = 'Outlined cells show all elements in the displayed formula';
    }
  } else if (sc.mode === 'metallic') {
    highlightSet = new Set(Object.values(BY_SYM).filter((e) => METAL_CATS.has(e.cat)).map((e) => e.sym));
    primarySyms.add('Cu');
    if (curEl.sym !== 'Cu' && highlightSet.has(curEl.sym)) secondarySyms.add(curEl.sym);
    anchorSym = highlightSet.has(curEl.sym) ? curEl.sym : 'Cu';
    statusZh = '金屬區高亮 · 3D 標本：銅 Cu (16 Cu²⁺ + 32 e⁻)';
    statusEn = 'Metals highlighted · 3D model: Cu (16 Cu²⁺ + 32 e⁻)';
    hintZh = '金屬均具離域電子海與延展性 · 點選元素查看其電子排布與跨課題連結';
    hintEn = 'Metals share delocalised e⁻ and malleability · Click any metal to inspect';
  } else if (sc.mode === 'structures') {
    const pair = STRUCT_SYMS[sc.structKey] || STRUCT_SYMS.NaCl;
    pair.primary.forEach((s) => primarySyms.add(s));
    pair.secondary.forEach((s) => secondarySyms.add(s));
    anchorSym = pair.primary[0] || 'Na';
    const st = STRUCTURES[sc.structKey];
    statusZh = `晶體標本：${st?.formula || sc.structKey} (${st?.type || ''})`;
    statusEn = `Crystal: ${st?.formula || sc.structKey} (${st?.type || ''})`;
    hintZh = '點選 Na / Cl / Cs / Cu / C / Si / O / I 直達對應 3D 晶體（再點 C 可切換金剛石↔石墨）';
    hintEn = 'Click Na/Cl/Cs/Cu/C/Si/O/I for its 3D lattice (click C again for diamond ↔ graphite)';
  } else if (sc.mode === 'deduce') {
    const syms = DEDUCE_SYMS[sc.deduceKey] || ['Hg'];
    syms.forEach((s) => primarySyms.add(s));
    anchorSym = syms[0];
    const dc = DEDUCE_CASES.find((d) => d.key === sc.deduceKey);
    statusZh = `推斷案例：${dc?.chipZh || sc.deduceKey} → ${dc?.expect || ''}`;
    statusEn = `Deduction: ${dc?.chipEn || sc.deduceKey} → ${dc?.expect || ''}`;
    hintZh = '亮框標示目前未知物質／例外個案之組成元素';
    hintEn = 'Outlined cells mark the constituent elements of the active case';
  }

  // Ensure Tour Ch.1 (Cl) and Ch.2 (Pb) pulse visually on the PT backbone!
  if (lr.tourActive) {
    if (lr.tourChapter === 0) pulseSyms.add('Cl');
    else if (lr.tourChapter === 1) pulseSyms.add('Pb');
  }

  return { primarySyms, secondarySyms, highlightSet, pulseSyms, anchorSym, statusZh, statusEn, hintZh, hintEn };
}

export function resolvePeriodicClick(sym, scientific, learning = {}) {
  const el = BY_SYM[sym];
  if (!el) return { action: 'noop' };

  if (learning.quizOpen && learning.quizBank === 'click') {
    return { action: 'quiz_click', sym };
  }

  if (scientific.mode === 'ionic' && scientific.ionicSub === 'transfer') {
    if (sym === 'Be') {
      return {
        action: 'notice',
        patch: { elSym: 'Be', isoIdx: null },
        noticeZh: '⚠️ 必考例外：鈹 (Be) 雖為第 II 族金屬，但與非金屬形成「共價化合物」（如直線形 BeCl₂），並非離子化合物！',
        noticeEn: '⚠️ HKDSE Exception: Beryllium (Be) is in Group II yet forms COVALENT compounds (e.g. linear BeCl₂), NOT ionic compounds!',
      };
    }
    if (IONIC_TRANSFER_METALS.has(sym)) {
      return { action: 'patch', patch: { metalSym: sym, elSym: sym, isoIdx: null } };
    }
    if (IONIC_TRANSFER_NONMETALS.has(sym)) {
      return { action: 'patch', patch: { nonMetalSym: sym, elSym: sym, isoIdx: null } };
    }
    return { action: 'patch', patch: { mode: 'atoms', elSym: sym, isoIdx: null } };
  }

  if (scientific.mode === 'trends') {
    const gk = ['I', 'II', 'VII', '0'].includes(el.hkGroup) ? el.hkGroup : 'predict';
    return { action: 'patch', patch: { trendGroup: gk, elSym: sym, isoIdx: null } };
  }

  if (scientific.mode === 'covalent' && scientific.covSub === 'covalent' && COV_CLICK_MAP[sym]) {
    return { action: 'patch', patch: { molKey: COV_CLICK_MAP[sym], elSym: sym, isoIdx: null } };
  }

  if (scientific.mode === 'structures') {
    if (sym === 'C') {
      const next = scientific.structKey === 'diamond' ? 'graphite' : 'diamond';
      return { action: 'patch', patch: { structKey: next, elSym: 'C', isoIdx: null, forceMolten: false, structShear: false, structExplode: 0, structSlice: 0, highlightUnit: false, tempC: 25 } };
    }
    if (STRUCT_CLICK_MAP[sym]) {
      return { action: 'patch', patch: { structKey: STRUCT_CLICK_MAP[sym], elSym: sym, isoIdx: null, forceMolten: false, structShear: false, structExplode: 0, structSlice: 0, highlightUnit: false, tempC: 25 } };
    }
    return { action: 'patch', patch: { mode: 'atoms', elSym: sym, isoIdx: null } };
  }

  if (scientific.mode === 'metallic') {
    return { action: 'patch', patch: { mode: 'atoms', elSym: sym, isoIdx: null } };
  }

  return { action: 'patch', patch: { mode: 'atoms', elSym: sym, isoIdx: null } };
}

export function getElementTopicLinks(sym) {
  const el = BY_SYM[sym] || BY_SYM.Na;
  const links = [
    {
      id: 'atom',
      icon: '⚛',
      labelZh: `${el.sym} 原子與殼層`,
      labelEn: `${el.sym} Atom & Shells`,
      patch: { mode: 'atoms', elSym: el.sym, isoIdx: null, showIon: false },
      activeMatch: (sc) => sc.mode === 'atoms' && sc.elSym === el.sym && !sc.showIon,
    },
  ];

  // Specific HKDSE exam traps & high-frequency links per element
  if (el.sym === 'Pb') {
    links.push({
      id: 'pb2',
      icon: '⚠️',
      labelZh: 'Pb²⁺ 仍保留 6 層 (2016 1A Q20)',
      labelEn: 'Pb²⁺ 6 Shells Trap (2016 1A Q20)',
      patch: { mode: 'atoms', elSym: 'Pb', showIon: true, atomExplode: 0.45 },
      activeMatch: (sc) => sc.mode === 'atoms' && sc.elSym === 'Pb' && sc.showIon,
    });
  } else if (el.sym === 'Cl') {
    links.push(
      { id: 'cl-ionic', icon: '⚡', labelZh: '離子鍵 NaCl', labelEn: 'Ionic NaCl', patch: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferred: true }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'transfer' && sc.nonMetalSym === 'Cl' },
      { id: 'cl-cov', icon: '🔗', labelZh: 'Cl₂ / HCl 共價鍵', labelEn: 'Covalent HCl', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'HCl' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'HCl' },
      { id: 'cl-struct', icon: '💎', labelZh: 'NaCl 晶體 (6:6)', labelEn: 'NaCl Lattice', patch: { mode: 'structures', structKey: 'NaCl', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'NaCl' },
      { id: 'cl-deduce', icon: '🧭', labelZh: 'HCl(aq) 推斷例外', labelEn: 'HCl(aq) Exception', patch: { mode: 'deduce', deduceKey: 'HCl' }, activeMatch: (sc) => sc.mode === 'deduce' && sc.deduceKey === 'HCl' },
    );
  } else if (el.sym === 'Na') {
    links.push(
      { id: 'na-trend', icon: '📈', labelZh: '第 I 族趨勢', labelEn: 'Group I Trend', patch: { mode: 'trends', trendGroup: 'I' }, activeMatch: (sc) => sc.mode === 'trends' && sc.trendGroup === 'I' },
      { id: 'na-ionic', icon: '⚡', labelZh: '電子轉移 NaCl', labelEn: 'Transfer NaCl', patch: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferred: true }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'transfer' && sc.metalSym === 'Na' },
      { id: 'na-struct', icon: '💎', labelZh: 'NaCl 晶體脆裂', labelEn: 'NaCl Cleavage', patch: { mode: 'structures', structKey: 'NaCl', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'NaCl' },
    );
  } else if (el.sym === 'K') {
    links.push(
      { id: 'k-trend', icon: '📈', labelZh: '第 I 族趨勢', labelEn: 'Group I Trend', patch: { mode: 'trends', trendGroup: 'I' }, activeMatch: (sc) => sc.mode === 'trends' && sc.trendGroup === 'I' },
      { id: 'k-kf', icon: '⚡', labelZh: 'KF 離子半徑對比 (138>133)', labelEn: 'KF Radii (138>133)', patch: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'K', nonMetalSym: 'F', transferred: true }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'transfer' && sc.metalSym === 'K' && sc.nonMetalSym === 'F' },
      { id: 'k-mig', icon: '🧪', labelZh: 'KMnO₄ 離子遷移', labelEn: 'KMnO₄ Migration', patch: { mode: 'ionic', ionicSub: 'migration', migExp: 'KMnO4' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'migration' && sc.migExp === 'KMnO4' },
    );
  } else if (el.sym === 'C') {
    links.push(
      { id: 'c-co', icon: '🔗', labelZh: 'CO 配位共價鍵', labelEn: 'CO Dative Bond', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'CO' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'CO' },
      { id: 'c-ch4', icon: '🔗', labelZh: 'CH₄ 四面體', labelEn: 'CH₄ Tetrahedral', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'CH4' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'CH4' },
      { id: 'c-dia', icon: '💎', labelZh: '金剛石 (GC)', labelEn: 'Diamond (GC)', patch: { mode: 'structures', structKey: 'diamond', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'diamond' },
      { id: 'c-gra', icon: '💎', labelZh: '石墨 AB 層', labelEn: 'Graphite AB', patch: { mode: 'structures', structKey: 'graphite', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'graphite' },
      { id: 'c-co2', icon: '💎', labelZh: '乾冰 CO₂ (SM)', labelEn: 'Dry Ice CO₂', patch: { mode: 'structures', structKey: 'CO2', tempC: -100 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'CO2' },
    );
  } else if (el.sym === 'Si') {
    links.push(
      { id: 'si-sio2', icon: '💎', labelZh: '石英 SiO₂ (4:2)', labelEn: 'Quartz SiO₂', patch: { mode: 'structures', structKey: 'SiO2', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'SiO2' },
      { id: 'si-ded', icon: '🧭', labelZh: 'SiO₂ 結構推斷', labelEn: 'Deduce SiO₂', patch: { mode: 'deduce', deduceKey: 'SiO2' }, activeMatch: (sc) => sc.mode === 'deduce' && sc.deduceKey === 'SiO2' },
    );
  } else if (el.sym === 'O') {
    links.push(
      { id: 'o-h2o', icon: '🔗', labelZh: 'H₂O 共價鍵', labelEn: 'H₂O Covalent', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'H2O' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'H2O' },
      { id: 'o-sio2', icon: '💎', labelZh: 'SiO₂ 網狀結構', labelEn: 'Quartz SiO₂', patch: { mode: 'structures', structKey: 'SiO2', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'SiO2' },
      { id: 'o-co2', icon: '💎', labelZh: '乾冰 CO₂', labelEn: 'Dry Ice CO₂', patch: { mode: 'structures', structKey: 'CO2', tempC: -100 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'CO2' },
    );
  } else if (el.sym === 'N') {
    links.push(
      { id: 'n-nh3', icon: '🔗', labelZh: 'NH₄⁺ 配位共價鍵', labelEn: 'NH₄⁺ Dative', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'NH4' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'NH4' },
      { id: 'n-hbn', icon: '🧭', labelZh: 'h-BN 例外 (2020 1B Q3b)', labelEn: 'h-BN (2020 1B Q3b)', patch: { mode: 'deduce', deduceKey: 'hBN' }, activeMatch: (sc) => sc.mode === 'deduce' && sc.deduceKey === 'hBN' },
    );
  } else if (el.sym === 'B') {
    links.push(
      { id: 'b-bf4', icon: '🔗', labelZh: 'BF₄⁻ 配位鍵', labelEn: 'BF₄⁻ Dative', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'BF4' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'BF4' },
      { id: 'b-hbn', icon: '🧭', labelZh: 'h-BN 層狀絕緣', labelEn: 'h-BN Insulator', patch: { mode: 'deduce', deduceKey: 'hBN' }, activeMatch: (sc) => sc.mode === 'deduce' && sc.deduceKey === 'hBN' },
    );
  } else if (el.sym === 'F') {
    links.push(
      { id: 'f-bf4', icon: '🔗', labelZh: 'BF₄⁻ 配位鍵', labelEn: 'BF₄⁻ Dative', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'BF4' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'BF4' },
      { id: 'f-kf', icon: '⚡', labelZh: 'KF 半徑對比', labelEn: 'KF Ionic', patch: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'K', nonMetalSym: 'F', transferred: true }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'transfer' && sc.nonMetalSym === 'F' },
    );
  } else if (el.sym === 'Cu') {
    links.push(
      { id: 'cu-met', icon: '🔩', labelZh: '金屬鍵與延展性', labelEn: 'Metallic Lattice', patch: { mode: 'metallic' }, activeMatch: (sc) => sc.mode === 'metallic' },
      { id: 'cu-mig', icon: '🧪', labelZh: 'CuCr₂O₇ U 形管', labelEn: 'CuCr₂O₇ U-Tube', patch: { mode: 'ionic', ionicSub: 'migration', migExp: 'CuCr2O7' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'migration' && sc.migExp === 'CuCr2O7' },
      { id: 'cu-rmm', icon: '⚖', labelZh: '含水式量 Cu(NO₃)₂·3H₂O', labelEn: 'Hydrated Mass', patch: { mode: 'covalent', covSub: 'rmm', rmmKey: 'CuNO32_3H2O' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.covSub === 'rmm' && sc.rmmKey === 'CuNO32_3H2O' },
    );
  } else if (el.sym === 'Cs') {
    links.push(
      { id: 'cs-struct', icon: '💎', labelZh: 'CsCl (8:8 非 BCC)', labelEn: 'CsCl (8:8, not BCC)', patch: { mode: 'structures', structKey: 'CsCl', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'CsCl' },
    );
  } else if (el.sym === 'I') {
    links.push(
      { id: 'i-solid', icon: '💎', labelZh: 'I₂ 黑色固體→紫蒸氣', labelEn: 'I₂ Black → Purple', patch: { mode: 'structures', structKey: 'I2', tempC: 25 }, activeMatch: (sc) => sc.mode === 'structures' && sc.structKey === 'I2' },
    );
  } else if (el.sym === 'Fe') {
    links.push(
      { id: 'fe-mig', icon: '🧪', labelZh: '2016 1B Q2 遷移實驗', labelEn: 'Fe²⁺ Migration (2016 1B Q2)', patch: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'migration' && sc.migExp === 'FeK3FeCN6' },
    );
  } else if (el.sym === 'Mn') {
    links.push(
      { id: 'mn-mig', icon: '🧪', labelZh: 'KMnO₄ 遷移實驗', labelEn: 'KMnO₄ Migration', patch: { mode: 'ionic', ionicSub: 'migration', migExp: 'KMnO4' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'migration' && sc.migExp === 'KMnO4' },
    );
  } else if (el.sym === 'Cr') {
    links.push(
      { id: 'cr-poly', icon: '🎨', labelZh: 'Cr₂O₇²⁻ 橙色離子', labelEn: 'Cr₂O₇²⁻ Polyatomic', patch: { mode: 'ionic', ionicSub: 'naming', cationKey: 'K', anionKey: 'Cr2O7' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'naming' && sc.anionKey === 'Cr2O7' },
      { id: 'cr-mig', icon: '🧪', labelZh: 'Cr₂(SO₄)₃ 遷移', labelEn: 'Cr₂(SO₄)₃ Migration', patch: { mode: 'ionic', ionicSub: 'migration', migExp: 'Cr2SO43' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'migration' && sc.migExp === 'Cr2SO43' },
    );
  } else if (el.sym === 'Hg') {
    links.push(
      { id: 'hg-ded', icon: '🧭', labelZh: '液態金屬例外推斷', labelEn: 'Hg Liquid Metal', patch: { mode: 'deduce', deduceKey: 'Hg' }, activeMatch: (sc) => sc.mode === 'deduce' && sc.deduceKey === 'Hg' },
    );
  } else if (el.sym === 'Be') {
    links.push(
      { id: 'be-exc', icon: '⚠️', labelZh: 'BeCl₂ 共價例外提示', labelEn: 'BeCl₂ Covalent Trap', patch: { mode: 'ionic', ionicSub: 'transfer' }, noticeZh: '⚠️ 必考例外：Be 雖為第 II 族，但與非金屬形成共價化合物（如 BeCl₂），非離子化合物！', noticeEn: '⚠️ Exception: Be (Group II) forms covalent compounds (e.g. BeCl₂), NOT ionic!' },
    );
  } else if (el.sym === 'Mg' || el.sym === 'Al') {
    links.push(
      { id: `${el.sym}-ion`, icon: '⚡', labelZh: `離子鍵 ${el.sym}`, labelEn: `Ionic ${el.sym}`, patch: { mode: 'ionic', ionicSub: 'transfer', metalSym: el.sym, nonMetalSym: 'Cl', transferred: true }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'transfer' && sc.metalSym === el.sym },
      { id: `${el.sym}-rmm`, icon: '⚖', labelZh: el.sym === 'Mg' ? 'MgCl₂ 式量' : 'Al₂(SO₄)₃ 式量', labelEn: el.sym === 'Mg' ? 'MgCl₂ Mass' : 'Al₂(SO₄)₃ Mass', patch: { mode: 'covalent', covSub: 'rmm', rmmKey: el.sym === 'Mg' ? 'MgCl2' : 'Al2SO43' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.covSub === 'rmm' && sc.rmmKey === (el.sym === 'Mg' ? 'MgCl2' : 'Al2SO43') },
    );
  } else if (el.sym === 'S') {
    links.push(
      { id: 's-poly', icon: '🎨', labelZh: 'SO₄²⁻ 硫酸根離子', labelEn: 'Sulphate SO₄²⁻', patch: { mode: 'ionic', ionicSub: 'naming', cationKey: 'Na', anionKey: 'SO4' }, activeMatch: (sc) => sc.mode === 'ionic' && sc.ionicSub === 'naming' && sc.anionKey === 'SO4' },
      { id: 's-rmm', icon: '⚖', labelZh: 'Al₂(SO₄)₃ 式量', labelEn: 'Al₂(SO₄)₃ Mass', patch: { mode: 'covalent', covSub: 'rmm', rmmKey: 'Al2SO43' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.covSub === 'rmm' && sc.rmmKey === 'Al2SO43' },
    );
  } else if (el.sym === 'H') {
    links.push(
      { id: 'h-h2', icon: '🔗', labelZh: 'H₂ / H₃O⁺ 共價鍵', labelEn: 'H₂ / H₃O⁺', patch: { mode: 'covalent', covSub: 'covalent', molKey: 'H3O' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.molKey === 'H3O' },
      { id: 'h-rmm', icon: '⚖', labelZh: 'CH₃COOH (4 粒 H)', labelEn: 'CH₃COOH (4 H)', patch: { mode: 'covalent', covSub: 'rmm', rmmKey: 'CH3COOH' }, activeMatch: (sc) => sc.mode === 'covalent' && sc.covSub === 'rmm' && sc.rmmKey === 'CH3COOH' },
      { id: 'h-pred', icon: '📈', labelZh: '無族例外定位', labelEn: 'H No-Group Rule', patch: { mode: 'trends', trendGroup: 'predict' }, activeMatch: (sc) => sc.mode === 'trends' && sc.trendGroup === 'predict' },
    );
  }

  // Add generic Group Trend link if applicable & not already added
  if (['I', 'II', 'VII', '0'].includes(el.hkGroup) && !links.some((l) => l.patch?.mode === 'trends')) {
    links.push({
      id: `trend-${el.hkGroup}`,
      icon: '📈',
      labelZh: `第 ${el.hkGroup} 族趨勢`,
      labelEn: `Group ${el.hkGroup} Trend`,
      patch: { mode: 'trends', trendGroup: el.hkGroup },
      activeMatch: (sc) => sc.mode === 'trends' && sc.trendGroup === el.hkGroup,
    });
  }

  // Add generic Metallic link for metals without one yet
  if (METAL_CATS.has(el.cat) && !links.some((l) => l.patch?.mode === 'metallic')) {
    links.push({
      id: 'gen-metal',
      icon: '🔩',
      labelZh: '金屬鍵模型 (Cu 示範)',
      labelEn: 'Metallic Model (Cu)',
      patch: { mode: 'metallic' },
      activeMatch: (sc) => sc.mode === 'metallic',
    });
  }

  // Always offer Structures Deduction overview when link bar is short
  if (links.length < 3) {
    links.push({
      id: 'gen-deduce',
      icon: '🧭',
      labelZh: '結構推斷決策樹',
      labelEn: 'Deduction Tree',
      patch: { mode: 'deduce' },
      activeMatch: (sc) => sc.mode === 'deduce',
    });
  }

  return links;
}
