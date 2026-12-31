// Zero-DOM HKDSE Chemistry Bonding, Polyatomic Ions, Crystal Structures, POE Presets & Quiz SSOT
// Fixes ALL verified V3 Slice A & Slice B P0/P1 defects:
//   - P0-2: Exact 3D coordinates & atom symbols for ALL 11 polyatomic ions (no CO₄/MO₄/HO₄/SO₄!)
//   - P0-3/P0-4: Zero fabricated/misattributed DSE citations (2016 1B Q2 = FeSO₄+K₃Fe(CN)₆; no DSE 2021 on CuCr₂O₇!)
//   - P0-5: solidBondSticksAllowed: false for NaCl & CsCl
//   - P1-1: CLICK_QUIZ[7] restricted unambiguously to Group II / Z≤20
//   - P1-2: CsCl = simple cubic lattice with 2-ion basis (NOT BCC!)
//   - P1-3: h-BN (layered graphite-like, DSE 2020 1B Q3b(iii)) vs c-BN (diamond-like)
//   - P1-4: SiO₂ bpC = 2950 vs mpC = 1713 (not a melting-point typo!)
//   - P1-9: CH₃COOH includes all 4 H atoms (including -OH hydrogen)
//   - P1-10: I₂(s) lustrous black solid (#18181b) below 114°C; purple vapour ≥ 114°C
//   - P1-11: Cu metallic lattice electrically neutral (matching cations & delocalised e⁻)
//   - Added CO (:C≡O:) dative covalent preset & verified DSE 2016 1A Q20 (Pb/Pb²⁺) + 2023 1A Q5!

export const COV_MOLS = {
  H2: {
    key: 'H2', formula: 'H₂', nameZh: '氫氣', nameEn: 'Hydrogen', rmm: 2.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 0, bpTotal: 1, isDative: false,
    atoms: [
      { sym: 'H', x: -0.52, y: 0, z: 0, r: 0.30, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.52, y: 0, z: 0, r: 0.30, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }],
    noteZh: '兩個 H 原子共用 1 對電子，達穩定雙電子組態 (duplet)。',
    noteEn: 'Two H atoms share 1 pair of electrons to achieve a stable duplet.',
    venn2d: { kind: 'diatomic', a: 'H', b: 'H', aKind: 'dot', bKind: 'cross', shared: 1, aLP: 0, bLP: 0 },
  },
  Cl2: {
    key: 'Cl2', formula: 'Cl₂', nameZh: '氯氣', nameEn: 'Chlorine', rmm: 71.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 6, bpTotal: 1, isDative: false,
    atoms: [
      { sym: 'Cl', x: -0.82, y: 0, z: 0, r: 0.50, col: '#22c55e', lp: [[-1,0.5,0],[-1,-0.5,0],[-0.6,0,0.9]] },
      { sym: 'Cl', x: 0.82, y: 0, z: 0, r: 0.50, col: '#22c55e', lp: [[1,0.5,0],[1,-0.5,0],[0.6,0,0.9]] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }],
    noteZh: '黃綠色有毒氣體 (toxic)；每個 Cl 帶 3 對孤對電子。',
    noteEn: 'Yellowish-green toxic gas; each Cl carries 3 lone pairs.',
    venn2d: { kind: 'diatomic', a: 'Cl', b: 'Cl', aKind: 'dot', bKind: 'cross', shared: 1, aLP: 3, bLP: 3 },
  },
  HCl: {
    key: 'HCl', formula: 'HCl', nameZh: '氯化氫', nameEn: 'Hydrogen chloride', rmm: 36.5, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 3, bpTotal: 1, isDative: false,
    atoms: [
      { sym: 'H', x: -0.78, y: 0, z: 0, r: 0.30, col: '#f1f5f9', lp: [] },
      { sym: 'Cl', x: 0.55, y: 0, z: 0, r: 0.50, col: '#22c55e', lp: [[1,0.5,0],[1,-0.5,0],[0.4,0,0.9]] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }],
    noteZh: '純 HCl 為簡單分子（不導電）；溶於水電離出流動離子 H⁺(aq) 與 Cl⁻(aq) 故導電（類同 DSE 2022 1B Q1(d) 之 HI(aq)）。',
    noteEn: 'Pure HCl is simple molecular (non-conductor); in water it ionises into mobile H⁺(aq) and Cl⁻(aq) (cf. HI(aq) in DSE 2022 1B Q1(d)).',
    venn2d: { kind: 'diatomic', a: 'H', b: 'Cl', aKind: 'dot', bKind: 'cross', shared: 1, aLP: 0, bLP: 3 },
  },
  O2: {
    key: 'O2', formula: 'O₂', nameZh: '氧氣', nameEn: 'Oxygen', rmm: 32.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 4, bpTotal: 2, isDative: false,
    atoms: [
      { sym: 'O', x: -0.68, y: 0, z: 0, r: 0.44, col: '#ef4444', lp: [[-0.9,0.7,0],[-0.9,-0.7,0]] },
      { sym: 'O', x: 0.68, y: 0, z: 0, r: 0.44, col: '#ef4444', lp: [[0.9,0.7,0],[0.9,-0.7,0]] },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }],
    noteZh: '雙共價鍵 (O=O)：共用 2 對電子，每個 O 尚有 2 對孤對電子。',
    noteEn: 'Double covalent bond (O=O): 2 shared pairs, 2 lone pairs on each O.',
    venn2d: { kind: 'diatomic', a: 'O', b: 'O', aKind: 'dot', bKind: 'cross', shared: 2, aLP: 2, bLP: 2 },
  },
  N2: {
    key: 'N2', formula: 'N₂', nameZh: '氮氣', nameEn: 'Nitrogen', rmm: 28.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 2, bpTotal: 3, isDative: false,
    atoms: [
      { sym: 'N', x: -0.64, y: 0, z: 0, r: 0.43, col: '#3b82f6', lp: [[-1,0,0]] },
      { sym: 'N', x: 0.64, y: 0, z: 0, r: 0.43, col: '#3b82f6', lp: [[1,0,0]] },
    ],
    bonds: [{ a: 0, b: 1, order: 3 }],
    noteZh: '強三共價鍵 (N≡N) 解釋氮氣在室溫極不活潑。',
    noteEn: 'Very strong triple covalent bond (N≡N) explains why N₂ is very unreactive at r.t.p.',
    venn2d: { kind: 'diatomic', a: 'N', b: 'N', aKind: 'dot', bKind: 'cross', shared: 3, aLP: 1, bLP: 1 },
  },
  H2O: {
    key: 'H2O', formula: 'H₂O', nameZh: '水', nameEn: 'Water', rmm: 18.0, massType: 'rmm',
    shapeZh: '折線形 / V形 (104.5°)', shapeEn: 'Bent / V-shaped (104.5°)', lpTotal: 2, bpTotal: 2, isDative: false,
    atoms: [
      { sym: 'O', x: 0, y: 0.25, z: 0, r: 0.46, col: '#ef4444', lp: [[0,0.85,0.65],[0,0.85,-0.65]] },
      { sym: 'H', x: -0.82, y: -0.38, z: 0, r: 0.30, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.82, y: -0.38, z: 0, r: 0.30, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }],
    noteZh: '模型提示：2D 電子圖常畫成直線，真實 3D 分子因 O 上 2 對孤對電子排斥而成折線形 (104.5°)！（Topic VI 延伸）',
    noteEn: 'Model note: 2D diagrams often look linear, but true 3D VSEPR shape is BENT (104.5°) due to 2 lone pairs on O! (Topic VI link)',
    venn2d: { kind: 'poly', center: 'O', centerLP: 2, ligs: [{ sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }] },
  },
  NH3: {
    key: 'NH3', formula: 'NH₃', nameZh: '氨', nameEn: 'Ammonia', rmm: 17.0, massType: 'rmm',
    shapeZh: '三角錐體 (107°)', shapeEn: 'Trigonal pyramidal (107°)', lpTotal: 1, bpTotal: 3, isDative: false,
    atoms: [
      { sym: 'N', x: 0, y: 0.32, z: 0, r: 0.45, col: '#3b82f6', lp: [[0,1,0]] },
      { sym: 'H', x: 0, y: -0.25, z: 0.94, r: 0.30, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.82, y: -0.25, z: -0.47, r: 0.30, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.82, y: -0.25, z: -0.47, r: 0.30, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }],
    noteZh: 'N 上 1 對孤對電子壓縮鍵角至 107°（三角錐體），且可提供電子對形成配位共價鍵（如 NH₄⁺）。',
    noteEn: '1 lone pair on N compresses angle to ~107° (trigonal pyramidal) and can donate to form dative covalent bonds (e.g. NH₄⁺).',
    venn2d: { kind: 'poly', center: 'N', centerLP: 1, ligs: [{ sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }] },
  },
  CH4: {
    key: 'CH4', formula: 'CH₄', nameZh: '甲烷', nameEn: 'Methane', rmm: 16.0, massType: 'rmm',
    shapeZh: '正四面體 (109.5°)', shapeEn: 'Tetrahedral (109.5°)', lpTotal: 0, bpTotal: 4, isDative: false,
    atoms: [
      { sym: 'C', x: 0, y: 0, z: 0, r: 0.44, col: '#475569', lp: [] },
      { sym: 'H', x: 0.65, y: 0.65, z: 0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.65, y: -0.65, z: 0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.65, y: 0.65, z: -0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.65, y: -0.65, z: -0.65, r: 0.29, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }],
    noteZh: '中心 C (2,4) 與 4 個 H 共用 4 對電子，形成 4 條單共價鍵，達致八隅體，無孤對電子。',
    noteEn: 'Central C (2,4) shares 4 electron pairs with 4 H atoms to form 4 single covalent bonds (octet, 0 lone pairs).',
    venn2d: { kind: 'poly', center: 'C', centerLP: 0, ligs: [{ sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }] },
  },
  CCl4: {
    key: 'CCl4', formula: 'CCl₄', nameZh: '四氯化碳', nameEn: 'Tetrachloromethane', rmm: 154.0, massType: 'rmm',
    shapeZh: '正四面體 (109.5°)', shapeEn: 'Tetrahedral (109.5°)', lpTotal: 12, bpTotal: 4, isDative: false,
    atoms: [
      { sym: 'C', x: 0, y: 0, z: 0, r: 0.42, col: '#475569', lp: [] },
      { sym: 'Cl', x: 0.85, y: 0.85, z: 0.85, r: 0.46, col: '#22c55e', lp: [[1.35, 1.45, 0.75], [1.45, 0.75, 1.35], [0.75, 1.35, 1.45]] },
      { sym: 'Cl', x: -0.85, y: -0.85, z: 0.85, r: 0.46, col: '#22c55e', lp: [[-1.35, -1.45, 0.75], [-1.45, -0.75, 1.35], [-0.75, -1.35, 1.45]] },
      { sym: 'Cl', x: -0.85, y: 0.85, z: -0.85, r: 0.46, col: '#22c55e', lp: [[-1.35, 1.45, -0.75], [-1.45, 0.75, -1.35], [-0.75, 1.35, -1.45]] },
      { sym: 'Cl', x: 0.85, y: -0.85, z: -0.85, r: 0.46, col: '#22c55e', lp: [[1.35, -1.45, -0.75], [1.45, -0.75, -1.35], [0.75, -1.35, -1.45]] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }],
    noteZh: '2D 考試電子圖必須畫齊 4 個 Cl 上共 12 對孤對電子（每個 Cl 各有 3 對孤對電子與 1 對鍵合電子對）！',
    noteEn: '2D exam electron diagrams MUST show all 12 lone pairs across the 4 Cl atoms (3 lone pairs + 1 bond pair per Cl)!',
    venn2d: { kind: 'poly', center: 'C', centerLP: 0, ligs: [{ sym: 'Cl', order: 1, lp: 3 }, { sym: 'Cl', order: 1, lp: 3 }, { sym: 'Cl', order: 1, lp: 3 }, { sym: 'Cl', order: 1, lp: 3 }] },
  },
  CO2: {
    key: 'CO2', formula: 'CO₂', nameZh: '二氧化碳', nameEn: 'Carbon dioxide', rmm: 44.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 4, bpTotal: 4, isDative: false,
    atoms: [
      { sym: 'C', x: 0, y: 0, z: 0, r: 0.42, col: '#475569', lp: [] },
      { sym: 'O', x: -1.16, y: 0, z: 0, r: 0.44, col: '#ef4444', lp: [[-1.55, 0.68, 0], [-1.55, -0.68, 0]] },
      { sym: 'O', x: 1.16, y: 0, z: 0, r: 0.44, col: '#ef4444', lp: [[1.55, 0.68, 0], [1.55, -0.68, 0]] },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }],
    noteZh: '中心 C 與 2 個 O 各共用 2 對電子形成 2 條雙共價鍵 (O=C=O)，每個 O 保留 2 對孤對電子，全部達致八隅體。',
    noteEn: 'Central C forms two C=O double covalent bonds; each O retains 2 lone pairs so all atoms attain octets.',
    venn2d: { kind: 'poly', center: 'C', centerLP: 0, ligs: [{ sym: 'O', order: 2, lp: 2 }, { sym: 'O', order: 2, lp: 2 }] },
  },
  NH4: {
    key: 'NH4', formula: 'NH₄⁺', nameZh: '銨離子', nameEn: 'Ammonium ion', rmm: 18.0, massType: 'formula',
    shapeZh: '正四面體 (109.5°)', shapeEn: 'Tetrahedral (109.5°)', lpTotal: 0, bpTotal: 4, isDative: true, charge: '+',
    atoms: [
      { sym: 'N', x: 0, y: 0, z: 0, r: 0.44, col: '#3b82f6', lp: [] },
      { sym: 'H', x: 0.65, y: 0.65, z: 0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.65, y: -0.65, z: 0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.65, y: 0.65, z: -0.65, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.65, y: -0.65, z: -0.65, r: 0.29, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1, dative: true }],
    noteZh: 'NH₃ 的 N 提供孤對電子予缺電子的 H⁺ 離子形成配位共價鍵 (N→H)；成形後 4 條 N–H 鍵完全等效！',
    noteEn: 'N in NH₃ donates a lone pair to H⁺ ion to form a dative covalent bond (N→H); all 4 N–H bonds become identical once formed.',
    venn2d: { kind: 'poly', center: 'N', centerLP: 0, charge: '+', ligs: [{ sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0, dative: true }] },
  },
  H3O: {
    key: 'H3O', formula: 'H₃O⁺', nameZh: '水合氫離子', nameEn: 'Hydroxonium ion', rmm: 19.0, massType: 'formula',
    shapeZh: '三角錐體 (~107°)', shapeEn: 'Trigonal pyramidal (~107°)', lpTotal: 1, bpTotal: 3, isDative: true, charge: '+',
    atoms: [
      { sym: 'O', x: 0, y: 0.30, z: 0, r: 0.45, col: '#ef4444', lp: [[0,1,0]] },
      { sym: 'H', x: 0, y: -0.25, z: 0.94, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: -0.82, y: -0.25, z: -0.47, r: 0.29, col: '#f1f5f9', lp: [] },
      { sym: 'H', x: 0.82, y: -0.25, z: -0.47, r: 0.29, col: '#f1f5f9', lp: [] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1, dative: true }],
    noteZh: 'H₂O 的 O 提供孤對電子予 H⁺ 離子（切勿寫氫原子！）；成形後 3 條 O–H 鍵等價，仍留 1 對孤對電子。',
    noteEn: 'O in H₂O donates a lone pair to H⁺ ion (NOT H atom!); all 3 O–H bonds become equivalent, leaving 1 lone pair.',
    venn2d: { kind: 'poly', center: 'O', centerLP: 1, charge: '+', ligs: [{ sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0 }, { sym: 'H', order: 1, lp: 0, dative: true }] },
  },
  BF4: {
    key: 'BF4', formula: 'BF₄⁻', nameZh: '四氟硼酸根離子', nameEn: 'Tetrafluoroborate ion', rmm: 86.8, massType: 'formula',
    shapeZh: '正四面體 (109.5°)', shapeEn: 'Tetrahedral (109.5°)', lpTotal: 12, bpTotal: 4, isDative: true, charge: '−',
    atoms: [
      { sym: 'B', x: 0, y: 0, z: 0, r: 0.42, col: '#f472b6', lp: [] },
      { sym: 'F', x: 0.78, y: 0.78, z: 0.78, r: 0.38, col: '#a3e635', lp: [[1.25, 1.32, 0.72], [1.32, 0.72, 1.25], [0.72, 1.25, 1.32]] },
      { sym: 'F', x: -0.78, y: -0.78, z: 0.78, r: 0.38, col: '#a3e635', lp: [[-1.25, -1.32, 0.72], [-1.32, -0.72, 1.25], [-0.72, -1.25, 1.32]] },
      { sym: 'F', x: -0.78, y: 0.78, z: -0.78, r: 0.38, col: '#a3e635', lp: [[-1.25, 1.32, -0.72], [-1.32, 0.72, -1.25], [-0.72, 1.25, -1.32]] },
      { sym: 'F', x: 0.78, y: -0.78, z: -0.78, r: 0.38, col: '#a3e635', lp: [[1.25, -1.32, -0.72], [1.32, -0.72, -1.25], [0.72, -1.25, -1.32]] },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 4, b: 0, order: 1, dative: true }],
    noteZh: 'F⁻ 離子提供孤對電子予缺八隅體的 BF₃ 中 B 原子 (F→B)；共 32 粒價電子（3 粒來自 B，29 粒來自 4 個 F 及負電荷）。',
    noteEn: 'F⁻ donates a lone pair to electron-deficient B in BF₃ (F→B); total 32 valence e⁻.',
    venn2d: { kind: 'poly', center: 'B', centerLP: 0, charge: '−', ligs: [{ sym: 'F', order: 1, lp: 3 }, { sym: 'F', order: 1, lp: 3 }, { sym: 'F', order: 1, lp: 3 }, { sym: 'F', order: 1, lp: 3, dativeFromLigand: true }] },
  },
  CO: {
    key: 'CO', formula: 'CO', nameZh: '一氧化碳', nameEn: 'Carbon monoxide', rmm: 28.0, massType: 'rmm',
    shapeZh: '線性 (180°)', shapeEn: 'Linear (180°)', lpTotal: 2, bpTotal: 3, isDative: true,
    atoms: [
      { sym: 'C', x: -0.60, y: 0, z: 0, r: 0.43, col: '#475569', lp: [[-1,0,0]] },
      { sym: 'O', x: 0.60, y: 0, z: 0, r: 0.44, col: '#ef4444', lp: [[1,0,0]] },
    ],
    bonds: [{ a: 0, b: 1, order: 3, dativeLast: true }],
    noteZh: '【延伸例題】配位共價鍵分子 (:C≡O:)：除 2 條普通共價鍵外，第 3 對共用電子由 O 提供予 C (O→C)，兩者皆達八隅體！',
    noteEn: '[Extension example] Dative covalent molecule (:C≡O:): alongside 2 normal covalent bonds, O donates a lone pair to C (O→C) so both achieve octets.',
    venn2d: { kind: 'diatomic', a: 'C', b: 'O', aKind: 'dot', bKind: 'cross', shared: 3, aLP: 1, bLP: 1, dativeFromB: true },
  },
};

