# Uni+ HKDSE Chemistry (`dse-microscopic-world-1`) — Workspace Guardrails

Adapted from Uni+ Interactive STEM Learning Engine V2.1 (`3D-Motor-V2` baseline) with dedicated HKDSE Chemistry verification gates, scientific specialist skills, and public-repo copyright safeguards.

## 1. Baseline Preservation & Copyright Firewall
- **Do NOT modify or delete** existing V3 app files (`index.html`, `microscopic-world-1/index.html`, `microscopic-world-1/app.js`, `shared/*`) unless explicitly asked to upgrade them in a planned stage.
- **Do NOT modify or delete** read-only baseline playbooks under `references/playbooks/` (`3D-EAR-AI-AGENT-REFERENCE.md`, `3d-eye-simulator-playbook.md`, `PROJECTILE_MOTION_PLAYBOOK.md`).
- **Public Repo Copyright Firewall**: NEVER commit verbatim HKEAA past papers, Markers' Reports, or `hkdse_chemistry_*.json` databases into this public Git repository. Query the local read-only cache at `/home/antigravity/.local/share/hkdse-chem-reports/` (or Google Drive `1HxPsPUxXwaDkco1fq8D0P-_kj9W6-e55`, see `references/hkdse-chemistry/DRIVE-SSOT-INDEX.md`) via `scripts/query_hkeaa_chem_db.py`.
- Read `references/KNOWN-FAILURES-BLACKLIST.md` and `references/hkdse-chemistry/HKEAA-CHEMISTRY-ACCURACY-RUBRIC.md` before authoring Chemistry content or 3D/2D code. Never claim unread files were audited.

## 2. Six-Stage SOP & Four Human Stop Points (`uniplus-stem-orchestrator`)
- **Stop Point 1**: Human approves HKDSE Chemistry curriculum spec, Three-Layer separation, SSOT chemical data/formulas, `PRECISION_POLICY`, and P1–P8 POE presets (after `hkdse-chemistry-verifier` Gate check).
- **Stop Point 2**: Human reviews desktop & mobile interactive 3D/2D prototype (after `hkdse-chemistry-verifier` + `site-check` checks).
- **Stop Point 3**: Human approves Cantonese 5-track spoken scripts (`canton-voice-agent` v1.1.3) **before** paid MiniMax TTS synthesis, and signs off by ear on final `-20.5 LUFS` MP3s.
- **Stop Point 4**: Human approves independent Red-Team Audit & Chemistry Verifier report (`P0 = 0`, `P1 = 0`) before production promotion.

## 3. Route A — Procedural Three.js PBR & Chemistry SSOT Contract
- Build zero-DOM pure-function Chemistry SSOT modules under `src/` (elements, isotopes, electron arrangements, balanced equations/redox, VSEPR shapes, crystal lattices) and pass `node scripts/verify_chemistry_ssot.mjs --selfcheck` before wiring UI.
- Apply **Three-Layer Curriculum Separation**:
  1. Official EDB / HKEAA specifications (Compulsory Topics I–XII, Electives A/B/C; Foundation vs Non-Foundation / Extension explicitly tagged). Never fabricate past-paper years, question numbers, or percentages.
  2. Uni+ Teaching Standards (bilingual HK Traditional Chinese `zh-HK` ↔ EMI English, P1–P8 POE presets, misconception traps, safety warnings).
  3. Model Assumptions (Bohr shell model vs quantum orbitals, idealised bond angles, schematic CPK radii vs true atomic/ionic radii, unsolvated vs hydrated ions).
- Use Chemistry **`PRECISION_POLICY`**:
  - Full IEEE-754 precision internally; round ONLY at display output.
  - Exact integers for $Z$, mass number $A$, proton/neutron/electron counts, shell occupancy, and unit-cell coordination / atom counts.
  - Relative atomic mass $A_r$ and relative molecular/formula mass $M_r$: **unitless** (never `g mol⁻¹`), typically 1 d.p. per HKEAA Periodic Table (e.g., Cl = `35.5`, Cu = `63.5`).
  - Quantitative stoichiometry, energetics (`q = mcΔT`, `ΔH` with explicit `+`/`−` sign), equilibrium ($K_c$), and kinetics readouts: `3 sf` unless question specifies otherwise.
