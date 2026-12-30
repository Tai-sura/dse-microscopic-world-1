// Crisp theme-aware 2D SVG Diagrams for HKDSE Examinations:
//  1. Ionic dot-and-cross square-bracket diagram (Unicode superscripts, zero CSS overlap)
//  2. Covalent / Dative Venn electron diagram (shows ALL lone pairs, golden arrow for dative)
//  3. Responsive Deduction Flowchart SVG with EXPLICIT crimson dashed detours for Hg & Graphite!
import { evaluateDeductionPath } from '../chem/chemSolver.js';

function esc(str) {
  return String(str).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function drawElectronPair(cx, cy, kind, color) {
  if (kind === 'cross') {
    const d = 3.5;
    return `<g stroke="${color}" stroke-width="2" stroke-linecap="round">
      <line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}"/>
      <line x1="${cx - d}" y1="${cy + d}" x2="${cx + d}" y2="${cy - d}"/>
    </g>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${color}"/>`;
}

// Matches atomsScene.js Z>20 ion shells identically (incl. Pb²⁺ retaining 6 shells)
const Z20_PLUS_ION_SHELLS = {
  Pb: { tag: 'Pb²⁺', shells: [2, 8, 18, 32, 18, 2] },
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

function resolveAtomDiagramShells(el, showIon) {
  let shells = [...el.shells];
  let tag = el.sym;
  if (!showIon) return { shells, tag };
  if (Z20_PLUS_ION_SHELLS[el.sym]) {
    return { shells: [...Z20_PLUS_ION_SHELLS[el.sym].shells], tag: Z20_PLUS_ION_SHELLS[el.sym].tag };
  }
  if (el.sym === 'H') return { shells: [], tag: 'H⁺' };
  if (el.sym === 'He' || el.hkGroup === '0' || ['B', 'C', 'Si', 'Be'].includes(el.sym)) {
    return { shells, tag: el.sym };
  }
  const supDigits = { 1: '', 2: '²', 3: '³' };
  if ([1, 2, 13].includes(el.g) && el.z <= 20) {
    const ch = shells[shells.length - 1];
    return { shells: shells.slice(0, -1), tag: `${el.sym}${supDigits[ch] ?? ch}⁺` };
  }
  if ([15, 16, 17].includes(el.g) && el.z <= 20) {
    const need = 8 - shells[shells.length - 1];
    return { shells: [...shells.slice(0, -1), 8], tag: `${el.sym}${supDigits[need] ?? need}⁻` };
  }
  return { shells, tag: el.sym };
}

function shellElectronAngles(n) {
  if (n <= 0) return [];
  if (n === 1) return [-Math.PI / 2];
  if (n === 2) return [-Math.PI / 2, Math.PI / 2];
  const baseOrder = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  if (n <= 8) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i < 4) {
        out.push(baseOrder[i]);
      } else {
        // Pair up sequentially starting from top/right/bottom/left
        const p = i - 4;
        const idx = out.indexOf(baseOrder[p]);
        if (idx >= 0) out[idx] = baseOrder[p] - 0.14;
        out.push(baseOrder[p] + 0.14);
      }
    }
    return out;
  }
  return Array.from({ length: n }, (_, i) => -Math.PI / 2 + (i / n) * Math.PI * 2);
}

