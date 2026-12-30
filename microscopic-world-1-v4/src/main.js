// Microscopic World I V4 — Main Controller (Route A Three.js r169 WebGL2 PBR)
import { BY_SYM, ELEMENTS, GROUP_TRENDS, ISOTOPES } from './chem/elementsData.js';
import {
  CLICK_QUIZ,
  COV_MOLS,
  DEDUCE_CASES,
  ION_COLOURS,
  ION_MIGRATION_EXPS,
  MCQ_QUIZ,
  NAMING_ANIONS,
  NAMING_CATIONS,
  POE_PRESETS,
  POLYATOMIC_IONS,
  RMM_CASES,
  STRUCTURES,
} from './chem/bondingData.js';
import {
  buildPolyFormula,
  computeIonicPair,
  computeWeightedRAM,
  evaluateDeductionPath,
  evaluateQuizScore,
  getMigrationState,
  getMostAbundantIsotope,
  getStructureConductivity,
  toSub,
  toSup,
} from './chem/chemSolver.js';
import { createStudioEngine } from './three/studioEngine.js';
import { buildAtomScene } from './three/scenes/atomsScene.js';
import { buildIonicScene } from './three/scenes/ionicScene.js';
import { buildCovalentMetallicScene } from './three/scenes/covalentMetallicScene.js';
import { buildStructureScene } from './three/scenes/structuresScene.js';
import {
  renderCovalentVennSVG,
  renderDeductionFlowSVG,
  renderIonicDotCrossSVG,
} from './diagrams/diagrams2d.js';
import {
  SessionStateStack,
  applyAllowlistedDeepLinks,
  createInitialState,
  syncHtmlLangAndTheme,
} from './state/sessionState.js';
import {
  PT_LEGENDS,
  getElementBondingClass,
  getElementCellMeta,
  getElementTopicLinks,
  getPeriodicContext,
  GROUP_HEADERS,
  resolvePeriodicClick,
} from './chem/periodicLinks.js';
import { TOUR_CHAPTERS, TourController } from './tour/guidedTour.js';

const MODE_LABELS = {
  atoms: { zh: '原子與核', en: 'Atoms' },
  trends: { zh: '週期趨勢', en: 'Trends' },
  ionic: { zh: '離子鍵', en: 'Ionic' },
  covalent: { zh: '共價／RMM', en: 'Covalent' },
  metallic: { zh: '金屬鍵', en: 'Metallic' },
  structures: { zh: '晶體結構', en: 'Structures' },
  deduce: { zh: '結構推斷', en: 'Deduce' },
};

const state = createInitialState();
const { captureMode } = applyAllowlistedDeepLinks(state, window.location.search);
syncHtmlLangAndTheme(state);

const stateStack = new SessionStateStack();
let activeSceneHandle = null;
let lastPickTimer = 0;

// DOM refs
const shellEl = document.getElementById('app-shell');
const canvasEl = document.getElementById('chem-canvas');
const stageEl = document.getElementById('stage-wrap');
const labelsEl = document.getElementById('labels-layer');
const stageLegendEl = document.getElementById('stage-legend');
const landFabEl = document.getElementById('btn-land-fab');
const sidebarBody = document.getElementById('sidebar-body');
const poeStrip = document.getElementById('poe-strip');
const pickToast = document.getElementById('pick-toast');
const ptBackbone = document.getElementById('pt-backbone');
const ptBody = document.getElementById('pt-body');
const ptGrid = document.getElementById('pt-grid');
const ptLegend = document.getElementById('pt-legend');
const ptStatusPill = document.getElementById('pt-status-pill');
const ptHint = document.getElementById('pt-hint');
const ptQuizBanner = document.getElementById('pt-quiz-banner');
const ptNoticeBanner = document.getElementById('pt-notice-banner');
const btnPtCollapse = document.getElementById('btn-pt-collapse');
const bridgeBar = document.getElementById('bridge-bar');
const tourDock = document.getElementById('tour-dock');
const tourTitle = document.getElementById('tour-chapter-title');
const tourSub = document.getElementById('tour-subtitle');
const tourFill = document.getElementById('tour-progress-fill');
const tourPlayBtn = document.getElementById('tour-play');

function zh() { return state.preferences.lang === 'zh'; }
function t(zhStr, enStr) { return zh() ? zhStr : enStr; }
function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function localizeState(st) {
  const s = String(st || '');
  if (!zh()) return s;
  if (s === 'solid') return '固態';
  if (s === 'molten') return '熔融態';
  if (s === 'liquid') return '液態';
  if (s === 'liquid + purple vapour') return '液態＋紫色蒸氣';
  if (s === 'gas') return '氣態';
  if (s.includes('sublim')) return '氣態（昇華）';
  return s;
}
function resetTransientScientificFlags() {
  Object.assign(state.scientific, {
    showIon: false,
    nucleusZoom: false,
    atomExplode: 0,
    isoIdx: null,
    transferred: false,
    ethanol: false,
    reversed: false,
    metalHammer: false,
    forceMolten: false,
    structExplode: 0,
    structSlice: 0,
    structShear: false,
    highlightUnit: false,
    tempC: 25,
  });
}
function renderStageLegend() {
  if (!stageLegendEl) return;
  const items = activeSceneHandle?.meta?.legend || [];
  stageLegendEl.innerHTML = items.map((it) => (
    `<span class="legend-item"><i class="legend-swatch" style="background:${esc(it.color)}"></i>${esc(it.label)}</span>`
  )).join('');
}

function showPickToast(info) {
  if (!info) return;
  pickToast.hidden = false;
  pickToast.innerHTML = `<strong>${esc(info.title)}</strong><div style="opacity:.86;margin-top:2px">${esc(info.detail)}</div>`;
  clearTimeout(lastPickTimer);
  lastPickTimer = setTimeout(() => { pickToast.hidden = true; }, 4500);
}

const engine = createStudioEngine({
  canvas: canvasEl,
  stageEl,
  labelsEl,
  theme: state.preferences.theme,
  captureMode,
  onPick: (info) => showPickToast(info),
});

engine.setOnFrame((frame) => {
  if (activeSceneHandle && typeof activeSceneHandle.update === 'function') {
    activeSceneHandle.update(frame);
  }
});

// Guided Tour Controller (Audio-Master fetch -> blob:, MiniMax speech-2.8-hd -20.5 LUFS MP3)
const tour = new TourController({
  onChapterChange: (idx, ch) => {
    state.learning.tourChapter = idx;
    state.presentation.ptNotice = null;
    resetTransientScientificFlags();
    Object.assign(state.scientific, ch.applyState);
    if (window.innerWidth > 900 && window.innerHeight > 480) {
      if (idx === 0) {
        state.presentation.ptOpen = true;
      } else if (idx === 1) {
        state.presentation.ptOpen = true;
        state.presentation.ptScope = 118;
      } else if (idx >= 5) {
        state.presentation.ptOpen = false;
      }
    } else {
      state.presentation.ptOpen = false;
    }
    rebuildScene();
    renderAllUI();
    requestAnimationFrame(() => engine.resize());
  },
  onStateChange: (status) => {
    state.learning.tourPlaying = status === 'PLAYING' || status === 'LOADING';
    renderTopbarAndHUD();
  },
  onTick: (elapsed, dur) => {
    tourFill.style.width = `${Math.min(100, (elapsed / dur) * 100).toFixed(1)}%`;
  },
  onEnd: () => {
    closeTour();
  },
});

function rebuildScene(preserveCamera = false) {
  const prevPos = preserveCamera ? engine.camera.position.clone() : null;
  const prevTgt = preserveCamera ? engine.controls.target.clone() : null;
  const sc = state.scientific;
  const theme = state.preferences.theme;
  const lang = state.preferences.lang;
  engine.setTheme(theme);

  if (sc.mode === 'atoms') {
    activeSceneHandle = buildAtomScene(engine, {
      sym: sc.elSym,
      isotopeIdx: sc.isoIdx,
      showIon: sc.showIon,
      explode: sc.atomExplode,
      nucleusZoom: sc.nucleusZoom,
      lang,
      theme,
    });
  } else if (sc.mode === 'trends') {
    activeSceneHandle = buildAtomScene(engine, {
      trendGroup: sc.trendGroup,
      lang,
      theme,
    });
  } else if (sc.mode === 'ionic') {
    activeSceneHandle = buildIonicScene(engine, {
      sub: sc.ionicSub,
      metalSym: sc.metalSym,
      nonMetalSym: sc.nonMetalSym,
      transferred: sc.transferred,
      cationKey: sc.cationKey,
      anionKey: sc.anionKey,
      migExp: sc.migExp,
      ethanol: sc.ethanol,
      reversed: sc.reversed,
      lang,
      theme,
    });
  } else if (sc.mode === 'covalent') {
    activeSceneHandle = buildCovalentMetallicScene(engine, {
      sub: sc.covSub,
      molKey: sc.molKey,
      rmmKey: sc.rmmKey,
      showLonePairs: sc.showLonePairs,
      showDative: sc.showDative,
      lang,
      theme,
    });
  } else if (sc.mode === 'metallic') {
    activeSceneHandle = buildCovalentMetallicScene(engine, {
      sub: 'metallic',
      voltage: sc.voltage,
      hammer: sc.metalHammer,
      lang,
      theme,
    });
  } else if (sc.mode === 'structures') {
    activeSceneHandle = buildStructureScene(engine, {
      structKey: sc.structKey,
      tempC: sc.tempC,
      forceMolten: sc.forceMolten,
      explode: sc.structExplode,
      slice: sc.structSlice,
      shear: sc.structShear,
      highlightUnit: sc.highlightUnit,
      lang,
      theme,
    });
  } else if (sc.mode === 'deduce') {
    const dc = DEDUCE_CASES.find((x) => x.key === sc.deduceKey) || DEDUCE_CASES[0];
    const override = ['hBN', 'Hg', 'glucose', 'HCl'].includes(dc.key) ? dc.key : null;
    activeSceneHandle = buildStructureScene(engine, {
      structKey: dc.specimen,
      tempC: 25,
      forceMolten: dc.key === 'Hg',
      explode: 0,
      slice: 0,
      shear: false,
      highlightUnit: false,
      deduceOverride: override,
      lang,
      theme,
    });
  }

  // Initialize InstancedMesh matrices & migrating particle positions on frame 0 (fixes D-02 origin stacking!)
  activeSceneHandle?.update?.({
    dt: 0,
    simTime: 0.4,
    pulseTime: 0.4,
    paused: false,
    reducedMotion: false,
    theme,
  });

  if (preserveCamera && prevPos && prevTgt) {
    engine.flyTo([prevPos.x, prevPos.y, prevPos.z], [prevTgt.x, prevTgt.y, prevTgt.z], 0);
  }
  renderStageLegend();
  engine.labels.setEnabled(state.presentation.labelsVisible);
  engine.setPaused(state.presentation.paused);
  engine.renderOnce();
}

