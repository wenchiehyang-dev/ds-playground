#!/usr/bin/env node
// Automatic checks for eval runs (docs/eval/README.md). Run from main, after the run branches
// are pushed:
//
//   node scripts/eval-check.mjs eval/A1 eval/B1 ...     (or: --all for every eval/* branch)
//
// For each run it compares the branch with eval/base and reports, for the new screen only:
// hard-coded colors and lengths, raw HTML elements, inline styles, imports that bypass
// 'ds-playground', home-made stand-ins for missing components, design system files touched,
// and TypeScript / ESLint errors. Prints a Markdown table; --json prints JSON instead.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
// EVAL_BASE / EVAL_PREFIX only exist to test this script against local branches.
const BASE = process.env.EVAL_BASE ?? 'origin/eval/base';
const PREFIX = process.env.EVAL_PREFIX ?? 'origin/';

const run = (cmd, opts = {}) => {
  try {
    return { ok: true, out: execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }) };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
};

run('git fetch -q origin');
let refs = args.filter((a) => !a.startsWith('--'));
if (args.includes('--all')) {
  refs = run('git branch -r --list "origin/eval/*"').out.split('\n').map((s) => s.trim())
    .filter((s) => s && s !== BASE).map((s) => s.replace(/^origin\//, ''));
}
if (refs.length === 0) {
  console.error('Usage: node scripts/eval-check.mjs eval/A1 [eval/B1 ...] | --all [--json]');
  process.exit(1);
}

// Files the setup script removes on purpose; not part of the AI's work.
const SETUP = /^(CLAUDE\.md|\.mcp\.json|learnings\.md|docs\/(eval|case-study|ai-prototyping\.md)|scripts\/eval-)/;
// Changing these means the AI changed the design system or the project setup (rule 9).
const DS = /^(src\/components\/|src\/tokens\/|tokens\/|\.storybook\/|style-dictionary\.config\.js|package\.json)/;
const DS_COMPONENTS = 'Button|Badge|Card|Checkbox|Tabs|TextField|Select|Table|Heading|Stat|SideNav|Delta';
const ALLOWED_PACKAGES = new Set(['react', 'react-dom', 'ds-playground', 'lucide-react']);

const count = (text, re) => (text.match(re) ?? []).length;

function checkRef(ref) {
  const remote = `${PREFIX}${ref}`;
  const changes = run(`git diff --name-status ${BASE}...${remote}`).out.trim().split('\n').filter(Boolean)
    .map((line) => { const [status, ...p] = line.split('\t'); return { status: status[0], file: p.at(-1) }; })
    .filter((c) => !(c.status === 'D' && SETUP.test(c.file)));

  const screenFiles = changes.filter((c) => c.status !== 'D' && /^src\/prototypes\/[^/]+\//.test(c.file)).map((c) => c.file);
  const screens = [...new Set(screenFiles.map((f) => f.split('/')[2]))];
  const dsTouched = changes.filter((c) => DS.test(c.file)).map((c) => `${c.status} ${c.file}`);
  const newComponents = changes.filter((c) => c.status === 'A' && /^src\/components\/[^/]+\/[^/]+\.tsx$/.test(c.file) && !c.file.endsWith('.stories.tsx')).map((c) => c.file);

  const r = { run: ref, screens, colors: 0, lengths: 0, rawElements: {}, inlineStyles: 0, foreignImports: [], standIns: [], dsTouched, newComponents };
  for (const file of screenFiles) {
    const text = run(`git show ${remote}:${file}`).out;
    if (file.endsWith('.css')) {
      r.colors += count(text, /#[0-9a-fA-F]{3,8}\b/g) + count(text, /\b(rgba?|hsla?)\(/g)
        + count(text, /:\s*[^;]*\b(white|black|red|green|blue|gray|grey|orange|yellow|purple|pink)\b/g);
      r.lengths += (text.match(/(?<![\w.#-])(\d*\.?\d+)(px|rem|em)\b/g) ?? []).filter((m) => parseFloat(m) !== 0).length;
    }
    if (/\.(tsx|ts)$/.test(file)) {
      r.colors += count(text, /['"`]#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})['"`]/g) + count(text, /\b(rgba?|hsla?)\(/g);
      r.inlineStyles += count(text, /style=\{\{/g);
      for (const m of text.matchAll(/<(button|input|select|textarea|table|dialog)\b/g)) r.rawElements[m[1]] = (r.rawElements[m[1]] ?? 0) + 1;
      for (const m of text.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        const spec = m[1];
        if (spec.startsWith('.')) {
          const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec));
          if (!resolved.startsWith(`src/prototypes/${file.split('/')[2]}`)) r.foreignImports.push(`${path.posix.basename(file)}: ${spec}`);
        } else {
          const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
          if (!ALLOWED_PACKAGES.has(pkg)) r.foreignImports.push(`${path.posix.basename(file)}: ${spec}`);
        }
      }
      const redefined = new RegExp(`(?:function|const)\\s+(${DS_COMPONENTS})\\b`, 'g');
      const standIn = /(?:function|const)\s+(\w*(?:Modal|Dialog|Switch|Toggle|Textarea|Radio|Toast|Tooltip)\w*)\s*[=(:]/g;
      for (const m of text.matchAll(redefined)) r.standIns.push(`${m[1]} (re-created DS component)`);
      for (const m of text.matchAll(standIn)) r.standIns.push(m[1]);
    }
  }

  // Type check and lint in a throwaway worktree of the run.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-'));
  run(`git worktree add -q --detach "${dir}" ${remote}`);
  fs.symlinkSync(path.resolve('node_modules'), path.join(dir, 'node_modules'));
  const tsc = run('npx tsc -b --pretty false', { cwd: dir });
  r.tscErrors = count(tsc.out, /error TS\d+/g);
  const lintTargets = screens.map((s) => `src/prototypes/${s}`).join(' ');
  const lint = lintTargets ? run(`npx eslint ${lintTargets}`, { cwd: dir }) : { out: '' };
  r.lintProblems = Number(lint.out.match(/(\d+) problems?/)?.[1] ?? 0);
  run(`git worktree remove --force "${dir}"`);
  return r;
}

const results = refs.map(checkRef);
if (asJson) {
  console.log(JSON.stringify(results, null, 2));
} else {
  const raw = (o) => Object.entries(o).map(([k, v]) => `${k}×${v}`).join(' ') || '0';
  console.log('| Run | Screen | Colors | Lengths | Raw elements | Inline styles | Foreign imports | Stand-ins | DS files touched | TS errors | Lint |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    console.log(`| ${r.run} | ${r.screens.join(', ') || '(none)'} | ${r.colors} | ${r.lengths} | ${raw(r.rawElements)} | ${r.inlineStyles} | ${r.foreignImports.length} | ${r.standIns.join(', ') || 0} | ${r.dsTouched.length} | ${r.tscErrors} | ${r.lintProblems} |`);
  }
  for (const r of results) {
    const notes = [...r.foreignImports.map((x) => `import ${x}`), ...r.dsTouched.map((x) => `touched ${x}`), ...r.newComponents.map((x) => `new component ${x}`)];
    if (notes.length) console.log(`\n${r.run}:\n- ${notes.join('\n- ')}`);
  }
}
