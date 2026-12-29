// 8-Chapter Guided Tour — Scheme A v2 5-Track Schema (SILENT prototype: NO MiniMax TTS before Stop Point 3!)
// Audio-Master fetch -> blob: preloading architecture with monotonic performance.now() silent fallback.
// Every Cantonese narrationZh line is split <= 15 chars per segment for natural HK pacing.

export const TOUR_CHAPTERS = [
  {
    id: 'ch1',
    durationSec: 12,
    applyState: { mode: 'atoms', elSym: 'Cl', isoIdx: 0, showIon: false, atomExplode: 0.35, nucleusZoom: false },
    academic: 'Isotopes ³⁵₁₇Cl (75.4%) and ³⁷₁₇Cl (24.6%) have identical proton & electron numbers → same chemical properties; Aᵣ = 35.5 (unitless).',
    display: 'Ch 1 · 同位素與相對原子質量 (³⁵Cl 佔 75.4%)',
    narrationZh: [
      '歡迎嚟到微觀世界第四版。',
      '氯有兩種常見同位素。',
      '最常見係氯三十五。',
      '佢佔天然含量七成半。',
      '電子排布一樣所以化學性質相同。',
    ],
    ttsInputZh: '歡迎嚟到微觀世界第四版。氯有兩種常見同位素。最常見係氯三十五。佢佔天然含量七成半。電子排布一樣，所以化學性質相同。',
    subtitles: {
      zh: '氯 (Cl) 最常見同位素為 ³⁵₁₇Cl (75.4%)；加權平均 Aᵣ = 35.5（無單位）。',
      en: 'The most abundant Cl isotope is ³⁵₁₇Cl (75.4%); weighted Aᵣ = 35.5 (unitless).',
    },
    audioUrl: null, // Reserved for Stage 4 Stop Point 3 MiniMax speech-2.8-hd MP3
  },
  {
    id: 'ch2',
    durationSec: 12,
    applyState: { mode: 'atoms', elSym: 'Pb', isoIdx: null, showIon: true, atomExplode: 0.45, nucleusZoom: false },
    academic: 'HKEAA DSE 2016 1A Q20 (38% correct): Pb ([Xe]4f¹⁴5d¹⁰6s²6p²) loses 2 e⁻ to form Pb²⁺ (6s²); BOTH retain 6 occupied shells.',
    display: 'Ch 2 · 殺手陷阱：Pb 與 Pb²⁺ 同樣 6 層殼',
    narrationZh: [
      '呢題係一六年超難選擇題。',
      '鉛原子失去兩粒最外層電子。',
      '變成鉛二正離子。',
      '記住第六層仲剩低兩粒電子。',
      '所以依然有六層電子殼。',
    ],
    ttsInputZh: '呢題係一六年超難選擇題。鉛原子失去兩粒最外層電子，變成鉛二正離子。記住第六層仲剩低兩粒電子，所以依然有六層電子殼。',
    subtitles: {
      zh: 'DSE 2016 1A Q20：Pb 與 Pb²⁺ 兩者皆佔據 6 層電子殼（47% 考生中伏！）。',
      en: 'DSE 2016 1A Q20: BOTH Pb and Pb²⁺ keep 6 occupied electron shells (47% fell for A!).',
    },
    audioUrl: null,
  },
  {
    id: 'ch3',
    durationSec: 11,
    applyState: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferred: true },
    academic: 'Electron transfer forms Na⁺ (smaller than Na atom) and Cl⁻ (larger than Cl atom), held by non-directional electrostatic ionic bonds.',
    display: 'Ch 3 · 離子轉移與離子半徑對比',
    narrationZh: [
      '鈉將一粒電子轉移去氯。',
      '陽離子失殼後明顯縮細。',
      '陰離子多咗電子會膨脹。',
      '正負離子之間係靜電引力。',
    ],
    ttsInputZh: '鈉將一粒電子轉移去氯。陽離子失殼後明顯縮細。陰離子多咗電子會膨脹。正負離子之間係靜電引力。',
    subtitles: {
      zh: 'r(Na⁺) < r(Cl⁻)；離子之間由異號靜電引力維繫，切勿畫實線棒！',
      en: 'r(Na⁺) < r(Cl⁻); ions are held by electrostatic attraction — NO covalent sticks!',
    },
    audioUrl: null,
  },
  {
    id: 'ch4',
    durationSec: 13,
    applyState: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', ethanol: false, reversed: false },
    academic: 'HKEAA DSE 2016 1B Q2: Fe²⁺ (pale green) moves to cathode (−, blue) and Fe(CN)₆³⁻ moves to anode (+, red) in K₂SO₄(aq), forming a blue precipitate.',
    display: 'Ch 4 · 離子遷移真題 (2016 1B Q2)',
    narrationZh: [
      '呢個係一六年乙部真題實驗。',
      '紅色係正極，藍色係負極。',
      '淡綠鐵二離子向負極行。',
      '兩隻離子喺中央撞到變藍。',
      '改用乙醇就會即刻停低。',
    ],
    ttsInputZh: '呢個係一六年乙部真題實驗。紅色係正極，藍色係負極。淡綠鐵二離子向負極行。兩隻離子喺中央撞到變藍。改用乙醇就會即刻停低。',
    subtitles: {
      zh: 'DSE 2016 1B Q2：K₂SO₄(aq) 提供流動離子（非電子！）；改用乙醇則無遷移。',
      en: 'DSE 2016 1B Q2: K₂SO₄(aq) supplies mobile ions (NOT electrons!). Ethanol halts migration.',
    },
    audioUrl: null,
  },
  {
    id: 'ch5',
    durationSec: 11,
    applyState: { mode: 'covalent', covSub: 'covalent', molKey: 'CO', showLonePairs: true, showDative: true },
    academic: 'CO (:C≡O:) contains 2 normal covalent bonds + 1 dative covalent bond (O→C); both atoms achieve stable octets.',
    display: 'Ch 5 · 一氧化碳配位共價鍵 (:C≡O:)',
    narrationZh: [
      '一氧化碳唔只兩條普通鍵。',
      '第三對共用電子嚟自氧原子。',
      '箭咀由氧指過去碳原子。',
      '咁兩粒原子都儲齊八隅體。',
    ],
    ttsInputZh: '一氧化碳唔只兩條普通鍵。第三對共用電子嚟自氧原子。箭咀由氧指過去碳原子。咁兩粒原子都儲齊八隅體。',
    subtitles: {
      zh: '配位共價鍵 (O→C)：第 3 對共用電子全由 O 提供，兩原子均達八隅體。',
      en: 'Dative covalent bond (O→C): 3rd shared pair donated by O so both achieve octets.',
    },
    audioUrl: null,
  },
  {
    id: 'ch6',
    durationSec: 12,
    applyState: { mode: 'structures', structKey: 'NaCl', tempC: 25, forceMolten: false, structExplode: 0, structSlice: 0, structShear: true, highlightUnit: false },
    academic: 'Brittle ionic cleavage: shifting a layer by 1.0 lattice spacing aligns like charges (Na⁺/Na⁺, Cl⁻/Cl⁻), causing electrostatic repulsion.',
    display: 'Ch 6 · 離子晶體脆裂 (NaCl 同號相斥)',
    narrationZh: [
      '睇住把鎚打落氯化鈉晶體。',
      '上層平移一格之後。',
      '同號離子對到正一正。',
      '強烈排斥力令晶體即時裂開。',
    ],
    ttsInputZh: '睇住把鎚打落氯化鈉晶體。上層平移一格之後。同號離子對到正一正。強烈排斥力令晶體即時裂開。',
    subtitles: {
      zh: 'NaCl (6:6) 與 CsCl (8:8) 均無實線共價棒；外力滑移令同號離子對齊排斥裂開。',
      en: 'Shearing aligns like-charged ions → repulsion → brittle cleavage! (No covalent sticks.)',
    },
    audioUrl: null,
  },
  {
    id: 'ch7',
    durationSec: 12,
    applyState: { mode: 'structures', structKey: 'graphite', tempC: 25, forceMolten: false, structExplode: 0.25, structSlice: 0, structShear: true, highlightUnit: false },
    academic: 'Graphite has AB staggered hexagonal carbon layers with weak interlayer van der Waals\' forces and delocalised π electrons (DSE 2024 1B Q1).',
    display: 'Ch 7 · 石墨 AB 層與離域電子導電',
    narrationZh: [
      '石墨係錯位堆疊嘅六角層。',
      '層同層之間只有弱范德華力。',
      '所以好易滑動用嚟做潤滑劑。',
      '得分關鍵字係離域電子。',
    ],
    ttsInputZh: '石墨係錯位堆疊嘅六角層。層同層之間只有弱范德華力。所以好易滑動用嚟做潤滑劑。得分關鍵字係離域電子。',
    subtitles: {
      zh: '石墨導電必寫：「離域電子 (delocalised electrons)」（DSE 2014 / 2024 1B Q1）。',
      en: "Graphite: AB staggered layers, weak interlayer van der Waals' forces & delocalised electrons.",
    },
    audioUrl: null,
  },
  {
    id: 'ch8',
    durationSec: 11,
    applyState: { mode: 'structures', structKey: 'I2', tempC: 25, forceMolten: false, structExplode: 0, structSlice: 0, structShear: false, highlightUnit: false },
    academic: 'Solid iodine I₂(s) is lustrous BLACK at r.t.p. (m.p. 114°C, b.p. 184°C); gentle heating sublimes it into PURPLE vapour while I–I covalent bonds stay intact.',
    display: 'Ch 8 · 黑色固體碘 vs 紫色蒸氣陷阱',
    narrationZh: [
      '最後記實一個常考大陷阱。',
      '室溫固體碘其實係黑色嘅。',
      '微熱昇華或加熱過百一十四度。',
      '先至會見到紫色碘蒸氣。',
    ],
    ttsInputZh: '最後記實一個常考大陷阱。室溫固體碘其實係黑色嘅。微熱昇華或者加熱過一百一十四度，先至會見到紫色碘蒸氣。',
    subtitles: {
      zh: '高頻陷阱：I₂(s) 為黑色固體（m.p. 114°C）；微熱昇華或沸騰才見紫色蒸氣，I–I 鍵不斷！',
      en: "Trap: I₂(s) is BLACK solid at r.t.p. (m.p. 114°C); purple vapour forms on heating/subliming (I–I intact!).",
    },
    audioUrl: null,
  },
];

