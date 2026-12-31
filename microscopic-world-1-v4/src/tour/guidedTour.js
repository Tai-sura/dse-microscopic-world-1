// 10-Chapter Bilingual Story Guided Tour (3 Acts + Finale)
// Stop Point 3: MiniMax speech-2.8-hd, -20.5 LUFS 48 kHz mono 128 kbps MP3 (Cantonese zh + English en)
// Audio-Master fetch -> blob: preloading architecture with stale-load abort,
// mid-tour language switch (preserving progress fraction), multi-cue 3D/PT choreography,
// audio.currentTime master clock + monotonic performance.now() fallback, and non-looping COMPLETED state.

export const AUDIO_VER = '20261231a';

export const TOUR_ACTS = [
  {
    id: 1,
    shortZh: 'I · 原子與地圖',
    shortEn: 'I · Atoms & PT',
    titleZh: '第一幕：原子與週期表地圖',
    titleEn: 'Act I: Atoms & Periodic Map',
    chapterIndices: [0, 1],
  },
  {
    id: 2,
    shortZh: 'II · 三大化學鍵',
    shortEn: 'II · 3 Bonds',
    titleZh: '第二幕：三條成鍵之路',
    titleEn: 'Act II: Three Bonding Paths',
    chapterIndices: [2, 3, 4, 5],
  },
  {
    id: 3,
    shortZh: 'III · 四大結構',
    shortEn: 'III · Structures',
    titleZh: '第三幕：微觀結構決定性質',
    titleEn: 'Act III: Four Macroscopic Structures',
    chapterIndices: [6, 7, 8],
  },
  {
    id: 4,
    shortZh: '終章 · 推斷破案',
    shortEn: 'Finale · Deduce',
    titleZh: '終章：結構推斷與紅線例外',
    titleEn: 'Finale: Deduction Tree & Exceptions',
    chapterIndices: [9],
  },
];