- Construct realistic, scientifically faithful 3D assemblies via native ESM + vendored Three.js r169 (`vendor/three/`) with `RoomEnvironment` IBL, semantic mesh naming, `CUTAWAY_PAIR_MAP` / unit-cell slicing, `exploded-view` shared vectors, `WeakMap` reversible X-Ray/Ghost overrides (`{ transparent, opacity, depthWrite, colorHex }`), and **never** use solid covalent sticks between ions in ionic lattices.
- Drive camera/tour animations with monotonic `performance.now()`, keep directional electron/ion flow clocks decoupled from high-frequency rotation clocks, and expose `window.__sim`, `window.__app = { renderer }`, and `window.__ready = true`.

## 4. Mandatory 5-Gate Chemistry Accuracy Verification
Run before Stop Point 1, Stop Point 2, and Stop Point 4:
1. `node scripts/verify_chemistry_ssot.mjs --selfcheck`
2. `node scripts/verify_chemistry_ssot.mjs --audit-chem-data shared/chem-data.js` (and any new `src/*Data*.js`)
3. `node scripts/verify_chemistry_ssot.mjs --audit-text <app files>`
4. `python3 scripts/query_hkeaa_chem_db.py ...` to cross-check every cited past-paper year, question number, % correct, and official marking keyword.
5. Invoke read-only **`hkdse-chemistry-verifier`** subagent (`C1–C5` Gates).

## 5. State, Responsive Mobile Theatre & Code/IP Protection (Rule 31)
- Separate `scientific`, `learning`, `presentation`, and `preferences` state slices; push/pop `SessionStateStack` on Tour / Quiz / exit or `Escape`; language toggles (`zh-HK ↔ en`) NEVER reset chemical parameters and MUST sync `<html lang>`.
- Validate internal Deep Links via explicit allowlist only — NEVER use `Object.assign(state, JSON.parse(...))`.
- **Mandatory Code/IP Protection (Rule 31)**: NEVER add public Share / Embed buttons (`#btn-share`), modals (`#share-modal`), `<iframe>` copy boxes, or expose GitHub / repo / personal-owner / internal Google Drive links inside shipped runtime files (`index.html`, `microscopic-world-1/*`, `shared/*`, `src/*.js`). Enforce zero leakage via `scripts/verify_content_regression.mjs`.
- Use `ResizeObserver` on stage containers, rewrite `grid-template-rows` whenever hiding a Grid child row, verify all 6 viewports (`1440×900`, `1180×740`, `768×1024`, `390×844`, `390×743`, `844×390`) with `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright`, guarantee ≥ 68–70% clear canvas in Mobile Theatre Mode, `≥ 44×44 px` touch targets, and **`76px` bottom-right WhatsApp safe zone**.

## 6. Verification, Skills & Subagents
- **Project Skills (`.agents/skills/`)**: 15 curated MIT Three.js / procedural PBR / `exploded-view` / `site-check` skills + 5 MIT K-Dense Chemistry specialists (`inorganic-chemist`, `physical-chemist`, `organic-chemist`, `analytical-chemist`, `crystallographer`) + 2 MIT K-Dense verification/cheminformatics skills (`scientific-critical-thinking`, `rdkit`) + `canton-voice-agent` v1.1.3 + `dse-chem-3d-pbr-pipeline` + `hkdse-chemistry-verifier`.
- **Project Subagents (`.agents/subagents/`)**: `hkdse-chemistry-verifier` (Read-Only), `red-team-auditor` (Read-Only), `threejs-chem-architect` (Read-Write), `cantonese-tour-producer` (Read-Write).
- **Audio Runtime**: `canton-voice-agent` v1.1.3 installed at `/home/antigravity/.local/share/canton-voice-agent/` (do NOT downgrade to v1.1.2).
- Track `.agents/`, `references/`, `scripts/`, `vendor/`, and `ASSET-LICENSE-MANIFEST.json` in Git; never commit `.env`, API keys, temp capture artifacts, or raw HKEAA archives.
