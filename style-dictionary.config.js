// Builds CSS custom properties from the normalized tokens.
//   src/tokens/primitives.css  -> :root            (raw palette, space, radius, typography,
//                                                   plus hand-added shared tokens from extra)
//   src/tokens/brand-a.css     -> [data-brand="a"] (semantic tokens as var(--primitive))
//   src/tokens/brand-b.css     -> [data-brand="b"]
//   src/tokens/theme-dark.css          -> [data-brand]:is([data-theme="dark"], [data-theme="glow"])  (shared dark overrides + color-scheme)
//   src/tokens/theme-dark-brand-a.css  -> [data-brand="a"]:is([data-theme="dark"], [data-theme="glow"])
//   src/tokens/theme-dark-brand-b.css  -> [data-brand="b"]:is([data-theme="dark"], [data-theme="glow"])
//   src/tokens/theme-glow.css          -> [data-brand][data-theme="glow"]     (glow = dark + page glow + frosted widgets)
//   src/tokens/theme-glow-brand-a.css  -> [data-brand="a"][data-theme="glow"]
//   src/tokens/theme-glow-brand-b.css  -> [data-brand="b"][data-theme="glow"]
//   src/tokens/density-compact.css     -> [data-density="compact"]          (sizes and spacing ~2/3, opt-in per screen)
// Dark and glow selectors have two attributes, so they beat the light :root / [data-brand] values; glow files come
// after the dark ones in index.css, so on a glow page they win where both set a token.
// Run with: npm run tokens
import fs from 'node:fs';
import StyleDictionary from 'style-dictionary';

const PRIMITIVES = 'tokens/normalized/primitives.tokens.json';
const BASE = 'tokens/hand/base.tokens.json'; // typography + border widths, shared by both brands
// Hand-added tokens not in Figma yet (primitives + shared semantics), shared by both brands.
const EXTRA = 'tokens/hand/extra.tokens.json';
// Each brand: its semantic files. Brand A = Figma export + hand-added extras.
const BRANDS = {
  a: ['tokens/normalized/semantic-brand-a.tokens.json', 'tokens/hand/semantic-brand-a-extra.tokens.json'],
  b: ['tokens/hand/semantic-brand-b.tokens.json'],
};

// Dark theme, hand-written: one shared file and one per brand. Light values stay where they are.
const DARK = 'tokens/hand/theme-dark.tokens.json';
const DARK_BRANDS = {
  a: 'tokens/hand/theme-dark-brand-a.tokens.json',
  b: 'tokens/hand/theme-dark-brand-b.tokens.json',
};
// Glow theme: the dark theme (its files apply to glow too) plus its own overrides, shared and per brand.
const GLOW = 'tokens/hand/theme-glow.tokens.json';
const GLOW_BRANDS = {
  a: 'tokens/hand/theme-glow-brand-a.tokens.json',
  b: 'tokens/hand/theme-glow-brand-b.tokens.json',
};
const DARK_OR_GLOW = ':is([data-theme="dark"], [data-theme="glow"])';

const fromFiles = (files) => (token) => files.includes(token.filePath);

// Primitives + base + extra once, on :root. Extra's semantic tokens keep var() references.
await new StyleDictionary({
  source: [PRIMITIVES, BASE, EXTRA],
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/tokens/',
      files: [{
        destination: 'primitives.css',
        format: 'css/variables',
        filter: fromFiles([PRIMITIVES, BASE, EXTRA]),
        options: { outputReferences: true },
      }],
    },
  },
}).buildAllPlatforms();

// One file per brand. Semantic tokens point at primitives with var(), so the
// link from Figma survives all the way into the browser's dev tools.
for (const [brand, files] of Object.entries(BRANDS)) {
  await new StyleDictionary({
    source: [PRIMITIVES, EXTRA, ...files],
    log: { warnings: 'disabled', verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: 'src/tokens/',
        files: [{
          destination: `brand-${brand}.css`,
          format: 'css/variables',
          filter: fromFiles(files),
          options: { selector: `[data-brand="${brand}"]`, outputReferences: true },
        }],
      },
    },
  }).buildAllPlatforms();
}
// Dark overrides. References resolve against the primitives (Figma + hand-added ones from
// extra). Extra's semantic tokens are left out on purpose: Style Dictionary deep-merges values,
// so a light multi-layer shadow would leak layers into the dark one. Only the dark file's own
// tokens are written, as var() references.
const extraPrimitives = (() => {
  const { color, radius } = JSON.parse(fs.readFileSync(EXTRA, 'utf8'));
  // Full neutral/green/red scales come from Figma since the 4 Dec export; only alpha is still hand-added.
  return { color: { alpha: color.alpha }, radius };
})();
const EXTRA_PRIMITIVES = 'tokens/normalized/extra-primitives.tokens.json';
fs.writeFileSync(EXTRA_PRIMITIVES, JSON.stringify(extraPrimitives, null, 2) + '\n');

async function buildDark(file, destination, selector) {
  await new StyleDictionary({
    source: [PRIMITIVES, EXTRA_PRIMITIVES, file],
    log: { warnings: 'disabled', verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: 'src/tokens/',
        files: [{ destination, format: 'css/variables', filter: fromFiles([file]), options: { selector, outputReferences: true } }],
      },
    },
  }).buildAllPlatforms();
}

await buildDark(DARK, 'theme-dark.css', `[data-brand]${DARK_OR_GLOW}`);
// Native controls (select, checkbox, scrollbars) follow the theme.
const darkCss = 'src/tokens/theme-dark.css';
fs.writeFileSync(
  darkCss,
  fs.readFileSync(darkCss, 'utf8').replace(`[data-brand]${DARK_OR_GLOW} {\n`, `[data-brand]${DARK_OR_GLOW} {\n  color-scheme: dark;\n`),
);
for (const [brand, file] of Object.entries(DARK_BRANDS)) {
  await buildDark(file, `theme-dark-brand-${brand}.css`, `[data-brand="${brand}"]${DARK_OR_GLOW}`);
}
await buildDark(GLOW, 'theme-glow.css', '[data-brand][data-theme="glow"]');
for (const [brand, file] of Object.entries(GLOW_BRANDS)) {
  await buildDark(file, `theme-glow-brand-${brand}.css`, `[data-brand="${brand}"][data-theme="glow"]`);
}

// Compact density: hand-written px values only (no references), so it builds from its own file.
// Imported last in index.css, so on the same element it beats :root and [data-brand].
const COMPACT = 'tokens/hand/density-compact.tokens.json';
await new StyleDictionary({
  source: [COMPACT],
  log: { warnings: 'disabled', verbosity: 'silent' },
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/tokens/',
      files: [{ destination: 'density-compact.css', format: 'css/variables', filter: fromFiles([COMPACT]), options: { selector: '[data-density="compact"]' } }],
    },
  },
}).buildAllPlatforms();

console.log('built src/tokens/{primitives,brand-a,brand-b,theme-dark,theme-dark-brand-a,theme-dark-brand-b,theme-glow,theme-glow-brand-a,theme-glow-brand-b,density-compact}.css');
