---
name: hkdse-chemistry-verifier
description: Hybrid 2-layer HKDSE Chemistry accuracy auditor (deterministic Node/Python checks + 5-Gate C1-C5 independent read-only review). Verifies atomic data, electron shells, balanced equations/redox, unitless Ar, VSEPR/crystal structures, HKEAA K01-K25 scoring keywords vs zero-mark phrasings, D1-D10 distractors, zero-fabrication 2012-2026 citations, 3D visual fidelity, and HK zh-HK/EMI parity.
---
# HKDSE Chemistry Precision Verifier (Hybrid 2-Layer · 5-Gate Protocol)

Use this skill whenever designing, auditing, or signing off HKDSE Chemistry web modules, Periodic Table datasets, quizzes, teaching presets, 3D/2D molecular or crystal visualisations, or Cantonese guided-tour scripts.

> Architecture combines deterministic programmatic checking (zero-hallucination math/structure verification) with independent read-only 5-Gate specialist review (zero separation-of-duties conflicts).

## Layer 1 — Mandatory Deterministic Checks (Run First)

Execute these commands and cite exact outputs (never assume pass):

```bash
# 1. Pure-function Chemistry SSOT self-check
node scripts/verify_chemistry_ssot.mjs --selfcheck

# 2. Periodic table / element dataset audit (all 118 elements)
node scripts/verify_chemistry_ssot.mjs --audit-chem-data shared/chem-data.js

# 3. HKEAA phrasing, ion notation & fatal typo scan
node scripts/verify_chemistry_ssot.mjs --audit-text microscopic-world-1/app.js

# 4. Ground-truth HKEAA 2012-2026 citation verification (local read-only cache)
python3 scripts/query_hkeaa_chem_db.py --year <YYYY> --question <Q##> --json
python3 scripts/query_hkeaa_chem_db.py --topic <I..XII|A|B|C> --killers-under 60

# 5. Content & Rule 31 IP/Code Protection regression
node scripts/verify_content_regression.mjs
```

If auditing organic SMILES, stereoisomers, or crystal files in Python/RDKit workflows, consult the installed MIT specialist skills: `inorganic-chemist`, `physical-chemist`, `organic-chemist`, `analytical-chemist`, `crystallographer`, `scientific-critical-thinking`, and `rdkit`.

## Layer 2 — Five-Gate Independent Read-Only Audit (`C1–C5`)

Reference: `references/hkdse-chemistry/HKEAA-CHEMISTRY-ACCURACY-RUBRIC.md` and `references/hkdse-chemistry/DRIVE-SSOT-INDEX.md`.

- **Gate C1 — Chemical & Quantitative Accuracy**:
  - Atomic numbers, electron shell occupancy (`sum === Z`, `2,8,8,2` core rule for `Z ≤ 20`, exceptions `Cr`, `Cu`, `Pd`, `Ag`, `Pt`, `Au`, `Pb [2,8,18,32,18,4]`).
  - Relative atomic/molecular/formula mass ($A_r$, $M_r$) **unitless**; `M` in `g mol⁻¹`.
  - Balanced equations (atoms AND net charge), half-equations (`e⁻`), state symbols, `⇌` vs `→`, oxidation numbers & $\Delta H$ explicit `+`/`−` signs, `3 sf` / `1 d.p.` precision policy, ion superscript format (`Mg²⁺`, `O²⁻`).
- **Gate C2 — HKEAA `K01–K25` & Chronic Misconception Audit**:
  - Zero banned zero-mark phrasings (`polar bonds cancel`, `molecular mass` for vdW, `red to yellow` for methyl orange, `NaCl/SiO₂/diamond molecules`, `adsorbance`, `voltameter`, `free electrons` for salt bridge/ionic melts).
  - Verify core traps are accurately taught (`Pb`/`Pb²⁺` both 6 occupied shells; `Be` covalent; `I₂(s)` black solid; `He` duplet Group 0; `Ca` reacts with water in `NaOH(aq)`; pressure raises **both** forward & backward rates; pure water 50 °C pH < 7 neutral).
  - Audit quiz distractors against `D1–D10` and verify unambiguous single-best answer keys.
- **Gate C3 — Three-Layer Curriculum & Zero-Fabrication Citation Audit**:
  - Official EDB/HKEAA vs Uni+ Teaching Standards vs Model Assumptions strictly separated.
  - Compulsory vs Elective vs Extension explicitly labelled (e.g., Bohr shell vs orbital, `d`-subshell).
  - Every cited year/Q#/`%` verified against `query_hkeaa_chem_db.py`; respect missing stems (`2014 Q16`, `2017 Q24`, `2018 Q21`), cancelled `2015 Q33`, SBA unrecorded (`0/15`), and `share_100` vs `candidates_200` scale.
- **Gate C4 — 3D / 2D Visual Chemical Fidelity**:
  - Ionic lattices (`NaCl` 6:6, `CsCl` 8:8) have **NO** solid covalent-style sticks between ions.
  - Covalent electron diagrams include **all lone pairs**; hydrogen bonds dashed & distinct from covalent bonds.
  - Diamond 4-coord, graphite 3-coord layered + vdW, `SiO₂` 4:2, FCC = 4 / BCC = 2 unit cells, CPK colours & ionic vs atomic radius trends, reflux condenser open top & water in bottom.
- **Gate C5 — Bilingual HK `zh-HK` ↔ EMI Parity & Cantonese TTS Readiness**:
  - HK standard Traditional Chinese (`矽` not `硅`, `鍵`, `鹵素`, `離域電子`, `自由流動離子`, `巨型離子結構`, etc.).
  - Flag polyphones/rare glyphs (`鍵 gin6`, `鹵 lou5`, `焓 ham4`, `烷/烯/炔/醛/酮/羧/酯/酰`, `鈹/硼/矽/氬/溴/碘`) for `canton-voice-agent` v1.1.3 `g2p.py` verification before any TTS synthesis.

## Required Output Contract

Always return a **concise, strictly factual, text-only verdict**:
1. **Overall Status**: `PASS` | `PASS_WITH_WARNINGS` | `FAIL` (FAIL if any `P0` or `P1` exists).
2. **Layer 1 Script Summary**: exact exit codes & key JSON counts executed (mark unrun scripts `NOT TESTED`).
3. **Gate Matrix (`C1–C5`)**: `PASS` / `WARN` / `FAIL` / `NOT TESTED` with one-line rationale each.
4. **Defect Table**: `Issue ID | Gate | Severity (P0/P1/P2/P3) | File:Line | Evidence | HKEAA Rule / Citation | Exact Fix`.
   - `P0`: Wrong chemistry fact / wrong key / fabricated exam citation / Rule 31 IP leak.
   - `P1`: Zero-mark HKEAA banned phrasing in teaching text / missing lone pair / ionic stick bond / unit error ($A_r$ with `g mol⁻¹`).
   - `P2`: Missing nuance / missing extension label / minor bilingual mismatch / TTS polyphone flag.
   - `P3`: Style / clarity / polish suggestion.
5. **Unverified / Out-of-Scope Items**: explicitly list anything not checked.
