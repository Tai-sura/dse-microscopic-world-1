// Zero-DOM Pure-Data HKDSE Microscopic World I Reference Tables & Rules SSOT
// Bilingual HK Traditional Chinese (zh-HK) / EMI British English (Sulphur, sulphate, van der Waals' forces).
// Zero fabricated HKEAA citations; strictly aligned with verified curriculum specifications.

export const ELEMENT_SPECIAL_NOTES = {
  H: {
    kind: 'trap',
    titleZh: '⭐ DSE 2015 1A Q15 & Ch. 6 雙重必考：氫 (¹₁H)',
    titleEn: '⭐ DSE 2015 1A Q15 & Ch. 6 Must-Know: ¹₁H',
    bodyZh: '1. 最常見的氫原子 ¹₁H 含有 <strong>0 粒中子</strong>（反駁「所有原子都含中子」）。<br>2. 氫<strong>不屬於任何一族</strong>，獨立置於第 1 週期中央，並非第 I 族鹼金屬！',
    bodyEn: '1. The most common hydrogen atom ¹₁H contains <strong>0 neutrons</strong> (disproving "all atoms contain neutrons").<br>2. Hydrogen belongs to <strong>NO group</strong> (placed at the centre of Period 1, not Group I).',
  },
  He: {
    kind: 'good',
    titleZh: '⭐ Ch. 6 族數例外：氦 (He)',
    titleEn: '⭐ Ch. 6 Exception: Helium (He)',
    bodyZh: '雖只有 <strong>2 粒最外層電子</strong>，但第 1 層已滿（<strong>雙電子組態 duplet</strong>）極穩定，故屬<strong>第 0 族貴氣體</strong>而非第 II 族！用於充氣球及飛船。',
    bodyEn: 'Has only <strong>2 outermost electrons</strong>, yet its 1st shell is full (stable <strong>duplet</strong>) → placed in <strong>Group 0</strong> (not Group II)! Used in airships and balloons.',
  },
  Be: {
    kind: 'trap',
    titleZh: '⭐ Ch. 6 例外：鈹 (Be)',
    titleEn: '⭐ Ch. 6 Exception: Beryllium (Be)',
    bodyZh: '鈹雖位於第 II 族，但不與水或水蒸氣反應，且與非金屬形成<strong>共價化合物</strong>（如直線形 BeCl₂），而非離子化合物！',
    bodyEn: 'Although in Group II, beryllium does not react with water/steam and forms <strong>covalent compounds</strong> (e.g. linear BeCl₂) with non-metals, NOT ionic compounds!',
  },
  K: {
    kind: 'good',
    titleZh: '⭐ Ch. 5 電子層填充規則：鉀 (K)',
    titleEn: '⭐ Ch. 5 Shell-Filling Rule: Potassium (K)',
    bodyZh: '第 3 層雖按 2n² 最多容納 18 粒，但填滿 8 粒後電子會先填入第 4 層 ⇒ <strong>K 為 2, 8, 8, 1</strong>（切勿寫成 2, 8, 9！）。',
    bodyEn: 'Even though the 3rd shell holds up to 2(3)² = 18 electrons, the 4th shell starts filling after 8 → <strong>K is 2, 8, 8, 1</strong> (NOT 2, 8, 9!).',
  },
  Ca: {
    kind: 'good',
    titleZh: '⭐ Ch. 5 電子層填充規則：鈣 (Ca)',
    titleEn: '⭐ Ch. 5 Shell-Filling Rule: Calcium (Ca)',
    bodyZh: '第 3 層填滿 8 粒後電子先填入第 4 層 ⇒ <strong>Ca 為 2, 8, 8, 2</strong>（切勿寫成 2, 8, 10！）。',
    bodyEn: 'The 4th shell starts filling after 8 electrons in the 3rd shell → <strong>Ca is 2, 8, 8, 2</strong> (NOT 2, 8, 10!).',
  },
  Ar: {
    kind: 'good',
    titleZh: '⭐ Ch. 6 排序原則與用途：氬 (⁴⁰₁₈Ar)',
    titleEn: '⭐ Ch. 6 Ordering & Use: Argon (⁴⁰₁₈Ar)',
    bodyZh: '1. Ar (Z=18, Aᵣ=<strong>40.0</strong>) 排在 K (Z=19, Aᵣ=39.1) 之前，證明現代週期表按<strong>原子序數 Z</strong> 排列。<br>2. 燈泡充入<strong>氬氣 Ar</strong> 防鎢絲氧化（不是氖 Ne！）。',
    bodyEn: '1. Ar (Z=18, Aᵣ <strong>40.0</strong>) precedes K (Z=19, Aᵣ 39.1) — ordered by increasing <strong>atomic number Z</strong>.<br>2. <strong>Argon</strong> fills electric light bulbs to prevent filament oxidation (NOT neon!).',
  },
  Cl: {
    kind: 'good',
    titleZh: '💡 為何不能將 Aᵣ 四捨五入計中子？',
    titleEn: '💡 Never round Aᵣ to find neutrons!',
    bodyZh: 'Cl 的 Aᵣ = 35.5（無單位）是多種天然同位素的加權平均；最常見同位素為 <strong>³⁵₁₇Cl (75.4%)</strong>，含 <strong>18 粒中子</strong>（35 − 17 = 18），而非四捨五入用 36！',
    bodyEn: 'Aᵣ = 35.5 (unitless) is the weighted average of natural isotopes. The most abundant isotope is <strong>³⁵₁₇Cl (75.4%)</strong> with <strong>18 neutrons</strong> (35 − 17 = 18), NOT 36!',
  },
  Br: {
    kind: 'good',
    titleZh: '💡 溴 (Br) 同位素與常溫狀態',
    titleEn: '💡 Bromine (Br) isotopes & state',
    bodyZh: 'Br (Aᵣ = 79.9) 含 ⁷⁹Br 與 ⁸¹Br，最常見同位素為 <strong>⁷⁹₃₅Br</strong>（44 粒中子）。溴亦是常溫常壓下唯一的液態非金屬元素（紅棕色液體）。',
    bodyEn: 'Br (Aᵣ = 79.9) consists of ⁷⁹Br and ⁸¹Br; the major isotope is <strong>⁷⁹₃₅Br</strong> (44 neutrons). Bromine is the only liquid non-metal at r.t.p. (reddish-brown liquid).',
  },
  Cu: {
    kind: 'good',
    titleZh: '💡 為何不能將 Aᵣ (63.5) 四捨五入？',
    titleEn: '💡 Never round Cu Aᵣ (63.5)!',
    bodyZh: 'Cu (Aᵣ = 63.5) 由 ⁶³Cu (69.2%, 34 n⁰) 與 ⁶⁵Cu (30.8%, 36 n⁰) 組成；不存在質量數為 63.5 或 64 的穩定主要同位素。',
    bodyEn: 'Cu (Aᵣ = 63.5) consists of ⁶³Cu (69.2%, 34 n⁰) and ⁶⁵Cu (30.8%, 36 n⁰). Always inspect individual isotopes rather than rounding Aᵣ.',
  },
  Ga: {
    kind: 'good',
    titleZh: '💡 鎵 (Ga) 的加權平均 Aᵣ',
    titleEn: '💡 Weighted-average Aᵣ of Gallium (Ga)',
    bodyZh: 'Ga (Aᵣ = 69.7) 由 ⁶⁹Ga 與 ⁷¹Ga 兩種天然同位素組成；最常見同位素為 <strong>⁶⁹₃₁Ga</strong>（38 粒中子），切勿把 69.7 直接當成質量數。',
    bodyEn: 'Ga (Aᵣ = 69.7) is a mixture of ⁶⁹Ga and ⁷¹Ga; the most abundant is <strong>⁶⁹₃₁Ga</strong> (38 neutrons). Never treat 69.7 as a mass number.',
  },
  Zn: {
    kind: 'good',
    titleZh: '💡 鋅 (Zn) 的多同位素 Aᵣ',
    titleEn: '💡 Multiple isotopes of Zinc (Zn)',
    bodyZh: 'Zn (Aᵣ = 65.4) 含多種天然同位素（最常見為 ⁶⁴Zn，34 粒中子）；計算中子數必須用特定同位素的質量數 A，而非 Aᵣ。',
    bodyEn: 'Zn (Aᵣ = 65.4) has several natural isotopes (most abundant ⁶⁴Zn, 34 n⁰). Neutron counts must come from mass number A, never Aᵣ.',
  },
  Pb: {
    kind: 'trap',
    titleZh: '⭐ DSE 2016 1A Q20 (38% 殺手題)：Pb 與 Pb²⁺',
    titleEn: '⭐ DSE 2016 1A Q20 (38% Killer): Pb vs Pb²⁺',
    bodyZh: 'Pb 失去最外層 2 粒電子形成 Pb²⁺（第 6 層由 4 e⁻ 減至 2 e⁻，即 <strong>[2, 8, 18, 32, 18, 2]</strong>）。兩者<strong>質子數相同</strong>，且<strong>已佔據電子層數仍同樣是 6 層</strong>！（47% 考生錯選 A！）',
    bodyEn: 'Pb loses 2 outermost electrons to form Pb²⁺ (shell 6 drops from 4 to 2 e⁻: <strong>[2, 8, 18, 32, 18, 2]</strong>). Both species have the same proton count AND <strong>still occupy 6 electron shells</strong>! (47% fell for A!)',
  },
  Pd: {
    kind: 'trap',
    titleZh: '⭐ 延伸例外：鈀 (Pd, Z = 46)',
    titleEn: '⭐ Extension Exception: Palladium (Pd, Z = 46)',
    bodyZh: 'Pd 位於<strong>第 5 週期</strong>，但電子全填滿前 4 層 <strong>[2, 8, 18, 18]</strong>，是全週期表罕見「週期數 ≠ 電子層數」的過渡金屬例外。',
    bodyEn: 'Pd sits in <strong>Period 5</strong> yet has only <strong>4 occupied shells [2, 8, 18, 18]</strong> — a classic transition-metal exception where Period ≠ occupied shell count.',
  },
};

