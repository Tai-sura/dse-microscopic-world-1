/* ==========================================================================
   HKDSE Microscopic World I (微觀世界 I) Interactive Guided-Learning App
   ========================================================================== */
(function () {
  const { ELEMENTS, BY_SYM } = window.CHEM_DATA;
  const { renderPeriodicTable, create3DStage, createGuidedTour, mountToolboxModal } = window.GUIDE_ENGINE;

  const I18N = {
    zh: {
      brand: '微觀世界 I · Microscopic World I',
      tab_atoms: '原子與週期表',
      tab_ionic: '離子鍵',
      tab_cov: '共價鍵與金屬鍵',
      tab_struct: '結構與性質',
      tab_quiz: 'DSE 自測',
      btn_tour: '導覽講解',
      btn_tools: 'S3-Chem 工具箱',
      pt_title: '週期表主軸 (S3-Chem Backbone)',
      pt_118: '完整 118 元素',
      pt_20: '首 20 元素 (DSE 核心)',
      pt_36: '第 1–4 週期',
      pt_cat: '族類分類',
      pt_shell: '電子排布',
      pt_eneg: '電負性 χ'
    },
    en: {
      brand: 'Microscopic World I · Topic II',
      tab_atoms: 'Atoms & Periodic Table',
      tab_ionic: 'Ionic Bonding',
      tab_cov: 'Covalent & Metallic',
      tab_struct: 'Structures & Properties',
      tab_quiz: 'HKDSE Quiz',
      btn_tour: 'Guided Tour',
      btn_tools: 'S3-Chem Toolbox',
      pt_title: 'Periodic Table Backbone (S3-Chem)',
      pt_118: 'Full 118',
      pt_20: 'First 20 (DSE Core)',
      pt_36: 'Periods 1–4',
      pt_cat: 'Categories',
      pt_shell: 'Shells',
      pt_eneg: 'Electronegativity χ'
    }
  };

  // Isotope Presets (aligned with Aristo HKDSE Ch. 5 Table 5.5, Ex 5.1, Self-test 5.1, Ex 5.2, CP 5.5)
  const ISOTOPES = {
    Cl: { sym: 'Cl', nameZh: '氯 Chlorine', iso: [{ m: 35, pct: 75.4 }, { m: 37, pct: 24.6 }], real: 35.5, noteZh: '課本例題 5.1：75.4% ³⁵Cl + 24.6% ³⁷Cl', noteEn: 'Ch. 5 Ex 5.1: 75.4% ³⁵Cl + 24.6% ³⁷Cl' },
    B: { sym: 'B', nameZh: '硼 Boron', iso: [{ m: 10, pct: 19.7 }, { m: 11, pct: 80.3 }], real: 10.8, noteZh: '課本自測 5.1：19.7% ¹⁰B + 80.3% ¹¹B', noteEn: 'Ch. 5 Self-test 5.1: 19.7% ¹⁰B + 80.3% ¹¹B' },
    Br: { sym: 'Br', nameZh: '溴 Bromine', iso: [{ m: 79, pct: 55.0 }, { m: 81, pct: 45.0 }], real: 79.9, noteZh: '課本例題 5.2：55% ⁷⁹Br + 45% ⁸¹Br', noteEn: 'Ch. 5 Ex 5.2: 55% ⁷⁹Br + 45% ⁸¹Br' },
    Cu: { sym: 'Cu', nameZh: '銅 Copper', iso: [{ m: 63, pct: 69.2 }, { m: 65, pct: 30.8 }], real: 63.5, noteZh: '天然同位素：⁶³Cu (34 n⁰) 與 ⁶⁵Cu (36 n⁰)', noteEn: 'Natural isotopes: ⁶³Cu (34 n⁰) & ⁶⁵Cu (36 n⁰)' },
    Mg: { sym: 'Mg', nameZh: '鎂 Magnesium', iso: [{ m: 24, pct: 80 }, { m: 25, pct: 10 }, { m: 26, pct: 10 }], real: 24.3, noteZh: '課本堂課 5.5 Q3：80% ²⁴Mg, 10% ²⁵Mg, 10% ²⁶Mg (自然界約 79:10:11)', noteEn: 'Ch. 5 CP 5.5 Q3: 80% ²⁴Mg, 10% ²⁵Mg, 10% ²⁶Mg' }
  };

  // Ch. 6 Periodic Table Group Trends Data (Aristo Ch. 6 Sections 6.4–6.8)
  const GROUP_TRENDS = {
    I: {
      key: 'I', syms: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'],
      titleZh: '第 I 族：鹼金屬 (Alkali Metals · Li, Na, K, Rb, Cs)',
      titleEn: 'Group I: Alkali Metals (Li, Na, K, Rb, Cs)',
      outerZh: '1 粒最外層電子 → 失 1 e⁻ 成 +1 陽離子', outerEn: '1 outermost e⁻ → loses 1 e⁻ to form +1 cation',
      physZh: '質軟可用刀切、新切面銀白色、密度低（Li, Na, K 均浮於水面，Li 是密度最低的金屬）；熔點由上至下<strong>遞減</strong> (Li 181°C → Na 98°C → K 63°C → Rb 40°C)。',
      physEn: 'Soft (cut with knife), silvery when freshly cut, low density (Li, Na, K float on water); m.p. <strong>decreases</strong> down group (Li 181 → Na 98 → K 63 → Rb 40°C).',
      reactZh: '活潑性由上至下<strong>遞增</strong> (Li < Na < K < Rb < Cs)！貯存於石蠟油 (paraffin oil) 防接觸空氣和水。與冷水反應生成<strong>鹼性溶液 + H₂</strong>：Li 穩定冒泡 → Na 熔成銀球、金黃色火焰 → K 紫紅火焰 (lilac) 劇烈反應 → Rb/Cs 爆炸！',
      reactEn: 'Reactivity <strong>INCREASES</strong> down group! Stored under paraffin oil. Reacts with cold water → <strong>alkaline solution + H₂</strong> (Na: golden yellow flame; K: lilac flame; Rb/Cs: explosive).',
      trapZh: '同族元素最外層電子數相同 ⇒ 化學性質<strong>相似 (similar)</strong>（切勿寫完全相同！）',
      trapEn: 'Same number of outermost e⁻ ⇒ <strong>similar</strong> (NOT identical) chemical properties!'
    },
    II: {
      key: 'II', syms: ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'],
      titleZh: '第 II 族：鹼土金屬 (Alkaline Earth Metals · Be, Mg, Ca, Sr, Ba)',
      titleEn: 'Group II: Alkaline Earth Metals (Be, Mg, Ca, Sr, Ba)',
      outerZh: '2 粒最外層電子 → 失 2 e⁻ 成 +2 陽離子 (Be 例外！)', outerEn: '2 outermost e⁻ → loses 2 e⁻ to form +2 cation (Be exception!)',
      physZh: '比同週期鹼金屬更硬、密度更高（均沉於水底）、熔點更高；良好導電導熱體。',
      physEn: 'Harder, denser (sink in water), and higher m.p. than Group I metals in the same period.',
      reactZh: '活潑性由上至下<strong>遞增</strong> (Be < Mg < Ca < Sr < Ba)，但較同週期第 I 族低：Be 不與冷水或水蒸氣反應；Mg 與冷水幾乎無反應，但與水蒸氣反應；Ca / Sr / Ba 與冷水反應生成鹼性溶液 + H₂。',
      reactEn: 'Reactivity <strong>INCREASES</strong> down group (less reactive than Group I): Be does not react with water/steam; Mg reacts with steam; Ca/Sr/Ba react with cold water.',
      trapZh: '【Ch. 6 p.19 必考例外】<strong>鈹 (Be)</strong> 與非金屬反應形成<strong>共價化合物</strong>（如 BeCl₂），而非離子化合物！',
      trapEn: '[Ch. 6 p.19 Exception] <strong>Beryllium (Be)</strong> reacts with non-metals to form <strong>covalent compounds</strong> (e.g. BeCl₂), NOT ionic!'
    },
    VII: {
      key: 'VII', syms: ['F', 'Cl', 'Br', 'I', 'At'],
      titleZh: '第 VII 族：鹵素 (Halogens · F₂, Cl₂, Br₂, I₂, At₂)',
      titleEn: 'Group VII: Halogens (F₂, Cl₂, Br₂, I₂, At₂)',
      outerZh: '7 粒最外層電子 → 得 1 e⁻ 成 −1 鹵離子，或共用 1 對電子', outerEn: '7 outermost e⁻ → gains 1 e⁻ to form −1 halide ion, or shares 1 pair',
      physZh: '全為有毒、有色非金屬雙原子分子；顏色由上至下加深、常溫狀態由氣→液→固，熔/沸點<strong>遞增</strong>：<br>• <strong>F₂</strong> 淡黃色氣體 → <strong>Cl₂</strong> 黃綠色氣體 → <strong>Br₂</strong> 紅棕色液體 → <strong>I₂ 黑色固體</strong>（蒸氣紫色、水溶液棕色）→ <strong>At₂</strong> 黑色固體。',
      physEn: 'Toxic, coloured diatomic non-metals; colour darkens and m.p./b.p. <strong>increase</strong> down group:<br>• <strong>F₂</strong> pale yellow gas → <strong>Cl₂</strong> yellowish green gas → <strong>Br₂</strong> reddish brown liquid → <strong>I₂ black solid</strong> (purple vapour, brown aq) → <strong>At₂</strong> black solid.',
      reactZh: '【與金屬完全相反！】活潑性由上至下<strong>遞減</strong> (F₂ > Cl₂ > Br₂ > I₂)！與金屬反應生成金屬鹵化物（離子化合物）；與非金屬反應生成共價化合物。',
      reactEn: '[OPPOSITE to Metals!] Reactivity <strong>DECREASES</strong> down group (F₂ > Cl₂ > Br₂ > I₂)! Forms ionic halides with metals & covalent compounds with non-metals.',
      trapZh: '【Ch. 6 p.20 經典失分位】固體碘 I₂(s) 是<strong>黑色固體</strong>（不是紫色固體！）；只有碘蒸氣 I₂(g) 才是紫色！',
      trapEn: '[Ch. 6 p.20 Trap] Solid iodine I₂(s) is a <strong>BLACK solid</strong> (NOT purple!); only iodine vapour is purple!'
    },
    0: {
      key: '0', syms: ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'],
      titleZh: '第 0 族：貴氣體 (Noble Gases · He, Ne, Ar, Kr, Xe, Rn)',
      titleEn: 'Group 0: Noble Gases (He, Ne, Ar, Kr, Xe, Rn)',
      outerZh: 'He 為 2 (雙電子組態 Duplet ★)；其餘為 8 (八隅體 Octet)', outerEn: 'He has 2 (Duplet ★); all others have 8 (Octet)',
      physZh: '常溫常壓下皆為無色、無味單原子氣體；密度與沸點由上至下遞增（全極低）。',
      physEn: 'Colourless, odourless monatomic gases at r.t.p.; very low m.p./b.p. that increase down group.',
      reactZh: '由於最外層已達致穩定雙電子組態 (He) 或八隅體 (Ne, Ar…)，極難得失或共用電子，故化學性質<strong>極不活潑 (unreactive)</strong>！<br>• <strong>He</strong>：充飛船與氣球（低密度＋不助燃，比 H₂ 安全）<br>• <strong>Ne</strong>：霓虹廣告燈<br>• <strong>Ar</strong>：充燈泡（惰性防鎢絲氧化）',
      reactEn: 'Extremely <strong>unreactive</strong> due to stable duplet (He) or octet (Ne, Ar…).<br>• <strong>He</strong>: airships/balloons (low density + non-flammable)<br>• <strong>Ne</strong>: advertising signs<br>• <strong>Ar</strong>: fills light bulbs (inert, prevents filament oxidation)',
      trapZh: '【DSE 兩大陷阱】(1) 充燈泡用<strong>氬 (Ar)</strong>，不是氖 (Ne)！(2) 氦 (He) 有 2 粒最外層電子但屬<strong>第 0 族</strong>（非第 II 族）。',
      trapEn: '[2 Traps] (1) Light bulbs use <strong>Argon (Ar)</strong>, NOT Neon! (2) He has 2 outer e⁻ yet belongs to <strong>Group 0</strong> (not Group II).'
    },
    predict: {
      key: 'predict', syms: ['H', 'Ar', 'K', 'Te', 'I', 'Hg', 'Br', 'At', 'Fr'],
      titleZh: 'Ch. 6 排序原則 & 6.8 預測未知元素 (Fr, At, Ra)',
      titleEn: 'Ch. 6 Ordering Principle & 6.8 Predicting Unfamiliar Elements',
      outerZh: '現代週期表按「原子序數 Z 遞增」排列，而非按 RAM！', outerEn: 'Ordered by INCREASING ATOMIC NUMBER (Z), NOT RAM!',
      physZh: '• <strong>排序鐵證</strong>：<strong>Ar (Z=18, RAM=40.0)</strong> 排在 <strong>K (Z=19, RAM=39.1)</strong> 之前；<strong>Te (Z=52, RAM=127.6)</strong> 排在 <strong>I (Z=53, RAM=126.9)</strong> 之前。<br>• <strong>唯二常溫液態元素</strong>：金屬 <strong>Hg (汞)</strong>、非金屬 <strong>Br₂ (溴)</strong>。',
      physEn: '• <strong>Ordering proof</strong>: <strong>Ar (Z=18, 40.0)</strong> precedes <strong>K (Z=19, 39.1)</strong>; <strong>Te (127.6)</strong> precedes <strong>I (126.9)</strong>.<br>• <strong>Only 2 liquid elements at r.t.p.</strong>: Metal <strong>Hg</strong> & Non-metal <strong>Br₂</strong>.',
      reactZh: '• <strong>預測 砹 (At, Group VII, Period 6)</strong>：黑色固體、雙原子分子 At₂、熔點高於 I₂、活潑性<strong>低於 I₂</strong>、與金屬形成離子化合物 (如 NaAt)。<br>• <strong>預測 鈁 (Fr, Group I, Period 7)</strong>：質軟、熔點低於 Cs、須存於石蠟油、與水反應比 Cs 更劇烈爆炸並生成鹼性溶液 + H₂！',
      reactEn: '• <strong>Astatine (At, Grp VII)</strong>: black solid, diatomic At₂, higher m.p. than I₂, <strong>less reactive</strong> than I₂.<br>• <strong>Francium (Fr, Grp I)</strong>: soft metal, lower m.p. than Cs, reacts even more violently than Cs with water → alkaline solution + H₂.',
      trapZh: '【兩大族數例外 (Ch. 6 p.9)】<strong>氫 (H) 不屬任何一族</strong>（置於週期表中央）；<strong>氦 (He)</strong> 只有 2 粒外層電子卻屬<strong>第 0 族</strong>！',
      trapEn: '[2 Group Exceptions (Ch. 6 p.9)] <strong>Hydrogen (H) belongs to NO group</strong>; <strong>Helium (He)</strong> has 2 outer e⁻ yet is in <strong>Group 0</strong>!'
    }
  };

  // Covalent & Dative Molecules (Aristo Ch. 8 Tables 8.1–8.3, Fig 8.5, 8.8, 8.9 & Ex 8.2)
  const COV_MOLS = {
    H2: { formula: 'H₂', structFormula: 'H–H', rmm: '2.0', nameZh: '氫分子 (單共價鍵)', nameEn: 'Hydrogen (Single bond)', atoms: ['H', 'H'], bonds: 1, dative: false, lp: 0, lpSide: [0, 0], bp: 1, descZh: '兩個 H 原子各共用 1 粒電子，形成 1 對共用電子對，達致雙電子組態 (duplet)。', descEn: 'Two H atoms share 1 electron each to form 1 single covalent bond (duplet).' },
    Cl2: { formula: 'Cl₂', structFormula: 'Cl–Cl', rmm: '71.0', nameZh: '氯分子 (單共價鍵)', nameEn: 'Chlorine (Single bond)', atoms: ['Cl', 'Cl'], bonds: 1, dative: false, lp: 6, lpSide: [3, 3], bp: 1, descZh: '兩個 Cl (2,8,7) 各共用 1 粒電子形成單鍵，每個 Cl 餘下 3 對孤電子對。', descEn: 'Two Cl (2,8,7) atoms share 1 pair; each Cl keeps 3 lone pairs to reach octet.' },
    HCl: { formula: 'HCl', structFormula: 'H–Cl', rmm: '36.5', nameZh: '氯化氫 (異核單鍵 · Fig 8.5)', nameEn: 'Hydrogen chloride (Single bond · Fig 8.5)', atoms: ['H', 'Cl'], bonds: 1, dative: false, lp: 3, lpSide: [0, 3], bp: 1, descZh: 'H (1) 與 Cl (2,8,7) 共用 1 對電子：H 達致雙電子組態 (0 孤對)，Cl 達致八隅體 (保留 3 對孤電子對)。', descEn: 'H (1) and Cl (2,8,7) share 1 pair: H reaches duplet (0 LP) while Cl reaches octet (3 LP).' },
    O2: { formula: 'O₂', structFormula: 'O=O', rmm: '32.0', nameZh: '氧分子 (雙共價鍵)', nameEn: 'Oxygen (Double bond)', atoms: ['O', 'O'], bonds: 2, dative: false, lp: 4, lpSide: [2, 2], bp: 2, descZh: '兩個 O (2,6) 共用 2 對電子形成雙鍵 (O=O)，達致八隅體結構。', descEn: 'Two O (2,6) atoms share 2 electron pairs to form a double covalent bond (O=O).' },
    N2: { formula: 'N₂', structFormula: 'N≡N', rmm: '28.0', nameZh: '氮分子 (三共價鍵)', nameEn: 'Nitrogen (Triple bond)', atoms: ['N', 'N'], bonds: 3, dative: false, lp: 2, lpSide: [1, 1], bp: 3, descZh: '兩個 N (2,5) 共用 3 對電子形成極穩定的三鍵 (N≡N)，相對分子質量為 28.0（切勿誤寫 14.0！）。', descEn: 'Two N (2,5) atoms share 3 pairs (N≡N); relative molecular mass = 28.0 (NOT 14.0!).' },
    H2O: { formula: 'H₂O', structFormula: 'H–O–H', rmm: '18.0', nameZh: '水分子 (2 單鍵 + 2 孤對)', nameEn: 'Water (2 single + 2 lone pairs)', atoms: ['O', 'H', 'H'], bonds: 1, dative: false, lp: 2, bp: 2, descZh: '中心 O (2,6) 與兩個 H 形成 2 條單共價鍵，中心 O 保留 2 對孤電子對（結構式不畫孤電子對）。', descEn: 'Central O (2,6) forms 2 single bonds with H and retains 2 lone pairs (lone pairs are omitted in structural formulae).' },
    NH3: { formula: 'NH₃', structFormula: 'H–N(H)–H', rmm: '17.0', nameZh: '氨分子 (3 單鍵 + 1 孤對)', nameEn: 'Ammonia (3 single + 1 lone pair)', atoms: ['N', 'H', 'H', 'H'], bonds: 1, dative: false, lp: 1, bp: 3, descZh: '中心 N (2,5) 與三個 H 共用電子，頂部留有 1 對孤電子對，可進一步提供給 H⁺ 形成配位共價鍵！', descEn: 'Central N (2,5) forms 3 single bonds with H and keeps 1 lone pair ready for dative bonding!' },
    CH4: { formula: 'CH₄', structFormula: 'C(H)₄', rmm: '16.0', nameZh: '甲烷分子 (4 單鍵)', nameEn: 'Methane (4 single bonds)', atoms: ['C', 'H', 'H', 'H', 'H'], bonds: 1, dative: false, lp: 0, bp: 4, descZh: '中心 C (2,4) 與四個 H 共用 4 對電子，無孤電子對。', descEn: 'Central C (2,4) shares 4 pairs with four H atoms, with no lone pairs.' },
    CO2: { formula: 'CO₂', structFormula: 'O=C=O', rmm: '44.0', nameZh: '二氧化碳 (2 雙鍵)', nameEn: 'Carbon dioxide (2 double bonds)', atoms: ['O', 'C', 'O'], bonds: 2, dative: false, lp: 4, bp: 4, descZh: '中心 C 與兩個 O 各形成 1 條雙鍵 (O=C=O)，共 4 對共用電子對，每個 O 各保留 2 對孤電子對。', descEn: 'Central C forms two double bonds (O=C=O), totalling 4 bond pairs; each O keeps 2 lone pairs.' },
    NH4: { formula: 'NH₄⁺', structFormula: '[H₃N→H]⁺', rmm: '18.0 (式量)', nameZh: '銨離子 (配位共價鍵 ★ · Fig 8.8)', nameEn: 'Ammonium ion (Dative bond ★ · Fig 8.8)', atoms: ['N', 'H', 'H', 'H', 'H⁺'], bonds: 1, dative: true, charge: '+', lp: 0, bp: 4, descZh: 'NH₃ 上 N 原子的孤電子對「單方面提供」給空軌域的 H⁺，形成配位共價鍵 (N→H)。一旦形成後，四條 N–H 鍵完全等同！註：NH₄Cl / NH₄NO₃ 屬離子化合物！', descEn: 'The lone pair on N in NH₃ is donated to empty H⁺ to form a dative bond (N→H). Once formed, all four N–H bonds are identical! Note: NH₄Cl / NH₄NO₃ are IONIC compounds!' },
    H3O: { formula: 'H₃O⁺', structFormula: '[H₂O→H]⁺', rmm: '19.0 (式量)', nameZh: '水合氫離子 (配位共價鍵 ★ · Fig 8.9)', nameEn: 'Hydronium ion (Dative bond ★ · Fig 8.9)', atoms: ['O', 'H', 'H', 'H⁺'], bonds: 1, dative: true, charge: '+', lp: 1, bp: 3, descZh: 'H₂O 上 O 原子的其中一對孤電子對提供給 H⁺，形成配位共價鍵 (O→H)，O 仍保留 1 對孤電子對。', descEn: 'One lone pair on O in H₂O is donated to H⁺, forming a dative covalent bond (O→H); O keeps 1 lone pair.' },
    BF4: { formula: 'BF₄⁻', structFormula: '[F₃B←F]⁻', rmm: '86.8 (式量)', nameZh: '四氟硼酸根 (配位鍵 ★ · Ex 8.2)', nameEn: 'Tetrafluoroborate ion (Dative ★ · Ex 8.2)', atoms: ['B', 'F', 'F', 'F', 'F⁻'], bonds: 1, dative: true, charge: '−', lp: 12, bp: 4, descZh: 'BF₃ 中中心 B 只有 6 粒最外層電子 (缺電子空位)，接受 F⁻ 提供的一對孤電子對形成配位共價鍵 (F→B)，令 B 達致穩定八隅體！', descEn: 'Central B in BF₃ has only 6 outer e⁻ (electron-deficient); F⁻ donates a lone pair (F→B) so B attains a stable octet!' }
  };

  // Ch. 7.6–7.7 Ion Colours (Table 7.7) & Ion Migration Lab Presets (Fig 7.14, Ex 7.4, CP 7.7, DSE 2016/2019/2021)
  const ION_COLOURS = [
    { ion: 'Cu²⁺(aq)', zh: '藍色或綠色 (註：CuO 不溶且為黑色！)', en: 'Blue or green (Note: CuO is insoluble black!)', hex: '#0ea5e9' },
    { ion: 'Fe²⁺(aq)', zh: '淺綠色', en: 'Pale green', hex: '#86efac' },
    { ion: 'Fe³⁺(aq)', zh: '黃色或棕色', en: 'Yellow or brown', hex: '#d97706' },
    { ion: 'Co²⁺(aq)', zh: '粉紅色', en: 'Pink', hex: '#f472b6' },
    { ion: 'Ni²⁺(aq)', zh: '綠色', en: 'Green', hex: '#22c55e' },
    { ion: 'Cr³⁺(aq)', zh: '綠色', en: 'Green', hex: '#16a34a' },
    { ion: 'CrO₄²⁻(aq)', zh: '黃色', en: 'Yellow', hex: '#facc15' },
    { ion: 'Cr₂O₇²⁻(aq)', zh: '橙色', en: 'Orange', hex: '#fb923c' },
    { ion: 'Mn²⁺(aq)', zh: '極淡粉紅 / 無色', en: 'Very pale pink / colourless', hex: '#fbcfe8' },
    { ion: 'MnO₄⁻(aq)', zh: '紫色', en: 'Purple', hex: '#a855f7' },
    { ion: 'Na⁺, K⁺, Ca²⁺, Mg²⁺, Al³⁺, NH₄⁺, Cl⁻, SO₄²⁻, NO₃⁻', zh: '無色 (主族 / 常見無色離子)', en: 'Colourless (main-group / common ions)', hex: '#cbd5e1' }
  ];

  const ION_MIGRATION_EXPS = {
    KMnO4: {
      key: 'KMnO4', type: 'paper',
      nameZh: '高錳酸鉀 KMnO₄ 濾紙實驗 (Fig 7.14 · DSE 2016/2019)',
      nameEn: 'KMnO₄ on Filter Paper (Fig 7.14 · DSE 2016/2019)',
      cation: { sym: 'K⁺', col: null, labelZh: '無色 K⁺ (肉眼不可見)', labelEn: 'Colourless K⁺ (invisible)' },
      anion: { sym: 'MnO₄⁻', col: '#a855f7', labelZh: '紫色 MnO₄⁻', labelEn: 'Purple MnO₄⁻' },
      mediumZh: '硫酸鈉水溶液 Na₂SO₄(aq)（提供自由移動離子以導電）',
      mediumEn: 'Na₂SO₄(aq) (provides mobile ions to conduct electricity)',
      obsZh: '紫色斑點 (MnO₄⁻ 陰離子) 向<strong>正極 (+)</strong> 移動！無色 K⁺ 同時向負極 (−) 移動但肉眼看不見。若改用<strong>乙醇 (Ethanol)</strong> 濕潤濾紙（DSE 2019 必考），因乙醇只含分子、沒有自由離子，<strong>不會導電亦無紫色移動</strong>！',
      obsEn: 'Purple spot (MnO₄⁻ anion) migrates toward the <strong>positive (+) electrode</strong>! Colourless K⁺ moves invisibly to (−). If moistened with <strong>ethanol</strong> instead (DSE 2019), NO migration occurs because ethanol has no mobile ions!'
    },
    CuCr2O7: {
      key: 'CuCr2O7', type: 'utube',
      nameZh: '重鉻酸銅(II) CuCr₂O₇ U 形管凝膠實驗 (Ex 7.4 · DSE 2021)',
      nameEn: 'CuCr₂O₇ U-tube Gel Experiment (Ex 7.4 · DSE 2021)',
      cation: { sym: 'Cu²⁺', col: '#0ea5e9', labelZh: '藍色 Cu²⁺', labelEn: 'Blue Cu²⁺' },
      anion: { sym: 'Cr₂O₇²⁻', col: '#fb923c', labelZh: '橙色 Cr₂O₇²⁻', labelEn: 'Orange Cr₂O₇²⁻' },
      mediumZh: '兩臂加入稀鹽酸 HCl(aq) 導電；凝膠 (Gel) 減慢溶液混合以便觀察顏色分離',
      mediumEn: 'Dilute HCl(aq) conducts current; Gel slows mixing & migration for clearer observation',
      obsZh: '原本呈綠色的 CuCr₂O₇ 凝膠一分為二：<strong>藍色 Cu²⁺ 陽離子</strong>向<strong>負極 (−)</strong> 移動；<strong>橙色 Cr₂O₇²⁻ 陰離子</strong>向<strong>正極 (+)</strong> 移動！同時證明離子化合物確實由帶相反電荷的離子組成。',
      obsEn: 'Green CuCr₂O₇ gel splits into two coloured bands: <strong>blue Cu²⁺ cations</strong> migrate to the <strong>negative (−) electrode</strong>, while <strong>orange Cr₂O₇²⁻ anions</strong> migrate to the <strong>positive (+) electrode</strong>!'
    },
    Cr2SO43: {
      key: 'Cr2SO43', type: 'paper',
      nameZh: '硫酸鉻(III) Cr₂(SO₄)₃ 濾紙實驗 (CP 7.7 p.92)',
      nameEn: 'Chromium(III) sulphate Cr₂(SO₄)₃ (CP 7.7 p.92)',
      cation: { sym: 'Cr³⁺', col: '#16a34a', labelZh: '綠色 Cr³⁺', labelEn: 'Green Cr³⁺' },
      anion: { sym: 'SO₄²⁻', col: null, labelZh: '無色 SO₄²⁻ (不可見)', labelEn: 'Colourless SO₄²⁻ (invisible)' },
      mediumZh: '硫酸鈉水溶液 Na₂SO₄(aq) 濕潤濾紙以提供導電介質',
      mediumEn: 'Filter paper moistened with Na₂SO₄(aq) to conduct electricity',
      obsZh: '<strong>綠色斑點 (Cr³⁺ 陽離子)</strong> 向<strong>負極 (−)</strong> 移動！無色 SO₄²⁻ 陰離子向正極 (+) 移動但肉眼無法看見。',
      obsEn: '<strong>Green spot (Cr³⁺ cations)</strong> migrates toward the <strong>negative (−) electrode</strong>! Colourless SO₄²⁻ moves invisibly to (+).'
    }
  };

  // Ch. 7.4–7.5 Polyatomic & Simple Ions Builder Data (Tables 7.3 & 7.4)
  const NAMING_CATIONS = [
    { id: 'Na', sym: 'Na', charge: 1, poly: false, zh: '鈉離子', en: 'Sodium' },
    { id: 'Mg', sym: 'Mg', charge: 2, poly: false, zh: '鎂離子', en: 'Magnesium' },
    { id: 'Al', sym: 'Al', charge: 3, poly: false, zh: '鋁離子', en: 'Aluminium' },
    { id: 'Ca', sym: 'Ca', charge: 2, poly: false, zh: '鈣離子', en: 'Calcium' },
    { id: 'Fe2', sym: 'Fe', charge: 2, poly: false, zh: '鐵(II)離子', en: 'Iron(II)' },
    { id: 'Fe3', sym: 'Fe', charge: 3, poly: false, zh: '鐵(III)離子', en: 'Iron(III)' },
    { id: 'Cu2', sym: 'Cu', charge: 2, poly: false, zh: '銅(II)離子', en: 'Copper(II)' },
    { id: 'NH4', sym: 'NH₄', charge: 1, poly: true, nonMetalIonic: true, zh: '銨離子 (非金屬陽離子 ★)', en: 'Ammonium (non-metal cation ★)' }
  ];
  const NAMING_ANIONS = [
    { id: 'Cl', sym: 'Cl', charge: 1, poly: false, zh: '氯化物', en: 'chloride', suffix: '-ide' },
    { id: 'F', sym: 'F', charge: 1, poly: false, zh: '氟化物', en: 'fluoride', suffix: '-ide' },
    { id: 'O', sym: 'O', charge: 2, poly: false, zh: '氧化物', en: 'oxide', suffix: '-ide' },
    { id: 'OH', sym: 'OH', charge: 1, poly: true, zh: '氫氧化物 (多原子 -ide 例外!)', en: 'hydroxide (polyatomic -ide!)', suffix: '-ide (例外)', suffixEn: '-ide (exception)' },
    { id: 'NO3', sym: 'NO₃', charge: 1, poly: true, zh: '硝酸鹽', en: 'nitrate', suffix: '-ate (較多 O)', suffixEn: '-ate (more O)' },
    { id: 'NO2', sym: 'NO₂', charge: 1, poly: true, zh: '亞硝酸鹽', en: 'nitrite', suffix: '-ite (較少 O)', suffixEn: '-ite (fewer O)' },
    { id: 'SO4', sym: 'SO₄', charge: 2, poly: true, zh: '硫酸鹽', en: 'sulphate', suffix: '-ate (較多 O)', suffixEn: '-ate (more O)' },
    { id: 'SO3', sym: 'SO₃', charge: 2, poly: true, zh: '亞硫酸鹽', en: 'sulphite', suffix: '-ite (較少 O)', suffixEn: '-ite (fewer O)' },
    { id: 'CO3', sym: 'CO₃', charge: 2, poly: true, zh: '碳酸鹽', en: 'carbonate', suffix: '-ate' },
    { id: 'HCO3', sym: 'HCO₃', charge: 1, poly: true, zh: '碳酸氫鹽', en: 'hydrogencarbonate', suffix: 'hydrogen-ate' },
    { id: 'Cr2O7', sym: 'Cr₂O₇', charge: 2, poly: true, zh: '重鉻酸鹽 (橙)', en: 'dichromate', suffix: '-ate' },
    { id: 'MnO4', sym: 'MnO₄', charge: 1, poly: true, zh: '高錳酸鹽 (紫)', en: 'permanganate', suffix: '-ate' }
  ];

  // Ch. 8.5 Relative Molecular Mass vs Formula Mass Cases (Ex 8.3 p.120, Mistake 2 p.119, Q17 p.128)
  const RMM_CASES = [
    { key: 'N2', formula: 'N₂', type: 'cov', isRmm: true, val: '28.0', calc: '2 × 14.0 = 28.0', particleZh: '雙原子分子 (Molecules)', particleEn: 'Diatomic molecules', noteZh: '【Ch. 8 Mistake 2】氮氣以 N₂ 分子存在，相對分子質量為 28.0（不是 14.0！），且「沒有單位」！', noteEn: '[Ch. 8 Mistake 2] Nitrogen exists as N₂ molecules → RMM = 28.0 (NOT 14.0!), with NO units!' },
    { key: 'SO3', formula: 'SO₃', type: 'cov', isRmm: true, val: '80.1', calc: '32.1 + 3 × 16.0 = 80.1', particleZh: '簡單共價分子 (Molecules)', particleEn: 'Simple covalent molecules', noteZh: '共價分子化合物：可用「相對分子質量 (RMM)」或「式量 (Formula mass)」，數值 80.1，沒有單位 (切勿寫 80.1 g！)。', noteEn: 'Covalent molecular compound: both RMM and formula mass apply (= 80.1, NO units — never write 80.1 g!).' },
    { key: 'CH3COOH', formula: 'CH₃COOH', type: 'cov', isRmm: true, val: '60.0', calc: '2×12.0 + 4×1.0 + 2×16.0 = 60.0', particleZh: '共價分子 (Molecules)', particleEn: 'Covalent molecules', noteZh: '乙酸 (Ethanoic acid) 由獨立共價分子組成，相對分子質量 = 60.0。', noteEn: 'Ethanoic acid consists of discrete covalent molecules → RMM = 60.0.' },
    { key: 'MgCl2', formula: 'MgCl₂', type: 'ion', isRmm: false, val: '95.3', calc: '24.3 + 2 × 35.5 = 95.3', particleZh: '離子 (Mg²⁺, Cl⁻ — 無獨立分子!)', particleEn: 'Ions (Mg²⁺, Cl⁻ — NO molecules!)', noteZh: '【Ch. 8.5 必考陷阱】MgCl₂ 是離子化合物，不含獨立分子 → 必須稱為「式量 (Formula mass)」，絕不可稱為相對分子質量！', noteEn: '[Ch. 8.5 Classic Trap] MgCl₂ is ionic (no molecules) → MUST be called FORMULA MASS, NEVER relative molecular mass!' },
    { key: 'Al2SO43', formula: 'Al₂(SO₄)₃', type: 'ion', isRmm: false, val: '342.3', calc: '2×27.0 + 3×(32.1 + 4×16.0) = 342.3', particleZh: '離子 (Al³⁺, SO₄²⁻)', particleEn: 'Ions (Al³⁺, SO₄²⁻)', noteZh: '【Ch. 8 Ex 8.3(b)】注意括號外下標 3 同時乘入 S 與 O₄：共有 3 個 S、12 個 O → 式量 = 342.3！', noteEn: '[Ch. 8 Ex 8.3(b)] Subscript 3 multiplies both S and O₄ (3 S + 12 O) → Formula mass = 342.3!' },
    { key: 'SO4', formula: 'SO₄²⁻', type: 'poly', isRmm: false, val: '96.1', calc: '32.1 + 4 × 16.0 = 96.1', particleZh: '多原子陰離子 (Polyatomic ion)', particleEn: 'Polyatomic anion', noteZh: '電子質量可忽略 (1/1837)，2− 電荷不改變式量！離子亦應使用「式量 (Formula mass)」。', noteEn: 'Electron mass is negligible (1/1837), so the 2− charge does not change its formula mass (96.1)!' },
    { key: 'CuNO3', formula: 'Cu(NO₃)₂·3H₂O', type: 'ion', isRmm: false, val: '241.5', calc: '63.5 + 2×(14.0+48.0) + 3×18.0 = 241.5', particleZh: '含結晶水離子晶體 (Hydrated ionic)', particleEn: 'Hydrated ionic crystal', noteZh: '【Ch. 8 Ex 8.3(c)】點號「·」代表加上結晶水質量 (+ 3 × 18.0)，不是相乘！式量 = 241.5。', noteEn: '[Ch. 8 Ex 8.3(c)] The dot "·" means ADD water of crystallisation (+ 3 × 18.0), NOT multiply! Formula mass = 241.5.' }
  ];

  // 4 Structures & 8 Classic Substances (Audited against Aristo HKDSE Ch. 9, pp.133-182)
  const STRUCTURES = {
    NaCl: {
      key: 'NaCl', type: 'GI',
      nameZh: '氯化鈉 NaCl (巨型離子 · 6:6 配位)', nameEn: 'Sodium chloride NaCl (Giant Ionic · 6:6)',
      mp: 800.7, bp: 1465, hardZh: '堅硬但脆 (Hard & Brittle)', hardEn: 'Hard & Brittle',
      coordZh: '6:6 配位：每個 Na⁺ 被 6 個 Cl⁻ 包圍，每個 Cl⁻ 被 6 個 Na⁺ 包圍（立方晶格，Skill corner 9.1 p.138，DSE 2019 1B 2a）。註：細幼線僅標示立方晶格，並非共價鍵！',
      coordEn: '6:6 coordination: each Na⁺ is surrounded by 6 Cl⁻ and vice versa (Skill corner 9.1 p.138, DSE 2019 1B 2a). Thin lines show the cubic lattice only, NOT covalent bonds!',
      condS: false, condL: true, solWater: true,
      solWaterZh: '易溶於水（離子—水分子引力夠強，可克服晶格內離子鍵）。⚠️ Note 5 p.140：並非所有離子化合物皆溶於水！BaSO₄、AgCl、CaCO₃ 不溶；MgO 微溶（離子間引力大於離子—水引力）。',
      solWaterEn: 'Soluble in water (strong ion–water attraction overcomes ionic bonds). ⚠️ Note 5 p.140: NOT all ionic compounds are soluble! BaSO₄, AgCl, CaCO₃ are insoluble; MgO is slightly soluble.',
      solOrgZh: '不溶（所有離子化合物皆不溶於庚烷 / CCl₄ 等有機溶劑）。',
      solOrgEn: 'Insoluble (ALL ionic compounds are insoluble in organic solvents like heptane / CCl₄).',
      forceZh: '強離子鍵 (正負離子間無方向性靜電引力)。註：p.140 課文 m.p. 800.7°C / b.p. 1465°C（CP 9.7 簡化寫 801 / 1413°C）。',
      forceEn: 'Strong ionic bonds (non-directional electrostatic attraction). Note: p.140 text gives m.p. 800.7°C / b.p. 1465°C (CP 9.7 rounds to 801 / 1413°C).',
      hammerZh: '外力敲擊使離子層滑移 → 同性電荷 (Na⁺ 對 Na⁺, Cl⁻ 對 Cl⁻) 相遇產生強烈排斥 → 晶體即時沿平面裂開 (脆性)！',
      hammerEn: 'Hammer shifts ion layers → like charges align and repel strongly → crystal shatters cleanly (brittle)!',
      condExplainZh: '固態時離子固定於晶格不能自由移動，故不導電；熔融或溶於水後離子可自由移動 (mobile ions)，因而導電（電解質）。',
      condExplainEn: 'Solid: ions are fixed in lattice (non-conductor). Molten/aq: mobile ions conduct electricity (electrolyte).',
      useZh: '食鹽、防腐、工業氯鹼法製備 NaOH / Cl₂ / H₂。',
      useEn: 'Table salt, food preservation, industrial manufacture of NaOH / Cl₂ / H₂.',
      trapZh: '【Mistake 1 & 2】切勿寫 NaCl 靠「離域電子」導電！另記 NH₄NO₃ 同時含「離子鍵 + 共價鍵（及 NH₄⁺ 內配位鍵）」，絕不含范德華力！',
      trapEn: '[Mistake 1 & 2] Never say NaCl conducts via delocalised electrons! Also NH₄NO₃ has BOTH ionic and covalent bonds (plus dative bond in NH₄⁺), NO van der Waals forces!'
    },
    CsCl: {
      key: 'CsCl', type: 'GI',
      nameZh: '氯化銫 CsCl (巨型離子 · 8:8 配位 ★)', nameEn: 'Caesium chloride CsCl (Giant Ionic · 8:8 ★)',
      mp: 645, bp: 1297, hardZh: '堅硬但脆 (Hard & Brittle)', hardEn: 'Hard & Brittle',
      coordZh: '8:8 配位：每個 Cs⁺ 被 8 個位於立方體頂點的 Cl⁻ 包圍，每個 Cl⁻ 亦被 8 個 Cs⁺ 包圍（體心立方晶胞，Skill corner 9.2 p.139，DSE 2013 1B 8b(i)）。因 Cs⁺ 半徑比 Na⁺ 大，可容納更多 Cl⁻！',
      coordEn: '8:8 coordination: each Cs⁺ is surrounded by 8 corner Cl⁻ and each Cl⁻ by 8 Cs⁺ (Skill corner 9.2 p.139, DSE 2013 1B 8b(i)). Larger Cs⁺ accommodates more Cl⁻ than Na⁺!',
      condS: false, condL: true, solWater: true,
      solWaterZh: '易溶於水（形成自由移動的 Cs⁺(aq) 與 Cl⁻(aq)）。',
      solWaterEn: 'Soluble in water (forms mobile Cs⁺(aq) and Cl⁻(aq)).',
      solOrgZh: '不溶（不溶於庚烷 / CCl₄ 等有機溶劑）。',
      solOrgEn: 'Insoluble in organic solvents (heptane / CCl₄).',
      forceZh: '強離子鍵（每個晶胞含 1 個中心 Cs⁺ + 8 × ⅛ = 1 個 Cl⁻ → 最簡比例 1:1，化學式為 CsCl 而非 CsCl₈！）。',
      forceEn: 'Strong ionic bonds (1 central Cs⁺ + 8 × ⅛ = 1 Cl⁻ per unit cell → 1:1 ratio, formula CsCl, NOT CsCl₈!).',
      hammerZh: '與 NaCl 相同：敲擊錯位後同性電荷離子相對排斥，晶體即時沿平面裂開（堅硬但脆）。',
      hammerEn: 'Like NaCl: displacement brings like charges opposite each other → strong repulsion → shatters (hard & brittle).',
      condExplainZh: '固態不導電（離子固定）；熔融態或水溶液含自由移動離子 (mobile ions) → 可導電！',
      condExplainEn: 'Non-conductor when solid (fixed ions); conducts when molten or aqueous (mobile ions)!',
      useZh: '超速離心密度梯度介質（分離 DNA）、特殊光學玻璃。',
      useEn: 'Density-gradient ultracentrifugation (DNA separation), speciality optical glass.',
      trapZh: '【DSE 2013 & Ch. Ex Q7】看見 1 個 Cs⁺ 被 8 個 Cl⁻ 包圍，切勿誤寫化學式為 CsCl₈！因為每個 Cl⁻ 亦同時被 8 個 Cs⁺ 共用（8:8 = 1:1 → CsCl）！',
      trapEn: '[DSE 2013 & Ch. Ex Q7] Do NOT write CsCl₈ just because 8 Cl⁻ surround 1 Cs⁺! Each Cl⁻ is also shared by 8 Cs⁺ (8:8 = 1:1 → CsCl)!'
    },
    Cu: {
      key: 'Cu', type: 'GM',
      nameZh: '銅 Cu (巨型金屬結構)', nameEn: 'Copper Cu (Giant Metallic)',
      mp: 1085, bp: 2562, hardZh: '具延展性 (Malleable & Ductile)', hardEn: 'Malleable & Ductile',
      coordZh: '規則排列的 Cu²⁺ 金屬陽離子晶格，被自由移動的離域電子海包圍（註：p.137 課本列 Cu m.p. 1083°C；Fe 1538°C；鎢 W 燈絲高達 3410°C！）。',
      coordEn: 'Regular lattice of metal cations immersed in a sea of delocalised electrons (p.137: Cu 1083°C, Fe 1538°C, tungsten W filament 3410°C!).',
      condS: true, condL: true, solWater: false,
      solWaterZh: '不溶（金屬鍵極強；活潑金屬如 Na/K 是與水「反應」，並非單純溶解！）。',
      solWaterEn: 'Insoluble (reactive metals like Na/K REACT with water rather than dissolving!).',
      solOrgZh: '不溶（不溶於有機溶劑）。',
      solOrgEn: 'Insoluble in organic solvents.',
      forceZh: '強金屬鍵 (金屬陽離子與離域電子海靜電引力，無方向性)', forceEn: 'Strong metallic bonds (cations + sea of delocalised e⁻, non-directional)',
      hammerZh: '受敲擊時金屬離子層可平滑滑動而不斷裂金屬鍵，因離域電子海仍包圍陽離子 → 具展性與延性！',
      hammerEn: 'Layers of metal cations slide smoothly while the sea of delocalised e⁻ keeps holding them → malleable & ductile!',
      condExplainZh: '固態及熔融態均含有可自由移動的離域電子 (delocalised electrons)，故導電與導熱極佳。',
      condExplainEn: 'Delocalised electrons move freely in both solid and molten states → excellent conductor.',
      useZh: 'Cu：電線（高導電、具延性）；W：燈泡鎢絲（m.p. 3410°C）；Al：汽水罐、飛機外殼、高壓電纜（低密度、抗腐蝕、p.160）。',
      useEn: 'Cu: electric wires (high conductivity, ductile); W: filaments (m.p. 3410°C); Al: cans, aircraft bodies, overhead cables (low density, corrosion-resistant, p.160).',
      trapZh: '【Note 1 p.135 & Exam Practice Q4 水銀陷阱】汞 (Hg) 在常溫常壓下是「液體」（m.p. −39°C），但它依然屬於「巨型金屬結構」（不是簡單分子！），因它導電且由金屬鍵維繫！',
      trapEn: '[Note 1 p.135 & Exam Practice Q4] Mercury (Hg) is a LIQUID at r.t.p. (m.p. −39°C), yet it still has a GIANT METALLIC structure (NOT simple molecular)!'
    },
    Diamond: {
      key: 'Diamond', type: 'GC',
      nameZh: '金剛石 Diamond (巨型共價結構)', nameEn: 'Diamond (Giant Covalent)',
      mp: 3550, bp: 4827, hardZh: '無色晶體、極堅硬 (自然界最硬)', hardEn: 'Colourless crystal, Extremely Hard',
      coordZh: '每個 C 以強共價鍵連向 4 個鄰近 C，呈四面體 (tetrahedral) 三維無限延伸網絡。Exam corner p.181：繪圖須展示「不少於 4 個四面體單元」！',
      coordEn: 'Each C bonds to 4 others in a tetrahedral 3D network. Exam corner p.181: when drawing diamond, show NOT less than 4 tetrahedral units!',
      condS: false, condL: false, solWater: false,
      solWaterZh: '不溶（溶劑分子無法破壞龐大三維強共價鍵網絡）。',
      solWaterEn: 'Insoluble (solvents cannot break the extensive 3D network of strong covalent bonds).',
      solOrgZh: '不溶（不溶於任何有機溶劑）。',
      solOrgEn: 'Insoluble in all organic solvents.',
      forceZh: '龐大三維強共價鍵網絡 (每個 C 連 4 個 C)', forceEn: '3D network of strong covalent bonds (each C bonded to 4 C)',
      hammerZh: '四面體三維共價鍵網絡緊密互鎖，需破壞大量強共價鍵方可碎裂 → 極高硬度及極高熔點。',
      hammerEn: 'Rigid 3D tetrahedral covalent network resists deformation → extremely hard & very high m.p.',
      condExplainZh: '每個碳原子的 4 粒最外層電子全部用於共價鍵，沒有離域電子或自由離子 → 不導電！',
      condExplainEn: 'All 4 outer electrons of every C atom are used in covalent bonds → no mobile e⁻ → insulator!',
      useZh: '鑽頭（drill bits）、玻璃切割器（glass cutters）、珠寶。工業上常用「碳化矽 SiC」(m.p. 2730°C) 作較便宜替代品！',
      useEn: 'Drill bits, glass cutters, jewellery. Silicon carbide (SiC, m.p. 2730°C) is a cheaper giant covalent substitute!',
      trapZh: '【Mistake 4 p.146】必須寫「巨型共價結構 (giant covalent structure / network)」，絕不可寫「一條巨型共價鍵 (a giant covalent bond)」！另記 SiC 與 BN (氮化硼, DSE 2020) 亦屬巨型共價！',
      trapEn: '[Mistake 4 p.146] Write "giant covalent structure/network", NEVER "a giant covalent bond"! SiC and BN (boron nitride, DSE 2020) are also giant covalent!'
    },
    Graphite: {
      key: 'Graphite', type: 'GC',
      nameZh: '石墨 Graphite (巨型共價 · 層狀例外 ★)', nameEn: 'Graphite (Giant Covalent · Layered ★)',
      mp: 3730, bp: 4200, hardZh: '黑色固體、軟滑且脆 (Soft & brittle)', hardEn: 'Black solid, soft, slippery & brittle',
      coordZh: '扁平六角形層狀網絡：每個 C 只連 3 個鄰近 C，餘下第 4 粒最外層電子成為沿層平面移動的離域電子。',
      coordEn: 'Flat hexagonal layers: each C bonds to 3 others, leaving 1 delocalised e⁻ per C moving along the layers.',
      condS: true, condL: true, solWater: false,
      solWaterZh: '不溶（層內共價鍵極強）。',
      solWaterEn: 'Insoluble in water (strong covalent bonds within layers).',
      solOrgZh: '不溶（Ex 9.3(d) p.149：不溶於庚烷，因層內為強共價鍵，且石墨層間范德華力遠強於庚烷分子間的范德華力！）。',
      solOrgEn: 'Insoluble (Ex 9.3(d) p.149: insoluble in heptane — strong covalent bonds within layers & interlayer VDW forces are much stronger than VDW forces between heptane molecules!).',
      forceZh: '層內：強共價鍵 (每個 C 連 3 個 C)；層間：弱范德華力', forceEn: 'Within layers: strong covalent bonds; between layers: weak van der Waals forces',
      hammerZh: '層與層之間僅靠弱范德華力相連，受外力容易相對滑動 → 質軟滑膩（但本身是脆的、不具延性！），而熔化仍須破壞層內大量強共價鍵故熔點極高 (3730°C)！',
      hammerEn: 'Layers slide easily because only weak van der Waals forces hold them together (soft & brittle, NOT ductile!), yet melting requires breaking strong covalent bonds (3730°C)!',
      condExplainZh: '每個 C 只用 3 粒最外層電子鍵合，餘下第 4 粒成為沿平面自由移動的離域電子 → 非金屬卻能導電 (DSE 必考例外)！',
      condExplainEn: 'Each C bonds to 3 others, leaving 1 delocalised e⁻ per C moving along layers → conducts electricity!',
      useZh: '電極（導電、耐高溫、惰性）、固體潤滑劑、鉛筆芯（混黏土）。⚠️ Ex 9.7(b)(ii) p.157：不可用作電線，因為石墨「不具延性 / 易碎」！',
      useEn: 'Electrodes (conducts, high m.p., inert), lubricant, pencil lead. ⚠️ Ex 9.7(b)(ii) p.157: NOT used for electric wires because it is NOT ductile / brittle!',
      trapZh: '【Mistake 5 & Note 7 / 石墨烯 vs 石墨烷】① 雖層間有范德華力，石墨仍屬「巨型共價」（非簡單分子）！② 石墨烯 (Graphene) = 單層石墨（巨型共價、導電、比鋼低密度且抗腐蝕）；石墨烷 (Graphane) = 石墨烯加 H，每個 C 連 3C + 1H → 無離域電子 → 絕緣體！(p.158–159, Q11)',
      trapEn: '[Mistake 5 & Note 7] ① Graphite is GIANT COVALENT (not simple molecular) despite interlayer VDW! ② Graphene = single layer (conducts, giant covalent, lower density than steel); Graphane = graphene + H (each C bonds to 3C+1H → INSULATOR!).'
    },
    SiO2: {
      key: 'SiO2', type: 'GC',
      nameZh: '石英 SiO₂ (巨型共價結構)', nameEn: 'Quartz SiO₂ (Giant Covalent)',
      mp: 1713, bp: 2950, hardZh: '非常堅硬 (高熔點)', hardEn: 'Very Hard',
      coordZh: '每個 Si 連 4 個 O，每個 O 連 2 個 Si → 最簡原子比例 Si:O = 1:2，故化學式寫作 SiO₂（不存在獨立 SiO₂ 分子！）。',
      coordEn: 'Each Si bonds to 4 O; each O bonds to 2 Si → simplest ratio 1:2, formula SiO₂ (NO discrete SiO₂ molecules exist!).',
      condS: false, condL: false, solWater: false,
      solWaterZh: '不溶（但可與「熱濃 NaOH(aq)」緩慢反應生成 Na₂SiO₃，見 Patterns App）。',
      solWaterEn: 'Insoluble in water (but reacts slowly with hot conc. NaOH(aq) to form Na₂SiO₃).',
      solOrgZh: '不溶（不溶於有機溶劑）。',
      solOrgEn: 'Insoluble in organic solvents.',
      forceZh: '三維強 Si–O 共價鍵網絡 (每個 Si 連 4 個 O，每個 O 連 2 個 Si)', forceEn: '3D network of strong Si–O covalent bonds',
      hammerZh: '整個晶體由龐大強共價鍵網絡支撐，無弱滑移面 → 堅硬、難溶於水且熔點極高。',
      hammerEn: 'Continuous strong Si–O covalent network → very hard, insoluble in water, very high m.p.',
      condExplainZh: '所有最外層電子均被鎖定於共價鍵中，無自由電子或離子 → 不導電。',
      condExplainEn: 'No delocalised electrons or mobile ions → non-conductor.',
      useZh: '高溫熔爐內襯（furnace lining）、製造玻璃、砂紙、石英錶振盪器。',
      useEn: 'Furnace lining, glassmaking, sandpaper, quartz watch oscillators.',
      trapZh: '【課本勘誤提示 + Mistake 6】① Aristo 課本 p.150 與 p.174 誤將 SiO₂ 的沸點「2950°C」印作熔點！真實石英熔點約 1713°C、沸點 2950°C（同書 p.169 寫 1610°C、p.156 寫 1670°C）。② 與 CO₂ 不同，SiO₂ 並非由獨立分子組成！',
      trapEn: '[Textbook Erratum + Mistake 6] ① Aristo p.150 & p.174 mistakenly print 2950°C (quartz b.p.) as its m.p.! True quartz m.p. ≈ 1713°C, b.p. 2950°C (p.169 gives 1610°C; p.156 gives 1670°C). ② Unlike CO₂, SiO₂ has NO discrete molecules!'
    },
    I2: {
      key: 'I2', type: 'SM',
      nameZh: '碘 I₂ (簡單分子 · 黑色固體)', nameEn: 'Iodine I₂ (Simple Molecular · Black solid)',
      mp: 114, bp: 184, hardZh: '黑色固體、通常易碎、易昇華成紫色蒸氣', hardEn: 'Black solid, usually brittle, sublimes to purple vapour',
      coordZh: '獨立雙原子 I₂ 分子規則排列（常溫黑色固體），分子間僅靠弱范德華力維繫。',
      coordEn: 'Discrete diatomic I₂ molecules held in a regular lattice only by weak van der Waals forces.',
      condS: false, condL: false, solWater: false,
      solWaterZh: '微溶於水（呈棕色溶液 — Fig 9.13 p.144，並非完全不溶！）。',
      solWaterEn: 'Slightly soluble in water (brown solution — Fig 9.13 p.144, NOT completely insoluble!).',
      solOrgZh: '極易溶於有機溶劑（如庚烷 heptane 呈紫色溶液！Fig 9.15 p.145）。',
      solOrgEn: 'Very soluble in organic solvents (gives a PURPLE solution in heptane! Fig 9.15 p.145).',
      forceZh: '分子內：強 I–I 共價鍵；分子間：弱范德華力 (Weak van der Waals)', forceEn: 'Inside: strong I–I covalent bond; Between molecules: weak van der Waals forces',
      hammerZh: '獨立 I₂ 分子之間僅靠極弱的范德華力維繫（Table 9.2 p.152：簡單分子固體通常「易碎 / usually brittle」），低熔點，加熱黑色固體即昇華成紫色蒸氣！',
      hammerEn: 'Discrete I₂ molecules are held only by weak van der Waals forces (Table 9.2 p.152: usually brittle), low m.p., sublimes to purple vapour!',
      condExplainZh: '由電中性的 I₂ 分子組成，既無離域電子也無自由離子 → 固液態均不導電。⚠️ 簡單分子例外（p.143, DSE 2022 1B 1d）：HCl 與 NH₃ 溶於水時會與水反應生成自由離子，故其水溶液可導電！',
      condExplainEn: 'Neutral I₂ molecules → no mobile e⁻/ions → non-conductor. ⚠️ Exception (p.143, DSE 2022 1B 1d): HCl and NH₃ react with water to form mobile ions, so their aqueous solutions conduct!',
      useZh: '消毒碘酒、檢驗澱粉（變藍黑色）。',
      useEn: 'Antiseptic tincture of iodine, starch test (turns dark blue).',
      trapZh: '【Mistake 3 & Note 6】① 范德華力只存在於「分子之間」，絕不存在於分子內「原子之間」！② 聚合物／大分子（塑膠、蛋白質、碳水化合物）屬於「簡單分子結構」，不是巨型共價！',
      trapEn: '[Mistake 3 & Note 6] ① VDW forces exist BETWEEN molecules, NEVER between atoms inside a molecule! ② Polymers (plastics, proteins, carbohydrates) are SIMPLE MOLECULAR, NOT giant covalent!'
    },
    CO2: {
      key: 'CO2', type: 'SM', sublimes: true, defaultTemp: -100,
      nameZh: '乾冰 CO₂ (簡單分子 · −78.5°C 昇華 ★)', nameEn: 'Dry ice CO₂ (Simple Molecular · Sublimes −78.5°C ★)',
      mp: -78.5, bp: -78.5, hardZh: '白色固體、易碎（1 atm 下直接昇華）', hardEn: 'White solid, brittle (sublimes directly at 1 atm)',
      coordZh: '獨立直線形 O=C=O 分子（分子內為強 C=O 雙共價鍵），分子間僅靠極弱范德華力維繫（Fig 9.11 p.143）。',
      coordEn: 'Discrete linear O=C=O molecules (strong C=O double bonds inside), held together only by very weak VDW forces (Fig 9.11 p.143).',
      condS: false, condL: false, solWater: false,
      solWaterZh: '微溶於水（部分反應生成極弱的碳酸 H₂CO₃）。',
      solWaterEn: 'Slightly soluble in water (partially forms weak carbonic acid H₂CO₃).',
      solOrgZh: '可溶於有機溶劑（如庚烷）。',
      solOrgEn: 'Soluble in organic solvents (e.g. heptane).',
      forceZh: '分子內：強 C=O 雙共價鍵；分子間：極弱范德華力。',
      forceEn: 'Inside: strong C=O double covalent bonds; Between molecules: very weak VDW forces.',
      hammerZh: '常壓下加熱至 −78.5°C 時，只需極少能量即可克服分子間弱范德華力，直接由固態昇華為氣態（C=O 共價鍵完好無損！）。',
      hammerEn: 'At 1 atm and −78.5°C, tiny energy overcomes weak VDW forces so dry ice sublimes directly to gas while C=O covalent bonds stay intact!',
      condExplainZh: '由電中性的 CO₂ 分子組成，沒有離域電子或自由離子 → 不導電。',
      condExplainEn: 'Consists of neutral CO₂ molecules with no mobile electrons or ions → non-conductor.',
      useZh: '冰皮月餅保冷、演唱會舞台煙霧機（Fig 9.11 p.143 & p.146：直接昇華成氣體，不會產生液體弄濕包裝！）。',
      useEn: 'Packing ice mooncakes, stage fog effects (Fig 9.11 p.143 & p.146: sublimes directly to gas — no liquid left to wet packets!).',
      trapZh: '【What\x27s wrong p.154 & SiO₂ 對比】切勿說「共價物質全是低熔點氣體因共價鍵很弱」！共價鍵其實非常強，CO₂ 熔點低是因「分子間范德華力弱」；同族 SiO₂ 則是高熔點巨型共價固體！',
      trapEn: '[What\x27s wrong p.154] NEVER say covalent substances are low-m.p. because covalent bonds are weak! Covalent bonds are STRONG; CO₂ is a gas because VDW forces are weak (unlike giant covalent SiO₂)!'
    }
  };

  // Ch. 9.8 Fig 9.23 Unknown Substance Deduction Cases
  const DEDUCE_CASES = {
    SiC: {
      key: 'SiC', srcZh: 'Ex 9.6 (p.155)', nameZh: 'SiC 碳化矽', nameEn: 'SiC (Silicon carbide)',
      mp: '2730°C', bp: '—', solidCond: false, meltCond: false, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'high', 'no_s', 'no_m', 'GC'], result: 'GC', exc: false,
      resZh: '巨型共價結構 (GC)', resEn: 'Giant Covalent (GC)',
      whyZh: '高熔點 (2730°C) → 排除簡單分子；固態不導電 → 排除金屬與石墨；熔融態不導電 → 排除巨型離子 → 必為巨型共價結構！',
      whyEn: 'Very high m.p. (2730°C) → not SM; solid poor → not GM/graphite; molten poor → not GI → Giant covalent structure!'
    },
    P: {
      key: 'P', srcZh: 'CP 9.7 (p.156)', nameZh: '未知物 P (I₂)', nameEn: 'Unknown P (I₂)',
      mp: '114°C', bp: '184°C', solidCond: false, meltCond: false, aqCond: false, solW: '微溶 / Sl. sol.',
      path: ['start', 'low', 'low_no', 'SM'], result: 'SM', exc: false,
      resZh: '簡單分子結構 (SM)', resEn: 'Simple Molecular (SM)',
      whyZh: '低熔點 (114°C) 且低沸點 (184°C)，固態及液態均不導電 → 只需克服弱范德華力 → 簡單分子結構！',
      whyEn: 'Low m.p. (114°C) and b.p. (184°C), non-conductor in solid & molten states → Simple molecular structure!'
    },
    Q: {
      key: 'Q', srcZh: 'CP 9.7 (p.156)', nameZh: '未知物 Q (Al)', nameEn: 'Unknown Q (Al)',
      mp: '660°C', bp: '2470°C', solidCond: true, meltCond: true, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'high', 'yes_s', 'GM'], result: 'GM', exc: false,
      resZh: '巨型金屬結構 (GM)', resEn: 'Giant Metallic (GM)',
      whyZh: '高熔點 (660°C) 且固態及熔融態皆良好導電（具延展性，非石墨）→ 巨型金屬結構（如 Al）！',
      whyEn: 'High m.p. (660°C) and conducts in both solid and molten states (malleable, not graphite) → Giant metallic (e.g. Al)!'
    },
    R: {
      key: 'R', srcZh: 'CP 9.7 (p.156)', nameZh: '未知物 R (SiO₂)', nameEn: 'Unknown R (SiO₂)',
      mp: '1670°C', bp: '2230°C', solidCond: false, meltCond: false, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'high', 'no_s', 'no_m', 'GC'], result: 'GC', exc: false,
      resZh: '巨型共價結構 (GC)', resEn: 'Giant Covalent (GC)',
      whyZh: '高熔點 (1670°C) 且固態及熔融態均不導電 → 巨型共價結構（注意 CP 9.7 寫 SiO₂ 熔點 1670°C，對比 p.150 勘誤 2950°C）！',
      whyEn: 'High m.p. (1670°C), non-conductor when solid or molten → Giant covalent (note CP 9.7 gives 1670°C vs p.150 typo 2950°C)!'
    },
    S: {
      key: 'S', srcZh: 'CP 9.7 (p.156)', nameZh: '未知物 S (NaCl)', nameEn: 'Unknown S (NaCl)',
      mp: '801°C', bp: '1413°C', solidCond: false, meltCond: true, aqCond: true, solW: '易溶 / Sol.',
      path: ['start', 'high', 'no_s', 'yes_m', 'GI'], result: 'GI', exc: false,
      resZh: '巨型離子結構 (GI)', resEn: 'Giant Ionic (GI)',
      whyZh: '高熔點 (801°C)，固態不導電（離子固定），但熔融態與水溶液均導電（自由離子）→ 巨型離子結構！',
      whyEn: 'High m.p. (801°C), non-conductor when solid (fixed ions), conducts when molten/aq (mobile ions) → Giant ionic!'
    },
    DSE2021: {
      key: 'DSE2021', srcZh: 'DSE 2021 1A Q1', nameZh: 'DSE 2021 陷阱題', nameEn: 'DSE 2021 Trap',
      mp: '146°C', bp: '—', solidCond: false, meltCond: false, aqCond: false, solW: '易溶 / Sol.',
      path: ['start', 'low', 'low_no', 'SM'], result: 'SM', exc: true,
      excZh: '★ 易溶水 ≠ 離子！', excEn: '★ Soluble ≠ Ionic!',
      resZh: '簡單分子結構 (SM · 如葡萄糖)', resEn: 'Simple Molecular (e.g. glucose)',
      whyZh: '【DSE 2021 1A Q1, p.170 Q8】很多同學見「易溶於水」即誤選離子！但關鍵是「水溶液不導電」且熔點低 (146°C) → 絕非離子，必為簡單分子（如糖/尿素）！',
      whyEn: '[DSE 2021 1A Q1] Many pick ionic upon seeing "soluble in water"! Key: its aqueous solution does NOT conduct & low m.p. (146°C) → Simple molecular (e.g. glucose)!'
    },
    Hg: {
      key: 'Hg', srcZh: 'Note 1 / p.170 Q4', nameZh: '汞 Hg (水銀)', nameEn: 'Mercury Hg',
      mp: '−39°C', bp: '357°C', solidCond: true, meltCond: true, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'low', 'low_yes', 'GM'], result: 'GM', exc: true,
      excZh: '★ 液態金屬例外！', excEn: '★ Liquid Metal!',
      resZh: '巨型金屬結構 (GM · 例外)', resEn: 'Giant Metallic (Exception)',
      whyZh: '【Learning tip p.155 & Exam Practice Q4】雖為極低熔點液體 (−39°C)，但液態及固態均靠離域電子良好導電 → 必為「巨型金屬結構」（唯一常溫液態金屬）！',
      whyEn: '[p.155 & Exam Practice Q4] Although a liquid at r.t.p. (m.p. −39°C), it conducts well in solid & liquid states via delocalised e⁻ → Giant metallic (only liquid metal at r.t.p.)!'
    },
    Graphite: {
      key: 'Graphite', srcZh: 'Table 9.1 / Fig 9.23', nameZh: '石墨 Graphite', nameEn: 'Graphite',
      mp: '3730°C', bp: '4200°C', solidCond: true, meltCond: true, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'high', 'yes_s', 'GC'], result: 'GC', exc: true,
      excZh: '★ 導電非金屬例外！', excEn: '★ Conducting Non-metal!',
      resZh: '巨型共價結構 (GC · 例外)', resEn: 'Giant Covalent (Exception)',
      whyZh: '【Fig 9.23 p.155】高熔點且固態導電通常屬金屬，但「石墨」是唯一固態導電的非金屬／巨型共價例外（每個 C 餘下 1 粒離域電子；黑色、軟滑、不具延性）！',
      whyEn: '[Fig 9.23 p.155] High m.p. + solid conductor usually means metal, EXCEPT graphite — giant covalent with 1 delocalised e⁻ per C (black, soft, NOT ductile)!'
    },
    HCl: {
      key: 'HCl', srcZh: 'DSE 2022 1B 1d', nameZh: '氯化氫 HCl', nameEn: 'Hydrogen chloride HCl',
      mp: '−114°C', bp: '−85°C', solidCond: false, meltCond: false, aqCond: true, solW: '極易溶 (反應)',
      path: ['start', 'low', 'low_no', 'SM'], result: 'SM', exc: true,
      excZh: '★ 水溶液導電例外！', excEn: '★ Conducts in Aq!',
      resZh: '簡單分子結構 (SM · 例外)', resEn: 'Simple Molecular (Exception)',
      whyZh: '【Ch. 9.4 p.143 & DSE 2022】極低熔點 (−114°C)，純液態不導電 → 簡單分子！其水溶液導電是因 HCl 與水反應生成自由移動離子 (H⁺/H₃O⁺ 及 Cl⁻)，NH₃ 亦同！',
      whyEn: '[Ch. 9.4 p.143 & DSE 2022] Very low m.p. (−114°C), pure liquid non-conductor → Simple molecular! Aq conducts because HCl reacts with water to form mobile ions (same for NH₃)!'
    },
    BN: {
      key: 'BN', srcZh: 'DSE 2020 / Part Ex Q14', nameZh: '氮化硼 BN', nameEn: 'Boron nitride BN',
      mp: '2973°C', bp: '—', solidCond: false, meltCond: false, aqCond: false, solW: '不溶 / Insol.',
      path: ['start', 'high', 'no_s', 'no_m', 'GC'], result: 'GC', exc: false,
      resZh: '巨型共價結構 (GC)', resEn: 'Giant Covalent (GC)',
      whyZh: '【DSE 2020 1B Q3b(iii) & Part Ex Q14 p.175】由非金屬 B 與 N 組成，極高熔點 (2973°C) 且固態熔融態皆不導電 → 巨型共價結構（與金剛石相似）！',
      whyEn: '[DSE 2020 1B Q3b(iii) & p.175] Made of non-metals B & N, very high m.p. (2973°C), non-conductor when solid/molten → Giant covalent (diamond-like)!'
    }
  };

  // Quiz Banks
  const CLICK_QUIZ = [
    { qZh: '【點擊週期表】請點選電子排布為 2, 8, 7 的鹵素元素。', qEn: '[Click Periodic Table] Click the halogen with electronic arrangement 2, 8, 7.', ans: 'Cl', expZh: 'Cl (Z=17) 有 3 個電子層 (第 3 週期) 及 7 粒最外層電子 (第 VII 族)：2, 8, 7。', expEn: 'Cl (Z=17) has 3 shells (Period 3) and 7 outermost e⁻ (Group VII): 2, 8, 7.' },
    { qZh: '【點擊週期表】請點選位於第 3 週期的類金屬 (Metalloid)，具有巨型共價結構與半導體特性。', qEn: '[Click Periodic Table] Click the Period 3 metalloid with a giant covalent structure.', ans: 'Si', expZh: '矽 Si (Z=14) 位於第 3 週期第 IV 族，是典型的類金屬與半導體。', expEn: 'Silicon Si (Z=14) is the Period 3 Group IV metalloid with a giant covalent network.' },
    { qZh: '【點擊週期表】哪一種第 2 週期元素可形成金剛石與石墨兩種同素異形體？', qEn: '[Click Periodic Table] Which Period 2 element forms both diamond and graphite?', ans: 'C', expZh: '碳 C (2, 4) 可形成四面體網絡的金剛石與層狀導電的石墨。', expEn: 'Carbon C (2, 4) forms giant covalent allotropes diamond and graphite.' },
    { qZh: '【點擊週期表】請點選形成 +2 離子且與氧氣燃燒生成高熔點白色離子固體的第 3 週期鹼土金屬。', qEn: '[Click Periodic Table] Click the Period 3 alkaline earth metal that forms a +2 ion.', ans: 'Mg', expZh: '鎂 Mg (2, 8, 2) 屬第 II 族第 3 週期，失去 2 粒電子形成 Mg²⁺。', expEn: 'Magnesium Mg (2, 8, 2) is in Group II, Period 3 and loses 2 e⁻ to form Mg²⁺.' },
    { qZh: '【點擊週期表】請點選第 2 週期的貴氣體 (Noble gas)，最外層已有穩定八隅體。', qEn: '[Click Periodic Table] Click the Period 2 noble gas with a stable octet.', ans: 'Ne', expZh: '氖 Ne (2, 8) 屬第 0 族，以單原子分子存在，極不活潑。', expEn: 'Neon Ne (2, 8) is a Group 0 monatomic gas with a full octet.' },
    { qZh: '【點擊週期表】哪種第 2 週期非金屬元素以雙原子三鍵 (X≡X) 存在？', qEn: '[Click Periodic Table] Which Period 2 non-metal exists as a diatomic molecule with a triple bond?', ans: 'N', expZh: '氮 N (2, 5) 需共用 3 對電子形成 N≡N 三共價鍵。', expEn: 'Nitrogen N (2, 5) shares 3 pairs to form N≡N.' },
    { qZh: '【點擊週期表】請點選與 Cl 反應生成劇烈放熱白色晶體 NaCl 的鹼金屬。', qEn: '[Click Periodic Table] Click the alkali metal that forms NaCl with chlorine.', ans: 'Na', expZh: '鈉 Na (2, 8, 1) 失去 1 粒最外層電子轉移給 Cl 形成 Na⁺Cl⁻。', expEn: 'Sodium Na (2, 8, 1) transfers 1 electron to Cl to form ionic NaCl.' },
    { qZh: '【點擊週期表】請點選擁有 4 個電子層、最外層有 2 粒電子的元素。', qEn: '[Click Periodic Table] Click the element with 4 occupied shells and 2 outermost electrons.', ans: 'Ca', expZh: '鈣 Ca (Z=20) 電子排布為 2, 8, 8, 2 → 第 4 週期第 II 族（切記不是 2, 8, 10！）。', expEn: 'Calcium Ca (Z=20) has arrangement 2, 8, 8, 2 (Period 4, Group II — NOT 2, 8, 10!).' },
    { qZh: '【點擊週期表】請點選「不屬於任何一族」，且其最常見同位素不含任何中子 (0 n⁰) 的元素！', qEn: '[Click Periodic Table] Click the element that belongs to NO group and whose most abundant isotope has 0 neutrons!', ans: 'H', expZh: '【Ch. 5 & Ch. 6 雙重陷阱】氫 H 不屬於任何一族（獨立置於第 1 週期中央），且 ¹₁H (氕) 有 1 質子、0 中子、1 電子！', expEn: '[Ch. 5 & 6 Classic] Hydrogen H belongs to NO group, and ¹₁H contains 1 proton, 0 neutrons, and 1 electron!' },
    { qZh: '【點擊週期表】請點選最外層只有 2 粒電子、卻屬於第 0 族 (雙電子組態) 並用作充氣球/飛船的元素！', qEn: '[Click Periodic Table] Click the Group 0 noble gas with only 2 outermost electrons (duplet) used to fill airships!', ans: 'He', expZh: '氦 He (2) 擁有穩定雙電子組態 (duplet)，故歸類於第 0 族而非第 II 族；因密度低且不助燃，用於充飛船與氣球。', expEn: 'Helium He (2) has a stable duplet → Group 0 (not Group II); low density & non-flammable for airships/balloons.' }
  ];

  const MCQ_QUIZ = [
    {
      qZh: '同位素 ³⁵Cl 與 ³⁷Cl 具有相同的化學性質，最準確的原因為何？',
      qEn: 'Why do isotopes ³⁵Cl and ³⁷Cl have the SAME chemical properties?',
      optsZh: ['它們含有相同數目的中子', '它們具有相同的電子數目及電子排布 (2, 8, 7)', '它們具有相同的質量數', '它們的密度完全相同'],
      optsEn: ['They have the same number of neutrons', 'They have the same number of electrons and electronic arrangement (2, 8, 7)', 'They have the same mass number', 'They have identical densities'],
      ans: 1,
      expZh: '【Ch. 6 p.15 考評重點】同位素擁有「相同數目的質子與電子」⇒ 化學性質「相同 (same)」，物理性質（質量、密度、沸點）略有差異。區別：同族元素是「最外層電子數相同」⇒ 化學性質「相似 (similar)」。',
      expEn: '[Ch. 6 p.15] Isotopes have the SAME number of electrons ⇒ SAME chemical properties (slightly different physical properties). Contrast: same group elements have SIMILAR chemical properties!'
    },
    {
      qZh: '加熱碘晶體 I₂(s) 使其昇華成碘蒸氣 I₂(g) 時，被克服的主要作用力是什麼？',
      qEn: 'When solid iodine I₂(s) sublimes to I₂(g), which forces are overcome?',
      optsZh: ['強 I–I 共價鍵', '強離子鍵', '分子間的弱范德華力 (Weak van der Waals forces)', '金屬鍵'],
      optsEn: ['Strong I–I covalent bonds', 'Strong ionic bonds', 'Weak van der Waals forces between molecules', 'Metallic bonds'],
      ans: 2,
      expZh: '【DSE 最高頻陷阱】簡單分子物質熔化或沸騰時，絕不會斷裂分子內的強共價鍵，只會克服分子間微弱的范德華力！',
      expEn: '[Classic DSE Trap] Melting/subliming a simple molecular solid only overcomes weak van der Waals forces between molecules, NOT intramolecular covalent bonds!'
    },
    {
      qZh: '為何氯化鈉 NaCl 固體不導電，而熔融態 NaCl(l) 卻能導電？',
      qEn: 'Why does solid NaCl not conduct electricity, whereas molten NaCl(l) conducts?',
      optsZh: ['固體 NaCl 不含離子', '固體時離子固定於晶格不能移動；熔融後離子可自由移動', '熔融時產生了離域電子', '熔融時共價鍵斷裂釋出電子'],
      optsEn: ['Solid NaCl contains no ions', 'Ions are fixed in solid lattice but become mobile when molten', 'Delocalised electrons are formed on melting', 'Covalent bonds break to release electrons'],
      ans: 1,
      expZh: '離子化合物靠「可自由移動的離子 (mobile ions)」導電，切勿寫成「自由電子 (mobile electrons)」！',
      expEn: 'Ionic compounds conduct via MOBILE IONS (never write delocalised/mobile electrons for NaCl!).'
    },
    {
      qZh: '以下哪項正確描述銨離子 NH₄⁺ 中的鍵結？',
      qEn: 'Which statement correctly describes the bonding in an ammonium ion, NH₄⁺?',
      optsZh: ['含有 4 條離子鍵', '由 NH₃ 的孤電子對提供給 H⁺ 形成 1 條配位共價鍵，形成後 4 條 N–H 鍵等同', '氮原子違反八隅體規則，擁有 10 粒最外層電子', '只含有 3 條共價鍵與 1 條氫鍵'],
      optsEn: ['Contains 4 ionic bonds', 'N lone pair in NH₃ donates to H⁺ forming a dative covalent bond; all 4 N–H bonds become identical', 'N has 10 outermost electrons', 'Contains 3 covalent bonds and 1 hydrogen bond'],
      ans: 1,
      expZh: 'NH₃ 的 N 原子提供孤電子對給空軌域的 H⁺ 形成配位共價鍵；一旦形成，4 條 N–H 鍵長度與強度完全一致。',
      expEn: 'N donates its lone pair to H⁺ (dative covalent bond); once formed, all four N–H bonds are indistinguishable.'
    },
    {
      qZh: '石墨 (Graphite) 屬於巨型共價結構，卻同時質軟且能導電，正確解釋是：',
      qEn: 'Graphite has a giant covalent structure yet is soft and conducts electricity because:',
      optsZh: ['層間只有弱范德華力，且每個碳原子有 1 粒離域電子沿層平面移動', '它是由離子組成的層狀晶體', '層內共價鍵非常微弱', '所有電子都固定於四面體共價鍵內'],
      optsEn: ['Weak van der Waals forces exist between layers, and each C has 1 delocalised e⁻ along layers', 'It consists of layers of ions', 'Covalent bonds within layers are very weak', 'All outer electrons are locked in tetrahedral bonds'],
      ans: 0,
      expZh: '石墨每個 C 只與 3 個鄰近 C 成鍵，餘下 1 粒離域電子負責導電；六角碳層間靠弱范德華力相連故易滑動。',
      expEn: 'Each C bonds to 3 others leaving 1 delocalised e⁻ to conduct; weak van der Waals forces between layers allow sliding.'
    },
    {
      qZh: '外力敲擊氯化鈉晶體使其碎裂（脆性），微觀原因是：',
      qEn: 'Why is a NaCl crystal brittle when struck with a hammer?',
      optsZh: ['離子鍵本身非常脆弱', '離子層滑移令同性電荷離子相對，產生強烈靜電排斥令晶體裂開', '離域電子無法跟上層面移動', '水分子進入晶格破壞鍵結'],
      optsEn: ['Ionic bonds are inherently weak', 'Shifting layers brings like-charged ions opposite each other, causing strong repulsion', 'Delocalised electrons cannot keep up', 'Water molecules break the lattice'],
      ans: 1,
      expZh: '與金屬不同，離子晶格一旦錯位就會令正對正、負對負相斥而即時沿解理面斷裂。',
      expEn: 'Displacement aligns like charges (Na⁺ next to Na⁺, Cl⁻ next to Cl⁻), causing immediate repulsion and cleavage.'
    },
    {
      qZh: '硼 (B) 含兩種天然同位素：¹⁰B (20%) 與 ¹¹B (80%)，其相對原子質量為：',
      qEn: 'Boron consists of 20% ¹⁰B and 80% ¹¹B. Its relative atomic mass is:',
      optsZh: ['10.2', '10.5', '10.8', '11.0'],
      optsEn: ['10.2', '10.5', '10.8', '11.0'],
      ans: 2,
      expZh: 'RAM = 10 × 0.20 + 11 × 0.80 = 2.0 + 8.8 = 10.8（無單位！）。',
      expEn: 'RAM = 10 × 0.20 + 11 × 0.80 = 10.8 (no units!).'
    },
    {
      qZh: '元素 X (2, 8, 3) 與元素 Y (2, 6) 反應生成化合物的化學式與鍵結類型為：',
      qEn: 'Element X (2, 8, 3) reacts with Y (2, 6). The formula and bonding type are:',
      optsZh: ['XY，共價鍵', 'X₂Y₃，離子鍵', 'X₃Y₂，離子鍵', 'X₂Y₃，共價鍵'],
      optsEn: ['XY, covalent', 'X₂Y₃, ionic', 'X₃Y₂, ionic', 'X₂Y₃, covalent'],
      ans: 1,
      expZh: 'X 為 Al (失 3 e⁻ 成 X³⁺)，Y 為 O (得 2 e⁻ 成 Y²⁻)，電荷守恆需 2 個 X³⁺ 配 3 個 Y²⁻ → X₂Y₃ (Al₂O₃)，離子鍵。',
      expEn: 'X is Al (X³⁺) and Y is O (Y²⁻). Charge balance gives X₂Y₃ (Al₂O₃), ionic bonding.'
    },
    {
      qZh: '為何金屬銅 (Cu) 具有優良的展性 (Malleability)？',
      qEn: 'Why is copper metal malleable?',
      optsZh: ['銅原子之間只有弱范德華力', '陽離子層在外力下可滑動，而離域電子海仍持續維繫金屬鍵', '銅離子彼此互相排斥', '銅不含共價鍵亦不含靜電引力'],
      optsEn: ['Only weak van der Waals forces hold Cu atoms', 'Layers of metal cations slide over each other without breaking the metallic bond held by the sea of delocalised e⁻', 'Copper cations repel each other', 'Copper has no electrostatic attractions'],
      ans: 1,
      expZh: '金屬鍵是非方向性的，陽離子層滑動後依然被自由移動的離域電子海包圍，不會斷裂。',
      expEn: 'Metallic bonding is non-directional; the sea of delocalised electrons continues to hold sliding layers together.'
    },
    {
      qZh: '下列哪組物質「全部」屬於巨型共價結構 (Giant covalent structure)？',
      qEn: 'Which group consists ENTIRELY of giant covalent substances?',
      optsZh: ['金剛石、石墨、二氧化碳', '金剛石、石墨、石英 (SiO₂)', '石英、碘、矽', '氯化鈉、金剛石、石英'],
      optsEn: ['Diamond, graphite, CO₂', 'Diamond, graphite, quartz (SiO₂)', 'Quartz, iodine, silicon', 'NaCl, diamond, quartz'],
      ans: 1,
      expZh: '【DSE 高頻對比】SiO₂ 是巨型共價結構（高熔點固體），但同族的 CO₂ 是簡單分子結構（常溫氣體）！切勿混淆。',
      expEn: 'SiO₂ is giant covalent (high m.p. solid), whereas CO₂ is simple molecular (gas at r.t.p.)!'
    },
    {
      qZh: '【DSE 2015 經典陷阱】判斷陳述：「所有原子都含有質子、中子和電子。」是否正確？',
      qEn: '[HKDSE 2015 Classic Trap] Is the statement "All atoms contain protons, neutrons and electrons" true?',
      optsZh: ['正確，所有原子核都必含質子與中子', '錯誤，因為最常見的氫原子 ¹₁H (氕) 含有 0 粒中子！', '錯誤，因為貴氣體不含電子', '正確，但中子數必定等於質子數'],
      optsEn: ['True, every nucleus must contain both protons and neutrons', 'FALSE — the most common hydrogen atom ¹₁H contains 0 neutrons!', 'False, noble gases contain no electrons', 'True, and neutrons always equal protons'],
      ans: 1,
      expZh: '【Ch. 5 必考】¹₁H 原子只有 1 粒質子、1 粒電子及 0 粒中子，因此「所有原子都含中子」是錯誤陳述！',
      expEn: '[Ch. 5 Must-Know] ¹₁H has 1 proton, 1 electron, and 0 neutrons — so the statement is FALSE!'
    },
    {
      qZh: '【Ch. 6 必考】有關第 VII 族鹵素 (F₂, Cl₂, Br₂, I₂) 的描述，以下哪項「正確」？',
      qEn: '[Ch. 6] Which statement about Group VII halogens (F₂, Cl₂, Br₂, I₂) is CORRECT?',
      optsZh: ['固體碘 I₂(s) 是紫色固體，活潑性由上至下遞增', '固體碘 I₂(s) 是黑色固體（蒸氣為紫色），且鹵素活潑性由上至下遞減', '溴 Br₂ 是常溫下的黃綠色氣體', '鹵素的熔點由上至下遞減'],
      optsEn: ['Solid iodine I₂(s) is purple and reactivity increases down the group', 'Solid iodine I₂(s) is a BLACK solid (purple vapour), and halogen reactivity DECREASES down the group', 'Bromine Br₂ is a yellowish green gas at r.t.p.', 'Melting points of halogens decrease down the group'],
      ans: 1,
      expZh: '【Ch. 6 p.20】固體碘 = 黑色固體、碘蒸氣 = 紫色、碘水溶液 = 棕色；與 Group I/II 相反，鹵素的活潑性由上至下「遞減」(F₂ > Cl₂ > Br₂ > I₂)，熔沸點則遞增！',
      expEn: '[Ch. 6 p.20] Solid I₂ is BLACK (vapour is purple, aqueous is brown). Unlike metals, halogen reactivity DECREASES down the group while m.p./b.p. increase!'
    },
    {
      qZh: '【Ch. 6 必考】燈泡內通常充入哪種第 0 族貴氣體以防止高溫鎢絲被氧化？',
      qEn: '[Ch. 6] Which Group 0 noble gas is commonly used to fill electric light bulbs to prevent the tungsten filament from oxidising?',
      optsZh: ['氦氣 (He)', '氖氣 (Ne)', '氬氣 (Ar)', '氫氣 (H₂)'],
      optsEn: ['Helium (He)', 'Neon (Ne)', 'Argon (Ar)', 'Hydrogen (H₂)'],
      ans: 2,
      expZh: '【Ch. 6 p.22 陷阱】充燈泡用「氬氣 (Ar)」（惰性且空氣含量較高、成本低）；氖氣 (Ne) 用於霓虹廣告燈；氦氣 (He) 用於飛船與氣球！',
      expEn: '[Ch. 6 p.22] Argon (Ar) fills light bulbs; Neon (Ne) fills advertising signs; Helium (He) fills airships/balloons!'
    },
    {
      qZh: '【Ch. 6 綜合】為何氬 (Ar, RAM = 40.0) 在週期表排在鉀 (K, RAM = 39.1) 之前？且鈹 (Be) 與氯反應形成哪類化合物？',
      qEn: '[Ch. 6] Why does Ar (RAM 40.0) come before K (RAM 39.1) in the Periodic Table, and what type of compound does Be form with Cl?',
      optsZh: ['按 RAM 排列；BeCl₂ 為離子化合物', '按原子序數 (Z) 遞增排列 (Ar=18 < K=19)；BeCl₂ 為共價化合物 (Group II 例外！)', '按密度排列；BeCl₂ 為金屬化合物', '純屬歷史錯位；BeCl₂ 為離子化合物'],
      optsEn: ['Ordered by RAM; BeCl₂ is ionic', 'Ordered by increasing atomic number Z (18 < 19); BeCl₂ is a COVALENT compound (Group II exception!)', 'Ordered by density; BeCl₂ is metallic', 'Historical mistake; BeCl₂ is ionic'],
      ans: 1,
      expZh: '【Ch. 6 p.8 & p.19】現代週期表嚴格按原子序數 (質子數 Z) 遞增排列（故 Ar=18 在 K=19 之前）；且鈹 (Be) 是第 II 族重要例外，與非金屬形成共價化合物 BeCl₂！',
      expEn: '[Ch. 6 pp.8, 19] The Periodic Table is ordered by increasing atomic number Z (Ar=18 before K=19), and Beryllium forms covalent compounds like BeCl₂!'
    },
    {
      qZh: '【Ch. 7 DSEPP2012 必考定義】金屬鍵 (Metallic bond) 最準確的定義是離域電子與什麼之間的靜電引力？',
      qEn: '[Ch. 7 DSEPP2012] A metallic bond is the electrostatic attraction between delocalised electrons and:',
      optsZh: ['金屬原子 (Metal atoms)', '帶正電的金屬離子 (Positively charged metal ions)', '質子 (Protons)', '金屬陰離子 (Metal anions)'],
      optsEn: ['Metal atoms', 'Positively charged metal ions', 'Protons', 'Metal anions'],
      ans: 1,
      expZh: '【Ch. 7 p.69 Mistake 1】金屬鍵是「離域電子 (delocalised electrons)」與「金屬陽離子 (metal ions)」之間的靜電引力！切勿寫成「金屬原子」或「質子」，亦建議用 delocalised electrons 而非 free electrons！',
      expEn: '[Ch. 7 p.69 Mistake 1] Metallic bond is the electrostatic attraction between delocalised electrons and positively charged METAL IONS (never write "metal atoms" or "protons")!'
    },
    {
      qZh: '【Ch. 7 & 8 CE2007 經典陷阱】以下哪種物質「完全由非金屬元素組成」，卻屬於「離子化合物」？',
      qEn: '[Ch. 7 & 8 Classic Trap] Which substance is made ENTIRELY of non-metallic elements yet is an IONIC compound?',
      optsZh: ['氯化氫 HCl', '硝酸銨 NH₄NO₃', '四氯化碳 CCl₄', '氨 NH₃'],
      optsEn: ['Hydrogen chloride, HCl', 'Ammonium nitrate, NH₄NO₃', 'Tetrachloromethane, CCl₄', 'Ammonia, NH₃'],
      ans: 1,
      expZh: '【Ch. 7 p.70 Note 4 & Ch. 8 p.121】NH₄NO₃（及 NH₄Cl）雖全由非金屬元素組成，但含有 NH₄⁺ 與 NO₃⁻ 之間的「離子鍵」，同時在多原子離子內部含有共價鍵及配位共價鍵，故屬離子化合物！',
      expEn: '[Ch. 7 p.70 & Ch. 8 p.121] NH₄NO₃ (and NH₄Cl) consist only of non-metals yet are IONIC compounds (ionic bond between NH₄⁺ and NO₃⁻, plus covalent/dative bonds within ions)!'
    },
    {
      qZh: '【Ch. 7 DSE 2019 離子遷移實驗】把一粒紫色 KMnO₄ 晶體放在以「乙醇 (Ethanol)」濕潤的濾紙中央並接通直流電源，會有什麼現象？',
      qEn: '[Ch. 7 DSE 2019] A purple KMnO₄ crystal is placed on filter paper moistened with ETHANOL and connected to a DC supply. What is observed?',
      optsZh: ['紫色斑點向正極 (+) 移動', '紫色斑點向負極 (−) 移動', '沒有明顯紫色斑點移動，因乙醇不含可自由移動的離子而不導電', '紫色斑點同時向兩極移動'],
      optsEn: ['Purple spot moves toward the (+) electrode', 'Purple spot moves toward the (−) electrode', 'No observable migration — ethanol has no mobile ions and does not conduct electricity', 'Purple spot moves toward both electrodes'],
      ans: 2,
      expZh: '【Ch. 7.7 & DSE 2019】必須用 Na₂SO₄(aq) 等電解質水溶液濕潤濾紙提供自由離子導電，紫色 MnO₄⁻ 才會向正極 (+) 移動；乙醇是共價分子液體，不含自由移動離子，不會導電！',
      expEn: '[Ch. 7.7 & DSE 2019] An aqueous electrolyte like Na₂SO₄(aq) is required to conduct electricity so purple MnO₄⁻ migrates to (+). Ethanol consists of neutral molecules with no mobile ions!'
    },
    {
      qZh: '【Ch. 7 DSE 2021 U 形管凝膠】在重鉻酸銅(II) CuCr₂O₇ 凝膠通電實驗中，兩極附近分別出現什麼顏色？',
      qEn: '[Ch. 7 DSE 2021] In the CuCr₂O₇ U-tube gel ion migration experiment, what colours appear near the negative (−) and positive (+) electrodes?',
      optsZh: ['負極 (−)：藍色 (Cu²⁺)；正極 (+)：橙色 (Cr₂O₇²⁻)', '負極 (−)：橙色 (Cr₂O₇²⁻)；正極 (+)：藍色 (Cu²⁺)', '負極 (−)：綠色；正極 (+)：紫色', '兩極均保持無色'],
      optsEn: ['(−) electrode: blue (Cu²⁺); (+) electrode: orange (Cr₂O₇²⁻)', '(−) electrode: orange (Cr₂O₇²⁻); (+) electrode: blue (Cu²⁺)', '(−) electrode: green; (+) electrode: purple', 'Both remain colourless'],
      ans: 0,
      expZh: '【Ch. 7 Ex 7.4 p.91】帶正電的藍色 Cu²⁺ 陽離子被吸引向負極 (−)；帶負電的橙色 Cr₂O₇²⁻ 陰離子被吸引向正極 (+)！凝膠用來減慢混合以便清楚觀察。',
      expEn: '[Ch. 7 Ex 7.4 p.91] Positively charged blue Cu²⁺ migrates to the (−) electrode; negatively charged orange Cr₂O₇²⁻ migrates to the (+) electrode!'
    },
    {
      qZh: '【Ch. 7.5 化學式與括號陷阱】氫氧化鈣、硫酸鎂、氟化鎂的正確化學式及命名是：',
      qEn: '[Ch. 7.5] Which set gives the correct formulae and name for calcium hydroxide, magnesium sulphate, and MgF₂?',
      optsZh: ['CaOH₂、Mg(SO₄)、二氟化鎂 (Magnesium difluoride)', 'Ca(OH)₂、MgSO₄、氟化鎂 (Magnesium fluoride)', 'Ca(OH)₂、Mg(SO₄)、氟化鎂 (Magnesium fluoride)', 'Ca₂OH、MgSO₄、二氟化鎂 (Magnesium difluoride)'],
      optsEn: ['CaOH₂, Mg(SO₄), magnesium difluoride', 'Ca(OH)₂, MgSO₄, magnesium fluoride', 'Ca(OH)₂, Mg(SO₄), magnesium fluoride', 'Ca₂OH, MgSO₄, magnesium difluoride'],
      ans: 1,
      expZh: '【Ch. 7 p.83–84】多原子離子數目 > 1 時必須加括號 → Ca(OH)₂；數目 = 1 時不可加括號 → MgSO₄；離子化合物不加字首 di-/tri- → MgF₂ 稱為 Magnesium fluoride（不是 difluoride！）。',
      expEn: '[Ch. 7 pp.83–84] Brackets are required when polyatomic ion count > 1 (Ca(OH)₂), omitted when count = 1 (MgSO₄), and ionic names NEVER use di-/tri- prefixes (magnesium fluoride)!'
    },
    {
      qZh: '【Ch. 8.5 相對分子質量 vs 式量】以下哪項陳述「正確」？(RAM: N = 14.0, Mg = 24.3, Cl = 35.5, S = 32.1, O = 16.0)',
      qEn: '[Ch. 8.5] Which statement about relative molecular mass (RMM) and formula mass is CORRECT? (RAM: N=14.0, Mg=24.3, Cl=35.5, S=32.1, O=16.0)',
      optsZh: ['氮氣 (N₂) 的相對分子質量是 14.0 g', 'MgCl₂ 是離子化合物，應稱為「式量 (Formula mass) = 95.3」（沒有單位），不可稱為相對分子質量', 'SO₃ 的相對分子質量是 80.1 g', 'SO₄²⁻ 因為帶 2− 電荷，其式量比 SO₄ 少 2'],
      optsEn: ['The RMM of nitrogen gas (N₂) is 14.0 g', 'MgCl₂ is ionic, so we use FORMULA MASS = 95.3 (no units), NOT relative molecular mass', 'The RMM of SO₃ is 80.1 g', 'SO₄²⁻ has a formula mass 2 units smaller than SO₄ due to its 2− charge'],
      ans: 1,
      expZh: '【Ch. 8 p.119–120】1. N₂ 的 RMM = 2 × 14.0 = 28.0（沒有單位！）；2. MgCl₂ 等離子化合物不含獨立分子，只能說「式量 = 95.3」；3. 電子質量可忽略，電荷不影響式量！',
      expEn: '[Ch. 8 pp.119–120] 1. N₂ RMM = 28.0 (no units!). 2. Ionic MgCl₂ has no molecules, so only FORMULA MASS = 95.3 applies. 3. Electron mass is negligible!'
    },
    {
      qZh: '【Ch. 9 Note 1 水銀陷阱】汞 (Hg) 在常溫常壓下為液體（熔點 −39°C），且能良好導電。它具有哪種微觀結構？',
      qEn: '[Ch. 9 Note 1] Mercury (Hg) is a liquid at r.t.p. (m.p. −39°C) and conducts electricity well. What is its structure?',
      optsZh: ['簡單分子結構', '巨型金屬結構', '巨型離子結構', '巨型共價結構'],
      optsEn: ['Simple molecular structure', 'Giant metallic structure', 'Giant ionic structure', 'Giant covalent structure'],
      ans: 1,
      expZh: '【Ch. 9 Note 1 p.135 & Exam Practice Q4】切勿只看「常溫液體」就選簡單分子！汞是唯一常溫液態金屬，依靠離域電子導電，仍屬「巨型金屬結構」！',
      expEn: '[Ch. 9 p.135 & Exam Practice Q4] Do not pick simple molecular just because Hg is liquid! Mercury conducts via delocalised e⁻ and still has a GIANT METALLIC structure!'
    },
    {
      qZh: '【Ch. 9.3 晶格配位數 · DSE 2013】在氯化銫 (CsCl) 與氯化鈉 (NaCl) 晶體中，每個陽離子分別被多少個 Cl⁻ 離子包圍？CsCl 的化學式為何是 CsCl？',
      qEn: '[Ch. 9.3, DSE 2013] In CsCl and NaCl lattices, how many Cl⁻ ions surround each cation, and why is CsCl the formula?',
      optsZh: ['CsCl：6 個；NaCl：8 個；因為 Cs⁺ 較小', 'CsCl：8 個；NaCl：6 個；因每個 Cl⁻ 亦被 8 個 Cs⁺ 包圍，比例為 1:1', 'CsCl：8 個；NaCl：6 個；所以化學式應為 CsCl₈', '兩者皆為 4 個'],
      optsEn: ['CsCl: 6; NaCl: 8; because Cs⁺ is smaller', 'CsCl: 8; NaCl: 6; each Cl⁻ is also surrounded by 8 Cs⁺, giving a 1:1 ratio', 'CsCl: 8; NaCl: 6; so the formula is CsCl₈', 'Both are 4'],
      ans: 1,
      expZh: '【Skill corner 9.1–9.2 p.138–139】NaCl 為 6:6 配位；CsCl 因 Cs⁺ 半徑較大而採 8:8 配位！由於每個 Cs⁺ 與 Cl⁻ 均被 8 個異性離子包圍，最簡比例為 1:1 → CsCl（非 CsCl₈）！',
      expEn: '[pp.138–139] NaCl is 6:6; CsCl is 8:8 (larger Cs⁺). Each ion is surrounded by 8 oppositely charged ions, so the simplest ratio is 1:1 → CsCl (NOT CsCl₈)!'
    },
    {
      qZh: '【Ch. 9.8 · DSE 2021 1A Q1】某固體物質 X 熔點為 146°C，易溶於水，但其水溶液「不導電」。X 具有哪種結構？',
      qEn: '[DSE 2021 1A Q1] Solid X has m.p. 146°C, is soluble in water, and its aqueous solution does NOT conduct electricity. Its structure is:',
      optsZh: ['巨型離子結構', '巨型共價結構', '巨型金屬結構', '簡單分子結構'],
      optsEn: ['Giant ionic structure', 'Giant covalent structure', 'Giant metallic structure', 'Simple molecular structure'],
      ans: 3,
      expZh: '【p.170 Q8 經典陷阱】易溶於水 ≠ 離子化合物！X 的熔點低 (146°C) 且水溶液不導電（不含自由離子），因此必為簡單分子結構（例如葡萄糖 / 糖）！',
      expEn: '[p.170 Q8] Soluble in water ≠ ionic! Low m.p. (146°C) + non-conducting aqueous solution (no mobile ions) ⇒ Simple molecular (e.g. glucose)!'
    },
    {
      qZh: '【Ch. 9.4 · DSE 2022 1B 1d】關於簡單分子物質的溶解度與導電性，以下哪項「正確」？',
      qEn: '[Ch. 9.4, DSE 2022] Which statement about solubility and conductivity of simple molecular substances is CORRECT?',
      optsZh: ['所有簡單分子物質的水溶液均完全不導電', 'HCl 溶於水後會與水反應生成自由移動離子，因此其水溶液可導電；I₂ 溶於庚烷呈紫色', 'I₂ 完全不溶於水，且溶於庚烷後呈無色', '乾冰 CO₂ 昇華時必須斷裂強 C=O 共價鍵'],
      optsEn: ['No simple molecular substance ever conducts in aqueous solution', 'HCl reacts with water to form mobile ions so its aqueous solution conducts; I₂ gives a purple solution in heptane', 'I₂ is completely insoluble in water and colourless in heptane', 'Subliming dry ice breaks strong C=O covalent bonds'],
      ans: 1,
      expZh: '【p.143–145】HCl 與 NH₃ 是少數溶水後因「與水反應生成自由離子」而導電的簡單分子物質！另 I₂ 微溶於水（棕色），極易溶於有機溶劑庚烷（紫色）。',
      expEn: '[pp.143–145] HCl and NH₃ react with water to form mobile ions, so their aqueous solutions conduct! Also I₂ is slightly soluble in water (brown) and very soluble in heptane (purple).'
    },
    {
      qZh: '【Ch. 9.5 術語與結構陷阱】以下哪項關於共價物質的陳述「完全正確」？',
      qEn: '[Ch. 9.5] Which statement about covalent substances is COMPLETELY CORRECT?',
      optsZh: ['金剛石是由一條「巨型共價鍵」組成的晶體', '聚合物（如塑膠、蛋白質）屬於巨型共價結構', '石墨層間存在范德華力，因此它屬於簡單分子結構', '碳化矽 (SiC) 與氮化硼 (BN) 均屬於巨型共價結構，熔點極高'],
      optsEn: ['Diamond consists of a "giant covalent bond"', 'Polymers (e.g. plastics, proteins) have giant covalent structures', 'Graphite is simple molecular because VDW forces exist between its layers', 'Both silicon carbide (SiC) and boron nitride (BN) have giant covalent structures with very high m.p.'],
      ans: 3,
      expZh: '【Mistake 4, 5 & Note 6】A 錯：須寫「巨型共價結構」(非巨型共價鍵)；B 錯：聚合物屬簡單分子結構；C 錯：石墨屬巨型共價結構！SiC (2730°C) 與 BN (2973°C, DSE 2020) 皆為典型巨型共價化合物！',
      expEn: '[Mistakes 4–5 & Note 6] A: write "giant covalent structure". B: polymers are simple molecular. C: graphite is giant covalent! SiC and BN (DSE 2020) are classic giant covalent compounds!'
    },
    {
      qZh: '【Ch. 9 延伸學習 · Exam Practice Q11】為何「石墨烯 (Graphene)」能導電，但將氫原子加成其上生成的「石墨烷 (Graphane)」卻是絕緣體？另外為何石墨不可作電線？',
      qEn: '[Exam Practice Q11 & Ex 9.7] Why does graphene conduct while graphane (graphene + H) is an insulator, and why is graphite NOT used for electric wires?',
      optsZh: ['石墨烷每個 C 連向 3 個 C 與 1 個 H，沒有離域電子；石墨不具延性（易碎）', '石墨烷含有離子鍵；石墨熔點太低', '石墨烯含自由移動 C⁺ 離子；石墨不導電', '石墨烷是液體；石墨密度比銅高'],
      optsEn: ['In graphane each C bonds to 3 C and 1 H leaving no delocalised e⁻; graphite is not ductile (brittle)', 'Graphane has ionic bonds; graphite has a low m.p.', 'Graphene has mobile C⁺ ions; graphite does not conduct', 'Graphane is liquid; graphite is denser than copper'],
      ans: 0,
      expZh: '【p.157 Ex 9.7 & p.171 Q11】石墨烷中每個 C 的全部 4 粒最外層電子都用於共價鍵（3 個 C–C + 1 個 C–H），不再有離域電子！而石墨雖導電，但「不具延性 / 易碎」，故只能作電極而非電線。',
      expEn: '[p.157 & p.171 Q11] In graphane, all 4 outer e⁻ of each C are locked in covalent bonds (3 C–C + 1 C–H) → no delocalised e⁻! Graphite is NOT ductile / brittle, so it cannot be drawn into wires.'
    }
  ];

  // App State (English EMI default + Full 118 Periodic Table + Cantonese VO reading English chemistry terms!)
  const state = {
    lang: 'en',
    mode: 'atoms', // atoms | ionic | covalent | structures | quiz
    ptScope: 118, // 118 | 20 | 36
    ptColorMode: 'category', // category | shells | eneg
    selectedEl: BY_SYM.Na,
    liveCue: null,
    atomsSub: 'ram', // ram | groups
    groupKey: 'I', // I | II | VII | 0 | predict
    isoKey: 'Cl',
    isoPct: 75.4,
    // Ionic lab
    ionicSub: 'transfer', // transfer | migration | naming
    ionicMetal: BY_SYM.Na,
    ionicNonMetal: BY_SYM.Cl,
    ionicTransferProgress: 1,
    ionicAnimOn: true,
    ionicNotice: null,
    // Ch. 7.7 Ion Migration lab
    migExpKey: 'KMnO4', // KMnO4 | CuCr2O7 | Cr2SO43
    migEthanol: false,
    migReverse: false,
    // Ch. 7.4–7.5 Ionic Naming & Polyatomic builder
    namingCatId: 'Ca',
    namingAnId: 'OH',
    // Covalent / Metallic / RMM lab
    covSubMode: 'covalent', // covalent | metallic | rmm
    covMolKey: 'NH4',
    rmmKey: 'MgCl2',
    metalHammer: false,
    metalVoltage: false,
    // Structures lab
    structSub: 'models', // models | table | deduce
    structKey: 'NaCl',
    structTemp: 25,
    structHammer: false,
    structMolten: false,
    structVolt: false,
    deduceKey: 'SiC',
    // Quiz
    quizSub: 'click', // click | mcq
    quizIdx: 0,
    quizScore: 0,
    quizAnswered: false,
    quizChoice: null,
    quizFeedback: null,
    pulseSyms: []
  };

  // DOM refs
  const ptContainer = document.getElementById('ptContainer');
  const stageTitle = document.getElementById('stageTitle');
  const stageSub = document.getElementById('stageSub');
  const stageToolbar = document.getElementById('stageToolbar');
  const stageOverlayTL = document.getElementById('stageOverlayTL');
  const subWorkbench = document.getElementById('subWorkbench');
  const sidePanel = document.getElementById('sidePanel');
  const mainCanvas = document.getElementById('mainCanvas');

  // Helper: Group label aligned with HKDSE Ch. 6 (+ full 118 f-block support)
  function getGroupText(el, zh) {
    if (el.cat === 'lanthanide') return zh ? '鑭系元素 (f 區 · 第 6 週期)' : 'Lanthanide (f-block · Period 6)';
    if (el.cat === 'actinide') return zh ? '錒系元素 (f 區 · 第 7 週期)' : 'Actinide (f-block · Period 7)';
    if (el.g === 0) return zh ? '不屬任何族 (例外 ★)' : 'No Group (Exception ★)';
    const map = { 1: 'I', 2: 'II', 13: 'III', 14: 'IV', 15: 'V', 16: 'VI', 17: 'VII', 18: '0' };
    if (map[el.g]) {
      if (el.sym === 'He') return zh ? '第 0 族 (雙電子組態 ★)' : 'Group 0 (Duplet ★)';
      return zh ? `第 ${map[el.g]} 族` : `Group ${map[el.g]}`;
    }
    return zh ? '過渡金屬 (d 區)' : 'Transition Metal (d-block)';
  }

  // Helper: Ionic formula & ratio
  function computeIonicPair(m, nm) {
    const cM = m.shells[m.shells.length - 1]; // 1,2,3
    const cNM = 8 - nm.shells[nm.shells.length - 1]; // 1,2,3
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    const g = gcd(cM, cNM);
    const nM = cNM / g;
    const nNM = cM / g;
    const sub = n => (n === 1 ? '' : String(n).replace(/2/g, '₂').replace(/3/g, '₃'));
    const sup = (n, s) => (n === 1 ? s : `${n}${s}`).replace(/2/g, '²').replace(/3/g, '³').replace(/\+/g, '⁺').replace(/-/g, '⁻');
    return {
      cM, cNM, nM, nNM,
      formula: `${m.sym}${sub(nM)}${nm.sym}${sub(nNM)}`,
      mIon: `${m.sym}${sup(cM, '+')}`,
      nmIon: `${nm.sym}${sup(cNM, '-')}`
    };
  }

  // ---------- Full 3D Canvas Scene Dispatcher ----------
  const stage3D = create3DStage(mainCanvas, (api) => {
    if (state.mode === 'atoms' || state.mode === 'quiz') {
      drawBohr3D(api, state.selectedEl);
    } else if (state.mode === 'ionic') {
      if (state.ionicSub === 'migration') drawIonMigrationScene(api);
      else if (state.ionicSub === 'naming') drawIonicNamingScene(api);
      else drawIonicTransferScene(api);
    } else if (state.mode === 'covalent') {
      if (state.covSubMode === 'covalent') drawCovalentScene(api);
      else if (state.covSubMode === 'metallic') drawMetallicScene(api);
      else drawRmmScene(api);
    } else if (state.mode === 'structures') {
      if (state.structSub === 'deduce') drawDeduceFlowScene(api);
      else drawStructure3D(api);
    }
  });

  function push3DRing(items, api, w, h, center, r, tiltX, tiltZ, color, lw = 1.6, dashed = false, segs = 40) {
    const pts = [];
    for (let k = 0; k <= segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const lp = rotateLocal(Math.cos(a) * r, Math.sin(a) * r, 0, tiltX, tiltZ);
      pts.push(api.project({ x: center.x + lp.x, y: center.y + lp.y, z: center.z + lp.z }, w, h));
    }
    const cCenter = api.project(center, w, h);
    for (let k = 0; k < segs; k++) {
      const p1 = pts[k], p2 = pts[k + 1];
      const zMid = (p1.z + p2.z) * 0.5;
      const isFront = zMid < cCenter.z;
      items.push({
        z: zMid + 0.5,
        draw: () => {
          const { ctx } = api;
          ctx.save();
          ctx.globalAlpha = isFront ? 1.0 : 0.42;
          ctx.strokeStyle = color;
          ctx.lineWidth = lw * ((p1.scale + p2.scale) * 0.5) * (isFront ? 1.12 : 0.85);
          if (dashed) ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          ctx.restore();
        }
      });
    }
  }

  // Scene 1: Studio-Grade 3D Rotating Bohr Atom (Supports all 118 elements, 1–7 shells + electron comet trails!)
  function drawBohr3D(api, el) {
    const { ctx, w, h, state: cam, project, drawSphere, drawGlowOrb, drawCometTrail, drawStageBase3D } = api;
    drawStageBase3D(w, h, 140, 178);
    const shells = el.shells;
    const maxR = Math.min(w, h) * 0.40;
    const minR = shells.length >= 6 ? 34 : 44;
    const items = [];
    const nNeutrons = Math.max(0, (el.massNo || Math.round(el.ram)) - el.z);

    // 3D depth-sorted orbital rings & orbiting electrons with luminous comet trails
    shells.forEach((count, si) => {
      const frac = shells.length === 1 ? 0.62 : (si / (shells.length - 1));
      const r = shells.length === 1 ? Math.min(115, maxR * 0.72) : (minR + frac * (maxR - minR));
      const isOuter = si === shells.length - 1;
      const tiltX = (si % 2 === 0 ? 0.36 : -0.44) + si * 0.14;
      const tiltZ = si * 0.54;
      push3DRing(
        items, api, w, h, { x: 0, y: 0, z: 0 }, r, tiltX, tiltZ,
        isOuter ? 'rgba(217, 119, 6, 0.78)' : 'rgba(37, 99, 235, 0.42)',
        isOuter ? 2.25 : 1.25, false, 44
      );

      const omega = 1.18 - si * 0.12;
      const eSize = isOuter ? 8.6 : (count > 18 ? 4.3 : (count > 8 ? 5.2 : 6.1));
      const eColor = isOuter ? '#f59e0b' : '#2563eb';

      for (let ei = 0; ei < count; ei++) {
        const a = (ei / count) * Math.PI * 2 + cam.t * omega;
        const p = rotateLocal(Math.cos(a) * r, Math.sin(a) * r, 0, tiltX, tiltZ);
        const pr = project(p, w, h);

        // Luminous trailing arc behind orbiting electrons (clean & light on heavy shells)
        const showTrail = isOuter || count <= 18;
        let trailPts = null;
        if (showTrail) {
          trailPts = [];
          const trailSteps = isOuter ? 6 : 4;
          const arcSpan = isOuter ? 0.36 : 0.22;
          for (let ts = trailSteps; ts >= 0; ts--) {
            const ta = a - (ts / trailSteps) * arcSpan;
            const tp = rotateLocal(Math.cos(ta) * r, Math.sin(ta) * r, 0, tiltX, tiltZ);
            trailPts.push(project(tp, w, h));
          }
        }

        items.push({
          z: pr.z,
          draw: () => {
            if (trailPts) drawCometTrail(trailPts, eColor, (isOuter ? 3.8 : 2.1) * pr.scale);
            drawSphere(
              pr.x, pr.y, eSize * pr.scale, eColor,
              isOuter && count <= 8 ? 'e⁻' : '', '', 1,
              { glow: isOuter ? 1.2 : 0.55, rimColor: isOuter ? '#fffbeb' : '#bae6fd', zDepth: pr.z }
            );
          }
        });
      }
    });

    // Radiant nuclear core halo
    const center = project({ x: 0, y: 0, z: 0 }, w, h);
    items.push({
      z: center.z + 28,
      draw: () => drawGlowOrb(center.x, center.y, (el.z === 1 ? 42 : 52) * center.scale, '#ef4444', 0.42)
    });

    // 3D packed proton/neutron nucleon cluster (visually shows ¹₁H has 1 p⁺ & 0 n⁰!)
    const totalVis = Math.min(el.z + nNeutrons, 28);
    const visP = el.z === 1 ? 1 : Math.max(1, Math.round((el.z / Math.max(1, el.z + nNeutrons)) * totalVis));
    const nucRad = el.z === 1 ? 0 : Math.min(18, 7 + Math.sqrt(totalVis) * 2.15);
    for (let k = 0; k < totalVis; k++) {
      const phi = Math.acos(1 - (2 * (k + 0.5)) / totalVis);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const rr = totalVis === 1 ? 0 : nucRad * (0.45 + 0.55 * ((k % 3) / 2));
      const np = { x: Math.sin(phi) * Math.cos(theta) * rr, y: Math.cos(phi) * rr, z: Math.sin(phi) * Math.sin(theta) * rr };
      const pr = project(np, w, h);
      const isProton = k < visP;
      items.push({
        z: pr.z,
        draw: () => drawSphere(
          pr.x, pr.y, (totalVis === 1 ? 17 : 7.6) * pr.scale,
          isProton ? '#ef4444' : '#94a3b8',
          totalVis <= 4 ? (isProton ? 'p⁺' : 'n⁰') : '', '', 1,
          { metallic: !isProton, glow: isProton ? 0.45 : 0, rimColor: isProton ? '#fca5a5' : '#cbd5e1', zDepth: pr.z }
        )
      });
    }
    // Iridescent glass nuclear envelope & crisp symbol badge
    items.push({
      z: center.z - 22,
      draw: () => drawSphere(center.x, center.y, (el.z === 1 ? 23 : 26) * center.scale, '#f87171', `${el.sym}`, `${el.z}p⁺ ${nNeutrons}n⁰`, 0.30, { glass: true })
    });

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'left';
    const outer = shells[shells.length - 1];
    ctx.fillText(
      state.lang === 'zh'
        ? `${el.sym} (${el.zh}) · Z=${el.z} · 電子排布 ${shells.join(', ')} · 第 ${el.p} 週期 · 最外層 ${outer} e⁻ · ${nNeutrons} 中子`
        : `${el.sym} (${el.en}) · Z=${el.z} · ${shells.join(', ')} · Period ${el.p} · Outermost ${outer} e⁻ · ${nNeutrons} n⁰`,
      14, h - 16, Math.max(180, w - 180)
    );
  }

  function rotateLocal(x, y, z, rx, rz) {
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const x1 = x * cz - y * sz;
    const y1 = x * sz + y * cz;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y1 * cx - z * sx;
    const z2 = y1 * sx + z * cx;
    return { x: x1, y: y2, z: z2 };
  }

  // Scene 2: 3D Ionic Electron Transfer + Volumetric Dot-and-Cross (ALWAYS completes 8-e⁻ octet!)
  function drawIonicTransferScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawCross3D, drawBond, drawCometTrail, drawStageBase3D, pushLabel3D } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const m = state.ionicMetal;
    const nm = state.ionicNonMetal;
    const pair = computeIonicPair(m, nm);
    const prog = state.ionicAnimOn ? Math.min(1, Math.max(0, (Math.sin(t * 1.15 - 0.8) + 1) * 0.65)) : state.ionicTransferProgress;

    drawStageBase3D(w, h, 128, 225);
    const items = [];
    const lx = -126, rx = 126, cy = -4;
    const r = 74;

    // 3D iridescent glass valence spheres & orbital rings
    const pM = project({ x: lx, y: cy, z: 0 }, w, h);
    const pNM = project({ x: rx, y: cy, z: 0 }, w, h);
    items.push({ z: pM.z + 40, draw: () => drawSphere(pM.x, pM.y, r * 0.72 * pM.scale, '#3b82f6', '', '', 0.16, { glass: true }) });
    items.push({ z: pNM.z + 40, draw: () => drawSphere(pNM.x, pNM.y, r * pNM.scale, '#10b981', '', '', 0.16, { glass: true }) });

    push3DRing(items, api, w, h, { x: lx, y: cy, z: 0 }, r * 0.72, 0.18, 0, 'rgba(37, 99, 235, 0.78)', 2.1);
    push3DRing(items, api, w, h, { x: lx, y: cy, z: 0 }, r * 0.72, 1.35, 0.4, 'rgba(37, 99, 235, 0.28)', 1.0);
    push3DRing(items, api, w, h, { x: lx, y: cy, z: 0 }, r, 0.18, 0, `rgba(217, 119, 6, ${0.80 * (1 - prog * 0.82)})`, 1.9, true);

    push3DRing(items, api, w, h, { x: rx, y: cy, z: 0 }, r, 0.18, 0, 'rgba(5, 150, 105, 0.84)', 2.2);
    push3DRing(items, api, w, h, { x: rx, y: cy, z: 0 }, r, 1.32, -0.35, 'rgba(5, 150, 105, 0.28)', 1.0);

    // Metal inner shell 3D glowing dot spheres (8 or 2)
    const innerM = m.shells.length > 1 ? m.shells[m.shells.length - 2] : 2;
    for (let i = 0; i < innerM; i++) {
      const a = (i / innerM) * Math.PI * 2;
      const lp = rotateLocal(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 0, 0.18, 0);
      const pr = project({ x: lx + lp.x, y: cy + lp.y, z: lp.z }, w, h);
      items.push({ z: pr.z, draw: () => drawSphere(pr.x, pr.y, 6.2 * pr.scale, '#60a5fa', '', '', 1, { glow: 0.75 }) });
    }

    // Non-metal outer shell 3D glowing cross-jacks (×)
    const nmOuter = nm.shells[nm.shells.length - 1];
    const slotBase = Math.PI + 0.35;
    for (let i = 0; i < nmOuter; i++) {
      const a = slotBase + ((i + pair.cNM) / 8) * Math.PI * 2;
      const lp = rotateLocal(Math.cos(a) * r, Math.sin(a) * r, 0, 0.18, 0);
      const pr = project({ x: rx + lp.x, y: cy + lp.y, z: lp.z }, w, h);
      items.push({ z: pr.z, draw: () => drawCross3D(pr.x, pr.y, 6.2 * pr.scale, '#6ee7b7') });
    }

    // Empty 3D octet target rings on anion
    if (prog < 0.92) {
      for (let k = 0; k < pair.cNM; k++) {
        const a = slotBase + (k / 8) * Math.PI * 2;
        const lp = rotateLocal(Math.cos(a) * r, Math.sin(a) * r, 0, 0.18, 0);
        const pr = project({ x: rx + lp.x, y: cy + lp.y, z: lp.z }, w, h);
        items.push({
          z: pr.z + 1,
          draw: () => {
            ctx.save();
            ctx.strokeStyle = `rgba(255, 212, 121, ${0.65 * (1 - prog * 0.85)})`;
            ctx.setLineDash([3, 3]); ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(pr.x, pr.y, 9.2 * pr.scale, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        });
      }
    }

    // 3D transferring electrons (parabolic 3D arc with luminous golden comet trail!)
    const fromFirstMetal = Math.min(pair.cM, pair.cNM);
    for (let k = 0; k < pair.cNM; k++) {
      const isFromExtraMetal = k >= fromFirstMetal;
      const sLoc = rotateLocal(Math.cos((k - (pair.cM - 1) / 2) * 0.65) * r, Math.sin((k - (pair.cM - 1) / 2) * 0.65) * r, 0, 0.18, 0);
      const s3 = isFromExtraMetal ? { x: lx - 14, y: cy + r + 30 + (k - fromFirstMetal) * 16, z: 22 } : { x: lx + sLoc.x, y: cy + sLoc.y, z: sLoc.z };
      const tA = slotBase + (k / 8) * Math.PI * 2;
      const tLoc = rotateLocal(Math.cos(tA) * r, Math.sin(tA) * r, 0, 0.18, 0);
      const t3 = { x: rx + tLoc.x, y: cy + tLoc.y, z: tLoc.z };
      const arcLift = isFromExtraMetal ? -(28 + k * 10) : (48 + k * 16);
      const zArc = (k % 2 === 0 ? 1 : -1) * (32 + k * 12);

      const ptAt = (u) => project({
        x: s3.x + (t3.x - s3.x) * u,
        y: s3.y + (t3.y - s3.y) * u - Math.sin(u * Math.PI) * arcLift,
        z: s3.z + (t3.z - s3.z) * u + Math.sin(u * Math.PI) * zArc
      }, w, h);

      const trailPts = [];
      for (let s = 0; s <= 14; s++) trailPts.push(ptAt(s / 14));
      items.push({
        z: 10,
        draw: () => {
          ctx.save();
          ctx.strokeStyle = isFromExtraMetal ? 'rgba(147,197,253,0.45)' : 'rgba(255,212,121,0.48)';
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6;
          ctx.beginPath();
          trailPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
          ctx.restore();
        }
      });

      const cometPts = [];
      if (prog > 0.04 && prog < 0.98) {
        for (let s = 5; s >= 0; s--) cometPts.push(ptAt(Math.max(0, prog - s * 0.035)));
      }
      const pe = ptAt(prog);
      items.push({
        z: pe.z - 2,
        draw: () => {
          if (cometPts.length > 1) drawCometTrail(cometPts, '#ffd479', 5.0 * pe.scale);
          drawSphere(pe.x, pe.y, 7.8 * pe.scale, '#ffd479', '', '', 1, { glow: 1.4, rimColor: '#fffbeb' });
        }
      });
    }

    if (pair.cM < pair.cNM) {
      pushLabel3D(items, w, h, { x: lx, y: cy + r + 52, z: 22 }, zh ? `↑ 其餘 ${pair.nM - 1} 個 ${m.sym} 提供` : `↑ Other ${pair.nM - 1} ${m.sym}`, { color: '#93c5fd', border: '#60a5fa' });
    }
    if (pair.cM > pair.cNM) {
      const extraCount = pair.cM - pair.cNM;
      for (let e = 0; e < extraCount; e++) {
        const idx = pair.cNM + e;
        const sLoc = rotateLocal(Math.cos((idx - (pair.cM - 1) / 2) * 0.65) * r, Math.sin((idx - (pair.cM - 1) / 2) * 0.65) * r, 0, 0.18, 0);
        const s3 = { x: lx + sLoc.x, y: cy + sLoc.y, z: sLoc.z };
        const t3 = { x: rx - 10 + e * 14, y: cy + r + 38, z: -26 };
        const pe = project({
          x: s3.x + (t3.x - s3.x) * prog,
          y: s3.y + (t3.y - s3.y) * prog + Math.sin(prog * Math.PI) * 26,
          z: s3.z + (t3.z - s3.z) * prog - Math.sin(prog * Math.PI) * 24
        }, w, h);
        items.push({ z: pe.z - 2, draw: () => drawSphere(pe.x, pe.y, 7.4 * pe.scale, '#ffd479', '', '', 1, { glow: 1.2 }) });
      }
      pushLabel3D(items, w, h, { x: rx - 6, y: cy + r + 54, z: -26 }, zh ? `→ 其餘 ${pair.nNM - 1} 個 ${nm.sym}` : `→ Other ${pair.nNM - 1} ${nm.sym}`, { color: '#6ee7b7', border: '#34d399' });
    }

    // Electrostatic attraction beams once ions form
    if (prog > 0.72) {
      const aAlpha = (prog - 0.72) / 0.28;
      [-20, 0, 20].forEach(yo => {
        const a1 = project({ x: lx + r * 0.85, y: cy + yo, z: 0 }, w, h);
        const a2 = project({ x: rx - r * 1.05, y: cy + yo, z: 0 }, w, h);
        items.push({ z: (a1.z + a2.z) * 0.5, draw: () => drawBond(a1, a2, { dashed: true, color: `rgba(255,212,121,${0.72 * aAlpha})`, width: 2.3 }) });
      });
    }

    // 3D Nuclei spheres (metallic cation + glossy emerald anion)
    items.push({ z: pM.z, draw: () => drawSphere(pM.x, pM.y, 24.5 * pM.scale, '#2563eb', m.sym, prog > 0.78 ? pair.mIon.replace(m.sym, '') : '', 1, { metallic: true, glow: 0.55, rimColor: '#93c5fd' }) });
    items.push({ z: pNM.z, draw: () => drawSphere(pNM.x, pNM.y, 24.5 * pNM.scale, '#059669', nm.sym, prog > 0.78 ? pair.nmIon.replace(nm.sym, '') : '', 1, { glow: 0.55, rimColor: '#6ee7b7' }) });

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    // 2D-projected crisp glowing square brackets tracking 3D ion centers (multiplier IN FRONT!)
    if (prog > 0.78) {
      const alpha = (prog - 0.78) / 0.22;
      drawSquareBracket(ctx, pM.x, pM.y, (r + 18) * pM.scale, `${pair.nM > 1 ? pair.nM : ''}`, `${pair.mIon.replace(m.sym, '')}`, alpha, '#1d4ed8');
      drawSquareBracket(ctx, pNM.x, pNM.y, (r + 18) * pNM.scale, `${pair.nNM > 1 ? pair.nNM : ''}`, `${pair.nmIon.replace(nm.sym, '')}`, alpha, '#047857');
    }

    // Top HUD
    const totalE = pair.nM * pair.cM;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b45309';
    ctx.font = '800 18px sans-serif';
    ctx.fillText(`${pair.formula}   (${zh ? `共轉移 ${totalE} e⁻` : `${totalE} e⁻ transferred`})`, w * 0.5, 28);
    ctx.fillStyle = '#475569';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(
      zh ? `★ ${pair.nmIon} 最外層 = ${nmOuter}× + ${pair.cNM}● = 8 e⁻ (完整八隅體！)` : `★ ${pair.nmIon} outer shell = ${nmOuter}× + ${pair.cNM}● = 8 e⁻ (complete octet!)`,
      w * 0.5, 48
    );
  }

  // Scene 2B: Ch. 7.7 3D Ion Migration Animated Lab (3D Glass Slide & 3D Cylindrical U-Tube)
  function drawIonMigrationScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, pushBox3D, pushCylinder3D, drawStageBase3D, pushLabel3D } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const exp = ION_MIGRATION_EXPS[state.migExpKey];
    const leftIsPos = !state.migReverse;
    const isBlocked = exp.type === 'paper' && state.migEthanol;
    const drift = isBlocked ? 0.04 : (0.12 + ((t * 0.22) % 0.88));
    const items = [];

    if (exp.type === 'paper') {
      drawStageBase3D(w, h, 78, 225);
      // 3D bevelled glass microscope slide
      pushBox3D(items, w, h, 0, 26, 0, 324, 10, 104, '#94a3b8', { alpha: 0.26, stroke: 'rgba(226,232,240,0.45)' });
      // 3D moistened filter paper slab
      pushBox3D(items, w, h, 0, 17, 0, 288, 6, 82, isBlocked ? '#fef3c7' : '#e2e8f0', { alpha: 0.88, stroke: 'rgba(148,163,184,0.4)' });

      // 3D metallic crocodile clips (+ anode / - cathode)
      const drawClip3D = (x, isPos) => {
        const col = isPos ? '#ef4444' : '#3b82f6';
        pushBox3D(items, w, h, x, 10, 0, 24, 24, 52, col, { alpha: 0.92 });
        pushCylinder3D(items, w, h, { x, y: -2, z: 0 }, { x, y: -48, z: 0 }, 4, 4, '#64748b', { segs: 10, alpha: 0.9, capTop: true });
        const pt = project({ x, y: -56, z: 0 }, w, h);
        items.push({ z: pt.z, draw: () => drawSphere(pt.x, pt.y, 14 * pt.scale, col, isPos ? '+' : '−') });
        pushLabel3D(items, w, h, { x, y: -80, z: 0 }, isPos ? (zh ? '正極 (+)' : 'Anode (+)') : (zh ? '負極 (−)' : 'Cathode (−)'), { color: isPos ? '#fca5a5' : '#93c5fd', border: col });
      };
      drawClip3D(-144, leftIsPos);
      drawClip3D(144, !leftIsPos);

      const posDir = leftIsPos ? -1 : 1;
      const negDir = -posDir;
      const maxDist = 112;

      // Center crystal
      pushBox3D(items, w, h, 0, 8, 0, 14, 12, 14, exp.anion.col || exp.cation.col || '#475569', { alpha: 0.96 });

      // 3D migrating dye ribbon & hydrated ion spheres
      for (let i = 0; i < 6; i++) {
        const f = Math.min(1, drift * (0.35 + i * 0.14));
        const zOff = Math.sin(i * 2.1 + t * 1.5) * 20;
        const yOff = 6 - Math.abs(Math.cos(i * 1.7 + t * 2)) * 10;
        const anX = posDir * f * maxDist;
        const pAn = project({ x: anX, y: yOff, z: zOff }, w, h);
        items.push({
          z: pAn.z - 2,
          draw: () => drawSphere(pAn.x, pAn.y, (exp.anion.col ? 10 : 7) * pAn.scale, exp.anion.col || '#cbd5e1', i === 5 ? exp.anion.sym : '', '', exp.anion.col ? 0.86 : 0.25)
        });
        const catX = negDir * f * maxDist;
        const pCat = project({ x: catX, y: yOff, z: -zOff }, w, h);
        items.push({
          z: pCat.z - 2,
          draw: () => drawSphere(pCat.x, pCat.y, (exp.cation.col ? 10 : 7) * pCat.scale, exp.cation.col || '#cbd5e1', i === 5 ? exp.cation.sym : '', '', exp.cation.col ? 0.86 : 0.25)
        });
      }
      if (exp.anion.col && !isBlocked) {
        const len = drift * maxDist;
        pushBox3D(items, w, h, posDir * len * 0.5, 13, 0, len + 16, 2.5, 42, exp.anion.col, { alpha: 0.48, stroke: null });
      }
      if (exp.cation.col && !isBlocked) {
        const len = drift * maxDist;
        pushBox3D(items, w, h, negDir * len * 0.5, 13, 0, len + 16, 2.5, 42, exp.cation.col, { alpha: 0.48, stroke: null });
      }
      pushLabel3D(items, w, h, { x: posDir * Math.max(42, drift * maxDist * 0.8), y: 12, z: 54 }, isBlocked ? `${exp.anion.sym} (${zh ? '停滯' : 'No migration'})` : `${zh ? exp.anion.labelZh : exp.anion.labelEn}`, { color: exp.anion.col || '#cbd5e1' });
      pushLabel3D(items, w, h, { x: negDir * Math.max(42, drift * maxDist * 0.8), y: 12, z: -54 }, isBlocked ? `${exp.cation.sym} (${zh ? '停滯' : 'No migration'})` : `${zh ? exp.cation.labelZh : exp.cation.labelEn}`, { color: exp.cation.col || '#cbd5e1' });
    } else {
      // True 3D Cylindrical Glass U-Tube Gel Setup (CuCr₂O₇)
      drawStageBase3D(w, h, 134, 185);
      const armX = 82, topY = -88, botY = 38, rGlass = 26, rLiq = 21;
      const bandH = drift * (botY - topY - 42);
      const posX = leftIsPos ? -armX : armX;
      const negX = leftIsPos ? armX : -armX;

      // Bottom U-bend (10 curved 3D segments)
      const bendSegs = 10;
      for (let i = 0; i < bendSegs; i++) {
        const a0 = Math.PI - (i / bendSegs) * Math.PI;
        const a1 = Math.PI - ((i + 1) / bendSegs) * Math.PI;
        const p0 = { x: Math.cos(a0) * armX, y: botY + Math.sin(a0) * armX, z: 0 };
        const p1 = { x: Math.cos(a1) * armX, y: botY + Math.sin(a1) * armX, z: 0 };
        pushCylinder3D(items, w, h, p0, p1, rLiq, rLiq, '#15803d', { segs: 12, alpha: 0.78, stroke: null });
        pushCylinder3D(items, w, h, p0, p1, rGlass, rGlass, '#cbd5e1', { segs: 12, alpha: 0.16, glassShine: true, stroke: null, zBias: -2 });
      }
      // Left & right arms: rising migrating 3D coloured bands + dilute HCl(aq)
      pushCylinder3D(items, w, h, { x: posX, y: botY, z: 0 }, { x: posX, y: botY - bandH, z: 0 }, rLiq, rLiq, '#fb923c', { segs: 14, alpha: 0.82, capTop: true });
      pushCylinder3D(items, w, h, { x: negX, y: botY, z: 0 }, { x: negX, y: botY - bandH, z: 0 }, rLiq, rLiq, '#0ea5e9', { segs: 14, alpha: 0.82, capTop: true });
      // Upper HCl(aq)
      pushCylinder3D(items, w, h, { x: -armX, y: botY, z: 0 }, { x: -armX, y: topY + 18, z: 0 }, rLiq - 0.5, rLiq - 0.5, '#bae6fd', { segs: 14, alpha: 0.16, capTop: true, zBias: 1 });
      pushCylinder3D(items, w, h, { x: armX, y: botY, z: 0 }, { x: armX, y: topY + 18, z: 0 }, rLiq - 0.5, rLiq - 0.5, '#bae6fd', { segs: 14, alpha: 0.16, capTop: true, zBias: 1 });
      // Outer glass walls
      pushCylinder3D(items, w, h, { x: -armX, y: botY, z: 0 }, { x: -armX, y: topY, z: 0 }, rGlass, rGlass, '#e2e8f0', { segs: 16, alpha: 0.16, glassShine: true, rimStroke: 'rgba(255,255,255,0.55)' });
      pushCylinder3D(items, w, h, { x: armX, y: botY, z: 0 }, { x: armX, y: topY, z: 0 }, rGlass, rGlass, '#e2e8f0', { segs: 16, alpha: 0.16, glassShine: true, rimStroke: 'rgba(255,255,255,0.55)' });

      // Carbon graphite 3D electrodes
      const drawRod3D = (x, isPos) => {
        const col = isPos ? '#ef4444' : '#3b82f6';
        pushCylinder3D(items, w, h, { x, y: topY + 52, z: 0 }, { x, y: topY - 26, z: 0 }, 5.5, 5.5, '#334155', { segs: 12, alpha: 0.96, capTop: true, capBot: true });
        const pt = project({ x, y: topY - 34, z: 0 }, w, h);
        items.push({ z: pt.z, draw: () => drawSphere(pt.x, pt.y, 13 * pt.scale, col, isPos ? '+' : '−') });
      };
      drawRod3D(-armX, leftIsPos);
      drawRod3D(armX, !leftIsPos);

      pushLabel3D(items, w, h, { x: posX, y: botY - bandH - 18, z: 32 }, zh ? '橙色 Cr₂O₇²⁻ → (+)' : 'Orange Cr₂O₇²⁻ → (+)', { color: '#fdba74', border: '#fb923c' });
      pushLabel3D(items, w, h, { x: negX, y: botY - bandH - 18, z: 32 }, zh ? '藍色 Cu²⁺ → (−)' : 'Blue Cu²⁺ → (−)', { color: '#7dd3fc', border: '#0ea5e9' });
      pushLabel3D(items, w, h, { x: 0, y: botY + armX + 4, z: 32 }, zh ? 'CuCr₂O₇ 凝膠 (Gel)' : 'CuCr₂O₇ Gel', { color: '#86efac', border: '#16a34a' });
    }

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 14.5px sans-serif';
    ctx.fillText(zh ? exp.nameZh : exp.nameEn, 16, 26);
    if (exp.type === 'paper') {
      ctx.textAlign = 'center';
      ctx.fillStyle = isBlocked ? '#dc2626' : '#0f766e';
      ctx.font = '800 12.5px sans-serif';
      ctx.fillText(
        isBlocked
          ? (zh ? '⚠️ 乙醇 (Ethanol)：無自由離子 → 不導電，無離子遷移！(DSE 2019)' : '⚠️ Ethanol: NO mobile ions → NO migration! (DSE 2019)')
          : (zh ? '✓ 導電介質：Na₂SO₄(aq)（提供自由離子）' : '✓ Conducting medium: Na₂SO₄(aq)'),
        w * 0.5, 50
      );
    }
  }

  // Helper: Build formula for Ch. 7.4–7.5 Ionic Naming & Polyatomic Builder
  function buildPolyFormula(cat, an) {
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    const g = gcd(cat.charge, an.charge);
    const nC = an.charge / g;
    const nA = cat.charge / g;
    const sub = n => (n === 1 ? '' : String(n).replace(/2/g, '₂').replace(/3/g, '₃'));
    const cPart = nC > 1 ? (cat.poly ? `(${cat.sym})${sub(nC)}` : `${cat.sym}${sub(nC)}`) : cat.sym;
    const aPart = nA > 1 ? (an.poly ? `(${an.sym})${sub(nA)}` : `${an.sym}${sub(nA)}`) : an.sym;
    return { nC, nA, formula: `${cPart}${aPart}`, cPart, aPart };
  }

  // Scene 2C: Ch. 7.4–7.5 3D Ion Stoichiometry Cluster & Naming Builder
  function drawIonicNamingScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawBond, drawStageBase3D, pushLabel3D } = api;
    const zh = state.lang === 'zh';
    const cat = NAMING_CATIONS.find(c => c.id === state.namingCatId) || NAMING_CATIONS[3];
    const an = NAMING_ANIONS.find(a => a.id === state.namingAnId) || NAMING_ANIONS[3];
    const res = buildPolyFormula(cat, an);
    const sup = (n, s) => (n === 1 ? s : `${n}${s}`).replace(/2/g, '²').replace(/3/g, '³').replace(/\+/g, '⁺').replace(/-/g, '⁻');

    drawStageBase3D(w, h, 108, 185);
    const items = [];
    const total = res.nC + res.nA;
    const ringR = total <= 2 ? 78 : 96;
    const centers = [];

    // Helper: draw 3D ion or polyatomic cluster at (cx, cy, cz)
    const addIonCluster = (cx, cy, cz, isCat, ionObj) => {
      const col = isCat ? '#3b82f6' : '#10b981';
      const lbl = `${ionObj.sym}${sup(ionObj.charge, isCat ? '+' : '-')}`;
      if (ionObj.poly) {
        const satCount = ionObj.id === 'OH' ? 1 : (ionObj.id === 'NO2' ? 2 : (ionObj.id === 'NO3' || ionObj.id === 'CO3' ? 3 : 4));
        const dirs = satCount === 1 ? [[22, 0, 0]]
          : satCount === 2 ? [[18, 12, 0], [-18, 12, 0]]
          : satCount === 3 ? [[22, 0, 0], [-11, 0, 19], [-11, 0, -19]]
          : [[0, -22, 0], [20, 8, 0], [-10, 8, 18], [-10, 8, -18]];
        const pc = project({ x: cx, y: cy, z: cz }, w, h);
        items.push({ z: pc.z, draw: () => drawSphere(pc.x, pc.y, 16.5 * pc.scale, isCat ? '#60a5fa' : '#f59e0b', ionObj.id === 'NH4' ? 'N' : ionObj.sym[0], '', 1, { metallic: isCat, glow: 0.35, zDepth: pc.z }) });
        dirs.forEach(d => {
          const ps = project({ x: cx + d[0], y: cy + d[1], z: cz + d[2] }, w, h);
          items.push({ z: (pc.z + ps.z) * 0.5 + 1, draw: () => drawBond(pc, ps, { width: 3.4, color: '#cbd5e1' }) });
          items.push({ z: ps.z, draw: () => drawSphere(ps.x, ps.y, 10 * ps.scale, ionObj.id === 'NH4' ? '#e2e8f0' : '#ef4444', ionObj.id === 'NH4' ? 'H' : 'O', '', 1, { zDepth: ps.z }) });
        });
        items.push({ z: pc.z + 25, draw: () => drawSphere(pc.x, pc.y, 34 * pc.scale, col, '', '', 0.17, { glass: true }) });
        pushLabel3D(items, w, h, { x: cx, y: cy - 39, z: cz }, lbl, { color: isCat ? '#93c5fd' : '#6ee7b7', border: col });
      } else {
        const pc = project({ x: cx, y: cy, z: cz }, w, h);
        items.push({ z: pc.z, draw: () => drawSphere(pc.x, pc.y, 24.5 * pc.scale, col, ionObj.sym, sup(ionObj.charge, isCat ? '+' : '-'), 1, { metallic: isCat, glow: 0.45, zDepth: pc.z }) });
      }
    };

    for (let i = 0; i < res.nC; i++) {
      const a = -Math.PI * 0.5 - ((i + 0.5) / res.nC) * Math.PI * 0.9;
      const p = { x: Math.cos(a) * ringR - 22, y: -12 + Math.sin(cam.t * 2 + i) * 6, z: Math.sin(a) * ringR * 0.75, isCat: true };
      centers.push(p);
      addIonCluster(p.x, p.y, p.z, true, cat);
    }
    for (let i = 0; i < res.nA; i++) {
      const a = -Math.PI * 0.5 + ((i + 0.5) / res.nA) * Math.PI * 0.9;
      const p = { x: Math.cos(a) * ringR + 22, y: -12 + Math.cos(cam.t * 2 + i) * 6, z: Math.sin(a) * ringR * 0.75, isCat: false };
      centers.push(p);
      addIonCluster(p.x, p.y, p.z, false, an);
    }

    // Electrostatic attraction beams between cations and anions
    centers.filter(c => c.isCat).forEach(pc => {
      centers.filter(c => !c.isCat).forEach(pa => {
        const p1 = project(pc, w, h), p2 = project(pa, w, h);
        items.push({ z: (p1.z + p2.z) * 0.5 + 2, draw: () => drawBond(p1, p2, { dashed: true, color: 'rgba(255,212,121,0.45)', width: 2.0 }) });
      });
    });

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a'; ctx.font = '800 14.5px sans-serif';
    ctx.fillText(zh ? 'Ch. 7.4–7.5 3D 離子配平與命名規則 (Criss-Cross & 括號法)' : 'Ch. 7.4–7.5 3D Ionic Formula & Naming Builder', 16, 26);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b45309'; ctx.font = '900 32px sans-serif';
    ctx.fillText(res.formula, w * 0.5, 58);
    ctx.fillStyle = '#334155'; ctx.font = '700 14px sans-serif';
    ctx.fillText(`${cat.en} ${an.en}   (${res.nC} × ${cat.sym}${sup(cat.charge, '+')}  +  ${res.nA} × ${an.sym}${sup(an.charge, '-')})`, w * 0.5, 80);

    let badge = zh
      ? `總電荷 = ${res.nC}(+${cat.charge}) + ${res.nA}(−${an.charge}) = 0 (電中性 ✓)`
      : `Net charge = ${res.nC}(+${cat.charge}) + ${res.nA}(−${an.charge}) = 0 (neutral ✓)`;
    if (cat.nonMetalIonic) badge = zh ? `★ DSE 陷阱：${res.formula} 全由非金屬組成，卻是「離子化合物」！(CE2007)` : `★ Trap: ${res.formula} contains ONLY non-metals yet is IONIC!`;
    else if (an.poly && res.nA > 1) badge = zh ? `★ 多原子離子 ${an.sym} 數目 = ${res.nA} (>1)，必須加括號 → ${res.formula}！` : `★ Polyatomic count = ${res.nA} (>1) → brackets REQUIRED!`;
    else if (an.poly && res.nA === 1) badge = zh ? `★ 多原子離子 ${an.sym} 數目 = 1，不可加括號（切勿寫 ${cat.sym}(${an.sym})）！` : `★ Polyatomic count = 1 → NO brackets!`;
    ctx.fillStyle = '#dc2626'; ctx.font = '700 12px sans-serif';
    ctx.fillText(badge, w * 0.5, h - 18, Math.max(200, w - 190));
  }

  function drawSquareBracket(ctx, cx, cy, size, mult, charge, alpha, color) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 4;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const h = size;
    const w = size + 8;
    ctx.beginPath();
    ctx.moveTo(cx - w + 12, cy - h); ctx.lineTo(cx - w, cy - h); ctx.lineTo(cx - w, cy + h); ctx.lineTo(cx - w + 12, cy + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w - 12, cy - h); ctx.lineTo(cx + w, cy - h); ctx.lineTo(cx + w, cy + h); ctx.lineTo(cx + w - 12, cy + h);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '800 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(charge, cx + w + 6, cy - h + 8);
    if (mult) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#b45309';
      ctx.font = '900 22px sans-serif';
      ctx.fillText(mult, cx - w - 9, cy + 6);
    }
    ctx.restore();
  }

  // Scene 3A: Studio 3D Covalent & Dative Covalent Overlapping Valence Clouds + Dot-and-Cross
  function drawCovalentScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawCross3D, drawBond, drawGlowOrb, drawStageBase3D } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const m = COV_MOLS[state.covMolKey];
    const pulse = 1 + Math.sin(t * 3.2) * 0.08;
    drawStageBase3D(w, h, 134, 182);
    const items = [];
    const r = 64;

    const addCloud = (p3, rad, col) => {
      const pr = project(p3, w, h);
      items.push({ z: pr.z + 36, draw: () => drawSphere(pr.x, pr.y, rad * pr.scale, col, '', '', 0.16, { glass: true }) });
      push3DRing(items, api, w, h, p3, rad, 0.25, 0.1, col, 1.55, false, 34);
    };

    const addElectron3D = (p3, type, col, rad = 5.8) => {
      const pr = project(p3, w, h);
      items.push({
        z: pr.z - 2,
        draw: () => (type === 'dot' ? drawSphere(pr.x, pr.y, rad * pr.scale, col, '', '', 1, { glow: 1.05, rimColor: '#fffbeb' }) : drawCross3D(pr.x, pr.y, rad * pr.scale, col))
      });
    };

    if (m.atoms.length === 2) {
      const dx = 48;
      const pL = { x: -dx, y: 0, z: 0 }, pR = { x: dx, y: 0, z: 0 };
      addCloud(pL, r, '#7eb3ff');
      addCloud(pR, r, '#6ee7b7');
      const prL = project(pL, w, h), prR = project(pR, w, h);
      const prMid = project({ x: 0, y: 0, z: 0 }, w, h);
      // Radiant shared-electron density halo in overlap zone
      items.push({ z: prMid.z + 10, draw: () => drawGlowOrb(prMid.x, prMid.y, 44 * prMid.scale * pulse, '#ffd479', 0.42) });
      items.push({ z: prMid.z + 4, draw: () => drawBond(prL, prR, { order: m.bonds, width: 4.4, color: 'rgba(186, 230, 253, 0.72)' }) });
      items.push({ z: prL.z, draw: () => drawSphere(prL.x, prL.y, 20 * prL.scale, '#3b82f6', m.atoms[0], '', 1, { glow: 0.4, zDepth: prL.z }) });
      items.push({ z: prR.z, draw: () => drawSphere(prR.x, prR.y, 20 * prR.scale, '#10b981', m.atoms[1], '', 1, { glow: 0.4, zDepth: prR.z }) });
      for (let i = 0; i < m.bonds; i++) {
        const yOff = (i - (m.bonds - 1) / 2) * 18;
        addElectron3D({ x: -7, y: yOff, z: 0 }, 'dot', '#ffd479', 6.0 * pulse);
        addElectron3D({ x: 7, y: yOff, z: 0 }, 'cross', '#ffd479', 6.0 * pulse);
      }
      const lpL = m.lpSide ? m.lpSide[0] : m.lp / 2;
      const lpR = m.lpSide ? m.lpSide[1] : m.lp / 2;
      for (let i = 0; i < lpL; i++) {
        const a = Math.PI + (i - (lpL - 1) / 2) * 0.9;
        addElectron3D({ x: -dx + Math.cos(a) * r, y: Math.sin(a) * r - 5, z: 4 }, 'dot', '#7eb3ff', 4.6);
        addElectron3D({ x: -dx + Math.cos(a) * r, y: Math.sin(a) * r + 5, z: -4 }, 'dot', '#7eb3ff', 4.6);
      }
      for (let i = 0; i < lpR; i++) {
        const a = (i - (lpR - 1) / 2) * 0.9;
        addElectron3D({ x: dx + Math.cos(a) * r, y: Math.sin(a) * r - 5, z: 4 }, 'cross', '#6ee7b7', 4.6);
        addElectron3D({ x: dx + Math.cos(a) * r, y: Math.sin(a) * r + 5, z: -4 }, 'cross', '#6ee7b7', 4.6);
      }
    } else if (m.formula === 'CO₂') {
      const dx = 92;
      const pC = { x: 0, y: 0, z: 0 }, pL = { x: -dx, y: 0, z: 0 }, pR = { x: dx, y: 0, z: 0 };
      addCloud(pC, r, '#b388ff');
      addCloud(pL, r, '#f87171');
      addCloud(pR, r, '#f87171');
      const prC = project(pC, w, h);
      items.push({ z: prC.z, draw: () => drawSphere(prC.x, prC.y, 20 * prC.scale, '#94a3b8', 'C', '', 1, { metallic: true, zDepth: prC.z }) });
      [-1, 1].forEach(dir => {
        const pO = { x: dir * dx, y: 0, z: 0 };
        const prO = project(pO, w, h);
        const prM = project({ x: dir * dx * 0.5, y: 0, z: 0 }, w, h);
        items.push({ z: prM.z + 8, draw: () => drawGlowOrb(prM.x, prM.y, 34 * prM.scale * pulse, '#ffd479', 0.34) });
        items.push({ z: prM.z + 4, draw: () => drawBond(prC, prO, { order: 2, width: 3.8, color: 'rgba(226, 232, 240, 0.78)' }) });
        items.push({ z: prO.z, draw: () => drawSphere(prO.x, prO.y, 20 * prO.scale, '#ef4444', 'O', '', 1, { glow: 0.35, zDepth: prO.z }) });
        [-10, 10].forEach(yo => {
          addElectron3D({ x: dir * dx * 0.5 - 6, y: yo, z: 0 }, 'dot', '#ffd479', 5.6 * pulse);
          addElectron3D({ x: dir * dx * 0.5 + 6, y: yo, z: 0 }, 'cross', '#ffd479', 5.6 * pulse);
        });
        addElectron3D({ x: dir * (dx + r * 0.88), y: -20, z: 6 }, 'cross', '#f87171', 4.6);
        addElectron3D({ x: dir * (dx + r * 0.88), y: -12, z: -6 }, 'cross', '#f87171', 4.6);
        addElectron3D({ x: dir * (dx + r * 0.88), y: 12, z: 6 }, 'cross', '#f87171', 4.6);
        addElectron3D({ x: dir * (dx + r * 0.88), y: 20, z: -6 }, 'cross', '#f87171', 4.6);
      });
    } else {
      const centerSym = m.atoms[0];
      const others = m.atoms.slice(1);
      const isBF4 = m.formula === 'BF₄⁻';
      const p0 = { x: 0, y: 0, z: 0 };
      const pr0 = project(p0, w, h);
      addCloud(p0, r * 1.02, '#b388ff');
      items.push({ z: pr0.z, draw: () => drawSphere(pr0.x, pr0.y, 21 * pr0.scale, centerSym === 'O' ? '#ef4444' : centerSym === 'N' ? '#3b82f6' : centerSym === 'B' ? '#14b8a6' : '#94a3b8', centerSym, '', 1, { glow: 0.42, zDepth: pr0.z }) });

      // True 3D VSEPR directions!
      const D = 88;
      const dirs = others.length === 2
        ? [{ x: -D * 0.79, y: D * 0.61, z: 0 }, { x: D * 0.79, y: D * 0.61, z: 0 }]
        : others.length === 3
          ? [{ x: D * 0.92, y: D * 0.38, z: 0 }, { x: -D * 0.46, y: D * 0.38, z: D * 0.8 }, { x: -D * 0.46, y: D * 0.38, z: -D * 0.8 }]
          : [{ x: 0, y: -D, z: 0 }, { x: -D * 0.47, y: D * 0.33, z: D * 0.81 }, { x: -D * 0.47, y: D * 0.33, z: -D * 0.81 }, { x: D * 0.94, y: D * 0.33, z: 0 }];

      others.forEach((sym, i) => {
        const isDativeH = sym === 'H⁺';
        const isDativeF = sym === 'F⁻';
        const isDativeAtom = isDativeH || isDativeF;
        const cleanSym = isDativeH ? 'H' : isDativeF ? 'F' : sym;
        const satR = cleanSym === 'F' ? r * 0.72 : r * 0.6;
        const pos = dirs[i];
        const pr = project(pos, w, h);
        addCloud(pos, satR, isDativeAtom ? '#ffd479' : '#6ee7b7');
        items.push({ z: pr.z, draw: () => drawSphere(pr.x, pr.y, (cleanSym === 'F' ? 16.5 : 13.5) * pr.scale, cleanSym === 'F' ? '#a3e635' : '#e2e8f0', cleanSym, '', 1, { glow: isDativeAtom ? 0.65 : 0.2, zDepth: pr.z }) });

        // Radiant 3D bond cylinder (coordinate arrow glow for dative bonds!)
        if (isDativeAtom) {
          const from = isDativeF ? pr : pr0;
          const to = isDativeF ? pr0 : pr;
          const prMid = project({ x: pos.x * 0.5, y: pos.y * 0.5, z: pos.z * 0.5 }, w, h);
          items.push({ z: prMid.z + 6, draw: () => drawGlowOrb(prMid.x, prMid.y, 34 * prMid.scale * pulse, '#ffd479', 0.48) });
          items.push({ z: (pr.z + pr0.z) * 0.5, draw: () => drawBond(from, to, { color: '#ffd479', width: 4.4, arrow: true, glow: true }) });
        } else {
          items.push({ z: (pr.z + pr0.z) * 0.5 + 1, draw: () => drawBond(pr0, pr, { color: 'rgba(186, 230, 253, 0.72)', width: 3.6 }) });
        }

        // Shared electron pair in 3D overlap zone
        const mx = pos.x * 0.56, my = pos.y * 0.56, mz = pos.z * 0.56;
        if (isDativeH) {
          addElectron3D({ x: mx - 5, y: my, z: mz + 3 }, 'dot', '#ff7b7b', 6.2 * pulse);
          addElectron3D({ x: mx + 5, y: my, z: mz - 3 }, 'dot', '#ff7b7b', 6.2 * pulse);
        } else if (isDativeF) {
          addElectron3D({ x: mx - 5, y: my, z: mz + 3 }, 'cross', '#ff7b7b', 6.2 * pulse);
          addElectron3D({ x: mx + 5, y: my, z: mz - 3 }, 'cross', '#ff7b7b', 6.2 * pulse);
        } else {
          addElectron3D({ x: mx - 4.5, y: my, z: mz + 2 }, 'dot', '#b388ff', 4.9);
          addElectron3D({ x: mx + 4.5, y: my, z: mz - 2 }, 'cross', '#6ee7b7', 4.9);
        }

        // Complete 8-e⁻ octet on each outer F atom in BF₄⁻ (3 lone pairs = 6 × crosses per F, Ch. 8 Ex 8.2!)
        if (isBF4 && cleanSym === 'F') {
          const pLen = Math.hypot(pos.x, pos.y, pos.z) || 1;
          const ux = pos.x / pLen, uy = pos.y / pLen, uz = pos.z / pLen;
          const ref = Math.abs(uy) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
          let e1x = uy * ref.z - uz * ref.y;
          let e1y = uz * ref.x - ux * ref.z;
          let e1z = ux * ref.y - uy * ref.x;
          const e1L = Math.hypot(e1x, e1y, e1z) || 1;
          e1x /= e1L; e1y /= e1L; e1z /= e1L;
          const e2x = uy * e1z - uz * e1y;
          const e2y = uz * e1x - ux * e1z;
          const e2z = ux * e1y - uy * e1x;
          const lpCol = isDativeF ? '#ffd479' : '#6ee7b7';
          for (let lp = 0; lp < 3; lp++) {
            const ang = (lp / 3) * Math.PI * 2 + 0.35;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const rx = e1x * ca + e2x * sa, ry = e1y * ca + e2y * sa, rz = e1z * ca + e2z * sa;
            const tx = -e1x * sa + e2x * ca, ty = -e1y * sa + e2y * ca, tz = -e1z * sa + e2z * ca;
            const cx3 = pos.x + ux * (satR * 0.54) + rx * (satR * 0.72);
            const cy3 = pos.y + uy * (satR * 0.54) + ry * (satR * 0.72);
            const cz3 = pos.z + uz * (satR * 0.54) + rz * (satR * 0.72);
            addElectron3D({ x: cx3 - tx * 4.2, y: cy3 - ty * 4.2, z: cz3 - tz * 4.2 }, 'cross', lpCol, 4.1);
            addElectron3D({ x: cx3 + tx * 4.2, y: cy3 + ty * 4.2, z: cz3 + tz * 4.2 }, 'cross', lpCol, 4.1);
          }
        }
      });

      if (!isBF4 && m.lp > 0) {
        const lpDirs = m.lp === 1 ? [[0, -r * 1.02, 0]] : [[0, -r * 0.65, r * 0.78], [0, -r * 0.65, -r * 0.78]];
        lpDirs.forEach(d => {
          addElectron3D({ x: d[0] - 6, y: d[1], z: d[2] }, 'dot', '#ffd479', 5.0);
          addElectron3D({ x: d[0] + 6, y: d[1], z: d[2] }, 'dot', '#ffd479', 5.0);
        });
      }
    }

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    if (m.dative) {
      const pc = project({ x: 0, y: 0, z: 0 }, w, h);
      drawSquareBracket(ctx, pc.x, pc.y, (m.formula === 'BF₄⁻' ? 142 : 128) * pc.scale, '', m.charge || '+', 0.88, '#b45309');
      ctx.fillStyle = '#b45309'; ctx.font = '800 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(
        m.formula === 'BF₄⁻'
          ? (zh ? '★ 配位共價鍵：×× 雙電子同源自 F⁻ (F → B)' : '★ Dative bond: both ×× donated by F⁻ (F → B)')
          : (zh ? `★ 配位共價鍵：•• 雙電子同源自中心 ${m.atoms[0]} (${m.atoms[0]} → H)` : `★ Dative bond: both •• donated by ${m.atoms[0]} (${m.atoms[0]} → H)`),
        w * 0.5, 48
      );
    }

    ctx.fillStyle = '#0f172a'; ctx.font = '800 15.5px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`${m.formula} · ${zh ? m.nameZh : m.nameEn}`, 16, 26);
    ctx.fillStyle = '#1d4ed8'; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`${zh ? '結構式' : 'Structural'}: ${m.structFormula}  |  ${zh ? '質量' : 'Mass'}: ${m.rmm}`, w - 16, 26);
    ctx.fillStyle = '#334155'; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(
      zh ? `共用電子對 (BP): ${m.bp}  |  孤電子對 (LP): ${m.lp}  |  配位共價鍵: ${m.dative ? '有 ✓' : '無'}` : `BP: ${m.bp}  |  LP: ${m.lp}  |  Dative: ${m.dative ? 'YES ✓' : 'No'}`,
      16, h - 16, Math.max(180, w - 185)
    );
  }

  // Scene 3C: Ch. 8.5 3D RMM vs Formula Mass Particle & Carbon-12 Reference Stage
  function drawRmmScene(api) {
    const { ctx, w, h, project, drawSphere, drawBond, pushCylinder3D, drawStageBase3D, pushLabel3D } = api;
    const zh = state.lang === 'zh';
    const item = RMM_CASES.find(c => c.key === state.rmmKey) || RMM_CASES[3];
    drawStageBase3D(w, h, 128, 210);
    const items = [];

    // Left 3D platform: actual constituent particle (discrete molecule vs continuous ionic lattice!)
    const lx = -68, rx = 122;
    pushCylinder3D(items, w, h, { x: lx, y: 128, z: 0 }, { x: lx, y: 112, z: 0 }, 74, 68, item.isRmm ? '#10b981' : '#f59e0b', { alpha: 0.45, capTop: true });
    pushCylinder3D(items, w, h, { x: rx, y: 128, z: 0 }, { x: rx, y: 112, z: 0 }, 42, 38, '#64748b', { alpha: 0.55, capTop: true });

    const nodes = [];
    const bonds = [];
    if (item.key === 'N2') {
      nodes.push([lx - 26, 44, 0, 17, '#3b82f6', 'N'], [lx + 26, 44, 0, 17, '#3b82f6', 'N']);
      bonds.push([0, 1, 3]);
    } else if (item.key === 'SO3') {
      nodes.push([lx, 44, 0, 18, '#facc15', 'S'], [lx + 42, 44, 0, 13, '#ef4444', 'O'], [lx - 21, 44, 36, 13, '#ef4444', 'O'], [lx - 21, 44, -36, 13, '#ef4444', 'O']);
      bonds.push([0, 1, 2], [0, 2, 2], [0, 3, 2]);
    } else if (item.key === 'CH3COOH') {
      nodes.push([lx - 32, 44, 0, 15, '#94a3b8', 'C'], [lx + 18, 44, 0, 15, '#94a3b8', 'C'], [lx + 44, 14, 0, 12, '#ef4444', 'O'], [lx + 44, 70, 0, 12, '#ef4444', 'O']);
      bonds.push([0, 1, 1], [1, 2, 2], [1, 3, 1]);
      [[-24, -22, 16], [-24, -22, -16], [-24, 24, 0]].forEach(d => {
        const hi = nodes.length; nodes.push([lx - 32 + d[0], 44 + d[1], d[2], 9, '#e2e8f0', 'H']); bonds.push([0, hi, 1]);
      });
    } else if (item.key === 'SO4') {
      nodes.push([lx, 44, 0, 18, '#facc15', 'S'], [lx, 4, 0, 13, '#ef4444', 'O'], [lx + 38, 58, 0, 13, '#ef4444', 'O'], [lx - 19, 58, 34, 13, '#ef4444', 'O'], [lx - 19, 58, -34, 13, '#ef4444', 'O']);
      bonds.push([0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 1]);
    } else {
      // Continuous 3D Ionic Lattice block (proving NO discrete molecules!)
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = 0; iy <= 1; iy++) {
          for (let iz = -1; iz <= 1; iz++) {
            const isCat = (ix + iy + iz + 4) % 2 === 0;
            nodes.push([lx + ix * 30, 76 - iy * 34, iz * 30, isCat ? 10.5 : 13, isCat ? '#60a5fa' : (item.key === 'CuNO3' ? '#38bdf8' : '#4ade80'), '']);
          }
        }
      }
    }

    const prNodes = nodes.map(n => project({ x: n[0], y: n[1], z: n[2] }, w, h));
    bonds.forEach(([a, b, ord]) => {
      items.push({ z: (prNodes[a].z + prNodes[b].z) * 0.5 + 1, draw: () => drawBond(prNodes[a], prNodes[b], { order: ord, width: 4 }) });
    });
    nodes.forEach((n, i) => {
      items.push({ z: prNodes[i].z, draw: () => drawSphere(prNodes[i].x, prNodes[i].y, n[3] * prNodes[i].scale, n[4], n[5], '', 1, { metallic: !item.isRmm, zDepth: prNodes[i].z }) });
    });
    pushLabel3D(items, w, h, { x: lx, y: 138, z: 0 }, item.isRmm ? (zh ? '獨立分子 ✓' : 'Discrete Molecule ✓') : (zh ? '離子晶格 / 離子 (無獨立分子!)' : 'Ionic Lattice / Ion'), { color: item.isRmm ? '#6ee7b7' : '#fcd34d' });

    // Right: ¹²C = 12.00 precision brushed-chrome reference sphere
    const pc12 = project({ x: rx, y: 74, z: 0 }, w, h);
    items.push({ z: pc12.z, draw: () => drawSphere(pc12.x, pc12.y, 27 * pc12.scale, '#94a3b8', '¹²C', '12.00', 1, { metallic: true, glow: 0.45, rimColor: '#38bdf8', zDepth: pc12.z }) });
    pushLabel3D(items, w, h, { x: rx, y: 138, z: 0 }, zh ? '質量基準' : 'Standard', { color: '#cbd5e1' });

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.textAlign = 'left'; ctx.fillStyle = '#0f172a'; ctx.font = '800 14.5px sans-serif';
    ctx.fillText(zh ? 'Ch. 8.5 3D 相對分子質量 (RMM) vs 式量 (Formula Mass)' : 'Ch. 8.5 3D RMM vs Formula Mass', 16, 24);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b45309'; ctx.font = '900 26px sans-serif';
    ctx.fillText(`${item.formula}   =   ${item.val}`, w * 0.5, 52);
    ctx.fillStyle = '#1d4ed8'; ctx.font = '700 13.5px monospace';
    ctx.fillText(item.calc, w * 0.5, 73);

    // Responsive crisp light-mode verdict pills
    const pw = Math.min(226, Math.max(145, w * 0.43));
    const drawPill = (x, ok, txt) => {
      ctx.fillStyle = ok ? 'rgba(209, 250, 229, 0.94)' : 'rgba(254, 226, 226, 0.94)';
      ctx.strokeStyle = ok ? '#059669' : '#dc2626'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(x - pw / 2, 86, pw, 27, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ok ? '#065f46' : '#991b1b'; ctx.font = '800 11.8px sans-serif';
      ctx.fillText(`${ok ? '✓' : '✗'} ${txt}`, x, 103, pw - 14);
    };
    drawPill(w * 0.5 - pw * 0.53, item.isRmm, item.isRmm ? (zh ? '適用相對分子質量 (RMM)' : 'RMM Valid') : (zh ? '不適用 RMM (無獨立分子)' : 'RMM Invalid'));
    drawPill(w * 0.5 + pw * 0.53, true, zh ? '適用式量 (無單位)' : 'Formula Mass Valid (no units)');
  }

  // Scene 3B: Studio 3D Giant Metallic Lattice (Brushed Metal Cations + Luminous Delocalised e⁻ Comet Sea)
  function drawMetallicScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawCometTrail, pushBox3D, pushPoly3D, drawStageBase3D, pushLabel3D } = api;
    const t = cam.t;
    drawStageBase3D(w, h, 128, 215);
    const items = [];
    const shiftX = state.metalHammer ? ((Math.sin(t * 2.4) + 1) * 0.5) * 52 : 0;

    if (state.metalVoltage) {
      pushBox3D(items, w, h, -172, 0, 0, 12, 165, 135, '#ef4444', { alpha: 0.52, stroke: '#fca5a5' });
      pushBox3D(items, w, h, 172, 0, 0, 12, 165, 135, '#3b82f6', { alpha: 0.52, stroke: '#93c5fd' });
      pushLabel3D(items, w, h, { x: -172, y: -96, z: 0 }, '−', { color: '#fca5a5', border: '#ef4444', font: '900 16px sans-serif' });
      pushLabel3D(items, w, h, { x: 172, y: -96, z: 0 }, '+', { color: '#93c5fd', border: '#3b82f6', font: '900 16px sans-serif' });
    }

    // Subtle golden slip-plane highlight when hammered (shows layers sliding without breaking bond!)
    if (state.metalHammer) {
      pushPoly3D(items, [
        { x: -125 + shiftX * 0.4, y: -28, z: -82 },
        { x: 125 + shiftX * 0.4, y: -28, z: -82 },
        { x: 125 + shiftX * 0.4, y: -28, z: 82 },
        { x: -125 + shiftX * 0.4, y: -28, z: 82 }
      ], w, h, 'rgba(255, 212, 121, 0.14)', 'rgba(255, 212, 121, 0.55)', 1.4, 2);
    }

    // 4×3×3 3D Brushed Metallic M²⁺ cations
    const gap = 58;
    for (let ix = 0; ix < 4; ix++) {
      for (let iy = 0; iy < 3; iy++) {
        for (let iz = 0; iz < 3; iz++) {
          const x = (ix - 1.5) * gap + (iy === 0 ? shiftX : 0);
          const y = (iy - 1) * gap;
          const z = (iz - 1) * gap;
          const pr = project({ x, y, z }, w, h);
          items.push({
            z: pr.z,
            draw: () => drawSphere(pr.x, pr.y, 17.5 * pr.scale, '#fb923c', 'M²⁺', '', 1, { metallic: true, rimColor: '#fef08a', zDepth: pr.z })
          });
        }
      }
    }

    // 45 3D glowing delocalised electrons with luminous comet trails
    for (let i = 0; i < 45; i++) {
      const posAt = (tt) => {
        if (state.metalVoltage) {
          return {
            x: (((i * 41 + tt * 150) % 300) - 150),
            y: ((i * 53) % 140) - 70 + Math.sin(tt * 4 + i) * 10,
            z: ((i * 71) % 120) - 60 + Math.cos(tt * 3.5 + i) * 10
          };
        }
        return {
          x: Math.sin(tt * 1.9 + i * 1.37) * 114,
          y: Math.cos(tt * 2.3 + i * 1.91) * 74,
          z: Math.sin(tt * 1.7 + i * 2.43) * 74
        };
      };
      const cur = posAt(t);
      const pr = project(cur, w, h);
      const prev = posAt(t - 0.08);
      const prev2 = posAt(t - 0.16);
      const wrapJump = Math.abs(cur.x - prev.x) > 100 || Math.abs(prev.x - prev2.x) > 100;
      const trail = wrapJump ? null : [project(prev2, w, h), project(prev, w, h), pr];
      items.push({
        z: pr.z,
        draw: () => {
          if (trail) drawCometTrail(trail, '#38bdf8', 3.4 * pr.scale);
          drawSphere(pr.x, pr.y, 5.0 * pr.scale, '#38bdf8', '', '', 1, { glow: 1.25, rimColor: '#e0f2fe', zDepth: pr.z });
        }
      });
    }

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.textAlign = 'left'; ctx.font = '800 14px sans-serif';
    if (state.metalHammer) {
      ctx.fillStyle = '#b45309';
      ctx.fillText(state.lang === 'zh' ? '🔨 外力滑移 → 離域電子海持續包圍 3D 陽離子層，金屬鍵不斷裂（具展性）！' : '🔨 Layer slides — 3D sea of delocalised e⁻ preserves metallic bond!', 16, 26);
    } else if (state.metalVoltage) {
      ctx.fillStyle = '#0f766e';
      ctx.fillText(state.lang === 'zh' ? '⚡ 接通電源 → 3D 離域電子向正極 (+) 定向穿梭，導電優良！' : '⚡ Voltage ON → 3D delocalised e⁻ drift toward (+) plate!', 16, 26);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillText(state.lang === 'zh' ? '3D 巨型金屬結構：規則排列的金屬陽離子 + 離域電子海' : '3D Giant Metallic Lattice: Regular cations + Sea of delocalised e⁻', 16, 26);
    }
  }

  // Scene 4: Studio-Grade 4 Structures 3D Rotatable Lab (Expanded Graphite Honeycomb + PBR Depth Shading)
  function drawStructure3D({ ctx, w, h, state: cam, project, drawSphere, drawBond, drawCometTrail, pushPoly3D, drawStageBase3D }) {
    drawStageBase3D(w, h, 140, 195);
    const s = STRUCTURES[state.structKey];
    const vib = Math.max(0.5, (state.structTemp + 120) / 140) * (state.structTemp >= s.mp ? 4.5 : 1.0);
    const melted = state.structTemp >= s.mp;
    const items = [];
    const nodes = [];
    const bonds = [];

    if (state.structKey === 'NaCl') {
      const gap = 58;
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (let iz = -1; iz <= 1; iz++) {
            const isNa = (ix + iy + iz + 6) % 2 === 0;
            const splitX = state.structHammer && ix === 1 ? 46 : 0;
            const splitY = state.structHammer && ix === 1 ? gap : 0;
            const driftX = (melted || state.structMolten) ? Math.sin(cam.t * 2.5 + ix * 3 + iy) * 24 : Math.sin(cam.t * 14 + ix + iy) * vib;
            const driftY = (melted || state.structMolten) ? Math.cos(cam.t * 2.2 + iz * 3) * 24 : Math.cos(cam.t * 12 + iz) * vib;
            nodes.push({
              x: ix * gap + splitX + driftX,
              y: iy * gap + splitY + driftY,
              z: iz * gap,
              r: isNa ? 15.5 : 21.5,
              color: isNa ? '#a78bfa' : '#4ade80',
              lbl: isNa ? 'Na⁺' : 'Cl⁻',
              opt: { metallic: isNa, rimColor: isNa ? '#e9d5ff' : '#bbf7d0' }
            });
          }
        }
      }
      if (state.structHammer && !melted && !state.structMolten) {
        pushPoly3D(items, [
          { x: 46, y: -95, z: -85 }, { x: 46, y: 120, z: -85 },
          { x: 46, y: 120, z: 85 }, { x: 46, y: -95, z: 85 }
        ], w, h, 'rgba(248, 113, 113, 0.14)', 'rgba(248, 113, 113, 0.65)', 1.5, 2);
      }
      if (!melted && !state.structMolten) {
        const idxOf = (x, y, z) => (x + 1) * 9 + (y + 1) * 3 + (z + 1);
        const lineOpt = { color: 'rgba(148, 163, 184, 0.36)', width: 1.5 };
        for (let ix = -1; ix <= 1; ix++) {
          for (let iy = -1; iy <= 1; iy++) {
            for (let iz = -1; iz <= 1; iz++) {
              const a = idxOf(ix, iy, iz);
              if (ix < 1 && !(state.structHammer && ix === 0)) bonds.push([a, idxOf(ix + 1, iy, iz), false, lineOpt]);
              if (iy < 1) bonds.push([a, idxOf(ix, iy + 1, iz), false, lineOpt]);
              if (iz < 1) bonds.push([a, idxOf(ix, iy, iz + 1), false, lineOpt]);
            }
          }
        }
      }
    } else if (state.structKey === 'CsCl') {
      const half = 72;
      const isFree = melted || state.structMolten;
      let ci = 0;
      for (let ix = -1; ix <= 1; ix += 2) {
        for (let iy = -1; iy <= 1; iy += 2) {
          for (let iz = -1; iz <= 1; iz += 2) {
            const splitX = state.structHammer && ix === 1 ? 54 : 0;
            const splitY = state.structHammer && ix === 1 ? 28 : 0;
            const dx = isFree ? Math.sin(cam.t * 2.4 + ci * 2.1) * 30 : Math.sin(cam.t * 13 + ci) * vib;
            const dy = isFree ? Math.cos(cam.t * 2.1 + ci * 1.7) * 28 : Math.cos(cam.t * 11 + ci) * vib;
            nodes.push({
              x: ix * half + splitX + dx,
              y: iy * half + splitY + dy,
              z: iz * half,
              r: 20.5, color: '#4ade80', lbl: 'Cl⁻',
              opt: { rimColor: '#bbf7d0' }
            });
            ci++;
          }
        }
      }
      nodes.push({
        x: (isFree ? Math.cos(cam.t * 2.2) * 26 : Math.sin(cam.t * 12) * vib * 0.8),
        y: (isFree ? Math.sin(cam.t * 2.5) * 26 : Math.cos(cam.t * 12) * vib * 0.8),
        z: 0,
        r: 24, color: '#f59e0b', lbl: 'Cs⁺',
        opt: { metallic: true, glow: 0.45, rimColor: '#fef08a' }
      });
      if (!isFree) {
        const edgeOpt = { color: 'rgba(148, 163, 184, 0.44)', width: 1.6 };
        const coordOpt = { color: 'rgba(255, 212, 121, 0.65)', width: 1.5 };
        for (let i = 0; i < 8; i++) {
          for (const bit of [1, 2, 4]) {
            if ((i & bit) === 0) {
              if (state.structHammer && bit === 4) continue;
              bonds.push([i, i | bit, false, edgeOpt]);
            }
          }
          if (!(state.structHammer && (i & 4))) bonds.push([8, i, true, coordOpt]);
        }
      }
    } else if (state.structKey === 'Cu') {
      const gap = 64;
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (let iz = -1; iz <= 0; iz++) {
            const slide = state.structHammer && iy === -1 ? 38 : 0;
            nodes.push({
              x: ix * gap + slide + Math.sin(cam.t * 12 + ix) * vib,
              y: iy * gap + Math.cos(cam.t * 12 + iz) * vib,
              z: (iz + 0.5) * gap,
              r: 20.5, color: '#fb923c', lbl: 'Cu²⁺',
              opt: { metallic: true, rimColor: '#fed7aa' }
            });
          }
        }
      }
      for (let i = 0; i < 24; i++) {
        const ex = state.structVolt ? (((i * 39 + cam.t * 115) % 240) - 120) : Math.sin(cam.t * 2 + i * 1.7) * 98;
        const ey = Math.cos(cam.t * 2.4 + i * 2.1) * 76;
        const ez = Math.sin(cam.t * 1.8 + i) * 58;
        nodes.push({ x: ex, y: ey, z: ez, r: 5.2, color: '#38bdf8', lbl: '', opt: { glow: 1.3, rimColor: '#e0f2fe' } });
      }
    } else if (state.structKey === 'Diamond' || state.structKey === 'SiO2') {
      const isSi = state.structKey === 'SiO2';
      const pts = [
        [0, 0, 0],
        [56, 56, 56], [-56, -56, 56], [-56, 56, -56], [56, -56, -56],
        [112, 0, 112], [0, 112, 112], [-112, 0, 112], [0, -112, 112],
        [-112, 112, 0], [112, -112, 0]
      ];
      pts.forEach((p, idx) => {
        nodes.push({
          x: p[0] + Math.sin(cam.t * 12 + idx) * vib * 0.5,
          y: p[1] + Math.cos(cam.t * 12 + idx) * vib * 0.5,
          z: p[2],
          r: isSi ? 16.5 : 15.5,
          color: isSi ? '#60a5fa' : '#cbd5e1',
          lbl: isSi ? 'Si' : 'C',
          opt: { metallic: true, rimColor: isSi ? '#bae6fd' : '#f8fafc', glow: !isSi && idx === 0 ? 0.5 : 0 }
        });
      });
      const pairs = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [2, 7], [2, 8], [3, 9], [4, 10]];
      pairs.forEach(([a, b]) => {
        if (isSi) {
          const midIdx = nodes.length;
          nodes.push({
            x: (nodes[a].x + nodes[b].x) / 2,
            y: (nodes[a].y + nodes[b].y) / 2,
            z: (nodes[a].z + nodes[b].z) / 2,
            r: 11.5, color: '#ef4444', lbl: 'O',
            opt: { rimColor: '#fecaca' }
          });
          bonds.push([a, midIdx, false, { color: '#cbd5e1', width: 4.8 }]);
          bonds.push([midIdx, b, false, { color: '#cbd5e1', width: 4.8 }]);
        } else {
          bonds.push([a, b, false, { color: '#e2e8f0', width: 5.0 }]);
        }
      });
    } else if (state.structKey === 'Graphite') {
      // Richer 3-fused-hexagon honeycomb layers (13 C atoms per sheet!) + translucent π-cloud planes + glowing delocalised e⁻
      const layers = [-52, 52];
      const L = 40;
      const sq3 = Math.sqrt(3);
      const sheetVerts = [
        // Central hexagon (0..5)
        [L, 0], [L * 0.5, L * sq3 * 0.5], [-L * 0.5, L * sq3 * 0.5],
        [-L, 0], [-L * 0.5, -L * sq3 * 0.5], [L * 0.5, -L * sq3 * 0.5],
        // Right fused hexagon extra 4 vertices (6..9)
        [L * 2, 0], [L * 2.5, L * sq3 * 0.5], [L * 2, L * sq3], [L, L * sq3],
        // Left fused hexagon extra 4 vertices (10..13)
        [-L * 2, 0], [-L * 2.5, -L * sq3 * 0.5], [-L * 2, -L * sq3], [-L, -L * sq3]
      ];
      const sheetEdges = [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
        [0, 6], [6, 7], [7, 8], [8, 9], [9, 1],
        [3, 10], [10, 11], [11, 12], [12, 13], [13, 4]
      ];
      layers.forEach((ly, li) => {
        const slide = state.structHammer && li === 0 ? 44 : 0;
        const base = nodes.length;
        // Translucent glowing π-electron cloud plane spanning each graphene sheet
        pushPoly3D(items, [
          { x: -L * 2.3 + slide, y: ly, z: -L * 1.45 },
          { x: L * 2.3 + slide, y: ly, z: -L * 1.45 },
          { x: L * 2.3 + slide, y: ly, z: L * 1.45 },
          { x: -L * 2.3 + slide, y: ly, z: L * 1.45 }
        ], w, h, 'rgba(255, 212, 121, 0.065)', 'rgba(255, 212, 121, 0.22)', 1.0, 6);

        sheetVerts.forEach(([vx, vz]) => {
          nodes.push({
            x: vx + slide, y: ly, z: vz,
            r: 11.5, color: '#94a3b8', lbl: 'C',
            opt: { metallic: true, rimColor: '#e2e8f0' }
          });
        });
        sheetEdges.forEach(([ea, eb]) => bonds.push([base + ea, base + eb, false, { color: '#cbd5e1', width: 3.8 }]));
      });
      // Weak VDW dashed bridges between hexagonal layers
      [0, 2, 4, 7, 11].forEach(k => bonds.push([k, sheetVerts.length + k, true, { color: 'rgba(255, 212, 121, 0.72)', width: 2.0 }]));

      // 16 glowing golden delocalised electrons gliding along the honeycomb layers!
      for (let i = 0; i < 16; i++) {
        const li = i % 2;
        const slide = state.structHammer && li === 0 ? 44 : 0;
        const speed = state.structVolt ? 3.8 : 2.1;
        const a = cam.t * speed + i * 0.92;
        const ex = state.structVolt ? (((i * 29 + cam.t * 110) % 180) - 90 + slide) : (Math.cos(a) * L * 1.45 + slide);
        const ez = Math.sin(a * 1.3 + i) * L * 0.95;
        nodes.push({
          x: ex, y: layers[li] - 11, z: ez,
          r: 4.8, color: '#ffd479', lbl: '',
          opt: { glow: 1.45, rimColor: '#fffbeb' }
        });
      }
    } else if (state.structKey === 'I2') {
      const centers = [
        [-80, -48, -30], [75, -45, 35], [-70, 52, 35], [80, 48, -30], [0, 0, 0]
      ];
      centers.forEach((c, i) => {
        const spread = melted ? 1.55 : 1.0;
        const fx = melted ? Math.sin(cam.t * 2.2 + i * 2) * 35 : Math.sin(cam.t * 14 + i) * vib;
        const fy = melted ? Math.cos(cam.t * 1.9 + i * 1.7) * 30 : Math.cos(cam.t * 12 + i) * vib;
        const cx = c[0] * spread + fx;
        const cy = c[1] * spread + fy;
        const cz = c[2] * spread;
        const ang = i * 0.8 + (melted ? cam.t * 1.6 : 0);
        const idx = nodes.length;
        nodes.push({ x: cx - Math.cos(ang) * 20, y: cy - Math.sin(ang) * 20, z: cz, r: 17.5, color: '#a855f7', lbl: 'I', opt: { metallic: true, rimColor: '#f5d0fe' } });
        nodes.push({ x: cx + Math.cos(ang) * 20, y: cy + Math.sin(ang) * 20, z: cz, r: 17.5, color: '#a855f7', lbl: 'I', opt: { metallic: true, rimColor: '#f5d0fe' } });
        bonds.push([idx, idx + 1, false, { color: '#e9d5ff', width: 5.0 }]);
      });
      if (!melted) {
        bonds.push([1, 8, true], [8, 2, true], [9, 4, true], [9, 6, true]);
      }
    } else if (state.structKey === 'CO2') {
      const centers = [
        [-84, -48, -28], [82, -46, 32], [-76, 52, 30], [82, 50, -28], [0, 0, 0]
      ];
      centers.forEach((c, i) => {
        const spread = melted ? 1.55 : 1.0;
        const fx = melted ? Math.sin(cam.t * 2.5 + i * 2.1) * 38 : Math.sin(cam.t * 13 + i) * vib;
        const fy = melted ? Math.cos(cam.t * 2.1 + i * 1.6) * 32 : Math.cos(cam.t * 11 + i) * vib;
        const cx = c[0] * spread + fx;
        const cy = c[1] * spread + fy;
        const cz = c[2] * spread;
        const ang = (i % 2 === 0 ? 0.25 : -0.35) + (melted ? cam.t * 1.9 + i : 0);
        const idx = nodes.length;
        nodes.push({ x: cx - Math.cos(ang) * 30, y: cy - Math.sin(ang) * 30, z: cz, r: 12.5, color: '#ef4444', lbl: 'O', opt: { rimColor: '#fecaca' } });
        nodes.push({ x: cx, y: cy, z: cz, r: 13.5, color: '#94a3b8', lbl: 'C', opt: { metallic: true, rimColor: '#e2e8f0' } });
        nodes.push({ x: cx + Math.cos(ang) * 30, y: cy + Math.sin(ang) * 30, z: cz, r: 12.5, color: '#ef4444', lbl: 'O', opt: { rimColor: '#fecaca' } });
        bonds.push([idx, idx + 1, false, { color: '#e2e8f0', width: 3.4, order: 2 }]);
        bonds.push([idx + 1, idx + 2, false, { color: '#e2e8f0', width: 3.4, order: 2 }]);
      });
      if (!melted) {
        bonds.push([2, 12, true], [12, 3, true], [14, 6, true], [14, 9, true]);
      }
    }

    const proj = nodes.map(n => project(n, w, h));
    bonds.forEach(([a, b, dashed, opt]) => {
      const pa = proj[a], pb = proj[b];
      if (!pa || !pb) return;
      items.push({
        z: (pa.z + pb.z) * 0.5 + 1,
        draw: () => drawBond(pa, pb, {
          dashed,
          order: (opt && opt.order) || 1,
          color: (opt && opt.color) || (dashed ? 'rgba(255, 212, 121, 0.78)' : '#cbd5e1'),
          width: (opt && opt.width) || (dashed ? 2.2 : 4.6)
        })
      });
    });
    nodes.forEach((n, i) => {
      const p = proj[i];
      const spOpt = n.opt ? { ...n.opt, zDepth: p.z } : { zDepth: p.z };
      items.push({
        z: p.z,
        draw: () => drawSphere(p.x, p.y, n.r * p.scale, n.color, n.lbl, '', 1, spOpt)
      });
    });

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    // Live phase / test banner
    const phaseTxt = (s.sublimes && state.structTemp >= s.mp)
      ? (state.lang === 'zh' ? '氣態 Gas（昇華 Sublimes!）' : 'Gas (Sublimes!)')
      : state.structTemp >= s.bp
        ? (state.lang === 'zh' ? '氣態 Gas' : 'Gas')
        : state.structTemp >= s.mp
          ? (state.lang === 'zh' ? '液態 / 熔融 Liquid' : 'Molten / Liquid')
          : (state.lang === 'zh' ? '固態 Solid' : 'Solid');
    const conducts = (state.structMolten || melted) ? s.condL : s.condS;

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${state.lang === 'zh' ? s.nameZh : s.nameEn} · ${state.structTemp} °C (${phaseTxt})`, 14, h - 16, Math.max(180, w - 185));

    if (state.structVolt) {
      ctx.fillStyle = conducts ? '#0f766e' : '#dc2626';
      ctx.font = '800 13.5px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        conducts
          ? (state.lang === 'zh' ? '💡 燈泡亮起！可導電 ✓' : '💡 Bulb ON! Conducts ✓')
          : (state.lang === 'zh' ? '⚫ 燈泡不亮 · 不導電 ✗' : '⚫ Bulb OFF · Non-conductor ✗'),
        w - 16, 28
      );
    }
  }

  // Scene 4B: Ch. 9.8 Fig 9.23 3D Holographic Decision Prism Flowchart
  function drawDeduceFlowScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawBond, pushBox3D, drawStageBase3D, pushLabel3D } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const c = DEDUCE_CASES[state.deduceKey];
    const on = (id) => c.path.includes(id);

    drawStageBase3D(w, h, 122, 220);
    const items = [];

    const pts = {
      root: { x: 0, y: -102, z: -20 },
      low: { x: -118, y: -32, z: 26 },
      high: { x: 86, y: -32, z: -12 },
      yes_s: { x: 18, y: 36, z: 36 },
      no_s: { x: 138, y: 36, z: -26 },
      SM: { x: -168, y: 98, z: 42 },
      GM: { x: -58, y: 98, z: 54 },
      GI: { x: 64, y: 98, z: -28 },
      GC: { x: 172, y: 98, z: -6 }
    };

    const edges = [
      ['root', 'low', on('low'), '#38bdf8', zh ? '低' : 'Low'],
      ['root', 'high', on('high'), '#38bdf8', zh ? '高' : 'High'],
      ['low', 'SM', on('low_no'), '#c084fc', zh ? '否' : 'No'],
      ['low', 'GM', on('low_yes'), '#fb923c', zh ? '是(Hg)' : 'Yes(Hg)'],
      ['high', 'yes_s', on('yes_s'), '#fb923c', zh ? '是' : 'Yes'],
      ['high', 'no_s', on('no_s'), '#38bdf8', zh ? '否' : 'No'],
      ['yes_s', 'GM', on('yes_s') && on('GM'), '#fb923c', zh ? '金屬' : 'Metal'],
      ['yes_s', 'GC', on('yes_s') && on('GC'), '#5eead4', zh ? '石墨★' : 'Graphite'],
      ['no_s', 'GI', on('yes_m'), '#60a5fa', zh ? '是' : 'Yes'],
      ['no_s', 'GC', on('no_m'), '#5eead4', zh ? '否' : 'No']
    ];

    edges.forEach(([a, b, act, col, lbl]) => {
      const p1 = project(pts[a], w, h), p2 = project(pts[b], w, h);
      items.push({ z: (p1.z + p2.z) * 0.5 + 4, draw: () => drawBond(p1, p2, { color: act ? col : 'rgba(148,163,184,0.22)', width: act ? 4.4 : 1.5, glow: act }) });
      if (act) {
        const f = (t * 0.85) % 1;
        const po = project({ x: pts[a].x + (pts[b].x - pts[a].x) * f, y: pts[a].y + (pts[b].y - pts[a].y) * f, z: pts[a].z + (pts[b].z - pts[a].z) * f }, w, h);
        items.push({ z: po.z - 2, draw: () => drawSphere(po.x, po.y, 6.8 * po.scale, '#ffd479', '', '', 1, { glow: 1.5, rimColor: '#fffbeb' }) });
        pushLabel3D(items, w, h, { x: (pts[a].x + pts[b].x) / 2, y: (pts[a].y + pts[b].y) / 2 - 12, z: (pts[a].z + pts[b].z) / 2 }, lbl, { color: '#ffd479', font: '800 10.5px sans-serif', bg: 'rgba(8,14,28,0.72)' });
      }
    });

    const addNode = (id, bw, bh, title, active, col) => {
      const p = pts[id];
      pushBox3D(items, w, h, p.x, p.y, p.z, bw, bh, 26, active ? col : '#cbd5e1', { alpha: active ? 0.84 : 0.62, stroke: active ? '#0f172a' : 'rgba(100,116,139,0.45)' });
      pushLabel3D(items, w, h, { x: p.x, y: p.y - 2, z: p.z + 18 }, title, { color: active ? col : '#475569', border: active ? col : '#94a3b8', font: active ? '800 11px sans-serif' : '600 10px sans-serif' });
    };

    addNode('root', 112, 24, zh ? `1. 熔點 (${c.mp})` : `1. m.p. (${c.mp})`, true, '#0284c7');
    addNode('low', 88, 22, zh ? '2a. 純態導電?' : '2a. Pure cond?', on('low'), '#0284c7');
    addNode('high', 88, 22, zh ? '2b. 固態導電?' : '2b. Solid cond?', on('high'), '#0284c7');
    addNode('yes_s', 78, 20, zh ? '3a. 延展性?' : '3a. Ductile?', on('yes_s'), '#ea580c');
    addNode('no_s', 88, 20, zh ? '3b. 熔/水導電?' : '3b. Melt/aq?', on('no_s'), '#0284c7');

    addNode('SM', 76, 28, c.result === 'SM' ? (zh ? '✓ SM 簡單分子' : '✓ SM Simple Mol.') : 'SM', c.result === 'SM', '#9333ea');
    addNode('GM', 76, 28, c.result === 'GM' ? (zh ? '✓ GM 巨型金屬' : '✓ GM Giant Metal') : 'GM', c.result === 'GM', '#ea580c');
    addNode('GI', 76, 28, c.result === 'GI' ? (zh ? '✓ GI 巨型離子' : '✓ GI Giant Ionic') : 'GI', c.result === 'GI', '#2563eb');
    addNode('GC', 76, 28, c.result === 'GC' ? (zh ? '✓ GC 巨型共價' : '✓ GC Giant Cov.') : 'GC', c.result === 'GC', '#0d9488');

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    ctx.textAlign = 'center'; ctx.fillStyle = '#0f172a'; ctx.font = '800 14px sans-serif';
    ctx.fillText(zh ? `🧭 3D Fig 9.23 結構推理決策樹 · ${c.nameZh} (${c.srcZh})` : `🧭 3D Fig 9.23 Deduction Tree · ${c.nameEn}`, w * 0.5, 26);
    if (c.exc) {
      ctx.fillStyle = '#dc2626'; ctx.font = '800 12px sans-serif';
      ctx.fillText(`⚠️ ${zh ? c.excZh : c.excEn}`, w * 0.5, 48);
    }
  }

  // ---------- UI Rendering Functions ----------
  function renderPT() {
    const isFull118 = state.ptScope === 118;
    const rows = isFull118 ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4];
    const grpHighlight = (state.mode === 'atoms' && state.atomsSub === 'groups') ? GROUP_TRENDS[state.groupKey].syms : null;
    renderPeriodicTable(ptContainer, {
      lang: state.lang,
      mode: state.ptColorMode,
      rows,
      showFBlock: isFull118,
      highlightFn: el => {
        if (state.ptScope === 20 && el.z > 20) return false;
        if (grpHighlight) return grpHighlight.includes(el.sym);
        if (state.mode === 'ionic') return ['alkali', 'alkaline', 'post', 'nonmetal', 'halogen'].includes(el.cat) && el.z <= 20 && el.sym !== 'H' && el.sym !== 'C' && el.sym !== 'Be';
        if (state.mode === 'covalent' && state.covSubMode === 'covalent') return ['nonmetal', 'halogen'].includes(el.cat) && el.z <= 20;
        return true;
      },
      selectedSym: state.mode === 'ionic' ? state.ionicMetal.sym : state.selectedEl.sym,
      selectedSymB: state.mode === 'ionic' ? state.ionicNonMetal.sym : null,
      pulseSyms: state.pulseSyms,
      onSelect: handleElementClick
    });
  }

  function handleElementClick(el) {
    if (state.mode === 'quiz' && state.quizSub === 'click' && !state.quizAnswered) {
      const q = CLICK_QUIZ[state.quizIdx];
      state.selectedEl = el;
      state.quizAnswered = true;
      state.quizChoice = el.sym;
      if (el.sym === q.ans) {
        state.quizScore++;
        state.quizFeedback = 'correct';
      } else {
        state.quizFeedback = 'wrong';
      }
      renderAll();
      return;
    }

    if (state.mode === 'ionic') {
      if (el.sym === 'Be') {
        state.ionicNotice = state.lang === 'zh'
          ? '⚠️ Ch. 6 (p.19) 必考例外：鈹 (Be) 雖為第 II 族金屬，但與非金屬反應形成「共價化合物」（如直線形 BeCl₂，見微觀世界 II），而非離子化合物！'
          : '⚠️ Ch. 6 (p.19) Exception: Although Be is in Group II, it reacts with non-metals to form COVALENT compounds (e.g. linear BeCl₂ in MW II), NOT ionic compounds!';
      } else if (['alkali', 'alkaline', 'post'].includes(el.cat) && el.z <= 20) {
        state.ionicMetal = el;
        state.ionicNotice = null;
      } else if (['nonmetal', 'halogen'].includes(el.cat) && el.sym !== 'H' && el.sym !== 'C' && el.z <= 20) {
        state.ionicNonMetal = el;
        state.ionicNotice = null;
      } else {
        state.selectedEl = el;
      }
    } else {
      state.selectedEl = el;
      if (ISOTOPES[el.sym]) {
        state.isoKey = el.sym;
        state.isoPct = ISOTOPES[el.sym].iso[0].pct;
      }
    }
    renderAll();
  }

  function renderStageAndSide() {
    const zh = state.lang === 'zh';
    stageOverlayTL.innerHTML = '';

    if (state.mode === 'atoms') {
      const el = state.selectedEl;
      const outer = el.shells[el.shells.length - 1];
      const massNo = el.massNo || Math.round(el.ram);
      const nExact = massNo - el.z;
      const grpTxt = getGroupText(el, zh);
      stageTitle.textContent = zh ? `⚛️ 3D 原子模型 · ${el.sym} (${el.zh})` : `⚛️ 3D Bohr Atom · ${el.sym} (${el.en})`;
      stageSub.textContent = zh ? '點擊上方週期表任意元素 · 拖曳 3D 模型旋轉觀察最外層電子 (金色)' : 'Click any element above · Drag to rotate 3D shells (gold = outermost e⁻)';
      stageToolbar.innerHTML = `
        <button class="chip ${el.sym === 'H' ? 'active' : ''}" data-qel="H">¹₁H (0 n⁰)</button>
        <button class="chip ${el.sym === 'He' ? 'active' : ''}" data-qel="He">He (Duplet)</button>
        <button class="chip ${el.sym === 'Na' ? 'active' : ''}" data-qel="Na">Na (2,8,1)</button>
        <button class="chip ${el.sym === 'Cl' ? 'active' : ''}" data-qel="Cl">³⁵Cl (18 n⁰)</button>
        <button class="chip ${el.sym === 'Ca' ? 'active' : ''}" data-qel="Ca">Ca (2,8,8,2)</button>
      `;
      stageToolbar.querySelectorAll('[data-qel]').forEach(b => b.addEventListener('click', () => {
        const sym = b.dataset.qel;
        state.selectedEl = BY_SYM[sym];
        if (ISOTOPES[sym]) {
          state.isoKey = sym;
          state.isoPct = ISOTOPES[sym].iso[0].pct;
        }
        renderAll();
      }));

      // Sub workbench: Toggle between Ch. 5 Isotope RAM Lab & Ch. 6 Group Trends Explorer
      const isRam = state.atomsSub === 'ram';
      const isoObj = ISOTOPES[state.isoKey];
      const p1 = state.isoPct;
      const p2 = Number((100 - p1).toFixed(1));
      const ramCalc = isoObj.iso.length === 2
        ? (isoObj.iso[0].m * p1 + isoObj.iso[1].m * p2) / 100
        : 24.30;
      const gt = GROUP_TRENDS[state.groupKey];

      subWorkbench.innerHTML = `
        <div class="card" style="background:var(--card-sub);">
          <div class="card-head">
            <div class="chip-row">
              <button class="chip ${isRam ? 'active' : ''}" id="btnSubRam">⚖️ ${zh ? 'Ch. 5 同位素 RAM 天平與亞原子粒子' : 'Ch. 5 Isotope RAM & Subatomic Particles'}</button>
              <button class="chip ${!isRam ? 'warm active' : ''}" id="btnSubGrp">🧭 ${zh ? 'Ch. 6 週期表四大族規律 (Group I/II/VII/0)' : 'Ch. 6 Group Trends (I / II / VII / 0)'}</button>
            </div>
          </div>
          ${isRam ? `
            <div class="card-head" style="margin-top:4px;">
              <span class="card-sub">${zh ? isoObj.noteZh : isoObj.noteEn}</span>
              <div class="chip-row">
                ${Object.keys(ISOTOPES).map(k => `<button class="chip ${state.isoKey === k ? 'active' : ''}" data-iso="${k}">${k}</button>`).join('')}
              </div>
            </div>
            ${isoObj.iso.length === 2 ? `
              <div class="slider-group">
                <div class="slider-row">
                  <span><sup>${isoObj.iso[0].m}</sup>${isoObj.sym} ${zh ? '豐度' : 'Abundance'}: <strong class="slider-val">${p1.toFixed(1)}%</strong> ｜ <sup>${isoObj.iso[1].m}</sup>${isoObj.sym}: <strong class="slider-val">${p2.toFixed(1)}%</strong></span>
                  <span class="tag warm">RAM = ${ramCalc.toFixed(2)}</span>
                </div>
                <input type="range" id="isoSlider" min="0" max="100" step="0.1" value="${p1}" />
              </div>
              <div class="causal-chain">
                <span class="causal-step">RAM = (${isoObj.iso[0].m} × ${p1.toFixed(1)}%) + (${isoObj.iso[1].m} × ${p2.toFixed(1)}%)</span>
                <span class="causal-arrow">=</span>
                <span class="causal-step" style="color:var(--warm);">${ramCalc.toFixed(2)} ${zh ? '(無單位！以 ¹²C = 12.00 為基準)' : '(No units! ¹²C = 12.00 scale)'}</span>
                <span class="card-sub" style="margin-left:auto;">${zh ? `HKDSE 週期表數值：${isoObj.real}` : `HKDSE RAM: ${isoObj.real}`}</span>
              </div>
            ` : `
              <div class="causal-chain">
                <span class="causal-step">²⁴Mg (80%) + ²⁵Mg (10%) + ²⁶Mg (10%)</span>
                <span class="causal-arrow">=</span>
                <span class="causal-step" style="color:var(--warm);">24.30 ${zh ? '(無單位！)' : '(No units!)'}</span>
                <span class="card-sub" style="margin-left:auto;">${zh ? 'Aristo Ch. 5 堂課 5.5 Q3' : 'Aristo Ch. 5 CP 5.5 Q3'}</span>
              </div>
            `}
            <div style="margin-top:10px;overflow-x:auto;">
              <table class="chem-table">
                <thead>
                  <tr>
                    <th>${zh ? '亞原子粒子 (Ch. 5.2)' : 'Subatomic Particle'}</th>
                    <th>${zh ? '符號' : 'Symbol'}</th>
                    <th>${zh ? '位置' : 'Location'}</th>
                    <th>${zh ? '相對質量' : 'Relative Mass'}</th>
                    <th>${zh ? '相對電荷' : 'Relative Charge'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><strong>${zh ? '質子 Proton' : 'Proton'}</strong></td><td class="mono">p⁺</td><td>${zh ? '原子核' : 'Nucleus'}</td><td class="mono">1</td><td class="mono" style="color:#ff7b7b;">+1</td></tr>
                  <tr><td><strong>${zh ? '中子 Neutron' : 'Neutron'}</strong></td><td class="mono">n⁰</td><td>${zh ? '原子核' : 'Nucleus'}</td><td class="mono">1</td><td class="mono">0</td></tr>
                  <tr><td><strong>${zh ? '電子 Electron' : 'Electron'}</strong></td><td class="mono">e⁻</td><td>${zh ? '核外電子層 (最大容量 2n²)' : 'Shells (max 2n²)'}</td><td class="mono">${zh ? '可忽略 (1/1837)' : 'Negligible (1/1837)'}</td><td class="mono" style="color:#60a5fa;">−1</td></tr>
                </tbody>
              </table>
            </div>
          ` : `
            <div class="chip-row" style="margin:6px 0 10px;">
              <button class="chip ${state.groupKey === 'I' ? 'active' : ''}" data-gk="I">Group I ${zh ? '鹼金屬' : 'Alkali'}</button>
              <button class="chip ${state.groupKey === 'II' ? 'active' : ''}" data-gk="II">Group II ${zh ? '鹼土金屬' : 'Alkaline Earth'}</button>
              <button class="chip ${state.groupKey === 'VII' ? 'active' : ''}" data-gk="VII">Group VII ${zh ? '鹵素' : 'Halogens'}</button>
              <button class="chip ${state.groupKey === '0' ? 'active' : ''}" data-gk="0">Group 0 ${zh ? '貴氣體' : 'Noble Gases'}</button>
              <button class="chip ${state.groupKey === 'predict' ? 'warm active' : ''}" data-gk="predict">🔮 ${zh ? '排序原則 & 6.8 預測元素' : 'Ordering & 6.8 Predict'}</button>
            </div>
            <div style="font-weight:800;font-size:13.8px;color:var(--ink);margin-bottom:4px;">${zh ? gt.titleZh : gt.titleEn}</div>
            <div class="tag warm" style="margin-bottom:8px;display:inline-block;">${zh ? gt.outerZh : gt.outerEn}</div>
            <div class="dse-box" style="margin-bottom:8px;">
              <div class="dse-box-title">🧪 ${zh ? '物理性質與趨勢' : 'Physical Properties & Trends'}</div>
              ${zh ? gt.physZh : gt.physEn}
            </div>
            <div class="dse-box good" style="margin-bottom:8px;">
              <div class="dse-box-title">🔥 ${zh ? '化學性質、活潑性趨勢與用途' : 'Chemical Reactivity & Uses'}</div>
              ${zh ? gt.reactZh : gt.reactEn}
            </div>
            <div class="dse-box trap">
              <div class="dse-box-title">⚠️ ${zh ? 'HKDSE 評分關鍵詞 / 失分陷阱' : 'HKDSE Marking Trap'}</div>
              ${zh ? gt.trapZh : gt.trapEn}
            </div>
          `}
        </div>
      `;
      subWorkbench.querySelector('#btnSubRam').addEventListener('click', () => { state.atomsSub = 'ram'; renderAll(); });
      subWorkbench.querySelector('#btnSubGrp').addEventListener('click', () => { state.atomsSub = 'groups'; renderAll(); });
      subWorkbench.querySelectorAll('[data-iso]').forEach(b => b.addEventListener('click', () => {
        state.isoKey = b.dataset.iso;
        state.isoPct = ISOTOPES[state.isoKey].iso[0].pct;
        if (BY_SYM[state.isoKey]) state.selectedEl = BY_SYM[state.isoKey];
        renderAll();
      }));
      subWorkbench.querySelectorAll('[data-gk]').forEach(b => b.addEventListener('click', () => {
        state.groupKey = b.dataset.gk;
        renderAll();
      }));
      const sl = subWorkbench.querySelector('#isoSlider');
      if (sl) sl.addEventListener('input', e => { state.isoPct = Number(e.target.value); renderStageAndSide(); });

      // Element-specific Ch. 5 / Ch. 6 special exam note
      let specialNote = '';
      if (el.sym === 'H') {
        specialNote = zh
          ? `<div class="dse-box trap" style="margin-top:10px;"><div class="dse-box-title">⭐ DSE 2015 & Ch. 6 雙重必考：氫 (¹₁H)</div>1. 最常見的氫原子 ¹₁H 含有 <strong>0 粒中子</strong>（反駁「所有原子都含中子」）。<br>2. 氫<strong>不屬於任何一族</strong>，獨立置於第 1 週期中央，並非第 I 族鹼金屬！</div>`
          : `<div class="dse-box trap" style="margin-top:10px;"><div class="dse-box-title">⭐ DSE 2015 & Ch. 6 Must-Know: ¹₁H</div>1. ¹₁H has <strong>0 neutrons</strong> (disproving "all atoms contain neutrons").<br>2. Hydrogen belongs to <strong>NO group</strong> (not Group I)!</div>`;
      } else if (el.sym === 'He') {
        specialNote = zh
          ? `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 族數例外：氦 (He)</div>雖只有 <strong>2 粒最外層電子</strong>，但第 1 層已滿 (<strong>雙電子組態 Duplet</strong>) 極穩定，故屬 <strong>第 0 族貴氣體</strong>而非第 II 族！用於充氣球及飛船。</div>`
          : `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 Exception: Helium (He)</div>Has only <strong>2 outermost e⁻</strong> (full 1st shell <strong>duplet</strong>) → placed in <strong>Group 0</strong> (not Group II)! Used in airships/balloons.</div>`;
      } else if (el.sym === 'Be') {
        specialNote = zh
          ? `<div class="dse-box trap" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 p.19 例外：鈹 (Be)</div>鈹雖位於第 II 族，但不與水/水蒸氣反應，且與非金屬形成<strong>共價化合物</strong>（如 BeCl₂，見微觀世界 II）而非離子化合物！</div>`
          : `<div class="dse-box trap" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 p.19 Exception: Beryllium (Be)</div>Unreactive with water/steam and forms <strong>covalent compounds</strong> (e.g. BeCl₂) with non-metals!</div>`;
      } else if (el.sym === 'K' || el.sym === 'Ca') {
        specialNote = zh
          ? `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 5.6 電子層填充必考：${el.sym}</div>第 3 層雖按 2n² 最多容納 18 粒，但填滿 8 粒後電子會先填入第 4 層 ⇒ <strong>${el.sym} 為 ${el.shells.join(', ')}</strong>（切勿寫成 ${el.sym === 'K' ? '2, 8, 9' : '2, 8, 10'}！）。</div>`
          : `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 5.6 Shell Filling Rule: ${el.sym}</div>Even though 3rd shell holds 2(3)² = 18 e⁻, the 4th shell starts filling after 8 e⁻ ⇒ <strong>${el.shells.join(', ')}</strong> (NOT ${el.sym === 'K' ? '2,8,9' : '2,8,10'})!</div>`;
      } else if (el.sym === 'Ar') {
        specialNote = zh
          ? `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 排序與用途：氬 (⁴⁰₁₈Ar)</div>1. Ar (Z=18, RAM=<strong>40.0</strong>) 排在 K (Z=19, RAM=39.1) 之前，證明週期表按<strong>原子序數 Z</strong> 排列！<br>2. 燈泡充入<strong>氬氣 Ar</strong> 防鎢絲氧化（不是氖 Ne！）。</div>`
          : `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">⭐ Ch. 6 Ordering & Use: Argon (⁴⁰₁₈Ar)</div>1. Ar (Z=18, RAM <strong>40.0</strong>) precedes K (Z=19, RAM 39.1) — ordered by <strong>atomic number Z</strong>.<br>2. <strong>Argon</strong> fills light bulbs (NOT Neon!).</div>`;
      } else if (['Cl', 'Br', 'Cu', 'Ga', 'Zn'].includes(el.sym)) {
        specialNote = zh
          ? `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">💡 為什麼不能把 RAM 四捨五入計中子？</div>${el.sym} (RAM = ${el.ram}) 有多種天然同位素，最常見同位素為 <strong><sup>${massNo}</sup><sub>${el.z}</sub>${el.sym}</strong>，含 <strong>${nExact} 粒中子</strong>（而非四捨五入所得的 ${Math.round(el.ram) - el.z}！）。</div>`
          : `<div class="dse-box good" style="margin-top:10px;"><div class="dse-box-title">💡 Never round RAM to get neutrons!</div>${el.sym} (RAM = ${el.ram}) has multiple isotopes; the most abundant is <strong><sup>${massNo}</sup><sub>${el.z}</sub>${el.sym}</strong> with <strong>${nExact} neutrons</strong>!</div>`;
      }

      // Side Panel
      sidePanel.innerHTML = `
        <div class="card">
          <div class="card-head">
            <h3 class="card-title"><span class="mono" style="font-size:16px;color:var(--warm);"><sup>${massNo}</sup><sub>${el.z}</sub>${el.sym}</span> · ${zh ? el.zh : el.en}</h3>
            <span class="tag">RAM = ${el.ram.toFixed(1)}</span>
          </div>
          <div class="metric-grid">
            <div class="metric-tile"><div class="metric-lbl">${zh ? '質子 p⁺ (= 電子 e⁻)' : 'Protons p⁺ (= e⁻)'}</div><div class="metric-num">${el.z}</div></div>
            <div class="metric-tile"><div class="metric-lbl">${zh ? `中子 n⁰ (最常見 <sup>${massNo}</sup>${el.sym})` : `Neutrons n⁰ (<sup>${massNo}</sup>${el.sym})`}</div><div class="metric-num">${nExact}</div></div>
            <div class="metric-tile"><div class="metric-lbl">${zh ? '電子排布' : 'Arrangement'}</div><div class="metric-num" style="color:var(--warm);">${el.shells.join(', ')}</div></div>
            <div class="metric-tile"><div class="metric-lbl">${zh ? '所屬族 / 常見離子' : 'Group / Common Ion'}</div><div class="metric-num" style="color:var(--bio);font-size:12.5px;">${grpTxt}<br><span style="color:var(--ink2);font-size:11px;">${el.ion}</span></div></div>
          </div>
          <div class="causal-chain" style="margin-top:10px;">
            <span class="causal-step">${zh ? `電子層數 = ${el.shells.length}` : `${el.shells.length} shells`}</span>
            <span class="causal-arrow">⇒</span>
            <span class="causal-step">${zh ? `第 ${el.p} 週期` : `Period ${el.p}`}</span>
            <span class="causal-arrow">｜</span>
            <span class="causal-step">${zh ? `最外層 ${outer} e⁻` : `${outer} outer e⁻`}</span>
            <span class="causal-arrow">⇒</span>
            <span class="causal-step">${grpTxt}</span>
          </div>
          ${specialNote}
        </div>
        <div class="card">
          <div class="dse-box">
            <div class="dse-box-title">💡 ${zh ? 'Ch. 6 週期表座標密碼與兩大例外' : 'Ch. 6 Periodic Coordinates & 2 Exceptions'}</div>
            ${zh
              ? '<strong>週期數 = 佔用電子層數</strong>；<strong>族數 (I–VII) = 最外層電子數</strong> ⇒ 同族元素化學性質<strong>相似 (similar)</strong>。<br>★ <strong>例外</strong>：(1) <strong>H</strong> 不屬任何族；(2) <strong>He (2)</strong> 屬第 0 族 (雙電子組態)！'
              : '<strong>Period = occupied shells</strong>; <strong>Group (I–VII) = outermost e⁻</strong> ⇒ same group has <strong>similar</strong> chemical properties.<br>★ <strong>Exceptions</strong>: (1) <strong>H</strong> belongs to NO group; (2) <strong>He (2)</strong> is in Group 0 (duplet)!'}
          </div>
          <div class="dse-box trap" style="margin-top:10px;">
            <div class="dse-box-title">⚠️ ${zh ? 'Ch. 5 必考陷阱 (同位素 vs 同族 & RAM)' : 'Ch. 5 Traps (Isotopes vs Group & RAM)'}</div>
            ${zh
              ? '1. <strong>同位素</strong>：電子數目相同 ⇒ 化學性質<strong>相同 (same)</strong>，物理性質略有不同。<br>2. <strong>同族元素</strong>：最外層電子數相同 ⇒ 化學性質<strong>相似 (similar)</strong>。<br>3. 相對原子質量 (RAM) 以 <strong>¹²C = 12.00</strong> 為基準，<strong>沒有單位</strong>！'
              : '1. <strong>Isotopes</strong>: same e⁻ count ⇒ <strong>SAME</strong> chemical properties, slightly different physical properties.<br>2. <strong>Same Group</strong>: same outer e⁻ ⇒ <strong>SIMILAR</strong> chemical properties.<br>3. RAM (¹²C = 12.00 scale) has <strong>NO units</strong>!'}
          </div>
        </div>
      `;
    } else if (state.mode === 'ionic') {
      const sub = state.ionicSub;
      stageToolbar.innerHTML = `
        <button class="chip ${sub === 'transfer' ? 'active' : ''}" id="btnIonSubTrans">⚡ ${zh ? '電子轉移 (Ch. 7.2–7.3)' : 'Electron Transfer'}</button>
        <button class="chip ${sub === 'migration' ? 'warm active' : ''}" id="btnIonSubMig">🧪 ${zh ? '離子顏色與遷移 (Ch. 7.6–7.7)' : 'Ion Colours & Migration'}</button>
        <button class="chip ${sub === 'naming' ? 'bio active' : ''}" id="btnIonSubName">📝 ${zh ? '化學式與多原子離子命名 (Ch. 7.4–7.5)' : 'Formulae & Naming'}</button>
      `;
      stageToolbar.querySelector('#btnIonSubTrans').addEventListener('click', () => { state.ionicSub = 'transfer'; renderAll(); });
      stageToolbar.querySelector('#btnIonSubMig').addEventListener('click', () => { state.ionicSub = 'migration'; renderAll(); });
      stageToolbar.querySelector('#btnIonSubName').addEventListener('click', () => { state.ionicSub = 'naming'; renderAll(); });

      if (sub === 'transfer') {
        const pair = computeIonicPair(state.ionicMetal, state.ionicNonMetal);
        stageTitle.textContent = zh ? `⚡ 離子鍵電子轉移模擬 · ${pair.formula}` : `⚡ Ionic Electron Transfer · ${pair.formula}`;
        stageSub.textContent = zh ? '點擊上方週期表的「金屬 (左)」與「非金屬 (右)」配對，或使用預設按鈕（已修正：所有陰離子皆達完整八隅體！）' : 'Click any Metal & Non-metal above, or choose a preset (all anions complete a full 8-e⁻ octet!)';

        subWorkbench.innerHTML = `
          ${state.ionicNotice ? `<div class="dse-box trap" style="margin-bottom:10px;">${state.ionicNotice}</div>` : ''}
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row" style="margin-bottom:10px;">
              <button class="chip" data-ip="Na,Cl">NaCl</button>
              <button class="chip" data-ip="Na,O">Na₂O</button>
              <button class="chip" data-ip="Mg,O">MgO</button>
              <button class="chip" data-ip="Mg,Cl">MgCl₂</button>
              <button class="chip" data-ip="Al,O">Al₂O₃</button>
              <button class="chip" data-ip="Ca,F">CaF₂</button>
              <button class="chip" data-ip="Na,N">Na₃N</button>
              <button class="chip ${state.ionicAnimOn ? 'bio active' : ''}" id="btnIonicPlay" style="margin-left:auto;">${state.ionicAnimOn ? (zh ? '⏸ 暫停轉移' : '⏸ Pause') : (zh ? '▶ 動畫轉移' : '▶ Animate')}</button>
            </div>
            <div class="slider-row">
              <span>${zh ? '手動拖動觀察電子轉移進度' : 'Manual Electron Transfer Scrubber'}</span>
              <span class="slider-val">${Math.round(state.ionicTransferProgress * 100)}%</span>
            </div>
            <input type="range" id="ionicProg" min="0" max="100" value="${Math.round(state.ionicTransferProgress * 100)}" />
          </div>
        `;
        subWorkbench.querySelectorAll('[data-ip]').forEach(b => b.addEventListener('click', () => {
          const [ms, nms] = b.dataset.ip.split(',');
          state.ionicMetal = BY_SYM[ms];
          state.ionicNonMetal = BY_SYM[nms];
          state.ionicNotice = null;
          renderAll();
        }));
        subWorkbench.querySelector('#btnIonicPlay').addEventListener('click', () => { state.ionicAnimOn = !state.ionicAnimOn; renderAll(); });
        subWorkbench.querySelector('#ionicProg').addEventListener('input', e => {
          state.ionicAnimOn = false;
          state.ionicTransferProgress = Number(e.target.value) / 100;
          subWorkbench.querySelector('.slider-val').textContent = `${e.target.value}%`;
        });

        sidePanel.innerHTML = `
          <div class="card">
            <div class="card-head">
              <h3 class="card-title">${pair.formula}</h3>
              <span class="tag bio">${zh ? '離子化合物 (非方向性鍵)' : 'Ionic (Non-directional)'}</span>
            </div>
            <div class="causal-chain">
              <span class="causal-step">${state.ionicMetal.sym} ${zh ? `失去 ${pair.cM} e⁻` : `loses ${pair.cM} e⁻`} → ${pair.mIon}</span>
              <span class="causal-arrow">+</span>
              <span class="causal-step">${state.ionicNonMetal.sym} ${zh ? `獲得 ${pair.cNM} e⁻` : `gains ${pair.cNM} e⁻`} → ${pair.nmIon}</span>
              <span class="causal-arrow">⇒</span>
              <span class="causal-step">${zh ? `正負離子強烈靜電引力 = 離子鍵` : `Strong electrostatic attraction = Ionic bond`}</span>
            </div>
            <div class="metric-grid" style="margin-top:10px;">
              <div class="metric-tile"><div class="metric-lbl">${zh ? '陽離子比' : 'Cation Ratio'}</div><div class="metric-num">${pair.nM} × ${pair.mIon}</div></div>
              <div class="metric-tile"><div class="metric-lbl">${zh ? '陰離子比' : 'Anion Ratio'}</div><div class="metric-num">${pair.nNM} × ${pair.nmIon}</div></div>
            </div>
          </div>
          <div class="card">
            <div class="dse-box trap">
              <div class="dse-box-title">⚠️ ${zh ? 'Ch. 7 畫電子圖 (Dot-and-Cross) 必考失分位' : 'Ch. 7 Dot-and-Cross Traps'}</div>
              ${zh
                ? `1. <strong>倍數必寫在方括號前方</strong>：如 <strong>2 [F]⁻、2 [Li]⁺</strong>，<strong>切勿</strong>寫作括號外下標 [F]⁻₂！（Ch. 7 p.78 & Q18）<br>2. <strong>電荷格式必為「數字在先、符號在後」</strong>：如 <strong>2+、2−、3−</strong>，切勿寫 +2 或 −3！（p.75）<br>3. <strong>離子化合物無獨立分子</strong>；且 <strong>NH₄Cl、NH₄NO₃</strong> 雖全由非金屬組成，卻屬<strong>離子化合物</strong>！（p.70 Note 4）<br>4. <strong>Be</strong> 屬第 II 族例外，與非金屬形成共價化合物 (如 BeCl₂)。`
                : `1. <strong>Multiplier goes IN FRONT</strong> of the bracket: <strong>2 [F]⁻</strong>, <strong>NEVER</strong> as subscript [F]⁻₂! (Ch. 7 p.78)<br>2. <strong>Charge format: number BEFORE sign</strong>: <strong>2+, 2−, 3−</strong> (NEVER +2 or −3!).<br>3. Ionic compounds have <strong>NO molecules</strong>. Classic trap: <strong>NH₄Cl & NH₄NO₃</strong> contain ONLY non-metals yet are <strong>IONIC</strong>!<br>4. <strong>Be</strong> forms covalent compounds (e.g. BeCl₂).`}
            </div>
          </div>
        `;
      } else if (sub === 'migration') {
        const exp = ION_MIGRATION_EXPS[state.migExpKey];
        stageTitle.textContent = `🧪 ${zh ? 'Ch. 7.6–7.7 離子顏色與遷移實驗室' : 'Ch. 7.6–7.7 Ion Colours & Migration Lab'}`;
        stageSub.textContent = zh ? '比較濾紙實驗 (KMnO₄ / Cr₂(SO₄)₃) 與 U 形管凝膠 (CuCr₂O₇)，測試「乙醇」與「反轉極性」！' : 'Compare filter paper & U-tube gel setups — toggle ethanol & reverse polarity!';

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row" style="margin-bottom:8px;">
              <button class="chip ${state.migExpKey === 'KMnO4' ? 'active' : ''}" data-me="KMnO4">🟣 KMnO₄ ${zh ? '(濾紙 · DSE 2016/19)' : '(Filter paper)'}</button>
              <button class="chip ${state.migExpKey === 'CuCr2O7' ? 'active' : ''}" data-me="CuCr2O7">🔵🟠 CuCr₂O₇ ${zh ? '(U形管 · DSE 2021)' : '(U-tube gel)'}</button>
              <button class="chip ${state.migExpKey === 'Cr2SO43' ? 'active' : ''}" data-me="Cr2SO43">🟢 Cr₂(SO₄)₃ ${zh ? '(濾紙 · CP 7.7)' : '(Filter paper)'}</button>
            </div>
            <div class="chip-row">
              ${exp.type === 'paper' ? `<button class="chip ${state.migEthanol ? 'warm active' : ''}" id="btnMigEth">${state.migEthanol ? (zh ? '⚠️ 目前介質：乙醇 (不導電！)' : '⚠️ Medium: Ethanol (No ions!)') : (zh ? '💧 改用乙醇濕潤濾紙 (DSE 2019 陷阱)' : '💧 Switch to Ethanol (DSE 2019 Trap)')}</button>` : ''}
              <button class="chip ${state.migReverse ? 'bio active' : ''}" id="btnMigRev">⇄ ${zh ? '反轉電源正負極 (+ ↔ −)' : 'Reverse Polarity (+ ↔ −)'}</button>
            </div>
            <div class="dse-box ${exp.type === 'paper' && state.migEthanol ? 'trap' : 'good'}" style="margin-top:10px;">
              <div class="dse-box-title">🔬 ${zh ? '實驗觀察與 DSE 評分解釋' : 'Observation & Marking Explanation'}</div>
              ${zh ? exp.obsZh : exp.obsEn}
              <div style="margin-top:6px;font-size:12px;color:var(--ink2);"><strong>${zh ? '介質作用：' : 'Role of medium: '}</strong>${zh ? exp.mediumZh : exp.mediumEn}</div>
            </div>
          </div>
        `;
        subWorkbench.querySelectorAll('[data-me]').forEach(b => b.addEventListener('click', () => { state.migExpKey = b.dataset.me; renderAll(); }));
        const ethBtn = subWorkbench.querySelector('#btnMigEth');
        if (ethBtn) ethBtn.addEventListener('click', () => { state.migEthanol = !state.migEthanol; renderAll(); });
        subWorkbench.querySelector('#btnMigRev').addEventListener('click', () => { state.migReverse = !state.migReverse; renderAll(); });

        sidePanel.innerHTML = `
          <div class="card">
            <h3 class="card-title">🎨 ${zh ? 'Ch. 7 Table 7.7 常見水溶液離子顏色' : 'Ch. 7 Table 7.7 Aqueous Ion Colours'}</h3>
            <div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;font-size:12.5px;">
              ${ION_COLOURS.map(ic => `
                <div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;background:#f1f5f9;border:1px solid #e2e8f0;">
                  <span style="width:14px;height:14px;border-radius:50%;background:${ic.hex};border:1px solid rgba(15,23,42,0.28);flex-shrink:0;"></span>
                  <strong class="mono" style="min-width:86px;color:var(--ink);">${ic.ion}</strong>
                  <span style="color:var(--ink2);">${zh ? ic.zh : ic.en}</span>
                </div>
              `).join('')}
            </div>
            <div class="dse-box trap" style="margin-top:10px;">
              <div class="dse-box-title">⚠️ ${zh ? 'Ch. 7 p.88 Mistake 2：並非所有 Cu²⁺ 化合物都是藍色！' : 'Ch. 7 p.88 Mistake 2'}</div>
              ${zh ? '不溶於水的 <strong>CuO 為黑色固體</strong>；無水 CuSO₄ 為白色固體，只有水合 CuSO₄·5H₂O 及 Cu²⁺(aq) 呈藍色/綠色！' : 'Insoluble <strong>CuO is a black solid</strong>; anhydrous CuSO₄ is white, while hydrated CuSO₄·5H₂O and Cu²⁺(aq) are blue/green!'}
            </div>
          </div>
        `;
      } else {
        const cat = NAMING_CATIONS.find(c => c.id === state.namingCatId) || NAMING_CATIONS[3];
        const an = NAMING_ANIONS.find(a => a.id === state.namingAnId) || NAMING_ANIONS[3];
        const res = buildPolyFormula(cat, an);
        stageTitle.textContent = `📝 ${zh ? 'Ch. 7.4–7.5 多原子離子化學式與命名工坊' : 'Ch. 7.4–7.5 Ionic Formula & Naming Builder'}`;
        stageSub.textContent = zh ? '點選任意陽離子與陰離子，即時演練交叉法 (Criss-Cross) 與括號規則！' : 'Pick any cation & anion to verify criss-cross balance and bracket rules!';

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div style="font-size:12px;font-weight:700;color:var(--acc);margin-bottom:5px;">1️⃣ ${zh ? '選擇陽離子 (Cation · 必先寫)' : 'Choose Cation (written first)'}</div>
            <div class="chip-row" style="margin-bottom:10px;">
              ${NAMING_CATIONS.map(c => `<button class="chip ${c.id === cat.id ? 'active' : ''}" data-nc="${c.id}">${c.sym}${c.charge === 2 ? '²' : c.charge === 3 ? '³' : ''}⁺</button>`).join('')}
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--bio);margin-bottom:5px;">2️⃣ ${zh ? '選擇陰離子 (Anion · 後寫)' : 'Choose Anion (written second)'}</div>
            <div class="chip-row">
              ${NAMING_ANIONS.map(a => `<button class="chip ${a.id === an.id ? 'bio active' : ''}" data-na="${a.id}">${a.sym}${a.charge === 2 ? '²' : a.charge === 3 ? '³' : ''}⁻</button>`).join('')}
            </div>
          </div>
        `;
        subWorkbench.querySelectorAll('[data-nc]').forEach(b => b.addEventListener('click', () => { state.namingCatId = b.dataset.nc; renderAll(); }));
        subWorkbench.querySelectorAll('[data-na]').forEach(b => b.addEventListener('click', () => { state.namingAnId = b.dataset.na; renderAll(); }));

        sidePanel.innerHTML = `
          <div class="card">
            <h3 class="card-title">${res.formula} · ${cat.en} ${an.en}</h3>
            <p class="card-sub">${zh ? `${cat.zh} + ${an.zh} (${an.suffix})` : `${cat.en} + ${an.en} (${an.suffixEn || an.suffix})`}</p>
            <div class="dse-box" style="margin-top:8px;">
              <div class="dse-box-title">📌 ${zh ? 'Ch. 7.4–7.5 四大命名鐵律' : 'Ch. 7.4–7.5 4 Naming Rules'}</div>
              ${zh
                ? '1. <strong>陽離子詞尾與例外</strong>：H⁺ 與 <strong>NH₄⁺</strong> 是常見<strong>非金屬陽離子</strong>；過渡金屬須加羅馬數字 (Fe²⁺ Iron(II)、Fe³⁺ Iron(III))。<br>2. <strong>陰離子詞尾</strong>：單原子用 <strong>-ide</strong> (Cl⁻, O²⁻；例外：多原子 <strong>OH⁻</strong> hydroxide)；含較多氧用 <strong>-ate</strong> (SO₄²⁻, NO₃⁻)；含較少氧用 <strong>-ite</strong> (SO₃²⁻, NO₂⁻)。<br>3. <strong>括號規則</strong>：多原子離子數目 &gt; 1 必加括號 <strong>Ca(OH)₂</strong>（非 CaOH₂）；數目 = 1 不可加括號 <strong>MgSO₄</strong>（非 Mg(SO₄)）。<br>4. <strong>不加數詞字首</strong>：MgF₂ 叫 <strong>Magnesium fluoride</strong>（切勿寫 difluoride！）。'
                : '1. <strong>Non-metal cations</strong>: H⁺ & <strong>NH₄⁺</strong>. Transition metals use Roman numerals (Iron(II) vs Iron(III)).<br>2. <strong>Suffixes</strong>: <strong>-ide</strong> (simple + exception <strong>OH⁻</strong> hydroxide); <strong>-ate</strong> (more O: SO₄²⁻, NO₃⁻); <strong>-ite</strong> (less O: SO₃²⁻, NO₂⁻).<br>3. <strong>Brackets</strong>: required when count &gt; 1 (<strong>Ca(OH)₂</strong>); omitted when count = 1 (<strong>MgSO₄</strong>).<br>4. <strong>NO Greek prefixes</strong>: MgF₂ is <strong>magnesium fluoride</strong> (NOT difluoride!).'}
            </div>
            <div class="dse-box good" style="margin-top:8px;">
              <div class="dse-box-title">🎮 ${zh ? '延伸練習：S3-Chem 離子拼圖' : 'Practice: S3-Chem Ionic Puzzle'}</div>
              ${zh ? '點擊右上角「🧰 S3-Chem 工具箱」即開 Ionic Compound Puzzle 進行闖關配平！' : 'Open the S3-Chem Toolbox above for Ionic Compound Puzzle!'}
            </div>
          </div>
        `;
      }
    } else if (state.mode === 'covalent') {
      const sub = state.covSubMode;
      stageToolbar.innerHTML = `
        <button class="chip ${sub === 'covalent' ? 'active' : ''}" id="btnSubCov">🔗 ${zh ? '共價鍵 & 配位鍵 (Ch. 8.1–8.3)' : 'Covalent & Dative'}</button>
        <button class="chip ${sub === 'metallic' ? 'warm active' : ''}" id="btnSubMet">🧲 ${zh ? '金屬鍵 (Ch. 7.1)' : 'Metallic Bond'}</button>
        <button class="chip ${sub === 'rmm' ? 'bio active' : ''}" id="btnSubRmm">⚖️ ${zh ? 'RMM / 式量與命名 (Ch. 8.4–8.6)' : 'RMM / Naming (Ch. 8.4–8.6)'}</button>
      `;
      stageToolbar.querySelector('#btnSubCov').addEventListener('click', () => { state.covSubMode = 'covalent'; renderAll(); });
      stageToolbar.querySelector('#btnSubMet').addEventListener('click', () => { state.covSubMode = 'metallic'; renderAll(); });
      stageToolbar.querySelector('#btnSubRmm').addEventListener('click', () => { state.covSubMode = 'rmm'; renderAll(); });

      if (sub === 'covalent') {
        const m = COV_MOLS[state.covMolKey];
        stageTitle.textContent = zh ? `🔗 共價鍵與配位共價鍵模擬 · ${m.formula}` : `🔗 Covalent & Dative Bonding · ${m.formula}`;
        stageSub.textContent = zh ? '選擇 12 種課本分子/離子（含 HCl 及 BF₄⁻），對比電子圖、結構式與配位共價鍵' : 'Inspect 12 textbook species (incl. HCl & BF₄⁻): electron diagram, structural formula & dative bond';

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row">
              ${Object.keys(COV_MOLS).map(k => `<button class="chip ${state.covMolKey === k ? (COV_MOLS[k].dative ? 'warm active' : 'active') : ''}" data-cm="${k}">${COV_MOLS[k].formula}${COV_MOLS[k].dative ? ' ★' : ''}</button>`).join('')}
            </div>
          </div>
        `;
        subWorkbench.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => { state.covMolKey = b.dataset.cm; renderAll(); }));

        sidePanel.innerHTML = `
          <div class="card">
            <div class="card-head">
              <h3 class="card-title">${m.formula}</h3>
              <span class="tag purp">${m.dative ? (zh ? '含配位共價鍵' : 'Dative Bond') : (zh ? '共價分子 (方向性鍵)' : 'Covalent (Directional)')}</span>
            </div>
            <p style="margin:6px 0 10px;color:var(--ink2);">${zh ? m.descZh : m.descEn}</p>
            <div class="metric-grid">
              <div class="metric-tile"><div class="metric-lbl">${zh ? '共用電子對 (BP)' : 'Bond Pairs'}</div><div class="metric-num">${m.bp}</div></div>
              <div class="metric-tile"><div class="metric-lbl">${zh ? '孤電子對 (LP)' : 'Lone Pairs'}</div><div class="metric-num">${m.lp}</div></div>
              <div class="metric-tile"><div class="metric-lbl">${zh ? '結構式 (不畫 LP)' : 'Structural Formula'}</div><div class="metric-num" style="font-size:13px;color:var(--warm);">${m.structFormula}</div></div>
              <div class="metric-tile"><div class="metric-lbl">${zh ? 'RMM / 式量 (無單位)' : 'RMM / Formula Mass'}</div><div class="metric-num" style="font-size:13px;color:var(--bio);">${m.rmm}</div></div>
            </div>
          </div>
          <div class="card">
            <div class="dse-box good">
              <div class="dse-box-title">📖 ${zh ? 'Ch. 8.1 共價鍵標準定義 (p.106)' : 'Ch. 8.1 Exact Definition (p.106)'}</div>
              ${zh
                ? '共價鍵是<strong>共用電子（帶負電）</strong>與兩個鍵合原子的<strong>原子核（帶正電）</strong>之間的<strong>靜電引力</strong>（屬<strong>方向性鍵 directional</strong>，只作用於兩個鍵合原子之間）。'
                : 'Electrostatic attraction between the <strong>shared electrons (negatively charged)</strong> and the <strong>two nuclei (positively charged)</strong> of the bonded atoms. It is <strong>directional</strong>!'}
            </div>
            <div class="dse-box" style="margin-top:8px;">
              <div class="dse-box-title">⭐ ${zh ? 'DSE 必考：配位共價鍵 (Dative Covalent Bond)' : 'HKDSE Must-Know: Dative Covalent Bond'}</div>
              ${zh
                ? '條件：(1) 供體有<strong>孤電子對</strong>（如 NH₃ 的 N、H₂O 的 O、F⁻）；(2) 受體有<strong>空最外層軌域</strong>（如 H⁺、BF₃）。<br>表示法：電子圖用兩個相同符號 (•• 或 ××)，結構式用箭頭 <strong>N → H、O → H、F → B</strong>。'
                : 'Requirement: (1) Donor with a <strong>lone pair</strong> (NH₃, H₂O, F⁻); (2) Acceptor with an <strong>empty orbital</strong> (H⁺, BF₃). Shown as <strong>N → H, O → H, F → B</strong>.'}
            </div>
          </div>
        `;
      } else if (sub === 'metallic') {
        stageTitle.textContent = zh ? '🧲 金屬鍵：離域電子海與延展性模擬 (Ch. 7.1)' : '🧲 Metallic Bonding: Sea of Delocalised Electrons';
        stageSub.textContent = zh ? '測試外力敲擊 (滑移不斷裂) 與接通電源 (離域電子定向移動)' : 'Test hammering (malleability) and voltage (delocalised electron drift)';
        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);display:flex;gap:8px;flex-wrap:wrap;">
            <button class="chip ${state.metalHammer ? 'warm active' : ''}" id="btnMetHam">🔨 ${zh ? '外力敲擊測試 (延展性)' : 'Hammer Test (Malleability)'}</button>
            <button class="chip ${state.metalVoltage ? 'bio active' : ''}" id="btnMetVolt">⚡ ${zh ? '接通電源 (導電測試)' : 'Apply Voltage (Conductivity)'}</button>
          </div>
        `;
        subWorkbench.querySelector('#btnMetHam').addEventListener('click', () => { state.metalHammer = !state.metalHammer; renderAll(); });
        subWorkbench.querySelector('#btnMetVolt').addEventListener('click', () => { state.metalVoltage = !state.metalVoltage; renderAll(); });

        sidePanel.innerHTML = `
          <div class="card">
            <h3 class="card-title">🧲 ${zh ? '金屬鍵核心因果鏈 (非方向性)' : 'Metallic Bond Causal Chain'}</h3>
            <div class="causal-chain" style="margin-top:8px;">
              <span class="causal-step">${zh ? '金屬原子離域最外層電子' : 'Outer e⁻ delocalise'}</span>
              <span class="causal-arrow">→</span>
              <span class="causal-step">${zh ? '金屬陽離子 + 離域電子海靜電引力' : 'Metal ions + Sea of delocalised e⁻'}</span>
              <span class="causal-arrow">→</span>
              <span class="causal-step">${zh ? '高熔點、導電、具延展性' : 'High m.p., conducts, malleable'}</span>
            </div>
            <div class="dse-box trap" style="margin-top:10px;">
              <div class="dse-box-title">⚠️ ${zh ? 'Ch. 7 p.69 兩大定義陷阱 (DSEPP2012)' : 'Ch. 7 p.69 2 Definition Traps'}</div>
              ${zh
                ? '1. <strong>Mistake 1</strong>：金屬鍵是離域電子與<strong>金屬離子 (metal ions)</strong> 的靜電引力 — <strong>切勿寫成「金屬原子」或「質子」</strong>！<br>2. <strong>Note 1</strong>：使用 <strong>delocalised electrons</strong> 比 free electrons 更準確！<br>3. <strong>Ex 7.3 畫圖提示</strong>：繪畫第 I 族金屬結構圖時，應畫出<strong>相等數目</strong>的 <strong>+</strong> 離子與 <strong>−</strong> 離域電子以保持電中性。'
                : '1. <strong>Mistake 1</strong>: Attraction between delocalised electrons and <strong>metal ions</strong> — NEVER write "metal atoms" or "protons"!<br>2. <strong>Note 1</strong>: <strong>"delocalised electrons"</strong> is more accurate than "free electrons".<br>3. <strong>Ex 7.3 Tip</strong>: For a Group I metal diagram, draw <strong>equal numbers</strong> of + ions and − delocalised electrons.'}
            </div>
          </div>
        `;
      } else {
        const item = RMM_CASES.find(c => c.key === state.rmmKey) || RMM_CASES[3];
        stageTitle.textContent = zh ? `⚖️ Ch. 8.4–8.6 RMM vs 式量、命名與粒子總結` : `⚖️ Ch. 8.4–8.6 RMM vs Formula Mass & Naming`;
        stageSub.textContent = zh ? '點選課本例題，分辨何時可用「相對分子質量 (RMM)」、何時必須用「式量 (Formula mass)」！' : 'Test textbook examples to distinguish Relative Molecular Mass vs Formula Mass!';

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row" style="margin-bottom:10px;">
              ${RMM_CASES.map(c => `<button class="chip ${c.key === item.key ? (c.isRmm ? 'bio active' : 'warm active') : ''}" data-rmm="${c.key}">${c.formula}</button>`).join('')}
            </div>
            <div class="dse-box ${item.isRmm ? 'good' : 'trap'}">
              <div class="dse-box-title">${item.isRmm ? '✓ ' + (zh ? '適用相對分子質量 (RMM) & 式量' : 'RMM & Formula Mass VALID') : '⚠️ ' + (zh ? '只適用「式量 (Formula mass)」！' : 'FORMULA MASS ONLY!')}</div>
              ${zh ? item.noteZh : item.noteEn}
            </div>
            <div style="margin-top:10px;overflow-x:auto;">
              <table class="chem-table">
                <thead>
                  <tr>
                    <th>${zh ? '物質類別 (Table 8.6)' : 'Substance Type'}</th>
                    <th>${zh ? '組成粒子 (Fig 8.10)' : 'Constituent Particles'}</th>
                    <th>${zh ? '主要化學鍵' : 'Bonding'}</th>
                    <th>${zh ? '方向性' : 'Directionality'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>${zh ? '金屬 (如 Cu, Na)' : 'Metals'}</td><td>${zh ? '原子 / 金屬離子＋離域 e⁻' : 'Atoms (ions + deloc. e⁻)'}</td><td>${zh ? '金屬鍵' : 'Metallic'}</td><td>${zh ? '非方向性' : 'Non-directional'}</td></tr>
                  <tr><td>${zh ? '非金屬 (如 O₂, S₈；C 除外)' : 'Non-metals'}</td><td>${zh ? '分子 (C 為原子)' : 'Molecules (C: atoms)'}</td><td>${zh ? '共價鍵' : 'Covalent'}</td><td>${zh ? '方向性 ★' : 'Directional ★'}</td></tr>
                  <tr><td>${zh ? '共價化合物 (如 H₂O, CO₂)' : 'Covalent compounds'}</td><td>${zh ? '分子 (Molecules)' : 'Molecules'}</td><td>${zh ? '共價鍵' : 'Covalent'}</td><td>${zh ? '方向性 ★' : 'Directional ★'}</td></tr>
                  <tr><td>${zh ? '離子化合物 (如 NaCl, <strong>NH₄NO₃</strong>)' : 'Ionic (incl. <strong>NH₄NO₃</strong>)'}</td><td>${zh ? '離子 (Ions · 無分子!)' : 'Ions (NO molecules!)'}</td><td>${zh ? '離子鍵' : 'Ionic'}</td><td>${zh ? '非方向性' : 'Non-directional'}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `;
        subWorkbench.querySelectorAll('[data-rmm]').forEach(b => b.addEventListener('click', () => { state.rmmKey = b.dataset.rmm; renderAll(); }));

        sidePanel.innerHTML = `
          <div class="card">
            <h3 class="card-title">📝 ${zh ? 'Ch. 8.4 共價化合物命名規則' : 'Ch. 8.4 Covalent Naming Rules'}</h3>
            <div class="dse-box" style="margin-top:8px;">
              <div class="dse-box-title">${zh ? '書寫順序與數詞字首' : 'Element Order & Prefixes'}</div>
              ${zh
                ? '1. <strong>元素先後順序</strong>：<span class="mono">B, Si, C, P, N, H, S, I, Br, Cl, O, F</span>。<br>2. <strong>必須加希臘字首</strong>：mono- (1), di- (2), tri- (3), tetra- (4), penta- (5), hexa- (6)（首個元素為 1 時省略 mono-，如 CO₂ = carbon dioxide）。<br>3. <strong>元音省略</strong>：tetra + oxide → <strong>tetroxide</strong> (如 N₂O₄ = dinitrogen tetroxide)；mono + oxide → <strong>monoxide</strong> (CO)。<br>4. <strong>必背俗名 (Trivial names)</strong>：CH₄ (methane)、NH₃ (ammonia)、H₂O (water)、H₂O₂ (hydrogen peroxide)。'
                : '1. <strong>Order</strong>: <span class="mono">B, Si, C, P, N, H, S, I, Br, Cl, O, F</span>.<br>2. <strong>Greek prefixes</strong>: mono-, di-, tri-, tetra-, penta-, hexa- (omit mono- on first element).<br>3. <strong>Drop vowel</strong>: N₂O₄ = dinitrogen <strong>tetroxide</strong>; CO = carbon <strong>monoxide</strong>.<br>4. <strong>Trivial names</strong>: CH₄ (methane), NH₃ (ammonia), H₂O (water), H₂O₂ (hydrogen peroxide).'}
            </div>
          </div>
        `;
      }
    } else if (state.mode === 'structures') {
      const s = STRUCTURES[state.structKey];
      const subTabsHtml = `
        <button class="chip ${state.structSub === 'models' ? 'warm active' : ''}" data-ssub="models">🧊 ${zh ? '3D 結構實驗室 (8)' : '3D Lab (8)'}</button>
        <button class="chip ${state.structSub === 'table' ? 'warm active' : ''}" data-ssub="table">📊 ${zh ? 'Table 9.2 與十大陷阱' : 'Table 9.2 & Traps'}</button>
        <button class="chip ${state.structSub === 'deduce' ? 'warm active' : ''}" data-ssub="deduce">🧭 ${zh ? 'Fig 9.23 結構推理' : 'Fig 9.23 Deduction'}</button>
        <span style="opacity:.32;margin:0 4px;">|</span>
      `;
      if (state.structSub === 'deduce') {
        const dc = DEDUCE_CASES[state.deduceKey];
        stageTitle.textContent = zh ? `🧭 Ch. 9.8 結構推理決策樹 · ${dc.nameZh}` : `🧭 Ch. 9.8 Structure Deduction · ${dc.nameEn}`;
        stageSub.textContent = zh ? '點選課本 / DSE 未知物數據，即時追蹤 Aristo Fig 9.23 推理路徑與必考例外（Hg / 石墨 / HCl / DSE 2021）' : 'Click any textbook / DSE unknown to trace the Aristo Fig 9.23 decision path & classic exceptions';
        stageToolbar.innerHTML = subTabsHtml + Object.keys(DEDUCE_CASES).map(k => `<button class="chip ${state.deduceKey === k ? 'active' : ''}" data-dk="${k}">${k}${DEDUCE_CASES[k].exc ? ' ★' : ''}</button>`).join('');
        stageToolbar.querySelectorAll('[data-dk]').forEach(b => b.addEventListener('click', () => {
          state.deduceKey = b.dataset.dk;
          renderAll();
        }));

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);overflow-x:auto;">
            <div class="card-head">
              <h3 class="card-title">🧪 ${zh ? 'Ch. 9.8 未知物實戰題庫（點擊列即時追蹤推理路徑）' : 'Ch. 9.8 Unknown Substances Practice (Click to trace)'}</h3>
            </div>
            <table class="chem-table">
              <thead>
                <tr>
                  <th>${zh ? '代號 / 來源' : 'Case / Source'}</th>
                  <th>m.p. / b.p.</th>
                  <th>${zh ? '固態導電' : 'Solid'}</th>
                  <th>${zh ? '熔融 / 水溶' : 'Molten / Aq'}</th>
                  <th>${zh ? '水溶性' : 'Water Sol.'}</th>
                  <th>${zh ? '推論結構' : 'Deduced Structure'}</th>
                </tr>
              </thead>
              <tbody>
                ${Object.values(DEDUCE_CASES).map(c => `
                  <tr class="clickable ${c.key === state.deduceKey ? 'active-row' : ''}" data-drow="${c.key}">
                    <td><strong>${zh ? c.nameZh : c.nameEn}</strong><br><span class="muted" style="font-size:11px;">${c.srcZh}</span></td>
                    <td class="mono">${c.mp} / ${c.bp}</td>
                    <td>${c.solidCond ? '✓' : '✗'}</td>
                    <td>${c.meltCond ? '✓' : '✗'} / ${c.aqCond ? '✓' : '✗'}</td>
                    <td>${zh ? c.solW : (c.solW.includes('極易溶') ? 'Very sol. (reacts)' : c.solW.includes('易溶') ? 'Soluble' : c.solW.includes('微溶') ? 'Sl. soluble' : 'Insoluble')}</td>
                    <td><span class="tag ${c.exc ? 'warm' : ''}">${zh ? c.resZh : c.resEn}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="dse-box" style="margin-top:10px;">
              <div class="dse-box-title">➡️ ${zh ? 'Ch. 9.7 正向推理：從元素族別預測結構與性質' : 'Ch. 9.7 Forward Deduction: Elements → Structure → Properties'}</div>
              ${zh
                ? '• <strong>KF vs NF₃ (Ex 9.5)</strong>：K (金屬) + F (非金屬) → 離子鍵 → <strong>巨型離子結構</strong>（高熔點固體、熔融/水溶導電）；N + F (全非金屬) → 共價鍵 → <strong>簡單分子</strong>（低熔點氣體、不導電）。<br>• <strong>CO₂ vs MgO (CP 9.6)</strong>：CO₂ 簡單分子（弱 VDW，氣體）；MgO 巨型離子（強離子鍵，m.p. 2830°C，微溶於水）。<br>• <strong>NaH 氫化鈉 (p.161)</strong>：由 Na⁺ 與 H⁻ 組成（m.p. 425°C）→ <strong>離子化合物</strong>！<br>• <strong>Ch. Ex Q15 蠟 (Wax)</strong>：m.p. 56°C、不溶水、不導電 → 簡單分子結構。'
                : '• <strong>KF vs NF₃ (Ex 9.5)</strong>: K + F → <strong>giant ionic</strong> (high m.p., conducts molten/aq); N + F → <strong>simple molecular</strong> (gas, non-conductor).<br>• <strong>CO₂ vs MgO (CP 9.6)</strong>: CO₂ simple molecular (gas); MgO giant ionic (m.p. 2830°C, slightly soluble).<br>• <strong>NaH (p.161)</strong>: Na⁺ + H⁻ (m.p. 425°C) → <strong>ionic compound</strong>!<br>• <strong>Wax (Ch. Ex Q15)</strong>: m.p. 56°C, insoluble, non-conductor → simple molecular.'}
            </div>
          </div>
        `;
        subWorkbench.querySelectorAll('[data-drow]').forEach(tr => tr.addEventListener('click', () => {
          state.deduceKey = tr.dataset.drow;
          renderAll();
        }));

        sidePanel.innerHTML = `
          <div class="card">
            <h3 class="card-title">🎯 ${zh ? dc.nameZh : dc.nameEn}</h3>
            <div class="card-sub">${dc.srcZh} · m.p. ${dc.mp} / b.p. ${dc.bp}</div>
            ${dc.exc ? `<div class="dse-box trap" style="margin-top:8px;"><div class="dse-box-title">${zh ? dc.excZh : dc.excEn}</div>${zh ? 'HKDSE 最高頻陷阱案例，務必記住為何不能單靠單一性質判斷！' : 'High-yield HKDSE exception — never rely on a single property alone!'}</div>` : ''}
            <div class="dse-box good" style="margin-top:8px;">
              <div class="dse-box-title">✅ ${zh ? '結論' : 'Conclusion'}：${zh ? dc.resZh : dc.resEn}</div>
              ${zh ? dc.whyZh : dc.whyEn}
            </div>
            <div class="dse-box" style="margin-top:8px;">
              <div class="dse-box-title">📐 ${zh ? 'Ch. 9.1 基本定義 (p.135)' : 'Ch. 9.1 Definitions (p.135)'}</div>
              ${zh
                ? '• <strong>結構 (Structure)</strong>：物質內微粒的排列方式及微粒間的鍵結類型。<br>• <strong>晶格 (Lattice)</strong>：結晶固體中原子、離子或分子的規則三維重複排列。'
                : '• <strong>Structure</strong>: describes the arrangement of particles and the bonding between them.<br>• <strong>Lattice</strong>: regular 3D repeating arrangement of atoms, ions or molecules in a crystalline solid.'}
            </div>
          </div>
        `;
      } else {
        stageTitle.textContent = `💎 ${zh ? s.nameZh : s.nameEn}`;
        stageSub.textContent = zh ? '拖曳旋轉 3D 結構 · 切換 8 種課本物質（含 CsCl 8:8 與乾冰 CO₂），並檢視 Table 9.2 與十大陷阱' : 'Drag to rotate 3D structure · Explore 8 textbook models (incl. CsCl 8:8 & dry ice CO₂), Table 9.2 & traps';
        stageToolbar.innerHTML = subTabsHtml + Object.keys(STRUCTURES).map(k => `<button class="chip ${state.structKey === k ? 'active' : ''}" data-sk="${k}">${k}</button>`).join('');
        stageToolbar.querySelectorAll('[data-sk]').forEach(b => b.addEventListener('click', () => {
          state.structKey = b.dataset.sk;
          state.structTemp = STRUCTURES[b.dataset.sk].defaultTemp !== undefined ? STRUCTURES[b.dataset.sk].defaultTemp : 25;
          state.structHammer = false;
          state.structMolten = false;
          renderAll();
        }));

        if (state.structSub === 'table') {
          subWorkbench.innerHTML = `
            <div class="card" style="background:var(--card-sub);overflow-x:auto;">
              <div class="card-head">
                <h3 class="card-title">📊 ${zh ? 'Aristo Table 9.2 (p.152) 四大晶體結構全對照表' : 'Aristo Table 9.2 (p.152) Full Comparison of 4 Structures'}</h3>
              </div>
              <table class="chem-table">
                <thead>
                  <tr>
                    <th>${zh ? '項目' : 'Property'}</th>
                    <th>${zh ? '巨型金屬 (GM)' : 'Giant Metallic'}</th>
                    <th>${zh ? '巨型離子 (GI)' : 'Giant Ionic'}</th>
                    <th>${zh ? '巨型共價 (GC)' : 'Giant Covalent'}</th>
                    <th>${zh ? '簡單分子 (SM)' : 'Simple Molecular'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><strong>${zh ? '例子' : 'Examples'}</strong></td><td>Na, Cu, Fe, W, <strong>Hg ★</strong></td><td>NaCl, CsCl, MgO, NaH, NH₄NO₃</td><td>Diamond, <strong>Graphite ★</strong>, SiO₂, Si, SiC, BN</td><td>I₂, CO₂, H₂O, HCl, NH₃, S₈, P₄, <strong>${zh ? '聚合物' : 'Polymers'}</strong></td></tr>
                  <tr><td><strong>${zh ? '維繫引力' : 'Forces'}</strong></td><td>${zh ? '強金屬鍵' : 'Strong metallic'}</td><td>${zh ? '強離子鍵' : 'Strong ionic'}</td><td>${zh ? '強共價鍵網絡（石墨層間 VDW）' : 'Strong covalent (VDW between graphite layers)'}</td><td>${zh ? '分子間弱范德華力' : 'Weak VDW between molecules'}</td></tr>
                  <tr><td><strong>${zh ? '常溫狀態' : 'State (r.t.p.)'}</strong></td><td>${zh ? '固體（<strong>Hg 液體 ★</strong>）' : 'Solid (<strong>Hg liquid ★</strong>)'}</td><td>${zh ? '固體' : 'Solid'}</td><td>${zh ? '固體' : 'Solid'}</td><td>${zh ? '氣體 / 液體 / 固體' : 'Gas / liquid / solid'}</td></tr>
                  <tr><td><strong>${zh ? '熔點' : 'm.p.'}</strong></td><td>${zh ? '高（Hg −39°C 例外）' : 'High (Hg −39°C)'}</td><td>${zh ? '高' : 'High'}</td><td>${zh ? '極高' : 'Very high'}</td><td>${zh ? '低' : 'Low'}</td></tr>
                  <tr><td><strong>${zh ? '硬度' : 'Hardness'}</strong></td><td>${zh ? '堅硬、具延展性' : 'Hard, malleable & ductile'}</td><td>${zh ? '堅硬但脆' : 'Hard & brittle'}</td><td>${zh ? '極硬（<strong>石墨軟且脆</strong>）' : 'Very hard (<strong>graphite soft & brittle</strong>)'}</td><td>${zh ? '固體通常易碎 (usually brittle)' : 'Solids usually brittle'}</td></tr>
                  <tr><td><strong>${zh ? '溶於水' : 'In water'}</strong></td><td>${zh ? '不溶（部分反應）' : 'Insoluble'}</td><td>${zh ? '多數溶（BaSO₄/AgCl/CaCO₃ 不溶）' : 'Usually soluble (exc. BaSO₄/AgCl)'}</td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '多數不溶／微溶（I₂ 棕色；糖/HCl 溶）' : 'Usually insol./sl. sol.'}</td></tr>
                  <tr><td><strong>${zh ? '溶於有機溶劑' : 'In org. solvents'}</strong></td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '<strong>全部不溶</strong>' : '<strong>All insoluble</strong>'}</td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '多數易溶（I₂ 庚烷紫色）' : 'Usually soluble (I₂ purple)'}</td></tr>
                  <tr><td><strong>${zh ? '導電性' : 'Conductivity'}</strong></td><td>${zh ? '固 / 液態皆導電（離域 e⁻）' : 'Solid & molten (delocalised e⁻)'}</td><td>${zh ? '固態 ✗；熔融 / 水溶 ✓（自由離子）' : 'Solid ✗; molten/aq ✓ (mobile ions)'}</td><td>${zh ? '不導電（<strong>石墨固態導電 ★</strong>）' : 'Non-conductor (<strong>graphite ✓ ★</strong>)'}</td><td>${zh ? '不導電（<strong>HCl/NH₃ 水溶液 ✓ ★</strong>）' : 'Non-conductor (<strong>HCl/NH₃ aq ✓ ★</strong>)'}</td></tr>
                </tbody>
              </table>

              <div class="card-head" style="margin-top:14px;">
                <h3 class="card-title">🪨 ${zh ? 'Table 9.3 碳同素異形體對照（含石墨烯 vs 石墨烷）' : 'Carbon Allotropes Comparison (incl. Graphene vs Graphane)'}</h3>
              </div>
              <table class="chem-table">
                <thead>
                  <tr><th>${zh ? '物質' : 'Substance'}</th><th>${zh ? '每個 C 成鍵數' : 'Bonds / C'}</th><th>${zh ? '離域電子' : 'Delocalised e⁻'}</th><th>${zh ? '導電性' : 'Conducts?'}</th><th>${zh ? '關鍵特徵與用途' : 'Key Features & Uses'}</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>${zh ? 'Diamond 金剛石' : 'Diamond'}</strong></td><td>${zh ? '4 C (四面體)' : '4 C (tetrahedral)'}</td><td>0</td><td>✗</td><td>${zh ? '極硬、m.p. 3550°C；鑽頭、玻璃切割器' : 'Hardest, 3550°C; drill bits, cutters'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphite 石墨' : 'Graphite'}</strong></td><td>${zh ? '3 C (多層六角)' : '3 C (hexagonal layers)'}</td><td>1</td><td>✓</td><td>${zh ? '黑色、軟滑但脆、3730°C；電極（非電線！）' : 'Black, soft & brittle, 3730°C; electrodes (NOT wires!)'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphene 石墨烯' : 'Graphene'}</strong></td><td>${zh ? '3 C (<strong>單層</strong>六角)' : '3 C (<strong>single</strong> hex layer)'}</td><td>1</td><td>✓</td><td>${zh ? '單層巨型共價；極強、比鋼低密度、抗腐蝕' : 'Single layer giant covalent; very strong, low density'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphane 石墨烷' : 'Graphane'}</strong></td><td>3 C + 1 H</td><td>0</td><td>✗ (${zh ? '絕緣' : 'Insulator'})</td><td>${zh ? '石墨烯加氫產物，無離域電子 (p.171 Q11)' : 'Hydrogenated graphene, no delocalised e⁻ (p.171 Q11)'}</td></tr>
                </tbody>
              </table>
            </div>
          `;
          sidePanel.innerHTML = `
            <div class="card">
              <h3 class="card-title">⚠️ ${zh ? 'Ch. 9 十大失分陷阱總整理' : 'Top 10 Ch. 9 HKDSE Traps'}</h3>
              <div class="dse-box trap" style="font-size:12.5px;line-height:1.58;">
                ${zh
                  ? '1. <strong>Mistake 1 (p.136)</strong>：金屬靠<strong>離域電子</strong>；離子熔融/水溶靠<strong>自由離子</strong>，絕不可互換！<br>2. <strong>Mistake 2 (p.138)</strong>：NH₄NO₃ 同時含<strong>離子鍵 + 共價鍵</strong>，<strong>無</strong>范德華力！<br>3. <strong>Mistake 3 (p.142)</strong>：范德華力只存在於<strong>分子之間</strong>，非原子之間！<br>4. <strong>Note 6 (p.142)</strong>：聚合物（塑膠/蛋白質）屬<strong>簡單分子</strong>，非巨型共價！<br>5. <strong>Mistake 4 (p.146)</strong>：寫「巨型共價<strong>結構</strong>」，切勿寫「巨型共價<strong>鍵</strong>」！<br>6. <strong>Mistake 5 (p.147)</strong>：石墨屬<strong>巨型共價</strong>（即使層間有 VDW 力）！<br>7. <strong>Mistake 6 (p.150)</strong>：SiO₂ <strong>不存在</strong>獨立分子（與 CO₂ 不同）！<br>8. <strong>What\x27s wrong (p.154)</strong>：共價鍵本身<strong>很強</strong>；簡單分子熔點低只因 VDW 力弱！<br>9. <strong>Exam corner (p.179–181)</strong>：同位素須寫「同一元素的<strong>原子</strong>」且「<strong>相同電子排布</strong>」；畫金剛石須不少於 <strong>4 個四面體單元</strong>！<br>10. <strong>課本勘誤 (p.150/174)</strong>：Aristo 誤將 SiO₂ 沸點 2950°C 印作熔點（真實約 1713°C）。'
                  : '1. <strong>Mistake 1</strong>: Metals = delocalised e⁻; ionic = mobile ions. Never swap!<br>2. <strong>Mistake 2</strong>: NH₄NO₃ has ionic + covalent bonds, NO VDW forces!<br>3. <strong>Mistake 3</strong>: VDW exists BETWEEN molecules, not between atoms!<br>4. <strong>Note 6</strong>: Polymers are SIMPLE MOLECULAR, not giant covalent!<br>5. <strong>Mistake 4</strong>: Write giant covalent <strong>structure</strong>, not <strong>bond</strong>!<br>6. <strong>Mistake 5</strong>: Graphite is GIANT COVALENT despite interlayer VDW!<br>7. <strong>Mistake 6</strong>: SiO₂ has NO discrete molecules (unlike CO₂)!<br>8. <strong>What\x27s wrong</strong>: Covalent bonds are STRONG, not weak!<br>9. <strong>Exam corner</strong>: Isotopes = <strong>atoms</strong> of same element; diamond drawing ≥ 4 tetrahedral units!<br>10. <strong>Textbook erratum</strong>: Aristo p.150/174 prints SiO₂ b.p. 2950°C as m.p. (true ≈ 1713°C).'}
              </div>
            </div>
          `;
        } else {
          // Clickable 8-substance comparison table (with solubility columns!)
          subWorkbench.innerHTML = `
            <div class="card" style="background:var(--card-sub);overflow-x:auto;">
              <div class="card-head">
                <h3 class="card-title">📊 ${zh ? '8 種經典晶體結構性質總覽（點擊列即時切換 3D 模型）' : '8 Classic Structures Comparison (Click any row to inspect 3D)'}</h3>
              </div>
              <table class="chem-table">
                <thead>
                  <tr>
                    <th>${zh ? '物質' : 'Substance'}</th>
                    <th>${zh ? '結構類型' : 'Structure'}</th>
                    <th>${zh ? '熔點' : 'm.p.'}</th>
                    <th>${zh ? '固 / 液導電' : 'S / L Cond.'}</th>
                    <th>${zh ? '水溶性' : 'Water'}</th>
                    <th>${zh ? '有機溶劑' : 'Organic'}</th>
                    <th>${zh ? '機械性質' : 'Mechanical'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${Object.values(STRUCTURES).map(st => `
                    <tr class="clickable ${st.key === state.structKey ? 'active-row' : ''}" data-row="${st.key}">
                      <td><strong>${st.key}</strong></td>
                      <td>${zh ? st.nameZh.split('(')[1].replace(')', '') : st.nameEn.split('(')[1].replace(')', '')}</td>
                      <td class="mono">${st.mp} °C</td>
                      <td>${st.condS ? '✓' : '✗'} / ${st.condL ? '✓' : '✗'}</td>
                      <td>${st.key === 'I2' || st.key === 'CO2' ? (zh ? '微溶' : 'Sl. sol.') : (st.solWater ? (zh ? '溶 ✓' : 'Sol. ✓') : (zh ? '不溶 ✗' : 'Insol. ✗'))}</td>
                      <td>${st.type === 'SM' ? (zh ? '溶 ✓' : 'Sol. ✓') : (zh ? '不溶 ✗' : 'Insol. ✗')}</td>
                      <td>${zh ? st.hardZh : st.hardEn}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `;
          subWorkbench.querySelectorAll('[data-row]').forEach(tr => tr.addEventListener('click', () => {
            state.structKey = tr.dataset.row;
            state.structTemp = STRUCTURES[tr.dataset.row].defaultTemp !== undefined ? STRUCTURES[tr.dataset.row].defaultTemp : 25;
            state.structHammer = false;
            renderAll();
          }));

          sidePanel.innerHTML = `
            <div class="card">
              <h3 class="card-title">🔬 ${zh ? '互動實驗控制台' : 'Interactive Property Lab'}</h3>
              <div class="slider-group">
                <div class="slider-row">
                  <span>🌡️ ${zh ? '溫度控制' : 'Temperature'}</span>
                  <span class="slider-val">${state.structTemp} °C (${s.sublimes ? (zh ? '昇華' : 'subl.') : 'm.p.'} ${s.mp}°C)</span>
                </div>
                <input type="range" id="stTemp" min="-120" max="3800" step="5" value="${state.structTemp}" />
              </div>
              <div class="chip-row" style="margin-top:8px;">
                <button class="chip ${state.structHammer ? 'warm active' : ''}" id="stHam">🔨 ${zh ? '外力敲擊' : 'Hammer Test'}</button>
                <button class="chip ${state.structVolt ? 'bio active' : ''}" id="stVolt">⚡ ${zh ? '導電測試' : 'Conductivity'}</button>
                <button class="chip ${state.structMolten ? 'active' : ''}" id="stMelt">🔥 ${s.sublimes ? (zh ? '常溫 25°C (昇華)' : '25°C (Sublime)') : (zh ? '熔融 / 水溶液' : 'Molten / Aq')}</button>
              </div>
            </div>
            <div class="card">
              ${s.coordZh ? `<div class="dse-box"><div class="dse-box-title">🧊 ${zh ? '晶格與配位結構' : 'Lattice & Coordination'}</div>${zh ? s.coordZh : s.coordEn}</div>` : ''}
              <div class="dse-box" style="margin-top:8px;">
                <div class="dse-box-title">🔗 ${zh ? '微觀引力' : 'Forces Present'}</div>
                ${zh ? s.forceZh : s.forceEn}
              </div>
              <div class="dse-box good" style="margin-top:8px;">
                <div class="dse-box-title">🔨 ${zh ? '敲擊 / 加熱微觀解釋' : 'Mechanical / Heating'}</div>
                ${zh ? s.hammerZh : s.hammerEn}
              </div>
              <div class="dse-box" style="margin-top:8px;">
                <div class="dse-box-title">💧 ${zh ? '溶解度（水 vs 有機溶劑）' : 'Solubility (Water vs Organic)'}</div>
                <strong>${zh ? '水：' : 'Water: '}</strong>${zh ? s.solWaterZh : s.solWaterEn}<br>
                <strong>${zh ? '有機溶劑：' : 'Organic: '}</strong>${zh ? s.solOrgZh : s.solOrgEn}
              </div>
              <div class="dse-box" style="margin-top:8px;">
                <div class="dse-box-title">⚡ ${zh ? '導電微觀解釋 (DSE 評分關鍵詞)' : 'Conductivity Keywords'}</div>
                ${zh ? s.condExplainZh : s.condExplainEn}
              </div>
              ${s.useZh ? `<div class="dse-box good" style="margin-top:8px;"><div class="dse-box-title">🛠️ ${zh ? '日常用途 (Ch. 9.8)' : 'Everyday Uses (Ch. 9.8)'}</div>${zh ? s.useZh : s.useEn}</div>` : ''}
              ${s.trapZh ? `<div class="dse-box trap" style="margin-top:8px;"><div class="dse-box-title">⚠️ ${zh ? 'Ch. 9 DSE 陷阱 / 課本備註' : 'Ch. 9 Trap / Note'}</div>${zh ? s.trapZh : s.trapEn}</div>` : ''}
            </div>
          `;
          sidePanel.querySelector('#stTemp').addEventListener('input', e => {
            state.structTemp = Number(e.target.value);
            sidePanel.querySelector('.slider-val').textContent = `${state.structTemp} °C (${s.sublimes ? (zh ? '昇華' : 'subl.') : 'm.p.'} ${s.mp}°C)`;
          });
          sidePanel.querySelector('#stHam').addEventListener('click', () => { state.structHammer = !state.structHammer; renderAll(); });
          sidePanel.querySelector('#stVolt').addEventListener('click', () => { state.structVolt = !state.structVolt; renderAll(); });
          sidePanel.querySelector('#stMelt').addEventListener('click', () => {
            state.structMolten = !state.structMolten;
            if (state.structMolten) state.structTemp = s.sublimes ? 25 : Math.max(state.structTemp, Math.round(s.mp + 40));
            else state.structTemp = s.defaultTemp !== undefined ? s.defaultTemp : 25;
            renderAll();
          });
        }
      }
      stageToolbar.querySelectorAll('[data-ssub]').forEach(b => b.addEventListener('click', () => {
        state.structSub = b.dataset.ssub;
        renderAll();
      }));
    } else if (state.mode === 'quiz') {
      const isClick = state.quizSub === 'click';
      const bank = isClick ? CLICK_QUIZ : MCQ_QUIZ;
      const q = bank[state.quizIdx];
      stageTitle.textContent = zh ? `🎯 HKDSE 微觀世界 I 自測 (${state.quizIdx + 1}/${bank.length})` : `🎯 HKDSE Quiz (${state.quizIdx + 1}/${bank.length})`;
      stageSub.textContent = isClick
        ? (zh ? '請直接點擊上方週期表的正確元素！' : 'Click the correct element directly on the Periodic Table above!')
        : (zh ? '選出最適當的 HKDSE 答案，即時檢視評分準則' : 'Choose the best HKDSE answer for instant marking scheme feedback');
      stageToolbar.innerHTML = `
        <button class="chip ${isClick ? 'warm active' : ''}" id="qModeClick">👆 ${zh ? `點選週期表挑戰 (${CLICK_QUIZ.length}題)` : `Periodic Table Click (${CLICK_QUIZ.length}Q)`}</button>
        <button class="chip ${!isClick ? 'warm active' : ''}" id="qModeMcq">📝 ${zh ? `DSE 情境選擇題 (${MCQ_QUIZ.length}題)` : `HKDSE MCQs (${MCQ_QUIZ.length}Q)`}</button>
        <span class="tag warm">${zh ? '得分' : 'Score'}: ${state.quizScore} / ${bank.length}</span>
      `;
      stageToolbar.querySelector('#qModeClick').addEventListener('click', () => { resetQuiz('click'); });
      stageToolbar.querySelector('#qModeMcq').addEventListener('click', () => { resetQuiz('mcq'); });

      subWorkbench.innerHTML = `
        <div class="card" style="background:#fffdf7;border-color:#f59e0b;">
          <div style="font-size:15px;font-weight:800;margin-bottom:10px;color:var(--ink);">
            Q${state.quizIdx + 1}. ${zh ? q.qZh : q.qEn}
          </div>
          ${isClick ? `
            <div class="dse-box ${state.quizFeedback === 'correct' ? 'good' : state.quizFeedback === 'wrong' ? 'trap' : ''}">
              ${!state.quizAnswered
                ? (zh ? '👆 請在上方週期表點擊對應元素格作答…' : '👆 Click the target element tile on the Periodic Table above…')
                : state.quizFeedback === 'correct'
                  ? `✅ <strong>${zh ? '答對了！' : 'Correct!'} (${q.ans})</strong> — ${zh ? q.expZh : q.expEn}`
                  : `❌ <strong>${zh ? `你選了 ${state.quizChoice}，正確答案是 ${q.ans}` : `You picked ${state.quizChoice}; answer is ${q.ans}`}</strong> — ${zh ? q.expZh : q.expEn}`
              }
            </div>
          ` : `
            <div>
              ${(zh ? q.optsZh : q.optsEn).map((opt, oi) => {
                let cls = 'quiz-opt';
                if (state.quizAnswered) {
                  if (oi === q.ans) cls += ' correct';
                  else if (oi === state.quizChoice) cls += ' wrong';
                }
                return `<button class="${cls}" data-opt="${oi}" ${state.quizAnswered ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${opt}</button>`;
              }).join('')}
            </div>
            ${state.quizAnswered ? `
              <div class="dse-box ${state.quizChoice === q.ans ? 'good' : 'trap'}" style="margin-top:8px;">
                <div class="dse-box-title">${state.quizChoice === q.ans ? (zh ? '✅ 正確 · HKDSE 解說' : '✅ Correct · Marking Scheme') : (zh ? '❌ 錯誤 · HKDSE 解說' : '❌ Incorrect · Marking Scheme')}</div>
                ${zh ? q.expZh : q.expEn}
              </div>
            ` : ''}
          `}
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button class="pill-btn" id="qPrev">‹ ${zh ? '上一題' : 'Prev'}</button>
            <button class="pill-btn active" id="qNext">${zh ? '下一題' : 'Next'} ›</button>
            <button class="pill-btn" id="qReset" style="margin-left:auto;">↺ ${zh ? '重新測驗' : 'Restart'}</button>
          </div>
        </div>
      `;

      subWorkbench.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
        const oi = Number(b.dataset.opt);
        state.quizAnswered = true;
        state.quizChoice = oi;
        if (oi === q.ans) state.quizScore++;
        renderAll();
      }));
      subWorkbench.querySelector('#qPrev').addEventListener('click', () => {
        state.quizIdx = (state.quizIdx - 1 + bank.length) % bank.length;
        state.quizAnswered = false; state.quizChoice = null; state.quizFeedback = null;
        renderAll();
      });
      subWorkbench.querySelector('#qNext').addEventListener('click', () => {
        state.quizIdx = (state.quizIdx + 1) % bank.length;
        state.quizAnswered = false; state.quizChoice = null; state.quizFeedback = null;
        renderAll();
      });
      subWorkbench.querySelector('#qReset').addEventListener('click', () => resetQuiz(state.quizSub));

      sidePanel.innerHTML = `
        <div class="card">
          <h3 class="card-title">🏆 ${zh ? '進階自測資源' : 'More Practice'}</h3>
          <p class="card-sub">${zh ? `完成本頁 ${CLICK_QUIZ.length + MCQ_QUIZ.length} 題精選導讀測驗後，可直接打開 S3-Chem 40 題完整題庫及 Atom Ninja 街機鞏固記憶！` : `After finishing the ${CLICK_QUIZ.length + MCQ_QUIZ.length} guided questions here, try the 40-question S3-Chem bank and Atom Ninja arcade!`}</p>
          <button class="tour-cta" style="width:100%;justify-content:center;margin-top:8px;" id="openToolsFromQuiz">🧰 ${zh ? '開啟 S3-Chem 40 題庫與工具' : 'Open S3-Chem 40-Q Bank'}</button>
        </div>
      `;
      sidePanel.querySelector('#openToolsFromQuiz').addEventListener('click', () => toolbox.open());
    }
  }

  function resetQuiz(sub) {
    state.quizSub = sub;
    state.quizIdx = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    state.quizChoice = null;
    state.quizFeedback = null;
    renderAll();
  }

  function updateI18N() {
    const dict = I18N[state.lang];
    const zh = state.lang === 'zh';
    document.getElementById('appBrandTitle').textContent = dict.brand;
    const ptHintEl = document.getElementById('ptHint');
    if (ptHintEl) {
      ptHintEl.textContent = zh
        ? '點擊任何元素，即時同步電子排布、3D 原子模型與鍵結規律'
        : 'Click any element to sync shell arrangement, 3D Bohr atom & bonding rules';
    }
    const ptLegendEl = document.getElementById('ptLegend');
    if (ptLegendEl) {
      ptLegendEl.innerHTML = zh ? `
        <span><i class="pt-swatch cat-alkali"></i> Group I 鹼金屬</span>
        <span><i class="pt-swatch cat-alkaline"></i> Group II 鹼土金屬</span>
        <span><i class="pt-swatch cat-transition"></i> 過渡金屬</span>
        <span><i class="pt-swatch cat-post"></i> 其他金屬</span>
        <span><i class="pt-swatch cat-metalloid"></i> 類金屬 (Metalloid)</span>
        <span><i class="pt-swatch cat-nonmetal"></i> 非金屬 (註：H 置中，不屬任何族)</span>
        <span><i class="pt-swatch cat-halogen"></i> Group VII 鹵素</span>
        <span><i class="pt-swatch cat-noble"></i> Group 0 貴氣體</span>
        <span><i class="pt-swatch cat-lanthanide"></i> 鑭系 (57–71)</span>
        <span><i class="pt-swatch cat-actinide"></i> 錒系 (89–103)</span>
      ` : `
        <span><i class="pt-swatch cat-alkali"></i> Group I Alkali Metals</span>
        <span><i class="pt-swatch cat-alkaline"></i> Group II Alkaline Earth</span>
        <span><i class="pt-swatch cat-transition"></i> Transition Metals</span>
        <span><i class="pt-swatch cat-post"></i> Other Metals</span>
        <span><i class="pt-swatch cat-metalloid"></i> Metalloids</span>
        <span><i class="pt-swatch cat-nonmetal"></i> Non-metals (Note: H sits in centre, NO group)</span>
        <span><i class="pt-swatch cat-halogen"></i> Group VII Halogens</span>
        <span><i class="pt-swatch cat-noble"></i> Group 0 Noble Gases</span>
        <span><i class="pt-swatch cat-lanthanide"></i> Lanthanides (57–71)</span>
        <span><i class="pt-swatch cat-actinide"></i> Actinides (89–103)</span>
      `;
    }
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
  }

  let liveCuePillEl = null;
  function renderLiveCuePill() {
    if (liveCuePillEl && liveCuePillEl.parentElement && typeof liveCuePillEl.remove === 'function') {
      liveCuePillEl.remove();
    }
    liveCuePillEl = null;
    if (!state.liveCue) return;
    const zh = state.lang === 'zh';
    const label = zh ? (state.liveCue.badgeZh || state.liveCue.badgeEn) : (state.liveCue.badgeEn || state.liveCue.badgeZh);
    if (!label) return;
    const targetCardId = state.liveCue.focus === '#ptCard' ? 'ptCard' : 'stageCard';
    const card = document.getElementById(targetCardId);
    const titleEl = card && card.querySelector ? card.querySelector('.card-title') : null;
    if (titleEl && typeof document.createElement === 'function') {
      const pill = document.createElement('span');
      pill.className = 'tour-live-pill';
      pill.innerHTML = `<span class="tour-live-dot"></span>${zh ? '解說焦點' : 'LIVE FOCUS'}: ${label}`;
      titleEl.appendChild(pill);
      liveCuePillEl = pill;
    }
  }

  function renderAll() {
    updateI18N();
    document.querySelectorAll('#modeTabs .mode-tab').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
    const btn118 = document.getElementById('ptScope118');
    if (btn118) btn118.classList.toggle('active', state.ptScope === 118);
    document.getElementById('ptScope20').classList.toggle('active', state.ptScope === 20);
    document.getElementById('ptScope36').classList.toggle('active', state.ptScope === 36);
    document.getElementById('ptModeCat').classList.toggle('active', state.ptColorMode === 'category');
    document.getElementById('ptModeShell').classList.toggle('active', state.ptColorMode === 'shells');
    document.getElementById('ptModeEneg').classList.toggle('active', state.ptColorMode === 'eneg');
    renderPT();
    renderStageAndSide();
    renderLiveCuePill();
  }

  // ---------- 7-Chapter Guided Tour (English EMI UI + Cantonese VO + Auto-Track Timed Choreography) ----------
  const tour = createGuidedTour({
    dockEl: document.getElementById('tourDock'),
    getLang: () => state.lang,
    preferCantoneseVO: true,
    onEnterChapter: (ch) => {
      state.pulseSyms = ch.pulse || [];
      if (ch.setup) ch.setup();
      renderAll();
    },
    onCueChange: (cue) => {
      state.liveCue = cue || null;
      renderLiveCuePill();
    },
    chapters: [
      {
        shortZh: '週期表主軸', shortEn: 'Periodic Backbone',
        audioZh: '../shared/audio/mw1-1.mp3',
        voZh: 'The Periodic Table 係按 atomic number 排列！Number of electron shells 等於 Period，outermost shell electrons 等於 Group。記住兩個例外：Hydrogen 唔屬任何 Group，而且 0 neutrons；Helium 屬 Group 0，因為佢係 full duplet！',
        titleZh: '第 1 站：週期表主軸與兩大例外 (H, He)', titleEn: 'Step 1: Periodic Table & 2 Exceptions (H, He)',
        focus: '#ptCard',
        pulse: ['H', 'He', 'Na', 'Cl'],
        setup: () => {
          state.mode = 'atoms'; state.atomsSub = 'groups'; state.groupKey = 'I';
          state.ptScope = 118; state.ptColorMode = 'category'; state.selectedEl = BY_SYM.Na;
        },
        cues: [
          {
            at: 0, focus: '#ptCard', badgeEn: 'Full Periodic Table (Z=1–118)', badgeZh: '完整 118 元素週期表 (按 Z 排列)',
            run: () => {
              state.mode = 'atoms'; state.atomsSub = 'ram'; state.ptScope = 118; state.ptColorMode = 'category';
              state.pulseSyms = ['H', 'He', 'Na', 'Cl', 'Ar', 'K']; state.selectedEl = BY_SYM.Na;
              renderAll();
            }
          },
          {
            at: 3.6, focus: '#stageCard', badgeEn: 'Shells = Period · Outer e⁻ = Group', badgeZh: '電子層＝週期 · 最外層 e⁻＝族',
            run: () => {
              state.ptColorMode = 'shells'; state.atomsSub = 'groups'; state.groupKey = 'I';
              state.selectedEl = BY_SYM.Na; state.pulseSyms = ['Li', 'Na', 'K'];
              renderAll();
              stage3D.focusPose(0.32, 0.48, 1.08, true);
            }
          },
          {
            at: 9.6, focus: '#stageCard', badgeEn: 'Exception 1: ¹₁H (No Group, 0 n⁰)', badgeZh: '例外 1：Hydrogen 不屬任何族、0 中子',
            run: () => {
              state.ptColorMode = 'category'; state.atomsSub = 'ram';
              state.selectedEl = BY_SYM.H; state.pulseSyms = ['H'];
              renderAll();
              stage3D.focusPose(0.24, 0.35, 1.24, true);
            }
          },
          {
            at: 13.4, focus: '#stageCard', badgeEn: 'Exception 2: He (Group 0, Full Duplet)', badgeZh: '例外 2：Helium 屬第 0 族 (滿雙電子)',
            run: () => {
              state.selectedEl = BY_SYM.He; state.pulseSyms = ['He'];
              renderAll();
              stage3D.focusPose(0.40, 0.92, 1.22, true);
            }
          }
        ],
        textZh: '重點：按原子序數 Z 排列 · 電子層數＝週期、最外層 e⁻＝族 · 例外：H 不屬任何族（¹₁H 含 0 中子）、He 屬第 0 族！',
        textEn: 'Key: Ordered by atomic number (Z) · Electron shells = Period, outermost e⁻ = Group · Exceptions: H has NO group (¹₁H has 0 neutrons), He is Group 0 (full duplet)!',
        kwZh: ['原子序數 Z', 'H 不屬任何族', '0 中子', 'He 屬第 0 族'],
        kwEn: ['atomic number (Z)', 'NO group', '0 neutrons', 'full duplet'],
        actions: [
          { labelZh: '看 ¹₁H (0 中子例外)', labelEn: 'View ¹₁H (0 n⁰)', run: () => { state.selectedEl = BY_SYM.H; renderAll(); stage3D.focusPose(0.24, 0.35, 1.24, true); } },
          { labelZh: '看 He (雙電子組態)', labelEn: 'View He (Duplet)', run: () => { state.selectedEl = BY_SYM.He; renderAll(); stage3D.focusPose(0.40, 0.92, 1.22, true); } },
          { labelZh: '看 Group VII 鹵素規律', labelEn: 'Group VII Halogens', run: () => { state.atomsSub = 'groups'; state.groupKey = 'VII'; state.selectedEl = BY_SYM.Cl; renderAll(); } }
        ]
      },
      {
        shortZh: '同位素 RAM', shortEn: 'Isotopes & RAM',
        audioZh: '../shared/audio/mw1-2.mp3',
        voZh: 'Isotopes 嘅 number of electrons 一樣，所以 chemical properties 係完全 same；同一個 Group 嘅 elements 先至係 similar！仲有記住，relative atomic mass 以 ¹²C 做 standard，係無 units 㗎！',
        titleZh: '第 2 站：同位素與相對原子質量 (RAM)', titleEn: 'Step 2: Isotopes & Relative Atomic Mass (RAM)',
        focus: '#stageCard',
        pulse: ['Cl', 'B', 'Br'],
        setup: () => { state.mode = 'atoms'; state.atomsSub = 'ram'; state.selectedEl = BY_SYM.Cl; state.isoKey = 'Cl'; state.isoPct = 75.4; },
        cues: [
          {
            at: 0, focus: '#stageCard', badgeEn: 'Isotopes → SAME e⁻ & Chemical Properties', badgeZh: '同位素電子數相同 → 化學性質完全相同',
            run: () => {
              state.mode = 'atoms'; state.atomsSub = 'ram'; state.selectedEl = BY_SYM.Cl; state.isoKey = 'Cl'; state.isoPct = 75.4;
              state.pulseSyms = ['Cl'];
              renderAll();
              stage3D.focusPose(0.30, 0.44, 1.12, true);
            }
          },
          {
            at: 4.5, focus: '#ptCard', badgeEn: 'Same Group → SIMILAR Properties', badgeZh: '同族元素 → 化學性質「相似 (similar)」',
            run: () => {
              state.atomsSub = 'groups'; state.groupKey = 'VII'; state.pulseSyms = ['F', 'Cl', 'Br', 'I', 'At'];
              renderAll();
            }
          },
          {
            at: 7.2, focus: '#subWorkbench', badgeEn: 'RAM (¹²C = 12.00 Scale · NO Units)', badgeZh: '相對原子質量 RAM (¹²C 基準 · 無單位)',
            run: () => {
              state.atomsSub = 'ram'; state.isoKey = 'Cl'; state.isoPct = 75.4; state.selectedEl = BY_SYM.Cl;
              state.pulseSyms = ['Cl', 'C'];
              renderAll();
            }
          }
        ],
        textZh: '重點：同位素電子數相同 ⇒ 化學性質「相同 (same)」（同族才是 similar）· RAM 以 ¹²C = 12.00 為基準且無單位！',
        textEn: 'Key: Isotopes share the same electron count ⇒ SAME chemical properties (same group = similar) · Relative atomic mass (¹²C = 12.00 scale) has NO units!',
        kwZh: ['相同 (same)', 'similar', '¹²C = 12.00', '無單位'],
        kwEn: ['SAME chemical properties', 'similar', '¹²C = 12.00', 'NO units'],
        actions: [
          { labelZh: '試算 Cl (75.4:24.6)', labelEn: 'Cl (75.4:24.6)', run: () => { state.atomsSub = 'ram'; state.isoKey = 'Cl'; state.isoPct = 75.4; state.selectedEl = BY_SYM.Cl; renderAll(); } },
          { labelZh: '試算 Br (55:45)', labelEn: 'Br (55:45)', run: () => { state.atomsSub = 'ram'; state.isoKey = 'Br'; state.isoPct = 55.0; state.selectedEl = BY_SYM.Br; renderAll(); } },
          { labelZh: '試算 B (19.7:80.3)', labelEn: 'B (19.7:80.3)', run: () => { state.atomsSub = 'ram'; state.isoKey = 'B'; state.isoPct = 19.7; state.selectedEl = BY_SYM.B; renderAll(); } }
        ]
      },
      {
        shortZh: '離子鍵轉移', shortEn: 'Ionic Transfer',
        audioZh: '../shared/audio/mw1-3.mp3',
        voZh: 'Metals lose electrons，non-metals gain electrons，靠 strong electrostatic attraction 形成 ionic bond！畫 electron diagram 記住 multiplier 寫喺 square brackets 前面；同埋 ammonium salts 雖然全係 non-metals，都係 ionic compounds！',
        titleZh: '第 3 站：離子鍵 — 電子轉移、遷移與命名', titleEn: 'Step 3: Ionic Bonding, Migration & Naming',
        focus: '#stageCard',
        pulse: ['Na', 'Cl', 'Mg', 'F'],
        setup: () => { state.mode = 'ionic'; state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.Cl; state.ionicAnimOn = true; },
        cues: [
          {
            at: 0, focus: '#stageCard', badgeEn: 'Electron Transfer → Ionic Bond (NaCl)', badgeZh: '金屬失 e⁻、非金屬得 e⁻ → 強離子鍵',
            run: () => {
              state.mode = 'ionic'; state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.Cl;
              state.ionicAnimOn = true; state.pulseSyms = ['Na', 'Cl'];
              renderAll();
              stage3D.focusPose(0.20, 0.22, 1.04, true);
            }
          },
          {
            at: 8.4, focus: '#stageCard', badgeEn: 'Multiplier BEFORE Brackets: 2 [F]⁻', badgeZh: '倍數寫在方括號前：2 [F]⁻ (MgF₂)',
            run: () => {
              state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Mg; state.ionicNonMetal = BY_SYM.F;
              state.ionicAnimOn = false; state.ionicTransferProgress = 1; state.pulseSyms = ['Mg', 'F'];
              renderAll();
              stage3D.focusPose(0.14, 0.08, 1.08, false);
            }
          },
          {
            at: 12.6, focus: '#stageCard', badgeEn: 'Ammonium Salts (NH₄NO₃) = IONIC!', badgeZh: '銨鹽 NH₄NO₃ 全非金屬仍屬離子化合物！',
            run: () => {
              state.ionicSub = 'naming'; state.namingCatId = 'NH4'; state.namingAnId = 'NO3';
              state.pulseSyms = ['N', 'H', 'O'];
              renderAll();
              stage3D.focusPose(0.26, 0.52, 1.12, true);
            }
          }
        ],
        textZh: '重點：電子轉移形成陽／陰離子靜電吸引 · 倍數寫在括號前（如 2 [F]⁻）· NH₄Cl / NH₄NO₃ 全非金屬仍屬離子化合物！',
        textEn: 'Key: Electron transfer forms cations & anions held by ionic bonds · Put multipliers before square brackets (2 [F]⁻) · NH₄Cl / NH₄NO₃ are ionic despite all non-metals!',
        kwZh: ['電子轉移', '2 [F]⁻', 'NH₄NO₃', '離子化合物'],
        kwEn: ['Electron transfer', 'square brackets', '2 [F]⁻', 'NH₄NO₃', 'ionic'],
        actions: [
          { labelZh: '切換 Na₂O (完整八隅體)', labelEn: 'Try Na₂O', run: () => { state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.O; state.ionicAnimOn = true; renderAll(); } },
          { labelZh: '🧪 離子遷移實驗 (CuCr₂O₇)', labelEn: '🧪 Ion Migration', run: () => { state.ionicSub = 'migration'; state.migExpKey = 'CuCr2O7'; renderAll(); } },
          { labelZh: '📝 多原子離子命名', labelEn: '📝 Naming Lab', run: () => { state.ionicSub = 'naming'; state.namingCatId = 'NH4'; state.namingAnId = 'NO3'; renderAll(); } }
        ]
      },
      {
        shortZh: '共價與配位鍵', shortEn: 'Covalent & Dative',
        audioZh: '../shared/audio/mw1-4.mp3',
        voZh: 'Covalent bond 係 shared electrons 同兩個 nuclei 之間嘅 directional electrostatic attraction。如果一對 shared electrons 全由一個 atom 提供，好似 NH₄⁺ 同 BF₄⁻，就係 dative covalent bond！仲有記住，ionic compounds 無 molecules，只可以用 formula mass，唔好寫 relative molecular mass！',
        titleZh: '第 4 站：共價鍵、配位鍵與式量', titleEn: 'Step 4: Covalent, Dative Bonding & Formula Mass',
        focus: '#stageCard',
        pulse: ['N', 'H', 'B', 'F'],
        setup: () => { state.mode = 'covalent'; state.covSubMode = 'covalent'; state.covMolKey = 'Cl2'; },
        cues: [
          {
            at: 0, focus: '#stageCard', badgeEn: 'Shared e⁻ ↔ Two Nuclei (Covalent Bond)', badgeZh: '共用電子對與兩原子核之方向性靜電吸引',
            run: () => {
              state.mode = 'covalent'; state.covSubMode = 'covalent'; state.covMolKey = 'Cl2';
              state.pulseSyms = ['Cl'];
              renderAll();
              stage3D.focusPose(0.24, 0.32, 1.12, true);
            }
          },
          {
            at: 6.8, focus: '#stageCard', badgeEn: 'Dative Covalent Bond: NH₄⁺ (N → H)', badgeZh: '配位共價鍵：NH₄⁺ (N 單方提供孤對)',
            run: () => {
              state.covSubMode = 'covalent'; state.covMolKey = 'NH4'; state.pulseSyms = ['N', 'H'];
              renderAll();
              stage3D.focusPose(0.26, 0.56, 1.06, true);
            }
          },
          {
            at: 11.2, focus: '#stageCard', badgeEn: 'Dative Covalent Bond: BF₄⁻ (F → B)', badgeZh: '配位共價鍵：BF₄⁻ (F⁻ 提供孤對給 B)',
            run: () => {
              state.covSubMode = 'covalent'; state.covMolKey = 'BF4'; state.pulseSyms = ['B', 'F'];
              renderAll();
              stage3D.focusPose(0.28, -0.45, 1.02, true);
            }
          },
          {
            at: 15.0, focus: '#stageCard', badgeEn: 'Ionic Lattice → Formula Mass (NOT RMM)', badgeZh: '離子晶格無分子 → 只用 Formula Mass',
            run: () => {
              state.covSubMode = 'rmm'; state.rmmKey = 'MgCl2'; state.pulseSyms = ['Mg', 'Cl'];
              renderAll();
              stage3D.focusPose(0.28, 0.42, 1.04, true);
            }
          }
        ],
        textZh: '重點：共價鍵＝共用電子與兩原子核之方向性靜電吸引 · 配位鍵（NH₄⁺、H₃O⁺、BF₄⁻）由單方提供整對電子 · 離子物只用「式量」！',
        textEn: 'Key: Covalent bond = directional attraction between shared e⁻ and two nuclei · Dative covalent bond (NH₄⁺, H₃O⁺, BF₄⁻) = 1 atom donates both e⁻ · Ionic uses Formula Mass (NOT RMM)!',
        kwZh: ['兩原子核', '配位鍵', 'BF₄⁻', '式量'],
        kwEn: ['two nuclei', 'Dative covalent bond', 'Formula Mass'],
        actions: [
          { labelZh: '觀察 NH₃', labelEn: 'View NH₃', run: () => { state.covSubMode = 'covalent'; state.covMolKey = 'NH3'; renderAll(); } },
          { labelZh: '觀察 BF₄⁻ 配位鍵', labelEn: 'View BF₄⁻', run: () => { state.covSubMode = 'covalent'; state.covMolKey = 'BF4'; renderAll(); } },
          { labelZh: '⚖️ RMM vs 式量檢驗台', labelEn: '⚖️ RMM vs Formula Mass', run: () => { state.covSubMode = 'rmm'; state.rmmKey = 'MgCl2'; renderAll(); } }
        ]
      },
      {
        shortZh: '金屬離域電子', shortEn: 'Metallic Sea',
        audioZh: '../shared/audio/mw1-5.mp3',
        voZh: 'Metallic bond 係 metal ions 同 sea of delocalised electrons 之間嘅 electrostatic attraction，千祈唔好寫錯做 metal atoms！敲擊嗰陣 layers of metal ions 可以滑動而唔會斷鍵，所以 metals 係 malleable，而且靠 delocalised electrons conduct electricity！',
        titleZh: '第 5 站：金屬鍵 — 離域電子海與延展性', titleEn: 'Step 5: Metallic Bonding & Delocalised Electrons',
        focus: '#stageCard',
        pulse: ['Na', 'Mg', 'Al', 'Cu'],
        setup: () => { state.mode = 'covalent'; state.covSubMode = 'metallic'; state.metalHammer = false; state.metalVoltage = false; },
        cues: [
          {
            at: 0, focus: '#stageCard', badgeEn: 'Metal Ions + Sea of Delocalised e⁻', badgeZh: '金屬陽離子＋離域電子海（勿寫金屬原子）',
            run: () => {
              state.mode = 'covalent'; state.covSubMode = 'metallic'; state.metalHammer = false; state.metalVoltage = false;
              state.pulseSyms = ['Na', 'Mg', 'Al', 'Cu'];
              renderAll();
              stage3D.focusPose(0.28, 0.44, 1.06, true);
            }
          },
          {
            at: 8.2, focus: '#stageCard', badgeEn: '🔨 Sliding Layers → Malleable', badgeZh: '🔨 敲擊滑移而不斷鍵 → 展性 (Malleable)',
            run: () => {
              state.metalHammer = true; state.metalVoltage = false;
              renderAll();
              stage3D.focusPose(0.20, 0.26, 1.08, true);
            }
          },
          {
            at: 13.6, focus: '#stageCard', badgeEn: '⚡ Delocalised e⁻ Flow → Conducts', badgeZh: '⚡ 離域電子定向移動 → 優良導電體',
            run: () => {
              state.metalHammer = false; state.metalVoltage = true;
              renderAll();
              stage3D.focusPose(0.22, 0.14, 1.02, true);
            }
          }
        ],
        textZh: '重點：金屬鍵＝金屬陽離子與離域電子海之靜電吸引（勿寫金屬原子！）· 敲擊時離子層滑移不斷鍵（展性），離域電子自由導電！',
        textEn: 'Key: Metallic bond = metal ions + sea of delocalised electrons (NEVER "metal atoms"!) · Layers slide without breaking bonds (malleable) & delocalised e⁻ conduct electricity!',
        kwZh: ['金屬陽離子', '離域電子海', '勿寫金屬原子', '展性'],
        kwEn: ['metal ions', 'sea of delocalised electrons', 'malleable'],
        actions: [
          { labelZh: '🔨 敲擊滑移', labelEn: '🔨 Hammer', run: () => { state.metalHammer = true; state.metalVoltage = false; renderAll(); } },
          { labelZh: '⚡ 通電導電', labelEn: '⚡ Voltage', run: () => { state.metalHammer = false; state.metalVoltage = true; renderAll(); } }
        ]
      },
      {
        shortZh: '四大結構對決', shortEn: '4 Structures',
        audioZh: '../shared/audio/mw1-6.mp3',
        voZh: 'Physical properties 睇 structure！Giant structures 要斷 strong bonds 所以 high melting point；simple molecular structures 只係克服 weak van der Waals\' forces 所以 low melting point。必記三個例外：Mercury 係 liquid metal、Graphite 有 delocalised electrons 會導電、HCl 溶水先會 produce mobile ions 導電！',
        titleZh: '第 6 站：四大晶體結構與必考例外', titleEn: 'Step 6: 4 Crystal Structures & Key Exceptions',
        focus: '#stageCard',
        pulse: ['C', 'Si', 'Hg', 'Cl'],
        setup: () => { state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Diamond'; state.structHammer = false; state.structVolt = false; state.structTemp = 25; },
        cues: [
          {
            at: 0, focus: '#stageCard', badgeEn: 'Giant Structure: Strong Bonds → High m.p.', badgeZh: '巨型結構斷強鍵 → 高熔點 (Diamond)',
            run: () => {
              state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Diamond';
              state.structHammer = false; state.structVolt = false; state.structTemp = 25; state.pulseSyms = ['C', 'Si'];
              renderAll();
              stage3D.focusPose(0.32, 0.52, 1.12, true);
            }
          },
          {
            at: 5.8, focus: '#stageCard', badgeEn: 'Simple Molecular: Weak VDW → Low m.p.', badgeZh: '簡單分子克服弱 VDW 力 → 低熔點 (CO₂)',
            run: () => {
              state.structSub = 'models'; state.structKey = 'CO2'; state.structTemp = 25;
              state.structHammer = false; state.structVolt = false; state.pulseSyms = ['C', 'O', 'I'];
              renderAll();
              stage3D.focusPose(0.26, 0.40, 1.06, true);
            }
          },
          {
            at: 11.4, focus: '#stageCard', badgeEn: 'Exception 1: Mercury (Hg) = Liquid Metal', badgeZh: '例外 1：Mercury (Hg) 常溫液態金屬',
            run: () => {
              state.structSub = 'deduce'; state.deduceKey = 'Hg'; state.pulseSyms = ['Hg'];
              renderAll();
              stage3D.focusPose(0.18, 0.14, 1.02, true);
            }
          },
          {
            at: 13.4, focus: '#stageCard', badgeEn: 'Exception 2: Graphite Conducts (Delocalised e⁻)', badgeZh: '例外 2：Graphite 含離域電子可導電',
            run: () => {
              state.structSub = 'models'; state.structKey = 'Graphite'; state.structVolt = true; state.structHammer = true;
              state.structTemp = 25; state.pulseSyms = ['C'];
              renderAll();
              stage3D.focusPose(0.42, 0.55, 1.08, true);
            }
          },
          {
            at: 16.2, focus: '#stageCard', badgeEn: 'Exception 3: HCl(aq) → Mobile Ions', badgeZh: '例外 3：HCl 溶水生成自由離子才導電',
            run: () => {
              state.structSub = 'deduce'; state.deduceKey = 'HCl'; state.pulseSyms = ['H', 'Cl'];
              renderAll();
              stage3D.focusPose(0.20, -0.14, 1.02, true);
            }
          }
        ],
        textZh: '重點：巨型結構斷強鍵（高熔點）vs 簡單分子斷弱分子間引力（低熔點）· 必破例外：Hg 液態金屬、石墨導電、HCl 溶水電離導電！',
        textEn: 'Key: Giant structures break strong bonds (high m.p.) vs Simple molecular overcomes weak VDW forces (low m.p.) · Exceptions: liquid Hg, conducting graphite, HCl(aq) mobile ions!',
        kwZh: ['巨型結構', '弱分子間引力', 'Hg 液態金屬', '石墨導電', 'HCl'],
        kwEn: ['Giant structures', 'weak VDW forces', 'liquid Hg', 'graphite', 'HCl(aq)'],
        actions: [
          { labelZh: '🧊 CsCl (8:8)', labelEn: '🧊 CsCl (8:8)', run: () => { state.structSub = 'models'; state.structKey = 'CsCl'; state.structHammer = false; state.structVolt = true; state.structTemp = 25; renderAll(); } },
          { labelZh: '❄️ 乾冰 CO₂ 昇華', labelEn: '❄️ Dry Ice CO₂', run: () => { state.structSub = 'models'; state.structKey = 'CO2'; state.structTemp = 25; state.structHammer = false; renderAll(); } },
          { labelZh: '🧭 Fig 9.23 推理樹', labelEn: '🧭 Fig 9.23 Tree', run: () => { state.structSub = 'deduce'; state.deduceKey = 'DSE2021'; renderAll(); } }
        ]
      },
      {
        shortZh: 'DSE 自測與工具', shortEn: 'Quiz & Tools',
        audioZh: '../shared/audio/mw1-7.mp3',
        voZh: 'Microscopic World I 全部 key points 溫晒喇！即刻挑戰下面 36 題 DSE quiz，或者開右上角 S3-Chem Toolbox 做 interactive labs 鞏固概念！',
        titleZh: '第 7 站：HKDSE 實戰自測 (36 題)', titleEn: 'Step 7: HKDSE Self-Test (36Q)',
        focus: '#subWorkbench',
        pulse: [],
        setup: () => { state.mode = 'quiz'; state.quizSub = 'click'; },
        cues: [
          {
            at: 0, focus: '#subWorkbench', badgeEn: 'Challenge 36 HKDSE Quiz Questions', badgeZh: '挑戰 36 題 HKDSE 實戰自測',
            run: () => {
              state.mode = 'quiz'; state.quizSub = 'click'; state.pulseSyms = [];
              renderAll();
            }
          },
          {
            at: 6.0, focus: '#btnTools', badgeEn: 'Open S3-Chem Toolbox (Top Right)', badgeZh: '開啟右上角 S3-Chem 互動工具箱',
            run: () => {
              renderAll();
            }
          }
        ],
        textZh: '重點溫習完成！立即挑戰 36 題 DSE 自測（10 題點選＋26 題選擇題），或開啟右上角 S3-Chem 工具箱實戰！',
        textEn: 'All Microscopic World I key points covered! Challenge the 36 HKDSE quiz questions below or launch interactive labs in the S3-Chem Toolbox!',
        kwZh: ['36 題 DSE 自測', 'S3-Chem 工具箱'],
        kwEn: ['36 HKDSE quiz questions', 'S3-Chem Toolbox'],
        actions: [
          { labelZh: '🎯 開始 DSE 選擇題', labelEn: '🎯 Start MCQs', run: () => { resetQuiz('mcq'); tour.close(); } },
          { labelZh: '🧰 開啟 S3-Chem 工具箱', labelEn: '🧰 Open Toolbox', run: () => { toolbox.open(); } }
        ]
      }
    ]
  });

  // S3-Chem Toolbox Drawer
  const toolbox = mountToolboxModal(
    document.getElementById('toolboxModal'),
    ['periodicTable', 'atomNinja', 'isotopeWs', 'ionicPuzzle', 'covalentPuzzle', 'microSandbox', 'flameTest', 'mw1Quiz', 'noteMW1'],
    () => state.lang
  );

  // Wire Top Controls
  document.querySelectorAll('#modeTabs .mode-tab').forEach(b => b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    state.pulseSyms = [];
    renderAll();
  }));
  const btn118 = document.getElementById('ptScope118');
  if (btn118) btn118.addEventListener('click', () => { state.ptScope = 118; renderAll(); });
  document.getElementById('ptScope20').addEventListener('click', () => { state.ptScope = 20; renderAll(); });
  document.getElementById('ptScope36').addEventListener('click', () => { state.ptScope = 36; renderAll(); });
  document.getElementById('ptModeCat').addEventListener('click', () => { state.ptColorMode = 'category'; renderAll(); });
  document.getElementById('ptModeShell').addEventListener('click', () => { state.ptColorMode = 'shells'; renderAll(); });
  document.getElementById('ptModeEneg').addEventListener('click', () => { state.ptColorMode = 'eneg'; renderAll(); });
  document.getElementById('btnTour').addEventListener('click', () => tour.open(0));
  document.getElementById('btnTools').addEventListener('click', () => toolbox.open());
  document.getElementById('btnAutoRot').addEventListener('click', () => { stage3D.state.autoRotate = !stage3D.state.autoRotate; });
  document.getElementById('btnResetCam').addEventListener('click', () => { stage3D.resetView(); });
  document.querySelectorAll('#langSeg button').forEach(b => b.addEventListener('click', () => {
    state.lang = b.dataset.lang;
    document.querySelectorAll('#langSeg button').forEach(x => x.classList.toggle('active', x.dataset.lang === state.lang));
    renderAll();
    tour.render();
  }));

  renderAll();
})();
