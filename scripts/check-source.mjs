// JavaScript and JSX syntax checks. No TypeScript compiler is needed.
import { parse } from '@babel/parser';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let checked = 0;
let errors = 0;

function checkFolder(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      checkFolder(file);
      continue;
    }
    if (/\.(ts|tsx|mts|cts)$/.test(file)) {
      console.error('Unexpected TypeScript file:', file);
      errors++;
    }
    if (!/\.(js|jsx|mjs)$/.test(file)) continue;
    checked++;
    try {
      const ast = parse(fs.readFileSync(file, 'utf8'), {
        sourceType: 'module',
        plugins: ['jsx'],
      });
      for (const statement of ast.program.body) {
        const name = statement.source?.value;
        if (!name) continue;
        let base;
        if (name.startsWith('@/')) base = path.join(root, 'src', name.slice(2));
        else if (name.startsWith('.')) base = path.resolve(path.dirname(file), name);
        else continue;
        const extensions = ['', '.js', '.jsx', '.mjs', '/index.js', '/index.jsx'];
        if (!extensions.some(ext => fs.existsSync(base + ext) && fs.statSync(base + ext).isFile())) {
          console.error('Missing local import:', file, name);
          errors++;
        }
      }
    } catch (error) {
      console.error(file, error.message);
      errors++;
    }
  }
}

for (const folder of ['src', 'scripts', 'tests']) checkFolder(path.join(root, folder));
console.log(`Checked ${checked} JavaScript files. Issues: ${errors}`);
process.exitCode = errors ? 1 : 0;
