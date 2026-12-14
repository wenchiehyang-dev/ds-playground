// Fails when a prototype's CSS builds its own page layout instead of using AppShell, WidgetGrid and
// SidePanel (CLAUDE.md rule 4). Run: npm run check:prototypes
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIR = join(ROOT, 'src/prototypes');

const RULES = [
  { re: /overflow(-x|-y)?\s*:\s*[^;]*\b(auto|scroll)\b/, why: 'own scroll area: AppShell main and SidePanel scroll' },
  { re: /\b100(cqh|vh|dvh|svh|lvh)\b/, why: 'full height: AppShell fills the viewer' },
  { re: /repeat\(\s*12\s*,/, why: '12-column grid: use WidgetGrid' },
  { re: /scrollbar-width|::-webkit-scrollbar/, why: 'scrollbar styling: AppShell, SidePanel and SideNav own their scroll areas (bars hidden)' },
  { re: /--size-panel-/, why: 'panel width: SidePanel owns it' },
];

function cssFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return name.endsWith('.css') ? [path] : [];
  });
}

const problems = [];
for (const file of cssFiles(DIR)) {
  // Blank out comments but keep line breaks, so line numbers stay right.
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  css.split('\n').forEach((line, i) => {
    for (const { re, why } of RULES) {
      if (re.test(line)) problems.push(`${relative(ROOT, file)}:${i + 1}  ${line.trim()}  → ${why}`);
    }
  });
}

if (problems.length) {
  console.error(`check:prototypes: ${problems.length} page-layout rule(s) broken (CLAUDE.md rule 4)\n`);
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('check:prototypes: OK, no screen builds its own page layout.');