export const SUBATOMIC_PARTICLES = [
  { nameZh: '質子 Proton', nameEn: 'Proton', sym: 'p⁺', locZh: '原子核', locEn: 'Nucleus', massZh: '1', massEn: '1', charge: '+1', col: '#ef4444' },
  { nameZh: '中子 Neutron', nameEn: 'Neutron', sym: 'n⁰', locZh: '原子核', locEn: 'Nucleus', massZh: '1', massEn: '1', charge: '0', col: '#94a3b8' },
  { nameZh: '電子 Electron', nameEn: 'Electron', sym: 'e⁻', locZh: '核外電子層 (2n²)', locEn: 'Shells (max 2n²)', massZh: '極微 (~1/1837)', massEn: 'Negligible (~1/1837)', charge: '−1', col: '#0284c7' },
];

export const IONIC_TRANSFER_PRESETS = [
  { m: 'Na', nm: 'Cl', label: 'NaCl' },
  { m: 'Li', nm: 'O', label: 'Li₂O' },
  { m: 'Na', nm: 'O', label: 'Na₂O' },
  { m: 'Mg', nm: 'F', label: 'MgF₂' },
  { m: 'Mg', nm: 'O', label: 'MgO' },
  { m: 'Mg', nm: 'Cl', label: 'MgCl₂' },
  { m: 'Al', nm: 'O', label: 'Al₂O₃' },
  { m: 'Ca', nm: 'F', label: 'CaF₂' },
  { m: 'Na', nm: 'N', label: 'Na₃N' },
  { m: 'K', nm: 'F', label: 'KF' },
];

