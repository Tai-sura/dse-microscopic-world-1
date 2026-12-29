# HKDSE Chemistry Accuracy Verification Rubric (Uni+ Operational Reference)

Synthesized operational checklist for **HKDSE Chemistry (`dse-microscopic-world-1` & future Chemistry modules)**, aligned with official EDB/HKEAA Chemistry C&A Guide and longitudinal 2012–2026 examination error patterns. (Original Uni+ synthesis — no verbatim copyrighted past-paper text.)

## 1. Three-Layer Curriculum Separation (Gate C3)

Always label and separate three layers clearly — never attribute internal pedagogy to HKEAA mandates:

1. **Layer 1 — Official EDB / HKEAA Specification**
   - **Compulsory Part (12 Topics)**: I. Planet Earth · II. Microscopic World I · III. Metals · IV. Acids and Bases · V. Fossil Fuels and Carbon Compounds · VI. Microscopic World II · VII. Redox Reactions, Chemical Cells and Electrolysis · VIII. Chemical Reactions and Energy · IX. Rate of Reaction · X. Chemical Equilibrium · XI. Chemistry of Carbon Compounds · XII. Patterns in the Chemical World.
   - **Elective Part (2 of 3)**: A. Industrial Chemistry · B. Materials Chemistry · C. Analytical Chemistry.
   - **Tagging**: Explicitly distinguish Compulsory vs Elective vs University/AL Extension (e.g., quantum subshells `1s² 2s² 2p⁶` or `d`-orbital splitting are **Extension** beyond core Microscopic World I `2,8,8,2` shell notation; `Be` covalent halide behaviour is taught as a Group II exception).
   - **Zero-Fabrication Rule**: Never cite an unverified exam year, question number, `%` correct, or option distribution. Cross-check via `scripts/query_hkeaa_chem_db.py` first.
2. **Layer 2 — Uni+ Teaching Standards**
   - Bilingual HK Traditional Chinese (`zh-HK`) ↔ EMI English parity, P1–P8 POE presets (`Predict → Manipulate → Observe → Explain → Apply`), high-visibility misconception warnings, chemical safety notes (e.g., `Cl₂`/`Br₂`/`Hg` toxic, conc. acid handling).
3. **Layer 3 — Model Assumptions & Simplifications**
   - State explicitly whenever showing schematic/simplified models: Bohr planetary ring model vs real probability electron clouds; idealised VSEPR bond angles (vs lone-pair compression nuances); uniform CPK colouring & schematic atomic/ionic radii; ideal solutions / constant pressure / $V_m = 24.0\text{ dm}^3\text{ mol}^{-1}$ at r.t.p.

## 2. Precision, Notation & Unit Rules (Gate C1)

| Quantity | Rule | Forbidden Mistake |
|---|---|---|
| $Z$, $A$, $p^+$, $n^0$, $e^-$, shell counts, coordination numbers, unit-cell atoms | Exact integers | Decimal shell counts or rounded atom counts |
| Relative atomic / molecular / formula mass ($A_r$, $M_r$) | **Unitless / dimensionless** (1 d.p. per HKEAA Periodic Table, e.g., Cl `35.5`, Cu `63.5`) | Adding `g mol⁻¹` to $A_r$ or $M_r$ |
| Molar mass ($M$) | Include units `g mol⁻¹` | Omitting units |
| Ion charges & oxidation numbers | Superscript sign **after** digit: `Mg²⁺`, `O²⁻`, `Cr₂O₇²⁻`, `Fe³⁺`; oxidation number with explicit `+`/`−` sign (e.g., `+6`, `−1`) | `Mg+2`, `O-2`, `Cl-1`, oxidation number `6` without `+` |
| Enthalpy changes ($\Delta H$) & cell voltage | Explicit `+`/`−` sign (e.g., `−57.3 kJ mol⁻¹`, `+1.10 V`) | Missing `+` on endothermic $\Delta H$ or cell potential |
| Concentration / volume / rate | Match units explicitly (`cm³` ↔ `dm³`, `1 dm³ = 1000 cm³`; rate in `mol dm⁻³ s⁻¹` / `cm³ s⁻¹`) | Leaving `mol min⁻¹` without dividing by solution volume |
| Stoichiometry, energetics, $K_c$, rates | Full IEEE-754 internally; display `3 sf` (or question-specified d.p.) | Early intermediate rounding |
| Chemical equations & half-equations | Atom count AND net charge balanced; state symbols `(s)`, `(l)`, `(g)`, `(aq)` where required; `⇌` only for reversible reactions | Missing `e⁻` in half-equations; `⇌` for irreversible decomposition (`H₂O₂`) |

