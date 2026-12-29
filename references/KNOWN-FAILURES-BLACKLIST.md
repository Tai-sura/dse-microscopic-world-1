# Uni+ Historical Failures Blacklist & 31 Mandatory Red-Line Rules

Adapted for Uni+ HKDSE Chemistry (`dse-microscopic-world-1`) from verified bugs and security/IP lessons across **3D Human Ear**, **3D Human Eye**, **Projectile Motion**, and **`一個點嘅旅程.html` V1–V3.0** (aligned with `uniplus-stem-kit/references/KNOWN-FAILURES-BLACKLIST.md` @ `feat/init-v2-kit`). Every release audit MUST verify compliance.

## A. 31 Mandatory Red-Line Rules

1. Never derive raw user state from rounded or derived metrics (e.g., inferring angle or operating mode from a formatted display string).
2. Never let subject/language mode switching overwrite active scientific parameters.
3. Never leave stale highlights, transparency (`X-Ray` / Ghost), or temporary states active after exiting Guided Tour or Quiz.
4. Never share one hard-coded camera origin/target across distinct scenes or multi-scale presets.
5. Never drive real-time camera/tour duration from clamped `dt` or frame count — use `performance.now()`.
6. Never couple directional signal particle clocks (`pulseTime`) to high-frequency oscillation/rotation clocks (`simTime`), preventing wagon-wheel reversal.
7. Never let voiced tour timelines advance while audio is buffering or unready (`waitFrozen`).
8. Never assume CDNs support HTTP `Content-Range` on MP3 seeking — preload via `fetch → blob:`.
9. Never rely solely on `window.resize` — use `ResizeObserver` on stage containers.
10. Never hide a CSS Grid child row with `display: none` without updating `grid-template-rows` on the same selector.
11. Never sign off on desktop alone — verify `1440×900`, `1180×740`, `768×1024`, `390×844`, `390×743`, `844×390`, landscape, iframe, and Theatre Mode.
12. Never let embedded floating buttons (e.g., Squarespace bottom-right WhatsApp widget) cover core controls — reserve `76px` bottom-right clearance.
13. Never show cutaway meshes in `Exterior` mode (`CUTAWAY_PAIR_MAP` + `*_Front` closed shells required).
14. Never skip GLB re-import / Three.js verification after exporting or modifying any `.glb` asset.
15. Never uniformly scale planar backplates (`scale.setScalar`) — scale XY only (`scale.set(s, s, 1)`).
16. Never explode composite assemblies asymmetrically (linked parts share exact explode vectors).
17. Never restore only `opacity` after material ghosting — restore `{ transparent, opacity, depthWrite, colorHex }` from `WeakMap`.
18. Never mix parameters across different physical/optical models without explicit separation.
19. Never hardcode texts, equations, graphs, and preset conclusions separately from the SSOT solver.
20. Never round values early inside internal scientific or mathematical calculations.
21. Never ignore degenerate/boundary cases (e.g., `B = 0`, `I = 0`, vertical dead spot `θ = 90°/270°`, insulating gap open circuit, division by zero, zero torque).
22. Never equate visual snap tolerance with exact analytical equality.
23. Never conflate theoretical/algebraic solution sets with physically valid domains.
24. Never rely solely on ASR for Cantonese TTS sign-off — human listening verification on the final MP3 is mandatory.
25. Never claim unexecuted tests passed.
26. Never modify production websites or ship features during a documentation-only task.
27. Never drop third-party asset licenses and visible attributions (`ASSET-LICENSE-MANIFEST.json`).
28. Never put local-only absolute machine paths in cross-agent documentation.
29. Never commit API keys, `.env`, temp files, or `.agents/` exclusions in `.gitignore`.
30. Every significant bug discovered must become an automated regression assertion or explicit QA checklist item.
31. Never add public Share / Embed buttons, modals, `<iframe>` copy snippets, or expose GitHub / repo / personal-owner / baseline HTML links inside shipped web apps — protect Uni+ code & IP for custom domains (keep allowlisted URL query parsing internal-only and enforce zero leakage via `scripts/verify_content_regression.mjs`).

## B. HKDSE Chemistry High-Priority Focus Checks

- **Ion Charge & Oxidation Number Notation**: Always write superscript sign **after** digit (`Mg²⁺`, `O²⁻`, `Cr₂O₇²⁻`, `Fe³⁺`) — NEVER `Mg+2`, `O-2`, or `Cl-1`. Always include explicit `+`/`−` signs for oxidation numbers (e.g., `+6`, `−1`) and enthalpy changes (`ΔH`).
- **Ionic Lattice 3D/2D Diagrams (NO Covalent Sticks)**: NEVER draw solid covalent-style cylinders/sticks connecting ions in ionic lattices (`NaCl` 6:6, `CsCl` 8:8). Solid lines represent covalent bonds; use ionic spheres, translucent unit-cell boxes, or dashed electrostatic attraction cues.
- **Covalent Diagrams & Hydrogen Bonds**: Covalent electron diagrams MUST show **all lone pairs**; hydrogen bonds MUST be drawn as dashed lines distinct from solid covalent bonds and explicitly note highly electronegative N/O/F atoms.
- **Giant Structure Terminology**: NEVER call giant ionic/covalent/metallic structures "molecules" (ban `NaCl molecule`, `KI molecule`, `SiO₂ molecule`, `diamond molecule`). Use ions, atoms, or formula units.
- **Unitless Relative Masses**: Relative atomic mass ($) and relative molecular/formula mass ($) are **dimensionless** — NEVER attach `g mol⁻¹`.
- **25 HKEAA Scoring Keywords vs Zero-Mark Banned Phrasings (`K01–K25`)**:
  - `bond polarities cancel each other` (NOT `polar bonds cancel each other`).
  - `molecular size` / electron cloud size for van der Waals' forces (NOT `molecular mass`).
  - Methyl orange endpoint: `red to orange` (NOT `red to yellow` overshoot).
  - Graphite conductivity: `delocalised electrons` (NOT vague `mobile/free electrons`).
  - Molten/aqueous ionic conductivity & salt bridge: `mobile ions` (NOT `electrons`).
  - Solid iodine `I₂(s)` is **black** (only vapour is purple, aqueous brown).
  - `Pb` → `Pb²⁺` keeps **6 occupied electron shells** (`[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²` → `6s²`).
  - Group II exception: **Beryllium (`Be`)** forms covalent compounds (`BeCl₂`).
  - Fatal spelling bans: `adsorption` (not `absorption`), `absorbance` (not `adsorbance`), `voltmeter` (not `voltameter`), `substitution` (not `subsituation`), `isotope` (not `isomer`), `metallic bond` (not `giant metallic bond` / `metallic bone`).
- **Rule 31 & Copyright Firewall**: NEVER leak Google Drive folder URLs/IDs, GitHub repo/owner URLs, or internal archive filenames into shipped web runtime files; NEVER commit copyrighted HKEAA raw archives into this public repository.
