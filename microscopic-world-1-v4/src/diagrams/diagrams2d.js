// Crisp theme-aware 2D SVG Diagrams for HKDSE Examinations (Aristo Ch. 5, 7 & 8 alignment):
//  1. Bohr atom / ion 2D electron diagram (1st-shell 2 e⁻ paired at top per Fig 5.10 / 5.11)
//  2. Ionic dot-and-cross square-bracket diagram (Fig 7.11 outermost-only [M]⁺ vs Fig 7.7 all-shells)
//  3. Covalent / Dative Venn electron diagram (TRUE overlapping circles, ALL tangential lone pairs)
//  4. Responsive Deduction Flowchart SVG with EXPLICIT crimson dashed detours for Hg & Graphite!
import { evaluateDeductionPath } from '../chem/chemSolver.js';

function esc(str) {
  return String(str).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function fmt(n) {
  return Number(n).toFixed(1);
}

function drawElectronPair(cx, cy, kind, color) {
  const x = fmt(cx);
  const y = fmt(cy);
  if (kind === 'cross') {
    const d = 3.5;
    return `<g stroke="${color}" stroke-width="2" stroke-linecap="round">
      <line x1="${fmt(cx - d)}" y1="${fmt(cy - d)}" x2="${fmt(cx + d)}" y2="${fmt(cy + d)}"/>
      <line x1="${fmt(cx - d)}" y1="${fmt(cy + d)}" x2="${fmt(cx + d)}" y2="${fmt(cy - d)}"/>
    </g>`;
  }
  return `<circle cx="${x}" cy="${y}" r="3.4" fill="${color}"/>`;
}

function drawTangentPair(cx, cy, r, ang, k1, col1, k2, col2, halfSep = 4.0) {
  const px = cx + Math.cos(ang) * r;
  const py = cy + Math.sin(ang) * r;
  const tx = -Math.sin(ang);
  const ty = Math.cos(ang);
  return (
    drawElectronPair(px - tx * halfSep, py - ty * halfSep, k1, col1) +
    drawElectronPair(px + tx * halfSep, py + ty * halfSep, k2, col2)
  );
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
  const shells = [...el.shells];
  const tag = el.sym;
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

function shellElectronAngles(n, isFirstShell = false) {
  if (n <= 0) return [];
  if (n === 1) return [-Math.PI / 2];
  if (isFirstShell && n === 2) {
    // Aristo Ch. 5 Fig 5.10 / Fig 5.11 & Ch. 7 Fig 7.7: 1st-shell full pair at 12 o'clock
    return [-Math.PI / 2 - 0.14, -Math.PI / 2 + 0.14];
  }
  if (n === 2) return [-Math.PI / 2, Math.PI / 2];
  const baseOrder = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  if (n <= 8) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i < 4) {
        out.push(baseOrder[i]);
      } else {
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
      shellElectronAngles(cnt, idx === 0).forEach((ang) => {
        const ex = cx + Math.cos(ang) * r;
        const ey = cy + Math.sin(ang) * r;
        parts.push(`<circle cx="${fmt(ex)}" cy="${fmt(ey)}" r="3.1" fill="var(--accent-cyan)"/>`);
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
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${fmt(r)}" fill="none" stroke="${isOuter ? 'var(--accent-cyan)' : 'var(--border-strong)'}" stroke-width="${isOuter ? 1.8 : 1.2}"/>`);
      if (isOuter && cnt <= 8) {
        shellElectronAngles(cnt, idx === 0).forEach((ang) => {
          const ex = cx + Math.cos(ang) * r;
          const ey = cy + Math.sin(ang) * r;
          parts.push(`<circle cx="${fmt(ex)}" cy="${fmt(ey)}" r="3.0" fill="var(--accent-cyan)"/>`);
        });
      }
      const lblY = idx % 2 === 0 ? cy - r + 3 : cy + r + 3;
      const lblX = cx + (idx % 2 === 0 ? 0 : (isOuter && cnt <= 8 ? 14 : 0));
      parts.push(`<rect x="${fmt(lblX - 9)}" y="${fmt(lblY - 7)}" width="18" height="12" rx="4" fill="var(--bg-card)" stroke="var(--border)" stroke-width="0.7"/>`);
      parts.push(`<text x="${fmt(lblX)}" y="${fmt(lblY + 2)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg)">${cnt}</text>`);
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

// Aristo Ch. 7 Fig 7.9–7.11 / Ex 7.3 (outermost-only: clean [Na]⁺) & Fig 7.7 (all occupied shells)
export function renderIonicDotCrossSVG(pair, lang = 'zh', allShells = false) {
  if (!pair) return `<div class="svg-empty">${lang === 'zh' ? '此組合不形成簡單離子鍵' : 'No simple ionic pair'}</div>`;

  const vw = allShells ? 364 : 324;
  const vh = allShells ? 168 : 136;
  const cy = allShells ? 76 : 64;
  const bTop = allShells ? 14 : 20;
  const bBot = allShells ? 138 : 108;
  const catHalfW = allShells ? 54 : 34;
  const anHalfW = allShells ? 56 : 48;
  const cX1 = allShells ? 96 : 94;
  const cX2 = allShells ? 258 : 226;

  // Exact cardinal pairing for anion outermost octet (N, E, S, W)
  const getAnionOuterPairs = (cNM) => {
    const N = -Math.PI / 2;
    const E = 0;
    const S = Math.PI / 2;
    const W = Math.PI;
    if (cNM === 1) {
      // Cl⁻, F⁻: 7 crosses + 1 dot (paired on W side facing cation)
      return [
        { ang: N, k1: 'cross', k2: 'cross' },
        { ang: E, k1: 'cross', k2: 'cross' },
        { ang: S, k1: 'cross', k2: 'cross' },
        { ang: W, k1: 'dot', k2: 'cross' },
      ];
    }
    if (cNM === 2) {
      // O²⁻, S²⁻: 6 crosses + 2 dots (W & E)
      return [
        { ang: N, k1: 'cross', k2: 'cross' },
        { ang: S, k1: 'cross', k2: 'cross' },
        { ang: W, k1: 'dot', k2: 'cross' },
        { ang: E, k1: 'dot', k2: 'cross' },
      ];
    }
    // N³⁻, P³⁻: 5 crosses + 3 dots (N, W, S)
    return [
      { ang: E, k1: 'cross', k2: 'cross' },
      { ang: N, k1: 'dot', k2: 'cross' },
      { ang: W, k1: 'dot', k2: 'cross' },
      { ang: S, k1: 'dot', k2: 'cross' },
    ];
  };

  const drawShellDotsOrCrosses = (cx, r, cnt, isFirstShell, kind, color) => {
    const out = [];
    if (isFirstShell && cnt === 2) {
      out.push(drawTangentPair(cx, cy, r, -Math.PI / 2, kind, color, kind, color, 4.0));
      return out.join('');
    }
    if (!isFirstShell && cnt === 8) {
      for (const ang of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
        out.push(drawTangentPair(cx, cy, r, ang, kind, color, kind, color, 3.8));
      }
      return out.join('');
    }
    shellElectronAngles(cnt, isFirstShell).forEach((ang) => {
      out.push(drawElectronPair(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, kind, color));
    });
    return out.join('');
  };

  const drawCation = () => {
    const bx1 = cX1 - catHalfW;
    const bx2 = cX1 + catHalfW;
    const inner = [];
    if (allShells) {
      const shellsArr = pair.mIonShells;
      const nS = shellsArr.length;
      shellsArr.forEach((cnt, sIdx) => {
        const r = nS === 1 ? 36 : (nS === 2 ? 23 + sIdx * 20 : 18 + sIdx * 14);
        const isOuter = sIdx === nS - 1;
        inner.push(`<circle cx="${cX1}" cy="${cy}" r="${r}" fill="none" stroke="${isOuter ? 'var(--border-strong)' : 'var(--border)'}" stroke-width="${isOuter ? 1.6 : 1.15}"/>`);
        inner.push(drawShellDotsOrCrosses(cX1, r, cnt, sIdx === 0, 'dot', 'var(--accent-warn)'));
      });
    }
    return `
      ${pair.nM > 1 ? `<text x="${bx1 - 9}" y="${cy + 6}" text-anchor="end" font-size="18" font-weight="800" fill="var(--fg)">${pair.nM}</text>` : ''}
      <path d="M${bx1 + 9},${bTop} H${bx1} V${bBot} H${bx1 + 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <path d="M${bx2 - 9},${bTop} H${bx2} V${bBot} H${bx2 - 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <text x="${cX1}" y="${cy + 6}" text-anchor="middle" font-size="${allShells ? 14 : 20}" font-weight="800" fill="var(--fg)">${esc(pair.m.sym)}</text>
      ${inner.join('')}
      <text x="${bx2 + 5}" y="${bTop + 10}" font-size="15" font-weight="800" fill="var(--accent-orange)">${esc(pair.mChargeDisp)}</text>
    `;
  };

  const drawAnion = () => {
    const bx1 = cX2 - anHalfW;
    const bx2 = cX2 + anHalfW;
    const inner = [];
    const shellsArr = allShells ? pair.nmIonShells : [pair.nmIonShells[pair.nmIonShells.length - 1]];
    const nS = shellsArr.length;
    shellsArr.forEach((cnt, sIdx) => {
      const isOuter = sIdx === nS - 1;
      const r = allShells
        ? (nS === 1 ? 36 : (nS === 2 ? 23 + sIdx * 20 : 18 + sIdx * 14))
        : 35;
      inner.push(`<circle cx="${cX2}" cy="${cy}" r="${r}" fill="none" stroke="${isOuter ? 'var(--border-strong)' : 'var(--border)'}" stroke-width="${isOuter ? 1.6 : 1.15}"/>`);
      if (isOuter) {
        for (const p of getAnionOuterPairs(pair.cNM)) {
          const col1 = p.k1 === 'dot' ? 'var(--accent-warn)' : 'var(--accent-cyan)';
          const col2 = p.k2 === 'dot' ? 'var(--accent-warn)' : 'var(--accent-cyan)';
          inner.push(drawTangentPair(cX2, cy, r, p.ang, p.k1, col1, p.k2, col2, 4.0));
        }
      } else {
        inner.push(drawShellDotsOrCrosses(cX2, r, cnt, sIdx === 0, 'cross', 'var(--accent-cyan)'));
      }
    });
    return `
      ${pair.nNM > 1 ? `<text x="${bx1 - 9}" y="${cy + 6}" text-anchor="end" font-size="18" font-weight="800" fill="var(--fg)">${pair.nNM}</text>` : ''}
      <path d="M${bx1 + 9},${bTop} H${bx1} V${bBot} H${bx1 + 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <path d="M${bx2 - 9},${bTop} H${bx2} V${bBot} H${bx2 - 9}" fill="none" stroke="var(--fg)" stroke-width="2.2"/>
      <text x="${cX2}" y="${cy + 6}" text-anchor="middle" font-size="${allShells ? 14 : 18}" font-weight="800" fill="var(--fg)">${esc(pair.nm.sym)}</text>
      ${inner.join('')}
      <text x="${bx2 + 5}" y="${bTop + 10}" font-size="15" font-weight="800" fill="var(--accent-green)">${esc(pair.nmChargeDisp)}</text>
    `;
  };

  const note = allShells
    ? (lang === 'zh' ? '全部電子層 (Fig 7.7)' : 'All electron shells (Fig 7.7)')
    : (lang === 'zh' ? '只示最外層電子（Fig 7.11 考評標準）' : 'Outermost shell only (Fig 7.11 standard)');
  return `<svg class="chem-svg" viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(pair.formula)} dot-and-cross">
    ${drawCation()}
    ${drawAnion()}
    <text x="${vw / 2}" y="${vh - 7}" text-anchor="middle" font-size="10.6" fill="var(--fg-muted)">${esc(pair.formula)} · ${note}</text>
  </svg>`;
}

// Full Aristo Ch. 8 Textbook Redraw (Table 8.1, Table 8.3, Fig 8.8, Fig 8.9, Example 8.2)
// True overlapping Venn circles, tangential cardinal lone pairs, zero missing/overlapping marks!
export function renderCovalentVennSVG(mol, lang = 'zh') {
  if (!mol || !mol.venn2d) return '';
  const v = mol.venn2d;
  const parts = [];

  if (v.kind === 'diatomic') {
    const r = 44;
    const ax = 130;
    const bx = 200; // dist = 70 < 88 -> genuine 18 px overlapping Venn lens
    const cy = 68;
    const midX = (ax + bx) / 2;

    parts.push(`<circle cx="${ax}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-cyan)" stroke-width="1.8" opacity="0.85"/>`);
    parts.push(`<circle cx="${bx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-warn)" stroke-width="1.8" opacity="0.85"/>`);
    parts.push(`<text x="${ax - 12}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--fg)">${esc(v.a)}</text>`);
    parts.push(`<text x="${bx + 12}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--fg)">${esc(v.b)}</text>`);

    // Shared pairs cleanly stacked vertically inside overlap lens
    for (let i = 0; i < v.shared; i++) {
      const sy = cy + (i - (v.shared - 1) / 2) * 14;
      const leftKind = (v.dativeFromB && i === v.shared - 1) ? 'cross' : 'dot';
      const leftCol = leftKind === 'dot' ? 'var(--accent-cyan)' : 'var(--accent-warn)';
      parts.push(drawElectronPair(midX - 5.2, sy, leftKind, leftCol));
      parts.push(drawElectronPair(midX + 5.2, sy, 'cross', 'var(--accent-warn)'));
    }

    // Left atom tangential lone pairs (W / N+S / N+W+S)
    const lpAngsA = v.aLP === 1 ? [Math.PI] : (v.aLP === 2 ? [-Math.PI / 2, Math.PI / 2] : [-Math.PI / 2, Math.PI, Math.PI / 2]);
    for (let i = 0; i < v.aLP; i++) {
      parts.push(drawTangentPair(ax, cy, r, lpAngsA[i], 'dot', 'var(--accent-cyan)', 'dot', 'var(--accent-cyan)', 4.2));
    }

    // Right atom tangential lone pairs (E / N+S / N+E+S)
    const lpAngsB = v.bLP === 1 ? [0] : (v.bLP === 2 ? [-Math.PI / 2, Math.PI / 2] : [-Math.PI / 2, 0, Math.PI / 2]);
    for (let i = 0; i < v.bLP; i++) {
      parts.push(drawTangentPair(bx, cy, r, lpAngsB[i], 'cross', 'var(--accent-warn)', 'cross', 'var(--accent-warn)', 4.2));
    }

    if (v.dativeFromB) {
      parts.push(`<text x="165" y="16" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--accent-warn)">${lang === 'zh' ? `第 3 對由 ${esc(v.b)}→${esc(v.a)} 配位提供 (××)` : `3rd pair donated ${esc(v.b)}→${esc(v.a)} (××)`}</text>`);
    }

    return `<svg class="chem-svg" viewBox="0 0 330 144" role="img" aria-label="${esc(mol.formula)} electron diagram">
      ${parts.join('')}
      <text x="165" y="137" text-anchor="middle" font-size="10.5" fill="var(--fg-muted)">${esc(mol.formula)} · LP: ${mol.lpTotal} · ${lang === 'zh' ? '孤對電子必須畫齊' : 'Show ALL lone pairs'}</text>
    </svg>`;
  }

  // Polyatomics: H₂O, CO₂, NH₃, H₃O⁺, CH₄, CCl₄, NH₄⁺, BF₄⁻
  const cx = 170;
  const cy = 96;
  const n = v.ligs.length;
  const rC = n === 4 ? 32 : (n === 3 ? 34 : 36);
  const rL = n === 4 ? 25 : (n === 3 ? 26 : 28);
  const dist = n === 4 ? 46 : (n === 3 ? 48 : 50); // guarantees genuine overlap (dist < rC + rL)
  // Textbook cross/T/linear layouts (Right placed last so dative ligand in H₃O⁺ / NH₄⁺ / BF₄⁻ sits on Right!)
  const baseAngles = n === 2
    ? [Math.PI, 0]
    : (n === 3 ? [Math.PI, Math.PI / 2, 0] : [-Math.PI / 2, Math.PI, Math.PI / 2, 0]);

  // Draw all circles first so overlapping lens edges stay crisp
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${rC}" fill="none" stroke="var(--accent-cyan)" stroke-width="1.8"/>`);
  parts.push(`<text x="${cx}" y="${cy + 5.5}" text-anchor="middle" font-size="15.5" font-weight="800" fill="var(--fg)">${esc(v.center)}</text>`);

  v.ligs.forEach((lg, idx) => {
    const ang = baseAngles[idx % baseAngles.length];
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const px = -uy;
    const py = ux;
    const lx = cx + ux * dist;
    const ly = cy + uy * dist;
    const lensDist = (dist + rC - rL) / 2;
    const mx = cx + ux * lensDist;
    const my = cy + uy * lensDist;

    const strokeCol = (lg.dative || lg.dativeFromLigand) ? 'var(--accent-warn)' : 'var(--accent-green)';
    parts.push(`<circle cx="${fmt(lx)}" cy="${fmt(ly)}" r="${rL}" fill="none" stroke="${strokeCol}" stroke-width="1.55"/>`);
    parts.push(`<text x="${fmt(lx)}" y="${fmt(ly + 4.8)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--fg)">${esc(lg.sym)}</text>`);

    // Bonding electron pairs inside the overlapping lens
    const leftKind = lg.dativeFromLigand ? 'cross' : 'dot';
    const leftCol = leftKind === 'dot' ? 'var(--accent-cyan)' : 'var(--accent-warn)';
    const rightKind = lg.dative ? 'dot' : 'cross';
    const rightCol = rightKind === 'dot' ? 'var(--accent-cyan)' : 'var(--accent-warn)';

    if (lg.order === 1) {
      parts.push(drawElectronPair(mx - px * 4.2, my - py * 4.2, leftKind, leftCol));
      parts.push(drawElectronPair(mx + px * 4.2, my + py * 4.2, rightKind, rightCol));
    } else if (lg.order === 2) {
      // Double bond (e.g. CO₂): 4 distinct electrons cleanly stacked along the lens chord
      const offsets = [-11.5, -4.2, 4.2, 11.5];
      offsets.forEach((off, oi) => {
        const isDot = oi % 2 === 0;
        parts.push(drawElectronPair(
          mx + px * off,
          my + py * off,
          isDot ? leftKind : rightKind,
          isDot ? leftCol : rightCol,
        ));
      });
    } else {
      for (let p = 0; p < lg.order; p++) {
        const off = (p - (lg.order - 1) / 2) * 10;
        parts.push(drawElectronPair(mx + px * off - ux * 3.8, my + py * off - uy * 3.8, leftKind, leftCol));
        parts.push(drawElectronPair(mx + px * off + ux * 3.8, my + py * off + uy * 3.8, rightKind, rightCol));
      }
    }

    // Ligand lone pairs placed tangentially at cardinal outer positions — NEVER -perp bug!
    if (lg.lp > 0) {
      const lpAngles = lg.lp === 1
        ? [ang]
        : (lg.lp === 2
          ? [ang + Math.PI / 2, ang - Math.PI / 2]
          : [ang, ang + Math.PI / 2, ang - Math.PI / 2]);
      for (let k = 0; k < Math.min(lg.lp, lpAngles.length); k++) {
        parts.push(drawTangentPair(lx, ly, rL, lpAngles[k], 'cross', 'var(--accent-warn)', 'cross', 'var(--accent-warn)', 4.0));
      }
    }
  });

  // Central atom lone pairs (e.g. H₂O top+bottom; NH₃/H₃O⁺ top)
  if (v.centerLP > 0) {
    const cLpAngles = (n === 2 && v.centerLP === 2)
      ? [-Math.PI / 2, Math.PI / 2]
      : (v.centerLP === 1 ? [-Math.PI / 2] : [-Math.PI / 2, Math.PI / 2]);
    for (let k = 0; k < Math.min(v.centerLP, cLpAngles.length); k++) {
      parts.push(drawTangentPair(cx, cy, rC, cLpAngles[k], 'dot', 'var(--accent-cyan)', 'dot', 'var(--accent-cyan)', 4.2));
    }
  }

  // Dynamic square brackets for charged polyatomic species (NH₄⁺, H₃O⁺, BF₄⁻)
  if (v.charge) {
    const bx1 = cx - dist - rL - 14;
    const bx2 = cx + dist + rL + 14;
    const by1 = n === 4 ? cy - dist - rL - 12 : cy - rC - 16;
    const by2 = n >= 3 ? cy + dist + rL + 12 : cy + rC + 16;
    parts.push(`<path d="M${bx1 + 10},${by1} H${bx1} V${by2} H${bx1 + 10}" fill="none" stroke="var(--fg)" stroke-width="2"/>`);
    parts.push(`<path d="M${bx2 - 10},${by1} H${bx2} V${by2} H${bx2 - 10}" fill="none" stroke="var(--fg)" stroke-width="2"/>`);
    parts.push(`<text x="${bx2 + 5}" y="${by1 + 14}" font-size="16" font-weight="800" fill="var(--accent-warn)">${esc(v.charge)}</text>`);
  }

  return `<svg class="chem-svg" viewBox="0 0 340 206" role="img" aria-label="${esc(mol.formula)} electron diagram">
    ${parts.join('')}
    <text x="170" y="198" text-anchor="middle" font-size="10.5" fill="var(--fg-muted)">${esc(mol.formula)} · LP: ${mol.lpTotal} · ${lang === 'zh' ? '孤對電子必須畫齊' : 'Show ALL lone pairs'}</text>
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

    <!-- Explicit crimson dashed exception detours -->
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
