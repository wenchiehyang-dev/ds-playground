// Builds CSS custom properties from the normalized tokens.
//   src/tokens/primitives.css  -> :root            (raw palette, space, radius, typography,
//                                                   plus hand-added shared tokens from extra)
//   src/tokens/brand-a.css     -> [data-brand="a"] (semantic tokens as var(--primitive))
//   src/tokens/brand-b.css     -> [data-brand="b"]
// Run with: npm run tokens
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
console.log('built src/tokens/{primitives,brand-a,brand-b}.css');
