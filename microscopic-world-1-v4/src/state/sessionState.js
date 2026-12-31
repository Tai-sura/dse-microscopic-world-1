// 4-Slice State Architecture, SessionStateStack & Allowlist-Only Deep Links
// Never uses Object.assign(state, JSON.parse(...)). Preserves scientific params on lang/theme switch.
import { BY_SYM } from '../chem/elementsData.js';
import { COV_MOLS, DEDUCE_CASES, ION_MIGRATION_EXPS, RMM_CASES, STRUCTURES } from '../chem/bondingData.js';

const VALID_MODES = new Set(['atoms', 'trends', 'ionic', 'covalent', 'metallic', 'structures', 'deduce']);
const VALID_IONIC_SUB = new Set(['transfer', 'naming', 'migration']);
const VALID_THEMES = new Set(['dark', 'light']);
const VALID_LANGS = new Set(['zh', 'en']);
const VALID_TRENDS = new Set(['I', 'II', 'VII', '0', 'predict']);

export function createInitialState() {
  return {
    // 1. Scientific model state (NEVER reset on zh-HK <-> en or dark <-> light!)
    scientific: {
      mode: 'atoms',
      // Atoms
      elSym: 'Na',
      isoIdx: null, // null = auto most-abundant isotope (e.g. ³⁵Cl 75.4%)
      isoPct: null, // null = natural abundance default
      atomDiagram2d: false,
      showIon: false,
      atomExplode: 0,
      nucleusZoom: false,
      // Trends
      trendGroup: 'I',
      // Ionic
      ionicSub: 'transfer',
      metalSym: 'Na',
      nonMetalSym: 'Cl',
      transferred: false,
      transferProgress: 0,
      ionicAllShells: false,
      cationKey: 'K',
      anionKey: 'Cr2O7',
      migExp: 'FeK3FeCN6',
      ethanol: false,
      reversed: false,
      // Covalent & RMM
      molKey: 'H2O',
      rmmKey: 'CH3COOH',
      showLonePairs: true,
      showDative: true,
      covSub: 'covalent', // 'covalent' | 'rmm'
      // Metallic
      voltage: 0.7,
      metalHammer: false,
      // Structures
      structKey: 'NaCl',
      tempC: 25,
      forceMolten: false,
      structExplode: 0,
      structSlice: 0,
      structShear: false,
      highlightUnit: false,
      // Deduce
      deduceKey: 'Hg',
    },
    // 2. Learning workflow state
    learning: {
      activePOE: null,
      tourActive: false,
      tourChapter: 0,
      tourCue: 0,
      tourPlaying: false,
      visitedTourChapters: [],
      quizOpen: false,
      quizIdx: 0,
      quizBank: 'mcq', // 'click' | 'mcq'
      quizAnswersMcq: {},
      quizAnswersClick: {},
      teacherMode: false,
    },
    // 3. Presentation state
    presentation: {
      ptOpen: typeof window !== 'undefined' ? (window.innerWidth > 900 && window.innerHeight > 480) : true,
      ptScope: 20,             // Default First 20 (Core) per Option A spec
      ptColorMode: 'category', // Default Categories per Option A spec ('category' | 'shells' | 'bonding')
      ptNotice: null,          // Transient exception notice (e.g. Be covalent compound)
      sheetOpen: false,
      labelsVisible: true,
      paused: false,
      lastPick: null,
    },
    // 4. User preferences
    preferences: {
      theme: 'light', // Default Light Textbook Studio (1-click toggle to Dark)
      lang: 'zh',    // Default HK Traditional Chinese
    },
  };
}

export class SessionStateStack {
  constructor() {
    this.stack = [];
  }

  push(state) {
    this.stack.push(structuredClone({
      scientific: state.scientific,
      presentation: {
        ptOpen: state.presentation.ptOpen,
        ptScope: state.presentation.ptScope,
        ptColorMode: state.presentation.ptColorMode,
        sheetOpen: state.presentation.sheetOpen,
        labelsVisible: state.presentation.labelsVisible,
      },
    }));
  }

  popInto(state) {
    if (this.stack.length === 0) return false;
    const snap = this.stack.pop();
    Object.assign(state.scientific, snap.scientific);
    Object.assign(state.presentation, snap.presentation);
    return true;
  }

  get depth() {
    return this.stack.length;
  }
}

export function applyAllowlistedDeepLinks(state, searchStr = window.location.search) {
  const params = new URLSearchParams(searchStr);
  const mode = params.get('mode');
  if (mode && VALID_MODES.has(mode)) state.scientific.mode = mode;

  const struct = params.get('struct');
  if (struct && Object.prototype.hasOwnProperty.call(STRUCTURES, struct)) {
    state.scientific.structKey = struct;
  }

  const el = params.get('el');
  if (el && Object.prototype.hasOwnProperty.call(BY_SYM, el)) {
    state.scientific.elSym = el;
    state.scientific.isoIdx = null;
  }

  const mol = params.get('mol');
  if (mol && Object.prototype.hasOwnProperty.call(COV_MOLS, mol)) {
    state.scientific.molKey = mol;
  }

  const rmm = params.get('rmm');
  if (rmm && RMM_CASES.some((r) => r.key === rmm)) {
    state.scientific.rmmKey = rmm;
    state.scientific.covSub = 'rmm';
  }

  const ionicSub = params.get('ionicSub');
  if (ionicSub && VALID_IONIC_SUB.has(ionicSub)) state.scientific.ionicSub = ionicSub;

  const migExp = params.get('migExp');
  if (migExp && Object.prototype.hasOwnProperty.call(ION_MIGRATION_EXPS, migExp)) {
    state.scientific.migExp = migExp;
  }

  const trend = params.get('trend');
  if (trend && VALID_TRENDS.has(trend)) state.scientific.trendGroup = trend;

  const deduce = params.get('deduce');
  if (deduce && DEDUCE_CASES.some((d) => d.key === deduce)) state.scientific.deduceKey = deduce;

  const tempRaw = params.get('temp');
  if (tempRaw !== null && tempRaw !== '') {
    const t = Number(tempRaw);
    if (Number.isFinite(t) && t >= -200 && t <= 4000) state.scientific.tempC = t;
  }

  const pt = params.get('pt');
  if (pt === 'open') state.presentation.ptOpen = true;
  else if (pt === 'closed') state.presentation.ptOpen = false;

  const ptScope = Number(params.get('ptScope'));
  if (ptScope === 20 || ptScope === 36 || ptScope === 118) {
    state.presentation.ptScope = ptScope;
  }

  const ptMode = params.get('ptMode');
  if (ptMode === 'category' || ptMode === 'shells' || ptMode === 'bonding') {
    state.presentation.ptColorMode = ptMode;
  }

  const theme = params.get('theme');
  if (theme && VALID_THEMES.has(theme)) state.preferences.theme = theme;

  const lang = params.get('lang');
  if (lang && VALID_LANGS.has(lang)) state.preferences.lang = lang;

  return {
    captureMode: params.get('capture') === '1',
  };
}

export function syncHtmlLangAndTheme(state) {
  document.documentElement.lang = state.preferences.lang === 'zh' ? 'zh-HK' : 'en';
  document.documentElement.dataset.theme = state.preferences.theme;
}
