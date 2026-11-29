// Fixes two things Figma's native "Export variables" breaks, so Style Dictionary
// can build clean CSS:
//   1. Aliases: Figma resolves cross-collection aliases to raw values and only keeps
//      the link in $extensions["com.figma.aliasData"].targetVariableName ("color/blue/600").
//      We restore it as a DTCG reference: "{color.blue.600}".
//   2. Units: space/radius export as unitless numbers ($type "number").
//      Path rule: any token under a top-level "space" or "radius" group becomes
//      $type "dimension" with a { value, unit: "px" } object.
//
// Input:  tokens/figma/*.tokens.json   (raw exports, never edited by hand)
// Output: tokens/normalized/*.tokens.json (generated, in .gitignore)

import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = 'tokens/figma';
const OUTPUT_DIR = 'tokens/normalized';
const DIMENSION_GROUPS = ['space', 'radius'];

function normalizeToken(token, tokenPath) {
  const aliasName = token.$extensions?.['com.figma.aliasData']?.targetVariableName;
  if (aliasName) {
    token.$value = '{' + aliasName.replaceAll('/', '.') + '}';
  }

  if (DIMENSION_GROUPS.includes(tokenPath[0])) {
    token.$type = 'dimension';
    if (typeof token.$value === 'number') {
      token.$value = { value: token.$value, unit: 'px' };
    }
  }
}

// Visits every token at any depth. A token is an object with $value; anything else is a group.
function walk(group, groupPath = []) {
  for (const key in group) {
    if (key.startsWith('$')) continue; // $extensions, $description etc. on groups/root
    const item = group[key];
    const itemPath = [...groupPath, key];
    if ('$value' in item) {
      normalizeToken(item, itemPath);
    } else {
      walk(item, itemPath);
    }
  }
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

for (const file of fs.readdirSync(INPUT_DIR)) {
  if (!file.endsWith('.tokens.json')) continue;
  const tokens = JSON.parse(fs.readFileSync(path.join(INPUT_DIR, file), 'utf8'));
  walk(tokens);
  fs.writeFileSync(path.join(OUTPUT_DIR, file), JSON.stringify(tokens, null, 2) + '\n');
  console.log(`normalized ${file}`);
}
