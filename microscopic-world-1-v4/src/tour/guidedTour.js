// 8-Chapter Guided Tour — Scheme A v2 5-Track Schema (Stop Point 3: MiniMax speech-2.8-hd, -20.5 LUFS MP3)
// Audio-Master fetch -> blob: preloading architecture with stale-load abort,
// audio.currentTime master clock + monotonic performance.now() fallback, and non-looping COMPLETED state.
// Every Cantonese narrationZh line is split <= 15 chars per segment for natural HK pacing.

const AUDIO_VER = '20261229a';

export const TOUR_CHAPTERS = [
  {
    id: 'ch1',
    durationSec: 11.30,
    applyState: { mode: 'atoms', elSym: 'Cl', isoIdx: 0, showIon: false, atomExplode: 0.35, nucleusZoom: false },
    academic: 'Isotopes ³⁵₁₇Cl (75.4%) and ³⁷₁₇Cl (24.6%) have identical proton & electron numbers → same chemical properties; Aᵣ = 35.5 (unitless).',
    display: 'Ch 1 · 同位素與相對原子質量 (³⁵Cl 佔 75.4%)',
    displayEn: 'Ch 1 · Isotopes & Aᵣ (³⁵Cl 75.4%)',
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
    audioUrl: `./audio/ch1.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch2',
    durationSec: 12.11,
    applyState: { mode: 'atoms', elSym: 'Pb', isoIdx: null, showIon: true, atomExplode: 0.45, nucleusZoom: false },
    academic: 'HKEAA DSE 2016 1A Q20 (38% correct): Pb ([Xe]4f¹⁴5d¹⁰6s²6p²) loses 2 e⁻ to form Pb²⁺ (6s²); BOTH retain 6 occupied shells.',
    display: 'Ch 2 · 殺手陷阱：Pb 與 Pb²⁺ 同樣 6 層殼',
    displayEn: 'Ch 2 · Trap: Pb & Pb²⁺ Keep 6 Shells',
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
    audioUrl: `./audio/ch2.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch3',
    durationSec: 9.30,
    applyState: { mode: 'ionic', ionicSub: 'transfer', metalSym: 'Na', nonMetalSym: 'Cl', transferred: true },
    academic: 'Electron transfer forms Na⁺ (smaller than Na atom) and Cl⁻ (larger than Cl atom), held by non-directional electrostatic ionic bonds.',
    display: 'Ch 3 · 離子轉移與離子半徑對比',
    displayEn: 'Ch 3 · Electron Transfer & Ionic Radii',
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
    audioUrl: `./audio/ch3.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch4',
    durationSec: 11.90,
    applyState: { mode: 'ionic', ionicSub: 'migration', migExp: 'FeK3FeCN6', ethanol: false, reversed: false },
    academic: 'HKEAA DSE 2016 1B Q2: Fe²⁺ (pale green) moves to cathode (−, blue) and Fe(CN)₆³⁻ moves to anode (+, red) in K₂SO₄(aq), forming a blue precipitate.',
    display: 'Ch 4 · 離子遷移真題 (2016 1B Q2)',
    displayEn: 'Ch 4 · Ion Migration (DSE 2016 1B Q2)',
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
    audioUrl: `./audio/ch4.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch5',
    durationSec: 10.62,
    applyState: { mode: 'covalent', covSub: 'covalent', molKey: 'CO', showLonePairs: true, showDative: true },
    academic: 'CO (:C≡O:) contains 2 normal covalent bonds + 1 dative covalent bond (O→C); both atoms achieve stable octets.',
    display: 'Ch 5 · 一氧化碳配位共價鍵 (:C≡O:)',
    displayEn: 'Ch 5 · Dative Covalent Bond in CO (:C≡O:)',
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
    audioUrl: `./audio/ch5.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch6',
    durationSec: 10.10,
    applyState: { mode: 'structures', structKey: 'NaCl', tempC: 25, forceMolten: false, structExplode: 0, structSlice: 0, structShear: true, highlightUnit: false },
    academic: 'Brittle ionic cleavage: shifting a layer by 1.0 lattice spacing aligns like charges (Na⁺/Na⁺, Cl⁻/Cl⁻), causing electrostatic repulsion.',
    display: 'Ch 6 · 離子晶體脆裂 (NaCl 同號相斥)',
    displayEn: 'Ch 6 · Brittle Cleavage (NaCl Repulsion)',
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
    audioUrl: `./audio/ch6.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch7',
    durationSec: 10.53,
    applyState: { mode: 'structures', structKey: 'graphite', tempC: 25, forceMolten: false, structExplode: 0.25, structSlice: 0, structShear: true, highlightUnit: false },
    academic: 'Graphite has AB staggered hexagonal carbon layers with weak interlayer van der Waals\' forces and delocalised π electrons (DSE 2024 1B Q1).',
    display: 'Ch 7 · 石墨 AB 層與離域電子導電',
    displayEn: 'Ch 7 · Graphite AB Layers & Conductivity',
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
    audioUrl: `./audio/ch7.mp3?v=${AUDIO_VER}`,
  },
  {
    id: 'ch8',
    durationSec: 10.32,
    applyState: { mode: 'structures', structKey: 'I2', tempC: 25, forceMolten: false, structExplode: 0, structSlice: 0, structShear: false, highlightUnit: false },
    academic: 'Solid iodine I₂(s) is lustrous BLACK at r.t.p. (m.p. 114°C, b.p. 184°C); gentle heating sublimes it into PURPLE vapour while I–I covalent bonds stay intact.',
    display: 'Ch 8 · 黑色固體碘 vs 紫色蒸氣陷阱',
    displayEn: 'Ch 8 · Solid Black I₂ vs Purple Vapour',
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
    audioUrl: `./audio/ch8.mp3?v=${AUDIO_VER}`,
  },
];

