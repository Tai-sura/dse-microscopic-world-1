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
      btn_tools: '課題實驗與筆記',
      pt_title: '週期表',
      pt_118: '完整週期表',
      pt_20: '首 20 元素 (核心)',
      pt_36: '第 1–4 週期',
      pt_cat: '族類分類',
      pt_shell: '電子排布'
    },
    en: {
      brand: 'Microscopic World I · Topic II',
      tab_atoms: 'Atoms & Periodic Table',
      tab_ionic: 'Ionic Bonding',
      tab_cov: 'Covalent & Metallic',
      tab_struct: 'Structures & Properties',
      tab_quiz: 'HKDSE Quiz',
      btn_tour: 'Guided Tour',
      btn_tools: 'Topic Labs & Notes',
      pt_title: 'Periodic Table',
      pt_118: 'Full Table',
      pt_20: 'First 20 (Core)',
      pt_36: 'Periods 1–4',
      pt_cat: 'Categories',
      pt_shell: 'Shells'
    }
  };

  // Isotope Presets (aligned with Aristo HKDSE Ch. 5 Table 5.5, Ex 5.1, Self-test 5.1, Ex 5.2, CP 5.5)
  const ISOTOPES = {
    H: {
      sym: 'H', nameZh: '氫 Hydrogen',
      iso: [
        { m: 1, pct: 99.985, labelZh: '氕 (Protium · 0 n⁰ ★)', labelEn: 'Protium (0 n⁰ ★)', abZh: '99.985%', abEn: '99.985%' },
        { m: 2, pct: 0.015, labelZh: '氘 (Deuterium · 重氫)', labelEn: 'Deuterium (Heavy H)', abZh: '0.015%', abEn: '0.015%' },
        { m: 3, pct: 0.0, labelZh: '氚 (Tritium · 放射性)', labelEn: 'Tritium (Radioactive)', abZh: '極微量 (Trace)', abEn: 'Trace' }
      ],
      real: 1.0, noteZh: '課本 Table 5.5 經典例子：¹₁H (0 n⁰)、²₁H (1 n⁰)、³₁H (2 n⁰)', noteEn: 'Ch. 5 Table 5.5 classic: ¹₁H (0 n⁰), ²₁H (1 n⁰), ³₁H (2 n⁰)'
    },
    C: {
      sym: 'C', nameZh: '碳 Carbon',
      iso: [
        { m: 12, pct: 98.9, labelZh: '碳-12 (RAM 基準 12.00)', labelEn: 'Carbon-12 (RAM standard)', abZh: '98.9%', abEn: '98.9%' },
        { m: 13, pct: 1.1, labelZh: '碳-13 (7 n⁰)', labelEn: 'Carbon-13 (7 n⁰)', abZh: '1.1%', abEn: '1.1%' },
        { m: 14, pct: 0.0, labelZh: '碳-14 (8 n⁰)', labelEn: 'Carbon-14 (8 n⁰)', abZh: '極微量 (Trace)', abEn: 'Trace' }
      ],
      real: 12.0, noteZh: '天然同位素：¹²₆C (6 n⁰)、¹³₆C (7 n⁰)、¹⁴₆C (8 n⁰)', noteEn: 'Natural isotopes: ¹²₆C (6 n⁰), ¹³₆C (7 n⁰), ¹⁴₆C (8 n⁰)'
    },
    Cl: {
      sym: 'Cl', nameZh: '氯 Chlorine',
      iso: [
        { m: 35, pct: 75.4, labelZh: '氯-35 (最常見)', labelEn: 'Chlorine-35 (Major)', abZh: '75.4%', abEn: '75.4%' },
        { m: 37, pct: 24.6, labelZh: '氯-37 (+2 n⁰)', labelEn: 'Chlorine-37 (+2 n⁰)', abZh: '24.6%', abEn: '24.6%' }
      ],
      real: 35.5, noteZh: '課本例題 5.1：75.4% ³⁵Cl + 24.6% ³⁷Cl', noteEn: 'Ch. 5 Ex 5.1: 75.4% ³⁵Cl + 24.6% ³⁷Cl'
    },
    B: {
      sym: 'B', nameZh: '硼 Boron',
      iso: [
        { m: 10, pct: 19.7, labelZh: '硼-10 (5 n⁰)', labelEn: 'Boron-10 (5 n⁰)', abZh: '19.7%', abEn: '19.7%' },
        { m: 11, pct: 80.3, labelZh: '硼-11 (6 n⁰)', labelEn: 'Boron-11 (6 n⁰)', abZh: '80.3%', abEn: '80.3%' }
      ],
      real: 10.8, noteZh: '課本自測 5.1：19.7% ¹⁰B + 80.3% ¹¹B', noteEn: 'Ch. 5 Self-test 5.1: 19.7% ¹⁰B + 80.3% ¹¹B'
    },
    Mg: {
      sym: 'Mg', nameZh: '鎂 Magnesium',
      iso: [
        { m: 24, pct: 80, labelZh: '鎂-24 (12 n⁰)', labelEn: 'Magnesium-24 (12 n⁰)', abZh: '80% (自然 ~79%)', abEn: '80% (nat. ~79%)' },
        { m: 25, pct: 10, labelZh: '鎂-25 (+1 n⁰)', labelEn: 'Magnesium-25 (+1 n⁰)', abZh: '10%', abEn: '10%' },
        { m: 26, pct: 10, labelZh: '鎂-26 (+2 n⁰)', labelEn: 'Magnesium-26 (+2 n⁰)', abZh: '10% (自然 ~11%)', abEn: '10% (nat. ~11%)' }
      ],
      real: 24.3, noteZh: '課本堂課 5.5 Q3：80% ²⁴Mg, 10% ²⁵Mg, 10% ²⁶Mg (自然界約 79:10:11)', noteEn: 'Ch. 5 CP 5.5 Q3: 80% ²⁴Mg, 10% ²⁵Mg, 10% ²⁶Mg'
    },
    Cu: {
      sym: 'Cu', nameZh: '銅 Copper',
      iso: [
        { m: 63, pct: 69.2, labelZh: '銅-63 (34 n⁰)', labelEn: 'Copper-63 (34 n⁰)', abZh: '69.2%', abEn: '69.2%' },
        { m: 65, pct: 30.8, labelZh: '銅-65 (+2 n⁰)', labelEn: 'Copper-65 (+2 n⁰)', abZh: '30.8%', abEn: '30.8%' }
      ],
      real: 63.5, noteZh: '天然同位素：⁶³Cu (34 n⁰) 與 ⁶⁵Cu (36 n⁰)', noteEn: 'Natural isotopes: ⁶³Cu (34 n⁰) & ⁶⁵Cu (36 n⁰)'
    },
    Br: {
      sym: 'Br', nameZh: '溴 Bromine',
      iso: [
        { m: 79, pct: 55.0, labelZh: '溴-79 (44 n⁰)', labelEn: 'Bromine-79 (44 n⁰)', abZh: '55.0% (自然 ~50.7%)', abEn: '55.0% (nat. ~50.7%)' },
        { m: 81, pct: 45.0, labelZh: '溴-81 (+2 n⁰)', labelEn: 'Bromine-81 (+2 n⁰)', abZh: '45.0% (自然 ~49.3%)', abEn: '45.0% (nat. ~49.3%)' }
      ],
      real: 79.9, noteZh: '課本例題 5.2：55% ⁷⁹Br + 45% ⁸¹Br', noteEn: 'Ch. 5 Ex 5.2: 55% ⁷⁹Br + 45% ⁸¹Br'
    }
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
    CCl4: { formula: 'CCl₄', structFormula: 'C(Cl)₄', rmm: '154.0', nameZh: '四氯甲烷 (4 單鍵 + 12 孤對 · Table 8.3)', nameEn: 'Tetrachloromethane (4 single + 12 LP · Table 8.3)', atoms: ['C', 'Cl', 'Cl', 'Cl', 'Cl'], bonds: 1, dative: false, lp: 12, bp: 4, descZh: '中心 C (2,4) 與四個 Cl (2,8,7) 共用 4 對電子；切記為每個外圍 Cl 畫齊 3 對孤電子對（共 12 對孤對）！', descEn: 'Central C (2,4) shares 4 pairs with four Cl (2,8,7) atoms; remember to draw all 3 lone pairs on EACH Cl (12 lone pairs total)!' },
    CO2: { formula: 'CO₂', structFormula: 'O=C=O', rmm: '44.0', nameZh: '二氧化碳 (2 雙鍵)', nameEn: 'Carbon dioxide (2 double bonds)', atoms: ['O', 'C', 'O'], bonds: 2, dative: false, lp: 4, bp: 4, descZh: '中心 C 與兩個 O 各形成 1 條雙鍵 (O=C=O)，共 4 對共用電子對，每個 O 各保留 2 對孤電子對。', descEn: 'Central C forms two double bonds (O=C=O), totalling 4 bond pairs; each O keeps 2 lone pairs.' },
    NH4: { formula: 'NH₄⁺', structFormula: '[H₃N→H]⁺', rmm: '18.0 (Formula mass)', nameZh: '銨離子 (配位共價鍵 ★)', nameEn: 'Ammonium ion (Dative bond ★)', atoms: ['N', 'H', 'H', 'H', 'H⁺'], bonds: 1, dative: true, charge: '+', lp: 0, bp: 4, descZh: 'NH₃ 上 N 原子的孤電子對單方面提供給不含電子的 H⁺，形成配位共價鍵 (N→H)。形成後四條 N–H 鍵完全等同！註：NH₄Cl / NH₄NO₃ 屬離子化合物。', descEn: 'The lone pair on N in NH₃ is donated to H⁺ (which has no electrons) to form a dative covalent bond (N→H). Once formed, all four N–H bonds are identical! Note: NH₄Cl / NH₄NO₃ are IONIC compounds.' },
    H3O: { formula: 'H₃O⁺', structFormula: '[H₂O→H]⁺', rmm: '19.0 (Formula mass)', nameZh: '水合氫離子 (配位共價鍵 ★)', nameEn: 'Hydronium ion (Dative bond ★)', atoms: ['O', 'H', 'H', 'H⁺'], bonds: 1, dative: true, charge: '+', lp: 1, bp: 3, descZh: 'H₂O 上 O 原子的其中一對孤電子對提供給 H⁺，形成配位共價鍵 (O→H)，O 仍保留 1 對孤電子對。', descEn: 'One lone pair on O in H₂O is donated to H⁺, forming a dative covalent bond (O→H); O keeps 1 lone pair.' },
    BF4: { formula: 'BF₄⁻', structFormula: '[F₃B←F]⁻', rmm: '86.8 (Formula mass)', nameZh: '四氟硼酸根 (配位共價鍵 ★)', nameEn: 'Tetrafluoroborate ion (Dative ★)', atoms: ['B', 'F', 'F', 'F', 'F⁻'], bonds: 1, dative: true, charge: '−', lp: 12, bp: 4, descZh: 'BF₃ 中中心 B 只有 6 粒最外層電子 (未達八隅體)，接受 F⁻ 提供的一對孤電子對形成配位共價鍵 (F→B)，使 B 達致穩定八隅體。', descEn: 'Central B in BF₃ has only 6 outermost shell electrons (short of an octet); F⁻ donates a lone pair (F→B) so B attains a stable octet.' }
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
      solOrgZh: '通常不溶（特別是不溶於庚烷 / CCl₄ 等非極性有機溶劑；少數離子化合物可微溶於甲醇等極性有機溶劑）。',
      solOrgEn: 'Usually insoluble in organic solvents (especially non-polar ones like heptane / CCl₄; some dissolve slightly in polar organic solvents such as methanol).',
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
      solOrgZh: '通常不溶（特別是不溶於庚烷 / CCl₄ 等非極性有機溶劑）。',
      solOrgEn: 'Usually insoluble in organic solvents (especially non-polar ones like heptane / CCl₄).',
      forceZh: '強離子鍵（每個晶胞含 1 個中心 Cs⁺ + 8 × ⅛ = 1 個 Cl⁻ → 最簡比例 1:1，化學式為 CsCl 而非 CsCl₈！）。',
      forceEn: 'Strong ionic bonds (1 central Cs⁺ + 8 × ⅛ = 1 Cl⁻ per unit cell → 1:1 ratio, formula CsCl, NOT CsCl₈!).',
      hammerZh: '與 NaCl 相同：敲擊錯位後同性電荷離子相對排斥，晶體即時沿平面裂開（堅硬但脆）。',
      hammerEn: 'Like NaCl: displacement brings like charges opposite each other → strong repulsion → shatters (hard & brittle).',
      condExplainZh: '固態不導電（離子固定）；熔融態或水溶液含自由移動離子 (mobile ions) → 可導電！',
      condExplainEn: 'Non-conductor when solid (fixed ions); conducts when molten or aqueous (mobile ions)!',
      useZh: 'HKDSE 典型 8:8 立方離子晶格例子（與 6:6 配位的 NaCl 作結構對比）。',
      useEn: 'Classic HKDSE 8:8 ionic lattice example (contrasted with 6:6 NaCl coordination).',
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
      useZh: '製造玻璃、砂紙、光導纖維及高溫耐火材料（熔爐內襯）。',
      useEn: 'Making glass, sandpaper, optical fibres & refractory furnace lining.',
      trapZh: '與 CO₂ 不同，SiO₂ 屬巨型共價網絡結構，並不存在獨立的 SiO₂ 分子！',
      trapEn: 'Unlike CO₂ (simple molecular gas), SiO₂ is a giant covalent network with NO discrete SiO₂ molecules!'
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
      expZh: 'NH₃ 的 N 原子提供孤電子對給不含電子的 H⁺ 形成配位共價鍵；一旦形成，4 條 N–H 鍵完全等同。',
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

  // App State (English EMI default + Collapsible Periodic Table + 3-Language VO)
  const state = {
    lang: 'en',
    mode: 'atoms', // atoms | ionic | covalent | structures | quiz
    ptCollapsed: false, // Collapsible Periodic Table so students can focus on 3D microscopic animations!
    ptScope: 36, // 36 (Periods 1–4 default) | 20 | 118
    ptColorMode: 'category', // category | shells
    selectedEl: BY_SYM.Na,
    liveCue: null,
    atomsSub: 'ram', // ram | groups
    groupKey: 'I', // I | II | VII | 0 | predict
    isoKey: 'Cl',
    isoPct: 75.4,
    isoMassIdx: 0, // Selected naturally occurring isotope index for 3D nucleus inspection
    nucleusZoom: false, // Toggle zoomed-in 3D protons/neutrons nucleus view
    atomViewMode: '3d', // '3d' (3D Bohr & Nucleus) | 'diagram' (Textbook 2D Electron Diagram)
    // Ionic lab
    ionicSub: 'transfer', // transfer | migration | naming
    ionicMetal: BY_SYM.Na,
    ionicNonMetal: BY_SYM.Cl,
    ionicTransferProgress: 1,
    ionicAnimOn: true,
    ionicAnimStartT: 0,
    ionicShellMode: 'outer', // 'outer' (Outermost shell only — Exam Standard) | 'all' (All shells — Fig 7.7)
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
    dativeAnimOn: true,
    dativeProgress: 1,
    dativeAnimStartT: 0,
    covAnimOn: true,
    covProgress: 1,
    covAnimStartT: 0,
    rmmKey: 'MgCl2',
    metalHammer: false,
    metalVoltage: false,
    metalFormProg: 1, // 0 = neutral metal atoms with bound outer e⁻ -> 1 = positive metal ions + sea of delocalised e⁻
    metalFormAnim: false,
    metalAnimStartT: 0,
    // Structures lab
    structSub: 'models', // models | table | deduce
    structKey: 'NaCl',
    structTemp: 25,
    structHammer: false,
    structHammerStartT: 0,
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
    pulseSyms: [],
    storyStep: 0
  };

  // DOM refs
  const ptContainer = document.getElementById('ptContainer');
  const storyMapCard = document.getElementById('storyMapCard');
  const storyBridgeBanner = document.getElementById('storyBridgeBanner');
  const stageLegendBar = document.getElementById('stageLegendBar');
  const stageTitle = document.getElementById('stageTitle');
  const stageSub = document.getElementById('stageSub');
  const stageToolbar = document.getElementById('stageToolbar');
  const stageOverlayTL = document.getElementById('stageOverlayTL');
  const subWorkbench = document.getElementById('subWorkbench');
  const sidePanel = document.getElementById('sidePanel');
  const mainCanvas = document.getElementById('mainCanvas');

  // Smooth calm dwell-cycle helper: stays at 0 for 1.0s -> eases 0->1 over 4.0s -> holds at 1 for 3.2s -> resets softly over 0.8s
  function smoothCycle(elapsedT, totalDur = 9.0, holdAtOne = 3.2) {
    const t = Math.max(0, elapsedT) % totalDur;
    const preHold = 1.0;
    const resetDur = 0.8;
    const riseDur = Math.max(0.5, totalDur - preHold - holdAtOne - resetDur);
    if (t < preHold) return 0;
    if (t < preHold + riseDur) {
      const u = (t - preHold) / riseDur;
      return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    }
    if (t < preHold + riseDur + holdAtOne) return 1;
    const v = (t - preHold - riseDur - holdAtOne) / resetDur;
    return 1 - v * v;
  }

  // Precomputed Aristo Ch. 9 Fig 9.11 (CO₂) & Fig 9.12 (I₂) 14-molecule regular cubic molecular crystal lattice
  const CUBE_14_L = 78;
  const CUBE_14_SITES = [
    // 8 cube corners (idx 0..7)
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1],
    // 6 face centres (idx 8..13)
    [-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]
  ].map(([x, y, z]) => [x * CUBE_14_L, y * CUBE_14_L, z * CUBE_14_L]);
  const CUBE_12_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];
  const CUBE_FACE_CROSS = [
    [8, 10], [10, 9], [9, 11], [11, 8],
    [12, 10], [10, 13], [13, 11], [11, 12],
    [8, 12], [12, 9], [9, 13], [13, 8]
  ];
  const DIAG_DIRS = [
    [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });

  // Helper: Group label strictly aligned with HKDSE Ch. 6 (zero s/p/d/f-block jargon)
  function getGroupText(el, zh) {
    if (el.cat === 'lanthanide') return zh ? '鑭系金屬 (第 6 週期)' : 'Lanthanide (Period 6)';
    if (el.cat === 'actinide') return zh ? '錒系金屬 (第 7 週期)' : 'Actinide (Period 7)';
    if (el.g === 0) return zh ? '不屬任何族 (例外 ★)' : 'No Group (Exception ★)';
    const map = { 1: 'I', 2: 'II', 13: 'III', 14: 'IV', 15: 'V', 16: 'VI', 17: 'VII', 18: '0' };
    if (map[el.g]) {
      if (el.sym === 'He') return zh ? '第 0 族 (雙電子組態 ★)' : 'Group 0 (Duplet ★)';
      return zh ? `第 ${map[el.g]} 族` : `Group ${map[el.g]}`;
    }
    return zh ? '過渡金屬' : 'Transition Metal';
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

  // ---------- Full 3D & Textbook 2D Canvas Scene Dispatcher ----------
  const stage3D = create3DStage(mainCanvas, (api) => {
    if (state.mode === 'atoms' || state.mode === 'quiz') {
      if (state.mode === 'atoms' && state.atomViewMode === 'diagram' && !state.nucleusZoom) {
        drawAtomTextbookDiagram(api, state.selectedEl);
      } else {
        drawBohr3D(api, state.selectedEl);
      }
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

  // Helper: Active isotope details for the currently selected element (supports 3D nucleus comparison!)
  function getActiveIsotopeInfo(el) {
    const preset = ISOTOPES[el.sym];
    if (state.mode === 'atoms' && state.atomsSub === 'ram' && preset && state.isoKey === el.sym) {
      const idx = Math.min(state.isoMassIdx, preset.iso.length - 1);
      const entry = preset.iso[idx];
      const baseN = Math.max(0, preset.iso[0].m - el.z);
      const nNeutrons = Math.max(0, entry.m - el.z);
      return {
        massNo: entry.m,
        nNeutrons,
        extraNeutrons: Math.max(0, nNeutrons - baseN),
        entry,
        preset
      };
    }
    const massNo = el.massNo || Math.round(el.ram);
    return {
      massNo,
      nNeutrons: Math.max(0, massNo - el.z),
      extraNeutrons: 0,
      entry: null,
      preset: preset || null
    };
  }

  // Scene 1: Studio-Grade 3D Rotating Bohr Atom + Zoomable 3D Protons/Neutrons Isotope Nucleus!
  function drawBohr3D(api, el) {
    const { ctx, w, h, state: cam, project, drawSphere, drawGlowOrb, drawCometTrail, drawStageBase3D } = api;
    const zh = state.lang === 'zh';
    drawStageBase3D(w, h, 140, 178);
    const shells = el.shells;
    const maxR = Math.min(162, Math.max(108, (Math.min(w, h) * 0.34) / (api.fitScale || 1)));
    const minR = shells.length >= 6 ? 34 : 44;
    const items = [];
    const isoInfo = getActiveIsotopeInfo(el);
    const massNo = isoInfo.massNo;
    const nNeutrons = isoInfo.nNeutrons;
    const extraNeutrons = isoInfo.extraNeutrons;
    const isNucClose = state.nucleusZoom || cam.zoom >= 1.42;

    // 3D depth-sorted orbital rings & orbiting electrons (softly faded when zoomed into 3D nucleus)
    shells.forEach((count, si) => {
      const frac = shells.length === 1 ? 0.62 : (si / (shells.length - 1));
      const baseR = shells.length === 1 ? Math.min(115, maxR * 0.72) : (minR + frac * (maxR - minR));
      const r = isNucClose ? baseR * 1.18 + 26 : baseR;
      const isOuter = si === shells.length - 1;
      const tiltX = (si % 2 === 0 ? 0.36 : -0.44) + si * 0.14;
      const tiltZ = si * 0.54;
      const shellAlpha = isNucClose ? 0.22 : 1.0;
      push3DRing(
        items, api, w, h, { x: 0, y: 0, z: 0 }, r, tiltX, tiltZ,
        isOuter ? `rgba(217, 119, 6, ${0.78 * shellAlpha})` : `rgba(37, 99, 235, ${0.42 * shellAlpha})`,
        isOuter ? 2.25 : 1.25, false, 44
      );

      const omega = 1.18 - si * 0.12;
      const eSize = isOuter ? 8.6 : (count > 18 ? 4.3 : (count > 8 ? 5.2 : 6.1));
      const eColor = isOuter ? '#f59e0b' : '#2563eb';

      for (let ei = 0; ei < count; ei++) {
        const a = (ei / count) * Math.PI * 2 + cam.t * omega;
        const p = rotateLocal(Math.cos(a) * r, Math.sin(a) * r, 0, tiltX, tiltZ);
        const pr = project(p, w, h);

        const showTrail = !isNucClose && (isOuter || count <= 18);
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
              !isNucClose && isOuter && count <= 8 ? 'e⁻' : '', '', isNucClose ? 0.28 : 1,
              { glow: isNucClose ? 0 : (isOuter ? 1.2 : 0.55), rimColor: isOuter ? '#fffbeb' : '#bae6fd', zDepth: pr.z }
            );
          }
        });
      }
    });

    // Radiant nuclear core halo
    const center = project({ x: 0, y: 0, z: 0 }, w, h);
    items.push({
      z: center.z + 44,
      draw: () => drawGlowOrb(center.x, center.y, (isNucClose ? 82 : (el.z === 1 ? 42 : 52)) * center.scale, '#ef4444', isNucClose ? 0.28 : 0.42)
    });

    // 3D packed proton (p⁺) & neutron (n⁰) nucleon cluster (1-to-1 exact up to 40 nucleons in Zoom Nucleus mode!)
    const realTotal = el.z + nNeutrons;
    const maxVis = isNucClose ? 40 : 28;
    const totalVis = Math.min(realTotal, maxVis);
    const visExtra = Math.min(extraNeutrons, Math.max(0, totalVis - 1));
    const remVis = totalVis - visExtra;
    const visP = el.z === 1 ? 1 : Math.max(1, Math.round((el.z / Math.max(1, realTotal - extraNeutrons)) * remVis));
    const visBaseN = Math.max(0, remVis - visP);
    const baseNucleonR = isNucClose
      ? (totalVis <= 4 ? 15.5 : (totalVis <= 16 ? 11.4 : 8.6))
      : (totalVis === 1 ? 17 : 7.6);
    const nucRad = totalVis === 1
      ? 0
      : (isNucClose
        ? Math.min(44, 14 + Math.cbrt(totalVis) * 8.6)
        : Math.min(18, 7 + Math.sqrt(totalVis) * 2.15));

    // Build interleaved nucleon list (p⁺, base n⁰, and prominent outer extra +n⁰ for isotope contrast!)
    const nucleons = [];
    for (let i = 0; i < Math.max(visP, visBaseN); i++) {
      if (i < visP) nucleons.push('p');
      if (i < visBaseN) nucleons.push('n');
    }
    for (let i = 0; i < visExtra; i++) nucleons.push('extra');

    nucleons.forEach((kind, k) => {
      let np;
      if (totalVis === 1) {
        np = { x: 0, y: 0, z: 0 };
      } else if (totalVis === 2) {
        const sep = isNucClose ? 16 : 9;
        np = { x: (k === 0 ? -sep : sep), y: 0, z: 0 };
      } else if (totalVis === 3) {
        const ang = (k / 3) * Math.PI * 2 - Math.PI / 2;
        const rad3 = isNucClose ? 17 : 10;
        np = { x: Math.cos(ang) * rad3, y: Math.sin(ang) * rad3, z: 0 };
      } else {
        const phi = Math.acos(1 - (2 * (k + 0.5)) / totalVis);
        const theta = Math.PI * (1 + Math.sqrt(5)) * k;
        const radialShell = kind === 'extra' ? 1.06 : (0.48 + 0.52 * ((k % 3) / 2));
        const rr = nucRad * radialShell;
        np = { x: Math.sin(phi) * Math.cos(theta) * rr, y: Math.cos(phi) * rr, z: Math.sin(phi) * Math.sin(theta) * rr };
      }
      const pr = project(np, w, h);
      const col = kind === 'p' ? '#ef4444' : (kind === 'extra' ? '#f59e0b' : '#64748b');
      const lbl = (isNucClose || totalVis <= 4)
        ? (kind === 'p' ? 'p⁺' : (kind === 'extra' ? '+n⁰' : 'n⁰'))
        : '';
      items.push({
        z: pr.z,
        draw: () => drawSphere(
          pr.x, pr.y, (kind === 'extra' && isNucClose ? baseNucleonR * 1.12 : baseNucleonR) * pr.scale,
          col, lbl, '', 1,
          {
            metallic: kind === 'n',
            glow: kind === 'extra' ? 1.15 : (kind === 'p' ? 0.35 : 0),
            rimColor: kind === 'extra' ? '#fef3c7' : (kind === 'p' ? '#fca5a5' : '#e2e8f0'),
            zDepth: pr.z
          }
        )
      });
    });

    // Translucent glass nuclear envelope only when zoomed OUT (when zoomed IN, expose raw 3D p⁺ & n⁰!)
    if (!isNucClose) {
      items.push({
        z: center.z - 22,
        draw: () => drawSphere(center.x, center.y, (el.z === 1 ? 23 : 26) * center.scale, '#f87171', `${el.sym}`, `${el.z}p⁺ ${nNeutrons}n⁰`, 0.30, { glass: true })
      });
    }

    // Explanatory 3D Story Callout Pill (explains WHY this atom is stable or how it tends to bond!)
    const outerCnt = shells[shells.length - 1];
    const isNoble = el.g === 18;
    const isMetalEl = ['alkali', 'alkaline', 'transition', 'post', 'lanthanide', 'actinide'].includes(el.cat);
    if (isNucClose && typeof api.pushLabel3D === 'function') {
      api.pushLabel3D(
        items, w, h,
        { x: 0, y: Math.min(72, nucRad + 26), z: 24 },
        zh ? `質子數 Z=${el.z} 決定元素 · 同位素只差中子數 n⁰` : `Protons (Z=${el.z}) define element · Isotopes differ only in n⁰`,
        { color: '#b91c1c', border: '#ef4444', font: '800 11px sans-serif' }
      );
    } else if (!isNucClose && typeof api.pushLabel3D === 'function') {
      const outerCalloutY = -Math.min(maxR + 14, h * 0.37);
      let questTxt, questCol, questBorder;
      if (isNoble) {
        questTxt = zh
          ? `✓ 最外層已滿 (${outerCnt} e⁻ · ${el.sym === 'He' ? '雙電子組態' : '八隅體'}) → 極穩定、不活潑`
          : `✓ Full Outermost Shell (${outerCnt} e⁻ · ${el.sym === 'He' ? 'Duplet' : 'Octet'}) → Unreactive`;
        questCol = '#047857';
        questBorder = '#10b981';
      } else if (isMetalEl) {
        questTxt = zh
          ? `⚡ 最外層 ${outerCnt} e⁻ (未滿) → 離域成金屬鍵，或失去 e⁻ 成陽離子`
          : `⚡ ${outerCnt} Outermost e⁻ → Delocalise (metallic bond) or lose e⁻ (cation)`;
        questCol = '#b45309';
        questBorder = '#f59e0b';
      } else {
        const needE = el.p === 1 ? Math.max(1, 2 - outerCnt) : Math.max(1, 8 - outerCnt);
        questTxt = zh
          ? `🔗 最外層 ${outerCnt} e⁻ (欠 ${needE} e⁻) → 得電子成陰離子，或共用電子成共價鍵`
          : `🔗 ${outerCnt} Outermost e⁻ (needs ${needE} e⁻) → Gain e⁻ (anion) or share e⁻ (covalent)`;
        questCol = '#1d4ed8';
        questBorder = '#3b82f6';
      }
      api.pushLabel3D(items, w, h, { x: 0, y: outerCalloutY, z: 20 }, questTxt, {
        color: questCol,
        border: questBorder,
        font: '800 11px sans-serif'
      });
    }

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    // Top HUD banner when in 3D Isotope Nucleus Close-up mode
    if (isNucClose) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 15px sans-serif';
      ctx.fillText(
        zh
          ? `🔬 3D 原子核放大：${massNo}${el.sym}  (🔴 ${el.z} 質子 p⁺  |  ⚪ ${nNeutrons} 中子 n⁰${extraNeutrons > 0 ? ` · 含 +${extraNeutrons} 額外中子 🟡` : ''})`
          : `🔬 3D Nucleus Close-Up: ${massNo}${el.sym}  (🔴 ${el.z} p⁺  |  ⚪ ${nNeutrons} n⁰${extraNeutrons > 0 ? ` · incl. +${extraNeutrons} extra n⁰ 🟡` : ''})`,
        w * 0.5, 24, Math.max(180, w - 32)
      );
      if (realTotal > maxVis) {
        ctx.fillStyle = '#475569';
        ctx.font = '700 11px sans-serif';
        ctx.fillText(
          zh ? `（按比例呈現 3D 核子叢集，實際共 ${el.z} p⁺ + ${nNeutrons} n⁰ = ${realTotal} 核子）` : `(Proportional 3D nucleon cluster representing exact ${el.z} p⁺ + ${nNeutrons} n⁰ = ${realTotal} nucleons)`,
          w * 0.5, 42
        );
      }
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'left';
    const outer = shells[shells.length - 1];
    ctx.fillText(
      zh
        ? `${massNo}${el.sym} (${el.zh}) · Z=${el.z} · 電子排布 ${shells.join(', ')} · 第 ${el.p} 週期 · ${nNeutrons} 中子 · ${isNucClose ? '拖曳旋轉觀察 3D 質子/中子' : '滾輪放大或按 🔬 放大原子核'}`
        : `${massNo}${el.sym} (${el.en}) · Z=${el.z} · ${shells.join(', ')} · Period ${el.p} · ${nNeutrons} n⁰ · ${isNucClose ? 'Drag to inspect 3D p⁺ & n⁰' : 'Scroll or click 🔬 Zoom Nucleus'}`,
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

  // ============================================================================
  // Aristo HKDSE Textbook Electron Diagram Primitives — 3D Holographic Edition
  // 100% Textbook Format (Ch. 5, Ch. 7 & Ch. 8): cyan shells (#0095d9), plain
  // serif symbols (zero opaque atom balls), cardinal N/S/E/W paired dots (•) &
  // crosses (×), outermost-only exam brackets [ ], and Venn overlapping rings —
  // elevated into an interactive 3D frosted-crystal & volumetric glass stage!
  // ============================================================================
  const TEX_CYAN = '#0095d9';
  const TEX_INK = '#0f172a';
  const TEX_ARROW_BLUE = '#0284c7';
  const TEX_DASH_PINK = '#db2777';

  // Active per-frame 3D holographic board projector (maps 860×440×vz textbook space -> 3D stage)
  let activeHolo = null;

  function createHoloBoard3D(api, opts = {}) {
    const { ctx, w, h, state: cam, drawStageBase3D } = api;
    const VW = opts.vw || 860;
    const VH = opts.vh || 440;

    // 1. Crisp sunlit crystal-studio backdrop + rotating 3D holographic turntable & parallax bokeh
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f7fbff');
    bg.addColorStop(0.52, '#edf5ff');
    bg.addColorStop(1, '#f4f9ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (typeof drawStageBase3D === 'function') {
      drawStageBase3D(w, h, opts.floorY || 148, opts.turntableR || 238);
    }

    // 2. Bounded front-hemisphere 3D gimbal (responds smoothly to drag, zoom & autoRotate
    //    while keeping textbook left-to-right equations 100% legible and never mirror-flipped!)
    const yaw = Math.sin((cam.rotY - 0.44)) * 0.42;
    const pitch = Math.max(-0.38, Math.min(0.38, (cam.rotX - 0.30) * 0.70));
    const bobY = 0;
    const baseSc = Math.min(w / VW, h / VH) * (w < 680 ? 0.975 : 0.955);
    const zoom = Math.max(0.68, Math.min(1.65, cam.zoom || 1));
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cx = Math.cos(pitch), sx = Math.sin(pitch);
    const cx0 = VW * 0.5;
    const cy0 = VH * 0.5 + 4;
    const fov = 760;

    function pt(vx, vy, vz = 0) {
      const X = vx - cx0;
      const Y = vy - cy0 + bobY;
      const Z = vz;
      const x1 = X * cy - Z * sy;
      const z1 = X * sy + Z * cy;
      const y2 = Y * cx - z1 * sx;
      const z2 = Y * sx + z1 * cx;
      const persp = fov / Math.max(200, fov + z2);
      const s = baseSc * zoom * persp;
      return {
        x: w * 0.5 + x1 * s,
        y: h * 0.5 + 4 + y2 * s,
        z: z2,
        s,
        persp
      };
    }

    return { ctx, w, h, VW, VH, yaw, pitch, baseSc, zoom, t: cam.t, pt, api };
  }

  function holoPt(vx, vy, vz = 0) {
    if (activeHolo) return activeHolo.pt(vx, vy, vz);
    return { x: vx, y: vy, z: vz, s: 1, persp: 1 };
  }

  // Build 3D rounded-rectangle perimeter points at depth vz
  function holoRoundRectPts(x1, y1, x2, y2, r, vz = 0, cornerSegs = 5) {
    const rr = Math.min(r, Math.abs(x2 - x1) * 0.45, Math.abs(y2 - y1) * 0.45);
    const corners = [
      { cx: x2 - rr, cy: y1 + rr, a0: -Math.PI * 0.5, a1: 0 },
      { cx: x2 - rr, cy: y2 - rr, a0: 0, a1: Math.PI * 0.5 },
      { cx: x1 + rr, cy: y2 - rr, a0: Math.PI * 0.5, a1: Math.PI },
      { cx: x1 + rr, cy: y1 + rr, a0: Math.PI, a1: Math.PI * 1.5 }
    ];
    const pts = [];
    for (let c = 0; c < 4; c++) {
      const { cx, cy, a0, a1 } = corners[c];
      for (let i = 0; i <= cornerSegs; i++) {
        const a = a0 + (a1 - a0) * (i / cornerSegs);
        pts.push(holoPt(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, vz));
      }
    }
    return pts;
  }

  function tracePoly(ctx, pts, close = true) {
    if (!pts.length) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    if (close) ctx.closePath();
  }

  // 3D Bevelled Frosted Crystal Glass Plaque (frames reactants, products & structural strips in 3D space)
  function drawHoloPlaque3D(ctx, x1, y1, x2, y2, opts = {}) {
    const {
      vz = 24,
      thickness = 14,
      radius = 18,
      accent = 'rgba(2, 132, 199, 0.38)',
      tintTop = 'rgba(255, 255, 255, 0.90)',
      tintMid = 'rgba(245, 251, 255, 0.84)',
      tintBot = 'rgba(230, 243, 255, 0.88)',
      alpha = 1,
      badge = ''
    } = opts;

    const shadowPts = holoRoundRectPts(x1 + 4, y1 + 8, x2 + 4, y2 + 8, radius, vz + 38, 4);
    const backPts = holoRoundRectPts(x1, y1, x2, y2, radius, vz + thickness, 5);
    const frontPts = holoRoundRectPts(x1, y1, x2, y2, radius, vz, 5);

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Soft 3D parallax cast shadow on stage behind plaque
    tracePoly(ctx, shadowPts, true);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.fill();

    // 2. 3D extruded crystal side-wall quads (visible glass slab thickness as camera tilts!)
    for (let i = 0; i < frontPts.length; i++) {
      const j = (i + 1) % frontPts.length;
      ctx.beginPath();
      ctx.moveTo(backPts[i].x, backPts[i].y);
      ctx.lineTo(backPts[j].x, backPts[j].y);
      ctx.lineTo(frontPts[j].x, frontPts[j].y);
      ctx.lineTo(frontPts[i].x, frontPts[i].y);
      ctx.closePath();
      ctx.fillStyle = i < frontPts.length * 0.5 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(148, 197, 255, 0.22)';
      ctx.fill();
    }
    tracePoly(ctx, backPts, true);
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // 3. Frosted daylight crystal front face (high-contrast bright surface for textbook ink & cyan rings)
    const pTL = holoPt(x1, y1, vz);
    const pBR = holoPt(x2, y2, vz);
    const g = ctx.createLinearGradient(pTL.x, pTL.y, pBR.x, pBR.y);
    g.addColorStop(0, tintTop);
    g.addColorStop(0.52, tintMid);
    g.addColorStop(1, tintBot);
    tracePoly(ctx, frontPts, true);
    ctx.fillStyle = g;
    ctx.fill();

    // 4. Subtle diagonal specular glass sheen band across crystal face
    const sA = holoPt(x1 + (x2 - x1) * 0.14, y1 + 2, vz - 0.2);
    const sB = holoPt(x1 + (x2 - x1) * 0.42, y1 + 2, vz - 0.2);
    const sC = holoPt(x1 + (x2 - x1) * 0.22, y2 - 2, vz - 0.2);
    const sD = holoPt(x1 + (x2 - x1) * 0.02, y2 - 2, vz - 0.2);
    tracePoly(ctx, [sA, sB, sC, sD], true);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fill();

    // 5. Crisp Fresnel rim & sunlit top specular edge
    tracePoly(ctx, frontPts, true);
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.1, 1.45 * pTL.s);
    ctx.stroke();

    const topL = holoPt(x1 + radius, y1 + 1, vz - 0.4);
    const topR = holoPt(x2 - radius, y1 + 1, vz - 0.4);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = Math.max(1.0, 1.6 * pTL.s);
    ctx.beginPath();
    ctx.moveTo(topL.x, topL.y);
    ctx.lineTo(topR.x, topR.y);
    ctx.stroke();

    if (badge) {
      const bp = holoPt((x1 + x2) * 0.5, y1 + 15, vz - 2);
      ctx.fillStyle = 'rgba(2, 132, 199, 0.82)';
      ctx.font = `800 ${Math.max(8.5, 10 * bp.s)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, bp.x, bp.y);
    }

    ctx.restore();
  }

  // Soft 3D luminous aura inside covalent / dative Venn overlap lens
  function drawHoloLensGlow3D(ctx, lx, ly, rx = 16, ry = 24, color = 'rgba(56, 189, 248, 0.24)', vz = -1) {
    const p = holoPt(lx, ly, vz);
    const rad = Math.max(8, Math.max(rx, ry) * p.s * 1.15);
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, rad * 0.08, p.x, p.y, rad);
    g.addColorStop(0, color);
    g.addColorStop(0.55, color.replace(/[\d.]+\)$/, '0.09)'));
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3D Projected Text Helper (keeps captions, arrangements & annotations anchored in 3D space!)
  function drawHoloText3D(ctx, text, vx, vy, opts = {}) {
    const {
      vz = -5,
      font = '700 12.5px sans-serif',
      color = '#334155',
      align = 'center',
      baseline = 'middle',
      halo = true
    } = opts;
    const p = holoPt(vx, vy, vz);
    const scaledFont = font.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${Math.max(8.5, +(Number(n) * p.s).toFixed(2))}px`);
    ctx.save();
    ctx.font = scaledFont;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (halo && typeof ctx.strokeText === 'function') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.lineWidth = Math.max(2.0, 2.8 * p.s);
      ctx.lineJoin = 'round';
      ctx.strokeText(text, p.x, p.y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, p.x, p.y);
    ctx.restore();
  }

  // Floating 3D Embossed Plain Serif Element Symbol (100% Textbook compliant — ZERO opaque atom ball!)
  function drawTexSymbol(ctx, x, y, text, size = 21, color = TEX_INK, vz = -8) {
    const ps = holoPt(x + 0.6, y + 1.4, vz + 10);
    const pb = holoPt(x + 0.35, y + 0.55, vz + 2);
    const p = holoPt(x, y, vz);
    const px = Math.max(10, +(size * p.s).toFixed(2));
    ctx.save();
    ctx.font = `700 ${px}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. 3D extruded sapphire-ink bevel + crisp frosted white readability halo
    if (typeof ctx.strokeText === 'function') {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(30, 64, 175, 0.24)';
      ctx.lineWidth = Math.max(1.8, 2.4 * p.s);
      ctx.strokeText(text, pb.x, pb.y + 1);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.lineWidth = Math.max(2.0, 2.8 * p.s);
      ctx.strokeText(text, p.x, p.y + 1);
    }

    // 2. Dynamic 3D parallax drop shadow + crisp textbook serif foreground face
    ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
    ctx.shadowBlur = 4 * p.s;
    ctx.shadowOffsetX = ps.x - p.x;
    ctx.shadowOffsetY = ps.y - p.y;
    ctx.fillStyle = color;
    ctx.fillText(text, p.x, p.y + 1);
    ctx.restore();
  }

  // 3D Volumetric Holographic Torus Cyan Shell Ring (casts 3D parallax shadow + glass specular ridge)
  function drawTexCircle(ctx, x, y, r, color = TEX_CYAN, lw = 2.0, dashed = false, alpha = 1, vz = 0) {
    const segs = 44;
    const cPt = holoPt(x, y, vz);
    const ringPts = new Array(segs);
    const shadPts = new Array(segs);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      ringPts[i] = holoPt(px, py, vz);
      shadPts[i] = holoPt(px, py + 2.0, vz + 20);
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. 3D cast shadow ring on the crystal glass plaque behind
    if (!dashed) {
      tracePoly(ctx, shadPts, true);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.095)';
      ctx.lineWidth = Math.max(1.2, lw * cPt.s * 1.9);
      ctx.stroke();

      // 2. Outer volumetric sky-cyan neon torus aura
      tracePoly(ctx, ringPts, true);
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.24)';
      ctx.lineWidth = Math.max(2.0, lw * cPt.s * 2.75);
      ctx.stroke();
    }

    // 3. Core Aristo Textbook Cyan Shell Ring (#0095d9) — exact 3D perspective rim
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.15, lw * cPt.s * 1.08);
    if (dashed) ctx.setLineDash([5 * cPt.s, 4 * cPt.s]);
    tracePoly(ctx, ringPts, true);
    ctx.stroke();
    if (dashed) ctx.setLineDash([]);

    // 4. 3D glass torus top-left sunlit specular highlight arc
    if (!dashed) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
      ctx.lineWidth = Math.max(0.75, lw * cPt.s * 0.55);
      ctx.lineCap = 'round';
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 18; i++) {
        const a = -Math.PI * 0.88 + (i / 18) * (Math.PI * 0.72);
        const hp = holoPt(x + Math.cos(a) * r, y + Math.sin(a) * r, vz - 1.1);
        if (!started) { ctx.moveTo(hp.x, hp.y); started = true; }
        else ctx.lineTo(hp.x, hp.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3D PBR Specular Pearl Electron Dot (•) — reads unmistakably as textbook • while gleaming in 3D!
  function drawTexDot(ctx, x, y, r = 3.5, color = TEX_INK, glowCol = null, vz = -6) {
    const ps = holoPt(x + 0.5, y + 1.1, vz + 8);
    const p = holoPt(x, y, vz);
    const rad = Math.max(2.1, r * p.s * 1.10);
    const isPink = color === TEX_DASH_PINK;

    ctx.save();
    // 1. 3D contact shadow on ring / glass plaque
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath();
    ctx.arc(ps.x, ps.y, rad * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // 2. Optional luminous aura
    if (glowCol) {
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad + 3.8 * p.s, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Crisp textbook core + 3D PBR specular radial shading & pinpoint catchlight
    const grad = ctx.createRadialGradient(
      p.x - rad * 0.34, p.y - rad * 0.36, rad * 0.08,
      p.x + rad * 0.06, p.y + rad * 0.08, rad * 1.05
    );
    if (isPink) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.26, '#fb7185');
      grad.addColorStop(0.62, '#e11d48');
      grad.addColorStop(1, '#881337');
    } else {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.24, '#475569');
      grad.addColorStop(0.58, color);
      grad.addColorStop(0.88, '#020617');
      grad.addColorStop(1, '#1e3a8a');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isPink ? 'rgba(136, 19, 55, 0.45)' : 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = Math.max(0.55, 0.7 * p.s);
    ctx.stroke();
    ctx.restore();
  }

  // 3D Faceted Bevelled Gemstone Cross (×) — crisp textbook × with 3D cast shadow & specular ridge!
  function drawTexCross(ctx, x, y, r = 3.9, color = TEX_INK, lw = 1.9, glowCol = null, vz = -6) {
    const pC = holoPt(x, y, vz);
    const s = pC.s;
    const rr = r * 1.05;
    const isRed = color === '#dc2626';

    const s1 = holoPt(x - rr + 0.5, y - rr + 1.1, vz + 8);
    const s2 = holoPt(x + rr + 0.5, y + rr + 1.1, vz + 8);
    const s3 = holoPt(x + rr + 0.5, y - rr + 1.1, vz + 8);
    const s4 = holoPt(x - rr + 0.5, y + rr + 1.1, vz + 8);

    const a1 = holoPt(x - rr, y - rr, vz);
    const a2 = holoPt(x + rr, y + rr, vz);
    const a3 = holoPt(x + rr, y - rr, vz);
    const a4 = holoPt(x - rr, y + rr, vz);

    const h1 = holoPt(x - rr * 0.78, y - rr * 0.78, vz - 1.1);
    const h2 = holoPt(x + rr * 0.45, y + rr * 0.45, vz - 1.1);
    const h3 = holoPt(x + rr * 0.78, y - rr * 0.78, vz - 1.1);
    const h4 = holoPt(x - rr * 0.45, y + rr * 0.45, vz - 1.1);

    ctx.save();
    // 1. 3D cast shadow ×
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = Math.max(1.4, lw * s * 1.25);
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
    ctx.moveTo(s3.x, s3.y); ctx.lineTo(s4.x, s4.y);
    ctx.stroke();

    // 2. Optional emissive halo (e.g. dative donor lone pair ××)
    if (glowCol) {
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(pC.x, pC.y, (r + 3.6) * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 3D dark bevel base + rich body stroke
    ctx.strokeStyle = isRed ? '#7f1d1d' : '#020617';
    ctx.lineWidth = Math.max(1.6, lw * s * 1.38);
    ctx.beginPath();
    ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y);
    ctx.moveTo(a3.x, a3.y); ctx.lineTo(a4.x, a4.y);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, lw * s * 0.98);
    ctx.beginPath();
    ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y);
    ctx.moveTo(a3.x, a3.y); ctx.lineTo(a4.x, a4.y);
    ctx.stroke();

    // 4. 3D sunlit top-left specular ridge & intersection gem glint
    ctx.strokeStyle = isRed ? 'rgba(255, 228, 230, 0.82)' : 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = Math.max(0.65, lw * s * 0.36);
    ctx.beginPath();
    ctx.moveTo(h1.x, h1.y); ctx.lineTo(h2.x, h2.y);
    ctx.moveTo(h3.x, h3.y); ctx.lineTo(h4.x, h4.y);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pC.x - 0.3 * s, pC.y - 0.3 * s, Math.max(0.75, 1.05 * s), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTexElec(ctx, x, y, kind, r = 3.6, color = TEX_INK, glowCol = null, vz = -6) {
    if (kind === 'cross') drawTexCross(ctx, x, y, r + 0.3, color, 1.9, glowCol, vz);
    else drawTexDot(ctx, x, y, r, color, glowCol, vz);
  }

  // Exact cardinal rim positions (12, 3, 6, 9 o'clock + diagonals) matching Aristo HKDSE diagrams
  function cardinalPos(cx, cy, r, dir, pairIdx = 0, pairCount = 1, gap = 4.5) {
    const dirAng = {
      E: 0, SE: Math.PI * 0.25, S: Math.PI * 0.5, SW: Math.PI * 0.75,
      W: Math.PI, NW: -Math.PI * 0.75, N: -Math.PI * 0.5, NE: -Math.PI * 0.25
    };
    const a = dirAng[dir] !== undefined ? dirAng[dir] : 0;
    const bx = cx + Math.cos(a) * r;
    const by = cy + Math.sin(a) * r;
    if (pairCount <= 1) return { x: bx, y: by };
    // Tangential offset along the circle rim (N/S: horizontal side-by-side; E/W: vertical stacked)
    const sign = pairIdx === 0 ? -1 : 1;
    if (dir === 'N' || dir === 'S') return { x: bx + sign * gap, y: by };
    if (dir === 'E' || dir === 'W') return { x: bx, y: by + sign * gap };
    const tx = -Math.sin(a), ty = Math.cos(a);
    return { x: bx + tx * sign * gap, y: by + ty * sign * gap };
  }

  // Draw electrons on a single shell circle following Aristo Ch. 5 / Ch. 7 cardinal pairing
  function drawTexShellElectrons(ctx, cx, cy, r, count, kind = 'dot', opts = {}) {
    const { isFirstShell = false, eR = 3.3, color = TEX_INK, singleDir = 'E', gap = 4.3, crossHook = null, vz = -6 } = opts;
    const put = (x, y, k = kind) => {
      if (k === 'cross' && crossHook) crossHook();
      drawTexElec(ctx, x, y, k, eR, color, null, vz);
    };
    if (count <= 0) return;
    if (count === 1) {
      const p = cardinalPos(cx, cy, r, singleDir, 0, 1, gap);
      put(p.x, p.y);
      return;
    }
    if (isFirstShell && count === 2) {
      // Textbook 1st shell: 1 at top (N), 1 at bottom (S) — Fig 7.2–7.5
      ['N', 'S'].forEach(d => {
        const p = cardinalPos(cx, cy, r, d, 0, 1, gap);
        put(p.x, p.y);
      });
      return;
    }
    if (count <= 8) {
      const layouts = {
        2: [['W', 1], ['E', 1]],
        3: [['N', 1], ['E', 1], ['S', 1]],
        4: [['N', 1], ['E', 1], ['S', 1], ['W', 1]],
        5: [['N', 2], ['E', 1], ['S', 1], ['W', 1]],
        6: [['N', 2], ['S', 2], ['E', 1], ['W', 1]],
        7: [['N', 2], ['E', 2], ['S', 2], ['W', 1]],
        8: [['N', 2], ['E', 2], ['S', 2], ['W', 2]]
      };
      (layouts[count] || []).forEach(([d, n]) => {
        for (let i = 0; i < n; i++) {
          const p = cardinalPos(cx, cy, r, d, i, n, gap);
          put(p.x, p.y);
        }
      });
      return;
    }
    // Heavier inner shells (e.g. 18 or 32 e⁻): neat tangential pairs around ring
    const pairs = Math.floor(count / 2);
    const rem = count % 2;
    const totalSlots = pairs + rem;
    for (let s = 0; s < totalSlots; s++) {
      const a = -Math.PI * 0.5 + (s / totalSlots) * Math.PI * 2;
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const tx = -Math.sin(a), ty = Math.cos(a);
      if (s < pairs) {
        put(bx - tx * 3.1, by - ty * 3.1);
        put(bx + tx * 3.1, by + ty * 3.1);
      } else {
        put(bx, by);
      }
    }
  }

  // 3D Extruded Metallic-Glass Square Brackets [ ] with Multiplier BEFORE [ and Charge Top-Right
  function drawTexBracket(ctx, x1, y1, x2, y2, mult, charge, alpha = 1, color = TEX_INK, vz = -16) {
    const lip = Math.min(13, Math.max(8.5, (x2 - x1) * 0.14));
    const vzBack = vz + 16;
    const vzShad = vz + 32;

    const armPts = (z) => ({
      L: [holoPt(x1 + lip, y1, z), holoPt(x1, y1, z), holoPt(x1, y2, z), holoPt(x1 + lip, y2, z)],
      R: [holoPt(x2 - lip, y1, z), holoPt(x2, y1, z), holoPt(x2, y2, z), holoPt(x2 - lip, y2, z)]
    });
    const sh = armPts(vzShad);
    const bk = armPts(vzBack);
    const fr = armPts(vz);
    const sc = fr.L[1].s;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';

    // 1. 3D cast shadow on crystal plaque
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)';
    ctx.lineWidth = Math.max(1.6, 2.8 * sc);
    tracePoly(ctx, sh.L, false); ctx.stroke();
    tracePoly(ctx, sh.R, false); ctx.stroke();

    // 2. 3D side-extrusion bevel quads connecting back bracket to front bracket
    ['L', 'R'].forEach(side => {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(bk[side][i].x, bk[side][i].y);
        ctx.lineTo(bk[side][i + 1].x, bk[side][i + 1].y);
        ctx.lineTo(fr[side][i + 1].x, fr[side][i + 1].y);
        ctx.lineTo(fr[side][i].x, fr[side][i].y);
        ctx.closePath();
        ctx.fillStyle = i === 1 ? 'rgba(14, 165, 233, 0.25)' : 'rgba(51, 65, 85, 0.24)';
        ctx.fill();
      }
      tracePoly(ctx, bk[side], false);
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.34)';
      ctx.lineWidth = Math.max(1.0, 1.3 * sc);
      ctx.stroke();
    });

    // 3. Crisp front bracket face + sunlit specular edge
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, 2.35 * sc);
    tracePoly(ctx, fr.L, false); ctx.stroke();
    tracePoly(ctx, fr.R, false); ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = Math.max(0.65, 0.85 * sc);
    tracePoly(ctx, fr.L, false); ctx.stroke();
    tracePoly(ctx, fr.R, false); ctx.stroke();

    // 4. Floating 3D embossed superscript charge (e.g. +, 2+, 3+, −, 2−, 3−)
    if (charge) {
      const pcS = holoPt(x2 + 6.6, y1 + 5.2, vz + 8);
      const pc = holoPt(x2 + 6, y1 + 4, vz - 2);
      ctx.font = `700 ${Math.max(12, +(18.5 * pc.s).toFixed(2))}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      if (typeof ctx.strokeText === 'function') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.lineWidth = Math.max(2.0, 2.6 * pc.s);
        ctx.strokeText(charge, pc.x, pc.y);
      }
      ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
      ctx.shadowBlur = 3.5 * pc.s;
      ctx.shadowOffsetX = pcS.x - pc.x;
      ctx.shadowOffsetY = pcS.y - pc.y;
      ctx.fillStyle = color;
      ctx.fillText(charge, pc.x, pc.y);
      ctx.shadowColor = 'transparent';
    }

    // 5. Floating 3D embossed stoichiometric multiplier BEFORE '[' (e.g. 3 [Na]⁺, 2 [Al]³⁺)
    if (mult) {
      const my = (y1 + y2) * 0.5 + 1;
      const pmS = holoPt(x1 - 7.4, my + 1.2, vz + 8);
      const pm = holoPt(x1 - 8, my, vz - 2);
      ctx.font = `700 ${Math.max(14, +(22.5 * pm.s).toFixed(2))}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      if (typeof ctx.strokeText === 'function') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.lineWidth = Math.max(2.0, 2.8 * pm.s);
        ctx.strokeText(String(mult), pm.x, pm.y);
      }
      ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
      ctx.shadowBlur = 3.5 * pm.s;
      ctx.shadowOffsetX = pmS.x - pm.x;
      ctx.shadowOffsetY = pmS.y - pm.y;
      ctx.fillStyle = color;
      ctx.fillText(String(mult), pm.x, pm.y);
      ctx.shadowColor = 'transparent';
    }
    ctx.restore();
  }

  // 3D Extruded Sapphire-Cyan Prism Reaction Arrow with Animated Light Shimmer
  function drawTexReactionArrow(ctx, x1, x2, y, topLabel, botLabel, vz = -18) {
    const headL = 14, shaftH = 6.2, wingH = 9.5;
    const rawVerts = [
      [x1, y - shaftH * 0.5],
      [x2 - headL, y - shaftH * 0.5],
      [x2 - headL, y - wingH],
      [x2, y],
      [x2 - headL, y + wingH],
      [x2 - headL, y + shaftH * 0.5],
      [x1, y + shaftH * 0.5]
    ];
    const shadV = rawVerts.map(([vx, vy]) => holoPt(vx + 1, vy + 5, vz + 36));
    const backV = rawVerts.map(([vx, vy]) => holoPt(vx, vy, vz + 15));
    const frontV = rawVerts.map(([vx, vy]) => holoPt(vx, vy, vz));

    ctx.save();
    // 1. 3D shadow on stage
    tracePoly(ctx, shadV, true);
    ctx.fillStyle = 'rgba(2, 132, 199, 0.14)';
    ctx.fill();

    // 2. 3D extruded prism side walls
    for (let i = 0; i < frontV.length; i++) {
      const j = (i + 1) % frontV.length;
      ctx.beginPath();
      ctx.moveTo(backV[i].x, backV[i].y);
      ctx.lineTo(backV[j].x, backV[j].y);
      ctx.lineTo(frontV[j].x, frontV[j].y);
      ctx.lineTo(frontV[i].x, frontV[i].y);
      ctx.closePath();
      ctx.fillStyle = i <= 2 ? '#0369a1' : '#075985';
      ctx.fill();
    }

    // 3. Luminous 3D sapphire-cyan front face + animated shimmer pulse
    const pL = holoPt(x1, y, vz);
    const pR = holoPt(x2, y, vz);
    const pulse = activeHolo ? ((activeHolo.t * 0.65) % 1) : 0.5;
    const g = ctx.createLinearGradient(pL.x, pL.y, pR.x, pR.y);
    g.addColorStop(0, '#0284c7');
    g.addColorStop(Math.max(0.05, pulse - 0.14), '#0ea5e9');
    g.addColorStop(pulse, '#7dd3fc');
    g.addColorStop(Math.min(0.95, pulse + 0.14), '#0284c7');
    g.addColorStop(1, '#0369a1');
    tracePoly(ctx, frontV, true);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = Math.max(0.75, 1.0 * pL.s);
    ctx.stroke();

    if (topLabel) {
      drawHoloText3D(ctx, topLabel, (x1 + x2) * 0.5, y - 18, { vz: vz - 2, font: '700 12px sans-serif', color: '#0369a1' });
    }
    if (botLabel) {
      drawHoloText3D(ctx, botLabel, (x1 + x2) * 0.5, y + 19, { vz: vz - 2, font: '700 12px sans-serif', color: '#0369a1' });
    }
    ctx.restore();
  }

  // 3D Parabolic Out-of-Plane Curved Dashed Electron-Transfer Trajectory (arcs forward in +z toward camera!)
  function evalTransferArc3D(x1, y1, cx, cy, x2, y2, u, peakLiftZ = -44) {
    const inv = 1 - u;
    return {
      x: inv * inv * x1 + 2 * inv * u * cx + u * u * x2,
      y: inv * inv * y1 + 2 * inv * u * cy + u * u * y2,
      z: -6 + peakLiftZ * Math.sin(Math.PI * u)
    };
  }

  function drawTexCurvedTransferArrow(ctx, x1, y1, cx, cy, x2, y2, alpha = 1, peakLiftZ = -44) {
    const segs = 24;
    const arcPts = [];
    const shadPts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p3 = evalTransferArc3D(x1, y1, cx, cy, x2, y2, u, peakLiftZ);
      arcPts.push(holoPt(p3.x, p3.y, p3.z));
      shadPts.push(holoPt(p3.x, p3.y + 2, 11));
    }
    const endPt = arcPts[segs];
    const prevPt = arcPts[segs - 2];
    const sc = endPt.s;

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Faint cast shadow curve on crystal plaque behind the 3D arch
    ctx.strokeStyle = 'rgba(219, 39, 119, 0.14)';
    ctx.lineWidth = Math.max(1.0, 1.8 * sc);
    ctx.setLineDash([4 * sc, 3.5 * sc]);
    tracePoly(ctx, shadPts, false);
    ctx.stroke();

    // 2. 3D magenta dashed transfer trajectory arching out toward viewer
    ctx.strokeStyle = TEX_DASH_PINK;
    ctx.fillStyle = TEX_DASH_PINK;
    ctx.lineWidth = Math.max(1.2, 1.85 * sc);
    ctx.setLineDash([4.5 * sc, 3.2 * sc]);
    tracePoly(ctx, arcPts, false);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. 3D projected tangent arrowhead at target slot
    const ang = Math.atan2(endPt.y - prevPt.y, endPt.x - prevPt.x);
    const hl = Math.max(6.5, 8.8 * sc);
    ctx.beginPath();
    ctx.moveTo(endPt.x, endPt.y);
    ctx.lineTo(endPt.x - hl * Math.cos(ang - 0.42), endPt.y - hl * Math.sin(ang - 0.42));
    ctx.lineTo(endPt.x - hl * Math.cos(ang + 0.42), endPt.y - hl * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Textbook 3D Holographic Atomic Electron Diagram (Aristo Ch. 5 & Ch. 7 Fig 7.2–7.5)
  function drawAtomTextbookDiagram(api, el) {
    const { ctx, w, h } = api;
    const zh = state.lang === 'zh';
    const holo = createHoloBoard3D(api);
    activeHolo = holo;

    try {
      const cx = 430;
      const cy = 222;
      const shells = el.shells;
      const nS = shells.length;
      const minR = nS >= 5 ? 36 : 44;
      const maxR = Math.min(144, 38 + nS * 27);
      const cardHalf = Math.max(154, maxR + 54);

      // 1. Floating 3D bevelled frosted crystal plaque framing the terraced 3D textbook diagram
      drawHoloPlaque3D(ctx, cx - cardHalf, 48, cx + cardHalf, 418, {
        vz: 26,
        thickness: 15,
        radius: 26,
        badge: zh ? 'ARISTO Ch. 5 · 3D 課本電子圖' : 'ARISTO Ch. 5 · 3D TEXTBOOK DIAGRAM'
      });

      // 2. Soft 3D central holographic core glow behind element symbol (NO opaque sphere!)
      drawHoloLensGlow3D(ctx, cx, cy, 34, 34, 'rgba(14, 165, 233, 0.18)', 6);

      // 3. Concentric Aristo cyan 3D torus shells stepped in 3D depth tiers (outer -> inner pops forward!)
      const shellStepZ = Math.min(13, 34 / Math.max(1, nS));
      shells.forEach((cnt, si) => {
        const r = nS === 1 ? 68 : minR + (si / (nS - 1)) * (maxR - minR);
        const tierVz = -6 - (nS - 1 - si) * shellStepZ;
        drawTexCircle(ctx, cx, cy, r, TEX_CYAN, si === nS - 1 ? 2.3 : 1.85, false, 1, tierVz);
        drawTexShellElectrons(ctx, cx, cy, r, cnt, 'dot', {
          isFirstShell: si === 0,
          eR: cnt > 8 ? 2.85 : 3.75,
          color: TEX_INK,
          singleDir: 'E',
          gap: cnt > 8 ? 3.5 : 4.8,
          vz: tierVz - 4
        });
      });

      // 4. Floating 3D embossed plain serif element symbol at exact centre (textbook standard!)
      drawTexSymbol(ctx, cx, cy, el.sym, nS >= 5 ? 21 : 27, TEX_INK, -13 - (nS - 1) * shellStepZ);

      // 5. 3D anchored atom caption & cyan electronic arrangement underneath (Fig 7.2–7.5)
      const lblY = cy + (nS === 1 ? 68 : maxR) + 24;
      drawHoloText3D(
        ctx,
        zh ? `${el.zh}原子 (${el.sym})` : `${el.en.toLowerCase()} atom (${el.sym})`,
        cx, lblY,
        { vz: -4, font: '700 13.5px sans-serif', color: '#334155' }
      );
      drawHoloText3D(
        ctx,
        shells.join(','),
        cx, lblY + 20,
        { vz: -6, font: '800 15.5px monospace', color: TEX_CYAN }
      );

      // 6. Clean top studio HUD header
      ctx.save();
      ctx.fillStyle = TEX_INK;
      ctx.font = '800 14.5px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        zh ? `📘 3D 課本標準電子圖 (Ch. 5 / Fig 7.2–7.5) · ${el.sym} (${el.zh})` : `📘 3D Textbook Electron Diagram (Ch. 5 / Fig 7.2–7.5) · ${el.sym} (${el.en})`,
        18, 25, w < 640 ? Math.max(160, w - 36) : Math.max(220, w * 0.54)
      );
      if (w >= 640) {
        ctx.fillStyle = '#0369a1';
        ctx.font = '700 12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(
          zh ? '圓心寫元素符號 · 電子按上／下／左／右成對排列 · 可拖曳 3D 傾斜' : 'Plain symbol at centre · N / S / E / W pairing · Drag to tilt in 3D',
          w - 18, 25, Math.max(180, w * 0.42)
        );
      }
      ctx.restore();
    } finally {
      activeHolo = null;
    }
  }

  // Scene 2: Aristo HKDSE Textbook Ionic Electron Transfer & Exam Electron Diagram (3D Holographic Edition)
  // (Matches Ch. 7 Fig 7.7, Fig 7.9 MgF₂, Fig 7.10 Li₂O, Fig 7.11, Ex 7.2, CP 7.3 & Q18!)
  function drawIonicTransferScene(api) {
    const { ctx, w, h, state: cam, drawCometTrail, drawGlowOrb } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const m = state.ionicMetal;
    const nm = state.ionicNonMetal;
    const pair = computeIonicPair(m, nm);
    const prog = state.ionicAnimOn
      ? smoothCycle(t - (state.ionicAnimStartT || 0), 9.0, 3.2)
      : state.ionicTransferProgress;
    const showAll = state.ionicShellMode === 'all';

    const holo = createHoloBoard3D(api);
    activeHolo = holo;

    try {
      const mChg = pair.cM === 1 ? '+' : `${pair.cM}+`;
      const nmChg = pair.cNM === 1 ? '−' : `${pair.cNM}−`;
      const mIonShells = m.shells.length > 1 ? m.shells.slice(0, -1) : [0];
      const nmIonShells = nm.shells.slice(0, -1).concat([8]);
      const prodAlpha = 0.30 + 0.70 * Math.min(1, Math.max(0, (prog - 0.15) / 0.85));

      // ---------- Floating 3D Bevelled Crystal Glass Plaques ----------
      drawHoloPlaque3D(ctx, 22, 60, 372, 424, {
        vz: 24,
        thickness: 14,
        radius: 20,
        badge: zh ? '反應前 · 不穩定原子 (UNSTABLE ATOMS)' : 'REACTANTS · UNSTABLE ATOMS'
      });
      drawHoloPlaque3D(ctx, 464, 60, 840, 424, {
        vz: 24,
        thickness: 14,
        radius: 20,
        alpha: prodAlpha,
        accent: 'rgba(2, 132, 199, 0.48)',
        badge: zh ? 'HKDSE 考試標準電子圖 · 穩定離子' : 'HKDSE EXAM ELECTRON DIAGRAM · STABLE IONS'
      });

      // =========================================================================
      // LEFT HALF: Individual Reactant Atoms + 3D Parabolic Transfer Arcs
      // =========================================================================
      const cy = 228;
      const maxSide = Math.max(pair.nM, pair.nNM);
      const rM = pair.nM === 1 ? 45 : (pair.nM === 2 ? 39 : 30.5);
      const rNM = pair.nNM === 1 ? 45 : (pair.nNM === 2 ? 39 : 30.5);
      const stepYM = pair.nM === 1 ? 0 : (pair.nM === 2 ? 114 : 84);
      const stepYNM = pair.nNM === 1 ? 0 : (pair.nNM === 2 ? 114 : 84);
      const mx = 120;
      const nmx = 296;

      const eSources = [];
      const eTargets = [];

      // Helper: draw concentric inner 3D shells inside a reactant atom when showAll === true
      const drawInnerReactantShells = (cx, y, outerR, shellsArr, kind) => {
        if (!showAll || shellsArr.length <= 1) return;
        const innerCount = shellsArr.length - 1;
        for (let si = 0; si < innerCount; si++) {
          const ir = outerR * (0.44 + (si / Math.max(1, innerCount)) * 0.34);
          const tierVz = -2 - (innerCount - si) * 3.2;
          drawTexCircle(ctx, cx, y, ir, TEX_CYAN, 1.45, false, 1, tierVz);
          drawTexShellElectrons(ctx, cx, y, ir, shellsArr[si], kind, {
            isFirstShell: si === 0,
            eR: maxSide === 3 ? 2.1 : 2.6,
            gap: maxSide === 3 ? 2.8 : 3.4,
            vz: tierVz - 2.5
          });
        }
      };

      // Draw ALL individual Metal atoms on the left column (e.g. 3 separate Na atoms for Na₃N!)
      const mOutDirs = pair.cM === 1 ? ['E'] : (pair.cM === 2 ? ['NE', 'SE'] : ['N', 'E', 'S']);
      for (let mi = 0; mi < pair.nM; mi++) {
        const my = cy + (mi - (pair.nM - 1) / 2) * stepYM;
        drawInnerReactantShells(mx, my, rM, m.shells, 'dot');
        drawTexCircle(ctx, mx, my, rM, TEX_CYAN, 2.0, false, 1 - prog * 0.25, -2);
        drawTexSymbol(ctx, mx, my, m.sym, maxSide === 3 ? 16 : 20, TEX_INK, -8);
        mOutDirs.forEach((d, k) => {
          const p = cardinalPos(mx, my, rM, d, 0, 1, 4.4);
          eSources.push({ x: p.x, y: p.y, mi, k });
        });
        if (mi === pair.nM - 1) {
          drawHoloText3D(ctx, m.shells.join(','), mx, my + rM + 17, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });
          drawHoloText3D(
            ctx,
            pair.nM > 1 ? `${pair.nM} × ${m.sym} ${zh ? '原子' : 'atoms'}` : `${m.sym} ${zh ? '原子' : 'atom'}`,
            mx, my + rM + 32,
            { vz: -4, font: '700 11px sans-serif', color: '#475569' }
          );
        }
      }

      // 3D floating plus sign between metal & non-metal columns
      drawTexSymbol(ctx, (mx + nmx) * 0.5, cy, '+', 20, '#334155', -8);

      // Helper: textbook cardinal layout for non-metal atom crosses (×) & vacant target slots
      const getNmCardinalLayout = (cx, y, r, cNM, gap) => {
        const crosses = [];
        const slots = [];
        const addPair = (d, k0, k1) => {
          const p0 = cardinalPos(cx, y, r, d, 0, 2, gap);
          const p1 = cardinalPos(cx, y, r, d, 1, 2, gap);
          if (k0 === 'x') crosses.push(p0); else slots.push(p0);
          if (k1 === 'x') crosses.push(p1); else slots.push(p1);
        };
        if (cNM === 1) {
          addPair('N', 'x', 'x');
          addPair('E', 'x', 'x');
          addPair('S', 'x', 'x');
          addPair('W', 'x', 'slot');
        } else if (cNM === 2) {
          addPair('N', 'x', 'x');
          addPair('S', 'x', 'x');
          addPair('W', 'x', 'slot');
          addPair('E', 'x', 'slot');
        } else {
          addPair('E', 'x', 'x');
          addPair('N', 'x', 'slot');
          addPair('W', 'x', 'slot');
          addPair('S', 'x', 'slot');
        }
        return { crosses, slots };
      };

      // Draw ALL individual Non-metal atoms on the middle-left column
      const gapNM = maxSide === 3 ? 3.5 : 4.4;
      const eRNM = maxSide === 3 ? 2.9 : 3.5;
      for (let ni = 0; ni < pair.nNM; ni++) {
        const ny = cy + (ni - (pair.nNM - 1) / 2) * stepYNM;
        drawInnerReactantShells(nmx, ny, rNM, nm.shells, 'cross');
        drawTexCircle(ctx, nmx, ny, rNM, TEX_CYAN, 2.0, false, 1, -2);
        drawTexSymbol(ctx, nmx, ny, nm.sym, maxSide === 3 ? 16 : 20, TEX_INK, -8);
        const lay = getNmCardinalLayout(nmx, ny, rNM, pair.cNM, gapNM);
        lay.crosses.forEach(p => drawTexCross(ctx, p.x, p.y, eRNM, TEX_INK, 1.8, null, -6));
        lay.slots.forEach((p, k) => {
          eTargets.push({ x: p.x, y: p.y, ni, k });
          // Faint 3D dashed magenta vacant-slot indicator while electron is still transferring
          if (prog < 0.92) {
            drawTexCircle(ctx, p.x, p.y, eRNM + 2.3, `rgba(219, 39, 119, ${+(0.58 * (1 - prog * 0.85)).toFixed(3)})`, 1.2, true, 1, -5);
          }
        });
        if (ni === pair.nNM - 1) {
          drawHoloText3D(ctx, nm.shells.join(','), nmx, ny + rNM + 17, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });
          drawHoloText3D(
            ctx,
            pair.nNM > 1 ? `${pair.nNM} × ${nm.sym} ${zh ? '原子' : 'atoms'}` : `${nm.sym} ${zh ? '原子' : 'atom'}`,
            nmx, ny + rNM + 32,
            { vz: -4, font: '700 11px sans-serif', color: '#475569' }
          );
        }
      }

      // 1-to-1 3D Parabolic Transfer Arches + Volumetric Comet Trail + 3D Pearl Dots (•)
      const totalE = Math.min(eSources.length, eTargets.length);
      for (let e = 0; e < totalE; e++) {
        const s = eSources[e];
        const d = eTargets[e];
        const midX = (s.x + d.x) * 0.5;
        const lift = (Math.abs(d.y - s.y) < 18 ? (e % 2 === 0 ? -42 : 42) : (s.y > d.y ? -32 : 32));
        const ctrlY = (s.y + d.y) * 0.5 + lift;
        const peakZ = -68 - (e % 2) * 14;

        drawTexCurvedTransferArrow(ctx, s.x, s.y, midX, ctrlY, d.x, d.y, 0.86, peakZ);

        const p3 = evalTransferArc3D(s.x, s.y, midX, ctrlY, d.x, d.y, prog, peakZ);
        const isMoving = prog > 0.03 && prog < 0.96;

        if (isMoving) {
          const trailPts = [];
          const u0 = Math.max(0, prog - 0.22);
          for (let ti = 0; ti <= 9; ti++) {
            const tu = u0 + (prog - u0) * (ti / 9);
            const tp3 = evalTransferArc3D(s.x, s.y, midX, ctrlY, d.x, d.y, tu, peakZ);
            trailPts.push(holoPt(tp3.x, tp3.y, tp3.z));
          }
          const headScr = trailPts[trailPts.length - 1];
          if (typeof drawCometTrail === 'function') drawCometTrail(trailPts, '#ec4899', 4.2 * headScr.s);
          if (typeof drawGlowOrb === 'function') drawGlowOrb(headScr.x, headScr.y, 13 * headScr.s, '#f43f5e', 0.48);
        }

        drawTexDot(
          ctx, p3.x, p3.y, eRNM + (isMoving ? 0.9 : 0.1),
          isMoving ? TEX_DASH_PINK : TEX_INK,
          isMoving ? 'rgba(219, 39, 119, 0.24)' : null,
          isMoving ? p3.z : -6
        );
      }

      // =========================================================================
      // CENTER: 3D Extruded Sapphire-Cyan Prism Reaction Arrow ("electron transfer")
      // =========================================================================
      drawTexReactionArrow(ctx, 382, 454, cy, zh ? '電子' : 'electron', zh ? '轉移' : 'transfer', -14);

      // =========================================================================
      // RIGHT HALF: Exact HKDSE Textbook Product Ionic Compound Electron Diagram
      // (Fig 7.11, Ex 7.2, CP 7.3, Ex 7.3 — Multiplier BEFORE [, Charge Top-Right)
      // =========================================================================
      const brH = 60;
      const catHalfW = showAll ? 56 : 38;
      const anHalfW = 58;
      const catCx = showAll ? 562 : 550;
      const anCx = showAll ? 732 : 718;

      ctx.save();
      ctx.globalAlpha = prodAlpha;

      // 1. Cation Bracket: e.g. [ Na ]⁺, 3 [ Na ]⁺, [ Mg ]²⁺, 2 [ Al ]³⁺
      drawTexBracket(
        ctx,
        catCx - catHalfW, cy - brH,
        catCx + catHalfW, cy + brH,
        pair.nM > 1 ? pair.nM : '',
        mChg,
        1,
        TEX_INK,
        -11
      );
      if (showAll) {
        // Fig 7.7 / Note 8: Draw remaining occupied inner shells inside cation bracket
        const nS = mIonShells.length;
        mIonShells.forEach((cnt, si) => {
          if (cnt <= 0) return;
          const r = nS === 1 ? 38 : 22 + (si / (nS - 1)) * 22;
          const tierVz = -3 - (nS - 1 - si) * 4.5;
          drawTexCircle(ctx, catCx, cy, r, TEX_CYAN, 1.85, false, 1, tierVz);
          drawTexShellElectrons(ctx, catCx, cy, r, cnt, 'dot', {
            isFirstShell: si === 0,
            eR: 3.1,
            gap: 4.1,
            vz: tierVz - 3
          });
        });
        drawTexSymbol(ctx, catCx, cy, m.sym, 18, TEX_INK, -12);
      } else {
        // Textbook Outermost-Shell-Only Exam Standard (Fig 7.11 / Ex 7.2 / CP 7.3 / Q14):
        // Plain symbol inside 3D square brackets — NO circle and NO inner dots!
        drawHoloLensGlow3D(ctx, catCx, cy, 24, 24, 'rgba(56, 189, 248, 0.16)', 2);
        drawTexSymbol(ctx, catCx, cy, m.sym, 23, TEX_INK, -10);
      }
      drawHoloText3D(ctx, mIonShells.join(','), catCx, cy + brH + 18, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });
      drawHoloText3D(ctx, pair.mIon, catCx, cy + brH + 34, { vz: -4, font: '700 11.5px sans-serif', color: '#475569' });

      // 2. Anion Bracket: e.g. [ Cl ]⁻, 2 [ F ]⁻, [ O ]²⁻, 3 [ O ]²⁻, [ N ]³⁻
      drawTexBracket(
        ctx,
        anCx - anHalfW, cy - brH,
        anCx + anHalfW, cy + brH,
        pair.nNM > 1 ? pair.nNM : '',
        nmChg,
        1,
        TEX_INK,
        -11
      );
      const rAn = 43;
      if (showAll && nmIonShells.length > 1) {
        const innerN = nmIonShells.length - 1;
        for (let si = 0; si < innerN; si++) {
          const ir = rAn * (0.44 + (si / Math.max(1, innerN)) * 0.34);
          const tierVz = -3 - (innerN - si) * 3.8;
          drawTexCircle(ctx, anCx, cy, ir, TEX_CYAN, 1.5, false, 1, tierVz);
          drawTexShellElectrons(ctx, anCx, cy, ir, nmIonShells[si], 'cross', {
            isFirstShell: si === 0,
            eR: 2.6,
            gap: 3.5,
            vz: tierVz - 2.5
          });
        }
      }
      drawHoloLensGlow3D(ctx, anCx, cy, 34, 34, 'rgba(14, 165, 233, 0.13)', 3);
      drawTexCircle(ctx, anCx, cy, rAn, TEX_CYAN, 2.1, false, 1, -3);
      drawTexSymbol(ctx, anCx, cy, nm.sym, 20, TEX_INK, -11);
      // Exact 4 cardinal pairs (× from non-metal + • transferred from metal!)
      const anLay = getNmCardinalLayout(anCx, cy, rAn, pair.cNM, 4.6);
      anLay.crosses.forEach(p => drawTexCross(ctx, p.x, p.y, 3.7, TEX_INK, 1.9, null, -7));
      anLay.slots.forEach(p => drawTexDot(ctx, p.x, p.y, 3.7, TEX_INK, prog > 0.85 ? 'rgba(219, 39, 119, 0.18)' : null, -7));

      drawHoloText3D(ctx, nmIonShells.join(','), anCx, cy + brH + 18, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });
      drawHoloText3D(ctx, pair.nmIon, anCx, cy + brH + 34, { vz: -4, font: '700 11.5px sans-serif', color: '#475569' });

      ctx.restore();

      // 3D anchored bottom captions on each crystal plaque
      drawHoloText3D(ctx, zh ? '(不穩定原子 · 反應前)' : '(unstable atoms)', 197, 408, { vz: -3, font: '700 11.5px sans-serif', color: '#64748b' });
      drawHoloText3D(
        ctx,
        zh ? `(穩定離子 · ${pair.nM > 1 ? pair.nM + ' ' : ''}[${m.sym}]${mChg} ${pair.nNM > 1 ? pair.nNM + ' ' : ''}[${nm.sym}]${nmChg})`
          : '(stable ions · HKDSE Exam Electron Diagram)',
        652, 408,
        { vz: -3, font: '700 11.5px sans-serif', color: '#0369a1' }
      );

      // ---------- Top Studio HUD Header ----------
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = TEX_INK;
      ctx.font = '800 15.5px sans-serif';
      ctx.fillText(
        zh
          ? `${pair.formula} 3D 課本離子鍵電子圖（${pair.nM} 個 ${m.sym} 各轉移 ${pair.cM} e⁻ → 共轉移 ${pair.nM * pair.cM} e⁻）`
          : `${pair.formula}  ·  3D Textbook Electron Diagram (${pair.nM} ${m.sym} × ${pair.cM} e⁻ → ${pair.nM * pair.cM} e⁻ transferred)`,
        w * 0.5, 22, Math.max(180, w - 32)
      );
      ctx.fillStyle = '#0369a1';
      ctx.font = '700 11.8px sans-serif';
      ctx.fillText(
        showAll
          ? (zh ? '顯示全部電子層 (課本 Fig 7.7 模式) · 切換下方按鈕可轉為「僅顯示最外電子層」' : 'Showing ALL electron shells (Fig 7.7) · Toggle below for Outermost Shells Only')
          : (zh ? '僅顯示最外電子層 (HKDSE 考試標準 · Fig 7.11 / Ex 7.2：陽離子括號內不畫圓圈)' : 'Showing outermost shells only (HKDSE Exam Standard · Fig 7.11 / Ex 7.2)'),
        w * 0.5, 40, Math.max(180, w - 32)
      );
      ctx.restore();
    } finally {
      activeHolo = null;
    }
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
      const p = { x: Math.cos(a) * ringR - 22, y: -12, z: Math.sin(a) * ringR * 0.75, isCat: true };
      centers.push(p);
      addIonCluster(p.x, p.y, p.z, true, cat);
    }
    for (let i = 0; i < res.nA; i++) {
      const a = -Math.PI * 0.5 + ((i + 0.5) / res.nA) * Math.PI * 0.9;
      const p = { x: Math.cos(a) * ringR + 22, y: -12, z: Math.sin(a) * ringR * 0.75, isCat: false };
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

  // Scene 3A: Aristo HKDSE Textbook Covalent & Dative Covalent Electron Diagrams (3D Holographic Edition)
  // (Matches Ch. 8 Fig 8.2, 8.4–8.7, Tables 8.1 & 8.3, Fig 8.8 NH₄⁺, Fig 8.9 H₃O⁺ & Ex 8.2 BF₄⁻!)
  function drawCovalentScene(api) {
    const { ctx, w, h, state: cam } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const m = COV_MOLS[state.covMolKey];
    const dProg = m.dative
      ? (state.dativeAnimOn ? smoothCycle(t - (state.dativeAnimStartT || 0), 9.0, 3.2) : state.dativeProgress)
      : 1;
    const eP = dProg < 0.5 ? 2 * dProg * dProg : 1 - Math.pow(-2 * dProg + 2, 2) / 2;
    const cProg = !m.dative
      ? (state.covAnimOn ? smoothCycle(t - (state.covAnimStartT || 0), 9.0, 3.4) : state.covProgress)
      : 1;
    const cE = cProg < 0.5 ? 2 * cProg * cProg : 1 - Math.pow(-2 * cProg + 2, 2) / 2;

    const holo = createHoloBoard3D(api);
    activeHolo = holo;

    try {
      const cy = m.dative ? 186 : 226;

      // ---------- Floating 3D Bevelled Crystal Glass Plaques ----------
      const cardBot = m.dative ? 306 : 420;
      drawHoloPlaque3D(ctx, 22, 60, 370, cardBot, {
        vz: 24,
        thickness: 14,
        radius: 20,
        badge: m.dative
          ? (zh ? '反應前 · 孤對供體 + 空位受體' : 'REACTANTS · LONE-PAIR DONOR + ACCEPTOR')
          : (zh ? '反應前 · 未成鍵原子' : 'REACTANT ATOMS · BEFORE SHARING')
      });
      drawHoloPlaque3D(ctx, 462, 60, 840, cardBot, {
        vz: 24,
        thickness: 14,
        radius: 20,
        accent: m.dative ? 'rgba(220, 38, 38, 0.38)' : 'rgba(2, 132, 199, 0.48)',
        badge: m.dative
          ? (zh ? 'HKDSE 重疊圓電子圖 · 配位共價離子' : 'HKDSE VENN ELECTRON DIAGRAM · DATIVE ION')
          : (zh ? 'HKDSE 重疊圓電子圖 · 共價分子' : 'HKDSE VENN ELECTRON DIAGRAM · MOLECULE')
      });
      if (m.dative) {
        drawHoloPlaque3D(ctx, 118, 316, 840, 424, {
          vz: 20,
          thickness: 11,
          radius: 15,
          accent: 'rgba(220, 38, 38, 0.32)'
        });
      }

      // 3D Projected Line Helper (for textbook callout pointers & bottom structural formula bonds)
      const drawHoloSeg3D = (ax, ay, bx, by, col = TEX_INK, lw = 1.8, vz = -6, arrowEnd = false) => {
        const p1 = holoPt(ax, ay, vz);
        const p2 = holoPt(bx, by, vz);
        ctx.save();
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = Math.max(1.1, lw * p1.s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        if (arrowEnd) {
          const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          const hl = Math.max(5.5, 7.5 * p2.s);
          ctx.beginPath();
          ctx.moveTo(p2.x, p2.y);
          ctx.lineTo(p2.x - hl * Math.cos(ang - 0.48), p2.y - hl * Math.sin(ang - 0.48));
          ctx.lineTo(p2.x - hl * Math.cos(ang + 0.48), p2.y - hl * Math.sin(ang + 0.48));
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };

      // Helper: draw 1, 2, or 3 shared electron pairs neatly inside a glowing 3D Venn overlap lens
      const drawSharedLens = (lx, ly, orient, k1, k2, order = 1, eR = 3.5, col1 = TEX_INK, col2 = TEX_INK, glow = null) => {
        const isDativeLens = col1 === '#dc2626' || col2 === '#dc2626';
        drawHoloLensGlow3D(
          ctx, lx, ly,
          orient === 'H' ? 16 : 22,
          orient === 'H' ? (order === 3 ? 28 : 22) : 16,
          isDativeLens ? 'rgba(244, 63, 94, 0.28)' : 'rgba(56, 189, 248, 0.25)',
          -1
        );
        if (order === 1) {
          if (orient === 'H') {
            drawTexElec(ctx, lx, ly - 5.2, k1, eR, col1, glow, -8);
            drawTexElec(ctx, lx, ly + 5.2, k2, eR, col2, glow, -8);
          } else {
            drawTexElec(ctx, lx - 5.2, ly, k1, eR, col1, glow, -8);
            drawTexElec(ctx, lx + 5.2, ly, k2, eR, col2, glow, -8);
          }
        } else if (order === 2) {
          [-5.6, 5.6].forEach(dy => {
            drawTexElec(ctx, lx - 4.8, ly + dy, k1, eR, col1, glow, -8);
            drawTexElec(ctx, lx + 4.8, ly + dy, k2, eR, col2, glow, -8);
          });
        } else {
          [-10.2, 0, 10.2].forEach(dy => {
            drawTexElec(ctx, lx - 4.8, ly + dy, k1, eR - 0.2, col1, glow, -8);
            drawTexElec(ctx, lx + 4.8, ly + dy, k2, eR - 0.2, col2, glow, -8);
          });
        }
      };

      // Helper: draw a lone pair (2 identical 3D electrons) astride circle rim at compass direction
      const drawLP = (cx, cy, r, dir, kind, eR = 3.5, gap = 4.6, color = TEX_INK, glow = null, vz = -7) => {
        const p0 = cardinalPos(cx, cy, r, dir, 0, 2, gap);
        const p1 = cardinalPos(cx, cy, r, dir, 1, 2, gap);
        drawTexElec(ctx, p0.x, p0.y, kind, eR, color, glow, vz);
        drawTexElec(ctx, p1.x, p1.y, kind, eR, color, glow, vz);
      };

      // Helper: draw a single unpaired 3D electron on reactant circle rim
      const drawSingle = (cx, cy, r, dir, kind, eR = 3.5, color = TEX_INK, vz = -7) => {
        const p = cardinalPos(cx, cy, r, dir, 0, 1, 4.5);
        drawTexElec(ctx, p.x, p.y, kind, eR, color, null, vz);
      };

      // Helper: animate 1, 2, or 3 shared electron pairs moving from each atom's rim into the 3D Venn overlap lens
      const drawAnimatedSharedPair = (ax, ay, bx, by, lx, ly, orient, k1, k2, order = 1, eR = 3.5, p = 1, glowCol = 'rgba(56, 189, 248, 0.25)') => {
        const clamped = Math.max(0, Math.min(1, p));
        const lensAlpha = clamped > 0.25 ? Math.min(1, (clamped - 0.25) / 0.75) : 0;
        if (lensAlpha > 0.02) {
          drawHoloLensGlow3D(
            ctx, lx, ly,
            orient === 'H' ? 16 : 22,
            orient === 'H' ? (order === 3 ? 28 : 22) : 16,
            `rgba(56, 189, 248, ${(0.25 * lensAlpha).toFixed(3)})`,
            -1
          );
        }
        if (clamped > 0.04 && clamped < 0.86) {
          const pA = holoPt(ax, ay, -6);
          const pB = holoPt(bx, by, -6);
          ctx.save();
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.58)';
          ctx.lineWidth = Math.max(1.1, 1.5 * pA.s);
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
          ctx.restore();
        }
        const vzLift = -8 - Math.sin(clamped * Math.PI) * 10;
        const shareGlow = clamped < 0.94 ? glowCol : null;
        const lerp = (u, v) => u + (v - u) * clamped;
        if (order === 1) {
          if (orient === 'H') {
            drawTexElec(ctx, lerp(ax, lx), lerp(ay, ly - 5.2), k1, eR, TEX_INK, shareGlow, vzLift);
            drawTexElec(ctx, lerp(bx, lx), lerp(by, ly + 5.2), k2, eR, TEX_INK, shareGlow, vzLift);
          } else {
            drawTexElec(ctx, lerp(ax, lx - 5.2), lerp(ay, ly), k1, eR, TEX_INK, shareGlow, vzLift);
            drawTexElec(ctx, lerp(bx, lx + 5.2), lerp(by, ly), k2, eR, TEX_INK, shareGlow, vzLift);
          }
        } else if (order === 2) {
          [-5.6, 5.6].forEach(dy => {
            drawTexElec(ctx, lerp(ax, lx - 4.8), lerp(ay + dy, ly + dy), k1, eR, TEX_INK, shareGlow, vzLift);
            drawTexElec(ctx, lerp(bx, lx + 4.8), lerp(by + dy, ly + dy), k2, eR, TEX_INK, shareGlow, vzLift);
          });
        } else {
          [-10.2, 0, 10.2].forEach(dy => {
            drawTexElec(ctx, lerp(ax, lx - 4.8), lerp(ay + dy, ly + dy), k1, eR - 0.2, TEX_INK, shareGlow, vzLift);
            drawTexElec(ctx, lerp(bx, lx + 4.8), lerp(by + dy, ly + dy), k2, eR - 0.2, TEX_INK, shareGlow, vzLift);
          });
        }
      };

      // Helper: draw an overlapping-circle 3D polyatomic unit (reused for both reactants & products!)
      const drawOverlapUnit = (cx, cy, rC, rSat, centerSym, satSpecs, centerLPs, centerKind, opts = {}) => {
        const { eR = 3.4, gap = 4.4, symSize = 19, satSymSize = 16, baseVz = -3, anim = null } = opts;
        const pAnim = anim ? Math.max(0, Math.min(1, anim.p)) : 1;
        const extraDist = anim ? (anim.extra || 0) * (1 - pAnim) : 0;
        const resolvedSats = satSpecs.map(s => {
          const dx = s.x - cx;
          const dy = s.y - cy;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const sx = s.x + ux * extraDist;
          const sy = s.y + uy * extraDist;
          return { ...s, sx, sy, ux, uy, sr: s.r || rSat };
        });

        // 1. Draw all 3D cyan torus circles first so overlap lenses stay crisp
        drawTexCircle(ctx, cx, cy, rC, TEX_CYAN, 2.05, false, 1, baseVz);
        resolvedSats.forEach(s => {
          const svz = s.vz !== undefined ? s.vz : baseVz - 1;
          if (s.drawCircle !== false) {
            drawTexCircle(ctx, s.sx, s.sy, s.sr, TEX_CYAN, 2.05, false, s.circleAlpha !== undefined ? s.circleAlpha : 1, svz);
          }
        });
        // 2. Floating 3D embossed plain serif element symbols
        drawTexSymbol(ctx, cx, cy, centerSym, symSize, TEX_INK, baseVz - 7);
        resolvedSats.forEach(s => {
          const svz = s.vz !== undefined ? s.vz : baseVz - 1;
          drawTexSymbol(ctx, s.sx, s.sy, s.sym, satSymSize, TEX_INK, svz - 6);
        });
        // 3. Center lone pairs
        centerLPs.forEach(lp => drawLP(cx, cy, rC, lp.dir, lp.kind || centerKind, eR, gap, lp.color || TEX_INK, lp.glow || null, baseVz - 4));
        // 4. Shared pairs in each 3D overlap lens + outer lone pairs on each satellite
        resolvedSats.forEach(s => {
          const svz = s.vz !== undefined ? s.vz : baseVz - 1;
          if (s.lens) {
            if (anim) {
              const cRimX = cx + s.ux * rC;
              const cRimY = cy + s.uy * rC;
              const sRimX = s.sx - s.ux * s.sr;
              const sRimY = s.sy - s.uy * s.sr;
              const k1IsCenter = s.lens.k1 === centerKind;
              const ax = k1IsCenter ? cRimX : sRimX;
              const ay = k1IsCenter ? cRimY : sRimY;
              const bx = k1IsCenter ? sRimX : cRimX;
              const by = k1IsCenter ? sRimY : cRimY;
              drawAnimatedSharedPair(ax, ay, bx, by, s.lens.x, s.lens.y, s.lens.orient, s.lens.k1, s.lens.k2, s.lens.order || 1, eR, pAnim);
            } else {
              drawSharedLens(s.lens.x, s.lens.y, s.lens.orient, s.lens.k1, s.lens.k2, s.lens.order || 1, eR, s.lens.c1 || TEX_INK, s.lens.c2 || TEX_INK, s.lens.glow || null);
            }
          }
          (s.lps || []).forEach(d => drawLP(s.sx, s.sy, s.sr, d, s.kind || 'dot', eR, gap, TEX_INK, null, svz - 4));
        });
      };

      // =========================================================================
      // CASE 1: DIATOMIC COVALENT MOLECULES (H₂, Cl₂, HCl, O₂, N₂ — Fig 8.2–8.7)
      // =========================================================================
      if (m.atoms.length === 2) {
        const aL = m.atoms[0], aR = m.atoms[1];
        const isLH = aL === 'H', isRH = aR === 'H';
        const r1L = isLH ? 30 : 44, r1R = isRH ? 30 : 44;
        const lx1 = 118, lx2 = 282;

        // Left Reactants
        drawTexCircle(ctx, lx1, cy, r1L, TEX_CYAN, 2.0, false, 1, -3);
        drawTexSymbol(ctx, lx1, cy, aL, isLH ? 18 : 21, TEX_INK, -9);
        drawTexSymbol(ctx, (lx1 + lx2) * 0.5, cy, '+', 20, '#334155', -8);
        drawTexCircle(ctx, lx2, cy, r1R, TEX_CYAN, 2.0, false, 1, -3);
        drawTexSymbol(ctx, lx2, cy, aR, isRH ? 18 : 21, TEX_INK, -9);

        if (m.formula === 'H₂') {
          drawSingle(lx1, cy, r1L, 'E', 'dot');
          drawSingle(lx2, cy, r1R, 'W', 'cross');
        } else if (m.formula === 'HCl') {
          drawSingle(lx1, cy, r1L, 'E', 'dot');
          ['N', 'E', 'S'].forEach(d => drawLP(lx2, cy, r1R, d, 'cross'));
          drawSingle(lx2, cy, r1R, 'W', 'cross');
        } else if (m.formula === 'Cl₂') {
          ['N', 'W', 'S'].forEach(d => drawLP(lx1, cy, r1L, d, 'dot'));
          drawSingle(lx1, cy, r1L, 'E', 'dot');
          ['N', 'E', 'S'].forEach(d => drawLP(lx2, cy, r1R, d, 'cross'));
          drawSingle(lx2, cy, r1R, 'W', 'cross');
        } else if (m.formula === 'O₂') {
          ['N', 'S'].forEach(d => drawLP(lx1, cy, r1L, d, 'dot'));
          drawLP(lx1, cy, r1L, 'E', 'dot');
          ['N', 'S'].forEach(d => drawLP(lx2, cy, r1R, d, 'cross'));
          drawLP(lx2, cy, r1R, 'W', 'cross');
        } else if (m.formula === 'N₂') {
          drawLP(lx1, cy, r1L, 'W', 'dot');
          ['N', 'E', 'S'].forEach(d => drawSingle(lx1, cy, r1L, d, 'dot'));
          drawLP(lx2, cy, r1R, 'E', 'cross');
          ['N', 'W', 'S'].forEach(d => drawSingle(lx2, cy, r1R, d, 'cross'));
        }

        const arrCfg = { H: '1', Cl: '2,8,7', O: '2,6', N: '2,5' };
        const prodCfg = { H: '2', Cl: '2,8,8', O: '2,8', N: '2,8' };
        drawHoloText3D(ctx, arrCfg[aL] || '', lx1, cy + r1L + 20, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });
        drawHoloText3D(ctx, arrCfg[aR] || '', lx2, cy + r1R + 20, { vz: -5, font: '800 12.5px monospace', color: TEX_CYAN });

        // Center 3D extruded sapphire prism reaction arrow
        drawTexReactionArrow(ctx, 378, 454, cy, zh ? '電子' : 'electron', zh ? '共用' : 'sharing', -14);

        // Right Product: Exact Venn Overlapping 3D Cyan Torus Circles with Animated Electron Sharing (Fig 8.2, 8.4–8.7)
        const r2L = isLH ? 38 : 56, r2R = isRH ? 38 : 56;
        const overlap = m.bonds === 3 ? 28 : (m.bonds === 2 ? 25 : 22);
        const dist = r2L + r2R - overlap;
        const rx1 = 648 - dist * (r2R / (r2L + r2R));
        const rx2 = rx1 + dist;
        const lensX = rx1 + r2L - overlap * 0.5;
        const sepExtra = 32 * (1 - cE);
        const rx1Cur = rx1 - sepExtra;
        const rx2Cur = rx2 + sepExtra;

        drawTexCircle(ctx, rx1Cur, cy, r2L, TEX_CYAN, 2.25, false, 1, -3);
        drawTexCircle(ctx, rx2Cur, cy, r2R, TEX_CYAN, 2.25, false, 1, -4);
        drawTexSymbol(ctx, rx1Cur - 6 * cE, cy, aL, isLH ? 20 : 24, TEX_INK, -10);
        drawTexSymbol(ctx, rx2Cur + 6 * cE, cy, aR, isRH ? 20 : 24, TEX_INK, -11);
        drawAnimatedSharedPair(rx1Cur + r2L, cy, rx2Cur - r2R, cy, lensX, cy, 'H', 'dot', 'cross', m.bonds, 3.8, cE);

        const lpL = m.lpSide ? m.lpSide[0] : 0;
        const lpR = m.lpSide ? m.lpSide[1] : 0;
        const lpDirsL = lpL === 3 ? ['N', 'W', 'S'] : (lpL === 2 ? ['N', 'S'] : (lpL === 1 ? ['W'] : []));
        const lpDirsR = lpR === 3 ? ['N', 'E', 'S'] : (lpR === 2 ? ['N', 'S'] : (lpR === 1 ? ['E'] : []));
        lpDirsL.forEach(d => drawLP(rx1Cur, cy, r2L, d, 'dot', 3.7, 4.9, TEX_INK, null, -7));
        lpDirsR.forEach(d => drawLP(rx2Cur, cy, r2R, d, 'cross', 3.7, 4.9, TEX_INK, null, -8));

        const showProdCfg = cE >= 0.72;
        drawHoloText3D(ctx, (showProdCfg ? prodCfg[aL] : arrCfg[aL]) || '', rx1Cur - 4 * cE, cy + Math.max(r2L, r2R) + 22, { vz: -5, font: '800 13px monospace', color: TEX_CYAN });
        drawHoloText3D(ctx, (showProdCfg ? prodCfg[aR] : arrCfg[aR]) || '', rx2Cur + 4 * cE, cy + Math.max(r2L, r2R) + 22, { vz: -5, font: '800 13px monospace', color: TEX_CYAN });

        // 3D anchored textbook callout annotations (bond pair & lone pair, matching Fig 8.4–8.7)
        if (cE >= 0.65) {
          const bondTypeLbl = m.bonds === 1
            ? (zh ? '1 對鍵合電子對 (單共價鍵)' : '1 bond pair (single covalent bond)')
            : m.bonds === 2
              ? (zh ? '2 對鍵合電子對 (雙共價鍵)' : '2 bond pairs (double covalent bond)')
              : (zh ? '3 對鍵合電子對 (三共價鍵)' : '3 bond pairs (triple covalent bond)');
          drawHoloText3D(ctx, bondTypeLbl, lensX, cy - Math.max(r2L, r2R) - 24, { vz: -9, font: '700 11.8px sans-serif', color: '#db2777' });
          drawHoloSeg3D(lensX, cy - Math.max(r2L, r2R) - 15, lensX, cy - 18, '#db2777', 1.4, -8);
          if (lpR > 0) {
            drawHoloText3D(ctx, zh ? '← 孤電子對' : '← lone pair', rx2Cur + r2R + 10, cy + 2, { vz: -8, font: '700 11.5px sans-serif', color: '#db2777', align: 'left' });
          }
        }

        drawHoloText3D(ctx, zh ? `${aL} 原子 + ${aR} 原子` : `${aL} atom + ${aR} atom`, 196, 404, { vz: -3, font: '700 11.5px sans-serif', color: '#64748b' });
        drawHoloText3D(
          ctx,
          zh ? '⊕ 原子核 ← (−) 共用電子 → ⊕ 原子核（方向性靜電引力）' : '⊕ Nucleus ← (−) Shared e⁻ → ⊕ Nucleus (Directional electrostatic attraction)',
          650, 384,
          { vz: -5, font: '700 11px sans-serif', color: '#0f766e' }
        );
        drawHoloText3D(ctx, zh ? `1 個 ${m.formula} 分子 · 結構式：${m.structFormula}` : `1 ${m.formula} molecule · Structural: ${m.structFormula}`, 650, 404, { vz: -3, font: '700 12px sans-serif', color: '#0369a1' });
      }

      // =========================================================================
      // CASE 2: POLYATOMIC COVALENT MOLECULES (H₂O, NH₃, CH₄, CCl₄, CO₂ — Table 8.3)
      // =========================================================================
      else if (!m.dative) {
        const lxC = 196;
        const rxC = 654;

        // Center 3D extruded sapphire prism reaction arrow
        drawTexReactionArrow(ctx, 378, 454, cy, zh ? '電子' : 'electron', zh ? '共用' : 'sharing', -14);

        if (m.formula === 'H₂O') {
          const rO = 38, rH = 26;
          drawTexCircle(ctx, lxC - 86, cy, rH, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC - 86, cy, 'H', 16, TEX_INK, -9); drawSingle(lxC - 86, cy, rH, 'E', 'dot', 3.3);
          drawTexCircle(ctx, lxC, cy, rO, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC, cy, 'O', 19, TEX_INK, -9);
          ['N', 'S'].forEach(d => drawLP(lxC, cy, rO, d, 'cross', 3.3, 4.2));
          ['W', 'E'].forEach(d => drawSingle(lxC, cy, rO, d, 'cross', 3.3));
          drawTexCircle(ctx, lxC + 86, cy, rH, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC + 86, cy, 'H', 16, TEX_INK, -9); drawSingle(lxC + 86, cy, rH, 'W', 'dot', 3.3);

          const rOC = 54, rHC = 38, dHO = 72;
          drawOverlapUnit(rxC, cy, rOC, rHC, 'O', [
            { x: rxC - dHO, y: cy, sym: 'H', lens: { x: rxC - 44, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxC + dHO, y: cy, sym: 'H', lens: { x: rxC + 44, y: cy, orient: 'H', k1: 'cross', k2: 'dot' } }
          ], [{ dir: 'N' }, { dir: 'S' }], 'cross', { eR: 3.7, gap: 4.8, symSize: 23, satSymSize: 18, anim: { p: cE, extra: 34 } });
        } else if (m.formula === 'NH₃') {
          const rN = 36, rH = 24, cyN = cy - 16;
          drawTexCircle(ctx, lxC, cyN, rN, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC, cyN, 'N', 19, TEX_INK, -9);
          drawLP(lxC, cyN, rN, 'N', 'cross', 3.2, 4.1);
          ['W', 'E', 'S'].forEach(d => drawSingle(lxC, cyN, rN, d, 'cross', 3.2));
          drawTexCircle(ctx, lxC - 82, cyN, rH, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC - 82, cyN, 'H', 15, TEX_INK, -9); drawSingle(lxC - 82, cyN, rH, 'E', 'dot', 3.2);
          drawTexCircle(ctx, lxC + 82, cyN, rH, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC + 82, cyN, 'H', 15, TEX_INK, -9); drawSingle(lxC + 82, cyN, rH, 'W', 'dot', 3.2);
          drawTexCircle(ctx, lxC, cyN + 82, rH, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC, cyN + 82, 'H', 15, TEX_INK, -9); drawSingle(lxC, cyN + 82, rH, 'N', 'dot', 3.2);

          const rNC = 52, rHC = 36, dHN = 69, cyR = cy - 16;
          drawOverlapUnit(rxC, cyR, rNC, rHC, 'N', [
            { x: rxC - dHN, y: cyR, sym: 'H', lens: { x: rxC - 42, y: cyR, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxC + dHN, y: cyR, sym: 'H', lens: { x: rxC + 42, y: cyR, orient: 'H', k1: 'cross', k2: 'dot' } },
            { x: rxC, y: cyR + dHN, sym: 'H', lens: { x: rxC, y: cyR + 42, orient: 'V', k1: 'dot', k2: 'cross' } }
          ], [{ dir: 'N' }], 'cross', { eR: 3.7, gap: 4.8, symSize: 22, satSymSize: 18, anim: { p: cE, extra: 32 } });
        } else if (m.formula === 'CH₄') {
          const rC = 32, rH = 22, sep = 72;
          drawTexCircle(ctx, lxC, cy, rC, TEX_CYAN, 1.85, false, 1, -3); drawTexSymbol(ctx, lxC, cy, 'C', 18, TEX_INK, -9);
          ['N', 'S', 'W', 'E'].forEach(d => drawSingle(lxC, cy, rC, d, 'cross', 3.1));
          [[0, -sep, 'S'], [0, sep, 'N'], [-sep, 0, 'E'], [sep, 0, 'W']].forEach(([dx, dy, inward]) => {
            drawTexCircle(ctx, lxC + dx, cy + dy, rH, TEX_CYAN, 1.85, false, 1, -3);
            drawTexSymbol(ctx, lxC + dx, cy + dy, 'H', 14, TEX_INK, -9);
            drawSingle(lxC + dx, cy + dy, rH, inward, 'dot', 3.1);
          });

          const rCC = 48, rHC = 34, dHC = 64;
          drawOverlapUnit(rxC, cy, rCC, rHC, 'C', [
            { x: rxC, y: cy - dHC, sym: 'H', lens: { x: rxC, y: cy - 39, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxC, y: cy + dHC, sym: 'H', lens: { x: rxC, y: cy + 39, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxC - dHC, y: cy, sym: 'H', lens: { x: rxC - 39, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxC + dHC, y: cy, sym: 'H', lens: { x: rxC + 39, y: cy, orient: 'H', k1: 'cross', k2: 'dot' } }
          ], [], 'cross', { eR: 3.6, gap: 4.5, symSize: 22, satSymSize: 17, anim: { p: cE, extra: 28 } });
        } else if (m.formula === 'CCl₄') {
          const rC = 28, rCl = 27, sep = 76;
          drawTexCircle(ctx, lxC, cy, rC, TEX_CYAN, 1.8, false, 1, -3); drawTexSymbol(ctx, lxC, cy, 'C', 17, TEX_INK, -9);
          ['N', 'S', 'W', 'E'].forEach(d => drawSingle(lxC, cy, rC, d, 'cross', 2.9));
          [
            { dx: 0, dy: -sep, inward: 'S', lps: ['N', 'W', 'E'] },
            { dx: 0, dy: sep, inward: 'N', lps: ['S', 'W', 'E'] },
            { dx: -sep, dy: 0, inward: 'E', lps: ['N', 'W', 'S'] },
            { dx: sep, dy: 0, inward: 'W', lps: ['N', 'E', 'S'] }
          ].forEach(s => {
            drawTexCircle(ctx, lxC + s.dx, cy + s.dy, rCl, TEX_CYAN, 1.8, false, 1, -3);
            drawTexSymbol(ctx, lxC + s.dx, cy + s.dy, 'Cl', 14, TEX_INK, -9);
            drawSingle(lxC + s.dx, cy + s.dy, rCl, s.inward, 'dot', 2.8);
            s.lps.forEach(d => drawLP(lxC + s.dx, cy + s.dy, rCl, d, 'dot', 2.8, 3.6));
          });

          const rCC = 42, rClC = 42, dCC = 64;
          drawOverlapUnit(rxC, cy, rCC, rClC, 'C', [
            { x: rxC, y: cy - dCC, sym: 'Cl', kind: 'dot', lps: ['N', 'W', 'E'], lens: { x: rxC, y: cy - 32, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxC, y: cy + dCC, sym: 'Cl', kind: 'dot', lps: ['S', 'W', 'E'], lens: { x: rxC, y: cy + 32, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxC - dCC, y: cy, sym: 'Cl', kind: 'dot', lps: ['N', 'W', 'S'], lens: { x: rxC - 32, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxC + dCC, y: cy, sym: 'Cl', kind: 'dot', lps: ['N', 'E', 'S'], lens: { x: rxC + 32, y: cy, orient: 'H', k1: 'cross', k2: 'dot' } }
          ], [], 'cross', { eR: 3.3, gap: 4.1, symSize: 20, satSymSize: 16, anim: { p: cE, extra: 26 } });
        } else if (m.formula === 'CO₂') {
          const rA = 35, sep = 94;
          drawTexCircle(ctx, lxC - sep, cy, rA, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC - sep, cy, 'O', 18, TEX_INK, -9);
          ['N', 'S', 'E'].forEach(d => drawLP(lxC - sep, cy, rA, d, 'dot', 3.2, 4.1));
          drawTexCircle(ctx, lxC, cy, rA, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC, cy, 'C', 18, TEX_INK, -9);
          ['W', 'E'].forEach(d => drawLP(lxC, cy, rA, d, 'cross', 3.2, 4.1));
          drawTexCircle(ctx, lxC + sep, cy, rA, TEX_CYAN, 1.9, false, 1, -3); drawTexSymbol(ctx, lxC + sep, cy, 'O', 18, TEX_INK, -9);
          ['N', 'S', 'W'].forEach(d => drawLP(lxC + sep, cy, rA, d, 'dot', 3.2, 4.1));

          const rCO = 50, dCO = 76;
          drawOverlapUnit(rxC, cy, rCO, rCO, 'C', [
            { x: rxC - dCO, y: cy, sym: 'O', kind: 'dot', lps: ['N', 'S'], lens: { x: rxC - 38, y: cy, orient: 'H', k1: 'dot', k2: 'cross', order: 2 } },
            { x: rxC + dCO, y: cy, sym: 'O', kind: 'dot', lps: ['N', 'S'], lens: { x: rxC + 38, y: cy, orient: 'H', k1: 'cross', k2: 'dot', order: 2 } }
          ], [], 'cross', { eR: 3.5, gap: 4.5, symSize: 22, satSymSize: 21, anim: { p: cE, extra: 34 } });
        }

        drawHoloText3D(ctx, zh ? '反應前原子 (各未達穩定排布)' : 'Reactant atoms (before sharing)', lxC, 404, { vz: -3, font: '700 11.5px sans-serif', color: '#64748b' });
        drawHoloText3D(
          ctx,
          zh ? '⊕ 原子核 ← (−) 共用電子 → ⊕ 原子核（方向性靜電引力）' : '⊕ Nucleus ← (−) Shared e⁻ → ⊕ Nucleus (Directional electrostatic attraction)',
          rxC, 384,
          { vz: -5, font: '700 10.8px sans-serif', color: '#0f766e' }
        );
        drawHoloText3D(
          ctx,
          zh ? `1 個 ${m.formula} 分子 · 結構式：${m.structFormula} (BP=${m.bp}, LP=${m.lp})`
            : `1 ${m.formula} molecule · Structural: ${m.structFormula} (BP=${m.bp}, LP=${m.lp})`,
          rxC, 404,
          { vz: -3, font: '700 12px sans-serif', color: '#0369a1' }
        );
      }

      // =========================================================================
      // CASE 3: DATIVE COVALENT IONS (NH₄⁺ Fig 8.8, H₃O⁺ Fig 8.9, BF₄⁻ Ex 8.2!)
      // 3D Animated lone-pair sharing + 3D bottom crystal structural formula strip!
      // =========================================================================
      else {
        const lxDonor = 148;
        const lxAcc = 304;
        const rxProd = 646;
        const DAT_COL = '#dc2626';
        const DAT_GLOW = 'rgba(220, 38, 38, 0.22)';
        const approachVz = -4 - (1 - eP) * 18;

        // Center 3D extruded sapphire prism reaction arrow
        drawTexReactionArrow(ctx, 378, 452, cy, zh ? '配位鍵' : 'dative', zh ? '形成' : 'bond', -14);

        if (m.formula === 'NH₄⁺') {
          // ---- Left Reactants: NH₃ + [ H ]⁺ (Fig 8.8 p.114 — NO circle on [H]⁺!) ----
          const rN = 34, rH = 23, dHN = 47;
          drawOverlapUnit(lxDonor, cy, rN, rH, 'N', [
            { x: lxDonor, y: cy - dHN, sym: 'H', lens: { x: lxDonor, y: cy - 29, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: lxDonor - dHN, y: cy, sym: 'H', lens: { x: lxDonor - 29, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: lxDonor, y: cy + dHN, sym: 'H', lens: { x: lxDonor, y: cy + 29, orient: 'V', k1: 'dot', k2: 'cross' } }
          ], [{ dir: 'E', color: DAT_COL, glow: DAT_GLOW }], 'cross', { eR: 3.1, gap: 4.0, symSize: 18, satSymSize: 14 });

          drawTexSymbol(ctx, 224, cy, '+', 18, '#334155', -8);
          drawTexBracket(ctx, lxAcc - 32, cy - 46, lxAcc + 32, cy + 46, '', '+', 1, TEX_INK, -10);
          drawTexSymbol(ctx, lxAcc, cy, 'H', 19, TEX_INK, -10);

          // ---- Right 3D Animated Product: [ NH₄ ]⁺ (Fig 8.8 p.114) ----
          const rNC = 38, rHC = 27, dHNC = 52;
          const hX = rxProd + dHNC + (1 - eP) * 54;
          const lensX = rxProd + rNC - (eP * 6.5);
          if (eP < 0.94) {
            drawHoloLensGlow3D(ctx, (lensX + hX) * 0.5, cy, 24, 14, 'rgba(244, 63, 94, 0.22)', approachVz + 2);
          }
          drawOverlapUnit(rxProd, cy, rNC, rHC, 'N', [
            { x: rxProd, y: cy - dHNC, sym: 'H', lens: { x: rxProd, y: cy - 32, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxProd - dHNC, y: cy, sym: 'H', lens: { x: rxProd - 32, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxProd, y: cy + dHNC, sym: 'H', lens: { x: rxProd, y: cy + 32, orient: 'V', k1: 'dot', k2: 'cross' } },
            {
              x: hX, y: cy, sym: eP < 0.5 ? 'H⁺' : 'H', vz: approachVz,
              circleAlpha: Math.min(1, Math.max(0.15, eP)),
              lens: { x: lensX, y: cy, orient: 'H', k1: 'cross', k2: 'cross', c1: DAT_COL, c2: DAT_COL, glow: DAT_GLOW }
            }
          ], [], 'cross', { eR: 3.4, gap: 4.3, symSize: 20, satSymSize: 16 });
          if (eP > 0.35) {
            const bA = Math.min(1, (eP - 0.35) / 0.45);
            drawTexBracket(ctx, rxProd - 92, cy - 88, rxProd + 92, cy + 88, '', '+', bA, TEX_INK, -12);
          }

          // ---- Bottom 3D Crystal Structural Formula Strip ("or" in Fig 8.8) ----
          const sy = 370;
          drawHoloText3D(ctx, zh ? '結構式：' : 'or', 174, sy, { vz: -5, font: '700 12px sans-serif', color: '#64748b', align: 'right' });
          const drawMiniStructNH3 = (cx, y, showDative) => {
            drawTexSymbol(ctx, cx, y, 'N', 16, TEX_INK, -7);
            drawTexSymbol(ctx, cx - 32, y, 'H', 14, TEX_INK, -7);
            drawTexSymbol(ctx, cx, y - 29, 'H', 14, TEX_INK, -7);
            drawTexSymbol(ctx, cx, y + 29, 'H', 14, TEX_INK, -7);
            drawHoloSeg3D(cx - 22, y, cx - 10, y, TEX_INK, 1.8, -6);
            drawHoloSeg3D(cx, y - 20, cx, y - 9, TEX_INK, 1.8, -6);
            drawHoloSeg3D(cx, y + 9, cx, y + 20, TEX_INK, 1.8, -6);
            if (showDative) {
              drawHoloSeg3D(cx + 10, y, cx + 27, y, DAT_COL, 2.1, -7, true);
              drawTexSymbol(ctx, cx + 38, y, 'H', 14, TEX_INK, -7);
              drawTexBracket(ctx, cx - 46, y - 40, cx + 50, y + 40, '', '+', 1, TEX_INK, -8);
              drawHoloText3D(ctx, zh ? '← 配位共價鍵 (N → H)' : '← dative covalent bond (N → H)', cx + 64, y, { vz: -6, font: '700 11.5px sans-serif', color: DAT_COL, align: 'left' });
            } else {
              drawTexCross(ctx, cx + 14, y - 4, 2.7, DAT_COL, 1.5, null, -7);
              drawTexCross(ctx, cx + 14, y + 4, 2.7, DAT_COL, 1.5, null, -7);
            }
          };
          drawMiniStructNH3(232, sy, false);
          drawTexSymbol(ctx, 298, sy, '+   H⁺', 15, '#334155', -7);
          drawTexReactionArrow(ctx, 378, 452, sy, '', '', -9);
          drawMiniStructNH3(560, sy, true);
        } else if (m.formula === 'H₃O⁺') {
          // ---- Left Reactants: H₂O + [ H ]⁺ (Fig 8.9 p.115 — NO circle on [H]⁺!) ----
          const rO = 34, rH = 23, dHO = 47;
          drawOverlapUnit(lxDonor, cy, rO, rH, 'O', [
            { x: lxDonor - dHO, y: cy, sym: 'H', lens: { x: lxDonor - 29, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: lxDonor, y: cy + dHO, sym: 'H', lens: { x: lxDonor, y: cy + 29, orient: 'V', k1: 'dot', k2: 'cross' } }
          ], [{ dir: 'N' }, { dir: 'E', color: DAT_COL, glow: DAT_GLOW }], 'cross', { eR: 3.1, gap: 4.0, symSize: 18, satSymSize: 14 });

          drawTexSymbol(ctx, 224, cy, '+', 18, '#334155', -8);
          drawTexBracket(ctx, lxAcc - 32, cy - 46, lxAcc + 32, cy + 46, '', '+', 1, TEX_INK, -10);
          drawTexSymbol(ctx, lxAcc, cy, 'H', 19, TEX_INK, -10);

          // ---- Right 3D Animated Product: [ H₃O ]⁺ (Fig 8.9 p.115) ----
          const rOC = 38, rHC = 27, dHOC = 52;
          const hX = rxProd + dHOC + (1 - eP) * 54;
          const lensX = rxProd + rOC - (eP * 6.5);
          if (eP < 0.94) {
            drawHoloLensGlow3D(ctx, (lensX + hX) * 0.5, cy, 24, 14, 'rgba(244, 63, 94, 0.22)', approachVz + 2);
          }
          drawOverlapUnit(rxProd, cy, rOC, rHC, 'O', [
            { x: rxProd - dHOC, y: cy, sym: 'H', lens: { x: rxProd - 32, y: cy, orient: 'H', k1: 'dot', k2: 'cross' } },
            { x: rxProd, y: cy + dHOC, sym: 'H', lens: { x: rxProd, y: cy + 32, orient: 'V', k1: 'dot', k2: 'cross' } },
            {
              x: hX, y: cy, sym: eP < 0.5 ? 'H⁺' : 'H', vz: approachVz,
              circleAlpha: Math.min(1, Math.max(0.15, eP)),
              lens: { x: lensX, y: cy, orient: 'H', k1: 'cross', k2: 'cross', c1: DAT_COL, c2: DAT_COL, glow: DAT_GLOW }
            }
          ], [{ dir: 'N' }], 'cross', { eR: 3.4, gap: 4.3, symSize: 20, satSymSize: 16 });
          if (eP > 0.35) {
            const bA = Math.min(1, (eP - 0.35) / 0.45);
            drawTexBracket(ctx, rxProd - 92, cy - 64, rxProd + 92, cy + 88, '', '+', bA, TEX_INK, -12);
          }

          // ---- Bottom 3D Crystal Structural Formula Strip ("or" in Fig 8.9) ----
          const sy = 368;
          drawHoloText3D(ctx, zh ? '結構式：' : 'or', 174, sy, { vz: -5, font: '700 12px sans-serif', color: '#64748b', align: 'right' });
          const drawMiniStructH2O = (cx, y, showDative) => {
            drawTexSymbol(ctx, cx, y, 'O', 16, TEX_INK, -7);
            drawTexSymbol(ctx, cx - 32, y, 'H', 14, TEX_INK, -7);
            drawTexSymbol(ctx, cx, y + 29, 'H', 14, TEX_INK, -7);
            drawHoloSeg3D(cx - 22, y, cx - 10, y, TEX_INK, 1.8, -6);
            drawHoloSeg3D(cx, y + 9, cx, y + 20, TEX_INK, 1.8, -6);
            drawTexCross(ctx, cx - 4, y - 13, 2.6, TEX_INK, 1.4, null, -7);
            drawTexCross(ctx, cx + 4, y - 13, 2.6, TEX_INK, 1.4, null, -7);
            if (showDative) {
              drawHoloSeg3D(cx + 10, y, cx + 27, y, DAT_COL, 2.1, -7, true);
              drawTexSymbol(ctx, cx + 38, y, 'H', 14, TEX_INK, -7);
              drawTexBracket(ctx, cx - 46, y - 32, cx + 50, y + 40, '', '+', 1, TEX_INK, -8);
              drawHoloText3D(ctx, zh ? '← 配位共價鍵 (O → H)' : '← dative covalent bond (O → H)', cx + 64, y, { vz: -6, font: '700 11.5px sans-serif', color: DAT_COL, align: 'left' });
            } else {
              drawTexCross(ctx, cx + 14, y - 4, 2.6, DAT_COL, 1.5, null, -7);
              drawTexCross(ctx, cx + 14, y + 4, 2.6, DAT_COL, 1.5, null, -7);
            }
          };
          drawMiniStructH2O(232, sy, false);
          drawTexSymbol(ctx, 298, sy, '+   H⁺', 15, '#334155', -7);
          drawTexReactionArrow(ctx, 378, 452, sy, '', '', -9);
          drawMiniStructH2O(560, sy, true);
        } else {
          // ---- BF₄⁻ (Example 8.2 p.116: BF₃ + [ F ]⁻ ⟶ [ BF₄ ]⁻) ----
          const rB = 29, rF = 29, dBF = 46;
          drawOverlapUnit(lxDonor - 6, cy, rB, rF, 'B', [
            { x: lxDonor - 6, y: cy - dBF, sym: 'F', kind: 'cross', lps: ['N', 'W', 'E'], lens: { x: lxDonor - 6, y: cy - 23, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: lxDonor - 6 - dBF, y: cy, sym: 'F', kind: 'cross', lps: ['N', 'W', 'S'], lens: { x: lxDonor - 6 - 23, y: cy, orient: 'H', k1: 'cross', k2: 'dot' } },
            { x: lxDonor - 6, y: cy + dBF, sym: 'F', kind: 'cross', lps: ['S', 'W', 'E'], lens: { x: lxDonor - 6, y: cy + 23, orient: 'V', k1: 'dot', k2: 'cross' } }
          ], [], 'dot', { eR: 2.75, gap: 3.5, symSize: 16, satSymSize: 14 });

          drawTexSymbol(ctx, 214, cy, '+', 18, '#334155', -8);
          drawTexBracket(ctx, lxAcc - 45, cy - 46, lxAcc + 45, cy + 46, '', '−', 1, TEX_INK, -10);
          drawTexCircle(ctx, lxAcc, cy, 31, TEX_CYAN, 1.9, false, 1, -3);
          drawTexSymbol(ctx, lxAcc, cy, 'F', 17, TEX_INK, -9);
          ['N', 'E', 'S'].forEach(d => drawLP(lxAcc, cy, 31, d, 'cross', 2.85, 3.7));
          drawLP(lxAcc, cy, 31, 'W', 'cross', 2.85, 3.7, DAT_COL, DAT_GLOW);

          // Right 3D Animated Product: [ BF₄ ]⁻ (exact 29 crosses × + 3 dots • = 32 valence electrons!)
          const rBC = 34, rFC = 34, dBFC = 52;
          const fX = rxProd + dBFC + (1 - eP) * 50;
          const datX = fX - rFC + eP * 8;
          if (eP < 0.94) {
            drawHoloLensGlow3D(ctx, (rxProd + rBC + datX) * 0.5, cy, 24, 14, 'rgba(244, 63, 94, 0.22)', approachVz + 2);
          }
          drawOverlapUnit(rxProd, cy, rBC, rFC, 'B', [
            { x: rxProd, y: cy - dBFC, sym: 'F', kind: 'cross', lps: ['N', 'W', 'E'], lens: { x: rxProd, y: cy - 26, orient: 'V', k1: 'dot', k2: 'cross' } },
            { x: rxProd - dBFC, y: cy, sym: 'F', kind: 'cross', lps: ['N', 'W', 'S'], lens: { x: rxProd - 26, y: cy, orient: 'H', k1: 'cross', k2: 'dot' } },
            { x: rxProd, y: cy + dBFC, sym: 'F', kind: 'cross', lps: ['S', 'W', 'E'], lens: { x: rxProd, y: cy + 26, orient: 'V', k1: 'dot', k2: 'cross' } },
            {
              x: fX, y: cy, sym: 'F', kind: 'cross', vz: approachVz, lps: ['N', 'E', 'S'],
              lens: { x: datX, y: cy, orient: 'H', k1: 'cross', k2: 'cross', c1: DAT_COL, c2: DAT_COL, glow: DAT_GLOW }
            }
          ], [], 'dot', { eR: 2.95, gap: 3.8, symSize: 18, satSymSize: 15 });
          if (eP > 0.35) {
            const bA = Math.min(1, (eP - 0.35) / 0.45);
            drawTexBracket(ctx, rxProd - 98, cy - 94, rxProd + 98, cy + 94, '', '−', bA, TEX_INK, -12);
          }

          // ---- Bottom 3D Crystal Structural Formula Strip (Ex 8.2(b) p.116) ----
          const bx = 544, by = 370;
          drawHoloText3D(ctx, zh ? '結構式 (Ex 8.2b)：' : 'Structural (Ex 8.2b):', 440, by, { vz: -5, font: '700 12px sans-serif', color: '#64748b', align: 'right' });
          drawTexSymbol(ctx, bx, by, 'B', 16, TEX_INK, -7);
          drawTexSymbol(ctx, bx - 32, by, 'F', 14, TEX_INK, -7);
          drawTexSymbol(ctx, bx, by - 29, 'F', 14, TEX_INK, -7);
          drawTexSymbol(ctx, bx, by + 29, 'F', 14, TEX_INK, -7);
          drawTexSymbol(ctx, bx + 38, by, 'F', 14, TEX_INK, -7);
          drawHoloSeg3D(bx - 22, by, bx - 10, by, TEX_INK, 1.8, -6);
          drawHoloSeg3D(bx, by - 20, bx, by - 9, TEX_INK, 1.8, -6);
          drawHoloSeg3D(bx, by + 9, bx, by + 20, TEX_INK, 1.8, -6);
          // Crimson 3D coordinate arrow B ← F (from F⁻ donor to B acceptor!)
          drawHoloSeg3D(bx + 27, by, bx + 10, by, DAT_COL, 2.1, -7, true);
          drawTexBracket(ctx, bx - 46, by - 40, bx + 50, by + 40, '', '−', 1, TEX_INK, -8);
          drawHoloText3D(ctx, zh ? '← 配位共價鍵 (F → B，由 F⁻ 提供孤對)' : '← dative covalent bond (F → B)', bx + 64, by, { vz: -6, font: '700 11.5px sans-serif', color: DAT_COL, align: 'left' });
        }

        // Dynamic dative stage status caption below top HUD
        const stageMsg = eP < 0.35
          ? (m.formula === 'BF₄⁻'
            ? (zh ? '① 反應前：BF₃ 中心 B 只有 6 e⁻ + F⁻ 攜帶孤電子對 ×× 接近' : '① Before: Central B in BF₃ (6 outer e⁻) + F⁻ carrying lone pair ××')
            : (zh ? `① 反應前：${m.atoms[0]} 擁有孤電子對 ×× + 不含電子的 [H]⁺ 接近` : `① Before: Lone pair ×× on ${m.atoms[0]} + approaching [H]⁺ (0 e⁻)`))
          : (eP < 0.80
            ? (zh ? '② 形成中：單一供體把整對孤電子對 (紅色 ××) 單方面提供共用！' : '② Sharing: One donor atom contributes BOTH electrons (red ××) of the shared pair!')
            : (m.formula === 'BF₄⁻'
              ? (zh ? '③ 形成 [BF₄]⁻：紅色 ×× 雙電子同源自 F⁻ (F → B)，形成後 4 條 B–F 鍵完全等同！' : '③ [BF₄]⁻ formed: red ×× both donated by F⁻ (F → B) — all 4 bonds identical!')
              : (zh ? `③ 形成 ${m.formula}：紅色 ×× 雙電子同源自 ${m.atoms[0]} (${m.atoms[0]} → H)，形成後所有鍵完全等同！` : `③ ${m.formula} formed: red ×× both donated by ${m.atoms[0]} (${m.atoms[0]} → H) — all bonds identical!`)));
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = DAT_COL;
        ctx.font = '700 11.8px sans-serif';
        ctx.fillText(stageMsg, w * 0.5, 42);
        ctx.restore();
      }

      // ---------- Dynamic 3-Stage Narration Caption for Regular Covalent Sharing ----------
      if (!m.dative) {
        const covMsg = cE < 0.32
          ? (zh ? '① 未成鍵非金屬原子接近 — 各自最外層未滿，需共用電子達穩定排布' : '① Separate non-metal atoms approach — each needs outer e⁻ for a stable octet/duplet')
          : (cE < 0.82
            ? (zh ? '② 最外電子層重疊 — 雙方各出電子 (• 與 ×) 進入重疊區共用！' : '② Outermost shells overlap — unpaired e⁻ (• & ×) move into the shared region!')
            : (zh ? `③ 共價鍵形成！共用電子 (−) 吸引兩原子核 (+) → 形成穩定 ${m.formula} 分子！` : `③ Covalent bond formed! Shared e⁻ (−) attract both nuclei (+) → stable ${m.formula}!`));
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = cE < 0.32 ? '#475569' : (cE < 0.82 ? '#0284c7' : '#0f766e');
        ctx.font = '700 11.8px sans-serif';
        ctx.fillText(covMsg, w * 0.5, 42);
        ctx.restore();
      }

      // ---------- Top Studio HUD Header ----------
      ctx.save();
      ctx.textAlign = 'left';
      ctx.fillStyle = TEX_INK;
      ctx.font = '800 15px sans-serif';
      ctx.fillText(`${m.formula} · ${zh ? m.nameZh : m.nameEn}`, 18, 23, w < 640 ? Math.max(160, w - 36) : Math.max(200, w * 0.54));
      if (w >= 640) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0369a1';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(
          zh ? `僅顯示最外電子層 (3D 課本重疊圓電子圖)  |  結構式: ${m.structFormula}` : `Outermost shells only (3D Textbook Electron Diagram)  |  Structural: ${m.structFormula}`,
          w - 18, 23, Math.max(180, w * 0.42)
        );
      }
      ctx.restore();
    } finally {
      activeHolo = null;
    }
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

  // Explanatory 3D Glass Laboratory Light-Bulb Circuit Badge (shows Conducts ✓ vs Non-conductor ✗ + exact HKDSE carrier!)
  function draw3DBulbIndicator(ctx, rightX, topY, isLit, reasonTxt, zh) {
    const cardW = Math.min(248, Math.max(158, Math.min(reasonTxt.length * 7.2 + 56, rightX * 0.46)));
    const cardH = 52;
    const x0 = rightX - cardW;
    const y0 = topY;
    const bx = x0 + 24;
    const by = y0 + 23;

    ctx.save();
    // Frosted HUD card
    ctx.fillStyle = isLit ? 'rgba(255, 251, 235, 0.94)' : 'rgba(248, 250, 252, 0.94)';
    ctx.strokeStyle = isLit ? 'rgba(217, 119, 6, 0.65)' : 'rgba(148, 163, 184, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x0, y0, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    // Radial golden light aura when bulb is ON
    if (isLit) {
      const aura = ctx.createRadialGradient(bx, by - 2, 2, bx, by - 2, 24);
      aura.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.32)');
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(bx, by - 2, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D Glass Bulb Globe
    const globe = ctx.createRadialGradient(bx - 4, by - 6, 1.5, bx, by - 2, 12);
    if (isLit) {
      globe.addColorStop(0, '#ffffff');
      globe.addColorStop(0.45, '#fde047');
      globe.addColorStop(1, '#f59e0b');
    } else {
      globe.addColorStop(0, '#ffffff');
      globe.addColorStop(0.55, '#e2e8f0');
      globe.addColorStop(1, '#94a3b8');
    }
    ctx.fillStyle = globe;
    ctx.beginPath();
    ctx.arc(bx, by - 3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isLit ? '#d97706' : '#64748b';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Filament inside globe
    ctx.strokeStyle = isLit ? '#ffffff' : '#475569';
    ctx.lineWidth = isLit ? 1.6 : 1.1;
    ctx.beginPath();
    ctx.moveTo(bx - 3.5, by + 4);
    ctx.lineTo(bx - 2, by - 3);
    ctx.lineTo(bx, by - 1);
    ctx.lineTo(bx + 2, by - 3);
    ctx.lineTo(bx + 3.5, by + 4);
    ctx.stroke();

    // Brushed metallic screw base
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(bx - 5, by + 7, 10, 7, 2);
    ctx.fill();

    // Verdict title + exact HKDSE carrier / non-conduction reason
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLit ? '#92400e' : '#991b1b';
    ctx.font = '800 12.2px sans-serif';
    ctx.fillText(
      isLit ? (zh ? '燈泡亮起 · 可導電 ✓' : 'Bulb ON · Conducts ✓') : (zh ? '燈泡不亮 · 不導電 ✗' : 'Bulb OFF · Non-conductor ✗'),
      x0 + 44, y0 + 18, cardW - 52
    );
    ctx.fillStyle = isLit ? '#0f766e' : '#475569';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(reasonTxt, x0 + 44, y0 + 36, cardW - 52);
    ctx.restore();
  }

  // Helper: Draw 3D Force / Repulsion Double-Arrow on Canvas between two projected 3D points
  function draw3DRepulsionArrow(ctx, p1, p2, color = '#dc2626') {
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const span = Math.min(len * 0.34, 15 * ((p1.scale + p2.scale) * 0.5));
    const ax = mx - ux * span, ay = my - uy * span;
    const bx = mx + ux * span, by = my + uy * span;
    const hl = 5.5;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

    // Two outward arrowheads (repulsion!)
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - hl * Math.cos(ang - 0.55), by - hl * Math.sin(ang - 0.55));
    ctx.lineTo(bx - hl * Math.cos(ang + 0.55), by - hl * Math.sin(ang + 0.55));
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + hl * Math.cos(ang - 0.55), ay + hl * Math.sin(ang - 0.55));
    ctx.lineTo(ax + hl * Math.cos(ang + 0.55), ay + hl * Math.sin(ang + 0.55));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Scene 3B: Studio 3D Metallic Bond Formation (Neutral Metal Atoms -> Positive Metal Ions + Sea of Delocalised e⁻!)
  function drawMetallicScene(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawGlowOrb, drawCometTrail, pushBox3D, pushPoly3D, drawStageBase3D, pushLabel3D } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    drawStageBase3D(w, h, 128, 215);
    const items = [];

    // Smooth morph progress: 0 = neutral metal atoms with bound outer shells -> 1 = positive metal ions + delocalised e⁻ sea
    const formP = state.metalFormAnim
      ? smoothCycle(t - (state.metalAnimStartT || 0), 10.0, 3.8)
      : (state.metalFormProg !== undefined ? state.metalFormProg : 1);
    const shiftX = (state.metalHammer && formP > 0.35) ? ((Math.sin(t * 2.4) + 1) * 0.5) * 52 : 0;

    if (state.metalVoltage) {
      pushBox3D(items, w, h, -172, 0, 0, 12, 165, 135, '#ef4444', { alpha: 0.52, stroke: '#fca5a5' });
      pushBox3D(items, w, h, 172, 0, 0, 12, 165, 135, '#3b82f6', { alpha: 0.52, stroke: '#93c5fd' });
      pushLabel3D(items, w, h, { x: -172, y: -96, z: 0 }, zh ? '負極 (−)' : 'Cathode (−)', { color: '#dc2626', border: '#ef4444', font: '800 11.5px sans-serif' });
      pushLabel3D(items, w, h, { x: 172, y: -96, z: 0 }, zh ? '正極 (+)' : 'Anode (+)', { color: '#2563eb', border: '#3b82f6', font: '800 11.5px sans-serif' });
    }

    // Volumetric 3D cyan "Sea of Delocalised Electrons" nebula permeating the entire cation lattice!
    if (formP > 0.08 && typeof drawGlowOrb === 'function') {
      const seaCenters = [
        { x: -64, y: -22, z: -24, r: 105 },
        { x: 64, y: -22, z: 24, r: 105 },
        { x: 0, y: 28, z: 0, r: 122 },
        { x: -58, y: 34, z: 32, r: 96 },
        { x: 58, y: 34, z: -32, r: 96 }
      ];
      seaCenters.forEach(sc => {
        const ps = project({ x: sc.x + (sc.y < 0 ? shiftX * 0.45 : 0), y: sc.y, z: sc.z }, w, h);
        items.push({
          z: ps.z + 18,
          draw: () => drawGlowOrb(ps.x, ps.y, sc.r * ps.scale, '#0ea5e9', 0.20 * formP)
        });
      });
    }

    // Golden slip-plane cushion + 3D Hammer Force callout when hammered
    if (state.metalHammer && formP > 0.35) {
      pushPoly3D(items, [
        { x: -128 + shiftX * 0.4, y: -29, z: -84 },
        { x: 128 + shiftX * 0.4, y: -29, z: -84 },
        { x: 128 + shiftX * 0.4, y: -29, z: 84 },
        { x: -128 + shiftX * 0.4, y: -29, z: 84 }
      ], w, h, 'rgba(251, 191, 36, 0.20)', 'rgba(217, 119, 6, 0.72)', 1.6, 2);
      pushLabel3D(
        items, w, h,
        { x: -135 + shiftX * 0.5, y: -62, z: 45 },
        zh ? '🔨 外力推動 ⟶ 離子層滑移，離域電子海維持引力不斷鍵！' : '🔨 Force ⟶ Ion layer slides while e⁻ sea keeps bond intact!',
        { color: '#b45309', border: '#f59e0b', font: '800 11px sans-serif' }
      );
    }

    // 4×3×3 Metal sites: smoothly morph from Neutral Metal Atoms (M, bound outer shell) -> Positive Metal Ions (M⁺, 1:1 charge neutral!)
    const gap = 58;
    const atomCenters = [];
    for (let ix = 0; ix < 4; ix++) {
      for (let iy = 0; iy < 3; iy++) {
        for (let iz = 0; iz < 3; iz++) {
          const x = (ix - 1.5) * gap + (iy === 0 ? shiftX : 0);
          const y = (iy - 1) * gap;
          const z = (iz - 1) * gap;
          atomCenters.push({ x, y, z, idx: atomCenters.length });
          const pr = project({ x, y, z }, w, h);
          const rad = 20.8 - 3.3 * formP;
          const coreCol = formP < 0.35 ? '#94a3b8' : '#fb923c';
          const lbl = formP < 0.35 ? 'M' : 'M⁺';

          // Bound outer electron shell visible when formP < 0.85 (dissolves as outer e⁻ delocalise!)
          if (formP < 0.88) {
            const shellR = (25 + formP * 11) * pr.scale;
            const shellAlpha = (1 - formP / 0.88) * 0.62;
            items.push({
              z: pr.z + 1,
              draw: () => {
                ctx.save();
                ctx.strokeStyle = `rgba(2, 132, 199, ${shellAlpha.toFixed(3)})`;
                ctx.lineWidth = Math.max(1.0, 1.5 * pr.scale);
                ctx.setLineDash([4, 3]);
                ctx.beginPath();
                ctx.arc(pr.x, pr.y, shellR, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            });
          }

          items.push({
            z: pr.z,
            draw: () => drawSphere(pr.x, pr.y, rad * pr.scale, coreCol, lbl, '', 1, {
              metallic: true,
              glow: formP * 0.25,
              rimColor: formP < 0.35 ? '#e2e8f0' : '#fef08a',
              zDepth: pr.z
            })
          });
        }
      }
    }

    // 36 outer valence electrons (1:1 neutral with 36 M⁺ ions — matches Aristo Fig 7.1 & Ex 7.3!):
    for (let i = 0; i < 36; i++) {
      const host = atomCenters[i % atomCenters.length];
      const boundAt = (tt) => {
        const a = tt * 2.8 + i * 1.57;
        return {
          x: host.x + Math.cos(a) * 24,
          y: host.y + Math.sin(a) * 24 * 0.75,
          z: host.z + Math.sin(a + 1.1) * 16
        };
      };
      const seaAt = (tt) => {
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
      const posAt = (tt) => {
        const b = boundAt(tt);
        const s = seaAt(tt);
        return {
          x: b.x + (s.x - b.x) * formP,
          y: b.y + (s.y - b.y) * formP,
          z: b.z + (s.z - b.z) * formP
        };
      };
      const cur = posAt(t);
      const pr = project(cur, w, h);
      const prev = posAt(t - 0.07);
      const prev2 = posAt(t - 0.14);
      const wrapJump = Math.abs(cur.x - prev.x) > 100 || Math.abs(prev.x - prev2.x) > 100;
      const trail = (formP > 0.2 && !wrapJump) ? [project(prev2, w, h), project(prev, w, h), pr] : null;
      items.push({
        z: pr.z,
        draw: () => {
          if (trail) drawCometTrail(trail, '#0ea5e9', 3.4 * pr.scale * formP);
          drawSphere(pr.x, pr.y, 5.0 * pr.scale, '#38bdf8', '', '', 1, { glow: 0.7 + 0.65 * formP, rimColor: '#e0f2fe', zDepth: pr.z });
        }
      });
    }

    if (!state.metalHammer && !state.metalVoltage) {
      pushLabel3D(
        items, w, h,
        { x: 0, y: 108, z: 36 },
        formP < 0.35
          ? (zh ? '① 中性金屬原子：最外層電子仍束縛於個別原子' : '① Neutral metal atoms: outer e⁻ still bound to each atom')
          : (formP < 0.85
            ? (zh ? '② 電子離域中：各原子釋出最外層電子匯成電子海…' : '② Delocalising: atoms release outer e⁻ into a shared sea…')
            : (zh ? '③ 金屬鍵形成：金屬陽離子 (M⁺) ↔ 離域電子海 (e⁻) 非方向性靜電引力！' : '③ Metallic Bond: Positive metal ions (M⁺) ↔ Sea of delocalised e⁻!')),
        {
          color: formP < 0.35 ? '#475569' : '#0369a1',
          border: formP < 0.35 ? '#94a3b8' : '#0284c7',
          font: '800 11.2px sans-serif'
        }
      );
    }

    items.sort((a, b) => b.z - a.z);
    items.forEach(it => it.draw());

    if (state.metalVoltage) {
      draw3DBulbIndicator(ctx, w - 14, w < 640 ? 38 : 42, true, zh ? '離域電子自由定向移動' : 'Mobile delocalised electrons', zh);
    }

    ctx.textAlign = 'left'; ctx.font = '800 14px sans-serif';
    const maxHudW = Math.max(180, w - 32);
    if (state.metalHammer) {
      ctx.fillStyle = '#b45309';
      ctx.fillText(zh ? '🔨 外力滑移 → 離域電子海持續包圍 3D 陽離子層，金屬鍵不斷裂（具展性與延性）！' : '🔨 Layer slides — 3D sea of delocalised e⁻ preserves metallic bond (malleable & ductile)!', 16, 26, maxHudW);
    } else if (state.metalVoltage) {
      ctx.fillStyle = '#0f766e';
      ctx.fillText(zh ? '⚡ 接通電源 → 3D 離域電子向正極 (+) 定向移動，導電優良！' : '⚡ Voltage ON → 3D delocalised e⁻ drift toward (+) plate!', 16, 26, maxHudW);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillText(
        formP < 0.85
          ? (zh ? `🌱 由金屬原子構成金屬鍵 (${Math.round(formP * 100)}%)` : `🌱 From Neutral Metal Atoms to Metallic Bond (${Math.round(formP * 100)}%)`)
          : (zh ? '3D 金屬鍵與巨型金屬晶格：金屬陽離子 + 離域電子海（切勿寫金屬原子！）' : '3D Metallic Bond: Positive metal ions + Sea of delocalised e⁻ (NEVER metal atoms!)'),
        16, 26, maxHudW
      );
    }
  }

  // Scene 4: Studio-Grade 4 Structures 3D Rotatable Lab (Explanatory 3D Visuals + Repulsion Vectors + Molecular Envelopes + 3D Bulb)
  function drawStructure3D(api) {
    const { ctx, w, h, state: cam, project, drawSphere, drawGlowOrb, drawBond, drawCometTrail, drawArrow3D, pushBox3D, pushCylinder3D, pushPoly3D, drawStageBase3D, pushLabel3D } = api;
    const zh = state.lang === 'zh';
    drawStageBase3D(w, h, 140, 195);
    const s = STRUCTURES[state.structKey];
    const vib = Math.max(0.5, (state.structTemp + 120) / 140) * (state.structTemp >= s.mp ? 4.5 : 1.0);
    const melted = state.structTemp >= s.mp;
    const isFreeIonic = (s.type === 'GI') && (melted || state.structMolten);
    const items = [];
    const nodes = [];
    const bonds = [];
    const repulsionPairs = [];
    const molBubbles = [];

    // 3-phase animated 3D Hammer Test helper for Giant Ionic brittle cleavage (NaCl & CsCl)
    const isIonicHammer = (state.structKey === 'NaCl' || state.structKey === 'CsCl') && state.structHammer && !melted && !state.structMolten;
    let hCycle = 0, effShift = 0, effCleave = 0, hammerPhase = 0;
    if (isIonicHammer) {
      const hElapsed = Math.max(0, cam.t - (state.structHammerStartT || 0));
      hCycle = (hElapsed % 7.5) / 7.5;
      const strikeU = Math.min(1, hCycle / 0.22);
      const strikeEase = strikeU * strikeU;
      const retractU = Math.max(0, Math.min(1, (hCycle - 0.34) / 0.24));
      const retractEase = 1 - Math.pow(1 - retractU, 3);
      const shiftU = Math.max(0, Math.min(1, (hCycle - 0.22) / 0.28));
      const shiftEase = 1 - Math.pow(1 - shiftU, 3);
      const cleaveU = Math.max(0, Math.min(1, (hCycle - 0.50) / 0.22));
      const cleaveEase = 1 - Math.pow(1 - cleaveU, 3);
      const resetFade = hCycle > 0.90 ? Math.max(0, 1 - (hCycle - 0.90) / 0.10) : 1;
      effShift = shiftEase * resetFade;
      effCleave = cleaveEase * resetFade;
      hammerPhase = hCycle < 0.22 ? 1 : (hCycle < 0.50 ? 2 : 3);

      // 3D laboratory hammer positioned directly above right ion column (ix === 1)
      const hX = 58 + effCleave * 18;
      const hY = -158 + strikeEase * 62 - retractEase * 32;
      const hZ = 0;
      if (typeof pushBox3D === 'function') {
        // Steel hammer head + metallic striking face
        pushBox3D(items, w, h, hX, hY, hZ, 38, 26, 30, '#475569', { alpha: 0.96, stroke: '#cbd5e1', lw: 1.2, zBias: -8 });
        pushBox3D(items, w, h, hX, hY + 13.5, hZ, 40, 5, 32, '#94a3b8', { alpha: 0.98, stroke: '#f1f5f9', lw: 1.0, zBias: -9 });
      }
      if (typeof pushCylinder3D === 'function') {
        // Warm wooden cylindrical handle extending up-right
        pushCylinder3D(items, w, h, { x: hX + 16, y: hY - 3, z: hZ - 2 }, { x: hX + 92, y: hY - 34, z: hZ - 8 }, 5.5, 7.5, '#b45309', {
          segs: 12, alpha: 0.96, stroke: 'rgba(120, 53, 15, 0.35)', capTop: true, capBot: true, topColor: '#d97706', rimStroke: '#fde68a', zBias: -7
        });
      }
      if (typeof drawArrow3D === 'function' && hCycle < 0.44) {
        const pTop = project({ x: hX, y: hY - 52, z: hZ + 12 }, w, h);
        const pBot = project({ x: hX, y: hY - 16, z: hZ + 12 }, w, h);
        items.push({ z: pBot.z - 12, draw: () => drawArrow3D(pTop, pBot, '#f59e0b', zh ? '外力' : 'Force') });
      }
      if (typeof drawGlowOrb === 'function' && hCycle >= 0.18 && hCycle <= 0.34) {
        const pulse = Math.sin(((hCycle - 0.18) / 0.16) * Math.PI);
        const pHit = project({ x: 58, y: -82, z: 0 }, w, h);
        items.push({ z: pHit.z - 14, draw: () => drawGlowOrb(pHit.x, pHit.y, (38 + pulse * 26) * pHit.scale, '#f59e0b', 0.55 * pulse) });
      }
    }

    // 3D Electrode Plates when Conductivity Test is active
    if (state.structVolt && typeof pushBox3D === 'function') {
      pushBox3D(items, w, h, -166, 0, 0, 10, 154, 124, '#ef4444', { alpha: 0.44, stroke: '#fca5a5' });
      pushBox3D(items, w, h, 166, 0, 0, 10, 154, 124, '#3b82f6', { alpha: 0.44, stroke: '#93c5fd' });
      if (typeof pushLabel3D === 'function') {
        pushLabel3D(items, w, h, { x: -166, y: -92, z: 0 }, zh ? '負極 (−)' : 'Cathode (−)', { color: '#dc2626', border: '#ef4444', font: '800 10.5px sans-serif' });
        pushLabel3D(items, w, h, { x: 166, y: -92, z: 0 }, zh ? '正極 (+)' : 'Anode (+)', { color: '#2563eb', border: '#3b82f6', font: '800 10.5px sans-serif' });
      }
    }

    if (state.structKey === 'NaCl') {
      const gap = 58;
      const splitXNow = isIonicHammer ? 52 * effCleave : 0;
      const splitYNow = isIonicHammer ? gap * effShift : 0;
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (let iz = -1; iz <= 1; iz++) {
            const isNa = (ix + iy + iz + 6) % 2 === 0;
            const splitX = ix === 1 ? splitXNow : 0;
            const splitY = ix === 1 ? splitYNow : 0;
            const voltBias = (isFreeIonic && state.structVolt) ? ((isNa ? -1 : 1) * (14 + Math.sin(cam.t * 3 + iy) * 10)) : 0;
            const driftX = isFreeIonic ? Math.sin(cam.t * 2.5 + ix * 3 + iy) * 24 + voltBias : Math.sin(cam.t * 14 + ix + iy) * vib;
            const driftY = isFreeIonic ? Math.cos(cam.t * 2.2 + iz * 3) * 24 : Math.cos(cam.t * 12 + iz) * vib;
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
      if (isIonicHammer) {
        if (effShift > 0.45) {
          pushPoly3D(items, [
            { x: 46, y: -95, z: -85 }, { x: 46, y: 120, z: -85 },
            { x: 46, y: 120, z: 85 }, { x: 46, y: -95, z: 85 }
          ], w, h, 'rgba(248, 113, 113, 0.16)', 'rgba(239, 68, 68, 0.72)', 1.6, 2);
          const idxOf = (x, y, z) => (x + 1) * 9 + (y + 1) * 3 + (z + 1);
          // After shifting ix=1 down by +1 gap, (0, 0, iz) now aligns directly with like-charged (1, -1, iz), and (0, 1, iz) aligns with (1, 0, iz)!
          for (const iz of [-1, 0, 1]) {
            repulsionPairs.push([idxOf(0, 0, iz), idxOf(1, -1, iz)]);
            repulsionPairs.push([idxOf(0, 1, iz), idxOf(1, 0, iz)]);
          }
        }
        if (typeof pushLabel3D === 'function') {
          const phaseTxtZh = hammerPhase === 1
            ? '🔨 ① 鐵鎚敲擊離子層 → 觀察硬而脆的晶體（脆性）！'
            : (hammerPhase === 2
              ? '⚡ ② 離子層向下滑移 → 同號離子即將對齊（脆性）！'
              : '⚡ ③ 同號離子對齊互相排斥 → 晶體沿切面裂開（脆性）！');
          const phaseTxtEn = hammerPhase === 1
            ? '🔨 ① Hammer strikes lattice → Layer shifts → Like charges repel (Brittle)!'
            : (hammerPhase === 2
              ? '⚡ ② Ion layer shifts downward → Aligning like charges (Brittle)!'
              : '⚡ ③ Like-charged ions repel → Crystal shatters along plane (Brittle)!');
          pushLabel3D(
            items, w, h,
            { x: 52, y: -116, z: 24 },
            zh ? phaseTxtZh : phaseTxtEn,
            { color: '#b91c1c', border: '#ef4444', font: '800 11px sans-serif' }
          );
        }
      }
      if (!melted && !state.structMolten) {
        const idxOf = (x, y, z) => (x + 1) * 9 + (y + 1) * 3 + (z + 1);
        const lineOpt = { color: 'rgba(148, 163, 184, 0.36)', width: 1.5 };
        for (let ix = -1; ix <= 1; ix++) {
          for (let iy = -1; iy <= 1; iy++) {
            for (let iz = -1; iz <= 1; iz++) {
              const a = idxOf(ix, iy, iz);
              if (ix < 1 && !(isIonicHammer && effShift > 0.15 && ix === 0)) bonds.push([a, idxOf(ix + 1, iy, iz), false, lineOpt]);
              if (iy < 1) bonds.push([a, idxOf(ix, iy + 1, iz), false, lineOpt]);
              if (iz < 1) bonds.push([a, idxOf(ix, iy, iz + 1), false, lineOpt]);
            }
          }
        }
      }
    } else if (state.structKey === 'CsCl') {
      // Textbook 2×2×2 CsCl supercell (3×3×3 = 27 lime-green Cl⁻ + 8 dark-grey Cs⁺ + 8 solid coordination rods)
      const gap = 58;
      const isFree = melted || state.structMolten;
      const splitXNow = isIonicHammer ? 52 * effCleave : 0;
      const splitYNow = isIonicHammer ? (gap * 0.52) * effShift : 0;
      const clIdx = (x, y, z) => (x + 1) * 9 + (y + 1) * 3 + (z + 1);
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (let iz = -1; iz <= 1; iz++) {
            const splitX = ix === 1 ? splitXNow : 0;
            const splitY = ix === 1 ? splitYNow : 0;
            const ci = clIdx(ix, iy, iz);
            const dx = isFree ? Math.sin(cam.t * 2.4 + ci * 1.9) * 28 : Math.sin(cam.t * 13 + ci) * vib * 0.7;
            const dy = isFree ? Math.cos(cam.t * 2.1 + ci * 1.5) * 26 : Math.cos(cam.t * 11 + ci) * vib * 0.7;
            nodes.push({
              x: ix * gap + splitX + dx,
              y: iy * gap + splitY + dy,
              z: iz * gap,
              r: 14.2, color: '#84cc16', lbl: 'Cl⁻',
              opt: { rimColor: '#d9f99d' }
            });
          }
        }
      }
      // 8 body-centred dark charcoal Cs⁺ ions (smaller than Cl⁻, matching textbook & ionic radii)
      const csStart = nodes.length; // 27
      let focusCsIdx = -1;
      let kCs = 0;
      for (let cx = -0.5; cx <= 0.5; cx += 1) {
        for (let cy = -0.5; cy <= 0.5; cy += 1) {
          for (let cz = -0.5; cz <= 0.5; cz += 1) {
            const splitX = cx > 0 ? splitXNow : 0;
            const splitY = cx > 0 ? splitYNow : 0;
            const dx = isFree ? Math.cos(cam.t * 2.2 + kCs * 2.1) * 26 : Math.sin(cam.t * 12 + kCs) * vib * 0.6;
            const dy = isFree ? Math.sin(cam.t * 2.5 + kCs * 1.7) * 24 : Math.cos(cam.t * 12 + kCs) * vib * 0.6;
            const isFocus = (cx === -0.5 && cy === 0.5 && cz === 0.5);
            if (isFocus) focusCsIdx = csStart + kCs;
            nodes.push({
              x: cx * gap + splitX + dx,
              y: cy * gap + splitY + dy,
              z: cz * gap,
              r: 12.2, color: '#475569', lbl: 'Cs⁺',
              opt: { metallic: true, glow: isFocus ? 0.55 : 0.15, rimColor: isFocus ? '#e2e8f0' : '#94a3b8' }
            });
            kCs++;
          }
        }
      }
      if (isIonicHammer) {
        if (effShift > 0.45) {
          pushPoly3D(items, [
            { x: 34, y: -96, z: -88 }, { x: 34, y: 112, z: -88 },
            { x: 34, y: 112, z: 88 }, { x: 34, y: -96, z: 88 }
          ], w, h, 'rgba(248, 113, 113, 0.14)', 'rgba(248, 113, 113, 0.65)', 1.5, 2);
          for (const iz of [-1, 0, 1]) {
            repulsionPairs.push([clIdx(0, 0, iz), clIdx(1, -1, iz)]);
          }
        }
        if (typeof pushLabel3D === 'function') {
          const phaseTxtZh = hammerPhase === 1
            ? '🔨 ① 鐵鎚敲擊 CsCl 晶格 → 層面移位致碎（脆性）！'
            : (hammerPhase === 2
              ? '⚡ ② 離子層向下滑移 → 同號離子靠近（脆性）！'
              : '⚡ ③ 同號離子相斥 → 晶體沿切面裂開（脆性）！');
          const phaseTxtEn = hammerPhase === 1
            ? '🔨 ① Hammer strikes CsCl lattice → Layer shifts → Repulsion (Brittle)!'
            : (hammerPhase === 2
              ? '⚡ ② Ion layer shifts downward → Like charges approach (Brittle)!'
              : '⚡ ③ Like-charged ions repel → Crystal shatters along plane (Brittle)!');
          pushLabel3D(
            items, w, h,
            { x: 52, y: -116, z: 24 },
            zh ? phaseTxtZh : phaseTxtEn,
            { color: '#b91c1c', border: '#ef4444', font: '800 11px sans-serif' }
          );
        }
      }
      if (!isFree) {
        // Dashed cubic lattice framework connecting adjacent Cl⁻ ions (matching textbook Fig)
        const dashOpt = { color: 'rgba(51, 65, 85, 0.62)', width: 1.45 };
        for (let ix = -1; ix <= 1; ix++) {
          for (let iy = -1; iy <= 1; iy++) {
            for (let iz = -1; iz <= 1; iz++) {
              const a = clIdx(ix, iy, iz);
              if (ix < 1 && !(isIonicHammer && effShift > 0.15 && ix === 0)) bonds.push([a, clIdx(ix + 1, iy, iz), true, dashOpt]);
              if (iy < 1) bonds.push([a, clIdx(ix, iy + 1, iz), true, dashOpt]);
              if (iz < 1) bonds.push([a, clIdx(ix, iy, iz + 1), true, dashOpt]);
            }
          }
        }
        // 8 crisp solid radial coordination lines from front-bottom-left Cs⁺ to its 8 surrounding Cl⁻ corners!
        if (focusCsIdx >= 0) {
          const coordOpt = { color: '#1e293b', width: 2.35 };
          for (const ix of [-1, 0]) {
            for (const iy of [0, 1]) {
              for (const iz of [0, 1]) {
                bonds.push([focusCsIdx, clIdx(ix, iy, iz), false, coordOpt]);
              }
            }
          }
        }
      }
    } else if (state.structKey === 'Cu') {
      const gap = 64;
      const slideTop = state.structHammer ? ((Math.sin(cam.t * 2.4) + 1) * 0.5) * 44 : 0;
      if (typeof drawGlowOrb === 'function') {
        [[-52, -18, 0, 108], [52, -18, 0, 108], [0, 36, 0, 118]].forEach(([gx, gy, gz, gr]) => {
          const pg = project({ x: gx, y: gy, z: gz }, w, h);
          items.push({ z: pg.z + 18, draw: () => drawGlowOrb(pg.x, pg.y, gr * pg.scale, '#0ea5e9', 0.22) });
        });
      }
      if (state.structHammer) {
        pushPoly3D(items, [
          { x: -115 + slideTop * 0.4, y: -32, z: -70 },
          { x: 115 + slideTop * 0.4, y: -32, z: -70 },
          { x: 115 + slideTop * 0.4, y: -32, z: 70 },
          { x: -115 + slideTop * 0.4, y: -32, z: 70 }
        ], w, h, 'rgba(251, 191, 36, 0.20)', 'rgba(217, 119, 6, 0.70)', 1.5, 2);
        if (typeof pushLabel3D === 'function') {
          pushLabel3D(items, w, h, { x: 0, y: -102, z: 24 }, zh ? '🔨 金屬陽離子層滑移，離域電子海維持金屬鍵（展性與延性）！' : '🔨 Cation layer slides in e⁻ sea — metallic bond stays intact (Malleable)!', { color: '#b45309', border: '#f59e0b', font: '800 11px sans-serif' });
        }
      }
      for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
          for (let iz = -1; iz <= 0; iz++) {
            const slide = iy === -1 ? slideTop : 0;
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
      // Exact 109.47° tetrahedral basis oriented with [111] vertical (top bond pointing straight up — textbook style!)
      const rH = Math.sqrt(8 / 9);
      const u0 = [0, -1, 0];
      const phis = [0.32, 0.32 + (2 * Math.PI) / 3, 0.32 + (4 * Math.PI) / 3];
      const u1 = [rH * Math.cos(phis[0]), 1 / 3, rH * Math.sin(phis[0])];
      const u2 = [rH * Math.cos(phis[1]), 1 / 3, rH * Math.sin(phis[1])];
      const u3 = [rH * Math.cos(phis[2]), 1 / 3, rH * Math.sin(phis[2])];
      const addV = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

      if (!isSi) {
        // Textbook 14-atom adamantane Diamond cage (4 complete tetrahedral units + 3 fused 6-C chair rings + top vertical C–C!)
        const d = 52;
        const p0 = [0, -28, 0];
        const p1 = addV(p0, u0, d);
        const p2 = addV(p0, u1, d);
        const p3 = addV(p0, u2, d);
        const p4 = addV(p0, u3, d);
        const p5 = addV(p2, u0, -d);
        const p6 = addV(p3, u0, -d);
        const p7 = addV(p4, u0, -d);
        const p8 = addV(p5, u2, d);
        const p9 = addV(p6, u3, d);
        const p10 = addV(p7, u1, d);
        const p11 = addV(p5, u1, d);
        const p12 = addV(p6, u2, d);
        const p13 = addV(p7, u3, d);
        const raw = [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13];
        const avg = raw.reduce((acc, p) => [acc[0] + p[0] / raw.length, acc[1] + p[1] / raw.length, acc[2] + p[2] / raw.length], [0, 0, 0]);
        raw.forEach((p, idx) => {
          nodes.push({
            x: p[0] - avg[0] + Math.sin(cam.t * 12 + idx) * vib * 0.4,
            y: p[1] - avg[1] + Math.cos(cam.t * 12 + idx) * vib * 0.4,
            z: p[2] - avg[2],
            r: 13.0, color: '#1e293b', lbl: 'C',
            opt: { metallic: true, rimColor: '#94a3b8' }
          });
        });
        const dPairs = [
          [0, 1], [0, 2], [0, 3], [0, 4],
          [2, 5], [3, 6], [4, 7],
          [5, 8], [6, 8], [6, 9], [7, 9], [7, 10], [5, 10],
          [5, 11], [6, 12], [7, 13]
        ];
        dPairs.forEach(([a, b]) => bonds.push([a, b, false, { color: '#64748b', width: 4.6 }]));
      } else {
        // Textbook SiO₂ tetrahedral network: 8 large white-ice Si atoms (each bonded to 4 O) + bridging & terminal crimson O atoms (each bridge O links 2 Si)!
        const d = 76;
        const s0 = [0, -18, 0];
        const s1 = addV(s0, u0, d);
        const s2 = addV(s0, u1, d);
        const s3 = addV(s0, u2, d);
        const s4 = addV(s0, u3, d);
        const s5 = addV(s2, u0, -d);
        const s6 = addV(s3, u0, -d);
        const s7 = addV(s5, u2, d); // closes a full 6-Si (12-atom Si–O) tetrahedral chair ring!
        const siPts = [s0, s1, s2, s3, s4, s5, s6, s7];
        const avg = siPts.reduce((acc, p) => [acc[0] + p[0] / siPts.length, acc[1] + p[1] / siPts.length, acc[2] + p[2] / siPts.length], [0, 0, 0]);
        siPts.forEach((p, idx) => {
          nodes.push({
            x: p[0] - avg[0] + Math.sin(cam.t * 11 + idx) * vib * 0.4,
            y: p[1] - avg[1] + Math.cos(cam.t * 11 + idx) * vib * 0.4,
            z: p[2] - avg[2],
            r: 14.8, color: '#eab308', lbl: 'Si',
            opt: { metallic: true, rimColor: '#fef08a' }
          });
        });
        // 8 Si–O–Si bridges (each bridging O sits cleanly between 2 Si atoms!)
        const siBridges = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 5], [3, 6], [5, 7], [6, 7]];
        siBridges.forEach(([a, b]) => {
          const midIdx = nodes.length;
          nodes.push({
            x: (nodes[a].x + nodes[b].x) * 0.5,
            y: (nodes[a].y + nodes[b].y) * 0.5,
            z: (nodes[a].z + nodes[b].z) * 0.5,
            r: 9.4, color: '#dc2626', lbl: 'O',
            opt: { rimColor: '#fecaca' }
          });
          bonds.push([a, midIdx, false, { color: '#475569', width: 3.8 }]);
          bonds.push([midIdx, b, false, { color: '#475569', width: 3.8 }]);
        });
        // Outward terminal O atoms completing 4-bond tetrahedral coordination on outer Si atoms
        const termDirs = [
          [1, u1, -1], [1, u2, -1], [1, u3, -1],
          [2, u2, -1], [2, u3, -1],
          [3, u1, -1], [3, u3, -1],
          [4, u0, -1], [4, u1, -1], [4, u2, -1],
          [5, u1, 1], [5, u3, 1],
          [6, u2, 1], [6, u3, 1],
          [7, u0, -1], [7, u3, -1]
        ];
        termDirs.forEach(([siIdx, dir, sign]) => {
          const oi = nodes.length;
          nodes.push({
            x: nodes[siIdx].x + dir[0] * sign * (d * 0.48),
            y: nodes[siIdx].y + dir[1] * sign * (d * 0.48),
            z: nodes[siIdx].z + dir[2] * sign * (d * 0.48),
            r: 9.0, color: '#dc2626', lbl: 'O',
            opt: { rimColor: '#fecaca' }
          });
          bonds.push([siIdx, oi, false, { color: '#64748b', width: 3.4 }]);
        });
      }
    } else if (state.structKey === 'Graphite') {
      // Textbook 2×2 FUSED honeycomb of 4 mutually fused hexagons (16 C atoms & 19 C–C bonds per layer × 2 layers!)
      const layers = [-48, 48];
      const L = 34;
      const sq3 = Math.sqrt(3);
      const hexCenters = [
        [0, 0],
        [sq3 * L, 0],
        [sq3 * 0.5 * L, 1.5 * L],
        [sq3 * 1.5 * L, 1.5 * L]
      ];
      const sheetVerts = [];
      const edgeSet = new Set();
      const sheetEdges = [];
      const findOrAddVert = (vx, vz) => {
        for (let i = 0; i < sheetVerts.length; i++) {
          if (Math.hypot(sheetVerts[i][0] - vx, sheetVerts[i][1] - vz) < 1.5) return i;
        }
        sheetVerts.push([vx, vz]);
        return sheetVerts.length - 1;
      };
      hexCenters.forEach(([cx, cz]) => {
        const ringIds = [];
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3 + Math.PI / 6;
          ringIds.push(findOrAddVert(cx + Math.cos(ang) * L, cz + Math.sin(ang) * L));
        }
        for (let k = 0; k < 6; k++) {
          const a = ringIds[k], b = ringIds[(k + 1) % 6];
          const key = a < b ? `${a}-${b}` : `${b}-${a}`;
          if (!edgeSet.has(key)) {
            edgeSet.add(key);
            sheetEdges.push([a, b]);
          }
        }
      });
      // Center the 16-carbon fused honeycomb around (0, 0)
      const avgX = sheetVerts.reduce((s, v) => s + v[0], 0) / sheetVerts.length;
      const avgZ = sheetVerts.reduce((s, v) => s + v[1], 0) / sheetVerts.length;
      sheetVerts.forEach(v => { v[0] -= avgX; v[1] -= avgZ; });

      layers.forEach((ly, li) => {
        const slide = state.structHammer && li === 0 ? 44 : 0;
        const base = nodes.length;
        // Translucent delocalised-electron cloud plane spanning each fused carbon layer
        pushPoly3D(items, [
          { x: -L * 2.4 + slide, y: ly, z: -L * 1.9 },
          { x: L * 2.4 + slide, y: ly, z: -L * 1.9 },
          { x: L * 2.4 + slide, y: ly, z: L * 1.9 },
          { x: -L * 2.4 + slide, y: ly, z: L * 1.9 }
        ], w, h, 'rgba(2, 132, 199, 0.065)', 'rgba(2, 132, 199, 0.24)', 1.0, 6);

        sheetVerts.forEach(([vx, vz]) => {
          nodes.push({
            x: vx + slide, y: ly, z: vz,
            r: 10.6, color: '#1e293b', lbl: 'C',
            opt: { metallic: true, rimColor: '#94a3b8' }
          });
        });
        sheetEdges.forEach(([ea, eb]) => bonds.push([base + ea, base + eb, false, { color: '#64748b', width: 3.6 }]));
      });
      // Vertical dashed sky-blue VDW lines between aligned carbons across layers (matching textbook diagram!)
      [0, 1, 2, 4, 6, 8, 11, 13, 14].forEach(k => {
        if (k < sheetVerts.length) {
          bonds.push([k, sheetVerts.length + k, true, { color: '#0284c7', width: 1.95 }]);
        }
      });

      // 14 glowing golden delocalised electrons gliding along the fused hexagonal layers!
      for (let i = 0; i < 14; i++) {
        const li = i % 2;
        const slide = state.structHammer && li === 0 ? 44 : 0;
        const speed = state.structVolt ? 3.8 : 2.1;
        const a = cam.t * speed + i * 0.92;
        const ex = state.structVolt ? (((i * 29 + cam.t * 110) % 180) - 90 + slide) : (Math.cos(a) * L * 1.55 + slide);
        const ez = Math.sin(a * 1.3 + i) * L * 1.15;
        nodes.push({
          x: ex, y: layers[li] - 11, z: ez,
          r: 4.5, color: '#f59e0b', lbl: '',
          opt: { glow: 1.35, rimColor: '#fef3c7' }
        });
      }
      if (typeof pushLabel3D === 'function') {
        pushLabel3D(items, w, h, { x: 0, y: -88, z: 22 }, zh ? '層內：每個 C 連 3 個 C + 1 粒離域 e⁻ (高熔點 · 可導電 ✓)' : 'Within layer: 3 C–C bonds + 1 delocalised e⁻ per C (Conducts ✓)', { color: '#b45309', border: '#f59e0b', font: '800 10.8px sans-serif' });
        pushLabel3D(items, w, h, { x: 0, y: 88, z: 22 }, zh ? '層與層之間：微弱范德華力 → 層面易滑移（質軟滑膩）' : 'Between layers: Weak van der Waals\' forces → Layers slide (Soft)', { color: '#0369a1', border: '#0284c7', font: '800 10.8px sans-serif' });
      }
    } else if (state.structKey === 'I2') {
      // Exact Aristo Ch. 9 Fig 9.12 regular 14-molecule cubic iodine lattice (28 I atoms in 14 I–I dumbbells!)
      const frameBase = nodes.length;
      const cubeNodes = [];
      CUBE_14_SITES.forEach((c, i) => {
        const spread = melted ? 1.48 : 1.0;
        const fx = melted ? Math.sin(cam.t * 2.0 + i * 1.9) * 28 : Math.sin(cam.t * 14 + i) * vib * 0.45;
        const fy = melted ? Math.cos(cam.t * 1.8 + i * 1.5) * 24 : Math.cos(cam.t * 12 + i) * vib * 0.45;
        const cx = c[0] * spread + fx;
        const cy = c[1] * spread + fy;
        const cz = c[2] * spread;
        // Textbook alternating parallel dumbbell tilt across adjacent layers
        const baseDir = (i < 8 ? (i % 2 === 0 ? [0.78, 0.42, 0.46] : [0.78, -0.42, -0.46]) : [0.68, 0.56, -0.47]);
        const dLen = Math.hypot(baseDir[0], baseDir[1], baseDir[2]) || 1;
        let dx = baseDir[0] / dLen, dy = baseDir[1] / dLen, dz = baseDir[2] / dLen;
        if (melted) {
          const rot = cam.t * 1.3 + i;
          const cr = Math.cos(rot), sr = Math.sin(rot);
          const ndx = dx * cr - dz * sr;
          dz = dx * sr + dz * cr;
          dx = ndx;
        }
        const halfBond = 13.5;
        const idx = nodes.length;
        cubeNodes.push(idx);
        if (i >= 8) molBubbles.push({ x: cx, y: cy, z: cz, r: 29, col: '#a855f7' });
        nodes.push({ x: cx - dx * halfBond, y: cy - dy * halfBond, z: cz - dz * halfBond, r: 10.6, color: '#9333ea', lbl: 'I', opt: { metallic: true, rimColor: '#f3e8ff' } });
        nodes.push({ x: cx + dx * halfBond, y: cy + dy * halfBond, z: cz + dz * halfBond, r: 10.6, color: '#9333ea', lbl: 'I', opt: { metallic: true, rimColor: '#f3e8ff' } });
        bonds.push([idx, idx + 1, false, { color: '#e9d5ff', width: 4.2 }]);
      });
      if (!melted) {
        const cubeLineOpt = { color: 'rgba(100, 116, 139, 0.42)', width: 1.4 };
        CUBE_12_EDGES.forEach(([a, b]) => bonds.push([frameBase + a * 2, frameBase + b * 2, false, cubeLineOpt]));
        const vdwOpt = { color: 'rgba(168, 85, 247, 0.40)', width: 1.45 };
        CUBE_FACE_CROSS.forEach(([a, b]) => bonds.push([cubeNodes[a], cubeNodes[b], true, vdwOpt]));
      }
    } else if (state.structKey === 'CO2') {
      // Exact Aristo Ch. 9 Fig 9.11 regular 14-molecule cubic dry-ice lattice (14 C + 28 O, oriented along body diagonals!)
      const cubeNodes = [];
      CUBE_14_SITES.forEach((c, i) => {
        const spread = melted ? 1.50 : 1.0;
        const fx = melted ? Math.sin(cam.t * 2.2 + i * 2.0) * 30 : Math.sin(cam.t * 13 + i) * vib * 0.45;
        const fy = melted ? Math.cos(cam.t * 1.9 + i * 1.6) * 26 : Math.cos(cam.t * 11 + i) * vib * 0.45;
        const cx = c[0] * spread + fx;
        const cy = c[1] * spread + fy;
        const cz = c[2] * spread;
        let [dx, dy, dz] = DIAG_DIRS[i % DIAG_DIRS.length];
        if (melted) {
          const rot = cam.t * 1.5 + i;
          const cr = Math.cos(rot), sr = Math.sin(rot);
          const ndx = dx * cr - dz * sr;
          dz = dx * sr + dz * cr;
          dx = ndx;
        }
        const coDist = 17.5;
        const idx = nodes.length;
        cubeNodes.push(idx + 1); // central C index
        if (i >= 8) molBubbles.push({ x: cx, y: cy, z: cz, r: 32, col: '#0284c7' });
        nodes.push({ x: cx - dx * coDist, y: cy - dy * coDist, z: cz - dz * coDist, r: 8.6, color: '#dc2626', lbl: 'O', opt: { rimColor: '#fecaca' } });
        nodes.push({ x: cx, y: cy, z: cz, r: 9.8, color: '#1e293b', lbl: 'C', opt: { metallic: true, rimColor: '#94a3b8' } });
        nodes.push({ x: cx + dx * coDist, y: cy + dy * coDist, z: cz + dz * coDist, r: 8.6, color: '#dc2626', lbl: 'O', opt: { rimColor: '#fecaca' } });
        bonds.push([idx, idx + 1, false, { color: '#cbd5e1', width: 2.6, order: 2 }]);
        bonds.push([idx + 1, idx + 2, false, { color: '#cbd5e1', width: 2.6, order: 2 }]);
      });
      if (!melted) {
        const cubeLineOpt = { color: 'rgba(100, 116, 139, 0.42)', width: 1.4 };
        CUBE_12_EDGES.forEach(([a, b]) => bonds.push([cubeNodes[a], cubeNodes[b], false, cubeLineOpt]));
        const vdwOpt = { color: 'rgba(2, 132, 199, 0.42)', width: 1.45 };
        CUBE_FACE_CROSS.forEach(([a, b]) => bonds.push([cubeNodes[a], cubeNodes[b], true, vdwOpt]));
      }
    }

    // Translucent 3D molecular aura bubbles around discrete molecules (CO₂ / I₂) + explanatory callouts!
    molBubbles.forEach(mb => {
      const pm = project({ x: mb.x, y: mb.y, z: mb.z }, w, h);
      items.push({
        z: pm.z + 16,
        draw: () => {
          if (typeof drawGlowOrb === 'function') drawGlowOrb(pm.x, pm.y, mb.r * pm.scale * 1.15, mb.col, 0.16);
          ctx.save();
          ctx.strokeStyle = mb.col === '#a855f7' ? 'rgba(168, 85, 247, 0.30)' : 'rgba(2, 132, 199, 0.30)';
          ctx.lineWidth = Math.max(1.0, 1.3 * pm.scale);
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, mb.r * pm.scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      });
    });

    if (typeof pushLabel3D === 'function') {
      if (state.structKey === 'CO2' || state.structKey === 'I2') {
        pushLabel3D(
          items, w, h,
          { x: 0, y: -96, z: 24 },
          zh ? '分子內：強共價鍵（熔化／昇華時完好不斷！）' : 'Inside molecule: Strong covalent bond (Stays INTACT!)',
          { color: '#047857', border: '#10b981', font: '800 10.8px sans-serif' }
        );
        pushLabel3D(
          items, w, h,
          { x: 0, y: 100, z: 24 },
          melted
            ? (zh ? '✓ 受熱只需克服分子間弱范德華力 → 低熔點／沸點！' : '✓ Only weak van der Waals\' forces overcome → Low m.p. / b.p.!')
            : (zh ? '分子與分子之間：微弱范德華力（受熱極易克服）' : 'Between molecules: Weak van der Waals\' forces (Easy to overcome)'),
          { color: '#b45309', border: '#f59e0b', font: '800 10.8px sans-serif' }
        );
      } else if (state.structKey === 'Diamond') {
        pushLabel3D(
          items, w, h,
          { x: 0, y: 100, z: 24 },
          zh ? '每個 C 以強共價鍵連向 4 個 C · 無離域電子（極高熔點 · 不導電）' : 'Each C forms 4 strong C–C bonds · 0 delocalised e⁻ (Very high m.p.)',
          { color: '#0f766e', border: '#14b8a6', font: '800 10.8px sans-serif' }
        );
      } else if (state.structKey === 'SiO2') {
        pushLabel3D(
          items, w, h,
          { x: 0, y: 102, z: 24 },
          zh ? '連續 3D 共價網絡（每個 Si 連 4 O、每個 O 連 2 Si · 無獨立分子！）' : 'Continuous 3D covalent network (Si: 4 O · O: 2 Si · NO discrete molecules!)',
          { color: '#0369a1', border: '#0284c7', font: '800 10.8px sans-serif' }
        );
      } else if ((state.structKey === 'NaCl' || state.structKey === 'CsCl') && !state.structHammer) {
        pushLabel3D(
          items, w, h,
          { x: 0, y: 102, z: 24 },
          isFreeIonic
            ? (zh ? '熔融／水溶液：離子不再固定，成為自由移動離子 (可導電 ✓)！' : 'Molten / Aqueous: Ions become MOBILE IONS (Conducts ✓)!')
            : (zh ? '巨型離子晶格：正負離子規則交替排列（無獨立分子 · 固態離子固定）' : 'Giant Ionic Lattice: Alternating ions (NO molecules · Fixed in solid)'),
          { color: isFreeIonic ? '#047857' : '#1d4ed8', border: isFreeIonic ? '#10b981' : '#3b82f6', font: '800 10.8px sans-serif' }
        );
      }
    }

    const proj = nodes.map(n => project(n, w, h));
    repulsionPairs.forEach(([ia, ib]) => {
      const pa = proj[ia], pb = proj[ib];
      if (!pa || !pb) return;
      items.push({
        z: (pa.z + pb.z) * 0.5 - 6,
        draw: () => {
          if (typeof drawGlowOrb === 'function') {
            drawGlowOrb((pa.x + pb.x) * 0.5, (pa.y + pb.y) * 0.5, 22 * ((pa.scale + pb.scale) * 0.5), '#ef4444', 0.36);
          }
          draw3DRepulsionArrow(ctx, pa, pb, '#dc2626');
        }
      });
    });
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
      let carrierReason = '';
      if (s.type === 'GM') {
        carrierReason = zh ? '含自由移動的離域電子 (delocalised e⁻)' : 'Contains mobile delocalised electrons';
      } else if (s.key === 'Graphite') {
        carrierReason = zh ? '層內含離域電子 (每個 C 餘 1 e⁻)' : 'Contains delocalised e⁻ along layers';
      } else if (s.type === 'GI') {
        carrierReason = conducts
          ? (zh ? '含自由移動的離子 (mobile ions)' : 'Contains mobile ions')
          : (zh ? '固態離子固定於晶格位置，不能自由移動' : 'Ions fixed in position (no mobile ions)');
      } else {
        carrierReason = zh ? '無自由移動離子，亦無離域電子' : 'No mobile ions or delocalised electrons';
      }
      draw3DBulbIndicator(ctx, w - 14, w < 640 ? 38 : 42, conducts, carrierReason, zh);
    }
  }

  // Scene 4B: Exact Aristo Ch. 9 Figure 9.23 5-Step Vertical Structure Deduction Flowchart (3D Holographic Board)
  function drawDeduceFlowScene(api) {
    const { ctx, w, h, state: cam } = api;
    const t = cam.t;
    const zh = state.lang === 'zh';
    const c = DEDUCE_CASES[state.deduceKey];

    // Map each known case cleanly onto the exact 5-step Aristo Fig 9.23 flowchart
    const mpNumMatch = String(c.mp || '').replace(/−/g, '-').match(/-?\d+(\.\d+)?/);
    const mpVal = mpNumMatch ? Number(mpNumMatch[0]) : 500;
    const q1 = (c.key === 'Hg' || c.key === 'HCl'); // Gas or liquid at room conditions?
    const q2 = !q1 && mpVal < 300;                  // Low melting point?
    const q3 = !q1 && !q2 && Boolean(c.solidCond);  // Conducts electricity in solid state?
    const q4 = !q1 && !q2 && !q3 && (Boolean(c.meltCond) || Boolean(c.aqCond)); // Conducts molten or aqueous?
    const q5 = !q1 && !q2 && !q3 && !q4 && mpVal >= 1000; // Very high melting point?

    const reachedStep = q1 ? 1 : (q2 ? 2 : (q3 ? 3 : (q4 ? 4 : 5)));
    const isExceptionDetour = c.key === 'Hg' || c.key === 'Graphite';

    const holo = createHoloBoard3D(api);
    activeHolo = holo;

    try {
      const qX1 = 42, qX2 = 432, qH = 44;
      const rX1 = 516, rX2 = 824, rH = 46;
      const rowYs = [96, 166, 236, 306, 376];
      const qMidX = (qX1 + qX2) * 0.5;

      const drawFlowArrow = (x1, y1, x2, y2, active, col = '#0284c7', label = '', vz = -8) => {
        const p1 = holoPt(x1, y1, vz);
        const p2 = holoPt(x2, y2, vz);
        ctx.save();
        if (active) {
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.25)';
          ctx.lineWidth = Math.max(4.5, 7 * p1.s);
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        }
        ctx.strokeStyle = active ? col : 'rgba(100, 116, 139, 0.45)';
        ctx.fillStyle = active ? col : 'rgba(100, 116, 139, 0.45)';
        ctx.lineWidth = Math.max(1.4, (active ? 2.8 : 1.7) * p1.s);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const hl = Math.max(6.5, (active ? 9.5 : 7.5) * p2.s);
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p2.x - hl * Math.cos(ang - 0.45), p2.y - hl * Math.sin(ang - 0.45));
        ctx.lineTo(p2.x - hl * Math.cos(ang + 0.45), p2.y - hl * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (label) {
          drawHoloText3D(ctx, label, (x1 + x2) * 0.5 + (x1 === x2 ? 22 : 0), (y1 + y2) * 0.5 - (y1 === y2 ? 11 : 0), {
            vz: vz - 2,
            font: active ? '800 11px sans-serif' : '700 10px sans-serif',
            color: active ? col : '#64748b'
          });
        }
        return { x1, y1, x2, y2, vz };
      };

      const questions = [
        { zh: '1. 常溫下是氣體或液體？', en: '1. Gas or liquid at room conditions?' },
        { zh: '2. 熔點偏低？', en: '2. Low melting point?' },
        { zh: '3. 固態時能導電？', en: '3. Conducts electricity in solid state?' },
        { zh: '4. 熔融或水溶液能導電？', en: '4. Conducts when molten or aqueous?' },
        { zh: '5. 熔點極高？', en: '5. Very high melting point?' }
      ];

      // Draw vertical "No" connectors between the 5 question boxes
      const activeSegs = [];
      for (let i = 0; i < 4; i++) {
        const isActiveNo = reachedStep > i + 1;
        const seg = drawFlowArrow(qMidX, rowYs[i] + qH * 0.5, qMidX, rowYs[i + 1] - qH * 0.5, isActiveNo, '#0284c7', zh ? '否 No' : 'No', -7);
        if (isActiveNo) activeSegs.push(seg);
      }

      // Draw the 5 stepped 3D frosted crystal question boxes
      for (let i = 0; i < 5; i++) {
        const step = i + 1;
        const isOnPath = step <= reachedStep;
        const isDeciding = step === reachedStep;
        const y1 = rowYs[i] - qH * 0.5;
        const y2 = rowYs[i] + qH * 0.5;
        drawHoloPlaque3D(ctx, qX1, y1, qX2, y2, {
          vz: isDeciding ? 10 : (isOnPath ? 16 : 24),
          thickness: isDeciding ? 12 : 9,
          radius: 11,
          accent: isDeciding ? 'rgba(217, 119, 6, 0.85)' : (isOnPath ? 'rgba(2, 132, 199, 0.72)' : 'rgba(148, 163, 184, 0.52)'),
          tintTop: isDeciding ? 'rgba(255, 251, 235, 0.96)' : (isOnPath ? 'rgba(240, 249, 255, 0.94)' : 'rgba(255, 255, 255, 0.82)'),
          tintBot: isDeciding ? 'rgba(254, 243, 199, 0.92)' : (isOnPath ? 'rgba(224, 242, 254, 0.88)' : 'rgba(241, 245, 249, 0.78)')
        });
        drawHoloText3D(ctx, zh ? questions[i].zh : questions[i].en, qMidX, rowYs[i], {
          vz: isDeciding ? -8 : 2,
          font: isDeciding ? '800 12.2px sans-serif' : (isOnPath ? '700 11.8px sans-serif' : '600 11.4px sans-serif'),
          color: isDeciding ? '#92400e' : (isOnPath ? '#0c4a6e' : '#475569')
        });
      }

      // Right column: Exact 4 structure outcome boxes aligned to Fig 9.23
      const outcomes = [
        { id: 'SM', y: (rowYs[0] + rowYs[1]) * 0.5, zh: '簡單分子結構', en: 'Simple molecular structure', col: '#9333ea', noteZh: '★ 例外：汞 (Hg) 液態但屬金屬', noteEn: '★ Exc: Mercury (Hg) is Giant Metallic!' },
        { id: 'GM', y: rowYs[2], zh: '巨型金屬結構', en: 'Giant metallic structure', col: '#ea580c', noteZh: '★ 例外：石墨導電但屬巨型共價', noteEn: '★ Exc: Graphite is Giant Covalent!' },
        { id: 'GI', y: rowYs[3], zh: '巨型離子結構', en: 'Giant ionic structure', col: '#2563eb', noteZh: '', noteEn: '' },
        { id: 'GC', y: rowYs[4], zh: '巨型共價結構', en: 'Giant covalent structure', col: '#0d9488', noteZh: '', noteEn: '' }
      ];

      // Draw "Yes →" horizontal arrows from each question to its outcome box
      const yesTargets = [
        { fromIdx: 0, toY: outcomes[0].y - 11, hit: reachedStep === 1 },
        { fromIdx: 1, toY: outcomes[0].y + 11, hit: reachedStep === 2 },
        { fromIdx: 2, toY: outcomes[1].y, hit: reachedStep === 3 },
        { fromIdx: 3, toY: outcomes[2].y, hit: reachedStep === 4 },
        { fromIdx: 4, toY: outcomes[3].y, hit: reachedStep === 5 }
      ];
      yesTargets.forEach(yt => {
        const seg = drawFlowArrow(qX2, rowYs[yt.fromIdx], rX1, yt.toY, yt.hit, yt.hit ? '#d97706' : '#64748b', zh ? '是 Yes' : 'Yes', -7);
        if (yt.hit) activeSegs.push(seg);
      });

      outcomes.forEach(o => {
        const isRes = c.result === o.id;
        const isDetourSrc = (c.key === 'Hg' && o.id === 'SM') || (c.key === 'Graphite' && o.id === 'GM');
        const y1 = o.y - rH * 0.5;
        const y2 = o.y + rH * 0.5;
        drawHoloPlaque3D(ctx, rX1, y1, rX2, y2, {
          vz: isRes ? 6 : 22,
          thickness: isRes ? 14 : 9,
          radius: 13,
          accent: isRes ? o.col : (isDetourSrc ? '#dc2626' : 'rgba(148, 163, 184, 0.55)'),
          tintTop: isRes ? '#ffffff' : 'rgba(255, 255, 255, 0.85)',
          tintBot: isRes ? `${o.col}22` : 'rgba(248, 250, 252, 0.82)'
        });
        drawHoloText3D(ctx, (isRes ? '✓ ' : '') + (zh ? o.zh : o.en), (rX1 + rX2) * 0.5, o.y - (o.noteEn ? 7 : 0), {
          vz: isRes ? -10 : 0,
          font: isRes ? '800 13px sans-serif' : '700 12px sans-serif',
          color: isRes ? o.col : '#334155'
        });
        if (o.noteEn) {
          drawHoloText3D(ctx, zh ? o.noteZh : o.noteEn, (rX1 + rX2) * 0.5, o.y + 11, {
            vz: isRes ? -8 : 0,
            font: '700 9.6px sans-serif',
            color: isDetourSrc ? '#dc2626' : '#64748b'
          });
        }
      });

      // Animated golden tracer orb travelling smoothly down the active decision path!
      if (activeSegs.length > 0) {
        const segFloat = ((t * 0.9) % activeSegs.length);
        const si = Math.floor(segFloat);
        const u = segFloat - si;
        const s = activeSegs[si];
        const ox = s.x1 + (s.x2 - s.x1) * u;
        const oy = s.y1 + (s.y2 - s.y1) * u;
        const op = holoPt(ox, oy, (s.vz || -7) - 4);
        ctx.save();
        ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
        ctx.beginPath(); ctx.arc(op.x, op.y, 11 * op.s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(op.x, op.y, 5.2 * op.s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Highlight bottom status strip inside 3D board for exception cases (Hg / Graphite / HCl / DSE2021)
      if (isExceptionDetour || c.exc) {
        drawHoloText3D(
          ctx,
          `⚠️ ${zh ? c.excZh : c.excEn}  →  ${zh ? c.resZh : c.resEn}`,
          432, 418,
          { vz: -8, font: '800 11.8px sans-serif', color: '#dc2626' }
        );
      } else {
        drawHoloText3D(
          ctx,
          zh ? `Aristo Ch. 9 Fig 9.23 推理結果：${c.nameZh} → ${c.resZh}` : `Aristo Ch. 9 Fig 9.23 Result: ${c.nameEn} → ${c.resEn}`,
          432, 418,
          { vz: -6, font: '700 11.5px sans-serif', color: '#0369a1' }
        );
      }

      // Top HUD Header
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = TEX_INK;
      ctx.font = '800 14.5px sans-serif';
      ctx.fillText(
        zh ? `🧭 3D 課本 Fig 9.23 結構推理流程圖 · ${c.nameZh} (${c.srcZh})` : `🧭 3D Textbook Fig 9.23 Structure Deduction Flowchart · ${c.nameEn} (${c.srcZh})`,
        w * 0.5, 24, Math.max(180, w - 32)
      );
      ctx.fillStyle = '#0369a1';
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText(
        `m.p. ${c.mp}  |  b.p. ${c.bp}  |  ${zh ? '固態導電' : 'Solid'}: ${c.solidCond ? '✓' : '✗'}  |  ${zh ? '熔融/水溶' : 'Molten/Aq'}: ${c.meltCond ? '✓' : '✗'} / ${c.aqCond ? '✓' : '✗'}`,
        w * 0.5, 42, Math.max(180, w - 32)
      );
      ctx.restore();
    } finally {
      activeHolo = null;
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
        state.isoMassIdx = 0;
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
      const isoInfo = getActiveIsotopeInfo(el);
      const massNo = isoInfo.massNo;
      const nExact = isoInfo.nNeutrons;
      const grpTxt = getGroupText(el, zh);
      stageTitle.textContent = state.atomViewMode === 'diagram' && !state.nucleusZoom
        ? (zh ? `📘 3D 課本標準原子電子圖 · ${el.sym} (${el.zh})` : `📘 3D Textbook Electron Diagram · ${el.sym} (${el.en})`)
        : (zh ? `⚛️ 3D 原子與同位素模型 · ${massNo}${el.sym} (${el.zh})` : `⚛️ 3D Bohr Atom & Isotope Nucleus · ${massNo}${el.sym} (${el.en})`);
      stageSub.textContent = state.atomViewMode === 'diagram' && !state.nucleusZoom
        ? (zh ? 'Aristo Ch. 5 / Fig 7.2–7.5 課本畫法（3D 水晶全息層次）：圓心寫元素符號，電子按上／下／左／右成對排列' : 'Aristo Ch. 5 / Fig 7.2–7.5 textbook style in 3D holographic depth: element symbol at centre, electrons paired at N / S / E / W')
        : (zh ? '點擊上方週期表任意元素 · 滾輪縮放或按「🔬 放大原子核」檢視 3D 質子 (p⁺) 與中子 (n⁰)' : 'Click any element above · Scroll or toggle 🔬 Zoom Nucleus to inspect 3D protons (p⁺) & neutrons (n⁰)');
      stageToolbar.innerHTML = `
        <button class="chip ${state.atomViewMode === 'diagram' && !state.nucleusZoom ? 'bio active' : ''}" id="btnAtomDiagram">${state.atomViewMode === 'diagram' && !state.nucleusZoom ? (zh ? '⚛️ 返回 3D 原子模型' : '⚛️ Back to 3D Bohr Atom') : (zh ? '📘 3D 課本電子圖' : '📘 3D Textbook Diagram')}</button>
        <button class="chip ${state.nucleusZoom ? 'warm active' : ''}" id="btnNucZoom">${state.nucleusZoom ? (zh ? '🔭 縮小回全原子' : '🔭 Reset Atom View') : (zh ? '🔬 放大原子核 (p⁺ / n⁰)' : '🔬 Zoom Nucleus (p⁺ / n⁰)')}</button>
        <span style="opacity:.32;margin:0 2px;">|</span>
        <button class="chip ${el.sym === 'H' ? 'active' : ''}" data-qel="H">¹₁H (0 n⁰)</button>
        <button class="chip ${el.sym === 'C' ? 'active' : ''}" data-qel="C">¹²C / ¹³C / ¹⁴C</button>
        <button class="chip ${el.sym === 'He' ? 'active' : ''}" data-qel="He">He (Duplet)</button>
        <button class="chip ${el.sym === 'Na' ? 'active' : ''}" data-qel="Na">Na (2,8,1)</button>
        <button class="chip ${el.sym === 'Cl' ? 'active' : ''}" data-qel="Cl">³⁵Cl / ³⁷Cl</button>
        <button class="chip ${el.sym === 'Ca' ? 'active' : ''}" data-qel="Ca">Ca (2,8,8,2)</button>
      `;
      stageToolbar.querySelector('#btnAtomDiagram').addEventListener('click', () => {
        state.atomViewMode = (state.atomViewMode === 'diagram' && !state.nucleusZoom) ? '3d' : 'diagram';
        if (state.atomViewMode === 'diagram') state.nucleusZoom = false;
        renderAll();
      });
      stageToolbar.querySelector('#btnNucZoom').addEventListener('click', () => {
        state.nucleusZoom = !state.nucleusZoom;
        if (state.nucleusZoom) state.atomViewMode = '3d';
        stage3D.focusPose(0.28, 0.55, state.nucleusZoom ? 1.82 : 1.0, false);
        renderAll();
      });
      stageToolbar.querySelectorAll('[data-qel]').forEach(b => b.addEventListener('click', () => {
        const sym = b.dataset.qel;
        state.selectedEl = BY_SYM[sym];
        if (ISOTOPES[sym]) {
          state.isoKey = sym;
          state.isoPct = ISOTOPES[sym].iso[0].pct;
          state.isoMassIdx = 0;
        }
        renderAll();
      }));

      // Sub workbench: Toggle between Ch. 5 Isotope RAM & Nucleus Lab & Ch. 6 Group Trends Explorer
      const isRam = state.atomsSub === 'ram';
      const isoObj = ISOTOPES[state.isoKey];
      const isoEl = BY_SYM[isoObj.sym];
      const baseN = Math.max(0, isoObj.iso[0].m - isoEl.z);
      const p1 = state.isoPct;
      const p2 = Number((100 - p1).toFixed(1));
      const ramCalc = isoObj.iso.length === 2
        ? (isoObj.iso[0].m * p1 + isoObj.iso[1].m * p2) / 100
        : isoObj.iso.reduce((sum, it) => sum + it.m * (it.pct / 100), 0);
      const gt = GROUP_TRENDS[state.groupKey];

      subWorkbench.innerHTML = `
        <div class="card" style="background:var(--card-sub);">
          <div class="card-head">
            <div class="chip-row">
              <button class="chip ${isRam ? 'active' : ''}" id="btnSubRam">⚖️ ${zh ? 'Ch. 5 同位素 3D 原子核、天然同位素對照與 RAM' : 'Ch. 5 Isotopes (3D Nucleus, Comparison & RAM)'}</button>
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
                  <span><sup>${isoObj.iso[0].m}</sup>${isoObj.sym} ${zh ? '豐度' : 'Abundance'}: <strong class="slider-val" id="isoPct1Val">${p1.toFixed(1)}%</strong> ｜ <sup>${isoObj.iso[1].m}</sup>${isoObj.sym}: <strong class="slider-val" id="isoPct2Val">${p2.toFixed(1)}%</strong></span>
                  <span class="tag warm" id="isoRamTag">RAM = ${ramCalc.toFixed(2)}</span>
                </div>
                <input type="range" id="isoSlider" min="0" max="100" step="0.1" value="${p1}" />
              </div>
              <div class="causal-chain">
                <span class="causal-step" id="isoRamFormula">RAM = (${isoObj.iso[0].m} × ${p1.toFixed(1)}%) + (${isoObj.iso[1].m} × ${p2.toFixed(1)}%)</span>
                <span class="causal-arrow">=</span>
                <span class="causal-step" id="isoRamRes" style="color:var(--warm);">${ramCalc.toFixed(2)} ${zh ? '(無單位！以 ¹²C = 12.00 為基準)' : '(No units! ¹²C = 12.00 scale)'}</span>
                <span class="card-sub" style="margin-left:auto;">${zh ? `HKDSE 週期表數值：${isoObj.real}` : `HKDSE RAM: ${isoObj.real}`}</span>
              </div>
            ` : `
              <div class="causal-chain">
                <span class="causal-step">${isoObj.iso.map(it => `<sup>${it.m}</sup>${isoObj.sym} (${zh ? it.abZh : it.abEn})`).join(' + ')}</span>
                <span class="causal-arrow">=</span>
                <span class="causal-step" style="color:var(--warm);">${ramCalc.toFixed(2)} ${zh ? '(無單位！)' : '(No units!)'}</span>
                <span class="card-sub" style="margin-left:auto;">${zh ? `HKDSE 數值：${isoObj.real}` : `HKDSE RAM: ${isoObj.real}`}</span>
              </div>
            `}
            <div style="margin-top:12px;overflow-x:auto;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <strong style="font-size:12.8px;color:var(--ink);">🔬 ${zh ? `${isoObj.nameZh} 所有天然同位素對照表（點擊任何一行即時放大 3D 原子核對比中子數！）` : `Naturally Occurring Isotopes of ${isoObj.sym} (Click any row to zoom into 3D nucleus!)`}</strong>
                <span class="tag bio" style="font-size:11px;">${zh ? '相同電子排布 ⇒ 相同化學性質 · 不同中子數 ⇒ 略異物理性質' : 'Same e⁻ ⇒ SAME chemical properties · Diff. n⁰ ⇒ diff. physical properties'}</span>
              </div>
              <table class="chem-table">
                <thead>
                  <tr>
                    <th>${zh ? '同位素符號' : 'Isotope'}</th>
                    <th>${zh ? '質子 (p⁺)' : 'Protons (p⁺)'}</th>
                    <th>${zh ? '電子 (e⁻)' : 'Electrons (e⁻)'}</th>
                    <th>${zh ? '中子 (n⁰)' : 'Neutrons (n⁰)'}</th>
                    <th>${zh ? '天然豐度' : 'Natural Abundance'}</th>
                    <th>${zh ? '備註 / 3D 檢視' : 'Notes / 3D View'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${isoObj.iso.map((it, idx) => {
                    const nCnt = Math.max(0, it.m - isoEl.z);
                    const diffN = nCnt - baseN;
                    const activeRow = state.selectedEl.sym === isoObj.sym && state.isoMassIdx === idx;
                    return `
                      <tr class="clickable ${activeRow ? 'active-row' : ''}" data-isoidx="${idx}">
                        <td class="mono"><strong><sup>${it.m}</sup><sub>${isoEl.z}</sub>${isoObj.sym}</strong></td>
                        <td class="mono" style="color:#dc2626;"><strong>${isoEl.z}</strong></td>
                        <td class="mono" style="color:#2563eb;">${isoEl.z} (${isoEl.shells.join(',')})</td>
                        <td class="mono"><strong>${nCnt}</strong> ${diffN > 0 ? `<span class="tag warm" style="font-size:10px;padding:1px 5px;">+${diffN} n⁰</span>` : ''}</td>
                        <td class="mono">${zh ? it.abZh : it.abEn}</td>
                        <td>${zh ? it.labelZh : it.labelEn} ${activeRow && state.nucleusZoom ? '👁️' : ''}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <details class="dse-drawer workbench-extra">
              <summary>📋 ${zh ? '亞原子粒子參考表 (p⁺, n⁰, e⁻)' : 'Subatomic Particles Reference (p⁺, n⁰, e⁻)'}</summary>
              <div class="dse-drawer-body" style="overflow-x:auto;">
                <table class="chem-table">
                  <thead>
                    <tr>
                      <th>${zh ? '亞原子粒子' : 'Subatomic Particle'}</th>
                      <th>${zh ? '符號' : 'Symbol'}</th>
                      <th>${zh ? '位置' : 'Location'}</th>
                      <th>${zh ? '相對質量' : 'Relative Mass'}</th>
                      <th>${zh ? '相對電荷' : 'Relative Charge'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td><strong>${zh ? '質子 Proton' : 'Proton'}</strong></td><td class="mono">p⁺</td><td>${zh ? '原子核' : 'Nucleus'}</td><td class="mono">1</td><td class="mono" style="color:#dc2626;">+1</td></tr>
                    <tr><td><strong>${zh ? '中子 Neutron' : 'Neutron'}</strong></td><td class="mono">n⁰</td><td>${zh ? '原子核' : 'Nucleus'}</td><td class="mono">1</td><td class="mono">0</td></tr>
                    <tr><td><strong>${zh ? '電子 Electron' : 'Electron'}</strong></td><td class="mono">e⁻</td><td>${zh ? '核外電子層 (2n²)' : 'Shells (max 2n²)'}</td><td class="mono">${zh ? '極微 (可忽略)' : 'Negligible'}</td><td class="mono" style="color:#2563eb;">−1</td></tr>
                  </tbody>
                </table>
              </div>
            </details>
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
        state.isoMassIdx = 0;
        if (BY_SYM[state.isoKey]) state.selectedEl = BY_SYM[state.isoKey];
        renderAll();
      }));
      subWorkbench.querySelectorAll('[data-isoidx]').forEach(tr => tr.addEventListener('click', () => {
        state.isoMassIdx = Number(tr.dataset.isoidx);
        if (BY_SYM[state.isoKey]) state.selectedEl = BY_SYM[state.isoKey];
        state.nucleusZoom = true;
        stage3D.focusPose(0.28, 0.55, 1.82, false);
        renderAll();
      }));
      subWorkbench.querySelectorAll('[data-gk]').forEach(b => b.addEventListener('click', () => {
        state.groupKey = b.dataset.gk;
        renderAll();
      }));
      const sl = subWorkbench.querySelector('#isoSlider');
      if (sl) sl.addEventListener('input', e => {
        state.isoPct = Number(e.target.value);
        const curP1 = state.isoPct;
        const curP2 = Number((100 - curP1).toFixed(1));
        const curRam = (isoObj.iso[0].m * curP1 + isoObj.iso[1].m * curP2) / 100;
        const e1 = subWorkbench.querySelector('#isoPct1Val');
        const e2 = subWorkbench.querySelector('#isoPct2Val');
        const eTag = subWorkbench.querySelector('#isoRamTag');
        const eForm = subWorkbench.querySelector('#isoRamFormula');
        const eRes = subWorkbench.querySelector('#isoRamRes');
        if (e1) e1.textContent = `${curP1.toFixed(1)}%`;
        if (e2) e2.textContent = `${curP2.toFixed(1)}%`;
        if (eTag) eTag.textContent = `RAM = ${curRam.toFixed(2)}`;
        if (eForm) eForm.textContent = `RAM = (${isoObj.iso[0].m} × ${curP1.toFixed(1)}%) + (${isoObj.iso[1].m} × ${curP2.toFixed(1)}%)`;
        if (eRes) eRes.textContent = `${curRam.toFixed(2)} ${zh ? '(無單位！以 ¹²C = 12.00 為基準)' : '(No units! ¹²C = 12.00 scale)'}`;
      });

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
          <details class="dse-drawer">
            <summary>📌 ${zh ? 'HKDSE 核心考點與常見陷阱' : 'HKDSE Key Rules & Common Traps'}</summary>
            <div class="dse-drawer-body">
              <div class="dse-box">
                ${zh
                  ? '• <strong>週期數 = 佔用電子層數</strong>；<strong>族數 (I–VII) = 最外層電子數</strong>。<br>• <strong>例外</strong>：(1) <strong>H</strong> 不屬任何一族；(2) <strong>He (2)</strong> 屬第 0 族 (滿雙電子組態)。'
                  : '• <strong>Period = occupied shells</strong>; <strong>Group (I–VII) = outermost e⁻</strong>.<br>• <strong>Exceptions</strong>: (1) <strong>H</strong> belongs to NO group; (2) <strong>He (2)</strong> is in Group 0 (duplet).'}
              </div>
              <div class="dse-box trap" style="margin-top:8px;">
                ${zh
                  ? '• <strong>同位素</strong>：電子數相同 ⇒ 化學性質<strong>完全相同 (same)</strong>。<br>• <strong>同族元素</strong>：最外層電子數相同 ⇒ 化學性質<strong>相似 (similar)</strong>。<br>• <strong>RAM</strong> 以 <strong>¹²C = 12.00</strong> 為基準，<strong>沒有單位</strong>！'
                  : '• <strong>Isotopes</strong>: same e⁻ ⇒ <strong>SAME</strong> chemical properties.<br>• <strong>Same Group</strong>: same outer e⁻ ⇒ <strong>SIMILAR</strong> chemical properties.<br>• <strong>RAM</strong> (¹²C = 12.00 scale) has <strong>NO units</strong>!'}
              </div>
            </div>
          </details>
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
        stageTitle.textContent = zh ? `⚡ 課本離子鍵電子圖與電子轉移 · ${pair.formula}` : `⚡ Textbook Ionic Electron Diagram · ${pair.formula}`;
        stageSub.textContent = zh ? 'Aristo Ch. 7 課本畫法：左邊逐個原子轉移電子 → 右邊 HKDSE 標準方括號電子圖（可切換最外層 / 全部電子層）' : 'Aristo Ch. 7 style: atom-by-atom electron transfer (left) → HKDSE exam bracket diagram (right)';

        subWorkbench.innerHTML = `
          ${state.ionicNotice ? `<div class="dse-box trap" style="margin-bottom:10px;">${state.ionicNotice}</div>` : ''}
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row" style="margin-bottom:10px;">
              <button class="chip" data-ip="Na,Cl">NaCl</button>
              <button class="chip" data-ip="Li,O">Li₂O</button>
              <button class="chip" data-ip="Na,O">Na₂O</button>
              <button class="chip" data-ip="Mg,F">MgF₂</button>
              <button class="chip" data-ip="Mg,O">MgO</button>
              <button class="chip" data-ip="Mg,Cl">MgCl₂</button>
              <button class="chip" data-ip="Al,O">Al₂O₃</button>
              <button class="chip" data-ip="Ca,F">CaF₂</button>
              <button class="chip" data-ip="Na,N">Na₃N</button>
              <button class="chip ${state.ionicShellMode === 'all' ? 'warm active' : ''}" id="btnIonicShells" style="margin-left:auto;">${state.ionicShellMode === 'all' ? (zh ? '📘 全部電子層 (Fig 7.7)' : '📘 All Shells (Fig 7.7)') : (zh ? '📘 僅最外層 (考試標準)' : '📘 Outermost Only (Exam)')}</button>
              <button class="chip ${state.ionicAnimOn ? 'bio active' : ''}" id="btnIonicPlay">${state.ionicAnimOn ? (zh ? '⏸ 暫停轉移' : '⏸ Pause') : (zh ? '▶ 動畫轉移' : '▶ Animate')}</button>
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
          state.ionicAnimStartT = stage3D.state.t;
          state.ionicNotice = null;
          renderAll();
        }));
        subWorkbench.querySelector('#btnIonicShells').addEventListener('click', () => {
          state.ionicShellMode = state.ionicShellMode === 'outer' ? 'all' : 'outer';
          renderAll();
        });
        subWorkbench.querySelector('#btnIonicPlay').addEventListener('click', () => {
          state.ionicAnimOn = !state.ionicAnimOn;
          if (state.ionicAnimOn) state.ionicAnimStartT = stage3D.state.t;
          renderAll();
        });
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
            <details class="dse-drawer">
              <summary>⚠️ ${zh ? 'HKDSE 電子圖 (Dot-and-Cross) 必記規則' : 'HKDSE Dot-and-Cross Exam Rules'}</summary>
              <div class="dse-drawer-body">
                <div class="dse-box trap">
                  ${zh
                    ? `1. <strong>倍數寫在方括號前</strong>：如 <strong>2 [F]⁻</strong>（切勿寫作下標 [F]⁻₂）。<br>2. <strong>電荷格式為數字在先</strong>：如 <strong>2+、2−、3−</strong>（切勿寫 +2 或 −3）。<br>3. <strong>離子化合物無分子</strong>；<strong>NH₄Cl、NH₄NO₃</strong> 全由非金屬組成但屬<strong>離子化合物</strong>。<br>4. <strong>Be</strong> 與非金屬形成共價化合物（如 BeCl₂）。`
                    : `1. <strong>Multiplier IN FRONT</strong> of bracket: <strong>2 [F]⁻</strong> (NEVER [F]⁻₂).<br>2. <strong>Charge: number before sign</strong>: <strong>2+, 2−, 3−</strong>.<br>3. Ionic compounds have <strong>NO molecules</strong>; <strong>NH₄Cl & NH₄NO₃</strong> are <strong>IONIC</strong>.<br>4. <strong>Be</strong> forms covalent compounds (e.g. BeCl₂).`}
                </div>
              </div>
            </details>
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
              <div class="dse-box-title">🎮 ${zh ? '延伸練習：離子化合物配平拼圖' : 'Practice: Ionic Compound Puzzle'}</div>
              ${zh ? '點擊右上角「🧪 課題實驗與筆記」即開 Ionic Compound Puzzle 進行闖關配平！' : 'Open Topic Labs & Notes above to launch the Ionic Compound Puzzle!'}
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
        stageTitle.textContent = zh ? `🔗 課本共價鍵與配位共價鍵電子圖 · ${m.formula}` : `🔗 Textbook Covalent & Dative Electron Diagram · ${m.formula}`;
        stageSub.textContent = zh ? 'Aristo Ch. 8 課本重疊圓畫法：13 種分子與離子（全部支援共用電子 / 配位鍵成鍵動畫）' : 'Aristo Ch. 8 overlapping-circle style: 13 textbook species (all with interactive electron-sharing bond animations)';

        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row">
              ${Object.keys(COV_MOLS).map(k => `<button class="chip ${state.covMolKey === k ? (COV_MOLS[k].dative ? 'warm active' : 'active') : ''}" data-cm="${k}">${COV_MOLS[k].formula}${COV_MOLS[k].dative ? ' ★' : ''}</button>`).join('')}
            </div>
            ${m.dative ? `
              <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);">
                <div class="slider-row">
                  <span style="font-weight:700;color:var(--warm);">★ ${zh ? '配位共價鍵：孤電子對分享動畫進度 (NH₄⁺ / H₃O⁺ / BF₄⁻)' : 'Dative Bond: Lone-Pair Sharing Progress Scrubber'}</span>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="slider-val" id="datProgVal">${Math.round(state.dativeProgress * 100)}%</span>
                    <button class="chip ${state.dativeAnimOn ? 'warm active' : ''}" id="btnDatPlay">${state.dativeAnimOn ? (zh ? '⏸ 暫停分享動畫' : '⏸ Pause') : (zh ? '▶ 動畫演示分享' : '▶ Animate')}</button>
                  </div>
                </div>
                <input type="range" id="datProg" min="0" max="100" value="${Math.round(state.dativeProgress * 100)}" />
              </div>
            ` : `
              <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);">
                <div class="slider-row">
                  <span style="font-weight:700;color:#0284c7;">🔗 ${zh ? '共價鍵形成：共用電子成鍵動畫進度' : 'Covalent Bond Formation: Electron-Sharing Animation Progress'}</span>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="slider-val" id="covProgVal">${Math.round(state.covProgress * 100)}%</span>
                    <button class="chip ${state.covAnimOn ? 'active' : ''}" id="btnCovPlay">${state.covAnimOn ? (zh ? '⏸ 暫停共用動畫' : '⏸ Pause') : (zh ? '▶ 動畫演示共用' : '▶ Animate')}</button>
                  </div>
                </div>
                <input type="range" id="covProg" min="0" max="100" value="${Math.round(state.covProgress * 100)}" />
              </div>
            `}
          </div>
        `;
        subWorkbench.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => {
          state.covMolKey = b.dataset.cm;
          state.dativeAnimStartT = stage3D.state.t;
          state.covAnimStartT = stage3D.state.t;
          renderAll();
        }));
        const btnDatPlay = subWorkbench.querySelector('#btnDatPlay');
        if (btnDatPlay) btnDatPlay.addEventListener('click', () => {
          state.dativeAnimOn = !state.dativeAnimOn;
          if (state.dativeAnimOn) state.dativeAnimStartT = stage3D.state.t;
          renderAll();
        });
        const datProg = subWorkbench.querySelector('#datProg');
        if (datProg) datProg.addEventListener('input', e => {
          state.dativeAnimOn = false;
          state.dativeProgress = Number(e.target.value) / 100;
          const lbl = subWorkbench.querySelector('#datProgVal');
          if (lbl) lbl.textContent = `${e.target.value}%`;
        });
        const btnCovPlay = subWorkbench.querySelector('#btnCovPlay');
        if (btnCovPlay) btnCovPlay.addEventListener('click', () => {
          state.covAnimOn = !state.covAnimOn;
          if (state.covAnimOn) state.covAnimStartT = stage3D.state.t;
          renderAll();
        });
        const covProg = subWorkbench.querySelector('#covProg');
        if (covProg) covProg.addEventListener('input', e => {
          state.covAnimOn = false;
          state.covProgress = Number(e.target.value) / 100;
          const lbl = subWorkbench.querySelector('#covProgVal');
          if (lbl) lbl.textContent = `${e.target.value}%`;
        });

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
            <details class="dse-drawer">
              <summary>📖 ${zh ? '共價鍵與配位共價鍵考評要點' : 'Covalent & Dative Bond Key Rules'}</summary>
              <div class="dse-drawer-body">
                <div class="dse-box good">
                  ${zh
                    ? '<strong>共價鍵定義</strong>：<strong>共用電子（負電）</strong>與兩個鍵合原子的<strong>原子核（正電）</strong>之間的方向性靜電引力。'
                    : '<strong>Covalent bond</strong>: directional electrostatic attraction between the <strong>shared electrons (−)</strong> and the <strong>two nuclei (+)</strong> of the bonded atoms.'}
                </div>
                <div class="dse-box" style="margin-top:8px;">
                  ${zh
                    ? '<strong>配位共價鍵</strong>：(1) 供體擁有<strong>孤電子對</strong>（NH₃、H₂O、F⁻）；(2) 受體最外電子層有<strong>空位</strong>（未達穩定雙電子／八隅體，如 H⁺、BF₃）。結構式以箭頭表示：<strong>N → H、O → H、F → B</strong>。'
                    : '<strong>Dative covalent bond</strong>: (1) Donor with a <strong>lone pair</strong> (NH₃, H₂O, F⁻); (2) Acceptor with a <strong>vacant site in its outermost shell</strong> (H⁺, BF₃). Shown as <strong>N → H, O → H, F → B</strong>.'}
                </div>
              </div>
            </details>
          </div>
        `;
      } else if (sub === 'metallic') {
        stageTitle.textContent = zh ? '🧲 由金屬原子構成金屬鍵：離域電子海模擬 (Ch. 7.1)' : '🧲 From Metal Atoms to Metallic Bond: Sea of Delocalised e⁻';
        stageSub.textContent = zh ? '先觀察中性金屬原子如何釋出最外層電子形成金屬鍵，再測試外力敲擊（展性）與接通電源（導電）' : 'Watch neutral metal atoms release outer e⁻ to form a metallic bond, then test hammering & conductivity';
        subWorkbench.innerHTML = `
          <div class="card" style="background:var(--card-sub);">
            <div class="chip-row" style="margin-bottom:10px;">
              <button class="chip ${state.metalFormAnim ? 'active' : ''}" id="btnMetForm">🌱 ${state.metalFormAnim ? (zh ? '⏸ 暫停成鍵動畫' : '⏸ Pause Bond Formation') : (zh ? '▶ 演示：由金屬原子形成金屬鍵' : '▶ Replay: Atoms → Metallic Bond')}</button>
              <button class="chip ${state.metalHammer ? 'warm active' : ''}" id="btnMetHam">🔨 ${zh ? '外力敲擊測試 (展性與延性)' : 'Hammer Test (Malleability)'}</button>
              <button class="chip ${state.metalVoltage ? 'bio active' : ''}" id="btnMetVolt">⚡ ${zh ? '接通電源 (導電測試)' : 'Apply Voltage (Conductivity)'}</button>
            </div>
            <div class="slider-row">
              <span>${zh ? '手動觀察成鍵過程：0% 中性金屬原子 → 100% 金屬陽離子 + 離域電子海' : 'Bond Formation Scrubber: 0% Neutral Metal Atoms → 100% Metal Ions + Delocalised e⁻ Sea'}</span>
              <span class="slider-val" id="metFormVal">${Math.round((state.metalFormProg ?? 1) * 100)}%</span>
            </div>
            <input type="range" id="metFormRange" min="0" max="100" value="${Math.round((state.metalFormProg ?? 1) * 100)}" />
          </div>
        `;
        subWorkbench.querySelector('#btnMetForm').addEventListener('click', () => {
          state.metalFormAnim = !state.metalFormAnim;
          if (!state.metalFormAnim) state.metalFormProg = 1;
          else { state.metalHammer = false; state.metalVoltage = false; state.metalAnimStartT = stage3D.state.t; }
          renderAll();
        });
        subWorkbench.querySelector('#metFormRange').addEventListener('input', e => {
          state.metalFormAnim = false;
          state.metalFormProg = Number(e.target.value) / 100;
          const lbl = subWorkbench.querySelector('#metFormVal');
          if (lbl) lbl.textContent = `${e.target.value}%`;
        });
        subWorkbench.querySelector('#btnMetHam').addEventListener('click', () => {
          state.metalFormAnim = false; state.metalFormProg = 1;
          state.metalHammer = !state.metalHammer;
          renderAll();
        });
        subWorkbench.querySelector('#btnMetVolt').addEventListener('click', () => {
          state.metalFormAnim = false; state.metalFormProg = 1;
          state.metalVoltage = !state.metalVoltage;
          renderAll();
        });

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
            <details class="dse-drawer workbench-extra">
              <summary>📋 ${zh ? '物質組成粒子與化學鍵總結表' : 'Constituent Particles & Bonding Summary'}</summary>
              <div class="dse-drawer-body" style="overflow-x:auto;">
                <table class="chem-table">
                  <thead>
                    <tr>
                      <th>${zh ? '物質類別' : 'Substance Type'}</th>
                      <th>${zh ? '組成粒子' : 'Constituent Particles'}</th>
                      <th>${zh ? '主要化學鍵' : 'Bonding'}</th>
                      <th>${zh ? '方向性' : 'Directionality'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>${zh ? '金屬 (如 Cu, Na)' : 'Metals'}</td><td>${zh ? '金屬離子＋離域 e⁻' : 'Metal ions + delocalised e⁻'}</td><td>${zh ? '金屬鍵' : 'Metallic'}</td><td>${zh ? '非方向性' : 'Non-directional'}</td></tr>
                    <tr><td>${zh ? '非金屬 (如 O₂, S₈；C 除外)' : 'Non-metals'}</td><td>${zh ? '分子 (C 為原子)' : 'Molecules (C: atoms)'}</td><td>${zh ? '共價鍵' : 'Covalent'}</td><td>${zh ? '方向性 ★' : 'Directional ★'}</td></tr>
                    <tr><td>${zh ? '共價化合物 (如 H₂O, CO₂)' : 'Covalent compounds'}</td><td>${zh ? '分子 (Molecules)' : 'Molecules'}</td><td>${zh ? '共價鍵' : 'Covalent'}</td><td>${zh ? '方向性 ★' : 'Directional ★'}</td></tr>
                    <tr><td>${zh ? '離子化合物 (如 NaCl, <strong>NH₄NO₃</strong>)' : 'Ionic (incl. <strong>NH₄NO₃</strong>)'}</td><td>${zh ? '離子 (Ions · 無分子!)' : 'Ions (NO molecules!)'}</td><td>${zh ? '離子鍵' : 'Ionic'}</td><td>${zh ? '非方向性' : 'Non-directional'}</td></tr>
                  </tbody>
                </table>
              </div>
            </details>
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
        const fmtStructLbl = k => k.replace(/(\d+)/g, '<sub>$1</sub>');
        stageToolbar.innerHTML = subTabsHtml + Object.keys(STRUCTURES).map(k => `<button class="chip ${state.structKey === k ? 'active' : ''}" data-sk="${k}">${fmtStructLbl(k)}</button>`).join('');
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
                  <tr><td><strong>${zh ? '粒子與維繫引力' : 'Forces & Particles'}</strong></td><td>${zh ? '<strong>金屬陽離子</strong>與<strong>離域電子海</strong>之間的強金屬鍵' : 'Strong metallic bonds between <strong>metal cations</strong> & <strong>sea of delocalised e⁻</strong>'}</td><td>${zh ? '<strong>正負離子</strong>之間的強離子鍵' : 'Strong ionic bonds between <strong>oppositely charged ions</strong>'}</td><td>${zh ? '<strong>原子</strong>之間的強共價鍵網絡（石墨<strong>層與層之間</strong>為弱范德華力）' : 'Strong covalent bonds between <strong>atoms</strong> (weak VDW between <strong>layers</strong> in graphite)'}</td><td>${zh ? '分子內<strong>原子間</strong>為強共價鍵；<strong>分子之間</strong>為弱范德華力' : '<strong>Strong covalent bonds</strong> between atoms within molecules; <strong>weak VDW forces</strong> between molecules'}</td></tr>
                  <tr><td><strong>${zh ? '常溫狀態' : 'State (r.t.p.)'}</strong></td><td>${zh ? '固體（<strong>Hg 液體 ★</strong>）' : 'Solid (<strong>Hg liquid ★</strong>)'}</td><td>${zh ? '固體' : 'Solid'}</td><td>${zh ? '固體' : 'Solid'}</td><td>${zh ? '氣體 / 液體 / 固體' : 'Gas / liquid / solid'}</td></tr>
                  <tr><td><strong>${zh ? '熔點' : 'm.p.'}</strong></td><td>${zh ? '高（Hg −39°C 例外）' : 'High (Hg −39°C)'}</td><td>${zh ? '高' : 'High'}</td><td>${zh ? '極高' : 'Very high'}</td><td>${zh ? '低' : 'Low'}</td></tr>
                  <tr><td><strong>${zh ? '硬度' : 'Hardness'}</strong></td><td>${zh ? '堅硬、具展性及延性（<strong>第 I 族鹼金屬質軟 ★</strong>）' : 'Hard, malleable & ductile (<strong>Group I metals are soft ★</strong>)'}</td><td>${zh ? '堅硬但脆' : 'Hard & brittle'}</td><td>${zh ? '極硬（<strong>石墨軟且脆</strong>）' : 'Very hard (<strong>graphite soft & brittle</strong>)'}</td><td>${zh ? '固體通常易碎 (usually brittle)' : 'Solids usually brittle'}</td></tr>
                  <tr><td><strong>${zh ? '溶於水' : 'In water'}</strong></td><td>${zh ? '不溶（部分反應）' : 'Insoluble'}</td><td>${zh ? '通常溶於水' : 'Usually soluble'}</td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '多數不溶／微溶（I₂ 棕色；糖/HCl 溶）' : 'Usually insol./sl. sol.'}</td></tr>
                  <tr><td><strong>${zh ? '溶於有機溶劑' : 'In org. solvents'}</strong></td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '通常不溶' : 'Usually insoluble'}</td><td>${zh ? '不溶' : 'Insoluble'}</td><td>${zh ? '多數易溶（I₂ 庚烷紫色）' : 'Usually soluble (I₂ purple)'}</td></tr>
                  <tr><td><strong>${zh ? '導電性' : 'Conductivity'}</strong></td><td>${zh ? '固 / 液態皆導電（離域 e⁻）' : 'Solid & molten (delocalised e⁻)'}</td><td>${zh ? '固態 ✗；熔融 / 水溶 ✓（自由離子）' : 'Solid ✗; molten/aq ✓ (mobile ions)'}</td><td>${zh ? '不導電（<strong>石墨固態導電 ★</strong>）' : 'Non-conductor (<strong>graphite ✓ ★</strong>)'}</td><td>${zh ? '不導電（<strong>HCl/NH₃ 水溶液 ✓ ★</strong>）' : 'Non-conductor (<strong>HCl/NH₃ aq ✓ ★</strong>)'}</td></tr>
                </tbody>
              </table>

              <div class="card-head" style="margin-top:14px;">
                <h3 class="card-title">🪨 ${zh ? '碳同素異形體（金剛石、石墨、石墨烯）與石墨烷（化合物）對照' : 'Carbon Allotropes (Diamond, Graphite, Graphene) vs Graphane (Compound)'}</h3>
              </div>
              <table class="chem-table">
                <thead>
                  <tr><th>${zh ? '物質' : 'Substance'}</th><th>${zh ? '每個 C 成鍵數' : 'Bonds / C'}</th><th>${zh ? '離域電子' : 'Delocalised e⁻'}</th><th>${zh ? '導電性' : 'Conducts?'}</th><th>${zh ? '關鍵特徵與用途' : 'Key Features & Uses'}</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>${zh ? 'Diamond 金剛石' : 'Diamond'}</strong></td><td>${zh ? '4 C (四面體)' : '4 C (tetrahedral)'}</td><td>0</td><td>✗</td><td>${zh ? '碳同素異形體；極硬、m.p. 3550°C；鑽頭、玻璃切割器' : 'Carbon allotrope; hardest, 3550°C; drill bits, cutters'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphite 石墨' : 'Graphite'}</strong></td><td>${zh ? '3 C (多層六角)' : '3 C (hexagonal layers)'}</td><td>1</td><td>✓</td><td>${zh ? '碳同素異形體；黑色、軟滑但脆、3730°C；電極（非電線！）' : 'Carbon allotrope; black, soft & brittle, 3730°C; electrodes (NOT wires!)'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphene 石墨烯' : 'Graphene'}</strong></td><td>${zh ? '3 C (<strong>單層</strong>六角)' : '3 C (<strong>single</strong> hex layer)'}</td><td>1</td><td>✓</td><td>${zh ? '碳同素異形體（純碳單層巨型共價）；極強、比鋼低密度、抗腐蝕' : 'Carbon allotrope (pure-C single layer giant covalent); very strong, low density'}</td></tr>
                  <tr><td><strong>${zh ? 'Graphane 石墨烷' : 'Graphane'}</strong> <span class="tag warm" style="font-size:10px;padding:1px 6px;">${zh ? '化合物，非同素異形體' : 'Compound, NOT allotrope'}</span></td><td>3 C + 1 H</td><td>0</td><td>✗ (${zh ? '絕緣' : 'Insulator'})</td><td>${zh ? '石墨烯加氫產物 (CH)ₙ — 共價化合物（非碳同素異形體！），無離域電子 (p.171 Q11)' : 'Hydrogenated graphene (CH)ₙ — covalent compound (NOT a carbon allotrope), no delocalised e⁻ (p.171 Q11)'}</td></tr>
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
          // Clickable 8-substance comparison table (neatly hidden during Tour Focus Mode so 3D lattice shines!)
          subWorkbench.innerHTML = `
            <div class="card workbench-extra" style="background:var(--card-sub);overflow-x:auto;">
              <div class="card-head">
                <h3 class="card-title">📊 ${zh ? '8 種經典晶體結構快速切換（點擊列檢視 3D 模型）' : '8 Classic Structures Quick Switch (Click any row)'}</h3>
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
                      <td><strong>${fmtStructLbl(st.key)}</strong></td>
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
              <div class="dse-box good" style="margin-top:12px;">
                <div class="dse-box-title">🔗 ${zh ? '核心結構與導電性' : 'Bonding & Conductivity'}</div>
                <div><strong>${zh ? '引力：' : 'Forces: '}</strong>${zh ? s.forceZh : s.forceEn}</div>
                <div style="margin-top:4px;"><strong>${zh ? '導電：' : 'Conductivity: '}</strong>${zh ? s.condExplainZh : s.condExplainEn}</div>
              </div>
              <details class="dse-drawer">
                <summary>📌 ${zh ? '展開詳細微觀解釋、溶解度與考評陷阱' : 'More Details: Lattice, Solubility & Traps'}</summary>
                <div class="dse-drawer-body">
                  ${s.coordZh ? `<div class="dse-box"><div class="dse-box-title">🧊 ${zh ? '晶格排列' : 'Lattice Arrangement'}</div>${zh ? s.coordZh : s.coordEn}</div>` : ''}
                  <div class="dse-box good" style="margin-top:8px;">
                    <div class="dse-box-title">🔨 ${zh ? '機械與受熱表現' : 'Mechanical & Heating'}</div>
                    ${zh ? s.hammerZh : s.hammerEn}
                  </div>
                  <div class="dse-box" style="margin-top:8px;">
                    <div class="dse-box-title">💧 ${zh ? '溶解度' : 'Solubility'}</div>
                    <strong>${zh ? '水：' : 'Water: '}</strong>${zh ? s.solWaterZh : s.solWaterEn}<br>
                    <strong>${zh ? '有機溶劑：' : 'Organic: '}</strong>${zh ? s.solOrgZh : s.solOrgEn}
                  </div>
                  ${s.useZh ? `<div class="dse-box good" style="margin-top:8px;"><div class="dse-box-title">🛠️ ${zh ? '常見用途' : 'Uses'}</div>${zh ? s.useZh : s.useEn}</div>` : ''}
                  ${s.trapZh ? `<div class="dse-box trap" style="margin-top:8px;"><div class="dse-box-title">⚠️ ${zh ? 'HKDSE 陷阱' : 'HKDSE Trap'}</div>${zh ? s.trapZh : s.trapEn}</div>` : ''}
                </div>
              </details>
            </div>
          `;
          sidePanel.querySelector('#stTemp').addEventListener('input', e => {
            state.structTemp = Number(e.target.value);
            sidePanel.querySelector('.slider-val').textContent = `${state.structTemp} °C (${s.sublimes ? (zh ? '昇華' : 'subl.') : 'm.p.'} ${s.mp}°C)`;
          });
          sidePanel.querySelector('#stHam').addEventListener('click', () => {
            state.structHammer = !state.structHammer;
            if (state.structHammer) {
              state.structHammerStartT = stage3D.state.t;
              if (state.structKey === 'NaCl' || state.structKey === 'CsCl') {
                state.structVolt = false;
                state.structMolten = false;
              }
            }
            renderAll();
          });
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
          <h3 class="card-title">🏆 ${zh ? '分課題延伸練習與筆記' : 'More Topic Practice'}</h3>
          <p class="card-sub">${zh ? `完成本頁 ${CLICK_QUIZ.length + MCQ_QUIZ.length} 題精選導讀測驗後，可直接打開「課題實驗與筆記」挑戰 Topic II 40 題完整題庫及 Atom Ninja 街機！` : `After finishing the ${CLICK_QUIZ.length + MCQ_QUIZ.length} guided questions here, open Topic Labs & Notes for the Topic II 40-Q bank and Atom Ninja arcade!`}</p>
          <button class="tour-cta" style="width:100%;justify-content:center;margin-top:8px;" id="openToolsFromQuiz">🧪 ${zh ? '開啟課題實驗與 40 題庫' : 'Open Topic Labs & 40-Q Bank'}</button>
        </div>
      `;
      sidePanel.querySelector('#openToolsFromQuiz').addEventListener('click', () => toolbox.open());
    }
  }

  function resetQuiz(sub) {
    state.quizSub = sub;
    state.ptCollapsed = (sub !== 'click');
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

  // ---------- Interactive 8-Step Story Journey Roadmap & Friendly 3D Legend ----------
  const STORY_STEPS = [
    {
      idx: 0, act: 1,
      shortZh: '認識一粒原子', shortEn: '1 Atom',
      bridgeZh: '故事第 1 章（起點）：認識原子核 (p⁺, n⁰) 與電子層排布 —— 為何最外層未滿的原子渴望成鍵？',
      bridgeEn: 'Story Ch. 1 (Origin): Inside one atom (nucleus p⁺/n⁰ & shells) — why atoms with incomplete outer shells seek bonding!'
    },
    {
      idx: 1, act: 2,
      shortZh: '構成金屬鍵', shortEn: 'Metallic Bond',
      bridgeZh: '故事第 2 章（成鍵之路一）：金屬原子群聚時釋出最外層電子 → 金屬陽離子與離域電子海形成非方向性「金屬鍵」！',
      bridgeEn: 'Story Ch. 2 (Bond Path 1): Metal atoms release outer e⁻ → positive metal ions + sea of delocalised e⁻ form a metallic bond!'
    },
    {
      idx: 2, act: 2,
      shortZh: '離子鍵與化合物', shortEn: 'Ionic Bond',
      bridgeZh: '故事第 3 章（成鍵之路二）：金屬把電子轉移給非金屬 → 形成正負離子，靠靜電引力構成「離子鍵與離子化合物」！',
      bridgeEn: 'Story Ch. 3 (Bond Path 2): Metal atoms transfer e⁻ to non-metal atoms → oppositely charged ions form an ionic compound!'
    },
    {
      idx: 3, act: 2,
      shortZh: '共價鍵與化合物', shortEn: 'Covalent Bond',
      bridgeZh: '故事第 4 章（成鍵之路三）：非金屬原子互相共用最外層電子 → 共用電子與兩原子核形成方向性「共價鍵與共價化合物」！',
      bridgeEn: 'Story Ch. 4 (Bond Path 3): Non-metal atoms share outer e⁻ → shared electrons attract both nuclei to form covalent molecules!'
    },
    {
      idx: 4, act: 3,
      shortZh: '巨型金屬結構', shortEn: 'Giant Metallic',
      bridgeZh: '故事第 5 章（建構物質一）：無方向性的金屬鍵將萬億金屬陽離子規則排列於離域電子海中 → 構成「巨型金屬結構」！',
      bridgeEn: 'Story Ch. 5 (Structure 1): Metallic bonds pack metal cations regularly in a 3D delocalised e⁻ sea → Giant Metallic Structure!'
    },
    {
      idx: 5, act: 3,
      shortZh: '巨型離子結構', shortEn: 'Giant Ionic',
      bridgeZh: '故事第 6 章（建構物質二）：正負離子以強離子鍵三維交替排列（並無獨立分子！）→ 構成高熔點、硬而脆的「巨型離子結構」！',
      bridgeEn: 'Story Ch. 6 (Structure 2): Alternating cations & anions pack continuously (NO molecules!) → hard, brittle Giant Ionic Structure!'
    },
    {
      idx: 6, act: 3,
      shortZh: '巨型共價結構', shortEn: 'Giant Covalent',
      bridgeZh: '故事第 7 章（建構物質三）：非金屬原子以強共價鍵無限延伸成三維網絡或稠合六角層 → 構成「巨型共價結構」（金剛石、SiO₂、石墨）！',
      bridgeEn: 'Story Ch. 7 (Structure 3): Atoms link endlessly via strong covalent bonds into 3D networks/layers → Giant Covalent Structure!'
    },
    {
      idx: 7, act: 3,
      shortZh: '簡單分子結構', shortEn: 'Simple Molecular',
      bridgeZh: '故事第 8 章（建構物質四）：分子內為強共價鍵（受熱不斷！），但獨立分子之間僅靠微弱范德華力聚集 → 低熔點的「簡單分子結構」！',
      bridgeEn: 'Story Ch. 8 (Structure 4): Strong covalent bonds inside discrete molecules, but only weak van der Waals\' forces between molecules!'
    }
  ];

  function detectActiveStoryStep() {
    if (state.mode === 'atoms') return 0;
    if (state.mode === 'covalent' && state.covSubMode === 'metallic') return 1;
    if (state.mode === 'ionic') return 2;
    if (state.mode === 'covalent') return 3;
    if (state.mode === 'structures') {
      if (state.structSub === 'deduce') {
        const res = (DEDUCE_CASES[state.deduceKey] || {}).result;
        if (res === 'GM') return 4;
        if (res === 'GI') return 5;
        if (res === 'GC') return 6;
        return 7;
      }
      const st = STRUCTURES[state.structKey];
      if (!st || st.type === 'GM') return 4;
      if (st.type === 'GI') return 5;
      if (st.type === 'GC') return 6;
      return 7;
    }
    return -1;
  }

  function jumpToStoryStep(stepIdx) {
    const dockEl = document.getElementById('tourDock');
    if (dockEl && dockEl.classList.contains('open') && typeof tour !== 'undefined' && tour) {
      tour.go(stepIdx);
      return;
    }
    state.pulseSyms = [];
    if (stepIdx === 0) {
      state.mode = 'atoms'; state.atomViewMode = '3d'; state.nucleusZoom = false;
      state.selectedEl = BY_SYM.Na; state.ptCollapsed = false;
      stage3D.focusPose(0.30, 0.46, 1.05, false);
    } else if (stepIdx === 1) {
      state.mode = 'covalent'; state.covSubMode = 'metallic'; state.ptCollapsed = true;
      state.metalHammer = false; state.metalVoltage = false; state.metalFormAnim = true; state.metalAnimStartT = stage3D.state.t;
      stage3D.focusPose(0.28, 0.44, 1.05, false);
    } else if (stepIdx === 2) {
      state.mode = 'ionic'; state.ionicSub = 'transfer'; state.ptCollapsed = true;
      state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.N; state.ionicAnimOn = true; state.ionicAnimStartT = stage3D.state.t;
      stage3D.focusPose(0.22, 0.34, 1.0, false);
    } else if (stepIdx === 3) {
      state.mode = 'covalent'; state.covSubMode = 'covalent'; state.ptCollapsed = true;
      state.covMolKey = 'H2O'; state.covAnimOn = true; state.covAnimStartT = stage3D.state.t;
      stage3D.focusPose(0.22, 0.34, 1.0, false);
    } else if (stepIdx === 4) {
      state.mode = 'structures'; state.structSub = 'models'; state.ptCollapsed = true;
      state.structKey = 'Cu'; state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
      stage3D.focusPose(0.28, 0.44, 1.06, false);
    } else if (stepIdx === 5) {
      state.mode = 'structures'; state.structSub = 'models'; state.ptCollapsed = true;
      state.structKey = 'NaCl'; state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
      stage3D.focusPose(0.28, 0.48, 1.04, false);
    } else if (stepIdx === 6) {
      state.mode = 'structures'; state.structSub = 'models'; state.ptCollapsed = true;
      state.structKey = 'Diamond'; state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
      stage3D.focusPose(0.30, 0.52, 1.08, false);
    } else if (stepIdx === 7) {
      state.mode = 'structures'; state.structSub = 'models'; state.ptCollapsed = true;
      state.structKey = 'CO2'; state.structTemp = -100; state.structHammer = false; state.structVolt = false; state.structMolten = false;
      stage3D.focusPose(0.26, 0.42, 1.05, false);
    }
    renderAll();
  }

  function renderStoryJourneyUI() {
    const zh = state.lang === 'zh';
    const activeIdx = detectActiveStoryStep();
    state.storyStep = activeIdx;

    if (storyMapCard) {
      const renderActSteps = (actNum) => {
        const list = STORY_STEPS.filter(s => s.act === actNum);
        return list.map((s, i) => `
          ${i > 0 ? '<span class="story-step-arrow">→</span>' : ''}
          <button type="button" class="story-step-btn ${s.idx === activeIdx ? 'active' : ''}" data-story="${s.idx}">
            <span class="story-step-num">${s.idx + 1}</span>
            <span>${zh ? s.shortZh : s.shortEn}</span>
          </button>
        `).join('');
      };

      storyMapCard.innerHTML = `
        <div class="story-map-head">
          <div class="story-map-title">
            <span>📖 ${zh ? '微觀世界探索故事線：由 1 粒原子 → 3 大化學鍵 → 4 大晶體結構' : 'Story Journey: From 1 Atom → 3 Chemical Bonds → 4 Crystal Structures'}</span>
            <span class="story-map-sub">${zh ? '（點擊任意章節即時跳轉，或按右方播放語音故事導讀）' : '(Click any chapter to explore, or play the narrated story tour)'}</span>
          </div>
          <button type="button" class="tour-cta" id="btnStoryTourStart" style="padding:5.5px 13px;font-size:12px;">
            ▶ ${zh ? '開始故事導讀 (粵 / 普 / EN)' : 'Play Story Tour'}
          </button>
        </div>
        <div class="story-acts-track">
          <div class="story-act-group act-1">
            <div class="story-act-lbl">⚛️ ${zh ? '第一幕 · 故事起點' : 'ACT I · ORIGIN'}</div>
            <div class="story-steps-row">${renderActSteps(1)}</div>
          </div>
          <div class="story-act-group act-2">
            <div class="story-act-lbl">⚡ ${zh ? '第二幕 · 原子如何成鍵與構成化合物' : 'ACT II · ATOMS FORM BONDS & COMPOUNDS'}</div>
            <div class="story-steps-row">${renderActSteps(2)}</div>
          </div>
          <div class="story-act-group act-3">
            <div class="story-act-lbl">💎 ${zh ? '第三幕 · 由化學鍵砌成四大物質結構' : 'ACT III · BONDS BUILD 4 STRUCTURES'}</div>
            <div class="story-steps-row">${renderActSteps(3)}</div>
          </div>
        </div>
      `;

      storyMapCard.querySelectorAll('[data-story]').forEach(btn => {
        btn.addEventListener('click', () => jumpToStoryStep(Number(btn.dataset.story)));
      });
      const startBtn = storyMapCard.querySelector('#btnStoryTourStart');
      if (startBtn) {
        startBtn.addEventListener('click', () => tour.open(activeIdx >= 0 ? activeIdx : 0));
      }
    }

    if (storyBridgeBanner) {
      if (activeIdx >= 0 && STORY_STEPS[activeIdx]) {
        const st = STORY_STEPS[activeIdx];
        storyBridgeBanner.innerHTML = `
          <span class="story-bridge-tag">${zh ? `故事第 ${activeIdx + 1}/8 章` : `STORY ${activeIdx + 1}/8`}</span>
          <span>${zh ? st.bridgeZh : st.bridgeEn}</span>
        `;
      } else {
        storyBridgeBanner.innerHTML = '';
      }
    }
  }

  function renderStageLegendUI() {
    if (!stageLegendBar) return;
    const zh = state.lang === 'zh';
    const dot = (c, t) => `<span class="legend-pill"><i class="legend-dot" style="background:${c};"></i>${t}</span>`;
    let html = `<strong style="color:var(--ink3);font-size:11px;">🎨 ${zh ? '3D 畫面圖例：' : '3D Visual Key:'}</strong>`;

    if (state.mode === 'atoms' || state.mode === 'quiz') {
      if (state.mode === 'atoms' && state.atomViewMode === 'diagram' && !state.nucleusZoom) {
        html += dot('#0095d9', zh ? '課本青藍色電子層' : 'Textbook Cyan Electron Shells')
          + dot('#0f172a', zh ? '成對排列電子 (•)' : 'Paired Electrons (•)');
      } else {
        html += dot('#ef4444', zh ? '質子 Proton (p⁺)' : 'Proton (p⁺)')
          + dot('#64748b', zh ? '中子 Neutron (n⁰)' : 'Neutron (n⁰)')
          + dot('#2563eb', zh ? '內層電子 Inner e⁻' : 'Inner e⁻')
          + dot('#f59e0b', zh ? '最外層電子 Outermost e⁻ (決定族數與成鍵)' : 'Outermost e⁻ (governs bonding)');
      }
    } else if (state.mode === 'ionic') {
      if (state.ionicSub === 'transfer') {
        html += dot('#0095d9', zh ? '電子層圓環' : 'Electron Shell')
          + dot('#0f172a', zh ? '金屬電子 (•) 與非金屬電子 (×)' : 'Metal (•) & Non-metal (×) e⁻')
          + dot('#e11d48', zh ? '3D 轉移中的電子軌跡' : '3D Transferring e⁻ Trajectory');
      } else {
        html += dot('#3b82f6', zh ? '陽離子 Cation (+)' : 'Cation (+)')
          + dot('#10b981', zh ? '陰離子 Anion (−)' : 'Anion (−)');
      }
    } else if (state.mode === 'covalent') {
      if (state.covSubMode === 'metallic') {
        html += dot('#fb923c', zh ? '金屬陽離子 Positive Metal Ion (M⁺)' : 'Positive Metal Ion (M⁺)')
          + dot('#38bdf8', zh ? '離域電子海 Sea of Delocalised e⁻' : 'Sea of Delocalised e⁻');
      } else if (state.covSubMode === 'covalent') {
        html += dot('#0095d9', zh ? '重疊最外電子層' : 'Overlapping Outermost Shells')
          + dot('#38bdf8', zh ? '共用電子對重疊區' : 'Shared Bond-Pair Overlap')
          + dot('#dc2626', zh ? '配位共價鍵單方孤電子對 (××)' : 'Dative Donor Lone Pair (××)');
      } else {
        html += dot('#10b981', zh ? '獨立共價分子 (適用 RMM)' : 'Discrete Molecule (RMM valid)')
          + dot('#f59e0b', zh ? '連續離子晶格 (只用式量 Formula Mass)' : 'Ionic Lattice (Formula Mass only)');
      }
    } else if (state.mode === 'structures') {
      if (state.structSub === 'deduce') {
        html += dot('#0284c7', zh ? '推理測試節點' : 'Property Test Node')
          + dot('#ffd479', zh ? '當前物質推理路徑' : 'Active Deduction Path');
      } else {
        const k = state.structKey;
        if (k === 'NaCl') {
          html += dot('#a78bfa', 'Na⁺') + dot('#4ade80', 'Cl⁻')
            + `<span class="legend-pill">${zh ? '正負離子三維交替（無獨立分子）' : 'Alternating 3D Ions (No molecules)'}</span>`;
        } else if (k === 'CsCl') {
          html += dot('#475569', 'Cs⁺') + dot('#84cc16', 'Cl⁻')
            + `<span class="legend-pill">${zh ? '每個 Cs⁺ 被 8 個 Cl⁻ 包圍' : 'Each Cs⁺ surrounded by 8 Cl⁻'}</span>`;
        } else if (k === 'Cu') {
          html += dot('#fb923c', 'Cu²⁺') + dot('#38bdf8', zh ? '離域電子海 Delocalised e⁻' : 'Delocalised e⁻ Sea');
        } else if (k === 'Diamond') {
          html += dot('#1e293b', zh ? 'C 原子 (四面體 4 強共價鍵 · 0 離域 e⁻)' : 'C Atom (4 Tetrahedral Bonds · 0 Delocalised e⁻)');
        } else if (k === 'SiO2') {
          html += dot('#eab308', zh ? 'Si 矽原子 (連 4 O)' : 'Si (bonded to 4 O)')
            + dot('#dc2626', zh ? 'O 氧原子 (連 2 Si)' : 'O (bonded to 2 Si)');
        } else if (k === 'Graphite') {
          html += dot('#1e293b', zh ? '稠合六角碳層 (每 C 連 3 C)' : 'Fused Hexagonal C Layers')
            + dot('#f59e0b', zh ? '層內離域電子 (導電 ✓)' : 'Delocalised e⁻ (Conducts ✓)')
            + `<span class="legend-pill"><i class="legend-line dashed" style="border-top-color:#0284c7;"></i>${zh ? '層間弱范德華力' : 'Weak VDW between layers'}</span>`;
        } else {
          html += `<span class="legend-pill"><i class="legend-line"></i>${zh ? '分子內強共價鍵 (受熱不斷!)' : 'Strong Covalent Bond (stays intact!)'}</span>`
            + `<span class="legend-pill"><i class="legend-line dashed"></i>${zh ? '分子間微弱范德華力 (受熱克服)' : 'Weak van der Waals\' Forces (overcome on warming)'}</span>`;
        }
      }
    }
    stageLegendBar.innerHTML = html;
  }

  function renderAll() {
    updateI18N();
    const zh = state.lang === 'zh';
    document.querySelectorAll('#modeTabs .mode-tab').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));

    // Sync Collapsible Periodic Table Card & Mini Badge
    const ptCardEl = document.getElementById('ptCard');
    if (ptCardEl) ptCardEl.classList.toggle('pt-collapsed', Boolean(state.ptCollapsed));
    const btnTogglePT = document.getElementById('btnTogglePT');
    if (btnTogglePT) {
      btnTogglePT.textContent = state.ptCollapsed
        ? (zh ? '▾ 展開週期表' : '▾ Show Table')
        : (zh ? '▴ 收起週期表' : '▴ Hide Table');
    }
    const ptMiniStatus = document.getElementById('ptMiniStatus');
    if (ptMiniStatus) {
      if (state.mode === 'ionic') {
        const pair = computeIonicPair(state.ionicMetal, state.ionicNonMetal);
        ptMiniStatus.textContent = `${state.ionicMetal.sym} + ${state.ionicNonMetal.sym} → ${pair.formula}`;
      } else {
        ptMiniStatus.textContent = `${state.selectedEl.sym} · Z=${state.selectedEl.z} (${state.selectedEl.shells.join(', ')})`;
      }
    }

    const btn118 = document.getElementById('ptScope118');
    if (btn118) btn118.classList.toggle('active', state.ptScope === 118);
    const btn20 = document.getElementById('ptScope20');
    if (btn20) btn20.classList.toggle('active', state.ptScope === 20);
    const btn36 = document.getElementById('ptScope36');
    if (btn36) btn36.classList.toggle('active', state.ptScope === 36);
    const btnCat = document.getElementById('ptModeCat');
    if (btnCat) btnCat.classList.toggle('active', state.ptColorMode === 'category');
    const btnShell = document.getElementById('ptModeShell');
    if (btnShell) btnShell.classList.toggle('active', state.ptColorMode === 'shells');
    const btnEneg = document.getElementById('ptModeEneg');
    if (btnEneg) btnEneg.classList.toggle('active', state.ptColorMode === 'eneg');

    // Keep 3D camera controls (Auto-Rotate & Reset) active on ALL 3D scenes including 3D holographic textbook diagrams
    const btnRotEl = document.getElementById('btnAutoRot');
    const btnResEl = document.getElementById('btnResetCam');
    if (btnRotEl) btnRotEl.style.display = '';
    if (btnResEl) btnResEl.style.display = '';

    if (!state.ptCollapsed) renderPT();
    renderStageAndSide();
    renderStoryJourneyUI();
    renderStageLegendUI();
    renderLiveCuePill();
  }

  // ---------- 8-Chapter Story-Driven Guided Tour (1 Atom -> 3 Bonds -> 4 Structures | 3-Language VO) ----------
  const tour = createGuidedTour({
    dockEl: document.getElementById('tourDock'),
    getLang: () => state.lang,
    onEnterChapter: (ch) => {
      state.pulseSyms = ch.pulse || [];
      state.ptCollapsed = (ch.focus !== '#ptCard');
      if (ch.setup) ch.setup();
      if (!(ch.cues && ch.cues.length)) renderAll();
    },
    onCueChange: (cue) => {
      state.liveCue = cue || null;
      if (cue && cue.focus) {
        const wantPt = cue.focus === '#ptCard' || (state.mode === 'quiz' && state.quizSub === 'click');
        if (state.ptCollapsed === wantPt) {
          state.ptCollapsed = !wantPt;
          renderAll();
          return;
        }
      }
      renderLiveCuePill();
    },
    chapters: [
      {
        silentSec: 34,
        shortZh: '認識一粒原子', shortEn: 'One Atom',
        audioZh: '../shared/audio/mw1-1.mp3',
        audioYue: '../shared/audio/mw1-1.mp3',
        audioCmn: '../shared/audio/mw1-cmn-1.mp3',
        audioEn: '../shared/audio/mw1-en-1.mp3',
        voYue: '萬物嘅故事由一粒 atom 開始！中間極細嘅 nucleus 有 protons 同 neutrons；同一個 element 嘅 isotopes 因為 electrons 數目一樣，所以 chemical properties 完全 identical，而 relative atomic mass 以 Carbon-12 做 standard，係冇 unit 㗎！外圍嘅 electron shells 決定位置，但大部分 atoms 最外層都未填滿，除咗 Helium 有 stable duplet 同其他 Group zero noble gases 有 stable octet。咁唔穩定嘅 atoms 點樣變穩定呢？',
        voCmn: '萬物的故事由一粒 atom 開始！中心極小的 nucleus 有 protons 和 neutrons；同一個 element 的 isotopes 因為 electrons 數目完全相同，所以 chemical properties 完全 identical，而 relative atomic mass 以 Carbon-12 作為 standard，是沒有 unit 的！外圍的 electron shells 決定週期表位置，但大部分 atoms 最外層都未填滿，除了 Helium 的 stable duplet 和其他 Group zero noble gases 的 stable octet。那麼不穩定的 atoms 怎樣變穩定呢？',
        voEn: "Our story begins inside a single atom! Its tiny nucleus holds protons and neutrons; isotopes of an element share the exact same number of electrons, giving identical chemical properties, while relative atomic mass on the Carbon-12 scale carries no units! Orbiting electron shells fix each element's Period and Group, yet apart from Helium's stable duplet and Group zero octets, most atoms have incomplete outermost shells. How do they team up to become stable?",
        titleZh: '第 1 章：故事起點 — 一粒原子的結構與追求穩定', titleEn: 'Story 1: Inside One Atom & Its Quest for Stability',
        focus: '#stageCard',
        pulse: ['Cl', 'Na', 'He', 'H'],
        setup: () => {
          state.mode = 'atoms'; state.atomViewMode = '3d'; state.atomsSub = 'ram';
          state.selectedEl = BY_SYM.Cl; state.isoKey = 'Cl'; state.isoMassIdx = 1; state.nucleusZoom = true; state.ptCollapsed = true;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: '3D Nucleus (p⁺, n⁰) & Isotopes (No Units RAM)', badgeZh: '3D 原子核 (p⁺, n⁰)、同位素與無單位 RAM',
            run: () => {
              state.mode = 'atoms'; state.atomViewMode = '3d'; state.atomsSub = 'ram';
              state.selectedEl = BY_SYM.Cl; state.isoKey = 'Cl'; state.isoMassIdx = 1; state.nucleusZoom = true;
              state.pulseSyms = ['Cl'];
              renderAll();
              stage3D.focusPose(0.28, 0.52, 1.82, false);
            }
          },
          {
            pct: 0.56, at: 19.3, focus: '#ptCard', badgeEn: 'Electron Shells = Period · Outer e⁻ = Group', badgeZh: '電子層數＝週期 · 最外層電子＝族 (H、He 例外)',
            run: () => {
              state.nucleusZoom = false; state.ptCollapsed = false; state.ptScope = 36; state.ptColorMode = 'shells';
              state.selectedEl = BY_SYM.He; state.pulseSyms = ['H', 'He', 'Ne', 'Ar'];
              renderAll();
              stage3D.focusPose(0.32, 0.55, 1.16, false);
            }
          },
          {
            pct: 0.86, at: 29.6, focus: '#stageCard', badgeEn: 'Na (2,8,1) Textbook Electron Diagram → Needs Bonding!', badgeZh: 'Na (2,8,1) 課本電子圖：最外層未滿 → 渴望成鍵！',
            run: () => {
              state.ptCollapsed = true; state.nucleusZoom = false; state.atomViewMode = 'diagram';
              state.selectedEl = BY_SYM.Na; state.pulseSyms = ['Na'];
              renderAll();
              stage3D.focusPose(0.24, 0.36, 1.04, false);
            }
          }
        ],
        textZh: '原子核含 p⁺ 與 n⁰（同位素電子數相同 ⇒ 化學性質完全相同；RAM 以 ¹²C 為基準且無單位）· 最外層未滿的原子會透過成鍵達致穩定 duplet / octet！',
        textEn: 'Nucleus holds p⁺ & n⁰ (isotopes have same e⁻ ⇒ SAME chemical properties; RAM on ¹²C scale has NO units) · Atoms with incomplete outer shells bond to achieve a stable duplet or octet!',
        kwZh: ['化學性質完全相同', '無單位', 'duplet / octet', '成鍵'],
        kwEn: ['SAME chemical properties', 'NO units', 'stable duplet or octet']
      },
      {
        silentSec: 30,
        shortZh: '構成金屬鍵', shortEn: 'Metallic Bond',
        audioZh: '../shared/audio/mw1-2.mp3',
        audioYue: '../shared/audio/mw1-2.mp3',
        audioCmn: '../shared/audio/mw1-cmn-2.mp3',
        audioEn: '../shared/audio/mw1-en-2.mp3',
        voYue: '第一條路：當大班 metal atoms 聚埋一齊，無人搶佢哋電子，每個 metal atom 就會釋放 outermost shell electrons 出嚟自由游走！原本嘅原子變成 positive metal ions，被呢片 sea of delocalised electrons 包圍住。記住考評重點：positive metal ions 同 sea of delocalised electrons 之間無方向性嘅 electrostatic attraction，就叫做 metallic bond，千祈唔好寫錯做 metal atoms！',
        voCmn: '第一條路：當大量 metal atoms 聚集在一起，每個 metal atom 就會釋放 outermost shell electrons 出來自由移動！原本的原子變成 positive metal ions，被這片 sea of delocalised electrons 包圍。記住考評重點：positive metal ions 與 sea of delocalised electrons 之間無方向性的 electrostatic attraction，就叫做 metallic bond，千萬不要寫錯成 metal atoms！',
        voEn: 'Path one: when metal atoms gather together, each atom releases its outermost shell electrons to roam freely! The atoms become positive metal ions immersed in a shared sea of delocalised electrons. Remember the key definition: a metallic bond is the non-directional electrostatic attraction between positive metal ions and this sea of delocalised electrons — never write metal atoms!',
        titleZh: '第 2 章：成鍵之路（一）— 由金屬原子構成金屬鍵', titleEn: 'Story 2: From Metal Atoms to a Metallic Bond',
        focus: '#stageCard',
        pulse: ['Na', 'Mg', 'Al', 'Cu'],
        setup: () => {
          state.mode = 'covalent'; state.covSubMode = 'metallic'; state.ptCollapsed = true;
          state.metalHammer = false; state.metalVoltage = false; state.metalFormAnim = true; state.metalAnimStartT = stage3D.state.t;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: 'Neutral Metal Atoms Release Outer e⁻', badgeZh: '中性金屬原子釋出最外層電子',
            run: () => {
              state.mode = 'covalent'; state.covSubMode = 'metallic'; state.ptCollapsed = true;
              state.metalHammer = false; state.metalVoltage = false; state.metalFormAnim = true;
              state.metalAnimStartT = stage3D.state.t;
              state.pulseSyms = ['Na', 'Mg', 'Al'];
              renderAll();
              stage3D.focusPose(0.28, 0.40, 1.06, false);
            }
          },
          {
            pct: 0.52, at: 15.7, focus: '#stageCard', badgeEn: 'Positive Metal Ions + Sea of Delocalised e⁻', badgeZh: '金屬陽離子＋離域電子海＝金屬鍵（切勿寫金屬原子！）',
            run: () => {
              state.metalFormAnim = false; state.metalFormProg = 1; state.metalHammer = false; state.metalVoltage = false;
              renderAll();
              stage3D.focusPose(0.30, 0.56, 1.08, false);
            }
          }
        ],
        textZh: '金屬原子釋出最外層電子 → 變成「金屬陽離子 (positive metal ions)」，與「離域電子海 (sea of delocalised electrons)」產生無方向性靜電引力（切勿寫金屬原子）！',
        textEn: 'Metal atoms release outermost e⁻ → forming positive metal ions held by non-directional electrostatic attraction to a sea of delocalised electrons (NEVER write "metal atoms")!',
        kwZh: ['金屬陽離子', '離域電子海', '無方向性靜電引力', '切勿寫金屬原子'],
        kwEn: ['positive metal ions', 'sea of delocalised electrons', 'NEVER write "metal atoms"']
      },
      {
        silentSec: 30,
        shortZh: '離子鍵與化合物', shortEn: 'Ionic Bond',
        audioZh: '../shared/audio/mw1-3.mp3',
        audioYue: '../shared/audio/mw1-3.mp3',
        audioCmn: '../shared/audio/mw1-cmn-3.mp3',
        audioEn: '../shared/audio/mw1-en-3.mp3',
        voYue: '第二條路：當 metal atoms 遇上 non-metal atoms！好似三個 sodium atoms 各轉移一粒 electron 畀一個 nitrogen atom，分別變成 stable cations 同 anion，靠正負電荷之間嘅 strong electrostatic attraction 形成 ionic bond，構成 ionic compound！畫 electron diagram 記住將數目寫喺 square brackets 前面；仲有 ammonium salts 雖然全由 non-metals 組成，但都屬於 ionic compounds！',
        voCmn: '第二條路：當 metal atoms 遇上 non-metal atoms！例如三個 sodium atoms 各轉移一粒 electron 給一個 nitrogen atom，分別變成 stable cations 和 anion，靠相反電荷之間的 strong electrostatic attraction 形成 ionic bond，構成 ionic compound！畫 electron diagram 記住把數量寫在 square brackets 前面；還有 ammonium salts 雖然全由 non-metals 組成，但也屬於 ionic compounds！',
        voEn: 'Path two: when metal atoms meet non-metal atoms! Watch three sodium atoms each transfer one electron to a nitrogen atom, forming stable cations and an anion held by strong electrostatic attraction — an ionic bond in an ionic compound! Always write multipliers in front of square brackets in electron diagrams, and remember that ammonium salts are ionic compounds even though made wholly of non-metals!',
        titleZh: '第 3 章：成鍵之路（二）— 離子鍵與離子化合物', titleEn: 'Story 3: Metal Meets Non-Metal — Ionic Bond & Compounds',
        focus: '#stageCard',
        pulse: ['Na', 'N', 'Mg', 'F'],
        setup: () => {
          state.mode = 'ionic'; state.ionicSub = 'transfer'; state.ptCollapsed = true;
          state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.N; state.ionicAnimOn = true; state.ionicAnimStartT = stage3D.state.t; state.ionicShellMode = 'outer';
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: '3 Na Transfer 3 e⁻ → N (3 [Na]⁺ [N]³⁻)', badgeZh: '3 個 Na 各轉移 1 e⁻ 給 N → 3 [Na]⁺ [N]³⁻',
            run: () => {
              state.mode = 'ionic'; state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Na; state.ionicNonMetal = BY_SYM.N;
              state.ionicShellMode = 'outer'; state.ionicAnimOn = true; state.ionicAnimStartT = stage3D.state.t; state.pulseSyms = ['Na', 'N'];
              renderAll();
              stage3D.focusPose(0.22, 0.34, 1.02, false);
            }
          },
          {
            pct: 0.60, at: 18.3, focus: '#stageCard', badgeEn: 'Exam Bracket Rule: [Mg]²⁺ 2 [F]⁻', badgeZh: '課本方括號規則：係數寫在括號前 [Mg]²⁺ 2 [F]⁻',
            run: () => {
              state.ionicSub = 'transfer'; state.ionicMetal = BY_SYM.Mg; state.ionicNonMetal = BY_SYM.F;
              state.ionicAnimOn = false; state.ionicTransferProgress = 1; state.pulseSyms = ['Mg', 'F'];
              renderAll();
              stage3D.focusPose(0.18, 0.28, 1.04, false);
            }
          },
          {
            pct: 0.81, at: 24.6, focus: '#stageCard', badgeEn: 'Ammonium Salts (NH₄NO₃) = Ionic Compound!', badgeZh: '銨鹽 NH₄NO₃ 全由非金屬組成仍屬離子化合物！',
            run: () => {
              state.ionicSub = 'naming'; state.namingCatId = 'NH4'; state.namingAnId = 'NO3';
              state.pulseSyms = ['N', 'H', 'O'];
              renderAll();
              stage3D.focusPose(0.26, 0.50, 1.10, false);
            }
          }
        ],
        textZh: '金屬失電子成陽離子、非金屬得電子成陰離子 → 正負離子靜電吸引構成離子鍵與離子化合物 · 係數寫在方括號前 · 銨鹽 (NH₄NO₃) 亦屬離子化合物！',
        textEn: 'Metals lose e⁻ (cations) & non-metals gain e⁻ (anions) → electrostatic attraction forms ionic bonds & ionic compounds · Multipliers go BEFORE brackets · Ammonium salts are ionic!',
        kwZh: ['電子轉移', '離子鍵與離子化合物', '方括號前', 'NH₄NO₃'],
        kwEn: ['electrostatic attraction', 'ionic compounds', 'BEFORE brackets', 'Ammonium salts']
      },
      {
        silentSec: 35,
        shortZh: '共價鍵與化合物', shortEn: 'Covalent Bond',
        audioZh: '../shared/audio/mw1-4.mp3',
        audioYue: '../shared/audio/mw1-4.mp3',
        audioCmn: '../shared/audio/mw1-cmn-4.mp3',
        audioEn: '../shared/audio/mw1-en-4.mp3',
        voYue: '第三條路：當 non-metal atoms 相遇，大家唔肯失電子，就會 share outermost electrons！Shared electrons 同兩個 bonded nuclei 之間有方向性嘅 electrostatic attraction，就係 covalent bond，構成由分子組成嘅 covalent compound。如果成對 shared pair 都由同一個 donor atom 單方面提供，好似 ammonium ion，就叫做 dative covalent bond！記住分子先可以用 relative molecular mass，離子化合物只可以用 formula mass！',
        voCmn: '第三條路：當 non-metal atoms 相遇，彼此都不願失去電子，就會 share outermost electrons！Shared electrons 與兩個 bonded nuclei 之間具方向性的 electrostatic attraction，就是 covalent bond，構成由分子組成的 covalent compound。如果整對 shared pair 都由同一個 donor atom 單方面提供，例如 ammonium ion，就叫做 dative covalent bond！記住分子才可用 relative molecular mass，離子化合物只能用 formula mass！',
        voEn: 'Path three: when non-metal atoms meet, neither wants to lose electrons, so they share outermost electrons! The directional electrostatic attraction between the shared electrons and the two bonded nuclei is a covalent bond, forming molecules of a covalent compound. When one donor atom supplies both shared electrons, as in the ammonium ion, a dative covalent bond forms! Use relative molecular mass for molecules, but formula mass only for ionic compounds!',
        titleZh: '第 4 章：成鍵之路（三）— 共價鍵、配位鍵與共價化合物', titleEn: 'Story 4: Non-Metals Share — Covalent & Dative Bonds',
        focus: '#stageCard',
        pulse: ['H', 'O', 'N', 'C'],
        setup: () => {
          state.mode = 'covalent'; state.covSubMode = 'covalent'; state.covMolKey = 'H2O'; state.covAnimOn = true; state.covAnimStartT = stage3D.state.t; state.ptCollapsed = true;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: 'Shared e⁻ ↔ Two Nuclei (H₂O Covalent Molecule)', badgeZh: '共用電子與兩原子核之方向性引力 (H₂O 分子)',
            run: () => {
              state.mode = 'covalent'; state.covSubMode = 'covalent'; state.covMolKey = 'H2O'; state.covAnimOn = true; state.covAnimStartT = stage3D.state.t;
              state.pulseSyms = ['H', 'O'];
              renderAll();
              stage3D.focusPose(0.22, 0.34, 1.04, false);
            }
          },
          {
            pct: 0.54, at: 19.0, focus: '#stageCard', badgeEn: 'Dative Covalent Bond: NH₃ + [H]⁺ → [NH₄]⁺ (N → H)', badgeZh: '配位共價鍵：單一供體提供整對孤電子對 (N → H)',
            run: () => {
              state.covSubMode = 'covalent'; state.covMolKey = 'NH4'; state.dativeAnimOn = true; state.dativeAnimStartT = stage3D.state.t;
              state.pulseSyms = ['N', 'H'];
              renderAll();
              stage3D.focusPose(0.24, 0.50, 1.04, false);
            }
          },
          {
            pct: 0.83, at: 29.2, focus: '#stageCard', badgeEn: 'Molecules → RMM · Ionic Lattice → Formula Mass Only', badgeZh: '分子適用 RMM · 離子化合物無分子只用式量！',
            run: () => {
              state.covSubMode = 'rmm'; state.rmmKey = 'MgCl2';
              state.pulseSyms = ['Mg', 'Cl'];
              renderAll();
              stage3D.focusPose(0.28, 0.42, 1.04, false);
            }
          }
        ],
        textZh: '非金屬共用電子 → 共用電子與兩原子核之間具方向性靜電引力（共價鍵）· 單方提供整對孤電子對＝配位共價鍵 (NH₄⁺, BF₄⁻) · 離子化合物只可用「式量」！',
        textEn: 'Non-metals share e⁻ → directional attraction between shared e⁻ and two nuclei (covalent bond) · One donor supplies both e⁻ = dative bond (NH₄⁺, BF₄⁻) · Ionic uses Formula Mass only!',
        kwZh: ['共用電子與兩原子核', '方向性靜電引力', '配位共價鍵', '式量'],
        kwEn: ['shared e⁻ and two nuclei', 'dative bond', 'Formula Mass']
      },
      {
        silentSec: 35,
        shortZh: '巨型金屬結構', shortEn: 'Giant Metallic',
        audioZh: '../shared/audio/mw1-5.mp3',
        audioYue: '../shared/audio/mw1-5.mp3',
        audioCmn: '../shared/audio/mw1-cmn-5.mp3',
        audioEn: '../shared/audio/mw1-en-5.mp3',
        voYue: '識得三種 bonds 之後，睇下萬億粒微粒點樣砌成宏觀物質！首先，metallic bonds 向四方八面將 positive metal ions 規則排列喺 sea of delocalised electrons 入面，砌成 giant metallic structure。熔化要斷強鍵所以 high melting point，唯獨 Mercury 常溫係 liquid，而 Group one metals 質地較軟。敲擊時 layers of metal ions 滑移而唔斷鍵，所以 malleable 同 ductile，仲靠 delocalised electrons 喺固態同熔融態導電！',
        voCmn: '認識三種 bonds 之後，看看億萬微粒怎樣建構宏觀物質！首先，metallic bonds 向四面八方把 positive metal ions 規則排列在 sea of delocalised electrons 中，構成 giant metallic structure。熔化要斷開強鍵所以 high melting point，唯獨 Mercury 常溫是 liquid，而 Group one metals 質地較軟。敲擊時 layers of metal ions 滑移而不斷鍵，所以 malleable 和 ductile，並靠 delocalised electrons 在固態與熔融態導電！',
        voEn: "Now let's see how chemical bonds build macroscopic matter! First, non-directional metallic bonds pack positive metal ions regularly inside a sea of delocalised electrons to form a giant metallic structure. Strong metallic bonds give high melting points — except liquid Mercury, while Group one metals are soft. Under hammering, layers of metal ions slide without breaking the bond, making metals malleable and ductile, and mobile delocalised electrons conduct electricity!",
        titleZh: '第 5 章：建構物質（一）— 巨型金屬結構與性質', titleEn: 'Story 5: Building Matter (I) — Giant Metallic Structure',
        focus: '#stageCard',
        pulse: ['Cu', 'Na', 'Hg'],
        setup: () => {
          state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Cu'; state.ptCollapsed = true;
          state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: '3D Giant Metallic Lattice (High m.p.; Exc: Liquid Hg)', badgeZh: '3D 巨型金屬結構（高熔點；例外：常溫液態 Hg、Group I 軟）',
            run: () => {
              state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Cu';
              state.structTemp = 25; state.structHammer = false; state.structVolt = false;
              state.pulseSyms = ['Cu', 'Hg', 'Na'];
              renderAll();
              stage3D.focusPose(0.28, 0.44, 1.06, false);
            }
          },
          {
            pct: 0.65, at: 23.0, focus: '#stageCard', badgeEn: '🔨 Ion Layers Slide Unbroken → Malleable & Ductile', badgeZh: '🔨 金屬離子層滑移不斷鍵 → 具展性與延性',
            run: () => {
              state.structSub = 'models'; state.structKey = 'Cu'; state.structHammer = true; state.structVolt = false;
              renderAll();
              stage3D.focusPose(0.22, 0.28, 1.08, false);
            }
          },
          {
            pct: 0.83, at: 29.4, focus: '#stageCard', badgeEn: '💡 Mobile Delocalised e⁻ → Conducts Electricity', badgeZh: '💡 自由移動離域電子 → 固態及熔融態皆導電',
            run: () => {
              state.structHammer = false; state.structVolt = true;
              renderAll();
              stage3D.focusPose(0.24, 0.16, 1.04, false);
            }
          }
        ],
        textZh: '強金屬鍵建構「巨型金屬結構」→ 高熔點（例外：Hg 常溫液態；第 I 族質軟）· 敲擊時金屬離子層滑移不斷鍵（展性與延性）· 靠離域電子導電！',
        textEn: 'Strong metallic bonds build a Giant Metallic Structure → high m.p. (exc. liquid Hg; Group I soft) · Sliding ion layers preserve bond (malleable & ductile) · Delocalised e⁻ conduct!',
        kwZh: ['巨型金屬結構', 'Hg 常溫液態', '離子層滑移不斷鍵', '離域電子'],
        kwEn: ['Giant Metallic Structure', 'liquid Hg', 'malleable & ductile', 'Delocalised e⁻']
      },
      {
        silentSec: 34,
        shortZh: '巨型離子結構', shortEn: 'Giant Ionic',
        audioZh: '../shared/audio/mw1-6.mp3',
        audioYue: '../shared/audio/mw1-6.mp3',
        audioCmn: '../shared/audio/mw1-cmn-6.mp3',
        audioEn: '../shared/audio/mw1-en-6.mp3',
        voYue: '跟住睇 ionic compounds 點樣排！佢哋並冇獨立分子，而係靠強大 ionic bonds 將正負離子三維交替排列，構成 giant ionic structure，所以有 high melting point，而且通常溶於水。點解食鹽硬但係 brittle 易碎？因為受敲擊令離子層移位之後，同號電荷嘅 ions 對齊互相排斥，晶體即刻裂開！仲要記住：固態時 ions fixed in position 唔導電，要熔融或者溶於水先有 mobile ions 導電！',
        voCmn: '接著看 ionic compounds 怎樣排列！它們沒有獨立分子，而是靠強大的 ionic bonds 把正負離子三維交替排列，構成 giant ionic structure，因此有 high melting point，且通常溶於水。為什麼食鹽堅硬卻 brittle 易碎？因為受敲擊使離子層移位後，相同電荷的 ions 對齊互相排斥，晶體便立刻碎裂！還要記住：固態時 ions fixed in position 不導電，必須熔融或溶於水才有 mobile ions 導電！',
        voEn: 'Next, how do ionic compounds assemble? Instead of separate molecules, strong ionic bonds pack alternating cations and anions into a continuous giant ionic structure, giving high melting points and usual water solubility. Why are ionic crystals hard yet brittle? Hammering shifts a layer so like-charged ions align and repel, shattering the lattice! In the solid state, ions are fixed in position and cannot conduct — melting or dissolving frees mobile ions to conduct!',
        titleZh: '第 6 章：建構物質（二）— 巨型離子結構、脆性與自由離子', titleEn: 'Story 6: Building Matter (II) — Giant Ionic Structure',
        focus: '#stageCard',
        pulse: ['Na', 'Cl', 'Cs'],
        setup: () => {
          state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'CsCl'; state.ptCollapsed = true;
          state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: 'Alternating 3D Ions · NO Molecules (High m.p.)', badgeZh: '正負離子連續交替（無獨立分子 · 高熔點）',
            run: () => {
              state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'CsCl';
              state.structTemp = 25; state.structHammer = false; state.structVolt = false; state.structMolten = false;
              renderAll();
              stage3D.focusPose(0.28, 0.50, 1.05, false);
            }
          },
          {
            pct: 0.46, at: 15.4, focus: '#stageCard', badgeEn: '🔨 Hammer Shift → Like Charges Repel → Brittle!', badgeZh: '🔨 鐵鎚敲擊移位 → 同號離子對齊相斥 → 硬而脆！',
            run: () => {
              state.structKey = 'NaCl'; state.structHammer = true; state.structHammerStartT = stage3D.state.t; state.structVolt = false; state.structMolten = false;
              renderAll();
              stage3D.focusPose(0.22, 0.24, 1.04, false);
            }
          },
          {
            pct: 0.78, at: 26.1, focus: '#stageCard', badgeEn: '🔥 Solid Fixed (OFF) vs Molten/Aq Mobile Ions (ON 💡)', badgeZh: '🔥 固態離子固定不導電 vs 熔融／水溶自由離子導電 💡',
            run: () => {
              state.structKey = 'NaCl'; state.structHammer = false; state.structVolt = true; state.structMolten = true;
              renderAll();
              stage3D.focusPose(0.26, 0.42, 1.04, false);
            }
          }
        ],
        textZh: '正負離子三維交替構成「巨型離子結構」（無分子、高熔點、通常溶於水）· 移位時同號離子相斥致碎（硬而脆）· 固態離子固定不導電，熔融或水溶液具自由移動離子導電！',
        textEn: 'Alternating ions build a Giant Ionic Structure (NO molecules, high m.p.) · Shifted layers align like charges that repel (brittle) · Solid ions are fixed (non-conductor); molten/aq has mobile ions!',
        kwZh: ['巨型離子結構', '同號離子相斥', '硬而脆', '自由移動離子'],
        kwEn: ['Giant Ionic Structure', 'like charges', 'brittle', 'mobile ions']
      },
      {
        silentSec: 37,
        shortZh: '巨型共價結構', shortEn: 'Giant Covalent',
        audioZh: '../shared/audio/mw1-7.mp3',
        audioYue: '../shared/audio/mw1-7.mp3',
        audioCmn: '../shared/audio/mw1-cmn-7.mp3',
        audioEn: '../shared/audio/mw1-en-7.mp3',
        voYue: "如果 non-metal atoms 唔停喺細分子，而係用強 covalent bonds 無限延伸連接，就會砌成 giant covalent structure！好似 Diamond 同 silicon dioxide，所有原子鎖死喺三維網絡，有極高 melting point、極硬而且唔導電。但 Graphite 係必考例外：每個 carbon 只連住三個 carbons 形成稠合六角層，剩低一粒 delocalised electron 沿層導電；而層與層之間只有 weak van der Waals' forces，可以滑動，所以又軟又滑！",
        voCmn: "如果 non-metal atoms 不停留在小分子，而是用強 covalent bonds 無限延伸連接，就會構成 giant covalent structure！例如 Diamond 和 silicon dioxide，所有原子鎖定在三維網絡中，具有極高 melting point、極硬而且不導電。但 Graphite 是必考例外：每個 carbon 只連接三個 carbons 形成稠合六角層，剩下一粒 delocalised electron 沿層導電；而層與層之間只有 weak van der Waals' forces，能夠滑動，所以質軟滑膩！",
        voEn: "What if non-metal atoms link endlessly by strong covalent bonds instead of stopping at small molecules? They build a giant covalent structure! In Diamond and silicon dioxide, atoms lock into a rigid three-dimensional covalent network — giving very high melting points, extreme hardness, and zero electrical conductivity. Graphite is the famous exception: each carbon bonds to three others in fused hexagonal layers, leaving one delocalised electron per carbon to conduct electricity, while weak van der Waals' forces between layers let them slide!",
        titleZh: '第 7 章：建構物質（三）— 巨型共價結構與石墨例外', titleEn: 'Story 7: Building Matter (III) — Giant Covalent & Graphite',
        focus: '#stageCard',
        pulse: ['C', 'Si', 'O'],
        setup: () => {
          state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Diamond'; state.ptCollapsed = true;
          state.structTemp = 25; state.structHammer = false; state.structVolt = true; state.structMolten = false;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: 'Diamond: 4 Tetrahedral C–C Bonds (Hardest, Very High m.p.)', badgeZh: '金剛石：四面體強共價網絡（極高熔點 · 最硬 · 不導電）',
            run: () => {
              state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'Diamond';
              state.structTemp = 25; state.structHammer = false; state.structVolt = true;
              renderAll();
              stage3D.focusPose(0.32, 0.52, 1.10, false);
            }
          },
          {
            pct: 0.36, at: 13.4, focus: '#stageCard', badgeEn: 'Quartz (SiO₂): Continuous Si–O Network (No Molecules!)', badgeZh: '石英 SiO₂：連續共價網絡（並無獨立 SiO₂ 分子！）',
            run: () => {
              state.structKey = 'SiO2'; state.structVolt = false;
              renderAll();
              stage3D.focusPose(0.30, -0.42, 1.06, false);
            }
          },
          {
            pct: 0.55, at: 20.4, focus: '#stageCard', badgeEn: 'Graphite Exception: Delocalised e⁻ (💡) + Weak Interlayer VDW', badgeZh: '石墨必考例外：層內離域電子導電 💡 ＋ 層間弱范德華力滑移',
            run: () => {
              state.structKey = 'Graphite'; state.structVolt = true; state.structHammer = true;
              renderAll();
              stage3D.focusPose(0.40, 0.55, 1.08, false);
            }
          }
        ],
        textZh: '原子以強共價鍵無限延伸成「巨型共價結構」（金剛石、SiO₂ 極硬、極高熔點、不溶且不導電）· 例外：石墨每 C 連 3 C 餘 1 離域電子導電，層間弱范德華力易滑移！',
        textEn: 'Endless strong covalent bonds build a Giant Covalent Structure (Diamond & SiO₂: very high m.p., very hard, non-conductors) · Graphite conducts via delocalised e⁻ & slides via interlayer VDW!',
        kwZh: ['巨型共價結構', '極高熔點', '石墨', '離域電子', '層間弱范德華力'],
        kwEn: ['Giant Covalent Structure', 'very high m.p.', 'Graphite', 'delocalised e⁻', 'interlayer VDW']
      },
      {
        silentSec: 41,
        shortZh: '簡單分子結構', shortEn: 'Simple Molecular',
        audioZh: '../shared/audio/mw1-8.mp3',
        audioYue: '../shared/audio/mw1-8.mp3',
        audioCmn: '../shared/audio/mw1-cmn-8.mp3',
        audioEn: '../shared/audio/mw1-en-8.mp3',
        voYue: "最後一站：如果 covalent bonds 只將幾個原子結合成獨立分子，好似 carbon dioxide 乾冰同 iodine，分子與分子之間只靠微弱嘅 van der Waals' forces 聚埋，就叫做 simple molecular structure！加熱熔化或者昇華嗰陣，分子內嘅 strong covalent bonds 完全唔會斷，只需要克服分子之間嘅 weak van der Waals' forces，所以 low melting point！分子物質一般唔導電，唯獨 hydrogen chloride 等溶於水會反應生成 mobile ions。由一粒 atom 到四大結構嘅故事完成喇，即刻挑戰下面嘅 HKDSE quiz 啦！",
        voCmn: "最後一站：如果 covalent bonds 只把幾個原子結合成獨立分子，例如 carbon dioxide 乾冰和 iodine，分子與分子之間僅靠微弱的 van der Waals' forces 聚集，就叫做 simple molecular structure！加熱熔化或昇華時，分子內的 strong covalent bonds 完全不會斷裂，只需克服分子之間的 weak van der Waals' forces，所以是 low melting point！分子物質一般不導電，唯獨 hydrogen chloride 等溶於水會反應生成 mobile ions。從一粒 atom 到四大結構的故事完成了，立即挑戰下面的 HKDSE quiz 吧！",
        voEn: "Our final stop: when covalent bonds join just a few atoms into discrete molecules like carbon dioxide or iodine, only weak van der Waals' forces hold the molecules together in a simple molecular structure! During melting or sublimation, the strong covalent bonds inside each molecule never break — you only overcome the weak van der Waals' forces between molecules, giving low melting points! They are non-conductors, except gases like hydrogen chloride that react with water to form mobile ions. You've completed the journey from one atom to all four structures — now test yourself in the HKDSE quiz!",
        titleZh: '第 8 章：建構物質（四）— 簡單分子結構與故事總結實戰', titleEn: 'Story 8: Building Matter (IV) — Simple Molecular & Grand Finale',
        focus: '#stageCard',
        pulse: ['C', 'O', 'I', 'Cl'],
        setup: () => {
          state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'CO2'; state.ptCollapsed = true;
          state.structTemp = -100; state.structHammer = false; state.structVolt = false; state.structMolten = false;
        },
        cues: [
          {
            pct: 0, at: 0, focus: '#stageCard', badgeEn: 'Discrete CO₂ Molecules Held by Weak VDW Forces', badgeZh: '獨立 CO₂ 分子：分子內強共價鍵 vs 分子間弱范德華力',
            run: () => {
              state.mode = 'structures'; state.structSub = 'models'; state.structKey = 'CO2';
              state.structTemp = -100; state.structHammer = false; state.structVolt = false;
              renderAll();
              stage3D.focusPose(0.26, 0.40, 1.05, false);
            }
          },
          {
            pct: 0.41, at: 17.0, focus: '#stageCard', badgeEn: 'Warming Overcomes Weak VDW Only — Covalent Bonds Intact!', badgeZh: '加熱只克服弱范德華力 — 分子內強共價鍵完好不斷！',
            run: () => {
              state.structSub = 'models'; state.structKey = 'CO2'; state.structTemp = 25; state.structVolt = false;
              renderAll();
              stage3D.focusPose(0.22, 0.56, 1.02, false);
            }
          },
          {
            pct: 0.70, at: 29.1, focus: '#stageCard', badgeEn: 'Fig 9.23 Exception: HCl(aq) → Mobile Ions · Ready for Quiz!', badgeZh: 'Fig 9.23 例外：HCl(aq) 反應生自由離子 · 完成導讀挑戰自測！',
            run: () => {
              state.structSub = 'deduce'; state.deduceKey = 'HCl';
              renderAll();
              stage3D.focusPose(0.20, 0.36, 1.02, false);
            }
          }
        ],
        textZh: '獨立分子間只靠「微弱范德華力」維繫 → 低熔點（熔化時分子內強共價鍵完好不斷！）· 一般不導電，惟 HCl / NH₃ 溶於水會反應生成自由離子導電！',
        textEn: 'Discrete molecules held by weak van der Waals\' forces → low m.p. (strong covalent bonds inside molecules NEVER break on melting!) · HCl(aq) / NH₃(aq) react with water to form mobile ions!',
        kwZh: ['微弱范德華力', '分子內強共價鍵完好不斷', '低熔點', 'HCl'],
        kwEn: ['weak van der Waals\' forces', 'NEVER break on melting', 'low m.p.', 'HCl(aq)']
      }
    ]
  });

  // Topic II Microscopic World I Labs & Notes Modal
  const toolbox = mountToolboxModal(
    document.getElementById('toolboxModal'),
    ['periodicTable', 'atomNinja', 'isotopeWs', 'ionicPuzzle', 'covalentPuzzle', 'microSandbox', 'mw1Quiz', 'noteMW1'],
    () => state.lang
  );

  // Wire Top Controls & Collapsible Periodic Table
  document.querySelectorAll('#modeTabs .mode-tab').forEach(b => b.addEventListener('click', () => {
    const nextMode = b.dataset.mode;
    state.mode = nextMode;
    state.pulseSyms = [];
    // Auto-collapse Periodic Table on microscopic animation tabs so 3D stage commands full focus!
    if (nextMode === 'ionic' || nextMode === 'covalent' || nextMode === 'structures') {
      state.ptCollapsed = true;
    } else if (nextMode === 'atoms' || (nextMode === 'quiz' && state.quizSub === 'click')) {
      state.ptCollapsed = false;
    }
    renderAll();
  }));
  const btnTogglePT = document.getElementById('btnTogglePT');
  if (btnTogglePT) {
    btnTogglePT.addEventListener('click', () => {
      state.ptCollapsed = !state.ptCollapsed;
      renderAll();
    });
  }
  const btn118 = document.getElementById('ptScope118');
  if (btn118) btn118.addEventListener('click', () => { state.ptScope = 118; renderAll(); });
  const btn20 = document.getElementById('ptScope20');
  if (btn20) btn20.addEventListener('click', () => { state.ptScope = 20; renderAll(); });
  const btn36 = document.getElementById('ptScope36');
  if (btn36) btn36.addEventListener('click', () => { state.ptScope = 36; renderAll(); });
  const btnCat = document.getElementById('ptModeCat');
  if (btnCat) btnCat.addEventListener('click', () => { state.ptColorMode = 'category'; renderAll(); });
  const btnShell = document.getElementById('ptModeShell');
  if (btnShell) btnShell.addEventListener('click', () => { state.ptColorMode = 'shells'; renderAll(); });
  const btnEneg = document.getElementById('ptModeEneg');
  if (btnEneg) btnEneg.addEventListener('click', () => { state.ptColorMode = 'eneg'; renderAll(); });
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
