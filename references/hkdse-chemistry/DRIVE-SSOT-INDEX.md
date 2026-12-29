# Uni+ HKDSE Chemistry — Read-Only HKEAA 2012–2026 Report & Past Paper Routing Index

> **Copyright Firewall**: This file stores **routing metadata only**. NEVER copy verbatim HKEAA past-paper stems, full Examiners' Reports, or `hkdse_chemistry_*.json` archives into this public Git repository (`dse-microscopic-world-1`). Always query read-only from the local cache or Google Drive.

## 1. Sources & Paths

| Location | Path / ID | Access | Notes |
|---|---|---|---|
| **Local Read-Only Cache (VM)** | `/home/antigravity/.local/share/hkdse-chem-reports/` | Read-Only (outside Git) | Cached index, Master Analysis, 3 JSON DBs, Topic II & VI digests |
| **Google Drive Master Folder** | `Chem DSE Past Paper + Report` (`1HxPsPUxXwaDkco1fq8D0P-_kj9W6-e55`) | Read-Only | 2012–2026 (15 years): 540 Paper 1A MCQs (539 scored + `2015 Q33` deleted), 211 Paper 1B Qs / 747 part logs (29 full essay `*`), 45 Paper 2 sections / 445 part logs |
| **Google Drive `topic_digests/`** | Folder ID `14t7i5oKsqvHt--lHYBhnLUKTUU3L51cY` | Read-Only | 18 lightweight single-topic `.txt` files (`topic_01`..`topic_12`, `elective_A/B/C`, `cross_topic_and_essays`, `all540_mcq_difficulty_matrix`, `ranking_and_stats`) |

## 2. Task → File Routing Table

| Verification Task | Preferred File (Local Cache / Drive) |
|---|---|
| First-time scope & schema check | `00_README_AGENT_INDEX.md` |
| Chronic errors, `K01–K25`, `D1–D10`, topic stats | `01_Master_Analysis_and_Reference_Library.md` |
| Programmatic MCQ lookup (`year`, `q_num`, `key`, `correct_pct`, `options_pct`) | `hkdse_chemistry_all540_mcq_matrix_2012_2026.json` via `scripts/query_hkeaa_chem_db.py` |
| Full highlighted commentary, Paper 1B/2 error logs | `hkdse_chemistry_reports_2012_2026.json` via `scripts/query_hkeaa_chem_db.py` |
| Rankings, `topic_summary`, `hidden_killers_sub45` | `hkdse_chemistry_stats_summary_2012_2026.json` |
| Single-topic authoring (low token cost) | `topic_digests/topic_02_Microscopic_World_I.txt`, `topic_06_Microscopic_World_II.txt` (cached locally); other topics via `gdrive readonly download` from `14t7i5oKsqvHt--lHYBhnLUKTUU3L51cY` |

## 3. Mandatory Data-Hygiene & Zero-Fabrication Rules

1. **Missing stems**: `2014 1A Q16` (`A`, `88%`), `2017 1A Q24` (`C`, `77%`), and `2018 1A Q21` (`B`, `41%`) have no question stem in the Topic docx or Markers' Report — **NEVER** invent or paraphrase a stem for them.
2. **Cancelled item**: `2015 1A Q33` was deleted from scoring by HKEAA (no option `%` published).
3. **Printing discrepancies (preserve transparency)**:
   - `2013 1A Q15`: `MCQ_Answer` prints `B (46%)`; `Markers' report` prints `B.* (47%)` (A:19/B:47/C:22/D:12).
   - `2014 1A Q21`: `MCQ_Answer` prints `D (32%)`; `Markers' report` prints `D.* (38%)` (A:25/B:26/C:11/D:38).
   - `2016 1A Q20`: HKEAA report text prints "Pb has 14 electrons in its outermost shell"; ground-truth electronic configuration is `[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²` (4 electrons in shell 6, leaving 2 in shell 6 for `Pb²⁺`) — **both** give 6 occupied electron shells. Always include the chemically accurate clarification.
   - `2026 1B Q15`: Verified as a 6-mark communication essay question (`*`).
4. **SBA not included**: `Markers' report.docx` in this archive contains `0/15` years of standalone SBA statistics/moderation sections. NEVER fabricate SBA marks or moderation numbers.
5. **Paper 2 popularity scale mismatch**:
   - `2012–2015` uses `share_100` (A + B + C = 100%).
   - `2016–2026` uses `candidates_200` (each candidate answers 2 electives; A + B + C ≈ 200%).
   - Multiply `2012–2015` values by `2` before comparing across eras.
6. **Public Web App Firewall**: Do NOT embed Google Drive folder URLs, file IDs, or internal archive filenames inside shipped HTML/JS runtime files (Rule 31).