## 3. 25 Full-Mark Keywords vs Zero-Mark Banned Phrasings (`K01–K25`, Gate C2)

| ID | Topic Focus | Required Scoring Concept / Keyword | Zero-Mark / Penalised Phrasing |
|---|---|---|---|
| K01 | Molecular non-polarity | `bond polarities cancel each other` (鍵極性互相抵消) | `polar bonds cancel each other` |
| K02 | Van der Waals' forces | larger `molecular size` / electron cloud size (分子大小／電子雲大小) | `larger molecular mass` |
| K03 | Methyl orange endpoint | `red to orange` (or `yellow to orange`) | `red to yellow` (overshoot) or bare `red` |
| K04 | Monobasic acid definition | `one ionisable hydrogen atom in one molecule` | `hydrogen ion` or omitting `in one molecule` |
| K05 | 10× strong acid dilution | completely ionised → `[H⁺]` drops 10× → pH increases by 1 | vague "big pH gap" |
| K06 | Transition metal feature | `form coloured ions / compounds` | `transition metals are coloured` |
| K07 | Air / Al extraction | `fractional` distillation of `liquefied` air; `molten` `Al₂O₃` | omitting `fractional`, `liquefied`, or `molten` |
| K08 | Salt bridge / electrolyte | supplies `mobile ions` to balance charge / conduct electricity | `allows electrons to pass through` |
| K09 | Electroplating colour | rate of anode dissolution = rate of cathode deposition → `[M²⁺]` constant | "no observable change" without reason |
| K10 | Bromine test for alkene | `orange/brown to colourless` (plus negative control for comparison) | `colourless to brown` or bare `decolourise` |
| K11 | Cracking suck-back | remove delivery tube **before** stopping heating (prevent cold water cracking hot boiling tube) | "cool slowly" or "prevent tube cracking" |
| K12 | Free radical reactivity | has an `unpaired electron` (not octet) | calling radical an ion (`Br⁻`) |
| K13 | Optical activity | rotates the `plane of plane-polarised light` | "molecule rotates in opposite direction" |
| K14 | Detergent emulsification | lowers surface tension + ionic hydrophilic head + hydrocarbon hydrophobic tail + negatively charged oil droplets repel | omitting ionic/hydrocarbon or "oil mixes with water" |
| K15 | Condensation polymer | `bifunctional` monomers + elimination of small molecule (e.g., `H₂O`) | "no atoms lost" |
| K16 | Bond energy & ΔH | energy absorbed to break bonds < energy released on forming bonds (exothermic) | "bond breaking releases energy" / "more bonds formed" |
| K17 | Enthalpy conditions/defs | `constant pressure`; $\Delta H_f^\circ$: 1 mol from `constituent elements in their standard states` | omitting `standard states` / `constituent elements` |
| K18 | Collision theory | `frequency of effective collisions` (per unit time) | only "more effective collisions" |
| K19 | Dynamic equilibrium | forward and backward `rates` equal; concentrations remain `constant` | "forward = backward" or "concentrations equal" |
| K20 | Catalyst mechanism | provides an `alternative reaction pathway with lower Eₐ` | "lowers Eₐ of the original pathway" |
| K21 | Chlorine/Br₂/Hg hazard | `toxic / poisonous`; `moistened` indicator paper for dry gas | only `harmful`/`irritant`; omitting `moistened` |
| K22 | Wet solid cation tests | `dissolve solid in distilled water` first before adding reagent | adding `NaOH(aq)` directly to solid |
| K23 | Mass spec fragments | MUST include positive charge `+` (e.g., `C₆H₅CH₂⁺`, `CHO⁺`, `CH₃CO⁺`) | neutral `C₆H₅CH₃` / `HCO` / `C₆H₅CO` |
| K24 | Infrared spectroscopy | `wavenumber` (`cm⁻¹`); vibration of a specific **chemical bond** | `wavelength`; "functional group vibrates" |
| K25 | Chromatography / colorimetry | `adsorption` (吸附); `absorbance` (吸光度) | `absorption`; `adsorbance` |