export const TOUR_CHAPTERS = [
  {
    id: 'ch01',
    act: 1,
    shortLabelZh: 'Na/Cl',
    shortLabelEn: 'Na/Cl',
    durationSecZh: 24.55,
    durationSecEn: 30.94,
    prevLinkZh: '故事起點 · 首頁 Na (2,8,1)',
    prevLinkEn: 'Start · Landing Na (2,8,1)',
    nextLinkZh: '為何外層未滿？睇週期表 (Ch 2)',
    nextLinkEn: 'Why incomplete? Check PT (Ch 2)',
    applyState: { mode: 'atoms', elSym: 'Na', isoIdx: null, showIon: false, atomExplode: 0.25, nucleusZoom: true },
    ptState: { open: true, scope: 20, colorMode: 'category' },
    cues: [
      {
        atPct: 0.0,
        labelZh: '聚焦 Na 原子核與 2,8,1 殼層',
        labelEn: 'Focus Na nucleus & 2,8,1 shells',
        applyState: { mode: 'atoms', elSym: 'Na', isoIdx: null, showIon: false, atomExplode: 0.25, nucleusZoom: true },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
      {
        atPct: 0.45,
        labelZh: '切換 ³⁵Cl (75.4%) · Aᵣ=35.5 無單位',
        labelEn: 'Switch to ³⁵Cl (75.4%) · Aᵣ=35.5 unitless',
        applyState: { mode: 'atoms', elSym: 'Cl', isoIdx: 0, showIon: false, atomExplode: 0.4, nucleusZoom: false },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
    ],
    academic: 'Na (Z=11, 2,8,1) links directly to isotopes ³⁵₁₇Cl (75.4%) and ³⁷₁₇Cl (24.6%): identical proton & electron numbers give identical chemical properties; Aᵣ = 35.5 (unitless).',
    display: 'Ch 1 · 起點：Na 原子與 Cl 同位素',
    displayEn: 'Ch 1 · Origin: Na & Cl Isotopes',
    narrationZh: [
      '物質嘅故事，由呢粒鈉原子開始。',
      '原子核有質子同中子。',
      '核外電子一層層排開。',
      '再睇氯嘅兩種天然同位素。',
      '最常見係佔七成半嘅氯三十五。',
      '質子同電子數目一樣，',
      '所以化學性質完全相同。',
      '相對原子質量係三十五點五，',
      '並冇單位。',
      '但鈉同氯最外層仲未填滿，',
      '點變穩定呢？',
    ],
    ttsInputZh: '物質嘅故事，由呢粒鈉原子開始。原子核有質子同中子。核外電子一層層排開。再睇氯嘅兩種天然同位素。最常見係佔七成半嘅氯三十五。質子同電子數目一樣，所以化學性質完全相同。相對原子質量係三十五點五，並冇單位。但鈉同氯最外層仲未填滿，點變穩定呢？',
    ttsInputEn: 'Our story of matter begins right here with a single sodium atom. Inside its nucleus sit protons and neutrons, surrounded by electron shells. Look at chlorine\'s two natural isotopes: chlorine-35 makes up seventy-five point four percent. Identical electron arrangements give identical chemical properties, while its relative atomic mass of thirty-five point five carries no units. Yet neither sodium nor chlorine has a full outermost shell — how do atoms become stable?',
    subtitles: {
      zh: 'Na (2,8,1) 與 ³⁵₁₇Cl (75.4%)：同位素電子數相同 → 化學性質完全相同；Aᵣ = 35.5（無單位）。',
      en: 'Na (2,8,1) & ³⁵₁₇Cl (75.4%): Isotopes share e⁻ count → identical chemical properties; Aᵣ = 35.5 (unitless).',
    },
    audioUrlZh: `./audio/zh/ch01.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch01.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch02',
    act: 1,
    shortLabelZh: 'Pb²⁺伏',
    shortLabelEn: 'Pb²⁺',
    durationSecZh: 27.43,
    durationSecEn: 29.26,
    prevLinkZh: '承 Ch 1 · 外層未滿原因',
    prevLinkEn: 'From Ch 1 · Incomplete outer shell',
    nextLinkZh: '走上三條成鍵之路 (Ch 3)',
    nextLinkEn: '3 bonding paths (Ch 3)',
    applyState: { mode: 'trends', trendGroup: '0' },
    ptState: { open: true, scope: 20, colorMode: 'shells' },
    cues: [
      {
        atPct: 0.0,
        labelZh: '週期表切「電子層數」· 亮 Group 0',
        labelEn: 'PT → Shells view · Group 0 octets',
        applyState: { mode: 'trends', trendGroup: '0' },
        ptState: { open: true, scope: 20, colorMode: 'shells' },
      },
      {
        atPct: 0.48,
        labelZh: 'DSE 2016 1A Q20：Pb→Pb²⁺ 仍 6 層殼',
        labelEn: 'DSE 2016 1A Q20: Pb & Pb²⁺ keep 6 shells',
        applyState: { mode: 'atoms', elSym: 'Pb', isoIdx: null, showIon: true, atomExplode: 0.45, nucleusZoom: false },
        ptState: { open: true, scope: 118, colorMode: 'shells' },
      },
    ],
    academic: 'Occupied shell count fixes the Period; outermost electron count fixes the Group. HKEAA DSE 2016 1A Q20 (38% correct): Pb loses 2 outermost e⁻ to form Pb²⁺, retaining 2 e⁻ in shell 6 — BOTH keep 6 occupied shells.',
    display: 'Ch 2 · 週期表地圖與 Pb²⁺ 六層殼伏',
    displayEn: 'Ch 2 · Periodic Map & Pb²⁺ 6 Shells',
    narrationZh: [
      '答案就寫喺上方週期表。',
      '電子層數決定週期，',
      '最外層電子決定族。',
      '只有第零族貴氣體，',
      '天生有穩定雙電子或者八隅體。',
      '順便拆解二零一六年 DSE 殺手選擇題。',
      '鉛原子失去兩粒最外層電子，',
      '變成鉛二正離子。',
      '記住第六層仲剩兩粒電子，',
      '所以依然係六層殼。',
      '其他唔穩定原子，',
      '就會走上三條成鍵之路。',
    ],
    ttsInputZh: '答案就寫喺上方週期表。電子層數決定週期，最外層電子決定族。只有第零族貴氣體，天生有穩定雙電子或者八隅體。順便拆解二零一六年 DSE 殺手選擇題。鉛原子失去兩粒最外層電子，變成鉛二正離子。記住第六層仲剩兩粒電子，所以依然係六層殼。其他唔穩定原子，就會走上三條成鍵之路。',
    ttsInputEn: 'The answer is mapped across the Periodic Table above. Occupied electron shells fix the period, while outermost electrons fix the group. Only Group zero noble gases already have a stable duplet or octet. Watch this notorious twenty-sixteen DSE trap: when a lead atom loses two outermost electrons to form a lead two plus ion, two electrons remain in the sixth shell, so both still have six occupied shells. All other unstable atoms take one of three bonding paths.',
    subtitles: {
      zh: '電子層數＝週期、外層電子＝族；DSE 2016 1A Q20：Pb 與 Pb²⁺ 兩者皆佔據 6 層電子殼！',
      en: 'Shells = Period, outer e⁻ = Group; DSE 2016 1A Q20: BOTH Pb and Pb²⁺ keep 6 occupied shells!',
    },
    audioUrlZh: `./audio/zh/ch02.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch02.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch03',
    act: 2,
    shortLabelZh: '金屬鍵',
    shortLabelEn: 'Metal',
    durationSecZh: 28.16,
    durationSecEn: 34.04,
    prevLinkZh: '承 Ch 2 · 左邊金屬易失電子',
    prevLinkEn: 'From Ch 2 · Metals lose e⁻',
    nextLinkZh: '金屬遇右邊非金屬？ (Ch 4)',
    nextLinkEn: 'Metal meets non-metal? (Ch 4)',
    applyState: { mode: 'metallic', voltage: 0.8, metalHammer: false },
    ptState: { open: true, scope: 20, colorMode: 'bonding' },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'PT 切「鍵結」· Cu 電子海漂移',
        labelEn: 'PT → Bonding · Cu e⁻ sea drift',
        applyState: { mode: 'metallic', voltage: 0.8, metalHammer: false },
        ptState: { open: true, scope: 20, colorMode: 'bonding' },
      },
      {
        atPct: 0.55,
        labelZh: '鐵鎚敲打：離子層滑移不斷鍵',
        labelEn: 'Hammer: layers slide unbroken',
        applyState: { mode: 'metallic', voltage: 0.8, metalHammer: true },
        ptState: { open: true, scope: 20, colorMode: 'bonding' },
      },
    ],
    academic: 'Metallic bonding (DSE 2025 1B Q1): non-directional electrostatic attraction between positive metal ions (NOT metal atoms) and a sea of delocalised electrons; layers slide without breaking metallic bonds.',
    display: 'Ch 3 · 成鍵之路(一)：金屬鍵',
    displayEn: 'Ch 3 · Path 1: Metallic Bond',
    narrationZh: [
      '第一條路，',
      '週期表左邊嘅金屬原子聚埋一齊。',
      '佢哋釋放最外層電子，',
      '形成自由游走嘅離域電子海。',
      '正金屬離子同離域電子間',
      '無方向性靜電引力，就係金屬鍵。',
      '記住寫正金屬離子，',
      '唔好寫金屬原子。',
      '睇住鐵鎚敲落去，',
      '離子層滑移而鍵唔斷。',
      '所以金屬有展性同延性，亦導電。',
      '但如果金屬遇上右邊非金屬呢？',
    ],
    ttsInputZh: '第一條路，週期表左邊嘅金屬原子聚埋一齊。佢哋釋放最外層電子，形成自由游走嘅離域電子海。正金屬離子同離域電子間無方向性靜電引力，就係金屬鍵。記住寫正金屬離子，唔好寫金屬原子。睇住鐵鎚敲落去，離子層滑移而鍵唔斷。所以金屬有展性同延性，亦導電。但如果金屬遇上右邊非金屬呢？',
    ttsInputEn: 'Path one begins on the left of the Periodic Table, where metal atoms gather and release their outermost electrons into a sea of delocalised electrons. A metallic bond is the non-directional electrostatic attraction between positive metal ions — never write metal atoms — and this delocalised electron sea. Watch the hammer strike: layers of metal ions slide smoothly without breaking the bond, making metals malleable, ductile, and electrical conductors. What happens when a metal meets a non-metal instead?',
    subtitles: {
      zh: '金屬鍵＝正金屬離子＋離域電子海之靜電引力（勿寫金屬原子）；層滑不斷鍵 → 延展性（DSE 2025 1B Q1）。',
      en: 'Metallic bond: positive metal ions + delocalised e⁻ (NOT metal atoms); sliding layers → malleable (DSE 2025 1B Q1).',
    },
    audioUrlZh: `./audio/zh/ch03.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch03.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch04',
    act: 2,
    shortLabelZh: '離子鍵',
    shortLabelEn: 'Ionic',
    durationSecZh: 26.76,
    durationSecEn: 26.48,
    prevLinkZh: '承 Ch 3 · 金屬遇非金屬',
    prevLinkEn: 'From Ch 3 · Metal + non-metal',
    nextLinkZh: '實驗證明離子帶電 (Ch 5)',
    nextLinkEn: 'Lab proof of ions (Ch 5)',
    applyState: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferProgress: 0, transferred: false },
    ptState: { open: true, scope: 20, colorMode: 'category' },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'Na + Cl 原子態 (0%)',
        labelEn: 'Na + Cl atoms (0%)',
        applyState: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferProgress: 0, transferred: false },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
      {
        atPct: 0.28,
        labelZh: '轉移 100%：Na⁺ 縮細、Cl⁻ 膨脹',
        labelEn: '100%: Na⁺ shrinks, Cl⁻ expands',
        applyState: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferProgress: 1, transferred: true },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
      {
        atPct: 0.66,
        labelZh: 'NH₄NO₃ 全非金屬仍屬離子化合物',
        labelEn: 'NH₄NO₃: non-metals yet ionic',
        applyState: { mode: 'ionic', ionicSub: 'naming', cationKey: 'NH4', anionKey: 'NO3' },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
    ],
    academic: 'Electron transfer forms Na⁺ (loses a shell, shrinks) and Cl⁻ (expands), held by electrostatic attraction (no covalent sticks). HKEAA DSE 2014 1A Q2: NH₄NO₃ is an ionic compound built purely from non-metals.',
    display: 'Ch 4 · 成鍵之路(二)：離子轉移與命名',
    displayEn: 'Ch 4 · Path 2: Ionic Transfer',
    narrationZh: [
      '第二條路，',
      '金屬遇上非金屬會轉移電子。',
      '睇住鈉交一粒電子畀氯。',
      '鈉離子少咗一層殼，半徑即刻縮細。',
      '氯離子多咗電子排斥，明顯膨脹。',
      '正負離子靠強靜電引力吸埋一齊，',
      '切記唔好畫共價實線。',
      '再睇硝酸銨，',
      '雖然全由非金屬組成，',
      '一樣係離子化合物。',
      '點樣用實驗肉眼證明離子帶電？',
    ],
    ttsInputZh: '第二條路，金屬遇上非金屬會轉移電子。睇住鈉交一粒電子畀氯。鈉離子少咗一層殼，半徑即刻縮細。氯離子多咗電子排斥，明顯膨脹。正負離子靠強靜電引力吸埋一齊，切記唔好畫共價實線。再睇硝酸銨，雖然全由非金屬組成，一樣係離子化合物。點樣用實驗肉眼證明離子帶電？',
    ttsInputEn: 'Path two occurs when a metal meets a non-metal: sodium transfers its outermost electron to chlorine. Watch the sodium ion shrink after losing a shell, while the chloride ion expands. Oppositely charged ions attract electrostatically — never draw covalent sticks between them. Look at ammonium nitrate too: even though built entirely from non-metals, it is still an ionic compound. How can we see charged ions moving in the lab?',
    subtitles: {
      zh: 'r(Na⁺) < r(Cl⁻)，離子間無共價實棒；NH₄NO₃ 全非金屬仍屬離子化合物（DSE 2014 1A Q2）。',
      en: 'r(Na⁺) < r(Cl⁻), NO covalent sticks; NH₄NO₃ is ionic despite containing only non-metals (DSE 2014 1A Q2).',
    },
    audioUrlZh: `./audio/zh/ch04.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch04.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch05',
    act: 2,
    shortLabelZh: '遷移',
    shortLabelEn: 'Migrate',
    durationSecZh: 26.64,
    durationSecEn: 31.31,
    prevLinkZh: '承 Ch 4 · 驗證離子帶電',
    prevLinkEn: 'From Ch 4 · Prove ions move',
    nextLinkZh: '兩個非金屬相遇？ (Ch 6)',
    nextLinkEn: 'Two non-metals meet? (Ch 6)',
    applyState: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', ethanol: false, reversed: false },
    ptState: { open: true, scope: 36, colorMode: 'category' },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'DSE 2016 1B Q2：K₂SO₄(aq) 遷移出藍帶',
        labelEn: 'DSE 2016 1B Q2: K₂SO₄(aq) blue band',
        applyState: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', ethanol: false, reversed: false },
        ptState: { open: true, scope: 36, colorMode: 'category' },
      },
      {
        atPct: 0.58,
        labelZh: '實時切換乙醇：無流動離子即停',
        labelEn: 'Switch to ethanol: migration halts',
        applyState: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', ethanol: true, reversed: false },
        ptState: { open: true, scope: 36, colorMode: 'category' },
      },
    ],
    academic: 'HKEAA DSE 2016 1B Q2: Fe²⁺(aq) (pale green) migrates toward cathode (−, blue) and Fe(CN)₆³⁻(aq) toward anode (+, red) in K₂SO₄(aq) (mobile ions, not electrons), giving a deep blue precipitate. Ethanol halts migration.',
    display: 'Ch 5 · 離子遷移與乙醇陷阱',
    displayEn: 'Ch 5 · Ion Migration & Ethanol',
    narrationZh: [
      '呢個係二零一六年 DSE 乙部經典遷移實驗。',
      '紅色係正極，藍色係負極。',
      '淡綠色嘅鐵二離子移向負極，',
      '同移向正極嘅陰離子',
      '喺中央撞出深藍沉澱。',
      '硫酸鉀溶液負責提供流動離子導電。',
      '依家即刻換做乙醇，',
      '睇住離子馬上停低，藍帶消失。',
      '證明無流動離子就唔導電。',
      '咁兩個非金屬相遇又點算？',
    ],
    ttsInputZh: '呢個係二零一六年 DSE 乙部經典遷移實驗。紅色係正極，藍色係負極。淡綠色嘅鐵二離子移向負極，同移向正極嘅陰離子喺中央撞出深藍沉澱。硫酸鉀溶液負責提供流動離子導電。依家即刻換做乙醇，睇住離子馬上停低，藍帶消失。證明無流動離子就唔導電。咁兩個非金屬相遇又點算？',
    ttsInputEn: 'This classic twenty-sixteen DSE Paper One B experiment proves ions carry charge. The red anode attracts negative ions, while pale green iron two ions migrate toward the blue cathode, meeting in the middle to form a deep blue precipitate. Aqueous potassium sulphate supplies mobile ions to complete the circuit. Now switch to ethanol: migration halts instantly and the blue band vanishes because no mobile ions exist. Finally, what if two non-metals meet?',
    subtitles: {
      zh: 'DSE 2016 1B Q2：K₂SO₄(aq) 提供流動離子，Fe²⁺＋Fe(CN)₆³⁻ 中央現藍沉澱；改用乙醇即停！',
      en: 'DSE 2016 1B Q2: K₂SO₄(aq) supplies mobile ions → blue band at centre; ethanol halts migration!',
    },
    audioUrlZh: `./audio/zh/ch05.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch05.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch06',
    act: 2,
    shortLabelZh: '共價鍵',
    shortLabelEn: 'Cov.',
    durationSecZh: 28.85,
    durationSecEn: 34.48,
    prevLinkZh: '承 Ch 5 · 兩非金屬共用電子',
    prevLinkEn: 'From Ch 5 · Non-metals share',
    nextLinkZh: '砌出四大宏觀結構 (Ch 7)',
    nextLinkEn: 'Build 4 structures (Ch 7)',
    applyState: { mode: 'covalent', covSub: 'covalent', molKey: 'H2O', showLonePairs: true, showDative: true },
    ptState: { open: true, scope: 20, colorMode: 'bonding' },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'H₂O 折線形＋兩對孤對電子',
        labelEn: 'Bent H₂O + 2 lone pairs',
        applyState: { mode: 'covalent', covSub: 'covalent', molKey: 'H2O', showLonePairs: true, showDative: true },
        ptState: { open: true, scope: 20, colorMode: 'bonding' },
      },
      {
        atPct: 0.38,
        labelZh: 'CO 配位鍵 (O→C) 齊八隅體',
        labelEn: 'CO dative bond (O→C)',
        applyState: { mode: 'covalent', covSub: 'covalent', molKey: 'CO', showLonePairs: true, showDative: true },
        ptState: { open: true, scope: 20, colorMode: 'bonding' },
      },
      {
        atPct: 0.72,
        labelZh: 'MgCl₂ 無分子只用式量 95.3',
        labelEn: 'MgCl₂: formula mass 95.3 only',
        applyState: { mode: 'covalent', covSub: 'rmm', rmmKey: 'MgCl2' },
        ptState: { open: true, scope: 20, colorMode: 'bonding' },
      },
    ],
    academic: 'H₂O has a bent shape pushed by 2 lone pairs; CO (:C≡O:) contains 2 normal covalent bonds + 1 dative covalent bond (O→C). Discrete molecules use relative molecular mass (RMM); ionic compounds like MgCl₂ have no molecules and use formula mass (95.3, unitless).',
    display: 'Ch 6 · 成鍵之路(三)：共價／配位／RMM',
    displayEn: 'Ch 6 · Path 3: Covalent & RMM',
    narrationZh: [
      '第三條路，',
      '非金屬相遇都唔肯失電子，',
      '於是共用最外層電子形成共價鍵。',
      '好似水分子，兩對孤對電子排斥，',
      '砌出立體折線形。',
      '再睇一氧化碳，',
      '第三對共用電子全由氧單方提供，',
      '呢種配位共價鍵',
      '令兩粒原子齊達八隅體。',
      '記實界線，分子用相對分子質量，',
      '離子化合物只可用式量。',
      '三種鍵點砌成四大結構？',
    ],
    ttsInputZh: '第三條路，非金屬相遇都唔肯失電子，於是共用最外層電子形成共價鍵。好似水分子，兩對孤對電子排斥，砌出立體折線形。再睇一氧化碳，第三對共用電子全由氧單方提供，呢種配位共價鍵令兩粒原子齊達八隅體。記實界線，分子用相對分子質量，離子化合物只可用式量。三種鍵點砌成四大結構？',
    ttsInputEn: 'Path three: when non-metals meet, neither gives up electrons, so they share outermost pairs to form directional covalent bonds. In water, two lone pairs push the molecule into a bent shape. In carbon monoxide, oxygen alone donates the third shared pair — a dative covalent bond completing both octets. Remember the boundary: discrete molecules use relative molecular mass, whereas ionic compounds have no molecules and use formula mass only. Now let\'s see how these bonds build four macroscopic structures.',
    subtitles: {
      zh: 'H₂O 折線形 → CO 配位鍵 (O→C) 齊八隅體；分子用 RMM、離子化合物無分子只用式量！',
      en: 'Bent H₂O → CO dative bond (O→C) completes octets; molecules use RMM, ionic lattices use formula mass!',
    },
    audioUrlZh: `./audio/zh/ch06.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch06.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch07',
    act: 3,
    shortLabelZh: 'NaCl',
    shortLabelEn: 'NaCl',
    durationSecZh: 28.53,
    durationSecEn: 32.50,
    prevLinkZh: '承 Ch 4/5 · 對比 Ch 3 金屬延展',
    prevLinkEn: 'From Ch 4/5 vs Ch 3 metals',
    nextLinkZh: '強共價鍵無限連死？ (Ch 8)',
    nextLinkEn: 'Endless covalent net? (Ch 8)',
    applyState: { mode: 'structures', structKey: 'NaCl', tempC: 25, structShear: false, forceMolten: false },
    ptState: { open: false },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'NaCl 25°C 固態 · 燈泡 OFF',
        labelEn: 'NaCl 25°C solid · bulb OFF',
        applyState: { mode: 'structures', structKey: 'NaCl', tempC: 25, structShear: false, forceMolten: false },
        ptState: { open: false },
      },
      {
        atPct: 0.34,
        labelZh: '鐵鎚平移 1 格：同號相斥脆裂',
        labelEn: 'Shear 1 step: brittle cleavage',
        applyState: { mode: 'structures', structKey: 'NaCl', tempC: 25, structShear: true, forceMolten: false },
        ptState: { open: false },
      },
      {
        atPct: 0.68,
        labelZh: '加熱 900°C 熔融：燈泡 ON！',
        labelEn: 'Melt 900°C: mobile ions ON!',
        applyState: { mode: 'structures', structKey: 'NaCl', tempC: 900, structShear: false, forceMolten: false },
        ptState: { open: false },
      },
    ],
    academic: 'Giant ionic lattice (NaCl 6:6): shifting a layer aligns like charges → electrostatic repulsion → brittle cleavage (contrasted with metallic sliding). Solid ions are fixed (insulator); molten (> 801°C) frees mobile ions to conduct.',
    display: 'Ch 7 · 巨型離子：脆裂與熔融著燈',
    displayEn: 'Ch 7 · Giant Ionic & Molten',
    narrationZh: [
      '進入第三幕，',
      '由微觀結構解釋宏觀性質。',
      '記唔記得第三章，',
      '金屬敲落去會滑移延展？',
      '但正負離子砌成氯化鈉巨型離子晶格，',
      '一鎚平移一格，同號離子面對面相斥，',
      '晶體即刻脆裂。',
      '室溫固態時離子固定，燈泡熄滅。',
      '依家加熱過八百零一度熔融，',
      '自由移動離子即刻令燈泡發亮。',
      '但如果成個晶體全由共價鍵連死？',
    ],
    ttsInputZh: '進入第三幕，由微觀結構解釋宏觀性質。記唔記得第三章，金屬敲落去會滑移延展？但正負離子砌成氯化鈉巨型離子晶格，一鎚平移一格，同號離子面對面相斥，晶體即刻脆裂。室溫固態時離子固定，燈泡熄滅。依家加熱過八百零一度熔融，自由移動離子即刻令燈泡發亮。但如果成個晶體全由共價鍵連死？',
    ttsInputEn: 'Act Three links microscopic structures to macroscopic properties. Remember how copper layers slid without breaking in Chapter Three? Pack ions into a giant ionic lattice of sodium chloride instead: one hammer shift aligns like charges that repel, shattering the crystal. Solid ions are fixed in position, so the bulb stays off. Heat past eight hundred and one degrees Celsius to melt it: mobile ions flow freely and the bulb lights up. What if strong covalent bonds extend endlessly in three dimensions?',
    subtitles: {
      zh: 'NaCl 6:6 晶格：敲擊同號相斥 → 硬而脆；固態絕緣 OFF，加熱 > 801°C 熔融具流動離子 → 導電 ON！',
      en: 'NaCl 6:6 lattice: like charges align → brittle; solid OFF, molten (> 801°C) frees mobile ions → ON!',
    },
    audioUrlZh: `./audio/zh/ch07.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch07.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch08',
    act: 3,
    shortLabelZh: '石墨',
    shortLabelEn: 'Graph.',
    durationSecZh: 29.05,
    durationSecEn: 33.13,
    prevLinkZh: '承 Ch 6 · 共價鍵延伸成網絡',
    prevLinkEn: 'From Ch 6 · Extended covalent net',
    nextLinkZh: '為何碘同乾冰低熔點？ (Ch 9)',
    nextLinkEn: 'Why I₂ & CO₂ melt low? (Ch 9)',
    applyState: { mode: 'structures', structKey: 'diamond', tempC: 25, highlightUnit: true },
    ptState: { open: false },
    cues: [
      {
        atPct: 0.0,
        labelZh: '金剛石 X 光聚焦 · 絕緣 OFF',
        labelEn: 'Diamond focus · insulator OFF',
        applyState: { mode: 'structures', structKey: 'diamond', tempC: 25, highlightUnit: true },
        ptState: { open: false },
      },
      {
        atPct: 0.30,
        labelZh: '石英 SiO₂ 連續網絡（無分子）',
        labelEn: 'SiO₂ network (no molecules)',
        applyState: { mode: 'structures', structKey: 'SiO2', tempC: 25, highlightUnit: false },
        ptState: { open: false },
      },
      {
        atPct: 0.52,
        labelZh: '石墨例外：弱 VDW＋離域電子 ON',
        labelEn: 'Graphite: weak VDW + delocalised e⁻',
        applyState: { mode: 'structures', structKey: 'graphite', tempC: 25, structExplode: 0.25, structShear: true },
        ptState: { open: false },
      },
    ],
    academic: 'Giant covalent structures: diamond (4 bonds per C) and quartz SiO₂ (HKEAA DSE 2020 1A Q2, continuous network, no molecules) are hard high-melting insulators. Graphite (DSE 2014/2024 1B Q1) has hexagonal layers held by weak interlayer van der Waals\' forces and delocalised electrons conducting along layers.',
    display: 'Ch 8 · 巨型共價：金剛石、SiO₂ 與石墨',
    displayEn: 'Ch 8 · Giant Covalent & Graphite',
    narrationZh: [
      '非金屬原子用強共價鍵無限相連，',
      '就係巨型共價結構。',
      '金剛石每粒碳連四條強鍵，',
      '石英亦係連續網絡無分子，',
      '所以極硬、極高熔點又絕緣。',
      '但石墨係必考例外。',
      '每粒碳連三個碳成六角層，',
      '層間只有微弱范德華力，軟滑但質脆。',
      '第四粒離域電子沿層導電，燈泡發亮。',
      '咁點解碘同乾冰會咁低熔點？',
    ],
    ttsInputZh: '非金屬原子用強共價鍵無限相連，就係巨型共價結構。金剛石每粒碳連四條強鍵，石英亦係連續網絡無分子，所以極硬、極高熔點又絕緣。但石墨係必考例外。每粒碳連三個碳成六角層，層間只有微弱范德華力，軟滑但質脆。第四粒離域電子沿層導電，燈泡發亮。咁點解碘同乾冰會咁低熔點？',
    ttsInputEn: 'When covalent bonds link atoms endlessly, they build a giant covalent structure. In diamond every carbon forms four strong bonds, and quartz forms a continuous network with no discrete molecules — both are extremely hard, high-melting insulators. Graphite is the famous exam exception: each carbon bonds to three others in hexagonal layers held by weak interlayer van der Waals\' forces, making it soft yet brittle, while the fourth delocalised electron lights the bulb. Why, then, do iodine and dry ice melt so easily?',
    subtitles: {
      zh: '金剛石／SiO₂ 強共價網（極硬絕緣）；石墨例外：層間弱范德華力＋離域電子導電（DSE 2014/2024 1B Q1）。',
      en: 'Diamond/SiO₂ covalent networks (insulators); Graphite: weak interlayer VDW + delocalised electrons (DSE 2014/2024 1B Q1).',
    },
    audioUrlZh: `./audio/zh/ch08.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch08.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch09',
    act: 3,
    shortLabelZh: '黑碘',
    shortLabelEn: 'I₂',
    durationSecZh: 25.69,
    durationSecEn: 30.58,
    prevLinkZh: '承 Ch 8 · 對比巨型共價',
    prevLinkEn: 'From Ch 8 · vs giant covalent',
    nextLinkZh: '由實驗數據倒推結構 (Ch 10)',
    nextLinkEn: 'Deduce from data (Ch 10)',
    applyState: { mode: 'structures', structKey: 'I2', tempC: 25 },
    ptState: { open: false },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'I₂(s) 室溫光亮黑色固體',
        labelEn: 'I₂(s) black solid at 25°C',
        applyState: { mode: 'structures', structKey: 'I2', tempC: 25 },
        ptState: { open: false },
      },
      {
        atPct: 0.38,
        labelZh: '加熱 200°C：紫色蒸氣（I–I 不斷）',
        labelEn: '200°C: purple vapour (I–I intact)',
        applyState: { mode: 'structures', structKey: 'I2', tempC: 200 },
        ptState: { open: false },
      },
      {
        atPct: 0.72,
        labelZh: '乾冰 CO₂：分子間弱 VDW',
        labelEn: 'Dry ice CO₂: weak VDW',
        applyState: { mode: 'structures', structKey: 'CO2', tempC: -100 },
        ptState: { open: false },
      },
    ],
    academic: 'Simple molecular solids (I₂, dry ice CO₂): I₂(s) is lustrous BLACK at r.t.p. (m.p. 114°C, b.p. 184°C), producing PURPLE vapour on heating/subliming. Only weak intermolecular van der Waals\' forces are overcome; strong intramolecular covalent bonds remain intact.',
    display: 'Ch 9 · 簡單分子：弱 VDW 與黑碘陷阱',
    displayEn: 'Ch 9 · Simple Molecular & Black I₂',
    narrationZh: [
      '關鍵係簡單分子結構。',
      '捉緊呢個高頻陷阱。',
      '室溫固體碘其實係黑色，唔係紫色。',
      '依家加熱超過一百一十四度，',
      '即刻昇華出紫色蒸氣。',
      '加熱只係克服分子間微弱范德華力，',
      '分子內嘅強共價鍵完好不斷。',
      '乾冰二氧化碳亦一樣，',
      '所以熔點同沸點好低。',
      '最後一章，',
      '點樣由實驗數據倒推結構？',
    ],
    ttsInputZh: '關鍵係簡單分子結構。捉緊呢個高頻陷阱。室溫固體碘其實係黑色，唔係紫色。依家加熱超過一百一十四度，即刻昇華出紫色蒸氣。加熱只係克服分子間微弱范德華力，分子內嘅強共價鍵完好不斷。乾冰二氧化碳亦一樣，所以熔點同沸點好低。最後一章，點樣由實驗數據倒推結構？',
    ttsInputEn: 'The secret is a simple molecular structure. Catch this favourite exam trap: solid iodine at room temperature is actually lustrous black, not purple! Now heat it past one hundred and fourteen degrees Celsius: purple vapour erupts immediately. Heating overcomes only the weak van der Waals\' forces between molecules, while strong covalent bonds inside each molecule stay intact — just like dry ice. Finally, given only lab data in an exam, how do we deduce the structure in reverse?',
    subtitles: {
      zh: 'I₂(s) 室溫黑色！> 114°C 變紫氣只克服分子間弱范德華力，分子內強共價鍵 (I–I / C=O) 完好不斷！',
      en: 'I₂(s) is BLACK at r.t.p.! Heating (> 114°C) overcomes weak VDW only — intramolecular covalent bonds stay intact!',
    },
    audioUrlZh: `./audio/zh/ch09.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch09.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch10',
    act: 4,
    shortLabelZh: '推斷',
    shortLabelEn: 'Deduce',
    durationSecZh: 27.71,
    durationSecEn: 35.69,
    prevLinkZh: '總結 Ch 1–9 · 性質↔結構互推',
    prevLinkEn: 'Wrap Ch 1–9 · Structure ↔ props',
    nextLinkZh: '挑戰 42 題 DSE 測驗！',
    nextLinkEn: 'Try the 42-Q DSE Quiz!',
    applyState: { mode: 'deduce', deduceKey: 'NaCl' },
    ptState: { open: true, scope: 20, colorMode: 'category' },
    cues: [
      {
        atPct: 0.0,
        labelZh: 'NaCl 801°C → GI (≥500°C)',
        labelEn: 'NaCl 801°C → GI (≥500°C)',
        applyState: { mode: 'deduce', deduceKey: 'NaCl' },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
      {
        atPct: 0.38,
        labelZh: '例外紅線：Hg 液態金屬',
        labelEn: 'Exception: liquid metal Hg',
        applyState: { mode: 'deduce', deduceKey: 'Hg' },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
      {
        atPct: 0.64,
        labelZh: '例外：HCl(aq) 溶水電離導電',
        labelEn: 'Exception: HCl(aq) ionises',
        applyState: { mode: 'deduce', deduceKey: 'HCl' },
        ptState: { open: true, scope: 20, colorMode: 'category' },
      },
    ],
    academic: 'Deduction tree wraps all 4 structures (giant ionic threshold >= 500°C). Three red-line exceptions: Hg (liquid metal at r.t.p.), graphite (conducting giant covalent), and HCl(aq) / HI(aq) (simple molecular that ionises in water, DSE 2022 1B Q1d).',
    display: 'Ch 10 · 結構推斷決策樹與 3 例外',
    displayEn: 'Ch 10 · Deduction Tree & Exceptions',
    narrationZh: [
      '最後用結構推斷決策樹總結全課。',
      '先睇氯化鈉。',
      '固態唔導電、熔點高過五百度、熔融導電，',
      '三步鎖定巨型離子結構。',
      '再記實三條紅線例外。',
      '水銀常溫係液體，依然係金屬。',
      '石墨固態導電，但係巨型共價。',
      '氯化氫溶水電離出流動離子，',
      '本身係簡單分子。',
      '故事講完。',
      '即刻按測驗按鈕，',
      '挑戰四十二條 DSE 實戰題。',
    ],
    ttsInputZh: '最後用結構推斷決策樹總結全課。先睇氯化鈉。固態唔導電、熔點高過五百度、熔融導電，三步鎖定巨型離子結構。再記實三條紅線例外。水銀常溫係液體，依然係金屬。石墨固態導電，但係巨型共價。氯化氫溶水電離出流動離子，本身係簡單分子。故事講完。即刻按測驗按鈕，挑戰四十二條 DSE 實戰題。',
    ttsInputEn: 'Let\'s tie the whole story together with the structure deduction tree. Take sodium chloride: non-conducting solid, high melting point above five hundred degrees Celsius, conducting when molten — three steps confirm a giant ionic structure. Watch three classic exceptions: mercury is a liquid metal, graphite is a conducting giant covalent solid, and hydrogen chloride ionises in water yet remains simple molecular. Our journey from one atom to four structures is complete — tap the Quiz button to test yourself on all forty-two DSE questions.',
    subtitles: {
      zh: '決策樹 3 步鎖定四大結構（高熔點 ≥ 500°C）；牢記 Hg、石墨、HCl(aq) 三大例外 → 即刻挑戰 42 題測驗！',
      en: 'Deduce all 4 structures (high m.p. ≥ 500°C) & watch Hg, graphite, HCl(aq) exceptions → try the 42-Q Quiz!',
    },
    audioUrlZh: `./audio/zh/ch10.mp3?v=${AUDIO_VER}`,
    audioUrlEn: `./audio/en/ch10.mp3?v=${AUDIO_VER}`,
  },
];

// Audio-Master Preloader (fetch -> blob:, bilingual zh/en hot-switch, multi-cue choreography,
// stale-load abort, non-looping COMPLETED state, monotonic performance.now() fallback)
export class TourController {
  constructor({ getLang, onChapterChange, onCueChange, onTick, onStateChange, onEnd }) {
    this.getLang = typeof getLang === 'function' ? getLang : () => 'zh';
    this.onChapterChange = onChapterChange;
    this.onCueChange = onCueChange;
    this.onTick = onTick;
    this.onStateChange = onStateChange;
    this.onEnd = onEnd;
    this.blobCache = new Map(); // key: `${ch.id}_${lang}`
    this.inflight = new Map();
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audioMeta = { chapterIdx: -1, lang: null, src: null };
    this.active = false;
    this.playing = false;
    this.status = 'IDLE'; // 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'COMPLETED'
    this.idx = 0;
    this.cueIdx = 0;
    this.lang = this._normLang(this.getLang());
    this.elapsedSec = 0;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = null;
    this.rafId = 0;
    this.waitFrozen = false;
    this.loadToken = 0;
    this.audioFailed = false;
    this.disposed = false;
    this._metaHandler = null;

    this._onAudioEnded = () => {
      if (!this.active || !this.playing) return;
      this._advanceOnComplete();
    };
    this.audio.addEventListener('ended', this._onAudioEnded);
  }

  _normLang(l) {
    return l === 'en' ? 'en' : 'zh';
  }

  _audioUrlFor(ch, lang) {
    if (!ch) return '';
    return lang === 'en' ? (ch.audioUrlEn || ch.audioUrlZh || '') : (ch.audioUrlZh || '');
  }

  _durationFor(ch, lang) {
    if (!ch) return 26;
    return lang === 'en' ? (ch.durationSecEn || ch.durationSecZh || 26) : (ch.durationSecZh || 26);
  }

  _cacheKey(ch, lang) {
    return `${ch.id}_${lang}`;
  }

  _clearMetaHandler() {
    if (this._metaHandler) {
      this.audio.removeEventListener('loadedmetadata', this._metaHandler);
      this._metaHandler = null;
    }
    if (this._errorHandler) {
      this.audio.removeEventListener('error', this._errorHandler);
      this._errorHandler = null;
    }
  }

  _setStatus(next) {
    this.status = next;
    if (this.onStateChange) this.onStateChange(next, this.idx, TOUR_CHAPTERS[this.idx]);
  }

  preloadChapter(idx, lang = this.lang) {
    const useLang = this._normLang(lang);
    const ch = TOUR_CHAPTERS[idx];
    const url = this._audioUrlFor(ch, useLang);
    if (this.disposed || !ch || !url) return Promise.resolve(null);
    const key = this._cacheKey(ch, useLang);
    if (this.blobCache.has(key)) return Promise.resolve(this.blobCache.get(key));
    if (this.inflight.has(key)) return this.inflight.get(key);

    const p = fetch(url, { cache: 'default' })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (this.disposed || !blob || blob.size === 0) return null;
        const blobUrl = URL.createObjectURL(blob);
        this.blobCache.set(key, blobUrl);
        return blobUrl;
      })
      .catch(() => null)
      .finally(() => {
        this.inflight.delete(key);
      });
    this.inflight.set(key, p);
    return p;
  }

  start(chapterIdx = 0) {
    this.active = true;
    this.lang = this._normLang(this.getLang());
    this.goTo(chapterIdx, true);
    if (!this.rafId) this._loop();
  }

  replay() {
    this.active = true;
    this.lang = this._normLang(this.getLang());
    this.goTo(0, true);
    if (!this.rafId) this._loop();
  }

  goTo(chapterIdx, autoPlay = true) {
    const token = ++this.loadToken;
    this._clearMetaHandler();
    this.lang = this._normLang(this.getLang());
    this.idx = Math.max(0, Math.min(TOUR_CHAPTERS.length - 1, chapterIdx));
    this.cueIdx = 0;
    this.elapsedSec = 0;
    this.playing = autoPlay;
    this.audioFailed = false;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = autoPlay ? null : performance.now();

    const ch = TOUR_CHAPTERS[this.idx];
    const dur = this._durationFor(ch, this.lang);
    this.audio.pause();
    if (this.onTick) this.onTick(0, dur);
    if (this.onChapterChange) this.onChapterChange(this.idx, ch);

    const key = this._cacheKey(ch, this.lang);
    const cached = this.blobCache.get(key);
    const targetUrl = this._audioUrlFor(ch, this.lang);

    if (cached) {
      this._attachAndPlay(cached, autoPlay, 0, token, { chapterIdx: this.idx, lang: this.lang, src: cached });
      this.preloadChapter(this.idx + 1, this.lang);
      return;
    }

    if (targetUrl) {
      this._setStatus('LOADING');
      this.preloadChapter(this.idx, this.lang).then((blobUrl) => {
        if (token !== this.loadToken || !this.active) return;
        if (blobUrl) {
          this._attachAndPlay(blobUrl, this.playing, 0, token, { chapterIdx: this.idx, lang: this.lang, src: blobUrl });
        } else {
          this.audio.removeAttribute('src');
          this.audioMeta = { chapterIdx: -1, lang: null, src: null };
          this.audioFailed = true;
          this._setStatus(this.playing ? 'PLAYING' : 'PAUSED');
        }
        this.preloadChapter(this.idx + 1, this.lang);
      });
    } else {
      this.audio.removeAttribute('src');
      this.audioMeta = { chapterIdx: -1, lang: null, src: null };
      this._setStatus(autoPlay ? 'PLAYING' : 'PAUSED');
    }
  }

  setLang(nextLang) {
    const lang = this._normLang(nextLang);
    if (!this.active) {
      this.lang = lang;
      return;
    }
    if (this.lang === lang && this.audioMeta.lang === lang) return;

    const ch = TOUR_CHAPTERS[this.idx];
    const oldDur = this._getEffectiveDuration();
    const frac = Math.max(0, Math.min(0.999, oldDur > 0 ? this.elapsedSec / oldDur : 0));
    const wasCompleted = this.status === 'COMPLETED';
    const shouldPlay = !wasCompleted && this.playing;

    this.lang = lang;
    const token = ++this.loadToken;
    this._clearMetaHandler();
    this.audio.pause();
    this.audioFailed = false;

    const newDur = this._durationFor(ch, lang);
    this.elapsedSec = wasCompleted ? newDur : frac * newDur;
    this.chapterStartMs = performance.now() - (this.elapsedSec * 1000);
    this.pausedAccumMs = 0;
    this.pauseStartMs = shouldPlay ? null : performance.now();

    if (wasCompleted) {
      this._setStatus('COMPLETED');
      this.preloadChapter(this.idx, lang);
      return;
    }

    const key = this._cacheKey(ch, lang);
    const cached = this.blobCache.get(key);
    if (cached) {
      this._attachAndPlay(cached, shouldPlay, frac, token, { chapterIdx: this.idx, lang, src: cached });
      this.preloadChapter(this.idx + 1, lang);
      return;
    }

    const targetUrl = this._audioUrlFor(ch, lang);
    if (!targetUrl) {
      this.audio.removeAttribute('src');
      this.audioMeta = { chapterIdx: -1, lang: null, src: null };
      this._setStatus(shouldPlay ? 'PLAYING' : 'PAUSED');
      return;
    }

    this._setStatus('LOADING');
    this.preloadChapter(this.idx, lang).then((blobUrl) => {
      if (token !== this.loadToken || !this.active) return;
      if (blobUrl) {
        this._attachAndPlay(blobUrl, this.playing, frac, token, { chapterIdx: this.idx, lang, src: blobUrl });
      } else {
        this.audio.removeAttribute('src');
        this.audioMeta = { chapterIdx: -1, lang: null, src: null };
        this.audioFailed = true;
        this._setStatus(this.playing ? 'PLAYING' : 'PAUSED');
      }
      this.preloadChapter(this.idx + 1, lang);
    });
  }

  triggerCue(cueIdx) {
    const ch = TOUR_CHAPTERS[this.idx];
    if (!ch || !Array.isArray(ch.cues) || ch.cues.length === 0) return;
    if (this.status === 'COMPLETED') {
      this._setStatus('PAUSED');
    }
    const clamped = Math.max(0, Math.min(ch.cues.length - 1, cueIdx));
    const cue = ch.cues[clamped];
    this.cueIdx = clamped;
    const dur = this._getEffectiveDuration();
    const targetSec = Math.max(0, Math.min(dur * 0.99, (cue.atPct || 0) * dur));
    this.elapsedSec = targetSec;
    this.chapterStartMs = performance.now() - targetSec * 1000;
    this.pausedAccumMs = 0;
    if (!this.playing) this.pauseStartMs = performance.now();
    if (this.audio.readyState >= 1 && Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
      try { this.audio.currentTime = Math.min(this.audio.duration * 0.99, (cue.atPct || 0) * this.audio.duration); } catch { /* ignore */ }
    }
    if (this.onTick) this.onTick(this.elapsedSec, dur);
    if (this.onCueChange) this.onCueChange(clamped, cue, this.idx, ch);
  }

  _getEffectiveDuration() {
    const ch = TOUR_CHAPTERS[this.idx];
    const fallback = this._durationFor(ch, this.lang);
    if (
      this.audioMeta.chapterIdx === this.idx &&
      this.audioMeta.lang === this.lang &&
      Number.isFinite(this.audio.duration) &&
      this.audio.duration > 0
    ) {
      return this.audio.duration;
    }
    return fallback;
  }

  _attachAndPlay(blobUrl, shouldPlay, targetFrac, token, meta) {
    this._clearMetaHandler();
    const ch = TOUR_CHAPTERS[this.idx];
    const fallbackDur = this._durationFor(ch, meta.lang);
    const needSeek = targetFrac > 0.001;

    const finishStart = () => {
      if (token !== this.loadToken || !this.active) return;
      const realDur = (Number.isFinite(this.audio.duration) && this.audio.duration > 0) ? this.audio.duration : fallbackDur;
      const targetSec = needSeek ? Math.min(realDur * 0.995, targetFrac * realDur) : 0;
      try { this.audio.currentTime = targetSec; } catch { /* ignore before metadata */ }
      this.elapsedSec = targetSec;
      this.chapterStartMs = performance.now() - targetSec * 1000;
      this.pausedAccumMs = 0;
      this.pauseStartMs = shouldPlay ? null : performance.now();
      if (this.onTick) this.onTick(targetSec, realDur);
      if (shouldPlay) {
        this._setStatus('PLAYING');
        const pr = this.audio.play();
        if (pr && typeof pr.catch === 'function') {
          pr.catch(() => {
            // Headless/muted autoplay block falls back seamlessly to monotonic performance.now()
          });
        }
      } else {
        this._setStatus('PAUSED');
      }
    };

    const srcChanged = this.audio.src !== blobUrl;
    if (srcChanged) {
      this.audio.src = blobUrl;
    }
    this.audioMeta = meta;

    this._errorHandler = () => {
      this._clearMetaHandler();
      if (token !== this.loadToken || !this.active) return;
      this.audio.removeAttribute('src');
      this.audioMeta = { chapterIdx: -1, lang: null, src: null };
      this.audioFailed = true;
      this._setStatus(shouldPlay ? 'PLAYING' : 'PAUSED');
    };
    this.audio.addEventListener('error', this._errorHandler, { once: true });

    if (needSeek && (srcChanged || this.audio.readyState < 1)) {
      this._metaHandler = () => {
        this._clearMetaHandler();
        finishStart();
      };
      this.audio.addEventListener('loadedmetadata', this._metaHandler);
      try { this.audio.load(); } catch { this._clearMetaHandler(); finishStart(); }
      return;
    }
    finishStart();
  }

  _syncCue(frac) {
    const ch = TOUR_CHAPTERS[this.idx];
    if (!ch || !Array.isArray(ch.cues) || ch.cues.length === 0) return;
    let nextCue = 0;
    for (let i = 0; i < ch.cues.length; i += 1) {
      if (frac + 1e-4 >= ch.cues[i].atPct) nextCue = i;
    }
    if (nextCue !== this.cueIdx) {
      this.cueIdx = nextCue;
      if (this.onCueChange) this.onCueChange(nextCue, ch.cues[nextCue], this.idx, ch);
    }
  }

  togglePlay() {
    if (this.status === 'COMPLETED') {
      this.replay();
      return;
    }
    this.playing = !this.playing;
    const now = performance.now();
    if (!this.playing) {
      this.pauseStartMs = now;
      this.audio.pause();
      this._setStatus('PAUSED');
    } else {
      if (this.pauseStartMs !== null) {
        this.pausedAccumMs += now - this.pauseStartMs;
        this.pauseStartMs = null;
      }
      this._setStatus('PLAYING');
      if (this.audio.src) {
        this.audio.play().catch(() => {});
      }
    }
  }

  next() {
    if (this.idx + 1 < TOUR_CHAPTERS.length) this.goTo(this.idx + 1, this.status !== 'PAUSED');
    else this._enterCompleted();
  }

  prev() {
    if (this.idx > 0) this.goTo(this.idx - 1, this.status !== 'PAUSED');
  }

  _advanceOnComplete() {
    if (this.idx + 1 < TOUR_CHAPTERS.length) {
      this.goTo(this.idx + 1, true);
    } else {
      this._enterCompleted();
    }
  }

  _enterCompleted() {
    this.loadToken++;
    this._clearMetaHandler();
    this.playing = false;
    this.audio.pause();
    const ch = TOUR_CHAPTERS[this.idx];
    const dur = this._durationFor(ch, this.lang);
    this.elapsedSec = dur;
    if (ch?.cues?.length) {
      const lastCue = ch.cues.length - 1;
      if (this.cueIdx !== lastCue) {
        this.cueIdx = lastCue;
        if (this.onCueChange) this.onCueChange(lastCue, ch.cues[lastCue], this.idx, ch);
      }
    }
    if (this.onTick) this.onTick(this.elapsedSec, Math.max(1, this.elapsedSec));
    this._setStatus('COMPLETED');
  }

  stop() {
    this.loadToken++;
    this._clearMetaHandler();
    this.active = false;
    this.playing = false;
    this.audio.pause();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.status = 'IDLE';
    if (this.onEnd) this.onEnd();
  }

  getDebugState() {
    const ch = TOUR_CHAPTERS[this.idx];
    const key = ch ? this._cacheKey(ch, this.lang) : null;
    return {
      status: this.status,
      idx: this.idx,
      totalChapters: TOUR_CHAPTERS.length,
      chapterId: ch?.id || null,
      lang: this.lang,
      cueIdx: this.cueIdx,
      cueCount: ch?.cues?.length || 0,
      hasBlob: key ? this.blobCache.has(key) : false,
      srcPrefix: (this.audio.src || '').slice(0, 5),
      audioFailed: this.audioFailed,
      durationSec: ch ? this._durationFor(ch, this.lang) : 0,
      elapsedSec: Math.round(this.elapsedSec * 100) / 100,
    };
  }

  _loop = () => {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(this._loop);
    if (!this.playing || this.waitFrozen || this.status === 'COMPLETED' || this.status === 'LOADING') return;

    const ch = TOUR_CHAPTERS[this.idx];
    const fallbackDur = this._durationFor(ch, this.lang);
    const usingAudioMaster = (
      this.audioMeta.chapterIdx === this.idx &&
      this.audioMeta.lang === this.lang &&
      !this.audio.paused &&
      this.audio.readyState >= 2 &&
      Number.isFinite(this.audio.duration) &&
      this.audio.duration > 0 &&
      (this.audio.src || '').startsWith('blob:')
    );

    if (usingAudioMaster) {
      this.elapsedSec = this.audio.currentTime;
      const dur = this.audio.duration;
      if (this.onTick) this.onTick(this.elapsedSec, dur);
      this._syncCue(dur > 0 ? this.elapsedSec / dur : 0);
      if (this.audio.ended) this._advanceOnComplete();
    } else {
      this.elapsedSec = Math.max(0, (performance.now() - this.chapterStartMs - this.pausedAccumMs) / 1000);
      if (this.onTick) this.onTick(this.elapsedSec, fallbackDur);
      this._syncCue(fallbackDur > 0 ? this.elapsedSec / fallbackDur : 0);
      if (this.elapsedSec >= fallbackDur) this._advanceOnComplete();
    }
  };

  dispose() {
    this.disposed = true;
    this.stop();
    this.audio.removeEventListener('ended', this._onAudioEnded);
    this.audio.removeAttribute('src');
    for (const url of this.blobCache.values()) URL.revokeObjectURL(url);
    this.blobCache.clear();
    this.inflight.clear();
  }
}