// P0-2 FIX: Exact 3D atom symbols & geometry for ALL 11 polyatomic ions!
export const POLYATOMIC_IONS = {
  OH: {
    key: 'OH', sym: 'OH⁻', nameZh: '氫氧離子', nameEn: 'Hydroxide ion', charge: -1,
    atoms: [{ sym: 'O', x: -0.4, y: 0, z: 0, r: 0.45, col: '#ef4444' }, { sym: 'H', x: 0.55, y: 0, z: 0, r: 0.28, col: '#f1f5f9' }],
    bonds: [{ a: 0, b: 1, order: 1 }],
  },
  NO3: {
    key: 'NO3', sym: 'NO₃⁻', nameZh: '硝酸根離子', nameEn: 'Nitrate ion', charge: -1,
    atoms: [
      { sym: 'N', x: 0, y: 0, z: 0, r: 0.42, col: '#3b82f6' },
      { sym: 'O', x: 0, y: 1.05, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: -0.91, y: -0.52, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: 0.91, y: -0.52, z: 0, r: 0.40, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }],
    noteZh: '由 1 個 N 原子與 3 個 O 原子以共價鍵相連，整體帶 1− 電荷。',
    noteEn: '1 N atom covalently bonded to 3 O atoms, carrying an overall 1− charge.',
  },
  NO2: {
    key: 'NO2', sym: 'NO₂⁻', nameZh: '亞硝酸根離子', nameEn: 'Nitrite ion', charge: -1,
    atoms: [
      { sym: 'N', x: 0, y: 0.25, z: 0, r: 0.42, col: '#3b82f6' },
      { sym: 'O', x: -0.92, y: -0.32, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: 0.92, y: -0.32, z: 0, r: 0.40, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }],
  },
  CO3: {
    key: 'CO3', sym: 'CO₃²⁻', nameZh: '碳酸根離子', nameEn: 'Carbonate ion', charge: -2,
    atoms: [
      { sym: 'C', x: 0, y: 0, z: 0, r: 0.42, col: '#475569' },
      { sym: 'O', x: 0, y: 1.08, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: -0.93, y: -0.54, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: 0.93, y: -0.54, z: 0, r: 0.40, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }],
  },
  HCO3: {
    key: 'HCO3', sym: 'HCO₃⁻', nameZh: '碳酸氫根離子', nameEn: 'Hydrogencarbonate ion', charge: -1,
    atoms: [
      { sym: 'C', x: -0.1, y: 0, z: 0, r: 0.42, col: '#475569' },
      { sym: 'O', x: -0.1, y: 1.06, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: -1.02, y: -0.55, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'O', x: 0.86, y: -0.52, z: 0, r: 0.40, col: '#ef4444' },
      { sym: 'H', x: 1.50, y: 0.02, z: 0, r: 0.27, col: '#f1f5f9' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 3, b: 4, order: 1 }],
  },
  SO4: {
    key: 'SO4', sym: 'SO₄²⁻', nameZh: '硫酸根離子', nameEn: 'Sulphate ion', charge: -2,
    atoms: [
      { sym: 'S', x: 0, y: 0, z: 0, r: 0.48, col: '#eab308' },
      { sym: 'O', x: 0.72, y: 0.72, z: 0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: -0.72, y: -0.72, z: 0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: -0.72, y: 0.72, z: -0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: 0.72, y: -0.72, z: -0.72, r: 0.39, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }],
  },
  SO3: {
    key: 'SO3', sym: 'SO₃²⁻', nameZh: '亞硫酸根離子', nameEn: 'Sulphite ion', charge: -2,
    atoms: [
      { sym: 'S', x: 0, y: 0.32, z: 0, r: 0.48, col: '#eab308' },
      { sym: 'O', x: 0, y: -0.30, z: 1.04, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: -0.90, y: -0.30, z: -0.52, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: 0.90, y: -0.30, z: -0.52, r: 0.39, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }],
  },
  PO4: {
    key: 'PO4', sym: 'PO₄³⁻', nameZh: '磷酸根離子', nameEn: 'Phosphate ion', charge: -3,
    atoms: [
      { sym: 'P', x: 0, y: 0, z: 0, r: 0.48, col: '#f97316' },
      { sym: 'O', x: 0.72, y: 0.72, z: 0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: -0.72, y: -0.72, z: 0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: -0.72, y: 0.72, z: -0.72, r: 0.39, col: '#ef4444' },
      { sym: 'O', x: 0.72, y: -0.72, z: -0.72, r: 0.39, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }],
  },
  MnO4: {
    key: 'MnO4', sym: 'MnO₄⁻', nameZh: '高錳酸根離子 (紫)', nameEn: 'Permanganate ion (purple)', charge: -1,
    atoms: [
      { sym: 'Mn', x: 0, y: 0, z: 0, r: 0.50, col: '#a855f7' },
      { sym: 'O', x: 0.76, y: 0.76, z: 0.76, r: 0.38, col: '#ef4444' },
      { sym: 'O', x: -0.76, y: -0.76, z: 0.76, r: 0.38, col: '#ef4444' },
      { sym: 'O', x: -0.76, y: 0.76, z: -0.76, r: 0.38, col: '#ef4444' },
      { sym: 'O', x: 0.76, y: -0.76, z: -0.76, r: 0.38, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }, { a: 0, b: 3, order: 2 }, { a: 0, b: 4, order: 1 }],
  },
  Cr2O7: {
    key: 'Cr2O7', sym: 'Cr₂O₇²⁻', nameZh: '重鉻酸根離子 (橙)', nameEn: 'Dichromate ion (orange)', charge: -2,
    atoms: [
      { sym: 'O', x: 0, y: 0.42, z: 0, r: 0.35, col: '#ef4444' }, // bridging O
      { sym: 'Cr', x: -1.08, y: -0.05, z: 0, r: 0.46, col: '#f97316' },
      { sym: 'Cr', x: 1.08, y: -0.05, z: 0, r: 0.46, col: '#f97316' },
      { sym: 'O', x: -1.55, y: 0.78, z: 0.55, r: 0.34, col: '#ef4444' },
      { sym: 'O', x: -1.55, y: 0.25, z: -0.82, r: 0.34, col: '#ef4444' },
      { sym: 'O', x: -1.35, y: -0.95, z: 0.25, r: 0.34, col: '#ef4444' },
      { sym: 'O', x: 1.55, y: 0.78, z: -0.55, r: 0.34, col: '#ef4444' },
      { sym: 'O', x: 1.55, y: 0.25, z: 0.82, r: 0.34, col: '#ef4444' },
      { sym: 'O', x: 1.35, y: -0.95, z: -0.25, r: 0.34, col: '#ef4444' },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 },
      { a: 1, b: 3, order: 2 }, { a: 1, b: 4, order: 2 }, { a: 1, b: 5, order: 1 },
      { a: 2, b: 6, order: 2 }, { a: 2, b: 7, order: 2 }, { a: 2, b: 8, order: 1 },
    ],
    noteZh: '由 2 個 Cr 原子與 7 個 O 原子以共價鍵相連，水溶液呈橙色，整體帶 2− 電荷。',
    noteEn: '2 Cr atoms covalently bonded to 7 O atoms; orange in aqueous solution, carrying an overall 2− charge.',
  },
  NH4: {
    key: 'NH4', sym: 'NH₄⁺', nameZh: '銨離子', nameEn: 'Ammonium ion', charge: 1,
    atoms: [
      { sym: 'N', x: 0, y: 0, z: 0, r: 0.44, col: '#3b82f6' },
      { sym: 'H', x: 0.65, y: 0.65, z: 0.65, r: 0.28, col: '#f1f5f9' },
      { sym: 'H', x: -0.65, y: -0.65, z: 0.65, r: 0.28, col: '#f1f5f9' },
      { sym: 'H', x: -0.65, y: 0.65, z: -0.65, r: 0.28, col: '#f1f5f9' },
      { sym: 'H', x: 0.65, y: -0.65, z: -0.65, r: 0.28, col: '#f1f5f9' },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1, dative: true }],
  },
};

export const NAMING_CATIONS = [
  { key: 'Na', sym: 'Na', disp: 'Na⁺', charge: 1, nameZh: '鈉', nameEn: 'sodium', poly: false },
  { key: 'K', sym: 'K', disp: 'K⁺', charge: 1, nameZh: '鉀', nameEn: 'potassium', poly: false },
  { key: 'NH4', sym: 'NH₄', disp: 'NH₄⁺', charge: 1, nameZh: '銨', nameEn: 'ammonium', poly: true, nonMetalIonic: true },
  { key: 'Mg', sym: 'Mg', disp: 'Mg²⁺', charge: 2, nameZh: '鎂', nameEn: 'magnesium', poly: false },
  { key: 'Ca', sym: 'Ca', disp: 'Ca²⁺', charge: 2, nameZh: '鈣', nameEn: 'calcium', poly: false },
  { key: 'Fe2', sym: 'Fe', disp: 'Fe²⁺', charge: 2, nameZh: '鐵(II)', nameEn: 'iron(II)', poly: false },
  { key: 'Fe3', sym: 'Fe', disp: 'Fe³⁺', charge: 3, nameZh: '鐵(III)', nameEn: 'iron(III)', poly: false },
  { key: 'Cu2', sym: 'Cu', disp: 'Cu²⁺', charge: 2, nameZh: '銅(II)', nameEn: 'copper(II)', poly: false },
  { key: 'Al', sym: 'Al', disp: 'Al³⁺', charge: 3, nameZh: '鋁', nameEn: 'aluminium', poly: false },
];