## 4. Top Chronic Misconceptions & Distractor Archetypes (`D1–D10`, Gate C2)

- **Microscopic World I/II & Periodic Table**:
  - `Pb` → `Pb²⁺` keeps **6 occupied electron shells** (both have shell 6 occupied).
  - Never write `NaCl molecules`, `KI molecules`, `SiO₂ molecules`, or `diamond molecules` (giant lattices ≠ molecules).
  - `Be` forms covalent halides (`BeCl₂`); `He` has 2 outer electrons yet belongs to **Group 0**; light bulbs use **Ar** (not Ne).
  - Solid `I₂(s)` is **black** (vapour purple, aqueous brown); same group elements have **similar** (never *identical*) chemical properties.
  - `I` (`Z=53`) shell 3 holds **18** electrons, not 8.
  - Graphite conducts via **delocalised electrons** (not vague `mobile electrons`); molten/aqueous ionic compounds conduct via **mobile ions**.
  - Covalent electron diagrams must include **all lone pairs**; H-bonds require `highly electronegative` N/O/F and must be dashed.
  - Repeat units in polymer brackets must **NOT** carry subscript `n` when asked for *one* repeating unit.
- **10 Distractor Archetypes (`D1–D10`)** for Quiz Design & Auditing:
  - `D1` Hidden aqueous solvent / side-effect (e.g., `Ca` reacts with water inside `NaOH(aq)`; `CaSO₄` insoluble coating; ions accelerate rusting).
  - `D2` Single-rule override hiding exceptions (short-chain carboxylate ≠ soap; ester vs long-chain alcohol solubility).
  - `D3` Polarity / direction / sequence inversion (cathodic protection connects iron to **negative terminal**, not positive; recharging negative electrode = reduction; merging half-equations).
  - `D4` Unidirectional equilibrium fallacy (increasing pressure raises **both** forward & backward rates; pure water at 50 °C has pH < 7 yet stays **neutral** `[H⁺] = [OH⁻]`; `H₂O(l)` in liquid esterification `Kc`).
  - `D5` Symmetry double-counting / missed isomer (e.g., `hexa-2,4-diene` has **3** cis-trans isomers, not 4).
  - `D6` Main-chain vs side-chain ester/polyamide & `CH₂` count traps.
  - `D7` Post-reaction acid/base environment (excess `HCl` protonates `−NH₂` → `−NH₃⁺Cl⁻`; alkaline hydrolysis yields `−COO⁻Na⁺`).
  - `D8` False linear scaling (`2×` volume of neutralising reagents gives `2Q / 2m` → same `ΔT`; `1:6` redox ratio; equal mass different $A_r$ metals).
  - `D9` Literal label misinterpretation (`HNO₃` oxidising vs strong acid; hydrogenation includes oxidation of `H₂`).
  - `D10` Unsimplified empirical formula (`C₂H₂` vs `CH`), similar formula swaps (`CaSO₃` vs `CaSO₄`).
- **Additional Elective & Analytical Traps**:
  - Arrhenius: convert `kJ → J`, distinguish `ln k` vs `log k`.
  - Unit cells: FCC = **4** atoms (`8×1/8 + 6×1/2`), BCC = **2** atoms (`8×1/8 + 1`).
  - TLC baseline must stay **above** solvent surface; starch indicator endpoint requires initial blue-black colour.

## 5. 3D / 2D Visual Chemical Fidelity Rules (Gate C4)

