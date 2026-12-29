#!/usr/bin/env node
// Content, HKDSE Chemistry terminology, and Rule 31 IP/Code Protection regression check.
// Usage: node scripts/verify_content_regression.mjs [file1 file2 ...]
// Default targets shipped runtime web files: index.html, microscopic-world-1/, shared/, src/.
import fs from 'node:fs';
import path from 'node:path';

const BANNED_STRINGS = [
  // Historical HKDSE terminology & dev-tag leaks (inherited from Uni+ V2.1)
  '蹬骨',
  '顎帆張肌',
  'less hair cells',
  '[WEAK]',
  '豆包',
  'r² ≤ 0：呢個方程冇圓',
  'JSON.parse(q.get(',
  // HKDSE Chemistry fatal spelling/terminology traps
  'adsorbance',
  'voltameter',
  'subsituation',
  'giant metallic bond',
  'metallic bone',
  // Rule 31 — Public Share/Embed UI, Repo/Owner & Internal Drive Protection
  'btn-share',
  'share-modal',
  'copy-embed',
  'iframe-copy',
  'tai-sura',
  'github.io',
  'github.com',
  'squarespace',
  'drive.google.com',
  'docs.google.com',
  '1hxpspuxxwadkco1fq8d0p',
  '1f7qf1u1vknuf-uvmkrqcqmfiijtq66ms',
  'hkdse_chemistry_',
  'query_hkeaa_chem_db',
  '<iframe',
  'share-btn',
  'embed-modal',
];

function collectDefaultFiles() {
  const files = [];
  if (fs.existsSync('index.html')) {
    files.push('index.html');
  }
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(js|mjs|html|css)$/i.test(entry.name)) {
        files.push(full);
      }
    }
  };
  for (const dir of ['microscopic-world-1', 'microscopic-world-1-v4', 'shared', 'src']) {
    walk(dir);
  }
  return files;
}

const args = process.argv.slice(2);
const targetFiles = args.length > 0 ? args : collectDefaultFiles();

let failures = 0;
for (const file of targetFiles) {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) {
    console.error(`FAIL [${file}]: file not found`);
    failures++;
    continue;
  }
  const text = fs.readFileSync(full, 'utf8');
  const lower = text.toLowerCase();
  for (const banned of BANNED_STRINGS) {
    if (lower.includes(banned.toLowerCase())) {
      console.error(`FAIL [${file}]: found banned pattern "${banned}"`);
      failures++;
    }
  }
}

const ok = failures === 0;
console.log(JSON.stringify({ ok, filesChecked: targetFiles.length, failures }));
process.exit(ok ? 0 : 1);
