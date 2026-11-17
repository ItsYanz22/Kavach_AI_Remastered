/**
 * Kavach AI Remastered - Quiet Armor Style Enforcement Script
 * Wired into `npm test` to prevent regressions.
 *
 * Rules:
 *  - STRICT FAILS on forbidden patterns in target directories:
 *      src/design, src/app, src/components/ui, src/components/kavach,
 *      src/components/fx, src/features
 *  - WARNS (does not fail) on legacy pages in src/pages/**, printing counts per file.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.resolve(__dirname, '../src');

const strictDirs = [
  'design',
  'app',
  'components/ui',
  'components/kavach',
  'components/fx',
  'features',
];

const legacyDirs = ['pages'];

// Regex patterns to check
const hexRegex = /#(?:[0-9a-fA-F]{3,4}){1,2}\b/g;
const hslRgbRegex = /(?:hsl|rgb)a?\([^)]+\)/g;
const twPaletteRegex = /\b(?:bg|text|border|ring|stroke|fill)-(?:red|blue|emerald|amber|indigo|violet|purple|green|yellow|cyan|sky|teal|rose|pink|slate|gray|zinc|neutral|stone)-(?:[0-9]{2,3})(?:\/[0-9]+)?\b/g;
const shadowRegex = /\bshadow(?:-(?:sm|md|lg|xl|2xl|inner|[a-z0-9]+))?\b/g;
const gradientRegex = /(?<!slide-in-)(?<!slide-out-)\b(?:bg-gradient-[a-z0-9-]+|(?:from|to|via)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}|white|black|transparent)(?:\/[0-9]+)?)\b/g;
const lucideRegex = /from\s+['"]lucide-react['"]/g;
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;

function getAllFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, fileList);
    } else if (/\.(tsx?|jsx?|css)$/.test(file)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

function checkFile(filePath, isStrict) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relPath = path.relative(srcDir, filePath).replace(/\\/g, '/');

  // Allow token definitions inside tokens.css and token documentation swatches in DesignSystemPage.tsx
  if (relPath.endsWith('tokens.css') || relPath.endsWith('DesignSystemPage.tsx')) {
    return [];
  }

  const violations = [];

  const hexMatches = content.match(hexRegex);
  if (hexMatches) {
    violations.push({ type: 'Raw Hex Color', count: hexMatches.length, sample: hexMatches[0] });
  }

  const hslMatches = content.match(hslRgbRegex);
  if (hslMatches) {
    violations.push({ type: 'Raw HSL/RGB', count: hslMatches.length, sample: hslMatches[0] });
  }

  const twMatches = content.match(twPaletteRegex);
  if (twMatches) {
    violations.push({ type: 'Tailwind Palette Color', count: twMatches.length, sample: twMatches[0] });
  }

  const shadowMatches = (content.match(shadowRegex) || []).filter(s => s !== 'shadow-none');
  if (shadowMatches.length > 0) {
    violations.push({ type: 'Box Shadow', count: shadowMatches.length, sample: shadowMatches[0] });
  }

  const gradientMatches = content.match(gradientRegex);
  if (gradientMatches) {
    violations.push({ type: 'Gradient Class', count: gradientMatches.length, sample: gradientMatches[0] });
  }

  const lucideMatches = content.match(lucideRegex);
  if (lucideMatches) {
    violations.push({ type: 'Lucide-React Import', count: lucideMatches.length, sample: lucideMatches[0] });
  }

  const emojiMatches = content.match(emojiRegex);
  if (emojiMatches) {
    violations.push({ type: 'Unicode Emoji', count: emojiMatches.length, sample: emojiMatches[0] });
  }

  return violations;
}

console.log('=== KAVACH AI STYLE CHECK (QUIET ARMOR) ===\n');

let strictFailures = 0;
const strictViolationsReport = [];

for (const subDir of strictDirs) {
  const targetPath = path.join(srcDir, subDir);
  const files = getAllFiles(targetPath);
  for (const f of files) {
    const violations = checkFile(f, true);
    if (violations.length > 0) {
      const rel = path.relative(srcDir, f).replace(/\\/g, '/');
      strictFailures += violations.reduce((acc, v) => acc + v.count, 0);
      strictViolationsReport.push({ file: rel, violations });
    }
  }
}

if (strictViolationsReport.length > 0) {
  console.error('❌ STRICT FAILURES IN NEW ARCHITECTURE FOLDERS:');
  for (const r of strictViolationsReport) {
    console.error(`  ${r.file}:`);
    for (const v of r.violations) {
      console.error(`    - ${v.type} (${v.count} occurrences, sample: "${v.sample}")`);
    }
  }
} else {
  console.log('✅ STRICT FOLDERS CLEAN: 0 violations across target architecture.');
}

console.log('\n--- LEGACY WARNINGS (src/pages/**) ---');
let legacyWarningCount = 0;
for (const subDir of legacyDirs) {
  const targetPath = path.join(srcDir, subDir);
  const files = getAllFiles(targetPath);
  for (const f of files) {
    // Exclude SpikePage per A6
    if (f.endsWith('SpikePage.tsx')) continue;

    const violations = checkFile(f, false);
    if (violations.length > 0) {
      const rel = path.relative(srcDir, f).replace(/\\/g, '/');
      const fileCount = violations.reduce((acc, v) => acc + v.count, 0);
      legacyWarningCount += fileCount;
      const summary = violations.map((v) => `${v.type}: ${v.count}`).join(', ');
      console.log(`  [WARN] ${rel}: ${fileCount} violations (${summary})`);
    }
  }
}
console.log(`\nTotal Legacy Warnings to eliminate by F7: ${legacyWarningCount}`);

if (strictFailures > 0) {
  console.error(`\nFAILED: Style check failed with ${strictFailures} strict violations.`);
  process.exit(1);
} else {
  console.log('\nPASSED: All strict architecture directories comply with Quiet Armor standards.');
  process.exit(0);
}