export const IONIC_DOT_CROSS_RULES = [
  { zh: '1. <strong>倍數寫在方括號前</strong>：如 <strong>2 [F]⁻</strong>（切勿寫作下標 [F]⁻₂）。', en: '1. <strong>Multiplier IN FRONT</strong> of bracket: <strong>2 [F]⁻</strong> (NEVER [F]⁻₂).' },
  { zh: '2. <strong>電荷格式數字在先</strong>：如 <strong>2+、2−、3−</strong>（切勿寫 +2 或 −3）。', en: '2. <strong>Charge: number before sign</strong>: <strong>2+, 2−, 3−</strong> (NOT +2 or −3).' },
  { zh: '3. <strong>離子化合物無分子</strong>；<strong>NH₄Cl、NH₄NO₃</strong> 全由非金屬組成但屬<strong>離子化合物</strong>。', en: '3. Ionic compounds have <strong>NO molecules</strong>; <strong>NH₄Cl & NH₄NO₃</strong> are <strong>IONIC</strong>.' },
  { zh: '4. <strong>Be</strong> 為第 II 族例外，與非金屬形成共價化合物（如 BeCl₂）。', en: '4. <strong>Be</strong> (Group II exception) forms covalent compounds (e.g. BeCl₂).' },
];

export const IONIC_NAMING_RULES = [
  { zh: '1. <strong>非金屬陽離子與羅馬數字</strong>：H⁺ 與 <strong>NH₄⁺</strong> 為常見非金屬陽離子；過渡金屬須加羅馬數字（Fe²⁺ iron(II)、Fe³⁺ iron(III)）。', en: '1. <strong>Non-metal cations & Roman numerals</strong>: H⁺ & <strong>NH₄⁺</strong>; transition metals take Roman numerals (iron(II) vs iron(III)).' },
  { zh: '2. <strong>陰離子詞尾</strong>：單原子用 <strong>-ide</strong>（Cl⁻、F⁻、O²⁻；例外：多原子 <strong>OH⁻</strong> hydroxide）；較多氧用 <strong>-ate</strong>（SO₄²⁻ sulphate、NO₃⁻ nitrate）；較少氧用 <strong>-ite</strong>（SO₃²⁻ sulphite、NO₂⁻ nitrite）。', en: '2. <strong>Suffixes</strong>: <strong>-ide</strong> (simple anions + exception <strong>OH⁻</strong> hydroxide); <strong>-ate</strong> (more O: sulphate, nitrate); <strong>-ite</strong> (less O: sulphite, nitrite).' },
  { zh: '3. <strong>括號規則</strong>：多原子離子數目 &gt; 1 必加括號 <strong>Ca(OH)₂</strong>（非 CaOH₂）；數目 = 1 不可加括號 <strong>MgSO₄</strong>（非 Mg(SO₄)）。', en: '3. <strong>Brackets</strong>: required when polyatomic count &gt; 1 (<strong>Ca(OH)₂</strong>); omitted when count = 1 (<strong>MgSO₄</strong>).' },
  { zh: '4. <strong>絕不加數詞字首</strong>：MgF₂ 命名為 <strong>magnesium fluoride</strong>（切勿寫 difluoride！）。', en: '4. <strong>NO Greek prefixes</strong>: MgF₂ is <strong>magnesium fluoride</strong> (NEVER difluoride!).' },
];