export const NAMING_ANIONS = [
  { key: 'Cl', sym: 'Cl', disp: 'Cl⁻', charge: 1, nameZh: '氯化', nameEn: 'chloride', poly: false, suffixZh: '-ide', suffixEn: '-ide' },
  { key: 'F', sym: 'F', disp: 'F⁻', charge: 1, nameZh: '氟化', nameEn: 'fluoride', poly: false, suffixZh: '-ide', suffixEn: '-ide' },
  { key: 'O', sym: 'O', disp: 'O²⁻', charge: 2, nameZh: '氧化', nameEn: 'oxide', poly: false, suffixZh: '-ide', suffixEn: '-ide' },
  { key: 'OH', sym: 'OH', disp: 'OH⁻', charge: 1, nameZh: '氫氧化', nameEn: 'hydroxide', poly: true, ionKey: 'OH', suffixZh: '-ide (例外)', suffixEn: '-ide (exception)' },
  { key: 'NO3', sym: 'NO₃', disp: 'NO₃⁻', charge: 1, nameZh: '硝酸', nameEn: 'nitrate', poly: true, ionKey: 'NO3', suffixZh: '-ate (較多 O)', suffixEn: '-ate (more O)' },
  { key: 'NO2', sym: 'NO₂', disp: 'NO₂⁻', charge: 1, nameZh: '亞硝酸', nameEn: 'nitrite', poly: true, ionKey: 'NO2', suffixZh: '-ite (較少 O)', suffixEn: '-ite (fewer O)' },
  { key: 'HCO3', sym: 'HCO₃', disp: 'HCO₃⁻', charge: 1, nameZh: '碳酸氫', nameEn: 'hydrogencarbonate', poly: true, ionKey: 'HCO3', suffixZh: 'hydrogen-ate', suffixEn: 'hydrogen-ate' },
  { key: 'CO3', sym: 'CO₃', disp: 'CO₃²⁻', charge: 2, nameZh: '碳酸', nameEn: 'carbonate', poly: true, ionKey: 'CO3', suffixZh: '-ate', suffixEn: '-ate' },
  { key: 'SO4', sym: 'SO₄', disp: 'SO₄²⁻', charge: 2, nameZh: '硫酸', nameEn: 'sulphate', poly: true, ionKey: 'SO4', suffixZh: '-ate (較多 O)', suffixEn: '-ate (more O)' },
  { key: 'SO3', sym: 'SO₃', disp: 'SO₃²⁻', charge: 2, nameZh: '亞硫酸', nameEn: 'sulphite', poly: true, ionKey: 'SO3', suffixZh: '-ite (較少 O)', suffixEn: '-ite (fewer O)' },
  { key: 'PO4', sym: 'PO₄', disp: 'PO₄³⁻', charge: 3, nameZh: '磷酸', nameEn: 'phosphate', poly: true, ionKey: 'PO4', suffixZh: '-ate', suffixEn: '-ate' },
  { key: 'MnO4', sym: 'MnO₄', disp: 'MnO₄⁻', charge: 1, nameZh: '高錳酸', nameEn: 'permanganate (manganate(VII))', poly: true, ionKey: 'MnO4', suffixZh: '-ate', suffixEn: '-ate' },
  { key: 'Cr2O7', sym: 'Cr₂O₇', disp: 'Cr₂O₇²⁻', charge: 2, nameZh: '重鉻酸', nameEn: 'dichromate (dichromate(VI))', poly: true, ionKey: 'Cr2O7', suffixZh: '-ate', suffixEn: '-ate' },
];

export const UNSTABLE_ION_PAIRS = new Set([
  'NH4_OH', 'Al_CO3', 'Fe2_CO3', 'Fe3_CO3', 'Al_HCO3', 'Fe2_HCO3', 'Fe3_HCO3', 'Fe3_SO3', 'Fe2_MnO4', 'Fe2_Cr2O7', 'NH4_Cr2O7',
]);

export const ION_COLOURS = [
  { ion: 'Cu²⁺(aq)', zh: '淡藍／藍色（高 [Cl⁻] 時呈綠）', en: 'Pale blue / blue (green at high [Cl⁻])', col: '#38bdf8' },
  { ion: 'Fe²⁺(aq)', zh: '淡綠色', en: 'Pale green', col: '#4ade80' },
  { ion: 'Fe³⁺(aq)', zh: '黃色／棕色', en: 'Yellow / brown', col: '#d97706' },
  { ion: 'Co²⁺(aq)', zh: '粉紅色', en: 'Pink', col: '#f472b6' },
  { ion: 'Ni²⁺(aq)', zh: '綠色', en: 'Green', col: '#22c55e' },
  { ion: 'Cr³⁺(aq)', zh: '綠色', en: 'Green', col: '#10b981' },
  { ion: 'CrO₄²⁻(aq)', zh: '黃色', en: 'Yellow', col: '#facc15' },
  { ion: 'Cr₂O₇²⁻(aq)', zh: '橙色', en: 'Orange', col: '#f97316' },
  { ion: 'Mn²⁺(aq)', zh: '極淡粉紅／無色', en: 'Very pale pink / colourless', col: '#fbcfe8' },
  { ion: 'MnO₄⁻(aq)', zh: '紫色', en: 'Purple', col: '#a855f7' },
  { ion: 'K⁺(aq) / Na⁺(aq) / SO₄²⁻(aq) / Cl⁻(aq) / NO₃⁻(aq)', zh: '無色（主族／常見無色離子）', en: 'Colourless (main-group / common ions)', col: '#cbd5e1' },
];

// P0-3 & P0-4 FIX: Strictly accurate HKEAA citations!
export const ION_MIGRATION_EXPS = {
  KMnO4: {
    key: 'KMnO4', type: 'paper', chipLabel: 'KMnO₄',
    titleZh: 'KMnO₄ 濾紙離子遷移（cf. DSE 2019 1A Q2）',
    titleEn: 'KMnO₄ Filter-Paper Migration (cf. DSE 2019 1A Q2)',
    mediumZh: '稀 H₂SO₄(aq) / Na₂SO₄(aq) 電解質水溶液',
    mediumEn: 'Aqueous electrolyte (e.g. Na₂SO₄(aq) / dil. H₂SO₄(aq))',
    negIon: { label: 'MnO₄⁻', col: '#a855f7', to: 'anode' },
    posIon: { label: 'K⁺', col: '#cbd5e1', to: 'cathode' },
    obsZh: '紫色斑點 (MnO₄⁻) 移向正極 (+ 陽極，紅)；無色 K⁺ 移向負極 (− 陰極，藍)。',
    obsEn: 'Purple patch (MnO₄⁻) migrates towards the positive electrode (+ anode, red); colourless K⁺ migrates to the negative (− cathode, blue).',
    noteZh: 'DSE 2019 1A Q2 核心考點：必須用含流動離子的水溶液濕潤濾紙才可導電！乙醇屬共價分子液體，無流動離子，改用乙醇後零遷移。',
    noteEn: 'DSE 2019 1A Q2 concept: an aqueous electrolyte supplying mobile ions is required. Ethanol is molecular with NO mobile ions → zero migration.',
  },
  FeK3FeCN6: {
    key: 'FeK3FeCN6', type: 'paper', chipLabel: 'Fe²⁺+Fe(CN)₆³⁻',
    titleZh: 'FeSO₄ + K₃Fe(CN)₆ 濾紙實驗（DSE 2016 1B Q2 真題！）',
    titleEn: 'FeSO₄ + K₃Fe(CN)₆ Filter Paper (DSE 2016 1B Q2!)',
    mediumZh: 'K₂SO₄(aq) 硫酸鉀水溶液（提供流動離子）',
    mediumEn: 'K₂SO₄(aq) electrolyte (supplies mobile ions)',
    posIon: { label: 'Fe²⁺', col: '#4ade80', to: 'cathode', startX: -1.6 },
    negIon: { label: 'Fe(CN)₆³⁻', col: '#facc15', to: 'anode', startX: 1.6 },
    obsZh: '淡綠色 Fe²⁺ 由正極 (+) 移向負極 (−)，黃色 Fe(CN)₆³⁻ 由負極移向正極，兩者在濾紙中央相遇生成深藍色沉澱！反接電源則無藍色出現。',
    obsEn: 'Pale green Fe²⁺ migrates from (+) towards (−), while yellow Fe(CN)₆³⁻ migrates from (−) towards (+), meeting near the centre to form a blue precipitate! Reversing polarity prevents the blue band.',
    noteZh: '正宗 DSE 2016 1B Q2 考點：K₂SO₄(aq) 提供流動離子（切勿寫「提供自由電子」！）；Fe²⁺(aq) 顏色必須寫「淡綠色 (pale green)」。',
    noteEn: 'Authentic DSE 2016 1B Q2: K₂SO₄(aq) provides mobile ions (NOT free electrons!); Fe²⁺(aq) is pale green.',
  },
  CuCr2O7: {
    key: 'CuCr2O7', type: 'utube', chipLabel: 'CuCr₂O₇',
    titleZh: 'CuCr₂O₇ U 形管凝膠實驗（教科書經典示範）',
    titleEn: 'CuCr₂O₇ U-Tube Gel Experiment (Textbook Demo)',
    mediumZh: '稀 H₂SO₄(aq) / 瓊脂凝膠（減慢擴散混合）',
    mediumEn: 'Agar gel + dil. H₂SO₄(aq) (slows diffusion/mixing)',
    posIon: { label: 'Cu²⁺', col: '#38bdf8', to: 'cathode' },
    negIon: { label: 'Cr₂O₇²⁻', col: '#f97316', to: 'anode' },
    obsZh: '藍綠色混合凝膠中，藍色 Cu²⁺(aq) 向負極 (− 陰極，藍) 移動，橙色 Cr₂O₇²⁻(aq) 向正極 (+ 陽極，紅) 移動，兩端顏色清晰分離。',
    obsEn: 'From the green gel at the bend, blue Cu²⁺(aq) migrates up to the negative electrode (−, blue) and orange Cr₂O₇²⁻(aq) rises to the positive electrode (+, red).',
    noteZh: '註：此為經典教科書示範（非 DSE 2021 真題）；另相關有色離子遷移真題可見 DSE 2023 1A Q5 (79%)。',
    noteEn: 'Note: classic textbook demonstration (NOT a DSE 2021 exam item). Related live MCQ: DSE 2023 1A Q5 (79%).',
  },
  Cr2SO43: {
    key: 'Cr2SO43', type: 'paper', chipLabel: 'Cr₂(SO₄)₃',
    titleZh: 'Cr₂(SO₄)₃ 濾紙離子遷移（延伸示範）',
    titleEn: 'Cr₂(SO₄)₃ Filter-Paper Migration (Demo)',
    mediumZh: 'Na₂SO₄(aq) 電解質水溶液',
    mediumEn: 'Na₂SO₄(aq) aqueous electrolyte',
    posIon: { label: 'Cr³⁺', col: '#10b981', to: 'cathode' },
    negIon: { label: 'SO₄²⁻', col: '#cbd5e1', to: 'anode' },
    obsZh: '綠色 Cr³⁺(aq) 陽離子移向負極 (− 陰極，藍)；無色 SO₄²⁻ 移向正極 (+ 陽極，紅)。',
    obsEn: 'Green Cr³⁺(aq) cations migrate towards the negative electrode (−, blue); colourless SO₄²⁻ moves towards (+, red).',
    noteZh: '可切換「乙醇」測試非電解質情況（無流動離子 → 不導電、無遷移）。',
    noteEn: 'Toggle ethanol mode to verify non-electrolyte behaviour (zero mobile ions → zero migration).',
  },
};

