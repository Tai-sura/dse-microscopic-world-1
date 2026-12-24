# HKDSE Microscopic World I · Interactive 3D Guided Web App

Uni+ Education 互動 3D 化學教學網頁（HKDSE Chemistry Topic II — Microscopic World I / 微觀世界 I）。

- **Live Preview (GitHub Pages):** https://tai-sura.github.io/dse-microscopic-world-1/
- **Direct App URL:** https://tai-sura.github.io/dse-microscopic-world-1/microscopic-world-1/
- **Repository:** https://github.com/Tai-sura/dse-microscopic-world-1

## 檔案結構 / Repository Layout

```text
.
├── .nojekyll                      # Disable Jekyll on GitHub Pages
├── index.html                     # Redirects to ./microscopic-world-1/
├── microscopic-world-1/
│   ├── index.html                 # Verbatim copy from Google Drive (Micoscropic world 1/)
│   └── app.js                     # Verbatim copy from Google Drive (Micoscropic world 1/)
└── shared/
    ├── guide-core.css             # Compatible light-editorial Uni+ STEM stylesheet
    ├── chem-data.js               # Compatible 118-element dataset (window.CHEM_DATA)
    └── guide-engine.js            # Compatible 3D canvas, periodic table, tour & toolbox engine
```

## 重要說明 / Notes

1. `microscopic-world-1/index.html` 與 `microscopic-world-1/app.js` 已更新至 **V2**（原封不動由 `microscopic-world-1-v2.zip` 解壓，**未作任何修改**），包含：
   - **8 步故事探索主線（Story Journey）**：由 1 粒原子 → 3 大化學鍵 → 4 大晶體結構
   - **可收合週期表（Collapsible Periodic Table）**：進入微觀動畫分頁時自動收起，點擊 `Show/Hide Table` 可隨時展開
   - **3D 畫面圖例欄（Visual Key Bar）** 及 **可展開 HKDSE 考點抽屜（Exam Drawers）**
   - **8 章節三語導覽時間軸（粵 / 普 / EN）** 及 **Topic Labs & Notes 工具箱**
2. 本 Repo 內附一套兼容的 `shared/` 執行層（118 元素資料、3D Canvas 引擎、週期表、支援 `tour.go` / `silentSec` / `cue.pct` / 三語切換的導覽播放器與工具箱），確保 GitHub Pages 連結可即時正常運作且零執行錯誤。
3. 如日後補上原本的 `shared/` 檔案或導覽語音（`shared/audio/mw1-1..8.mp3`、`mw1-cmn-1..8.mp3`、`mw1-en-1..8.mp3`），可直接放入 `shared/` 覆蓋，導覽播放器會自動偵測並播放對應 MP3 音軌。

---

*`microscopic-world-1/index.html` and `microscopic-world-1/app.js` are verbatim V2 files from `microscopic-world-1-v2.zip`. The `shared/` directory provides a drop-in compatible runtime layer so the app works immediately on GitHub Pages. Original `shared/` files or trilingual VO clips (`mw1-1..8.mp3`, `mw1-cmn-1..8.mp3`, `mw1-en-1..8.mp3`) can be dropped into `shared/audio/` at any time without modifying the app files.*
