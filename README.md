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

1. `microscopic-world-1/index.html` 與 `microscopic-world-1/app.js` 均為從 Google Drive **`Micoscropic world 1/`** 資料夾原封不動下載的檔案，**未作任何修改**。
2. 由於原本引用的上層 `../shared/` 共用資源尚未存在於 Google Drive 或其他 GitHub Repo，本 Repo 內附一套兼容的 `shared/` 執行層（包含 118 種元素資料、3D Canvas 引擎、週期表元件、7 章節導覽時間軸及 S3-Chem 工具箱），確保 GitHub Pages 連結可即時正常運作且零執行錯誤。
3. 如日後補上原本的 `shared/` 檔案或導覽語音（`shared/audio/mw1-1.mp3` 至 `mw1-7.mp3`），可直接覆蓋或放入 `shared/` 目錄，導覽播放器會自動偵測並播放對應 MP3 音軌。

---

*`microscopic-world-1/index.html` and `microscopic-world-1/app.js` are verbatim copies from Google Drive. The `shared/` directory provides a drop-in compatible runtime layer so the app works immediately on GitHub Pages. Original `shared/` files or Cantonese VO clips (`shared/audio/mw1-1.mp3`–`mw1-7.mp3`) can be dropped in at any time without modifying the app files.*