export function renderAtomTextbookSVG(el, showIon = false, lang = 'zh') {
  if (!el) return '';
  const { shells, tag } = resolveAtomDiagramShells(el, showIon);
  const cx = 140;
  const cy = 90;
  const parts = [];
  const isDetailed = el.z <= 20 && shells.length <= 4;

  // Nucleus badge
  parts.push(`<circle cx="${cx}" cy="${cy}" r="15" fill="var(--bg-elevated)" stroke="var(--accent-red)" stroke-width="1.6"/>`);
  parts.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--fg)">${esc(el.sym)}</text>`);

  if (shells.length === 0) {
    parts.push(`<text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="11" fill="var(--fg-muted)">${lang === 'zh' ? '0 粒核外電子' : '0 electrons (bare proton)'}</text>`);
  } else if (isDetailed) {
    const step = shells.length <= 2 ? 22 : shells.length === 3 ? 17.5 : 14;
    shells.forEach((cnt, idx) => {
      const r = 26 + idx * step;
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>`);
      shellElectronAngles(cnt).forEach((ang) => {
        const ex = cx + Math.cos(ang) * r;
        const ey = cy + Math.sin(ang) * r;
        parts.push(`<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="3.1" fill="var(--accent-cyan)"/>`);
      });
    });
  } else {
    // Summary concentric rings for Z>20 to prevent cramped overlapping dots
    const maxR = 72;
    const minR = 23;
    const step = shells.length > 1 ? (maxR - minR) / (shells.length - 1) : 0;
    shells.forEach((cnt, idx) => {
      const r = minR + idx * step;
      const isOuter = idx === shells.length - 1;
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${isOuter ? 'var(--accent-cyan)' : 'var(--border-strong)'}" stroke-width="${isOuter ? 1.8 : 1.2}"/>`);
      if (isOuter && cnt <= 8) {
        shellElectronAngles(cnt).forEach((ang) => {
          const ex = cx + Math.cos(ang) * r;
          const ey = cy + Math.sin(ang) * r;
          parts.push(`<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="3.0" fill="var(--accent-cyan)"/>`);
        });
      }
      const lblY = idx % 2 === 0 ? cy - r + 3 : cy + r + 3;
      const lblX = cx + (idx % 2 === 0 ? 0 : (isOuter && cnt <= 8 ? 14 : 0));
      parts.push(`<rect x="${(lblX - 9).toFixed(1)}" y="${(lblY - 7).toFixed(1)}" width="18" height="12" rx="4" fill="var(--bg-card)" stroke="var(--border)" stroke-width="0.7"/>`);
      parts.push(`<text x="${lblX.toFixed(1)}" y="${(lblY + 2).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg)">${cnt}</text>`);
    });
  }

  if (showIon && tag !== el.sym) {
    const chTxt = tag.slice(el.sym.length);
    parts.push(`<path d="M58,14 H48 V166 H58" fill="none" stroke="var(--fg)" stroke-width="1.9"/>`);
    parts.push(`<path d="M222,14 H232 V166 H222" fill="none" stroke="var(--fg)" stroke-width="1.9"/>`);
    parts.push(`<text x="237" y="28" font-size="14" font-weight="800" fill="var(--accent-orange)">${esc(chTxt)}</text>`);
  }

  const arrTxt = shells.length ? shells.join(', ') : '0';
  const caption = lang === 'zh'
    ? `${tag} (${arrTxt}) · ${isDetailed ? '教科書 2D 電子圖' : '內層簡化數值標示 (Z>20)'}`
    : `${tag} (${arrTxt}) · ${isDetailed ? 'Textbook 2D diagram' : 'Inner shell counts (Z>20)'}`;
  return `<svg class="chem-svg" viewBox="0 0 280 192" role="img" aria-label="${esc(tag)} 2D electron diagram">
    ${parts.join('')}
    <text x="140" y="185" text-anchor="middle" font-size="10.2" fill="var(--fg-muted)">${esc(caption)}</text>
  </svg>`;
}