1. **Ionic Lattices (`NaCl`, `CsCl`)**: **NEVER** connect ions with solid stick cylinders (solid sticks denote covalent bonds). Use translucent ionic spheres/cutaway space-filling, wireframe unit-cell boundary box, or dashed electrostatic attraction cues. Check coordination ratio (`NaCl` 6:6; `CsCl` 8:8).
2. **Covalent Networks**: Diamond = tetrahedral 4-coordination; Graphite = trigonal planar 3-coordination hexagonal sheets + dashed/faint van der Waals' interlayer spacing + delocalised electron plane; `SiO₂` (quartz) = Si bonded to 4 O, O bonded to 2 Si (never discrete `O=Si=O` molecules).
3. **Metals & Unit Cells**: Positive metal ions in regular lattice + mobile delocalised electron cloud (`pulseTime` decoupled from camera/lattice rotation); FCC = 4 atoms, BCC = 2 atoms, SC = 1 atom when sliced at unit-cell faces.
4. **Bohr Atoms & Electron Transfer/Sharing**: Electron count per shell strictly matches canonical configuration (`sum === Z`); `2,8,8,2` rule highlighted for `Z=1..20`, extended shells labeled clearly for `Z>20`.
5. **Organic & Lab Diagrams**: VSEPR geometry & wedge/dash depth match lone-pair counts; reflux condenser open at top with cooling water **in at bottom, out at top**; distillation thermometer bulb aligned with side-arm.
6. **Colour Fidelity**: Solid `I₂` dark grey/black (purple vapour); `Cu²⁺(aq)` pale blue; `Fe²⁺(aq)` pale green; `Fe³⁺(aq)` yellow/brown; `Cr₂O₇²⁻(aq)` orange → `Cr³⁺(aq)` green; `MnO₄⁻(aq)` purple → `Mn²⁺(aq)` colourless; `Cl₂(g)` yellowish-green; `Br₂(l)` reddish-brown.

## 6. HK `zh-HK` ↔ EMI English Parity & Cantonese TTS Polyphone Watchlist (Gate C5)

| English (EMI) | HK Traditional Chinese (`zh-HK`) | Cantonese TTS Check / Notes |
|---|---|---|
| chemical bond / ionic / covalent / metallic / dative | 化學鍵／離子鍵／共價鍵／金屬鍵／配位共價鍵 | `鍵` = `gin6` (verify via `g2p.py`, never Mandarin `jiàn` or wrong `kin6`) |
| halogen | 鹵素 | `鹵` = `lou5` (`lou5 sou3`) |
| silicon | 矽 | HK standard **矽** (`zik6` / check `g2p.py` override; avoid Mainland `硅`) |
| delocalised electrons / mobile ions | 離域電子／自由流動離子 | Distinguish strictly — never swap |
| giant ionic / giant covalent / simple molecular / giant metallic | 巨型離子結構／巨型共價結構／簡單分子結構／巨型金屬結構 | Do not shorten giant structures to "molecule" |
| van der Waals' forces / hydrogen bond | 范德華力／氫鍵 | Distinguish intermolecular vs intramolecular |
| duplet / octet rule | 雙電子組態／八隅體規則 | Highlight He = duplet (Group 0) |
| enthalpy / endothermic / exothermic | 焓變／吸熱／放熱 | Verify `焓` (`ham4`) in `canton-voice-agent` before TTS |
| alkane / alkene / alkyne / alcohol / aldehyde / ketone / carboxylic acid / ester / amide | 烷／烯／炔／醇／醛／酮／羧酸／酯／酰胺 | Verify `烷`/`烯`/`炔`/`醛`/`酮`/`羧`/`酯`/`酰` readings via `g2p.py`! |
| common elements | 氫氦鋰鈹硼碳氮氧氟氖 鈉鎂鋁矽磷硫氯氬鉀鈣 溴碘鐵銅鋅鉛 | Verify polyphones/rare glyphs (`鈹`, `硼`, `矽`, `氬`, `溴`, `碘`) via `g2p.py` |
| spelling traps | `adsorption` / `absorbance` / `voltmeter` / `substitution` / `isotope` | Never `adsorbance` / `voltameter` / `subsituation` / `isomer` (for isotope) |