// P1-9 FIX: CH₃COOH now includes ALL 4 H atoms including hydroxyl H on O(3)!
export const RMM_CASES = [
  {
    key: 'N2', formula: 'N₂', nameZh: '氮氣', nameEn: 'Nitrogen gas',
    kind: 'rmm', value: 28.0, calc: '2 × 14.0 = 28.0',
    noteZh: '雙原子共價分子 → 相對分子質量 (RMM) = 28.0（無單位！切勿誤寫 14.0！）。',
    noteEn: 'Diatomic covalent molecule → RMM = 28.0 (unitless! NOT 14.0!).',
    atoms: [
      { sym: 'N', x: -0.66, y: 0, z: 0, r: 0.42, col: '#3b82f6' },
      { sym: 'N', x: 0.66, y: 0, z: 0, r: 0.42, col: '#3b82f6' },
    ],
    bonds: [{ a: 0, b: 1, order: 3 }],
  },
  {
    key: 'SO3', formula: 'SO₃', nameZh: '三氧化硫', nameEn: 'Sulphur trioxide',
    kind: 'rmm', value: 80.1, calc: '32.1 + 3×16.0 = 80.1',
    noteZh: '簡單共價分子 → 可用「相對分子質量 (RMM)」或「式量」= 80.1（無單位，切勿寫 80.1 g！）。',
    noteEn: 'Simple covalent molecule → both RMM and formula mass = 80.1 (unitless — never write 80.1 g!).',
    atoms: [
      { sym: 'S', x: 0, y: 0, z: 0, r: 0.46, col: '#facc15' },
      { sym: 'O', x: 0, y: 1.12, z: 0, r: 0.36, col: '#ef4444' },
      { sym: 'O', x: -0.97, y: -0.56, z: 0, r: 0.36, col: '#ef4444' },
      { sym: 'O', x: 0.97, y: -0.56, z: 0, r: 0.36, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }, { a: 0, b: 3, order: 2 }],
  },
  {
    key: 'CH3COOH', formula: 'CH₃COOH', nameZh: '乙酸（醋酸）', nameEn: 'Ethanoic acid',
    kind: 'rmm', value: 60.0, calc: '2×12.0 + 4×1.0 + 2×16.0 = 60.0',
    noteZh: '簡單分子物質 → 相對分子質量 (RMM) = 60.0（無單位！注意共含 4 粒 H，包括 −OH 的 H）。',
    noteEn: 'Simple molecular → Relative molecular mass (RMM) = 60.0 (unitless! All 4 H atoms included, incl. −OH).',
    atoms: [
      { sym: 'C', x: -0.95, y: 0.05, z: 0, r: 0.40, col: '#475569' },
      { sym: 'C', x: 0.50, y: 0.05, z: 0, r: 0.40, col: '#475569' },
      { sym: 'O', x: 1.05, y: 1.12, z: 0, r: 0.38, col: '#ef4444' },
      { sym: 'O', x: 1.25, y: -1.00, z: 0, r: 0.38, col: '#ef4444' },
      { sym: 'H', x: -1.35, y: 1.02, z: 0.25, r: 0.26, col: '#f1f5f9' },
      { sym: 'H', x: -1.35, y: -0.50, z: 0.85, r: 0.26, col: '#f1f5f9' },
      { sym: 'H', x: -1.35, y: -0.45, z: -0.86, r: 0.26, col: '#f1f5f9' },
      { sym: 'H', x: 2.18, y: -0.78, z: 0, r: 0.26, col: '#f1f5f9' }, // hydroxyl H!
    ],
    bonds: [
      { a: 0, b: 1, order: 1 }, { a: 1, b: 2, order: 2 }, { a: 1, b: 3, order: 1 },
      { a: 0, b: 4, order: 1 }, { a: 0, b: 5, order: 1 }, { a: 0, b: 6, order: 1 }, { a: 3, b: 7, order: 1 },
    ],
  },
  {
    key: 'MgCl2', formula: 'MgCl₂', nameZh: '氯化鎂', nameEn: 'Magnesium chloride',
    kind: 'formula', value: 95.3, calc: '24.3 + 2×35.5 = 95.3',
    noteZh: '離子化合物 → 式量 (Formula mass) = 95.3（無單位，非「分子」）。',
    noteEn: 'Ionic compound → Formula mass = 95.3 (unitless; giant ionic, NOT molecular).',
    ratio: { cat: 'Mg²⁺', an: 'Cl⁻', catN: 1, anN: 2 },
  },
  {
    key: 'Al2SO43', formula: 'Al₂(SO₄)₃', nameZh: '硫酸鋁', nameEn: 'Aluminium sulphate',
    kind: 'formula', value: 342.3, calc: '2×27.0 + 3×(32.1 + 4×16.0) = 342.3',
    noteZh: '離子化合物 → 式量 (Formula mass) = 342.3（無單位；注意括號外 ×3）。',
    noteEn: 'Ionic compound → Formula mass = 342.3 (unitless; multiply bracketed SO₄²⁻ by 3).',
    ratio: { cat: 'Al³⁺', an: 'SO₄²⁻', catN: 2, anN: 3 },
  },
  {
    key: 'SO4', formula: 'SO₄²⁻', nameZh: '硫酸根離子', nameEn: 'Sulphate ion',
    kind: 'formula', value: 96.1, calc: '32.1 + 4×16.0 = 96.1',
    noteZh: '多原子陰離子 → 式量 = 96.1（無單位；電子質量僅 ~1/1837 可忽略，2− 電荷不改變式量！）。',
    noteEn: 'Polyatomic anion → Formula mass = 96.1 (unitless; electron mass ≈ 1/1837 is negligible so 2− charge does NOT change mass!).',
    atoms: [
      { sym: 'S', x: 0, y: 0, z: 0, r: 0.48, col: '#facc15' },
      { sym: 'O', x: 0.80, y: 0.80, z: 0.80, r: 0.36, col: '#ef4444' },
      { sym: 'O', x: -0.80, y: -0.80, z: 0.80, r: 0.36, col: '#ef4444' },
      { sym: 'O', x: -0.80, y: 0.80, z: -0.80, r: 0.36, col: '#ef4444' },
      { sym: 'O', x: 0.80, y: -0.80, z: -0.80, r: 0.36, col: '#ef4444' },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }],
  },
  {
    key: 'CuNO32_3H2O', formula: 'Cu(NO₃)₂·3H₂O', nameZh: '三水合硝酸銅(II)', nameEn: 'Copper(II) nitrate-3-water',
    kind: 'formula', value: 241.5, calc: '63.5 + 2×(14.0 + 3×16.0) + 3×18.0 = 241.5',
    noteZh: '含結晶水離子化合物 → 式量 = 241.5（無單位；切記「·」代表相加而非相乘！）。',
    noteEn: 'Hydrated ionic compound → Formula mass = 241.5 (unitless; dot "·" means ADD 3×H₂O, NOT multiply!).',
    ratio: { cat: 'Cu²⁺', an: 'NO₃⁻', catN: 1, anN: 2, waters: 3 },
  },
];

