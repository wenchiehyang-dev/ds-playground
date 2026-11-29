// Builds CSS custom properties from the normalized tokens.
//   src/tokens/primitives.css  -> :root            (raw palette, space, radius, typography)
//   src/tokens/brand-a.css     -> [data-brand="a"] (semantic tokens as var(--primitive))
//   src/tokens/brand-b.css     -> [data-brand="b"]
// Run with: npm run tokens
import StyleDictionary from 'style-dictionary';

const PRIMITIVES = 'tokens/normalized/primitives.tokens.json';
const BASE = 'tokens/hand/base.tokens.json'; // typography + border widths, shared by both brands
const BRANDS = {
  a: 'tokens/normalized/semantic-brand-a.tokens.json',
  b: 'tokens/hand/semantic-brand-b.tokens.json',
};

const fromFile = (file) => (token) => token.filePath === file;

// Primitives + base once, on :root
await new StyleDictionary({
  source: [PRIMITIVES, BASE],
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/tokens/',
      files: [{ destination: 'primitives.css', format: 'css/variables', filter: (t) => t.filePath === PRIMITIVES || t.filePath === BASE }],
    },
  },
}).buildAllPlatforms();

// One file per brand. Semantic tokens point at primitives with var(), so the
// link from Figma survives all the way into the browser's dev tools.
for (const [brand, file] of Object.entries(BRANDS)) {
  await new StyleDictionary({
    source: [PRIMITIVES, file],
    log: { warnings: 'disabled', verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: 'src/tokens/',
        files: [{
          destination: `brand-${brand}.css`,
          format: 'css/variables',
          filter: fromFile(file),
          options: { selector: `[data-brand="${brand}"]`, outputReferences: true },
        }],
      },
    },
  }).buildAllPlatforms();
}
console.log('built src/tokens/{primitives,brand-a,brand-b}.css');