function renderTopbarAndHUD() {
  syncHtmlLangAndTheme(state);
  const totalQ = MCQ_QUIZ.length + CLICK_QUIZ.length;

  // Mode pills
  for (const key of Object.keys(MODE_LABELS)) {
    const btn = document.getElementById(`mode-${key}`);
    if (!btn) continue;
    btn.textContent = zh() ? MODE_LABELS[key].zh : MODE_LABELS[key].en;
    btn.classList.toggle('active', state.scientific.mode === key);
  }

  const btnPT = document.getElementById('btn-pt');
  btnPT.textContent = t('週期表', 'PT');
  btnPT.setAttribute('aria-expanded', String(state.presentation.ptOpen));
  btnPT.classList.toggle('active', state.presentation.ptOpen);

  const btnTour = document.getElementById('btn-tour');
  btnTour.textContent = t('導賞', 'Tour');
  btnTour.setAttribute('aria-expanded', String(state.learning.tourActive));
  btnTour.classList.toggle('active', state.learning.tourActive);

  const btnQuiz = document.getElementById('btn-quiz');
  btnQuiz.textContent = t(`測驗 ${totalQ}`, `Quiz ${totalQ}`);
  btnQuiz.setAttribute('aria-expanded', String(state.learning.quizOpen));
  btnQuiz.classList.toggle('active', state.learning.quizOpen);

  const btnTeacher = document.getElementById('btn-teacher');
  btnTeacher.textContent = t('教師', 'Teacher');
  btnTeacher.setAttribute('aria-pressed', String(state.learning.teacherMode));
  btnTeacher.classList.toggle('teacher-on', state.learning.teacherMode);

  document.getElementById('btn-theme').textContent = state.preferences.theme === 'dark' ? t('淺色', 'Light') : t('深色', 'Dark');
  document.getElementById('btn-lang').textContent = zh() ? 'EN' : '中';

  // Quick HUD
  const lblBtn = document.getElementById('btn-labels');
  lblBtn.textContent = t('標註', 'Labels');
  lblBtn.setAttribute('aria-pressed', String(state.presentation.labelsVisible));

  const pBtn = document.getElementById('btn-pause');
  pBtn.textContent = state.presentation.paused ? t('繼續', 'Play') : t('暫停', 'Pause');
  pBtn.setAttribute('aria-pressed', String(state.presentation.paused));

  document.getElementById('btn-reset').textContent = t('重設', 'Reset');

  // POE P1-P8 chips
  poeStrip.innerHTML = POE_PRESETS.map((p) => {
    const active = state.learning.activePOE === p.id ? 'active' : '';
    return `<button type="button" class="poe-chip ${active}" data-poe="${p.id}" title="${esc(t(p.titleZh, p.titleEn))}">${esc(p.id)}</button>`;
  }).join('');
  poeStrip.querySelectorAll('.poe-chip').forEach((chip) => {
    chip.addEventListener('click', () => applyPOEPreset(chip.dataset.poe));
  });

  // Sheet & Tour attributes (drives CSS grid-template-rows dynamically!)
  shellEl.dataset.sheet = state.presentation.sheetOpen ? 'open' : 'closed';
  shellEl.dataset.pt = state.presentation.ptOpen ? 'open' : 'closed';
  shellEl.dataset.tour = state.learning.tourActive ? 'open' : 'closed';

  const summary = document.getElementById('sheet-summary-text');
  const mName = zh() ? MODE_LABELS[state.scientific.mode].zh : MODE_LABELS[state.scientific.mode].en;
  summary.textContent = state.presentation.sheetOpen
    ? t(`收起面板 · ${mName}`, `Hide Panel · ${mName}`)
    : t(`控制與筆記 · ${mName}`, `Controls & Notes · ${mName}`);
  document.getElementById('btn-sheet-toggle').setAttribute('aria-expanded', String(state.presentation.sheetOpen));

  if (landFabEl) {
    landFabEl.textContent = state.presentation.sheetOpen ? t('收起控制', 'Hide Panel') : t('控制面板', 'Controls');
    landFabEl.setAttribute('aria-expanded', String(state.presentation.sheetOpen));
  }

  // Tour dock
  tourDock.hidden = !state.learning.tourActive;
  if (state.learning.tourActive) {
    const ch = TOUR_CHAPTERS[state.learning.tourChapter];
    tourTitle.textContent = t(ch.display, ch.displayEn || ch.display);
    tourSub.textContent = zh() ? ch.subtitles.zh : ch.subtitles.en;
    if (tour.status === 'COMPLETED') {
      tourPlayBtn.textContent = t('↺ 重播', '↺ Replay');
    } else {
      tourPlayBtn.textContent = state.learning.tourPlaying ? t('暫停', 'Pause') : t('繼續', 'Play');
    }
    tourPlayBtn.setAttribute('aria-label', tour.status === 'COMPLETED' ? t('重播導賞', 'Replay tour') : (state.learning.tourPlaying ? t('暫停導賞', 'Pause tour') : t('繼續導賞', 'Resume tour')));
    const badgeEl = document.getElementById('tour-silent-badge');
    if (tour.status === 'LOADING') {
      badgeEl.textContent = t('載入粵語語音…', 'LOADING AUDIO…');
    } else if (tour.status === 'COMPLETED') {
      badgeEl.textContent = t('已播畢', 'COMPLETED');
    } else if (tour.audioFailed) {
      badgeEl.textContent = t('離線字幕模式', 'SUBTITLE ONLY');
    } else if (ch.audioUrl) {
      badgeEl.textContent = t('粵語語音 · -20.5 LUFS', 'CANTONESE · -20.5 LUFS');
    } else {
      badgeEl.textContent = t('無聲草稿', 'SILENT DRAFT');
    }
  }
  scrollActiveModePill();
}

function scrollActiveModePill() {
  const strip = document.querySelector('.mode-strip');
  const activeBtn = document.getElementById(`mode-${state.scientific.mode}`);
  if (!strip || !activeBtn || strip.scrollWidth <= strip.clientWidth + 2) return;
  const sRect = strip.getBoundingClientRect();
  const bRect = activeBtn.getBoundingClientRect();
  const padRight = 18;
  if (bRect.right + padRight > sRect.right) {
    strip.scrollLeft += (bRect.right + padRight) - sRect.right;
  } else if (bRect.left < sRect.left + 8) {
    strip.scrollLeft -= (sRect.left + 8) - bRect.left;
  }
}