// All temperatures are numeric IEEE-754 (mpC / bpC) — NEVER parsed from display strings (Rule 1)!
export const STRUCTURES = {
  NaCl: {
    key: 'NaCl', type: 'GI', formula: 'NaCl', nameZh: '氯化鈉', nameEn: 'Sodium chloride',
    mpC: 801, bpC: 1413, solidBondSticksAllowed: false,
    coordination: '6:6', unitCellLabel: 'Cubic ionic lattice (6:6)', unitCellLabelZh: '立方離子晶格（6:6 配位）',
    condSolid: false, condMolten: true, condAq: true, solubleWater: true,
    bondZh: '強離子鍵（異號離子間靜電引力）', bondEn: 'Strong ionic bonds (electrostatic attraction)',
    coordZh: '規則立方交替離子晶格，配位數 6:6（每個 Na⁺ 被 6 個 Cl⁻ 包圍，每個 Cl⁻ 亦被 6 個 Na⁺ 包圍；最簡化學式為 NaCl）。切勿在離子之間畫實線共價棒！',
    coordEn: 'Regular alternating cubic ionic lattice, 6:6 coordination (each Na⁺ surrounded by 6 Cl⁻ and vice versa; formula NaCl). NO solid covalent sticks between ions!',
    dseCite: 'DSE 2019 1B Q2 (NaCl 6:6 ionic lattice)',
    dseCiteZh: 'DSE 2019 1B Q2（NaCl 6:6 立方離子晶格）',
    propZh: '高熔點、硬而脆（外力滑移令同號離子對齊排斥裂開）；固態不導電，熔融或水溶液含自由流動離子故導電。',
    propEn: 'High m.p., hard & brittle (shearing aligns like charges → repulsion); conducts when molten or aqueous via mobile ions.',
    solWaterZh: '易溶於水（離子—水引力克服晶格離子鍵；註：並非所有離子化合物皆溶，如 BaSO₄、AgCl、CaCO₃ 不溶）',
    solWaterEn: 'Soluble in water (Note: not all ionic compounds dissolve — e.g. BaSO₄, AgCl, CaCO₃ are insoluble)',
    solOrgZh: '通常不溶於非極性有機溶劑（如庚烷、CCl₄）',
    solOrgEn: 'Usually insoluble in non-polar organic solvents (e.g. heptane, CCl₄)',
    useZh: '食鹽、防腐、工業氯鹼法製備 NaOH / Cl₂ / H₂',
    useEn: 'Table salt, preservation, chlor-alkali manufacture of NaOH / Cl₂ / H₂',
  },
  CsCl: {
    key: 'CsCl', type: 'GI', formula: 'CsCl', nameZh: '氯化銫', nameEn: 'Caesium chloride',
    mpC: 645, bpC: 1297, solidBondSticksAllowed: false,
    coordination: '8:8', unitCellLabel: 'Cubic ionic lattice (8:8, 1:1 ratio)', unitCellLabelZh: '立方離子晶格（8:8 配位，1:1 比例）',
    condSolid: false, condMolten: true, condAq: true, solubleWater: true,
    bondZh: '強離子鍵（異號離子間靜電引力）', bondEn: 'Strong ionic bonds (electrostatic attraction)',
    coordZh: '規則立方離子晶格，配位數 8:8（每個 Cs⁺ 被 8 個位於立方體頂點的 Cl⁻ 包圍，每個 Cl⁻ 亦被 8 個 Cs⁺ 包圍 → 1:1 比例，化學式為 CsCl 而非 CsCl₈；切勿畫共價實棒！）。',
    coordEn: 'Regular cubic ionic lattice, 8:8 coordination (each Cs⁺ surrounded by 8 corner Cl⁻ and vice versa → 1:1 ratio, formula CsCl, NOT CsCl₈; NO covalent sticks!).',
    dseCite: 'DSE 2013 1B Q8 (8:8 lattice & brittleness)',
    dseCiteZh: 'DSE 2013 1B Q8（8:8 晶格與脆性）',
    propZh: '高熔點、硬而脆（外力滑移令同號離子對齊產生強靜電排斥裂開）；熔融或水溶液含自由流動離子。',
    propEn: 'High m.p., hard & brittle (shearing aligns like charges → strong electrostatic repulsion → cleavage); mobile ions when molten/aq.',
    solWaterZh: '易溶於水（形成自由移動的 Cs⁺(aq) 與 Cl⁻(aq)）',
    solWaterEn: 'Soluble in water (forms mobile Cs⁺(aq) and Cl⁻(aq))',
    solOrgZh: '通常不溶於非極性有機溶劑（如庚烷、CCl₄）',
    solOrgEn: 'Usually insoluble in non-polar organic solvents (e.g. heptane, CCl₄)',
    useZh: 'HKDSE 典型 8:8 立方離子晶格對比例子（與 6:6 NaCl 比較；最簡式為 CsCl 非 CsCl₈）',
    useEn: 'Classic HKDSE 8:8 ionic lattice comparison model (ratio 1:1 → CsCl, NOT CsCl₈)',
  },
  Cu: {
    key: 'Cu', type: 'GM', formula: 'Cu', nameZh: '銅', nameEn: 'Copper',
    mpC: 1085, bpC: 2562, solidBondSticksAllowed: false,
    coordination: 'Close-packed', unitCellLabel: 'Schematic 2-layer metallic slab (net charge = 0)', unitCellLabelZh: '電中性雙層金屬切片示意（淨電荷 = 0）',
    condSolid: true, condMolten: true, condAq: false, solubleWater: false,
    bondZh: '強金屬鍵（正金屬離子與離域電子海間靜電引力）', bondEn: 'Strong metallic bonds (electrostatic attraction between cations & delocalised e⁻)',
    coordZh: '規則排列的正金屬離子晶格，被自由移動的離域電子海包圍（此 3D 模型為電中性雙層金屬切片示意：16 Cu²⁺ + 32 離域 e⁻）。',
    coordEn: 'Regular lattice of positive metal ions surrounded by a sea of delocalised electrons (schematic neutral 2-layer slab: 16 Cu²⁺ + 32 delocalised e⁻).',
    dseCite: 'DSE 2025 1B Q1 (malleability — layers slide without breaking metallic bonds)',
    dseCiteZh: 'DSE 2025 1B Q1（延展性 — 離子層滑移而不斷裂金屬鍵）',
    propZh: '良好導電導熱（離域電子）、延展性極佳（受敲打時離子層滑移而不斷裂非方向性金屬鍵）。',
    propEn: 'Good conductor (delocalised e⁻) and malleable/ductile (layers slide without breaking non-directional metallic bonds).',
    solWaterZh: '不溶（活潑金屬如 Na / K 是與水反應，非單純溶解）',
    solWaterEn: 'Insoluble (reactive metals like Na / K REACT with water, not dissolve)',
    solOrgZh: '不溶於有機溶劑',
    solOrgEn: 'Insoluble in organic solvents',
    useZh: 'Cu：電線（高導電、具延性）；W：燈泡鎢絲（m.p. 3410°C）；Al：汽水罐、機身、高壓電纜',
    useEn: 'Cu: electric wires; W: bulb filaments (3410°C); Al: cans, aircraft bodies, overhead cables',
  },
  diamond: {
    key: 'diamond', type: 'GC', formula: 'C', nameZh: '金剛石', nameEn: 'Diamond',
    mpC: 3550, bpC: 4827, solidBondSticksAllowed: true,
    coordination: '4', unitCellLabel: 'Tetrahedral 3D Network', unitCellLabelZh: '四面體 3D 網狀結構',
    condSolid: false, condMolten: false, condAq: false, solubleWater: false,
    bondZh: '強共價鍵（遍佈整個 3D 網絡）', bondEn: 'Strong covalent bonds throughout 3D network',
    coordZh: '每個 C 與 4 個鄰近 C 以四面體強共價鍵連成 3D 網狀結構（繪圖須展示不少於 4 個四面體單元）；受敲擊時外力經整個 3D 共價鍵網絡分散 → 極堅硬；無離域電子 → 絕緣體。',
    coordEn: 'Each C bonds tetrahedrally to 4 neighbouring C atoms in a 3D network (draw ≥ 4 tetrahedral units); impact force disperses across the 3D covalent network → extremely hard; no delocalised electrons → insulator.',
    dseCite: 'DSE 2024 1B Q1 (4 covalent bonds per C vs 3 in graphite)',
    dseCiteZh: 'DSE 2024 1B Q1（每 C 連 4 鍵 vs 石墨 3 鍵）',
    propZh: '極硬（用於切割鑽頭）、高熔點、不溶於水、不導電（無離域電子亦無流動離子）。',
    propEn: 'Extremely hard, very high m.p., insoluble, non-conductor (no delocalised electrons or mobile ions).',
    solWaterZh: '不溶（溶劑無法破壞龐大 3D 強共價鍵網絡）',
    solWaterEn: 'Insoluble (solvents cannot break the 3D covalent network)',
    solOrgZh: '不溶於所有有機溶劑',
    solOrgEn: 'Insoluble in all organic solvents',
    useZh: '鑽頭、玻璃切割器、珠寶（工業上常用 SiC 作較便宜替代）',
    useEn: 'Drill bits, glass cutters, jewellery (SiC is a cheaper industrial substitute)',
  },
  graphite: {
    key: 'graphite', type: 'GC', formula: 'C', nameZh: '石墨', nameEn: 'Graphite',
    mpC: 3652, bpC: 4827, solidBondSticksAllowed: true, sublimes1Atm: true,
    coordination: '3', unitCellLabel: 'Hexagonal layered network', unitCellLabelZh: '平面六角形層狀網絡',
    condSolid: true, condMolten: false, condAq: false, solubleWater: false,
    bondZh: '層內強共價鍵 ＋ 層間微弱范德華力', bondEn: "Strong covalent bonds in layers + weak van der Waals' forces between layers",
    coordZh: '平面六角形層狀結構（每個 C 只連 3 個鄰近 C）；第 4 粒最外層電子成為沿層自由移動的離域電子 (delocalised electrons) → 固態導電；層間僅靠微弱范德華力相連 → 軟滑易剝落。',
    coordEn: "Flat hexagonal layers (each C bonds to 3 C); 4th outermost e⁻ is a delocalised electron moving along layers (conducts); layers held by weak van der Waals' forces (soft & slippery).",
    dseCite: 'DSE 2014 1B Q1 & 2024 1B Q1 (must write "delocalised electrons"!)',
    dseCiteZh: 'DSE 2014 1B Q1 及 2024 1B Q1（必寫「離域電子」！）',
    propZh: '層內極強（高熔點），層間范德華力微弱易滑動（作潤滑劑／鉛筆芯）；含離域電子可導電。',
    propEn: "High m.p. yet soft/slippery (weak van der Waals' forces between layers); conducts via delocalised electrons.",
    solWaterZh: '不溶（層內共價鍵極強）',
    solWaterEn: 'Insoluble in water (strong covalent bonds within layers)',
    solOrgZh: '不溶於有機溶劑（層間范德華力強於與庚烷分子間之引力）',
    solOrgEn: "Insoluble in organic solvents (interlayer van der Waals' forces exceed solvent attraction)",
    useZh: '電極（導電、惰性、耐高溫）、固體潤滑劑、鉛筆芯（不可作電線：不具延性且易碎）',
    useEn: 'Electrodes, solid lubricant, pencil lead (NOT electric wires: brittle / not ductile)',
  },
  SiO2: {
    key: 'SiO2', type: 'GC', formula: 'SiO₂', nameZh: '石英（二氧化矽）', nameEn: 'Quartz (Silicon(IV) oxide)',
    mpC: 1713, bpC: 2950, solidBondSticksAllowed: true,
    coordination: '4:2', unitCellLabel: 'Tetrahedral [SiO₄] Network', unitCellLabelZh: '四面體 [SiO₄] 網狀結構',
    condSolid: false, condMolten: false, condAq: false, solubleWater: false,
    bondZh: '強 Si–O 共價鍵（3D 巨型網狀）', bondEn: 'Strong Si–O covalent bonds (3D giant network)',
    coordZh: '每個 Si 連 4 個 O，每個 O 連 2 個 Si → 最簡比例 1:2（絕無獨立 SiO₂ 分子！）。外力經整個 3D 強 Si–O 共價鍵網絡分散 → 非常堅硬。',
    coordEn: 'Each Si bonds to 4 O and each O bonds to 2 Si → simplest ratio 1:2 (NOT discrete SiO₂ molecules!). Impact force disperses through the strong 3D Si–O covalent network → very hard.',
    dseCite: 'DSE 2020 1A Q2 (68%) & 2021 1B Q3',
    dseCiteZh: 'DSE 2020 1A Q2 (68%) 及 2021 1B Q3',
    propZh: '熔點極高（1713°C；沸點 2950°C）、堅硬、不溶於水、不導電。',
    propEn: 'Very high m.p. (1713°C; b.p. 2950°C), hard, insoluble in water, non-conductor.',
    solWaterZh: '不溶（但可與熱濃 NaOH(aq) 緩慢反應生成 Na₂SiO₃）',
    solWaterEn: 'Insoluble in water (reacts slowly with hot conc. NaOH(aq) to form Na₂SiO₃)',
    solOrgZh: '不溶於有機溶劑',
    solOrgEn: 'Insoluble in organic solvents',
    useZh: '玻璃、砂紙、光導纖維、高溫耐火材料（熔爐內襯）',
    useEn: 'Glass, sandpaper, optical fibres, refractory furnace linings',
  },
  I2: {
    key: 'I2', type: 'SM', formula: 'I₂', nameZh: '碘', nameEn: 'Iodine',
    mpC: 114, bpC: 184, solidBondSticksAllowed: false,
    coordination: 'diatomic', unitCellLabel: '8-molecule simple molecular schematic', unitCellLabelZh: '8 分子簡單分子晶格示意',
    condSolid: false, condMolten: false, condAq: false, solubleWater: 'slight',
    bondZh: "分子內 I–I 共價鍵；分子間微弱范德華力", bondEn: "Intramolecular I–I covalent; weak intermolecular van der Waals' forces",
    coordZh: "固體碘 I₂(s) 常溫為「黑色」具金屬光澤晶體，質地易碎（受敲擊或加熱時只需克服分子間弱范德華力，分子內強 I–I 共價鍵完好不斷！）；受熱產生「紫色」蒸氣。",
    coordEn: "Solid I₂(s) is a BLACK lustrous solid at r.t.p., brittle on impact (striking or heating only overcomes weak intermolecular van der Waals' forces while strong I–I covalent bonds stay intact!); produces PURPLE vapour when heated.",
    dseCite: 'HKDSE 核心考點：固體 I₂(s) 黑色晶體 vs 紫色蒸氣',
    dseCiteZh: 'HKDSE 核心考點：固體 I₂(s) 黑色晶體 vs 紫色蒸氣',
    propZh: '易昇華（m.p. 114°C、b.p. 184°C）、微溶於水（棕色溶液）、易溶於非極性溶劑（紫紅色）；不導電。',
    propEn: 'Sublimes readily (m.p. 114°C, b.p. 184°C), slightly soluble in water (brown), soluble in non-polar solvents; non-conductor.',
    solWaterZh: '微溶於水（呈棕色水溶液，並非完全不溶！）',
    solWaterEn: 'Slightly soluble in water (brown solution — NOT completely insoluble!)',
    solOrgZh: '極易溶於非極性有機溶劑（如庚烷呈紫色溶液）',
    solOrgEn: 'Very soluble in non-polar organic solvents (purple solution in heptane)',
    useZh: '消毒碘酒、檢驗澱粉（呈藍黑色）',
    useEn: 'Antiseptic iodine tincture, starch test (turns dark blue-black)',
  },
  CO2: {
    key: 'CO2', type: 'SM', formula: 'CO₂', nameZh: '乾冰（二氧化碳）', nameEn: 'Dry ice (Carbon dioxide)',
    mpC: -78.5, bpC: -56.6, solidBondSticksAllowed: false, sublimes1Atm: true,
    coordination: 'linear', unitCellLabel: '8-molecule simple molecular schematic', unitCellLabelZh: '8 分子簡單分子晶格示意',
    condSolid: false, condMolten: false, condAq: false, solubleWater: true,
    bondZh: "分子內強 C=O 雙鍵；分子間微弱范德華力", bondEn: "Strong intramolecular C=O double bonds; weak intermolecular van der Waals' forces",
    coordZh: "分子間僅以微弱范德華力相吸（圖示 8 分子簡化示意；虛線框絕非化學鍵！）。受敲擊或昇華時只需克服弱范德華力，分子內強 C=O 共價鍵完好不斷！",
    coordEn: "Discrete CO₂ molecules held solely by weak van der Waals' forces (8-molecule schematic; dashed box is NOT a bond!). Impact or sublimation only overcomes weak van der Waals' forces — strong C=O covalent bonds stay intact!",
    dseCite: 'DSE 2018 1A Q5 (80%) quartz vs dry ice hardness',
    dseCiteZh: 'DSE 2018 1A Q5 (80%) 石英與乾冰硬度比較',
    propZh: '1 atm 下直接昇華（−78.5°C；三相點 −56.6°C @ 5.1 atm）、不導電；昇華時絕不斷裂 C=O 共價鍵！',
    propEn: 'Sublimes directly at 1 atm (−78.5°C; triple pt −56.6°C @ 5.1 atm), non-conductor; NEVER breaks C=O bonds on subliming!',
    solWaterZh: '微溶於水（部分反應生成弱酸 H₂CO₃）',
    solWaterEn: 'Slightly soluble in water (partially forms weak carbonic acid H₂CO₃)',
    solOrgZh: '可溶於有機溶劑（如庚烷）',
    solOrgEn: 'Soluble in organic solvents (e.g. heptane)',
    useZh: '低溫保冷（冰皮月餅包裝，直接昇華不弄濕）、舞台煙霧效果',
    useEn: 'Cold packaging (sublimes directly without leaving liquid), stage fog effects',
  },
};

// Pure numeric deduction cases — NO string regex parsing! (11 cases covering all classic & exception paths)
export const DEDUCE_CASES = [
  { key: 'NaCl', chipZh: 'NaCl', chipEn: 'NaCl', nameZh: '氯化鈉 NaCl', nameEn: 'Sodium chloride (NaCl)', mpC: 801, bpC: 1413, solidCond: false, moltenCond: true, aqCond: true, solWater: true, isMetal: false, expect: 'GI', specimen: 'NaCl' },
  { key: 'SiC', chipZh: 'SiC', chipEn: 'SiC', nameZh: '碳化矽 SiC（工業金剛石替代）', nameEn: 'Silicon carbide (SiC)', mpC: 2730, bpC: null, decomposes: true, solidCond: false, moltenCond: false, aqCond: false, solWater: false, isMetal: false, expect: 'GC', specimen: 'diamond', noteZh: '極高熔點 (2730°C，高溫分解) 且固／熔融態皆不導電 → 巨型共價結構！', noteEn: 'Very high m.p. (2730°C, decomposes), non-conductor solid & molten → Giant covalent structure!' },
  { key: 'SiO2', chipZh: 'SiO₂', chipEn: 'SiO₂', nameZh: '石英 SiO₂ (1713°C / b.p. 2950°C)', nameEn: 'Quartz SiO₂ (m.p. 1713°C / b.p. 2950°C)', mpC: 1713, bpC: 2950, solidCond: false, moltenCond: false, aqCond: false, solWater: false, isMetal: false, expect: 'GC', specimen: 'SiO2', noteZh: '注意：2950°C 為 SiO₂ 沸點（非熔點筆誤），熔點約 1670–1713°C。', noteEn: 'Note: 2950°C is the boiling point of SiO₂ (m.p. ≈ 1670–1713°C).' },
  { key: 'Cu', chipZh: 'Cu', chipEn: 'Cu', nameZh: '銅 Cu', nameEn: 'Copper (Cu)', mpC: 1085, bpC: 2562, solidCond: true, moltenCond: true, aqCond: false, solWater: false, isMetal: true, expect: 'GM', specimen: 'Cu' },
  { key: 'Al', chipZh: '未知物 Q (Al)', chipEn: 'Unknown Q (Al)', nameZh: '鋁 Al（未知物 Q）', nameEn: 'Aluminium Al (Unknown Q)', mpC: 660, bpC: 2470, solidCond: true, moltenCond: true, aqCond: false, solWater: false, isMetal: true, expect: 'GM', specimen: 'Cu', noteZh: '高熔點 (660°C) 且固態／熔融態皆導電（具延展性，非石墨）→ 巨型金屬結構！', noteEn: 'High m.p. (660°C), conducts when solid & molten (malleable, not graphite) → Giant metallic structure!' },
  { key: 'Hg', chipZh: 'Hg', chipEn: 'Hg', nameZh: '汞 Hg（例外：液態金屬！）', nameEn: 'Mercury Hg (Exception: liquid metal!)', mpC: -39, bpC: 357, solidCond: true, moltenCond: true, aqCond: false, solWater: false, isMetal: true, expect: 'GM', specimen: 'Cu', isException: 'Hg', noteZh: '高頻例外：常溫液態 (m.p. −39°C)，但固／液態均靠離域電子強導電 → 屬巨型金屬結構！', noteEn: 'Classic exception: liquid at r.t.p. (−39°C), yet conducts via delocalised e⁻ → Giant metallic structure!' },
  { key: 'graphite', chipZh: '石墨', chipEn: 'Graphite', nameZh: '石墨 Graphite（例外：導電非金屬！）', nameEn: 'Graphite (Exception: conducting non-metal!)', mpC: 3652, bpC: 4827, solidCond: true, moltenCond: false, aqCond: false, solWater: false, isMetal: false, expect: 'GC', specimen: 'graphite', isException: 'graphite', noteZh: '高頻例外：固態可導電但屬非金屬碳（非金屬！），具有離域電子 → 屬巨型共價結構（1 atm 下高溫昇華）。', noteEn: 'Classic exception: conducts electricity as a solid yet is non-metallic carbon → Giant covalent structure (sublimes at 1 atm).' },
  { key: 'hBN', chipZh: 'h-BN', chipEn: 'h-BN', sublimes1Atm: true, nameZh: '六方氮化硼 h-BN（DSE 2020 1B Q3b(iii)）', nameEn: 'Hexagonal BN (h-BN, DSE 2020 1B Q3b(iii))', mpC: 2973, bpC: 2973, solidCond: false, moltenCond: false, aqCond: false, solWater: false, isMetal: false, expect: 'GC', specimen: 'graphite', noteZh: 'DSE 2020 1B Q3(b)(iii) 考的是「類石墨層狀」六方氮化硼 h-BN（絕緣體！約 2973°C 昇華）；立方氮化硼 c-BN 才是類金剛石超硬結構。', noteEn: 'DSE 2020 1B Q3(b)(iii) tested graphite-like layered h-BN (insulator! Sublimes ≈ 2973°C). Cubic c-BN is the diamond-like polymorph.' },
  { key: 'I2', chipZh: '未知物 P (I₂)', chipEn: 'Unknown P (I₂)', nameZh: '碘 I₂（未知物 P）', nameEn: 'Iodine I₂ (Unknown P)', mpC: 114, bpC: 184, solidCond: false, moltenCond: false, aqCond: false, solWater: false, isMetal: false, expect: 'SM', specimen: 'I2', noteZh: "低熔點 (114°C) 及低沸點 (184°C)，固／液態均不導電 → 只需克服分子間弱范德華力 → 簡單分子結構！", noteEn: "Low m.p. (114°C) & b.p. (184°C), non-conductor solid & liquid → weak van der Waals' forces → Simple molecular structure!" },
  { key: 'glucose', chipZh: '葡萄糖', chipEn: 'Glucose', nameZh: '葡萄糖 / 未知物 X（DSE 2021 1A Q1）', nameEn: 'Glucose / Solid X (DSE 2021 1A Q1)', mpC: 146, bpC: null, decomposes: true, solidCond: false, moltenCond: false, aqCond: false, solWater: true, isMetal: false, expect: 'SM', specimen: 'CO2', noteZh: 'DSE 2021 1A Q1 (60%)：m.p. 146°C（受熱分解焦化，無常壓沸點）、溶於水但不導電 → 簡單分子結構（非離子！）。', noteEn: 'DSE 2021 1A Q1 (60%): m.p. 146°C (decomposes on further heating, no normal b.p.), soluble non-conductor → Simple molecular structure!' },
  { key: 'HCl', chipZh: 'HCl', chipEn: 'HCl', nameZh: '氯化氫 HCl（溶於水變導電！）', nameEn: 'Hydrogen chloride HCl (conducts in water!)', mpC: -114, bpC: -85, solidCond: false, moltenCond: false, aqCond: true, solWater: true, isMetal: false, expect: 'SM', specimen: 'CO2', isException: 'HCl', noteZh: '簡單分子物質本身無離子，但溶於水電離產生流動離子故導電（類同 DSE 2022 1B Q1(d) 之 HI(aq)）。', noteEn: 'Simple molecular HCl ionises in water to form mobile ions (cf. HI(aq) in DSE 2022 1B Q1(d)).' },
];