export function renderIonicDotCrossSVG(pair, lang = 'zh', allShells = false) {
  if (!pair) return `<div class="svg-empty">${lang === 'zh' ? '此組合不形成簡單離子鍵' : 'No simple ionic pair'}</div>`;
  const mShells = allShells ? pair.mIonShells : (pair.mIonShells.length ? [pair.mIonShells[pair.mIonShells.length - 1]] : []);
  const nmShells = allShells ? pair.nmIonShells : [pair.nmIonShells[pair.nmIonShells.length - 1]];
  const dotCount = Math.max(0, pair.cNM);
  const vh = allShells ? 160 : 132;
  const cy = allShells ? 72 : 66;
  const bTop = allShells ? 14 : 22;
  const bBot = allShells ? 130 : 110;
  const halfW = allShells ? 54 : 44;

  const drawIon = (cx, sym, shellsArr, coeff, charge, isMetal) => {
    const innerParts = [];
    const nS = shellsArr.length;
    shellsArr.forEach((cnt, sIdx) => {
      const isOuter = sIdx === nS - 1;
      const r = allShells
        ? (nS === 1 ? 36 : (nS === 2 ? 23 + sIdx * 20 : 18 + sIdx * 14))
        : 34;
      innerParts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${isOuter ? 'var(--border-strong)' : 'var(--border)'}" stroke-width="${isOuter ? 1.6 : 1.15}"/>`);
      const angs = shellElectronAngles(cnt);
      angs.forEach((ang, i) => {
        const ex = cx + Math.cos(ang) * r;
        const ey = cy + Math.sin(ang) * r;
        const kind = isMetal ? 'dot' : (isOuter && i < dotCount ? 'dot' : 'cross');
        const col = kind === 'dot' ? 'var(--accent-warn)' : 'var(--accent-cyan)';
        innerParts.push(drawElectronPair(ex, ey, kind, col));
      });
    });
    const bx1 = cx - halfW;
    const bx2 = cx + halfW;
    return `
      ${coeff > 1 ? `<text x="${bx1 - 10}" y="${cy + 6}" text-anchor="end" font-size="18" font-weight="800" fill="var(--fg)">${coeff}</text>` : ''}
      <path d="M${bx1 + 9},${bTop} H${bx1} V${bBot} H${bx1 + 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <path d="M${bx2 - 9},${bTop} H${bx2} V${bBot} H${bx2 - 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="${allShells ? 14 : 18}" font-weight="800" fill="var(--fg)">${esc(sym)}</text>
      ${innerParts.join('')}
      <text x="${bx2 + 5}" y="${bTop + 8}" font-size="15" font-weight="800" fill="${isMetal ? 'var(--accent-orange)' : 'var(--accent-green)'}">${esc(charge)}</text>
    `;
  };

  const cX1 = allShells ? 92 : 88;
  const cX2 = allShells ? 256 : 226;
  const vw = allShells ? 356 : 320;
  const note = allShells
    ? (lang === 'zh' ? '全部電子層 (Fig 7.7)' : 'All electron shells (Fig 7.7)')
    : (lang === 'zh' ? '只示最外層電子（考評標準方括號）' : 'Outermost shell only (HKEAA bracket format)');
  return `<svg class="chem-svg" viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(pair.formula)} dot-and-cross">
    ${drawIon(cX1, pair.m.sym, mShells, pair.nM, pair.mChargeDisp, true)}
    ${drawIon(cX2, pair.nm.sym, nmShells, pair.nNM, pair.nmChargeDisp, false)}
    <text x="${vw / 2}" y="${vh - 7}" text-anchor="middle" font-size="10.8" fill="var(--fg-muted)">${esc(pair.formula)} · ${note}</text>
  </svg>`;
}