export const COVALENT_NAMING_RULES = [
  { zh: '1. <strong>元素書寫先後順序</strong>：<code>B, Si, C, P, N, H, S, I, Br, Cl, O, F</code>。', en: '1. <strong>Element order</strong>: <code>B, Si, C, P, N, H, S, I, Br, Cl, O, F</code>.' },
  { zh: '2. <strong>必須加希臘字首</strong>：mono- (1)、di- (2)、tri- (3)、tetra- (4)、penta- (5)、hexa- (6)；首個元素為 1 時省略 mono-（如 CO₂ = carbon dioxide）。', en: '2. <strong>Greek prefixes</strong>: mono-, di-, tri-, tetra-, penta-, hexa- (omit mono- on first element, e.g. CO₂ = carbon dioxide).' },
  { zh: '3. <strong>元音省略</strong>：tetra + oxide → <strong>tetroxide</strong>（如 N₂O₄ = dinitrogen tetroxide）；mono + oxide → <strong>monoxide</strong>（CO）。', en: '3. <strong>Drop vowel</strong>: N₂O₄ = dinitrogen <strong>tetroxide</strong>; CO = carbon <strong>monoxide</strong>.' },
  { zh: '4. <strong>必背俗名 (trivial names)</strong>：CH₄ (methane)、NH₃ (ammonia)、H₂O (water)、H₂O₂ (hydrogen peroxide)。', en: '4. <strong>Trivial names</strong>: CH₄ (methane), NH₃ (ammonia), H₂O (water), H₂O₂ (hydrogen peroxide).' },
];