// P1–P8 POE Teaching Presets (Predict → Manipulate → Observe → Explain → Apply)
export const POE_PRESETS = [
  { id: 'P1', tag: 'P1 Baseline', titleZh: 'Na 原子基準', titleEn: 'Na Atom Baseline', mode: 'atoms', el: 'Na', predictZh: '預測：Na (Z=11) 電子排布及離子電荷？', predictEn: 'Predict: Na (Z=11) shells & ion charge?' },
  { id: 'P2', tag: 'P2 Contrast', titleZh: 'NaCl vs CsCl', titleEn: 'NaCl vs CsCl (6:6 vs 8:8)', mode: 'structures', struct: 'CsCl', predictZh: '預測：CsCl 每個 Cs⁺ 被 8 個 Cl⁻ 包圍，點解化學式係 CsCl 而非 CsCl₈？', predictEn: 'Predict: Each Cs⁺ is surrounded by 8 Cl⁻ — why is the formula CsCl, not CsCl₈?' },
  { id: 'P3', tag: 'P3 Misconception', titleZh: 'Pb 與 Pb²⁺ 層數', titleEn: 'Pb vs Pb²⁺ 6 Shells Trap', mode: 'atoms', el: 'Pb', predictZh: '預測：Pb 變 Pb²⁺ 會唔會少一層電子殼？', predictEn: 'Predict: Does Pb → Pb²⁺ lose an occupied shell?' },
  { id: 'P4', tag: 'P4 Boundary', titleZh: '碘固態→紫蒸氣', titleEn: 'I₂(s) Black → Purple Vapour', mode: 'structures', struct: 'I2', temp: 200, predictZh: '預測：I₂ 加熱超過 114°C／沸騰 184°C 斷乜嘢力？', predictEn: 'Predict: Which forces break on heating/boiling I₂?' },
  { id: 'P5', tag: 'P5 Reverse', titleZh: '2016 離子遷移', titleEn: 'Fe²⁺ + Fe(CN)₆³⁻ Migration', mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', predictZh: '預測：反轉正負極後中央仲會唔會變藍？', predictEn: 'Predict: If polarity reverses, does blue form?' },
  { id: 'P6', tag: 'P6 Exam App', titleZh: 'NH₄⁺ 配位共價鍵', titleEn: 'NH₄⁺ Dative Covalent Bond', mode: 'covalent', mol: 'NH4', predictZh: '預測：NH₃ 邊對電子提供予 H⁺？成形後 4 條鍵等唔等效？', predictEn: 'Predict: Which electrons does NH₃ donate to H⁺? Are all 4 bonds identical?' },
  { id: 'P7', tag: 'P7 Cross-Topic', titleZh: '石墨層狀與離域電子', titleEn: 'Graphite Layers & Delocalised e⁻', mode: 'structures', struct: 'graphite', predictZh: '預測：石墨點解又軟又導電？寫咩得分字？', predictEn: 'Predict: Exact HKEAA keyword for graphite conductivity?' },
  { id: 'P8', tag: 'P8 Overview', titleZh: '結構推斷例外', titleEn: 'Hg & Graphite Exceptions', mode: 'structures', struct: 'NaCl', showDeduce: true, predictZh: '預測：常溫液態導電體 Hg 屬咩結構？', predictEn: 'Predict: What structure does liquid conductor Hg have?' },
];

export const CLICK_QUIZ = [
  { qZh: '【點擊週期表】請點選電子排布為 2, 8, 7 的鹵素元素。', qEn: '[Click PT] Click the halogen with electronic arrangement 2, 8, 7.', ans: 'Cl', expZh: 'Cl (Z=17) 有 3 個電子層 (第 3 週期) 及 7 粒最外層電子 (第 VII 族)：2, 8, 7。', expEn: 'Cl (Z=17) has 3 shells (Period 3) and 7 outermost e⁻ (Group VII): 2, 8, 7.' },
  { qZh: '【點擊週期表】請點選位於第 3 週期的類金屬，具有巨型共價結構與半導體特性。', qEn: '[Click PT] Click the Period 3 metalloid with a giant covalent structure.', ans: 'Si', expZh: '矽 Si (Z=14) 位於第 3 週期第 IV 族，是典型類金屬與半導體。', expEn: 'Silicon Si (Z=14) is the Period 3 Group IV metalloid.' },
  { qZh: '【點擊週期表】哪一種第 2 週期元素可形成金剛石與石墨兩種同素異形體？', qEn: '[Click PT] Which Period 2 element forms both diamond and graphite?', ans: 'C', expZh: '碳 C (2, 4) 可形成四面體金剛石與平面六角層狀導電石墨。', expEn: 'Carbon C (2, 4) forms diamond and layered graphite.' },
  { qZh: '【點擊週期表】請點選形成 2+ 離子且燃燒生成高熔點白色離子固體的第 3 週期鹼土金屬。', qEn: '[Click PT] Click the Period 3 alkaline earth metal that forms a 2+ ion.', ans: 'Mg', expZh: '鎂 Mg (2, 8, 2) 屬第 II 族第 3 週期，失去 2 粒電子形成 Mg²⁺。', expEn: 'Mg (2, 8, 2) is Group II Period 3, losing 2 e⁻ to form Mg²⁺.' },
  { qZh: '【點擊週期表】請點選第 2 週期的貴氣體，最外層具穩定八隅體。', qEn: '[Click PT] Click the Period 2 noble gas with a stable octet.', ans: 'Ne', expZh: '氖 Ne (2, 8) 屬第 0 族，為單原子氣體，極不活潑。', expEn: 'Neon Ne (2, 8) is a Group 0 monatomic gas with a full octet.' },
  { qZh: '【點擊週期表】哪種第 2 週期非金屬元素以雙原子三鍵 (X≡X) 存在？', qEn: '[Click PT] Which Period 2 non-metal forms a diatomic molecule with a triple bond?', ans: 'N', expZh: '氮 N (2, 5) 共用 3 對電子形成 N≡N 三共價鍵。', expEn: 'Nitrogen N (2, 5) shares 3 pairs to form N≡N.' },
  { qZh: '【點擊週期表】請點選與 Cl₂ 反應生成白色離子晶體 NaCl 的鹼金屬。', qEn: '[Click PT] Click the alkali metal forming white ionic NaCl with Cl₂.', ans: 'Na', expZh: '鈉 Na (2, 8, 1) 失去 1 粒最外層電子轉移予 Cl 形成 Na⁺Cl⁻。', expEn: 'Sodium Na (2, 8, 1) transfers 1 e⁻ to Cl to form ionic NaCl.' },
  // P1-1 FIX: Unambiguous restriction to Group II / Z ≤ 20!
  { qZh: '【點擊週期表】請點選首 20 元素內（主族第 II 族）、擁有 4 個電子層且排布為 2, 8, 8, 2 的元素。', qEn: '[Click PT] Click the Group II element (Z ≤ 20) with 4 occupied shells (2, 8, 8, 2).', ans: 'Ca', expZh: '鈣 Ca (Z=20) 電子排布為 2, 8, 8, 2（第 4 週期第 II 族，切記非 2, 8, 10！）。', expEn: 'Calcium Ca (Z=20) has arrangement 2, 8, 8, 2 (NOT 2, 8, 10!).' },
  { qZh: '【點擊週期表】請點選「不屬於任何一族」，且其最常見同位素不含任何中子 (0 n⁰) 的元素！', qEn: '[Click PT] Click the element in NO group whose most abundant isotope has 0 neutrons!', ans: 'H', expZh: '氫 H 不屬任何一族，且最常見同位素 ¹₁H 含 1 質子、0 中子、1 電子。', expEn: 'H belongs to NO group, and ¹₁H has 1 proton, 0 neutrons, and 1 electron.' },
  { qZh: '【點擊週期表】請點選最外層只有 2 粒電子、卻屬第 0 族（雙電子組態）並用作充氣球／飛船的元素！', qEn: '[Click PT] Click the Group 0 noble gas with 2 outermost e⁻ (duplet) used in balloons/airships!', ans: 'He', expZh: '氦 He (2) 具穩定雙電子組態 (duplet)，故歸於第 0 族而非第 II 族。', expEn: 'Helium He (2) has a stable duplet → Group 0 (not Group II).' },
];

export const MCQ_QUIZ = [
  {
    qZh: '³⁵Cl 與 ³⁷Cl 兩種同位素具有相同的化學性質，原因是：',
    qEn: 'Why do isotopes ³⁵Cl and ³⁷Cl have the same chemical properties?',
    optsZh: ['質子數與中子數完全相同', '具有相同的核外電子排布（最外層電子數相同）', '相對原子質量相同', '沸點與密度相同'],
    optsEn: ['Identical proton and neutron numbers', 'Same electronic arrangement (same outermost e⁻)', 'Same relative atomic mass', 'Same boiling point and density'],
    ans: 1, expZh: '化學性質取決於最外層電子數；同位素電子數相同故具相同化學性質（中子數不同令物理性質略異）。', expEn: 'Chemical properties depend on outermost e⁻; same electronic arrangement gives the same chemical properties.'
  },
  {
    qZh: '【DSE 2016 1A Q20 · 38% 殺手題】關於 Pb 原子與 Pb²⁺ 離子，以下陳述哪些正確？(1) Pb²⁺ → Pb 是還原 (2) 兩者質子數相同 (3) 兩者已佔據電子層數相同',
    qEn: '[DSE 2016 1A Q20 · 38% Killer] About Pb atom and Pb²⁺ ion: (1) Pb²⁺ → Pb is reduction (2) Same number of protons (3) Same number of occupied electron shells.',
    optsZh: ['只有 (1) 和 (2)', '只有 (1) 和 (3)', '只有 (2) 和 (3)', '(1)、(2) 和 (3) 全正確'],
    optsEn: ['(1) and (2) only', '(1) and (3) only', '(2) and (3) only', '(1), (2) and (3)'],
    ans: 3, expZh: '47% 考生錯選 A！實況：Pb 的電子排布為 2, 8, 18, 32, 18, 4，失去最外層 2 粒電子變成 Pb²⁺（2, 8, 18, 32, 18, 2），兩者均佔據 6 層電子殼！', expEn: '47% wrongly chose A! Pb has arrangement 2, 8, 18, 32, 18, 4 and loses 2 outermost e⁻ to form Pb²⁺ (2, 8, 18, 32, 18, 2) — BOTH have 6 occupied shells!'
  },
  {
    qZh: '固體碘 I₂(s) 昇華成為 I₂(g) 時，被克服的是什麼力？',
    qEn: "When solid iodine I₂(s) sublimes to I₂(g), which forces are overcome?",
    optsZh: ['I–I 強共價鍵', "分子間微弱的范德華力 (van der Waals' forces)", '離子鍵', '金屬鍵'],
    optsEn: ['Strong I–I covalent bonds', "Weak van der Waals' forces between molecules", 'Ionic bonds', 'Metallic bonds'],
    ans: 1, expZh: '簡單分子物質熔沸／昇華時只克服分子間微弱范德華力，絕不斷裂分子內的強共價鍵！', expEn: "Simple molecular sublimation overcomes weak van der Waals' forces, NEVER covalent bonds inside I₂."
  },
  {
    qZh: '【DSE 2016 1B Q2 原理】在以 K₂SO₄(aq) 濕潤的濾紙實驗中，為何不用蒸餾水濕潤濾紙？',
    qEn: '[DSE 2016 1B Q2 Concept] Why is K₂SO₄(aq) used instead of distilled water to moisten the filter paper?',
    optsZh: ['K₂SO₄(aq) 提供自由移動的電子', 'K₂SO₄(aq) 提供可自由移動的離子以導電', 'K₂SO₄(aq) 是催化劑', 'K₂SO₄(aq) 會與 Fe²⁺ 變藍'],
    optsEn: ['K₂SO₄(aq) supplies free electrons', 'K₂SO₄(aq) supplies mobile ions to conduct electricity', 'K₂SO₄(aq) acts as a catalyst', 'K₂SO₄(aq) reacts blue with Fe²⁺'],
    ans: 1, expZh: '必寫滿分詞 K08：「提供流動離子 (mobile ions)」！切勿寫「容許電子通過」或「提供自由電子」。', expEn: 'Required keyword K08: supplies mobile ions to conduct electricity (NEVER electrons!).'
  },
  {
    qZh: '【DSE 2019 1A Q2 · 68%】把有色晶體置於以「乙醇 (ethanol)」濕潤的濾紙中央並接通直流電，會觀察到什麼？',
    qEn: '[DSE 2019 1A Q2 · 68%] What happens when a coloured ionic crystal sits on filter paper moistened with ETHANOL under DC supply?',
    optsZh: ['紫色斑點移向正極 (+)', '橙色斑點移向負極 (−)', '沒有明顯的顏色遷移', '濾紙立即沸騰'],
    optsEn: ['Purple patch migrates to (+)', 'Orange patch migrates to (−)', 'No observable migration of coloured ions', 'Filter paper boils instantly'],
    ans: 2, expZh: '乙醇屬共價分子液體，不含可自由移動離子，無法導電形成離子遷移。', expEn: 'Ethanol consists of neutral molecules with NO mobile ions, so it does not conduct electricity.'
  },
  {
    qZh: '【DSE 2013 1B Q8】在氯化銫 (CsCl) 與氯化鈉 (NaCl) 晶格中，陽離子周圍分別有幾多個 Cl⁻？',
    qEn: '[DSE 2013 1B Q8] In CsCl and NaCl lattices, how many Cl⁻ ions surround each cation?',
    optsZh: ['CsCl: 8；NaCl: 6（最簡化學式均為 1:1）', 'CsCl: 6；NaCl: 8', '兩者皆為 4', '兩者皆為 12'],
    optsEn: ['CsCl: 8; NaCl: 6 (simplest ratio is 1:1 in both)', 'CsCl: 6; NaCl: 8', 'Both 4', 'Both 12'],
    ans: 0, expZh: 'CsCl 為 8:8 立方離子晶格（每個 Cl⁻ 亦被 8 個 Cs⁺ 包圍 → 1:1）；NaCl 為 6:6 立方離子晶格（最簡式 NaCl）。', expEn: 'CsCl is an 8:8 cubic ionic lattice (each Cl⁻ is also surrounded by 8 Cs⁺ → 1:1); NaCl is a 6:6 cubic ionic lattice (formula NaCl).'
  },
  {
    qZh: '為何固態 NaCl 不導電，而熔融 NaCl(l) 可以導電？',
    qEn: 'Why does solid NaCl not conduct electricity, whereas molten NaCl(l) does?',
    optsZh: ['熔融時產生離域電子', '固態離子固定不能自由移動；熔融時含自由移動離子', 'NaCl(s) 是簡單分子', '熔融時 Cl⁻ 變為 Cl 原子'],
    optsEn: ['Delocalised electrons form on melting', 'Ions are fixed in solid, but mobile in molten state', 'NaCl(s) is simple molecular', 'Cl⁻ turns into Cl atoms'],
    ans: 1, expZh: 'DSE 關鍵詞：固態離子被強離子鍵固定不能移動；熔融或水溶液時有可自由移動離子 (mobile ions)。', expEn: 'Solid: ions fixed in lattice; molten/aqueous: mobile ions carry charge.'
  },
  {
    qZh: '關於銨離子 NH₄⁺ 的成鍵，哪項描述正確？',
    qEn: 'Which statement correctly describes the bonding in NH₄⁺?',
    optsZh: ['3 條普通共價鍵＋1 條由 N 提供孤對電子予 H⁺ 的配位共價鍵，成形後 4 鍵等效', '含 1 條離子鍵與 3 條共價鍵', 'H⁺ 提供孤對電子予 N', '成形後第 4 條鍵特別弱'],
    optsEn: ['3 covalent + 1 dative bond (N→H⁺); all 4 become identical', '1 ionic + 3 covalent bonds', 'H⁺ donates a lone pair to N', 'The 4th bond remains weaker'],
    ans: 0, expZh: 'N→H⁺ 形成配位共價鍵後，4 條 N–H 鍵鍵長與鍵能完全相同。', expEn: 'Once N→H⁺ forms, all 4 N–H bonds are indistinguishable and identical.'
  },
  {
    qZh: '石墨屬巨型共價結構卻質軟且導電，原因是：',
    qEn: 'Graphite is giant covalent yet soft and conducts electricity because:',
    optsZh: ['層間范德華力弱，且含離域電子 (delocalised electrons)', '含可自由移動的離子', '石墨由細小分子組成', '層內共價鍵非常弱'],
    optsEn: ["Weak van der Waals' forces between layers & delocalised electrons", 'Contains mobile ions', 'Made of small discrete molecules', 'Weak covalent bonds within layers'],
    ans: 0, expZh: '必寫滿分詞：層間微弱范德華力＋「離域電子 (delocalised electrons)」（DSE 2024 1B Q1）。', expEn: "Weak interlayer van der Waals' forces + delocalised electrons (NOT mobile electrons)."
  },
  {
    qZh: '【DSE 2015 1A Q15 · 60%】判斷陳述：「所有原子都含有質子、中子和電子。」',
    qEn: '[DSE 2015 1A Q15 · 60%] Is "All atoms consist of protons, neutrons and electrons" true?',
    optsZh: ['正確', '錯誤 — 最常見的氫原子 ¹₁H 不含中子', '錯誤 — 氦原子沒有電子', '錯誤 — 碳原子沒有質子'],
    optsEn: ['True', 'False — ¹₁H (protium) has NO neutrons', 'False — He has no electrons', 'False — C has no protons'],
    ans: 1, expZh: '¹₁H (氕) 含 1 質子、0 中子、1 電子，故陳述不正確！', expEn: '¹₁H has 1 proton, 0 neutrons, and 1 electron.'
  },
  {
    qZh: '關於第 VII 族鹵素 (F₂, Cl₂, Br₂, I₂) 的描述，哪項正確？',
    qEn: 'Which statement about Group VII halogens is CORRECT?',
    optsZh: ['固體碘 I₂(s) 為紫色固體，活潑性遞增', '固體碘 I₂(s) 為黑色固體（蒸氣紫色），活潑性由上至下遞減', '溴 Br₂ 為黃綠色氣體', '鹵素熔點由上至下遞減'], // trap distractor
    optsEn: ['I₂(s) is purple; reactivity increases down group', 'I₂(s) is BLACK solid (purple vapour); reactivity decreases down group', 'Br₂ is a yellowish-green gas', 'm.p. decreases down group'],
    ans: 1, expZh: '高頻陷阱：I₂(s) 為黑色固體、Br₂(l) 為紅棕色液體，鹵素活潑性由上至下遞減！', expEn: 'Solid I₂ is black (vapour purple), Br₂ is reddish-brown liquid, reactivity decreases down the group.'
  },
  {
    qZh: '【DSE 2021 1A Q1 · 60%】固體 X 熔點 146°C，易溶於水，其水溶液不導電。X 具有哪種結構？',
    qEn: '[DSE 2021 1A Q1 · 60%] Solid X has m.p. 146°C, dissolves in water, and forms a non-conducting solution. Its structure is:',
    optsZh: ['巨型離子結構', '巨型金屬結構', '巨型共價結構', '簡單分子結構'],
    optsEn: ['Giant ionic structure', 'Giant metallic structure', 'Giant covalent structure', 'Simple molecular structure'],
    ans: 3, expZh: '較低熔點＋水溶液不導電（無流動離子）→ 簡單分子結構（例：α-D-葡萄糖 m.p. 146°C）。', expEn: 'Relatively low m.p. + non-conducting solution → Simple molecular structure.'
  },
  {
    qZh: '【DSE 2023 1A Q5 · 79%】關於電場中有色離子遷移，以下哪組方向正確？',
    qEn: '[DSE 2023 1A Q5 · 79%] In an electric field, which ion migration direction is CORRECT?',
    optsZh: ['MnO₄⁻（紫）與 Cu²⁺（藍）皆移向正極 (+)', 'MnO₄⁻（紫）移向正極 (+)，Cu²⁺（藍）移向負極 (−)', 'MnO₄⁻（紫）移向負極 (−)，Cu²⁺（藍）移向正極 (+)', '所有離子均原地不動'],
    optsEn: ['Both MnO₄⁻ and Cu²⁺ move to (+)', 'MnO₄⁻ (purple) moves to (+); Cu²⁺ (blue) moves to (−)', 'MnO₄⁻ moves to (−); Cu²⁺ moves to (+)', 'No ions move'],
    ans: 1, expZh: '陰離子 MnO₄⁻ 帶負電受正極 (+) 吸引；陽離子 Cu²⁺ 帶正電受負極 (−) 吸引。', expEn: 'Negative MnO₄⁻ migrates to (+); positive Cu²⁺ migrates to (−).'
  },
  {
    qZh: '哪一種貴氣體常用於充填白熾燈泡以防止鎢絲氧化？',
    qEn: 'Which Group 0 noble gas fills light bulbs to prevent tungsten filament oxidation?',
    optsZh: ['氦 He', '氖 Ne', '氬 Ar', '氯 Cl₂'],
    optsEn: ['Helium He', 'Neon Ne', 'Argon Ar', 'Chlorine Cl₂'],
    ans: 2, expZh: '霓虹廣告燈用 Ne；白熾燈泡用惰性且較廉價的氬 Ar！', expEn: 'Advertising signs use Ne; incandescent light bulbs use Argon (Ar)!'
  },
  {
    qZh: '【Topic II 例外】常溫液態的汞 (Hg, m.p. −39°C) 導電良好，其結構屬於：',
    qEn: 'Liquid mercury Hg (m.p. −39°C) conducts electricity well. Its structure is:',
    optsZh: ['簡單分子結構', '巨型金屬結構', '巨型離子結構', '巨型共價結構'],
    optsEn: ['Simple molecular structure', 'Giant metallic structure', 'Giant ionic structure', 'Giant covalent structure'],
    ans: 1, expZh: '雖然熔點低於室溫，汞仍靠離域電子強導電 → 屬巨型金屬結構！', expEn: 'Despite low m.p., Hg conducts strongly via delocalised e⁻ → Giant metallic.'
  },
  {
    qZh: '元素 X (2, 8, 3) 與 Y (2, 6) 反應生成化合物的化學式及鍵型為：',
    qEn: 'Element X (2, 8, 3) reacts with Y (2, 6). The formula and bonding are:',
    optsZh: ['XY，共價鍵', 'X₂Y₃，離子鍵', 'X₃Y₂，離子鍵', 'X₂Y，金屬鍵'],
    optsEn: ['XY, covalent', 'X₂Y₃, ionic', 'X₃Y₂, ionic', 'X₂Y, metallic'],
    ans: 1, expZh: 'X 形成 X³⁺，Y 形成 Y²⁻；交叉平衡電荷得 X₂Y₃（即 Al₂O₃），離子鍵。', expEn: 'X³⁺ + Y²⁻ → X₂Y₃ (e.g. Al₂O₃), ionic bonding.'
  },
  {
    qZh: '以下哪項對「相對原子質量 Aᵣ」的陳述正確？',
    qEn: 'Which statement about relative atomic mass (Aᵣ) is CORRECT?',
    optsZh: ['單位為 g mol⁻¹', '無單位（dimensionless），以單個 ¹²C 原子質量的 1/12 作基準', '只適用於分子', '必為整數'],
    optsEn: ['Unit is g mol⁻¹', 'Unitless, defined relative to 1/12 mass of a ¹²C atom', 'Applies only to molecules', 'Always an integer'],
    ans: 1, expZh: 'DSE 2012/2023 1B 常錯：Aᵣ 與 RMM/式量均絕對無單位！', expEn: 'Aᵣ, RMM, and formula mass are strictly unitless (never g mol⁻¹).'
  },
  {
    qZh: '為何銅 (Cu) 具有良好延展性（malleability）？',
    qEn: 'Why is copper metal malleable?',
    optsZh: ['受力時離子層互相滑移而不斷裂金屬鍵', '同號離子相斥裂開', '只含弱范德華力', '銅原子以共價鍵相連'],
    optsEn: ['Layers of cations slide over each other without breaking metallic bonds', 'Like charges repel and shatter', "Weak van der Waals' forces only", 'Covalent bonds link Cu atoms'],
    ans: 0, expZh: '金屬鍵無方向性（non-directional），離子層滑移後離域電子海仍緊密黏合陽離子。', expEn: 'Metallic bonds are non-directional; the delocalised electron sea holds shifted layers together.'
  },
  {
    qZh: 'NaCl 晶體受鐵鎚敲擊時會脆裂（brittle），原因為：',
    qEn: 'Why is a NaCl crystal brittle when struck?',
    optsZh: ['共價鍵斷裂', '離子層滑移使同號離子對齊並互相排斥', '產生自由電子', '晶體立即熔化'],
    optsEn: ['Covalent bonds break', 'Shifting layers aligns like-charged ions which repel', 'Free electrons form', 'Crystal melts instantly'],
    ans: 1, expZh: 'DSE 標準解釋：外力令離子層相對移動，同號離子對齊產生強靜電排斥令晶體裂開。', expEn: 'Relative layer shift brings like-charged ions together → electrostatic repulsion → cleavage.'
  },
  {
    qZh: '硼含 20% ¹⁰B 與 80% ¹¹B，其相對原子質量為何？',
    qEn: 'Boron contains 20% ¹⁰B and 80% ¹¹B. Its relative atomic mass is:',
    optsZh: ['10.2', '10.5', '10.8', '10.8 g mol⁻¹'],
    optsEn: ['10.2', '10.5', '10.8', '10.8 g mol⁻¹'],
    ans: 2, expZh: '10×0.20 + 11×0.80 = 10.8（無單位！切勿選 D）。', expEn: '10×0.20 + 11×0.80 = 10.8 (unitless — NOT option D!).'
  },
  {
    qZh: '【Ch. 8 電子圖】在四氯化碳 (CCl₄) 分子的電子圖中，共含有多少對共用電子對（成鍵電子對）及多少對孤電子對？',
    qEn: '[Ch. 8 Electron Diagram] How many bond pairs and lone pairs of electrons are present in one CCl₄ molecule?',
    optsZh: ['4 對共用電子對、0 對孤電子對', '4 對共用電子對、4 對孤電子對', '4 對共用電子對、12 對孤電子對', '8 對共用電子對、8 對孤電子對'],
    optsEn: ['4 bond pairs, 0 lone pairs', '4 bond pairs, 4 lone pairs', '4 bond pairs, 12 lone pairs', '8 bond pairs, 8 lone pairs'],
    ans: 2, expZh: 'C (2,4) 與 4 個 Cl (2,8,7) 各共用 1 對電子（共 4 對共用電子對）；每個 Cl 仍保留 3 對孤電子對，4 × 3 = 12 對孤電子對（考試必須畫齊！）。', expEn: 'C (2,4) shares 1 pair with each of the 4 Cl (2,8,7) atoms (4 bond pairs); each Cl keeps 3 lone pairs, giving 4 × 3 = 12 lone pairs (MUST draw all in exams!).'
  },
  {
    qZh: '以下哪種物質全由非金屬元素組成，卻屬離子化合物？',
    qEn: 'Which substance consists ONLY of non-metallic elements yet is IONIC?',
    optsZh: ['CO₂', 'NH₄NO₃', 'SiO₂', 'CCl₄'],
    optsEn: ['CO₂', 'NH₄NO₃', 'SiO₂', 'CCl₄'],
    ans: 1, expZh: 'NH₄NO₃ 由 NH₄⁺ 與 NO₃⁻ 離子構成（DSE 2014 1A Q2，75%），為經典離子化合物例外！', expEn: 'NH₄NO₃ contains NH₄⁺ and NO₃⁻ ions (DSE 2014 1A Q2, 75%)!'
  },
  {
    qZh: '【Ch. 9 結構比較】常溫下二氧化碳 (CO₂) 是氣體，而二氧化矽 (SiO₂) 是高熔點固體，最準確的解釋為：',
    qEn: '[Ch. 9 Structure Comparison] Why is CO₂ a gas at r.t.p., whereas SiO₂ is a high-melting-point solid?',
    optsZh: ['C=O 雙鍵比 Si–O 單鍵弱得多', "CO₂ 為簡單分子結構（分子間僅弱范德華力）；SiO₂ 為巨型共價結構（遍佈強 Si–O 共價鍵）", 'SiO₂ 由離子組成，具強離子鍵', 'CO₂ 不含任何共價鍵'],
    optsEn: ['C=O double bonds are much weaker than Si–O single bonds', "CO₂ is simple molecular (weak van der Waals' forces between molecules); SiO₂ is giant covalent (strong Si–O covalent bonds throughout)", 'SiO₂ consists of ions held by strong ionic bonds', 'CO₂ contains no covalent bonds'],
    ans: 1, expZh: "CO₂ 分子內 C=O 鍵本身很強，但熔沸只需克服分子間微弱范德華力；SiO₂ 無獨立分子，熔化必須破壞整個 3D 網絡中大量強 Si–O 共價鍵！", expEn: "C=O bonds inside CO₂ are strong, yet boiling only overcomes weak intermolecular van der Waals' forces; SiO₂ has no discrete molecules, so melting requires breaking many strong Si–O covalent bonds throughout the network!"
  },
  {
    qZh: 'Ar (RAM 40.0) 排在 K (RAM 39.1) 之前，且鈹 (Be) 與氯形成什麼類型化合物？',
    qEn: 'Why does Ar (Aᵣ 40.0) precede K (Aᵣ 39.1), and what compound does Be form with Cl₂?',
    optsZh: ['按 Z 遞增排列；BeCl₂ 屬共價化合物', '按 RAM 排列；BeCl₂ 屬離子化合物', '按中子數排列；BeCl₂ 屬金屬化合物', '按熔點排列；BeCl₂ 屬離子化合物'],
    optsEn: ['Ordered by increasing Z; BeCl₂ is covalent', 'Ordered by RAM; BeCl₂ is ionic', 'Ordered by neutrons; BeCl₂ is metallic', 'Ordered by m.p.; BeCl₂ is ionic'],
    ans: 0, expZh: '現代週期表按原子序數 Z 排列，而 Be 屬第 II 族共價例外（形成 BeCl₂）。', expEn: 'Periodic Table is ordered by Z, and Be is the Group II covalent exception (BeCl₂).'
  },
  {
    qZh: '【DSE 2020 1B Q3(b)(iii)】六方氮化硼 (h-BN) 屬於哪類結構？',
    qEn: '[DSE 2020 1B Q3(b)(iii)] What structure does hexagonal boron nitride (h-BN) possess?',
    optsZh: ['類石墨層狀巨型共價結構（但絕緣）', '簡單分子結構', '巨型離子結構', '巨型金屬結構'],
    optsEn: ['Graphite-like layered giant covalent structure (insulator)', 'Simple molecular structure', 'Giant ionic structure', 'Giant metallic structure'],
    ans: 0, expZh: 'h-BN 與石墨相似為六角層狀巨型共價結構；立方 c-BN 才是類金剛石結構！', expEn: 'h-BN is graphite-like layered giant covalent (insulating); c-BN is the diamond-like polymorph.'
  },
  {
    qZh: '金屬鍵 (metallic bond) 是離域電子與什麼之間的靜電引力？',
    qEn: 'A metallic bond is the electrostatic attraction between delocalised electrons and:',
    optsZh: ['中性金屬原子', '正金屬離子 (metal cations)', '非金屬陰離子', '只限質子'],
    optsEn: ['Neutral metal atoms', 'Positive metal ions (cations)', 'Non-metal anions', 'Protons only'],
    ans: 1, expZh: '必寫正金屬離子 (positive metal ions)，切勿寫「金屬原子」，鍵名亦應寫「metallic bond」（不要加 giant）。', expEn: 'Attraction between delocalised electrons and positive metal ions (cations); write "metallic bond" (not prefixed with giant).'
  },
  {
    qZh: '關於 HI(aq)（DSE 2022 1B Q1d）導電性的解釋，何者正確？',
    qEn: 'Why does aqueous HI(aq) conduct electricity? (DSE 2022 1B Q1d)',
    optsZh: ['HI 本身是離子化合物', 'HI(aq) 含離域電子', 'HI 與水反應／電離產生可自由移動的離子 (mobile ions)', '碘分子會導電'],
    optsEn: ['HI itself is ionic', 'HI(aq) contains delocalised electrons', 'HI ionises in water to form mobile ions', 'I₂ molecules conduct'],
    ans: 2, expZh: '共價分子 HI 溶於水電離出流動 H⁺(aq) 與 I⁻(aq) 離子才導電。', expEn: 'Covalent HI reacts/ionises with water producing mobile ions.'
  },
  {
    qZh: '以下哪組物質全部屬於巨型共價結構？',
    qEn: 'Which set consists ENTIRELY of giant covalent substances?',
    optsZh: ['金剛石、石英 (SiO₂)、石墨', '金剛石、乾冰 (CO₂)、石墨', '石英 (SiO₂)、氯化鈉 (NaCl)、碘 (I₂)', '碳化矽 (SiC)、聚乙烯、石墨'],
    optsEn: ['Diamond, quartz (SiO₂), graphite', 'Diamond, dry ice (CO₂), graphite', 'Quartz (SiO₂), NaCl, iodine (I₂)', 'SiC, polyethene, graphite'],
    ans: 0, expZh: 'CO₂、I₂ 及熱塑性聚合物屬簡單分子結構；NaCl 屬巨型離子結構。', expEn: 'CO₂, I₂, and linear polymers are simple molecular; NaCl is giant ionic.'
  },
  {
    qZh: '【Ch. 7 Ex 7.4】在 U 形管內以稀酸凝膠承載綠色重鉻酸銅(II) (CuCr₂O₇) 溶液通電後，有何觀察結果？',
    qEn: '[Ch. 7 Ex 7.4] When a voltage is applied to green CuCr₂O₇(aq) under dilute acid gel in a U-tube, what is observed?',
    optsZh: ['藍色區域移向負極 (−)；橙色區域移向正極 (+)', '藍色區域移向正極 (+)；橙色區域移向負極 (−)', '整管維持綠色，沒有任何離子遷移', '只有藍色 Cu²⁺ 離子移動，Cr₂O₇²⁻ 不移動'],
    optsEn: ['Blue colour moves towards cathode (−); orange moves towards anode (+)', 'Blue moves towards anode (+); orange moves towards cathode (−)', 'Whole tube stays green with zero migration', 'Only blue Cu²⁺ migrates; Cr₂O₇²⁻ remains stationary'],
    ans: 0, expZh: '綠色來自藍色 Cu²⁺(aq) 與橙色 Cr₂O₇²⁻(aq) 混合：帶正電的 Cu²⁺ 移向負極 (−)，帶負電的 Cr₂O₇²⁻ 移向正極 (+)。', expEn: 'Green results from mixing blue Cu²⁺(aq) and orange Cr₂O₇²⁻(aq); positive Cu²⁺ migrates to the cathode (−) and negative Cr₂O₇²⁻ migrates to the anode (+).'
  },
  {
    qZh: '【Ch. 7.5】以下哪組離子化合物的化學式與英文名稱全部正確？',
    qEn: '[Ch. 7.5] Which set has ALL formulae and British IUPAC names written correctly?',
    optsZh: ['CaOH₂、MgSO₄ (magnesium sulfate)、MgF₂ (magnesium flouride)', 'Ca(OH)₂ (calcium hydroxide)、MgSO₄ (magnesium sulphate)、MgF₂ (magnesium fluoride)', 'Ca(OH)₂、Mg₂SO₄、MgF (magnesium fluoride)', 'Ca₂(OH)、MgSO₄ (magnesium sulphite)、MgF₂'],
    optsEn: ['CaOH₂, MgSO₄ (magnesium sulfate), MgF₂ (magnesium flouride)', 'Ca(OH)₂ (calcium hydroxide), MgSO₄ (magnesium sulphate), MgF₂ (magnesium fluoride)', 'Ca(OH)₂, Mg₂SO₄, MgF (magnesium fluoride)', 'Ca₂(OH), MgSO₄ (magnesium sulphite), MgF₂'],
    ans: 1, expZh: '多原子離子多於 1 個須加括號：Ca(OH)₂；SO₄²⁻ 稱 sulphate（英式拼法，SO₃²⁻ 才是 sulphite）；氟化物拼作 fluoride（u-o-r）。', expEn: 'Use brackets for multiple polyatomic ions: Ca(OH)₂. SO₄²⁻ is sulphate (British spelling; SO₃²⁻ is sulphite), and fluoride is spelled f-l-u-o-r-i-d-e.'
  },
  {
    qZh: '【Ch. 8.5】以下有關相對分子質量 (RMM) 與式量 (formula mass) 的敘述，何者正確？（N=14.0, O=16.0, Mg=24.3, S=32.1, Cl=35.5）',
    qEn: '[Ch. 8.5] Which statement about relative molecular mass (RMM) and formula mass is correct? (N=14.0, O=16.0, Mg=24.3, S=32.1, Cl=35.5)',
    optsZh: ['N₂ 的 RMM = 28.0 g mol⁻¹；MgCl₂ 屬 RMM = 95.3', 'N₂ 的 RMM = 28.0（無單位）；MgCl₂ 的式量 = 95.3；SO₄²⁻ 的相對離子質量 ≈ 96.1', '計算 SO₄²⁻ 的質量時必須加上 2 粒電子的質量 (+2)', '離子化合物 MgCl₂ 以獨立分子存在，應稱為相對分子質量'],
    optsEn: ['RMM of N₂ = 28.0 g mol⁻¹; RMM of MgCl₂ = 95.3', 'RMM of N₂ = 28.0 (unitless); formula mass of MgCl₂ = 95.3; relative mass of SO₄²⁻ ≈ 96.1', 'Add 2 units to SO₄²⁻ mass for its 2− charge', 'Ionic MgCl₂ exists as discrete molecules so use RMM'],
    ans: 1, expZh: 'RMM 與式量均無單位。共價分子 (N₂) 用 RMM；離子化合物 (MgCl₂) 不含分子故用式量；電子質量可忽略不計 (SO₄²⁻ ≈ 32.1 + 4×16.0 = 96.1)。', expEn: 'Both RMM and formula mass are unitless. Covalent N₂ uses RMM; ionic MgCl₂ has no discrete molecules so uses formula mass. Electron mass is negligible (SO₄²⁻ ≈ 96.1).'
  },
  {
    qZh: '【Ch. 9 延伸】關於石墨烯 (graphene)、石墨烷 (graphane, (CH)ₙ) 與石墨的比較，何者正確？',
    qEn: '[Ch. 9 Ext.] Which comparison among graphene, graphane (CH)ₙ, and graphite is correct?',
    optsZh: ['石墨烷是碳的同素異形體，與石墨烯一樣導電', '石墨烯單層具離域電子可導電；石墨烷含 H 原子屬化合物而非同素異形體，屬絕緣體', '石墨可拉成細絲，具有延展性 (ductile)', '石墨層內共價鍵斷裂是它能作為潤滑劑的原因'],
    optsEn: ['Graphane is an allotrope of carbon and conducts electricity', 'Graphene conducts via delocalised electrons; graphane (CH)ₙ is a compound (NOT an allotrope) and an insulator', 'Graphite is ductile and can be drawn into wires', 'Breaking strong covalent bonds inside layers makes graphite a lubricant'],
    ans: 1, expZh: '石墨烯為單層碳原子同素異形體（導電）；石墨烷含 C 與 H 屬化合物，失去離域電子故絕緣。石墨質脆不具延展性，潤滑源自層間弱范德華力。', expEn: 'Graphene is a conducting carbon allotrope; graphane contains both C and H so it is a compound (NOT an allotrope) and an insulator. Graphite is brittle (not ductile); weak van der Waals\' forces between layers give lubricating ability.'
  },
];