// Audio-Master Preloader (fetch -> blob:, stale-load abort, non-looping COMPLETED state, monotonic fallback)
export class TourController {
  constructor({ onChapterChange, onTick, onStateChange, onEnd }) {
    this.onChapterChange = onChapterChange;
    this.onTick = onTick;
    this.onStateChange = onStateChange;
    this.onEnd = onEnd;
    this.blobCache = new Map();
    this.inflight = new Map();
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.active = false;
    this.playing = false;
    this.status = 'IDLE'; // 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'COMPLETED'
    this.idx = 0;
    this.elapsedSec = 0;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = null;
    this.rafId = 0;
    this.waitFrozen = false;
    this.loadToken = 0;
    this.audioFailed = false;
    this.disposed = false;

    this._onAudioEnded = () => {
      if (!this.active || !this.playing) return;
      this._advanceOnComplete();
    };
    this.audio.addEventListener('ended', this._onAudioEnded);
  }

  _setStatus(next) {
    this.status = next;
    if (this.onStateChange) this.onStateChange(next, this.idx, TOUR_CHAPTERS[this.idx]);
  }

  preloadChapter(idx) {
    const ch = TOUR_CHAPTERS[idx];
    if (this.disposed || !ch || !ch.audioUrl) return Promise.resolve(null);
    if (this.blobCache.has(ch.id)) return Promise.resolve(this.blobCache.get(ch.id));
    if (this.inflight.has(ch.id)) return this.inflight.get(ch.id);

    const p = fetch(ch.audioUrl, { cache: 'default' })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (this.disposed || !blob || blob.size === 0) return null;
        const url = URL.createObjectURL(blob);
        this.blobCache.set(ch.id, url);
        return url;
      })
      .catch(() => null)
      .finally(() => {
        this.inflight.delete(ch.id);
      });
    this.inflight.set(ch.id, p);
    return p;
  }

  start(chapterIdx = 0) {
    this.active = true;
    this.goTo(chapterIdx, true);
    if (!this.rafId) this._loop();
  }

  replay() {
    this.active = true;
    this.goTo(0, true);
    if (!this.rafId) this._loop();
  }

  goTo(chapterIdx, autoPlay = true) {
    const token = ++this.loadToken;
    this.idx = Math.max(0, Math.min(TOUR_CHAPTERS.length - 1, chapterIdx));
    this.elapsedSec = 0;
    this.playing = autoPlay;
    this.audioFailed = false;
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = autoPlay ? null : performance.now();

    const ch = TOUR_CHAPTERS[this.idx];
    this.audio.pause();
    if (this.onTick) this.onTick(0, ch.durationSec || 12);
    if (this.onChapterChange) this.onChapterChange(this.idx, ch);

    const cached = this.blobCache.get(ch.id);
    if (cached) {
      this._attachAndPlay(cached, autoPlay);
      this.preloadChapter(this.idx + 1);
      return;
    }

    if (ch.audioUrl) {
      this._setStatus('LOADING');
      this.preloadChapter(this.idx).then((blobUrl) => {
        if (token !== this.loadToken || !this.active) return;
        if (blobUrl) {
          this._attachAndPlay(blobUrl, this.playing);
        } else {
          this.audio.removeAttribute('src');
          this.audioFailed = true;
          this._setStatus(this.playing ? 'PLAYING' : 'PAUSED');
        }
        this.preloadChapter(this.idx + 1);
      });
    } else {
      this.audio.removeAttribute('src');
      this._setStatus(autoPlay ? 'PLAYING' : 'PAUSED');
    }
  }

  _attachAndPlay(blobUrl, shouldPlay) {
    if (this.audio.src !== blobUrl) {
      this.audio.src = blobUrl;
    }
    try { this.audio.currentTime = 0; } catch { /* ignore before metadata */ }
    this.chapterStartMs = performance.now();
    this.pausedAccumMs = 0;
    this.pauseStartMs = shouldPlay ? null : performance.now();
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
    this.playing = false;
    this.audio.pause();
    const ch = TOUR_CHAPTERS[this.idx];
    this.elapsedSec = ch?.durationSec || 0;
    if (this.onTick) this.onTick(this.elapsedSec, Math.max(1, this.elapsedSec));
    this._setStatus('COMPLETED');
  }

  stop() {
    this.loadToken++;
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
    return {
      status: this.status,
      idx: this.idx,
      chapterId: ch?.id || null,
      hasBlob: ch ? this.blobCache.has(ch.id) : false,
      srcPrefix: (this.audio.src || '').slice(0, 5),
      audioFailed: this.audioFailed,
      durationSec: ch?.durationSec || 0,
    };
  }

  _loop = () => {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(this._loop);
    if (!this.playing || this.waitFrozen || this.status === 'COMPLETED' || this.status === 'LOADING') return;

    const ch = TOUR_CHAPTERS[this.idx];
    const fallbackDur = ch.durationSec || 12;
    const usingAudioMaster = (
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
      if (this.audio.ended) this._advanceOnComplete();
    } else {
      this.elapsedSec = Math.max(0, (performance.now() - this.chapterStartMs - this.pausedAccumMs) / 1000);
      if (this.onTick) this.onTick(this.elapsedSec, fallbackDur);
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
