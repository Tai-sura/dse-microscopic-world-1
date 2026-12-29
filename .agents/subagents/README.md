# HKDSE Chemistry Subagent Roster (4 Custom + 2 Built-in)

Because `define_subagent` registrations live within an active Antigravity conversation, these persistent specification files let any orchestrator re-register the exact same 4-subagent team in future sessions.

| Subagent | Write Tools | Primary Skills | Role |
|---|---|---|---|
| `hkdse-chemistry-verifier` | `false` (Strictly Read-Only) | `hkdse-chemistry-verifier`, `uniplus-hkdse-pedagogy-science`, `inorganic-chemist`, `physical-chemist`, `organic-chemist`, `analytical-chemist`, `crystallographer`, `scientific-critical-thinking`, `rdkit` | Hybrid 2-layer HKDSE Chemistry accuracy auditor: runs deterministic Node/Python checks (`verify_chemistry_ssot.mjs`, `query_hkeaa_chem_db.py`, `verify_content_regression.mjs`) and executes 5-Gate (`C1–C5`) read-only review returning `PASS`/`PASS_WITH_WARNINGS`/`FAIL` + `P0–P3` defect table |
| `red-team-auditor` | `false` (Strictly Read-Only) | `uniplus-qa-and-visual-audit`, `site-check` | Independent adversarial QA & Visual QA auditor against 12 Quality Gates, 31 red-line rules, Rule 31 IP/Drive protection; **text-only** Visual QA of PNG screenshots; `P0–P3` defect reports |
| `threejs-chem-architect` | `true` (Read-Write) | `uniplus-3d-engine-patterns`, `threejs-*`, `exploded-view`, `dse-chem-3d-pbr-pipeline`, `crystallographer` | Route A zero-DOM Chemistry SSOT + unit tests, procedural PBR 3D atoms/molecules/crystal lattices (NO solid covalent sticks in ionic crystals), unit-cell slicing, `WeakMap` Ghost/X-Ray, `SessionStateStack`, `window.__sim` |
| `cantonese-tour-producer` | `true` (Read-Write) | `uniplus-cantonese-voice-tour`, `canton-voice-agent` (v1.1.3) | Scheme A v2 5-track spoken/subtitle scripts, Chemistry polyphone watchlist (`鍵`, `鹵`, `焓`, `烷/烯/炔/醛/酮/羧/酯/酰`, element glyphs), Stop Point 3 gate before MiniMax TTS, `g2p.py --selfcheck` (67/67), Audio-Master `fetch → blob:` sync |

Plus Antigravity built-in subagents:
- **`browser`** (`Model: "flash"`): Live browser / iframe UI testing and real click/drag verification.
- **`research`**: Read-only codebase and documentation lookup.
