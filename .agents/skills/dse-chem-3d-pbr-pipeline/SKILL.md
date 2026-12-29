---
name: dse-chem-3d-pbr-pipeline
description: Project-specific HKDSE Chemistry procedural Three.js r169 PBR pipeline covering CPK & ionic/covalent radius contracts, unit-cell & crystal-lattice cutaway/exploded-view rules, zero-DOM Chemistry SSOT, and P1-P8 POE presets (Route A — native ESM + vendored Three.js r169).
---
# HKDSE Chemistry — Procedural 3D PBR & Chemical SSOT Pipeline (Route A)

Adapted from Uni+ `3D-Motor-V2` Route A architecture for **HKDSE Chemistry interactive 3D/2D modules** (Atoms, Bonding, Crystal Lattices, Molecular Shapes, Stereoisomers, Unit Cells, Electrochemistry, Reaction Profiles).

## 1. Curriculum & Chemistry SSOT (`src/*Chem*.js`)

- **Rendering Tier**: Hybrid (3D procedural PBR WebGL2 atomic/molecular/crystal scene + synchronized 2D Canvas/SVG electron diagrams, Periodic Table, enthalpy/rate/equilibrium plots).
- **Three-Layer Separation**:
  1. Official EDB / HKEAA Chemistry syllabus (Compulsory I–XII, Electives A/B/C; Extension explicitly tagged).
  2. Uni+ Teaching Standards (`zh-HK` ↔ EMI English, P1–P8 POE presets, misconception alerts, lab safety labels).
  3. Model Assumptions (Bohr shells vs quantum orbitals, ideal VSEPR angles, schematic CPK radii).
- **Mandatory Automated SSOT Verification**:
  - Zero-DOM pure-function modules under `src/`.
  - Must pass `node scripts/verify_chemistry_ssot.mjs --selfcheck` and `--audit-chem-data <file>` before UI integration.
  - Full IEEE-754 internally; unitless $A_r$/$M_r$ (1 d.p.), exact integers for counts/shells/coordination numbers, `3 sf` for quantitative calculations, explicit `+`/`−` signs on $\Delta H$ and $E^\circ$.

## 2. Procedural 3D Chemical Assembly (`vendor/three/` r169 + `RoomEnvironment`)

Use vendored Three.js r169 (`vendor/three/`) with `RoomEnvironment` IBL and procedural PBR materials (skills: `threejs-procedural-geometry`, `threejs-procedural-materials`, `threejs-lighting-and-gi`, `exploded-view`, `crystallographer`).

- **CPK Colour & Radius Contract**:
  - Standard CPK hints (e.g., H white, C dark charcoal/graphite, N blue, O red, F/Cl green, Br dark reddish-brown, I dark violet/black solid, S yellow, Na violet/silver, metals metallic sheen) while keeping high contrast on light-editorial backgrounds.
  - Keep cation radius visibly **smaller** than parent neutral atom and anion radius visibly **larger** than parent neutral atom when comparing ionic vs atomic radii.
- **Crystal Lattice & Cutaway Rules (NO Covalent Sticks in Ionic Lattices!)**:
  - **Ionic crystals (`NaCl` 6:6, `CsCl` 8:8)**: NEVER render solid bond cylinders between cations and anions. Use spheres + translucent unit-cell boundary box (`CUTAWAY_PAIR_MAP` outer shell vs sliced cell) or dashed electrostatic force lines.
  - **Covalent networks (diamond, graphite, `SiO₂`)**: Use crisp solid cylinders for covalent bonds, dashed/subtle vertical guides for graphite interlayer van der Waals' forces, and layered `WeakMap` ghosting for delocalised electron planes.
  - **Metallic unit cells (FCC=4, BCC=2, SC=1)**: Provide planar unit-cell clipping / slicing (`THREE.Plane`) showing fractional atoms (`1/8` corner, `1/2` face, `1` body) that sum mathematically to the SSOT atom count.
  - **Atomic/Molecular `exploded-view`**: Linked shells/layers/sub-assemblies share aligned explode vectors from `basePos` without clipping.
- **Decoupled Clocks & Material Restoration**:
  - Save `{ transparent, opacity, depthWrite, colorHex }` in a `WeakMap` before any X-Ray / Ghost / highlight override and restore cleanly on exit or `resetAll()`.
  - Drive camera/tour flights with monotonic `performance.now()`; decouple flowing electron/ion `pulseTime` from lattice rotation.
  - Expose `window.__sim`, `window.__app = { renderer }`, and `window.__ready = true` (for `site-check`).

## 3. MicroStage Transitions & P1–P8 POE Presets

- Support Macro ↔ Micro transitions (e.g., salt crystal / metal bar / ice cube ↔ unit cell ↔ ion/electron interaction).
- Align P1–P8 presets to `Predict → Manipulate → Observe → Explain → Apply`, targeting HKEAA chronic misconceptions (`Pb`/`Pb²⁺` 6 shells, `hexa-2,4-diene` 3 isomers, `bond polarities cancel`, `FCC = 4`, ionic conductivity in solid vs molten vs aqueous).
- Before Stop Point 1, 2, and 4: invoke read-only `hkdse-chemistry-verifier` (Gates `C1–C5`) and run `scripts/verify_content_regression.mjs`.