function renderPeriodicTable() {
  const ctx = getPeriodicContext(state.scientific, state.learning);
  const scope = state.presentation.ptScope || 20;
  const colorMode = state.presentation.ptColorMode || 'category';
  const isOpen = !!state.presentation.ptOpen;

  document.getElementById('pt-heading').textContent = t('週期表主軸', 'Periodic Table');
  ptStatusPill.textContent = t(ctx.statusZh, ctx.statusEn);
  ptHint.textContent = t(ctx.hintZh, ctx.hintEn);

  const scopeLabels = {
    20: t('首 20 核心', 'First 20'),
    36: t('第 1–4 週期', 'Periods 1–4'),
    118: t('完整 118', 'Full 118'),
  };
  [20, 36, 118].forEach((scVal) => {
    const btn = document.getElementById(`pt-scope-${scVal}`);
    if (!btn) return;
    btn.textContent = scopeLabels[scVal];
    btn.classList.toggle('active', scope === scVal);
    btn.setAttribute('aria-pressed', String(scope === scVal));
  });

  const modeLabels = {
    category: ['pt-mode-cat', t('元素類別', 'Categories')],
    shells: ['pt-mode-shell', t('電子層數', 'Shells')],
    bonding: ['pt-mode-bond', t('鍵結／結構', 'Bonding')],
  };
  Object.entries(modeLabels).forEach(([mk, [id, lbl]]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.textContent = lbl;
    btn.classList.toggle('active', colorMode === mk);
    btn.setAttribute('aria-pressed', String(colorMode === mk));
  });

  btnPtCollapse.textContent = isOpen ? t('▴ 收起表', '▴ Hide') : t('▾ 展開表', '▾ Show');
  btnPtCollapse.setAttribute('aria-expanded', String(isOpen));

  const isClickQuiz = state.learning.quizOpen && state.learning.quizBank === 'click';
  ptQuizBanner.hidden = !isClickQuiz;
  if (isClickQuiz) {
    const q = CLICK_QUIZ[state.learning.quizIdx] || CLICK_QUIZ[0];
    ptQuizBanner.textContent = t(q.qZh, q.qEn);
  }

  const notice = state.presentation.ptNotice;
  ptNoticeBanner.hidden = !notice;
  if (notice) {
    ptNoticeBanner.textContent = t(notice.zh, notice.en);
  }

  // Always update Bridge Bar for the active anchor element
  renderBridgeBar(ctx);

  // Skip grid rebuild while collapsed for snappy mobile perf
  if (!isOpen && window.innerWidth <= 900) return;
  if (!isOpen) return;

  const isFull118 = scope === 118;
  const maxPeriod = isFull118 ? 7 : 4;
  const cells = [];

  // Group header row (Row 1) — HKDSE convention: H placed above centre, NO group
  GROUP_HEADERS.forEach((h) => {
    const colStyle = h.span ? `${h.col} / span ${h.span}` : String(h.col);
    const lbl = h.label || (zh() ? h.labelZh : h.labelEn);
    cells.push(`<div class="pt-group-hdr" style="grid-row:1;grid-column:${colStyle}">${esc(lbl)}</div>`);
  });

  const qObj = isClickQuiz ? (CLICK_QUIZ[state.learning.quizIdx] || CLICK_QUIZ[0]) : null;
  const qPicked = isClickQuiz && Object.prototype.hasOwnProperty.call(state.learning.quizAnswersClick, state.learning.quizIdx)
    ? state.learning.quizAnswersClick[state.learning.quizIdx]
    : null;

  for (const el of ELEMENTS) {
    if (el.cat === 'lanthanide' || el.cat === 'actinide') {
      if (!isFull118) continue;
    } else if (el.p > maxPeriod) {
      continue;
    }

    let row = el.p + 1; // Row 1 reserved for GROUP_HEADERS
    let col = el.g;
    if (el.sym === 'H') { row = 2; col = 10; } // H sits in centre, NO group!
    else if (el.sym === 'He') { row = 2; col = 18; }
    else if (el.z >= 57 && el.z <= 71) { row = 10; col = 4 + (el.z - 57); }
    else if (el.z >= 89 && el.z <= 103) { row = 11; col = 4 + (el.z - 89); }
    else if (!col) { row = 10; col = 1; }

    const cls = ['pt-cell'];
    if (colorMode === 'shells') {
      cls.push(`pt-shell-${Math.min(7, el.shells.length)}`);
      if (el.p !== el.shells.length) cls.push('pt-shell-exc'); // Pd Z=46 [2,8,18,18] in Period 5!
    } else if (colorMode === 'bonding') {
      cls.push(`pt-bond-${getElementBondingClass(el)}`);
    } else {
      cls.push(`pt-cat-${el.cat}`);
    }
    if (el.isExtension) cls.push('ext');

    const dimmedByScope = scope === 20 && el.z > 20;
    const dimmedByMode = ctx.highlightSet && !ctx.highlightSet.has(el.sym);
    if ((dimmedByScope || dimmedByMode) && !ctx.primarySyms.has(el.sym) && !ctx.secondarySyms.has(el.sym) && !ctx.pulseSyms.has(el.sym)) {
      cls.push('pt-dim');
    }

    if (ctx.primarySyms.has(el.sym)) cls.push('selected');
    if (ctx.secondarySyms.has(el.sym)) cls.push('selected-b');
    if (ctx.pulseSyms.has(el.sym)) cls.push('pt-pulse');

    if (isClickQuiz && qPicked) {
      if (el.sym === qPicked && qPicked === qObj?.ans) cls.push('quiz-correct');
      else if (el.sym === qPicked) cls.push('quiz-wrong');
    }

    const meta = getElementCellMeta(el, colorMode, state.preferences.lang);
    const ramStr = Number.isInteger(el.ram) ? `${el.ram}.0` : String(el.ram);
    cells.push(`<button type="button" class="${cls.join(' ')}" style="grid-row:${row};grid-column:${col}" data-sym="${esc(el.sym)}" title="${esc(`${el.z} ${el.sym} · ${el.en} (${el.zh}) · Aᵣ=${ramStr} · ${el.shells.join(',')}`)}">
      <span class="z">${el.z}</span>
      <span class="sym">${esc(el.sym)}</span>
      <span class="nm">${esc(meta)}</span>
    </button>`);
  }

  if (isFull118) {
    cells.push(`<div class="pt-placeholder" style="grid-row:7;grid-column:3">57–71</div>`);
    cells.push(`<div class="pt-placeholder" style="grid-row:8;grid-column:3">89–103</div>`);
    cells.push(`<div class="pt-row-gap" style="grid-row:9"></div>`);
    cells.push(`<div class="pt-row-lbl" style="grid-row:10">${t('鑭系 (57–71)', 'Lanthanides')}</div>`);
    cells.push(`<div class="pt-row-lbl" style="grid-row:11">${t('錒系 (89–103)', 'Actinides')}</div>`);
  }

  ptGrid.innerHTML = cells.join('');

  // Dynamic legend matching active colour mode
  const legItems = PT_LEGENDS[colorMode] || PT_LEGENDS.category;
  ptLegend.innerHTML = legItems.map((it) => {
    const swStyle = it.swatch
      ? `style="background:${esc(it.swatch)}26;border-color:${esc(it.swatch)}${it.dashed ? ';border-style:dashed;border-width:2px' : ''}"`
      : '';
    return `<span class="pt-leg-item"><i class="pt-swatch ${it.cls ? esc(it.cls) : ''}" ${swStyle}></i>${esc(t(it.zh, it.en))}</span>`;
  }).join('');

  ptGrid.querySelectorAll('.pt-cell').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sym = btn.dataset.sym;
      const res = resolvePeriodicClick(sym, state.scientific, state.learning);
      if (res.action === 'quiz_click') {
        state.learning.quizAnswersClick[state.learning.quizIdx] = res.sym;
        state.presentation.ptNotice = null;
        if (window.innerWidth <= 900) state.presentation.ptOpen = false;
        renderAllUI();
        return;
      }
      if (res.action === 'notice') {
        state.presentation.ptNotice = { zh: res.noticeZh, en: res.noticeEn };
        if (res.patch) Object.assign(state.scientific, res.patch);
        renderAllUI();
        return;
      }
      if (res.action === 'patch' && res.patch) {
        state.presentation.ptNotice = null;
        Object.assign(state.scientific, res.patch);
        if (window.innerWidth <= 900) state.presentation.ptOpen = false;
        rebuildScene();
        renderAllUI();
        requestAnimationFrame(() => engine.resize());
      }
    });
  });
}

function renderBridgeBar(ctx) {
  if (!bridgeBar) return;
  const anchorSym = ctx?.anchorSym || state.scientific.elSym || 'Na';
  const el = BY_SYM[anchorSym] || BY_SYM.Na;
  const links = getElementTopicLinks(el.sym);
  const items = [
    `<span class="bridge-anchor">${esc(el.sym)} · ${esc(t(el.zh, el.en))} (${el.shells.join(',')})</span>`,
    `<span class="bridge-arrow" aria-hidden="true">→</span>`,
    ...links.map((lk, i) => {
      const active = typeof lk.activeMatch === 'function' && lk.activeMatch(state.scientific);
      return `<button type="button" class="bridge-chip ${active ? 'active' : ''}" data-bridge-idx="${i}"><span>${esc(lk.icon)}</span><span>${esc(t(lk.labelZh, lk.labelEn))}</span></button>`;
    }),
  ];
  bridgeBar.innerHTML = items.join('');
  bridgeBar.querySelectorAll('[data-bridge-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lk = links[Number(btn.dataset.bridgeIdx)];
      if (!lk) return;
      if (state.learning.tourActive) closeTour(true);
      if (state.learning.quizOpen) closeQuiz(true);
      resetTransientScientificFlags();
      state.learning.activePOE = null;
      if (lk.patch) Object.assign(state.scientific, lk.patch);
      state.presentation.ptNotice = lk.noticeZh ? { zh: lk.noticeZh, en: lk.noticeEn } : null;
      if (window.innerWidth <= 900 && !lk.noticeZh) state.presentation.ptOpen = false;
      rebuildScene();
      renderAllUI();
      requestAnimationFrame(() => engine.resize());
    });
  });
}