// Audio-Master Preloader (fetch -> blob: + silent monotonic performance.now() fallback)
export class TourController {
  constructor({ onChapterChange, onTick, onEnd }) {
    this.onChapterChange = onChapterChange;
    this.onTick = onTick;
    this.onEnd = onEnd;
    this.blobCache = new Map();
    this.audio = new Audio();
    this.active = false;
    this.playing = false;
    this.idx = 0;
    this.elapsedSec = 0;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = null;
    this.rafId = 0;
    this.waitFrozen = false;
  }

  async preloadChapter(idx) {
    const ch = TOUR_CHAPTERS[idx];
    if (!ch || !ch.audioUrl || this.blobCache.has(ch.id)) return;
    try {
      const res = await fetch(ch.audioUrl);
      if (!res.ok) return;
      const blob = await res.blob();
      this.blobCache.set(ch.id, URL.createObjectURL(blob));
    } catch {
      // Silent fallback keeps prototype working offline without TTS assets
    }
  }

  start(chapterIdx = 0) {
    this.active = true;
    this.goTo(chapterIdx, true);
    if (!this.rafId) this._loop();
  }

  goTo(chapterIdx, autoPlay = true) {
    this.idx = Math.max(0, Math.min(TOUR_CHAPTERS.length - 1, chapterIdx));
    this.elapsedSec = 0;
    this.playing = autoPlay;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = autoPlay ? null : performance.now();
    const ch = TOUR_CHAPTERS[this.idx];
    this.audio.pause();
    const blobUrl = this.blobCache.get(ch.id);
    if (blobUrl) {
      this.audio.src = blobUrl;
      if (autoPlay) this.audio.play().catch(() => {});
    } else {
      this.audio.removeAttribute('src');
    }
    this.preloadChapter(this.idx + 1);
    if (this.onChapterChange) this.onChapterChange(this.idx, ch);
  }

