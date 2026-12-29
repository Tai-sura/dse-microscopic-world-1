#!/usr/bin/env python3
"""Read-only query tool for local HKEAA HKDSE Chemistry 2012-2026 JSON database.

Reads from /home/antigravity/.local/share/hkdse-chem-reports/ by default
(override via --db-dir or $HKDSE_CHEM_DB_DIR). Enforces zero-fabrication notes
for missing stems, cancelled 2015 Q33, unrecorded SBA, and Paper 2 scales.
"""
import argparse
import json
import os
import sys
from pathlib import Path

DEFAULT_DB_DIR = Path(
    os.environ.get("HKDSE_CHEM_DB_DIR", "/home/antigravity/.local/share/hkdse-chem-reports")
)

TOPIC_ALIASES = {
    "I": "Topic I:",
    "1": "Topic I:",
    "II": "Topic II:",
    "2": "Topic II:",
    "III": "Topic III:",
    "3": "Topic III:",
    "IV": "Topic IV:",
    "4": "Topic IV:",
    "V": "Topic V:",
    "5": "Topic V:",
    "VI": "Topic VI:",
    "6": "Topic VI:",
    "VII": "Topic VII:",
    "7": "Topic VII:",
    "VIII": "Topic VIII:",
    "8": "Topic VIII:",
    "IX": "Topic IX:",
    "9": "Topic IX:",
    "X": "Topic X:",
    "10": "Topic X:",
    "XI": "Topic XI:",
    "11": "Topic XI:",
    "XII": "Topic XII:",
    "12": "Topic XII:",
    "A": "Industrial Chemistry",
    "B": "Materials Chemistry",
    "C": "Analytical Chemistry",
}

MISSING_STEMS = {(2014, 16), (2017, 24), (2018, 21)}


def load_json(db_dir: Path, name: str):
    p = db_dir / name
    if not p.exists():
        print(f"ERROR: Missing local HKEAA cache file: {p}", file=sys.stderr)
        sys.exit(2)
    return json.loads(p.read_text(encoding="utf-8"))


def normalize_qnum(q: str) -> int:
    s = q.strip().upper()
    if s.startswith("Q"):
        s = s[1:]
    return int(s)


def matches_topic(syllabus_topic: str, query: str) -> bool:
    if not query:
        return True
    q_up = query.strip().upper()
    prefix = TOPIC_ALIASES.get(q_up)
    if prefix:
        return prefix.lower() in (syllabus_topic or "").lower()
    return query.strip().lower() in (syllabus_topic or "").lower()


def hygiene_notes(year=None, qnum=None):
    notes = [
        "SBA: not recorded in Markers' report archive (0/15 years).",
        "Paper 2 scale: 2012-2015 = share_100 (x2 to compare); 2016-2026 = candidates_200.",
    ]
    if year == 2015 and qnum == 33:
        notes.append("2015 1A Q33 was officially deleted/cancelled by HKEAA (no option % published).")
    if (year, qnum) in MISSING_STEMS:
        notes.append(f"{year} 1A Q{qnum} stem is NOT present in Topic docx or Markers' Report — do NOT fabricate.")
    if year == 2016 and qnum == 20:
        notes.append(
            "2016 1A Q20 editorial note: report prints '14 e- in outermost shell'; "
            "ground-truth Pb is [Xe] 4f14 5d10 6s2 6p2 (4 in shell 6; Pb2+ leaves 2 in shell 6) -> both have 6 occupied shells."
        )
    if year == 2013 and qnum == 15:
        notes.append("2013 1A Q15 discrepancy: MCQ_Answer B (46%) vs Markers' report B.* (47%).")
    if year == 2014 and qnum == 21:
        notes.append("2014 1A Q21 discrepancy: MCQ_Answer D (32%) vs Markers' report D.* (38%).")
    return notes


def main():
    ap = argparse.ArgumentParser(description="Query local HKEAA HKDSE Chemistry 2012-2026 DB (read-only).")
    ap.add_argument("--db-dir", type=Path, default=DEFAULT_DB_DIR)
    ap.add_argument("--year", type=int, help="Exam year (2012-2026)")
    ap.add_argument("--question", type=str, help="Paper 1A MCQ number (e.g. Q20 or 20)")
    ap.add_argument("--topic", type=str, help="Topic Roman numeral (I..XII), A/B/C, or substring")
    ap.add_argument("--killers-under", type=float, help="Filter Paper 1A MCQs with correct_pct < N")
    ap.add_argument("--search", type=str, help="Case-insensitive keyword search in snippets & commentary")
    ap.add_argument("--limit", type=int, default=30)
    ap.add_argument("--json", action="store_true", dest="as_json")
    args = ap.parse_args()

    matrix = load_json(args.db_dir, "hkdse_chemistry_all540_mcq_matrix_2012_2026.json")
    reports = load_json(args.db_dir, "hkdse_chemistry_reports_2012_2026.json")

    qnum_filter = normalize_qnum(args.question) if args.question else None

    results = []
    for row in matrix:
        y = row.get("year")
        q = row.get("q_num")
        if args.year is not None and y != args.year:
            continue
        if qnum_filter is not None and q != qnum_filter:
            continue
        if args.topic and not matches_topic(row.get("syllabus_topic", ""), args.topic):
            continue
        if args.killers_under is not None:
            pct = row.get("correct_pct")
            if row.get("deleted") or pct is None or pct >= args.killers_under:
                continue

        # Attach full highlighted examiner commentary if available
        commentary = None
        y_rep = reports.get(str(y), {})
        for hi in y_rep.get("paper1a", {}).get("highlighted_items", []):
            if hi.get("q_num") == q:
                commentary = hi.get("examiner_comment_and_misconception")
                break

        if args.search:
            hay = " ".join(
                str(x or "")
                for x in [
                    row.get("syllabus_topic"),
                    row.get("subtopic"),
                    row.get("scenario_or_snippet"),
                    commentary,
                ]
            ).lower()
            if args.search.lower() not in hay:
                continue

        item = dict(row)
        if commentary:
            item["examiner_comment_and_misconception"] = commentary
        item["hygiene_notes"] = hygiene_notes(y, q)
        results.append(item)

    results.sort(key=lambda r: (999 if r.get("correct_pct") is None else r["correct_pct"], r.get("year", 0), r.get("q_num", 0)))
    total = len(results)
    shown = results[: args.limit]

    payload = {
        "source": str(args.db_dir),
        "totalMatched": total,
        "returned": len(shown),
        "globalHygieneNotes": hygiene_notes(args.year, qnum_filter),
        "results": shown,
    }

    if args.as_json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        print(f"Matched {total} MCQ(s) (showing {len(shown)}):")
        for r in shown:
            mr = " [MR]" if r.get("in_markers_report") else ""
            pct = "DEL" if r.get("deleted") else f"{r.get('correct_pct')}%"
            dist = f" | top distractor {r.get('top_distractor')}: {r.get('top_distractor_pct')}%" if r.get("top_distractor") else ""
            print(f"  {r['year']} Q{r['q_num']:02d} (P{r['part']}): Key {r['key']} ({pct}){mr}{dist} | {r.get('syllabus_topic')} | {r.get('subtopic')}")
            if r.get("examiner_comment_and_misconception"):
                print(f"    Examiner: {r['examiner_comment_and_misconception']}")
            for n in r["hygiene_notes"][2:]:
                print(f"    NOTE: {n}")


if __name__ == "__main__":
    main()