export const PARTICLE_BOND_SUMMARY = [
  { typeZh: '金屬 (如 Cu, Na)', typeEn: 'Metals (Cu, Na)', partZh: '金屬離子＋離域 e⁻', partEn: 'Metal ions + delocalised e⁻', bondZh: '金屬鍵', bondEn: 'Metallic', dirZh: '非方向性', dirEn: 'Non-directional' },
  { typeZh: '非金屬 (如 O₂, S₈；C 除外)', typeEn: 'Non-metals (O₂, S₈; excl. C)', partZh: '分子 (C 為原子)', partEn: 'Molecules (C: atoms)', bondZh: '共價鍵', bondEn: 'Covalent', dirZh: '方向性 ★', dirEn: 'Directional ★' },
  { typeZh: '共價化合物 (如 H₂O, CO₂)', typeEn: 'Covalent compounds', partZh: '分子 (Molecules)', partEn: 'Molecules', bondZh: '共價鍵', bondEn: 'Covalent', dirZh: '方向性 ★', dirEn: 'Directional ★' },
  { typeZh: '離子化合物 (如 NaCl, NH₄NO₃)', typeEn: 'Ionic (incl. NH₄NO₃)', partZh: '離子 (無分子！)', partEn: 'Ions (NO molecules!)', bondZh: '離子鍵', bondEn: 'Ionic', dirZh: '非方向性', dirEn: 'Non-directional' },
];

export const TABLE_9_2_ROWS = [
  { propZh: '例子', propEn: 'Examples', gmZh: 'Na, Cu, Fe, W, Hg★', gmEn: 'Na, Cu, Fe, W, Hg★', giZh: 'NaCl, CsCl, MgO, NaH, NH₄NO₃', giEn: 'NaCl, CsCl, MgO, NaH, NH₄NO₃', gcZh: '金剛石, 石墨★, SiO₂, Si, SiC, BN', gcEn: 'Diamond, Graphite★, SiO₂, Si, SiC, BN', smZh: 'I₂, CO₂, H₂O, HCl, NH₃, 聚合物', smEn: 'I₂, CO₂, H₂O, HCl, NH₃, polymers' },
  { propZh: '粒子與引力', propEn: 'Particles & Forces', gmZh: '金屬陽離子＋離域電子海（強金屬鍵）', gmEn: 'Metal cations + delocalised e⁻ (strong metallic)', giZh: '正負離子間強離子鍵', giEn: 'Oppositely charged ions (strong ionic)', gcZh: '原子間強共價鍵網絡（石墨層間弱 VDW）', gcEn: 'Atoms via strong covalent bonds (graphite layers: weak VDW)', smZh: '分子內強共價鍵；分子間弱范德華力', smEn: "Strong covalent in molecules; weak van der Waals' between" },
  { propZh: '常溫狀態', propEn: 'State (r.t.p.)', gmZh: '固體（Hg 液體★）', gmEn: 'Solid (Hg liquid★)', giZh: '固體', giEn: 'Solid', gcZh: '固體', gcEn: 'Solid', smZh: '氣／液／固', smEn: 'Gas / liquid / solid' },
  { propZh: '熔點', propEn: 'm.p.', gmZh: '高（Hg −39°C 例外）', gmEn: 'High (Hg −39°C)', giZh: '高', giEn: 'High', gcZh: '極高', gcEn: 'Very high', smZh: '低', smEn: 'Low' },
  { propZh: '硬度', propEn: 'Hardness', gmZh: '硬、具延展性（第 I 族軟★）', gmEn: 'Hard, malleable/ductile (Gr I soft★)', giZh: '堅硬但脆', giEn: 'Hard & brittle', gcZh: '極硬（石墨軟滑且脆）', gcEn: 'Very hard (graphite soft & brittle)', smZh: '固體通常易碎', smEn: 'Solids usually brittle' },
  { propZh: '溶於水', propEn: 'In water', gmZh: '不溶（Na/K 為反應）', gmEn: 'Insoluble (Na/K react)', giZh: '通常易溶', giEn: 'Usually soluble', gcZh: '不溶', gcEn: 'Insoluble', smZh: '多數不溶／微溶（I₂ 棕；糖/HCl 溶）', smEn: 'Usually insol./sl. sol.' },
  { propZh: '溶於有機溶劑', propEn: 'In organic solvents', gmZh: '不溶', gmEn: 'Insoluble', giZh: '通常不溶', giEn: 'Usually insoluble', gcZh: '不溶', gcEn: 'Insoluble', smZh: '多數易溶（I₂ 庚烷紫）', smEn: 'Usually soluble (I₂ purple)' },
  { propZh: '導電性', propEn: 'Conductivity', gmZh: '固／液皆 ✓（離域 e⁻）', gmEn: 'Solid & molten ✓ (delocalised e⁻)', giZh: '固 ✗；熔／水溶 ✓（流動離子）', giEn: 'Solid ✗; molten/aq ✓ (mobile ions)', gcZh: '不導電（石墨固態 ✓★）', gcEn: 'No (graphite ✓★)', smZh: '不導電（HCl/NH₃ aq ✓★）', smEn: 'No (HCl/NH₃ aq ✓★)' },
];