  togglePlay() {
    this.playing = !this.playing;
    const now = performance.now();
    if (!this.playing) {
      this.pauseStartMs = now;
    } else if (this.pauseStartMs !== null) {
      this.pausedAccumMs += now - this.pauseStartMs;
      this.pauseStartMs = null;
    }
    if (this.audio.src) {
      if (this.playing) this.audio.play().catch(() => {});
      else this.audio.pause();
    }
  }

  next() {
    if (this.idx + 1 < TOUR_CHAPTERS.length) this.goTo(this.idx + 1, this.playing);
    else this.stop();
  }

  prev() {
    if (this.idx > 0) this.goTo(this.idx - 1, this.playing);
  }

  stop() {
    this.active = false;
    this.playing = false;
    this.audio.pause();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.onEnd) this.onEnd();
  }

  _loop = () => {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(this._loop);
    if (!this.playing || this.waitFrozen) return;
    const ch = TOUR_CHAPTERS[this.idx];
    this.elapsedSec = Math.max(0, (performance.now() - this.chapterStartMs - this.pausedAccumMs) / 1000);
    const dur = ch.durationSec || 12;
    if (this.onTick) this.onTick(this.elapsedSec, dur);
    if (this.elapsedSec >= dur) {
      if (this.idx + 1 < TOUR_CHAPTERS.length) this.goTo(this.idx + 1, true);
      else this.stop();
    }
  };

  dispose() {
    this.stop();
    for (const url of this.blobCache.values()) URL.revokeObjectURL(url);
    this.blobCache.clear();
  }
}