export function renderCovalentVennSVG(mol, lang = 'zh') {
  if (!mol || !mol.venn2d) return '';
  const v = mol.venn2d;
  const parts = [];
  if (v.kind === 'diatomic') {
    const r = 46;
    const ax = 126, bx = 194, cy = 66;
    parts.push(`<circle cx="${ax}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-cyan)" stroke-width="1.8" opacity="0.8"/>`);
    parts.push(`<circle cx="${bx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-warn)" stroke-width="1.8" opacity="0.8"/>`);
    parts.push(`<text x="${ax - 12}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--fg)">${esc(v.a)}</text>`);
    parts.push(`<text x="${bx + 12}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--fg)">${esc(v.b)}</text>`);
    // Shared pairs in overlap
    const syStart = cy - (v.shared - 1) * 9;
    for (let i = 0; i < v.shared; i++) {
      const sy = syStart + i * 18;
      const leftKind = (v.dativeFromB && i === v.shared - 1) ? 'cross' : 'dot';
      parts.push(drawElectronPair(155, sy, leftKind, leftKind === 'dot' ? 'var(--accent-cyan)' : 'var(--accent-warn)'));
      parts.push(drawElectronPair(165, sy, 'cross', 'var(--accent-warn)'));
    }
    // Lone pairs on A (left)
    const lpAngsA = [Math.PI, Math.PI * 0.68, -Math.PI * 0.68];
    for (let i = 0; i < v.aLP; i++) {
      const ang = lpAngsA[i % 3];
      const lx = ax + Math.cos(ang) * r;
      const ly = cy + Math.sin(ang) * r;
      parts.push(drawElectronPair(lx - 4, ly - 3, 'dot', 'var(--accent-cyan)'));
      parts.push(drawElectronPair(lx + 4, ly + 3, 'dot', 'var(--accent-cyan)'));
    }
    // Lone pairs on B (right)
    const lpAngsB = [0, Math.PI * 0.32, -Math.PI * 0.32];
    for (let i = 0; i < v.bLP; i++) {
      const ang = lpAngsB[i % 3];
      const lx = bx + Math.cos(ang) * r;
      const ly = cy + Math.sin(ang) * r;
      parts.push(drawElectronPair(lx - 4, ly - 3, 'cross', 'var(--accent-warn)'));
      parts.push(drawElectronPair(lx + 4, ly + 3, 'cross', 'var(--accent-warn)'));
    }
    if (v.dativeFromB) {
      parts.push(`<text x="160" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-warn)">${lang === 'zh' ? `第 3 對由 ${esc(v.b)}→${esc(v.a)} 配位提供 (××)` : `3rd pair donated ${esc(v.b)}→${esc(v.a)} (××)`}</text>`);
    }
  } else {
    const cx = 163, cy = 80, r = 30;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-cyan)" stroke-width="1.8"/>`);
    parts.push(`<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="var(--fg)">${esc(v.center)}</text>`);
    const n = v.ligs.length;
    const baseAngles = n === 2 ? [Math.PI, 0] : n === 3 ? [Math.PI * 0.85, Math.PI * 0.15, Math.PI / 2] : [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    const rx = n === 4 ? 58 : 60;
    const ry = n === 4 ? 42 : 44;
    const ligR = n === 4 ? 17 : 21;
    v.ligs.forEach((lg, idx) => {
      const ang = baseAngles[idx % baseAngles.length];
      const lx = cx + Math.cos(ang) * rx;
      const ly = cy + Math.sin(ang) * ry;
      const mx = (cx + lx) / 2;
      const my = (cy + ly) / 2;
      parts.push(`<circle cx="${lx}" cy="${ly}" r="${ligR}" fill="none" stroke="${lg.dative || lg.dativeFromLigand ? 'var(--accent-warn)' : 'var(--accent-green)'}" stroke-width="1.5"/>`);
      parts.push(`<text x="${lx}" y="${ly + 5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--fg)">${esc(lg.sym)}</text>`);
      for (let p = 0; p < lg.order; p++) {
        const off = (p - (lg.order - 1) / 2) * 9;
        const leftKind = lg.dativeFromLigand ? 'cross' : 'dot';
        const leftCol = lg.dativeFromLigand ? 'var(--accent-warn)' : 'var(--accent-cyan)';
        const rightKind = lg.dative ? 'dot' : 'cross';
        const rightCol = lg.dative ? 'var(--accent-cyan)' : 'var(--accent-warn)';
        parts.push(drawElectronPair(mx + off - 2, my - 3, leftKind, leftCol));
        parts.push(drawElectronPair(mx + off + 2, my + 3, rightKind, rightCol));
      }
      if (lg.lp > 0) {
        const perp = ang + Math.PI / 2;
        for (let k = 0; k < lg.lp; k++) {
          const lpAng = k === 0 ? ang : (k === 1 ? perp : -perp);
          const px = lx + Math.cos(lpAng) * ligR;
          const py = ly + Math.sin(lpAng) * ligR;
          parts.push(drawElectronPair(px - 2.6, py - 2.6, 'cross', 'var(--accent-warn)'));
          parts.push(drawElectronPair(px + 2.6, py + 2.6, 'cross', 'var(--accent-warn)'));
        }
      }
    });
    if (v.centerLP > 0) {
      for (let k = 0; k < v.centerLP; k++) {
        const lpAng = n === 2 ? (-Math.PI / 2 + (k === 0 ? -0.35 : 0.35)) : -Math.PI / 2;
        const px = cx + Math.cos(lpAng) * r;
        const py = cy + Math.sin(lpAng) * r;
        parts.push(drawElectronPair(px - 3, py, 'dot', 'var(--accent-cyan)'));
        parts.push(drawElectronPair(px + 3, py, 'dot', 'var(--accent-cyan)'));
      }
    }
    if (v.charge) {
      parts.push(`<path d="M52,12 H42 V148 H52" fill="none" stroke="var(--fg)" stroke-width="2"/>`);
      parts.push(`<path d="M274,12 H284 V148 H274" fill="none" stroke="var(--fg)" stroke-width="2"/>`);
      parts.push(`<text x="290" y="26" font-size="16" font-weight="800" fill="var(--accent-warn)">${esc(v.charge)}</text>`);
    }
    return `<svg class="chem-svg" viewBox="0 0 326 176" role="img" aria-label="${esc(mol.formula)} electron diagram">
      ${parts.join('')}
      <text x="163" y="169" text-anchor="middle" font-size="10.5" fill="var(--fg-muted)">${esc(mol.formula)} · LP: ${mol.lpTotal} · ${lang === 'zh' ? '孤對電子必須畫齊' : 'Show ALL lone pairs'}</text>
    </svg>`;
  }
  return `<svg class="chem-svg" viewBox="0 0 326 132" role="img" aria-label="${esc(mol.formula)} electron diagram">
    ${parts.join('')}
    <text x="163" y="128" text-anchor="middle" font-size="10.5" fill="var(--fg-muted)">${esc(mol.formula)} · LP: ${mol.lpTotal} · ${lang === 'zh' ? '孤對電子必須畫齊' : 'Show ALL lone pairs'}</text>
  </svg>`;
}