function renderQuizPanel() {
  const isClick = state.learning.quizBank === 'click';
  const bank = isClick ? CLICK_QUIZ : MCQ_QUIZ;
  const totalQ = MCQ_QUIZ.length + CLICK_QUIZ.length;
  const map = isClick ? state.learning.quizAnswersClick : state.learning.quizAnswersMcq;
  const idx = Math.max(0, Math.min(bank.length - 1, state.learning.quizIdx));
  state.learning.quizIdx = idx;
  const q = bank[idx];
  const scoreMcq = evaluateQuizScore(state.learning.quizAnswersMcq, MCQ_QUIZ);
  const scoreClk = evaluateQuizScore(state.learning.quizAnswersClick, CLICK_QUIZ);
  const userAns = Object.prototype.hasOwnProperty.call(map, idx) ? map[idx] : null;
  const answered = userAns !== null;
  const isCorrect = answered && userAns === q.ans;

  let bodyHtml = '';
  if (isClick) {
    bodyHtml = `
      <p style="font-size:12.5px;line-height:1.45;margin:6px 0">${esc(t(q.qZh, q.qEn))}</p>
      <button type="button" class="ctrl-btn active" id="quiz-open-pt">${t('打開週期表作答', 'Open Periodic Table to Answer')}</button>
      ${answered ? `<div class="warn-callout" style="margin-top:8px;border-color:${isCorrect ? 'var(--accent-green)' : 'var(--accent-red)'}">
        <strong>${isCorrect ? t('答對 ✓', 'Correct ✓') : t(`已選 ${userAns}，正確為 ${q.ans}`, `Picked ${userAns}; correct is ${q.ans}`)}</strong>
        <div>${esc(t(q.expZh, q.expEn))}</div>
      </div>` : (state.learning.teacherMode ? `<div class="poe-box" style="margin-top:8px">
        <strong>${t(`教師答案：${q.ans}`, `Teacher Answer: ${q.ans}`)}</strong>
        <div>${esc(t(q.expZh, q.expEn))}</div>
      </div>` : '')}
    `;
  } else {
    const opts = zh() ? q.optsZh : q.optsEn;
    bodyHtml = `
      <p style="font-size:12.5px;line-height:1.45;margin:6px 0">${esc(t(q.qZh, q.qEn))}</p>
      ${opts.map((opt, oi) => {
        const cls = ['quiz-opt'];
        if (answered) {
          if (oi === q.ans) cls.push('correct');
          else if (oi === userAns) cls.push('wrong');
        } else if (state.learning.teacherMode && oi === q.ans) {
          cls.push('correct');
        }
        return `<button type="button" class="${cls.join(' ')}" data-oi="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${esc(opt)}</button>`;
      }).join('')}
      ${(answered || state.learning.teacherMode) ? `<div class="poe-box" style="margin-top:8px">
        <strong>${t('考評解析', 'HKEAA Explanation')}:</strong> ${esc(t(q.expZh, q.expEn))}
      </div>` : ''}
    `;
  }

  return `
    <div class="panel-card">
      <h3>
        <span>${t(`互動測驗 (${totalQ} 題)`, `Interactive Quiz (${totalQ} Q)`)}</span>
        <button type="button" class="ctrl-btn" id="quiz-close">✕</button>
      </h3>
      <div class="tag-row">
        <span class="meta-badge good">${t('總分', 'Total')}: ${scoreMcq.correct + scoreClk.correct} / ${totalQ}</span>
        <span class="meta-badge">${t('已答', 'Answered')}: ${scoreMcq.answered + scoreClk.answered}</span>
        ${state.learning.teacherMode ? `<span class="meta-badge warn">${t('教師模式：顯示答案', 'Teacher Mode ON')}</span>` : ''}
      </div>
      <div class="chip-grid" style="margin-bottom:8px">
        <button type="button" class="ctrl-btn ${!isClick ? 'active' : ''}" id="bank-mcq">MCQ (${MCQ_QUIZ.length})</button>
        <button type="button" class="ctrl-btn ${isClick ? 'active' : ''}" id="bank-click">${t('點擊週期表', 'Click PT')} (${CLICK_QUIZ.length})</button>
      </div>
      <div style="font-size:11px;color:var(--fg-muted)">Q ${idx + 1} / ${bank.length}</div>
      ${bodyHtml}
      <div class="ctrl-row" style="margin-top:10px">
        <button type="button" class="ctrl-btn" id="quiz-prev" ${idx === 0 ? 'disabled' : ''}>◀ ${t('上一題', 'Prev')}</button>
        <button type="button" class="ctrl-btn" id="quiz-reset">${t('重設測驗', 'Reset')}</button>
        <button type="button" class="ctrl-btn" id="quiz-next" ${idx >= bank.length - 1 ? 'disabled' : ''}>${t('下一題', 'Next')} ▶</button>
      </div>
    </div>
    <div class="engine-credit">3D Engine: Three.js r169 (MIT)</div>
  `;
}

function renderSidebar() {
  if (state.learning.quizOpen) {
    sidebarBody.innerHTML = renderQuizPanel();
    sidebarBody.querySelector('#quiz-close')?.addEventListener('click', () => closeQuiz());
    sidebarBody.querySelector('#bank-mcq')?.addEventListener('click', () => { state.learning.quizBank = 'mcq'; state.learning.quizIdx = 0; renderAllUI(); });
    sidebarBody.querySelector('#bank-click')?.addEventListener('click', () => {
      state.learning.quizBank = 'click';
      state.learning.quizIdx = 0;
      state.presentation.ptOpen = true;
      renderAllUI();
      requestAnimationFrame(() => {
        engine.resize();
        ptBackbone?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    sidebarBody.querySelector('#quiz-prev')?.addEventListener('click', () => { state.learning.quizIdx = Math.max(0, state.learning.quizIdx - 1); renderAllUI(); });
    sidebarBody.querySelector('#quiz-next')?.addEventListener('click', () => { state.learning.quizIdx = state.learning.quizIdx + 1; renderAllUI(); });
    sidebarBody.querySelector('#quiz-reset')?.addEventListener('click', () => { state.learning.quizAnswersMcq = {}; state.learning.quizAnswersClick = {}; state.learning.quizIdx = 0; renderAllUI(); });
    sidebarBody.querySelector('#quiz-open-pt')?.addEventListener('click', () => {
      state.presentation.ptOpen = true;
      renderAllUI();
      requestAnimationFrame(() => {
        engine.resize();
        ptBackbone?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    sidebarBody.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.learning.quizAnswersMcq[state.learning.quizIdx] = Number(btn.dataset.oi);
        renderAllUI();
      });
    });
    return;
  }

  const sc = state.scientific;
  const activePOE = POE_PRESETS.find((p) => p.id === state.learning.activePOE);
  const poeHtml = activePOE ? `<div class="poe-box"><strong>${esc(activePOE.tag)} · ${esc(t(activePOE.titleZh, activePOE.titleEn))}</strong><div>${esc(t(activePOE.predictZh, activePOE.predictEn))}</div></div>` : '';
  const teacherHtml = state.learning.teacherMode ? `<div class="warn-callout" style="border-color:var(--accent-green)"><strong>${t('教師提示 (Teacher Mode)', 'Teacher Mode Active')}</strong><div>${t('已解鎖所有進階提示與 DSE 關鍵得分詞。', 'Official HKEAA marking keywords and misconception alerts visible.')}</div></div>` : '';

  let html = poeHtml + teacherHtml;

  // ── ATOMS ──
  if (sc.mode === 'atoms') {
    const el = BY_SYM[sc.elSym] || BY_SYM.Na;
    const isoData = ISOTOPES[el.sym];
    const autoIso = getMostAbundantIsotope(el.sym);
    const activeIso = isoData ? (sc.isoIdx !== null && isoData.iso[sc.isoIdx] ? isoData.iso[sc.isoIdx] : autoIso) : null;
    const massNo = activeIso ? activeIso.m : el.massNo;
    const ramInfo = isoData ? computeWeightedRAM(isoData.iso) : { display1dp: Number(el.ram).toFixed(1) };
    const ptRam1dp = Number(el.ram).toFixed(1);
    const ramDisplayHtml = isoData && ramInfo.display1dp !== ptRam1dp
      ? `${ptRam1dp} <small style="font-weight:500;font-size:10px;opacity:.78">(${t('整數算', 'int.')} ${ramInfo.display1dp})</small>`
      : ptRam1dp;
    const shells = sc.showIon && el.sym === 'Pb' ? [2, 8, 18, 32, 18, 2] : (activeSceneHandle?.meta?.shells || el.shells);
    const quickEls = ['H', 'He', 'B', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'Al', 'Si', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Pb'];

    html += `
      <div class="panel-card">
        <h3>${esc(activeSceneHandle?.meta?.ionTag || el.sym)} · ${esc(t(el.zh, el.en))} <span class="meta-badge">Z = ${el.z}</span></h3>
        <div class="kpi-grid">
          <div class="kpi-cell"><small>${t('質量數 A', 'Mass No. A')}</small><b>${massNo}</b></div>
          <div class="kpi-cell"><small>${t('相對原子質量 Aᵣ (無單位)', 'RAM Aᵣ (unitless)')}</small><b>${ramDisplayHtml}</b></div>
          <div class="kpi-cell"><small>${t('中子數 n⁰', 'Neutrons n⁰')}</small><b>${Math.max(0, massNo - el.z)}</b></div>
          <div class="kpi-cell"><small>${t('電子排布', 'Shells')} (${shells.length})</small><b>${shells.join(', ')}</b></div>
        </div>
        <div class="chip-grid" style="margin-top:8px">
          ${quickEls.map((s) => `<button type="button" class="ctrl-btn ${sc.elSym === s ? 'active' : ''}" data-el="${s}">${s}</button>`).join('')}
        </div>
        <div class="ctrl-row">
          <button type="button" class="ctrl-btn ${sc.showIon ? 'active' : ''}" id="toggle-ion">${t('切換離子態', 'Toggle Ion')}</button>
          <button type="button" class="ctrl-btn ${sc.nucleusZoom ? 'active' : ''}" id="toggle-nuc">${t('放大原子核', 'Zoom Nucleus')}</button>
        </div>
        <div class="ctrl-row">
          <label for="sl-atom-exp">${t('展開殼層', 'Explode Shells')}</label>
          <input id="sl-atom-exp" type="range" min="0" max="1" step="0.05" value="${sc.atomExplode}" />
        </div>
        ${isoData ? `<div class="chip-grid" style="margin-top:8px">${isoData.iso.map((it, ii) => `<button type="button" class="ctrl-btn ${(activeIso && activeIso.m === it.m) ? 'active' : ''}" data-iso="${ii}">${toSup(it.m)}${el.sym} (${esc(t(it.abZh, it.abEn))})</button>`).join('')}</div>` : ''}
      </div>
      <div class="panel-card layer-box">
        <div class="tag-row">
          <span class="meta-badge">${el.isExtension ? t('延伸 Z>20', 'Extension Z>20') : t('核心 Z≤20', 'Core Z≤20')}</span>
          <span class="meta-badge">${t('族別', 'Group')}: ${esc(el.hkGroup)}</span>
        </div>
        ${activeSceneHandle?.meta?.ionWarning ? `<div class="warn-callout">${esc(activeSceneHandle.meta.ionWarning)}</div>` : ''}
        <div><strong>${t('官方重點', 'Official Spec')}:</strong> ${esc(t(el.noteZh || isoData?.noteZh || '同位素質子數相同、中子數不同；化學性質相同。', el.noteEn || isoData?.noteEn || 'Isotopes share proton & electron counts → same chemical properties.'))}</div>
        <div><strong>${t('模型假設', 'Model Note')}:</strong> ${t('玻爾同心殼層為教學模型；Z>20 原子核為示意核團。', 'Bohr concentric shells are idealised; Z>20 nucleus cluster is schematic.')}</div>
      </div>`;
  }

  // ── TRENDS ──
  else if (sc.mode === 'trends') {
    const tr = GROUP_TRENDS[sc.trendGroup] || GROUP_TRENDS.I;
    html += `
      <div class="panel-card">
        <h3>${t('族別與排序趨勢', 'Group Trends & Ordering')}</h3>
        <div class="chip-grid">
          ${Object.keys(GROUP_TRENDS).map((gk) => `<button type="button" class="ctrl-btn ${sc.trendGroup === gk ? 'active' : ''}" data-trend="${gk}">${gk === 'predict' ? t('預測/例外', 'Predict') : `Gr ${gk}`}</button>`).join('')}
        </div>
      </div>
      <div class="panel-card layer-box">
        <strong>${esc(t(tr.titleZh, tr.titleEn))}</strong>
        <div><strong>${t('外層電子', 'Outermost e⁻')}:</strong> ${esc(t(tr.outerZh, tr.outerEn))}</div>
        <div><strong>${t('物理性質', 'Physical')}:</strong> ${esc(t(tr.physZh, tr.physEn))}</div>
        <div><strong>${t('化學活潑性', 'Reactivity')}:</strong> ${esc(t(tr.reactZh, tr.reactEn))}</div>
        <div class="warn-callout">${esc(t(tr.trapZh, tr.trapEn))}</div>
      </div>`;
  }

  // ── IONIC ──
  else if (sc.mode === 'ionic') {
    html += `
      <div class="panel-card">
        <h3>${t('離子鍵三大實驗', 'Ionic Bonding Labs')}</h3>
        <div class="chip-grid">
          <button type="button" class="ctrl-btn ${sc.ionicSub === 'transfer' ? 'active' : ''}" data-isub="transfer">${t('電子轉移', 'Transfer')}</button>
          <button type="button" class="ctrl-btn ${sc.ionicSub === 'naming' ? 'active' : ''}" data-isub="naming">${t('多原子離子 (11)', 'Polyatomic (11)')}</button>
          <button type="button" class="ctrl-btn ${sc.ionicSub === 'migration' ? 'active' : ''}" data-isub="migration">${t('離子遷移實驗', 'Migration')}</button>
        </div>
      </div>`;

    if (sc.ionicSub === 'transfer') {
      const pair = computeIonicPair(sc.metalSym, sc.nonMetalSym);
      const radCmp = pair ? (pair.mIonRadiusPm < pair.nmIonRadiusPm ? '&lt;' : (pair.mIonRadiusPm > pair.nmIonRadiusPm ? '&gt;' : '=')) : '';
      html += `
        <div class="panel-card">
          <div class="ctrl-row">
            <label for="sel-metal">${t('金屬', 'Metal')}</label>
            <select id="sel-metal" class="ctrl-select">
              ${['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'].map((s) => `<option value="${s}" ${sc.metalSym === s ? 'selected' : ''}>${s} (${t(BY_SYM[s].zh, BY_SYM[s].en)})</option>`).join('')}
            </select>
          </div>
          <div class="ctrl-row">
            <label for="sel-nonmetal">${t('非金屬', 'Non-metal')}</label>
            <select id="sel-nonmetal" class="ctrl-select">
              ${['N', 'O', 'F', 'S', 'Cl'].map((s) => `<option value="${s}" ${sc.nonMetalSym === s ? 'selected' : ''}>${s} (${t(BY_SYM[s].zh, BY_SYM[s].en)})</option>`).join('')}
            </select>
          </div>
          <div class="ctrl-row">
            <button type="button" class="ctrl-btn ${sc.transferred ? 'active' : ''}" id="toggle-transfer">${sc.transferred ? t('重設為原子態', 'Reset to Atoms') : t('觸發電子轉移 → 離子', 'Transfer Electrons → Ions')}</button>
          </div>
        </div>
        <div class="panel-card">
          ${renderIonicDotCrossSVG(pair, state.preferences.lang)}
          ${pair ? `<div class="layer-box" style="margin-top:8px">
            <div class="tag-row"><span class="meta-badge">${esc(pair.formula)}</span><span class="meta-badge ${pair.cationSmallerThanAnion ? 'good' : 'warn'}">r(${esc(pair.m.sym)}${esc(pair.mChargeDisp)}) ${pair.mIonRadiusPm} pm ${radCmp} r(${esc(pair.nm.sym)}${esc(pair.nmChargeDisp)}) ${pair.nmIonRadiusPm} pm</span></div>
            ${!pair.cationSmallerThanAnion ? `<div style="font-size:11.5px;line-height:1.45;margin-top:4px;opacity:.9">${t(`${esc(pair.m.sym)}${esc(pair.mChargeDisp)} 有 ${pair.mIonShells.length} 個電子層，多於 ${esc(pair.nm.sym)}${esc(pair.nmChargeDisp)} 的 ${pair.nmIonShells.length} 個電子層，故陽離子半徑反而較大。`, `${esc(pair.m.sym)}${esc(pair.mChargeDisp)} has ${pair.mIonShells.length} occupied shells vs ${pair.nmIonShells.length} in ${esc(pair.nm.sym)}${esc(pair.nmChargeDisp)}, so this cation is larger than the anion.`)}</div>` : ''}
          </div>` : ''}
        </div>`;
    } else if (sc.ionicSub === 'naming') {
      const cat = NAMING_CATIONS.find((x) => x.key === sc.cationKey) || NAMING_CATIONS[1];
      const an = NAMING_ANIONS.find((x) => x.key === sc.anionKey) || NAMING_ANIONS[9];
      const res = buildPolyFormula(cat, an);
      const polyDef = POLYATOMIC_IONS[an.ionKey || an.key] || null;
      html += `
        <div class="panel-card">
          <div class="ctrl-row">
            <label for="sel-cat">${t('陽離子', 'Cation')}</label>
            <select id="sel-cat" class="ctrl-select">${NAMING_CATIONS.map((c) => `<option value="${c.key}" ${c.key === sc.cationKey ? 'selected' : ''}>${c.disp} ${t(c.nameZh, c.nameEn)}</option>`).join('')}</select>
          </div>
          <div class="ctrl-row">
            <label for="sel-an">${t('陰離子', 'Anion')}</label>
            <select id="sel-an" class="ctrl-select">${NAMING_ANIONS.map((a) => `<option value="${a.key}" ${a.key === sc.anionKey ? 'selected' : ''}>${a.disp} ${t(a.nameZh, a.nameEn)}</option>`).join('')}</select>
          </div>
          <div class="kpi-grid" style="margin-top:8px">
            <div class="kpi-cell"><small>${t('化學式', 'Formula')}</small><b>${esc(res.formula)}</b></div>
            <div class="kpi-cell"><small>${t('系統名稱', 'Name')}</small><b style="font-size:12px">${esc(t(res.nameZh, res.nameEn))}</b></div>
          </div>
          ${(res.nC > 1 || res.nA > 1) ? `<div class="tag-row" style="margin-top:6px"><span class="meta-badge">${t('3D 示意 1:1 離子對', '3D: 1:1 representative pair')}</span></div>` : ''}
          ${polyDef?.noteZh ? `<p style="font-size:11.5px;line-height:1.45;margin:8px 0 0;opacity:.92">${esc(t(polyDef.noteZh, polyDef.noteEn))}</p>` : ''}
          ${res.unstableWarning ? `<div class="warn-callout" style="margin-top:8px">${esc(t(res.warningZh, res.warningEn))}</div>` : ''}
        </div>
        <div class="panel-card layer-box">
          <strong>${t('常見有色離子速查', 'Coloured Ion Reference')}</strong>
          ${ION_COLOURS.map((c) => `<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.col};margin-right:6px"></span><b>${esc(c.ion)}</b>: ${esc(t(c.zh, c.en))}</div>`).join('')}
        </div>`;
    } else {
      const ms = getMigrationState(sc.migExp, { ethanol: sc.ethanol, reversed: sc.reversed });
      html += `
        <div class="panel-card">
          <div class="chip-grid">
            ${Object.values(ION_MIGRATION_EXPS).map((e) => `<button type="button" class="ctrl-btn ${sc.migExp === e.key ? 'active' : ''}" data-mig="${e.key}">${esc(e.chipLabel || e.key)}</button>`).join('')}
          </div>
          <div class="ctrl-row">
            <button type="button" class="ctrl-btn ${sc.reversed ? 'danger active' : ''}" id="toggle-rev">${t('反轉正負極', 'Reverse Polarity')}</button>
            ${ms.exp.type === 'paper' ? `<button type="button" class="ctrl-btn ${sc.ethanol ? 'danger active' : ''}" id="toggle-eth">${t('改用乙醇測試', 'Switch to Ethanol')}</button>` : ''}
          </div>
          <div class="tag-row" style="margin-top:8px">
            <span class="meta-badge bad">+ ${t('正極 (紅)', 'Anode (RED)')}</span>
            <span class="meta-badge">− ${t('負極 (藍)', 'Cathode (BLUE)')}</span>
            <span class="meta-badge ${ms.isConducting ? 'good' : 'warn'}">${ms.isConducting ? t('導電遷移中', 'Conducting') : t('零遷移', 'Halted')}</span>
          </div>
        </div>
        <div class="panel-card layer-box">
          <strong>${esc(t(ms.exp.titleZh, ms.exp.titleEn))}</strong>
          <div><strong>${t('介質', 'Medium')}:</strong> ${esc(t(ms.mediumZh, ms.mediumEn))}</div>
          <div><strong>${t('觀察', 'Observation')}:</strong> ${esc(t(ms.obsZh, ms.obsEn))}</div>
          <div class="poe-box">${esc(t(ms.exp.noteZh, ms.exp.noteEn))}</div>
        </div>`;
    }
  }

  // ── COVALENT / RMM ──
  else if (sc.mode === 'covalent') {
    html += `
      <div class="panel-card">
        <div class="chip-grid">
          <button type="button" class="ctrl-btn ${sc.covSub === 'covalent' ? 'active' : ''}" data-csub="covalent">${t('分子／離子 (14)', 'Molecules / Ions (14)')}</button>
          <button type="button" class="ctrl-btn ${sc.covSub === 'rmm' ? 'active' : ''}" data-csub="rmm">${t('RMM 與式量', 'RMM & Formula Mass')}</button>
        </div>
      </div>`;
    if (sc.covSub === 'covalent') {
      const mol = COV_MOLS[sc.molKey] || COV_MOLS.CO;
      html += `
        <div class="panel-card">
          <div class="chip-grid">
            ${Object.values(COV_MOLS).map((m) => `<button type="button" class="ctrl-btn ${sc.molKey === m.key ? 'active' : ''}" data-mol="${m.key}">${m.formula}</button>`).join('')}
          </div>
          <div class="ctrl-row">
            <button type="button" class="ctrl-btn ${sc.showLonePairs ? 'active' : ''}" id="toggle-lp">${t('孤對電子瓣', 'Lone Pairs')}</button>
            <button type="button" class="ctrl-btn ${sc.showDative ? 'active' : ''}" id="toggle-dat">${t('配位鍵箭咀', 'Dative Arrow')}</button>
          </div>
        </div>
        <div class="panel-card">
          ${renderCovalentVennSVG(mol, state.preferences.lang)}
          <div class="kpi-grid" style="margin-top:8px">
            <div class="kpi-cell"><small>${t('立體構型', '3D Shape')}</small><b style="font-size:12px">${esc(t(mol.shapeZh, mol.shapeEn))}</b></div>
            <div class="kpi-cell"><small>${mol.massType === 'rmm' ? t('RMM (無單位)', 'RMM (unitless)') : t('式量 (無單位)', 'Formula mass (unitless)')}</small><b>${mol.rmm.toFixed(1)}</b></div>
          </div>
          <p style="font-size:12px;line-height:1.45;margin:8px 0 0">${esc(t(mol.noteZh, mol.noteEn))}</p>
        </div>`;
    } else {
      const rc = RMM_CASES.find((x) => x.key === sc.rmmKey) || RMM_CASES[0];
      html += `
        <div class="panel-card">
          <div class="chip-grid">
            ${RMM_CASES.map((r) => `<button type="button" class="ctrl-btn ${sc.rmmKey === r.key ? 'active' : ''}" data-rmm="${r.key}">${r.formula}</button>`).join('')}
          </div>
          <div class="kpi-grid" style="margin-top:8px">
            <div class="kpi-cell"><small>${rc.kind === 'rmm' ? t('RMM (無單位)', 'RMM (unitless)') : t('式量 (無單位)', 'Formula Mass (unitless)')}</small><b>${rc.value.toFixed(1)}</b></div>
            <div class="kpi-cell"><small>${t('算式', 'Calculation')}</small><b style="font-size:11px">${esc(rc.calc)}</b></div>
          </div>
          <p style="font-size:12px;line-height:1.45;margin:8px 0 0">${esc(t(rc.noteZh, rc.noteEn))}</p>
        </div>`;
    }
  }

  // ── METALLIC ──
  else if (sc.mode === 'metallic') {
    html += `
      <div class="panel-card">
        <h3>${t('銅 Cu 巨型金屬晶格 (電中性)', 'Copper (Cu) Metallic Lattice')}</h3>
        <div class="kpi-grid">
          <div class="kpi-cell"><small>${t('正金屬離子', 'Cations')}</small><b>16 Cu²⁺ (+32)</b></div>
          <div class="kpi-cell"><small>${t('離域電子海', 'Delocalised e⁻')}</small><b>32 e⁻ (−32)</b></div>
        </div>
        <div class="ctrl-row">
          <label for="sl-volt">${t('外加電壓漂移', 'Voltage Drift')}</label>
          <input id="sl-volt" type="range" min="0" max="1.6" step="0.1" value="${sc.voltage}" />
        </div>
        <div class="ctrl-row">
          <button type="button" class="ctrl-btn ${sc.metalHammer ? 'danger active' : ''}" id="toggle-mhammer">${t('3D 鐵鎚敲打（延展性滑移）', '3D Hammer Shear (Malleability)')}</button>
        </div>
      </div>
      <div class="panel-card layer-box">
        <div><strong>${t('滿分定義', 'HKEAA Definition')}:</strong> ${t('金屬鍵 (metallic bond) 為「正金屬離子 (positive metal ions)」與「離域電子 (delocalised electrons)」間之靜電引力。', 'Electrostatic attraction between positive metal ions and delocalised electrons.')}</div>
        <div><strong>${t('延展性 (DSE 2025 1B Q1)', 'Malleability (DSE 2025 1B Q1)')}:</strong> ${t('受外力時離子層互相滑移而不斷裂無方向性金屬鍵。', 'Layers of cations slide over each other without breaking non-directional metallic bonds.')}</div>
      </div>`;
  }

  // ── STRUCTURES (HERO!) ──
  else if (sc.mode === 'structures') {
    const s = STRUCTURES[sc.structKey] || STRUCTURES.NaCl;
    const cond = getStructureConductivity(s.key, sc.tempC, sc.forceMolten);
    html += `
      <div class="panel-card">
        <h3>${esc(s.formula)} · ${esc(t(s.nameZh, s.nameEn))} <span class="meta-badge">${s.type}</span></h3>
        <div class="chip-grid">
          ${Object.values(STRUCTURES).map((st) => `<button type="button" class="ctrl-btn ${sc.structKey === st.key ? 'active' : ''}" data-struct="${st.key}">${st.key === 'diamond' ? t('金剛石 C', 'Diamond') : st.key === 'graphite' ? t('石墨 C', 'Graphite') : st.formula}</button>`).join('')}
        </div>
        <div class="ctrl-row">
          <label for="sl-temp">${t('溫度', 'Temp')}: <b id="temp-val">${sc.tempC}°C</b></label>
          <input id="sl-temp" type="range" min="-100" max="1800" step="10" value="${sc.tempC}" />
        </div>
        <div class="ctrl-row">
          <label for="sl-sexp">${t('爆裂檢視', 'Explode')}</label>
          <input id="sl-sexp" type="range" min="0" max="1" step="0.05" value="${sc.structExplode}" />
        </div>
        <div class="ctrl-row">
          <label for="sl-sslice">${t('晶胞切面', 'Slice')}</label>
          <input id="sl-sslice" type="range" min="0" max="1" step="0.05" value="${sc.structSlice}" />
        </div>
        <div class="ctrl-row" style="flex-wrap:wrap">
          ${['NaCl', 'CsCl', 'Cu', 'graphite'].includes(s.key) ? `<button type="button" class="ctrl-btn ${sc.structShear ? 'danger active' : ''}" id="toggle-shear">${s.key === 'graphite' ? t('滑移石墨層', 'Slide Layers') : t('3D 鐵鎚滑移 (1.0×格)', 'Hammer Shear (1.0×gap)')}</button>` : ''}
          ${['NaCl', 'CsCl', 'diamond', 'SiO2'].includes(s.key) ? `<button type="button" class="ctrl-btn ${sc.highlightUnit ? 'active' : ''}" id="toggle-hl">${t('配位／X光聚焦', 'Focus Unit / X-Ray')}</button>` : ''}
          ${s.type === 'GI' ? `<button type="button" class="ctrl-btn ${sc.forceMolten ? 'active' : ''}" id="toggle-melt">${t('一鍵熔融', 'Melt State')}</button>` : ''}
        </div>
      </div>
      <div class="panel-card layer-box">
        <div class="kpi-grid">
          <div class="kpi-cell"><small>${s.sublimes1Atm ? t('昇華點 / 三相點', 'Subl. / Triple pt') : t('熔點 / 沸點', 'm.p. / b.p.')}</small><b>${s.sublimes1Atm ? `${s.mpC}°C (1 atm) / ${s.bpC}°C (5.1 atm)` : `${s.mpC}°C / ${s.bpC}°C`}</b></div>
          <div class="kpi-cell"><small id="cond-kpi-label">${t('導電性', 'Conducts')} (${esc(localizeState(cond.state))})</small><b id="cond-kpi-val" style="color:${cond.conducts ? 'var(--accent-green)' : 'var(--accent-red)'}">${cond.conducts ? t('導電 ON', 'YES ON') : t('不導電 OFF', 'NO OFF')}</b></div>
        </div>
        <div><strong>${t('晶胞與配位', 'Unit Cell')}:</strong> ${esc(t(s.unitCellLabelZh || s.unitCellLabel, s.unitCellLabel))} · ${esc(t(s.coordZh, s.coordEn))}</div>
        <div><strong>${t('導電載流子', 'Charge Carrier')}:</strong> <span id="cond-carrier-val">${esc(t(cond.carrierZh, cond.carrierEn))}</span></div>
        <div><strong>${t('化學鍵', 'Bonding')}:</strong> ${esc(t(s.bondZh, s.bondEn))}</div>
        <div><strong>${t('性質與真題', 'Properties & DSE')}:</strong> ${esc(t(s.propZh, s.propEn))} <span class="meta-badge">${esc(t(s.dseCiteZh || s.dseCite, s.dseCite))}</span></div>
      </div>`;
  }

  // ── DEDUCE ──
  else if (sc.mode === 'deduce') {
    const dc = DEDUCE_CASES.find((x) => x.key === sc.deduceKey) || DEDUCE_CASES[0];
    const evalRes = evaluateDeductionPath(dc);
    html += `
      <div class="panel-card">
        <h3>${t('結構推斷決策樹 (含例外繞道)', 'Structure Deduction Lab')}</h3>
        <div class="chip-grid">
          ${DEDUCE_CASES.map((c) => `<button type="button" class="ctrl-btn ${c.key === sc.deduceKey ? 'active' : ''}" data-deduce="${c.key}">${esc(t(c.chipZh || c.key, c.chipEn || c.key))}</button>`).join('')}
        </div>
        <div style="margin-top:8px">${renderDeductionFlowSVG(dc, state.preferences.lang)}</div>
      </div>
      <div class="panel-card layer-box">
        <div class="kpi-grid">
          <div class="kpi-cell"><small>${dc.sublimes1Atm ? t('昇華點 (1 atm)', 'Subl. pt (1 atm)') : t('熔點 / 沸點', 'm.p. / b.p.')}</small><b>${dc.sublimes1Atm ? `≈ ${dc.mpC}°C (1 atm)` : `${dc.mpC}°C / ${dc.bpC}°C`}</b></div>
          <div class="kpi-cell"><small>${t('推斷結構', 'Deduced')}</small><b style="color:var(--accent-cyan)">${esc(evalRes.deduced)}</b></div>
        </div>
        <div><strong>${esc(t(dc.nameZh, dc.nameEn))}</strong></div>
        ${dc.noteZh ? `<div class="warn-callout">${esc(t(dc.noteZh, dc.noteEn))}</div>` : ''}
      </div>`;
  }

  html += `<div class="engine-credit">3D Engine: Three.js r169 (MIT)</div>`;
  sidebarBody.innerHTML = html;
  bindSidebarEvents();
}

function bindSidebarEvents() {
  sidebarBody.querySelectorAll('[data-el]').forEach((b) => b.addEventListener('click', () => {
    state.scientific.elSym = b.dataset.el;
    state.scientific.isoIdx = null;
    rebuildScene(); renderAllUI();
  }));
  sidebarBody.querySelectorAll('[data-iso]').forEach((b) => b.addEventListener('click', () => {
    state.scientific.isoIdx = Number(b.dataset.iso);
    rebuildScene(); renderAllUI();
  }));
  sidebarBody.querySelector('#toggle-ion')?.addEventListener('click', () => { state.scientific.showIon = !state.scientific.showIon; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-nuc')?.addEventListener('click', () => { state.scientific.nucleusZoom = !state.scientific.nucleusZoom; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#sl-atom-exp')?.addEventListener('input', (e) => { state.scientific.atomExplode = Number(e.target.value); rebuildScene(true); });

  sidebarBody.querySelectorAll('[data-trend]').forEach((b) => b.addEventListener('click', () => { state.scientific.trendGroup = b.dataset.trend; rebuildScene(); renderAllUI(); }));

  sidebarBody.querySelectorAll('[data-isub]').forEach((b) => b.addEventListener('click', () => { state.scientific.ionicSub = b.dataset.isub; rebuildScene(); renderAllUI(); }));
  sidebarBody.querySelector('#sel-metal')?.addEventListener('change', (e) => { state.scientific.metalSym = e.target.value; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#sel-nonmetal')?.addEventListener('change', (e) => { state.scientific.nonMetalSym = e.target.value; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-transfer')?.addEventListener('click', () => { state.scientific.transferred = !state.scientific.transferred; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#sel-cat')?.addEventListener('change', (e) => { state.scientific.cationKey = e.target.value; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#sel-an')?.addEventListener('change', (e) => { state.scientific.anionKey = e.target.value; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelectorAll('[data-mig]').forEach((b) => b.addEventListener('click', () => { state.scientific.migExp = b.dataset.mig; rebuildScene(); renderAllUI(); }));
  sidebarBody.querySelector('#toggle-rev')?.addEventListener('click', () => { state.scientific.reversed = !state.scientific.reversed; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-eth')?.addEventListener('click', () => { state.scientific.ethanol = !state.scientific.ethanol; rebuildScene(); renderAllUI(); });

  sidebarBody.querySelectorAll('[data-csub]').forEach((b) => b.addEventListener('click', () => { state.scientific.covSub = b.dataset.csub; rebuildScene(); renderAllUI(); }));
  sidebarBody.querySelectorAll('[data-mol]').forEach((b) => b.addEventListener('click', () => { state.scientific.molKey = b.dataset.mol; rebuildScene(); renderAllUI(); }));
  sidebarBody.querySelectorAll('[data-rmm]').forEach((b) => b.addEventListener('click', () => { state.scientific.rmmKey = b.dataset.rmm; rebuildScene(); renderAllUI(); }));
  sidebarBody.querySelector('#toggle-lp')?.addEventListener('click', () => { state.scientific.showLonePairs = !state.scientific.showLonePairs; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-dat')?.addEventListener('click', () => { state.scientific.showDative = !state.scientific.showDative; rebuildScene(); renderAllUI(); });

  sidebarBody.querySelector('#sl-volt')?.addEventListener('input', (e) => { state.scientific.voltage = Number(e.target.value); rebuildScene(true); });
  sidebarBody.querySelector('#toggle-mhammer')?.addEventListener('click', () => { state.scientific.metalHammer = !state.scientific.metalHammer; rebuildScene(); renderAllUI(); });

  sidebarBody.querySelectorAll('[data-struct]').forEach((b) => b.addEventListener('click', () => {
    state.scientific.structKey = b.dataset.struct;
    state.scientific.forceMolten = false;
    state.scientific.structShear = false;
    state.scientific.structExplode = 0;
    state.scientific.structSlice = 0;
    state.scientific.highlightUnit = false;
    state.scientific.tempC = 25;
    rebuildScene(); renderAllUI();
  }));
  // Lightweight in-place DOM update avoids losing #sl-temp focus or resetting camera (V4-P1-03)
  sidebarBody.querySelector('#sl-temp')?.addEventListener('input', (e) => {
    state.scientific.tempC = Number(e.target.value);
    rebuildScene(true);
    const s = STRUCTURES[state.scientific.structKey] || STRUCTURES.NaCl;
    const cond = getStructureConductivity(s.key, state.scientific.tempC, state.scientific.forceMolten);
    const tv = document.getElementById('temp-val');
    if (tv) tv.textContent = `${state.scientific.tempC}°C`;
    const kl = document.getElementById('cond-kpi-label');
    if (kl) kl.textContent = `${t('導電性', 'Conducts')} (${localizeState(cond.state)})`;
    const kv = document.getElementById('cond-kpi-val');
    if (kv) {
      kv.style.color = cond.conducts ? 'var(--accent-green)' : 'var(--accent-red)';
      kv.textContent = cond.conducts ? t('導電 ON', 'YES ON') : t('不導電 OFF', 'NO OFF');
    }
    const cv = document.getElementById('cond-carrier-val');
    if (cv) cv.textContent = t(cond.carrierZh, cond.carrierEn);
  });
  sidebarBody.querySelector('#sl-sexp')?.addEventListener('input', (e) => { state.scientific.structExplode = Number(e.target.value); rebuildScene(true); });
  sidebarBody.querySelector('#sl-sslice')?.addEventListener('input', (e) => { state.scientific.structSlice = Number(e.target.value); rebuildScene(true); });
  sidebarBody.querySelector('#toggle-shear')?.addEventListener('click', () => { state.scientific.structShear = !state.scientific.structShear; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-hl')?.addEventListener('click', () => { state.scientific.highlightUnit = !state.scientific.highlightUnit; rebuildScene(); renderAllUI(); });
  sidebarBody.querySelector('#toggle-melt')?.addEventListener('click', () => { state.scientific.forceMolten = !state.scientific.forceMolten; rebuildScene(); renderAllUI(); });

  sidebarBody.querySelectorAll('[data-deduce]').forEach((b) => b.addEventListener('click', () => { state.scientific.deduceKey = b.dataset.deduce; rebuildScene(); renderAllUI(); }));
}

function renderAllUI() {
  renderTopbarAndHUD();
  renderPeriodicTable();
  renderSidebar();
}

function applyPOEPreset(id) {
  const p = POE_PRESETS.find((x) => x.id === id);
  if (!p) return;
  if (state.learning.tourActive) closeTour(true);
  if (state.learning.quizOpen) closeQuiz(true);
  resetTransientScientificFlags();
  state.learning.activePOE = id;
  if (p.showDeduce) {
    state.scientific.mode = 'deduce';
    state.scientific.deduceKey = 'Hg';
  } else {
    state.scientific.mode = p.mode;
    if (p.el) { state.scientific.elSym = p.el; if (p.el === 'Pb') state.scientific.showIon = true; }
    if (p.struct) { state.scientific.structKey = p.struct; state.scientific.tempC = p.temp ?? 25; }
    if (p.ionicSub) state.scientific.ionicSub = p.ionicSub;
    if (p.migExp) state.scientific.migExp = p.migExp;
    if (p.mol) { state.scientific.molKey = p.mol; state.scientific.covSub = 'covalent'; }
  }
  rebuildScene();
  renderAllUI();
}

function openTour() {
  if (state.learning.quizOpen) closeQuiz(true);
  if (!state.learning.tourActive) {
    stateStack.push(state);
    state.learning.tourActive = true;
    state.learning.tourPlaying = true;
    tour.start(0);
    renderAllUI();
  }
}

function closeTour(silent = false) {
  if (state.learning.tourActive) {
    state.learning.tourActive = false;
    state.learning.tourPlaying = false;
    tour.stop();
    stateStack.popInto(state);
    if (!silent) {
      rebuildScene();
      renderAllUI();
    }
  }
}

function openQuiz() {
  if (state.learning.tourActive) closeTour(true);
  if (!state.learning.quizOpen) {
    stateStack.push(state);
    state.learning.quizOpen = true;
    if (window.innerWidth <= 900) state.presentation.sheetOpen = true;
    renderAllUI();
  }
}

function closeQuiz(silent = false) {
  if (state.learning.quizOpen) {
    state.learning.quizOpen = false;
    state.presentation.ptNotice = null;
    stateStack.popInto(state);
    if (!silent) {
      rebuildScene();
      renderAllUI();
      requestAnimationFrame(() => engine.resize());
    }
  }
}

function resetAll() {
  if (state.learning.tourActive) closeTour(true);
  if (state.learning.quizOpen) closeQuiz(true);
  const prevTheme = state.preferences.theme;
  const prevLang = state.preferences.lang;
  const fresh = createInitialState();
  Object.assign(state.scientific, fresh.scientific);
  Object.assign(state.presentation, fresh.presentation);
  state.learning.activePOE = null;
  state.learning.teacherMode = false;
  state.preferences.theme = prevTheme;
  state.preferences.lang = prevLang;
  rebuildScene();
  renderAllUI();
  requestAnimationFrame(() => engine.resize());
}

// Topbar & HUD listeners
document.querySelectorAll('.nav-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.learning.tourActive) closeTour(true);
    if (state.learning.quizOpen) closeQuiz(true);
    state.scientific.mode = btn.dataset.mode;
    state.presentation.ptNotice = null;
    state.learning.activePOE = null;
    rebuildScene();
    renderAllUI();
  });
});

const togglePT = () => {
  state.presentation.ptOpen = !state.presentation.ptOpen;
  renderAllUI();
  requestAnimationFrame(() => engine.resize());
};
document.getElementById('btn-pt').addEventListener('click', togglePT);
btnPtCollapse?.addEventListener('click', togglePT);

document.querySelectorAll('[data-pt-scope]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextScope = Number(btn.dataset.ptScope);
    if (nextScope === 20 || nextScope === 36 || nextScope === 118) {
      state.presentation.ptScope = nextScope;
      state.presentation.ptOpen = true;
      renderAllUI();
      requestAnimationFrame(() => engine.resize());
    }
  });
});

document.querySelectorAll('[data-pt-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextMode = btn.dataset.ptMode;
    if (nextMode === 'category' || nextMode === 'shells' || nextMode === 'bonding') {
      state.presentation.ptColorMode = nextMode;
      state.presentation.ptOpen = true;
      renderAllUI();
      requestAnimationFrame(() => engine.resize());
    }
  });
});

document.getElementById('btn-tour').addEventListener('click', () => (state.learning.tourActive ? closeTour() : openTour()));
document.getElementById('btn-quiz').addEventListener('click', () => (state.learning.quizOpen ? closeQuiz() : openQuiz()));
document.getElementById('btn-teacher').addEventListener('click', () => { state.learning.teacherMode = !state.learning.teacherMode; renderAllUI(); });
document.getElementById('btn-theme').addEventListener('click', () => {
  state.preferences.theme = state.preferences.theme === 'dark' ? 'light' : 'dark';
  rebuildScene();
  renderAllUI();
});
document.getElementById('btn-lang').addEventListener('click', () => {
  // NEVER reset scientific params when toggling language!
  state.preferences.lang = state.preferences.lang === 'zh' ? 'en' : 'zh';
  rebuildScene();
  renderAllUI();
});

document.getElementById('btn-labels').addEventListener('click', () => {
  state.presentation.labelsVisible = !state.presentation.labelsVisible;
  engine.labels.setEnabled(state.presentation.labelsVisible);
  renderTopbarAndHUD();
});
document.getElementById('btn-pause').addEventListener('click', () => {
  state.presentation.paused = !state.presentation.paused;
  engine.setPaused(state.presentation.paused);
  renderTopbarAndHUD();
});
document.getElementById('btn-reset').addEventListener('click', resetAll);
const toggleSheet = () => {
  state.presentation.sheetOpen = !state.presentation.sheetOpen;
  renderTopbarAndHUD();
  setTimeout(() => engine.resize(), 60);
};
document.getElementById('btn-sheet-toggle').addEventListener('click', toggleSheet);
landFabEl?.addEventListener('click', toggleSheet);

document.getElementById('tour-prev').addEventListener('click', () => tour.prev());
document.getElementById('tour-next').addEventListener('click', () => tour.next());
document.getElementById('tour-play').addEventListener('click', () => {
  tour.togglePlay();
  state.learning.tourPlaying = tour.playing;
  renderTopbarAndHUD();
});
document.getElementById('tour-close').addEventListener('click', () => closeTour());

// Escape closes active overlay & pops SessionStateStack
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const isMobileOverlay = window.innerWidth <= 900 || window.innerHeight <= 480;
    if (isMobileOverlay && state.presentation.ptOpen) {
      state.presentation.ptOpen = false;
      renderAllUI();
      requestAnimationFrame(() => engine.resize());
    } else if (state.learning.tourActive) closeTour();
    else if (state.learning.quizOpen) closeQuiz();
    else if (state.presentation.sheetOpen) { state.presentation.sheetOpen = false; renderTopbarAndHUD(); }
    else if (state.presentation.ptNotice) { state.presentation.ptNotice = null; renderPeriodicTable(); }
  }
});

// Expose QA & site-check hooks (Rule 21 / Uni+ V2.1)
window.__app = { renderer: engine.renderer };
window.__sim = {
  getState: () => structuredClone(state),
  getPTState: () => ({
    open: state.presentation.ptOpen,
    scope: state.presentation.ptScope,
    colorMode: state.presentation.ptColorMode,
    hasNotice: !!state.presentation.ptNotice,
  }),
  setPT: ({ open, scope, colorMode } = {}) => {
    if (typeof open === 'boolean') state.presentation.ptOpen = open;
    if (scope === 20 || scope === 36 || scope === 118) state.presentation.ptScope = scope;
    if (colorMode === 'category' || colorMode === 'shells' || colorMode === 'bonding') state.presentation.ptColorMode = colorMode;
    renderAllUI();
    requestAnimationFrame(() => engine.resize());
  },
  getStackDepth: () => stateStack.depth,
  getMetrics: () => engine.getMetrics(),
  getScore: () => ({
    mcq: evaluateQuizScore(state.learning.quizAnswersMcq, MCQ_QUIZ),
    click: evaluateQuizScore(state.learning.quizAnswersClick, CLICK_QUIZ),
  }),
  getTourAudioState: () => tour.getDebugState(),
  setMode: (m) => {
    if (state.learning.tourActive) closeTour(true);
    if (state.learning.quizOpen) closeQuiz(true);
    state.scientific.mode = m;
    state.presentation.ptNotice = null;
    rebuildScene();
    renderAllUI();
  },
  setStruct: (k, extra = {}) => { state.scientific.mode = 'structures'; state.scientific.structKey = k; state.presentation.ptNotice = null; Object.assign(state.scientific, extra); rebuildScene(); renderAllUI(); },
  setTheme: (th) => { state.preferences.theme = th === 'light' ? 'light' : 'dark'; rebuildScene(); renderAllUI(); },
  setLang: (lg) => { state.preferences.lang = lg === 'en' ? 'en' : 'zh'; rebuildScene(); renderAllUI(); },
  setCaptureFrozen: (flag) => { tour.waitFrozen = !!flag; engine.setFrozen(!!flag); engine.setPaused(!!flag); if (flag) engine.renderOnce(); },
  openTour,
  closeTour,
  openQuiz,
  closeQuiz,
  resetAll,
};

window.addEventListener('resize', scrollActiveModePill);

// First boot
rebuildScene();
renderAllUI();
requestAnimationFrame(() => {
  engine.renderOnce();
  window.__ready = true;
});