export const CARBON_ALLOTROPES_ROWS = [
  { nameZh: 'Diamond 金剛石', nameEn: 'Diamond', statusZh: '同素異形體', statusEn: 'Allotrope', bondsZh: '4 C (四面體)', bondsEn: '4 C (tetrahedral)', e: '0', cond: '✗', noteZh: '極硬 (3550°C)；鑽頭、玻璃切割器', noteEn: 'Hardest (3550°C); drill bits, cutters' },
  { nameZh: 'Graphite 石墨', nameEn: 'Graphite', statusZh: '同素異形體', statusEn: 'Allotrope', bondsZh: '3 C (多層六角)', bondsEn: '3 C (hexagonal layers)', e: '1', cond: '✓', noteZh: '黑色軟滑但脆 (3652°C)；電極（非電線！）', noteEn: 'Black, soft & brittle (3652°C); electrodes (NOT wires!)' },
  { nameZh: 'Graphene 石墨烯', nameEn: 'Graphene', statusZh: '同素異形體', statusEn: 'Allotrope', bondsZh: '3 C (單層六角)', bondsEn: '3 C (single hex layer)', e: '1', cond: '✓', noteZh: '純碳單層巨型共價；極強、低密度', noteEn: 'Pure-C single-layer giant covalent; strong, low density' },
  { nameZh: 'Graphane 石墨烷 (CH)ₙ', nameEn: 'Graphane (CH)ₙ', statusZh: '化合物（非同素異形體！）', statusEn: 'Compound (NOT allotrope!)', bondsZh: '3 C + 1 H', bondsEn: '3 C + 1 H', e: '0', cond: '✗', noteZh: '加氫共價化合物，無離域電子 → 絕緣體', noteEn: 'Hydrogenated covalent compound, no delocalised e⁻ → insulator' },
];