// Responsive Deduction Flowchart SVG with explicit Hg / Graphite / HCl crimson dashed detours!
export function renderDeductionFlowSVG(caseObj, lang = 'zh') {
  const res = evaluateDeductionPath(caseObj);
  if (!res) return '';
  const hit = (id) => res.path.includes(id);
  const strokeFor = (id) => (hit(id) ? 'var(--accent-cyan)' : 'var(--border-strong)');
  const fillFor = (id) => (hit(id) ? 'var(--accent-soft)' : 'var(--bg-card)');
  const isHg = caseObj.isException === 'Hg';
  const isGr = caseObj.isException === 'graphite';
  const isHCl = caseObj.isException === 'HCl';
  const metalActive = hit('isMetal_yes') || hit('isMetal_no');
  const moltenActive = hit('moltenCond_yes') || hit('moltenCond_no');

  const boxes = lang === 'zh'
    ? [
        { id: 'GM', x: 8, w: 80, lbl: '巨型金屬 GM' },
        { id: 'GI', x: 95, w: 80, lbl: '巨型離子 GI' },
        { id: 'GC', x: 182, w: 84, lbl: '巨型共價 GC' },
        { id: 'SM', x: 273, w: 80, lbl: '簡單分子 SM' },
      ]
    : [
        { id: 'GM', x: 8, w: 80, lbl: 'GM Metal' },
        { id: 'GI', x: 95, w: 80, lbl: 'GI Ionic' },
        { id: 'GC', x: 182, w: 84, lbl: 'GC Covalent' },
        { id: 'SM', x: 273, w: 80, lbl: 'SM Molec.' },
      ];

  return `<svg class="chem-svg deduce-svg" viewBox="0 0 360 228" role="img" aria-label="Structure Deduction Flowchart">
    <defs>
      <marker id="arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8"/>
      </marker>
      <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444"/>
      </marker>
    </defs>

    <!-- Node 1: Solid conducts? -->
    <rect x="92" y="6" width="176" height="32" rx="8" fill="${fillFor('solidCond_yes')}" stroke="var(--accent-cyan)" stroke-width="1.8"/>
    <text x="180" y="26" text-anchor="middle" font-size="11.2" font-weight="700" fill="var(--fg)">${lang === 'zh' ? '固態導電？' : 'Conducts as solid?'}</text>

    <!-- Branches from Node 1 -->
    <path d="M125,38 L78,66" stroke="${hit('solidCond_yes') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('solidCond_yes') ? 2.6 : 1.3}" marker-end="${hit('solidCond_yes') ? 'url(#arr-cyan)' : ''}"/>
    <text x="72" y="50" font-size="9.5" fill="var(--accent-cyan)">${lang === 'zh' ? '是' : 'YES'}</text>

    <path d="M235,38 L268,66" stroke="${hit('solidCond_no') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('solidCond_no') ? 2.6 : 1.3}" marker-end="${hit('solidCond_no') ? 'url(#arr-cyan)' : ''}"/>
    <text x="266" y="50" font-size="9.5" fill="var(--fg-muted)">${lang === 'zh' ? '否' : 'NO'}</text>

    <!-- Node 2L: Metal? -->
    <rect x="18" y="68" width="116" height="30" rx="8" fill="${metalActive ? 'var(--accent-soft)' : 'var(--bg-card)'}" stroke="${metalActive ? 'var(--accent-cyan)' : 'var(--border-strong)'}" stroke-width="1.6"/>
    <text x="76" y="87" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg)">${lang === 'zh' ? '金屬元素？' : 'Metal?'}</text>

    <!-- Node 2R: High m.p. >= 500°C? -->
    <rect x="195" y="68" width="150" height="30" rx="8" fill="${fillFor('highMp_yes')}" stroke="${strokeFor('highMp_yes')}" stroke-width="1.6"/>
    <text x="270" y="87" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--fg)">${lang === 'zh' ? '高熔點 ≥ 500°C？' : 'High m.p. ≥ 500°C?'}</text>

    <!-- Explicit crimson dashed exception detours (clean non-overlapping label positions) -->
    <path d="M26,98 C10,124 14,154 28,170" fill="none" stroke="${isHg ? '#ef4444' : '#94a3b8'}" stroke-width="${isHg ? 2.6 : 1.2}" stroke-dasharray="4 3" marker-end="${isHg ? 'url(#arr-red)' : ''}"/>
    <text x="24" y="136" font-size="9" font-weight="700" fill="${isHg ? '#f87171' : 'var(--fg-muted)'}">Hg*</text>

    <path d="M114,98 C134,128 164,150 202,170" fill="none" stroke="${isGr ? '#ef4444' : '#94a3b8'}" stroke-width="${isGr ? 2.6 : 1.2}" stroke-dasharray="4 3" marker-end="${isGr ? 'url(#arr-red)' : ''}"/>
    <text x="108" y="138" font-size="9" font-weight="700" fill="${isGr ? '#f87171' : 'var(--fg-muted)'}">${lang === 'zh' ? '石墨*' : 'Graphite*'}</text>

    <!-- Node 3R: Molten conducts? -->
    <rect x="184" y="118" width="110" height="28" rx="7" fill="${moltenActive ? 'var(--accent-soft)' : 'var(--bg-card)'}" stroke="${moltenActive ? 'var(--accent-cyan)' : 'var(--border-strong)'}" stroke-width="1.5"/>
    <text x="239" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--fg)">${lang === 'zh' ? '熔融導電？' : 'Molten cond.?'}</text>

    <!-- Connections to outcome boxes -->
    <path d="M76,98 L54,170" stroke="${hit('GM') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('GM') ? 2.4 : 1.2}"/>
    <path d="M250,98 L239,118" stroke="${hit('highMp_yes') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('highMp_yes') ? 2.4 : 1.2}"/>
    <text x="229" y="112" font-size="9" fill="var(--fg-muted)">${lang === 'zh' ? '是' : 'Y'}</text>
    <path d="M312,98 L319,170" stroke="${hit('SM') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('SM') ? 2.4 : 1.2}"/>
    <text x="320" y="134" font-size="9" fill="var(--fg-muted)">${lang === 'zh' ? '否' : 'N'}</text>
    <path d="M208,146 L146,170" stroke="${hit('GI') ? '#38bdf8' : '#64748b'}" stroke-width="${hit('GI') ? 2.4 : 1.2}"/>
    <text x="166" y="159" font-size="8.8" fill="var(--fg-muted)">${lang === 'zh' ? '是' : 'Y'}</text>
    <path d="M258,146 L246,170" stroke="${hit('GC') && !isGr ? '#38bdf8' : '#64748b'}" stroke-width="${hit('GC') && !isGr ? 2.4 : 1.2}"/>
    <text x="261" y="160" font-size="8.8" fill="var(--fg-muted)">${lang === 'zh' ? '否' : 'N'}</text>

    <!-- Outcome boxes -->
    ${boxes.map((b) => `<g>
      <rect x="${b.x}" y="172" width="${b.w}" height="32" rx="7" fill="${hit(b.id) ? 'rgba(56,189,248,0.28)' : 'var(--bg-card)'}" stroke="${hit(b.id) ? '#38bdf8' : 'var(--border-strong)'}" stroke-width="${hit(b.id) ? 2.5 : 1.3}"/>
      <text x="${b.x + b.w / 2}" y="192" text-anchor="middle" font-size="10" font-weight="800" fill="${hit(b.id) ? 'var(--accent-cyan)' : 'var(--fg)'}">${b.lbl}</text>
    </g>`).join('')}

    <!-- Explicit HCl(aq) exception footnote under SM -->
    <text x="313" y="218" text-anchor="middle" font-size="8.6" font-weight="700" fill="${isHCl ? '#f87171' : 'var(--fg-muted)'}">${lang === 'zh' ? '*HCl(aq) 溶水電離導電' : '*HCl(aq) ionises in water'}</text>
  </svg>`;
}