export const CH9_TOP_TRAPS = [
  { zh: '1. 金屬靠<strong>離域電子 (delocalised electrons)</strong> 導電；離子熔融／水溶靠<strong>自由移動離子 (mobile ions)</strong>，絕不可互換！', en: '1. Metals conduct via <strong>delocalised electrons</strong>; molten/aqueous ionic compounds via <strong>mobile ions</strong>. Never swap!' },
  { zh: '2. <strong>NH₄NO₃ / NH₄Cl</strong> 同時含<strong>離子鍵＋共價鍵</strong>（及 NH₄⁺ 內配位共價鍵），<strong>絕不含</strong>范德華力！', en: '2. <strong>NH₄NO₃ / NH₄Cl</strong> have <strong>ionic + covalent bonds</strong> (plus dative bond in NH₄⁺) and <strong>NO</strong> van der Waals\' forces!' },
  { zh: '3. 范德華力只存在於<strong>分子之間</strong>，絕不存在於分子內原子之間！', en: "3. Van der Waals' forces act <strong>BETWEEN molecules</strong>, never between atoms inside a molecule!" },
  { zh: '4. 熱塑性聚合物（如聚乙烯等線性塑膠）屬於<strong>簡單分子結構</strong>，並非巨型共價結構！', en: '4. Linear thermoplastic polymers (e.g. polyethene) are <strong>simple molecular</strong>, NOT giant covalent!' },
  { zh: '5. 必須寫「巨型共價<strong>結構 (structure)</strong>」，切勿寫成「一條巨型共價<strong>鍵 (bond)</strong>」！', en: '5. Write giant covalent <strong>structure/network</strong>, NEVER "a giant covalent <strong>bond</strong>"!' },
  { zh: '6. 石墨雖有層間范德華力，仍屬<strong>巨型共價結構</strong>（非簡單分子）！', en: "6. Graphite is <strong>giant covalent</strong> despite weak interlayer van der Waals' forces!" },
  { zh: '7. <strong>SiO₂ 不存在</strong>獨立分子（與 CO₂ 不同）；繪畫金剛石結構應示不少於 4 個四面體單元。', en: '7. <strong>SiO₂ has NO discrete molecules</strong> (unlike CO₂); draw ≥ 4 tetrahedral units for diamond.' },
  { zh: '8. 共價鍵本身<strong>非常強</strong>；簡單分子熔點低只因分子間<strong>范德華力微弱</strong>！', en: "8. Covalent bonds are <strong>VERY strong</strong>; simple molecular solids melt easily only because van der Waals' forces are weak!" },
  { zh: '9. 石墨雖導電，但<strong>不具延性（易碎）</strong>，不可拉成電線，只作電極／潤滑劑。', en: '9. Graphite conducts yet is <strong>brittle / not ductile</strong>, so it is used for electrodes, NOT electric wires.' },
  { zh: '10. <strong>課本勘誤備忘</strong>：SiO₂ 真實熔點約 <strong>1713°C</strong>，而 <strong>2950°C</strong> 為其沸點（切勿混淆）。', en: '10. <strong>Erratum note</strong>: True m.p. of SiO₂ is ≈ <strong>1713°C</strong>; <strong>2950°C</strong> is its boiling point.' },
];

export const FORWARD_DEDUCTION_NOTES = {
  defsZh: '• <strong>結構 (Structure)</strong>：物質內微粒的排列方式及微粒間的鍵結類型。<br>• <strong>晶格 (Lattice)</strong>：結晶固體中原子、離子或分子的規則三維重複排列。',
  defsEn: '• <strong>Structure</strong>: arrangement of particles and the bonding between them.<br>• <strong>Lattice</strong>: regular 3D repeating arrangement of atoms, ions or molecules in a crystalline solid.',
  casesZh: '• <strong>KF vs NF₃</strong>：K (金屬) + F (非金屬) → <strong>巨型離子</strong>（高熔點、熔融／水溶導電）；N + F (全非金屬) → <strong>簡單分子</strong>（低熔點氣體、不導電）。<br>• <strong>CO₂ vs MgO</strong>：CO₂ 簡單分子（氣體）；MgO 巨型離子（m.p. 2830°C，微溶於水）。<br>• <strong>NaH（氫化鈉）</strong>：由 Na⁺ 與 H⁻ 組成（約 425°C 分解）→ <strong>離子化合物</strong>！<br>• <strong>蠟 (Wax)</strong>：m.p. 56°C、不溶水、不導電 → 簡單分子結構。',
  casesEn: '• <strong>KF vs NF₃</strong>: K + F → <strong>giant ionic</strong> (high m.p., conducts molten/aq); N + F → <strong>simple molecular</strong> (gas, non-conductor).<br>• <strong>CO₂ vs MgO</strong>: CO₂ simple molecular (gas); MgO giant ionic (m.p. 2830°C, slightly soluble).<br>• <strong>NaH</strong>: Na⁺ + H⁻ (decomp. ≈ 425°C) → <strong>ionic compound</strong>!<br>• <strong>Wax</strong>: m.p. 56°C, insoluble, non-conductor → simple molecular.',
};
