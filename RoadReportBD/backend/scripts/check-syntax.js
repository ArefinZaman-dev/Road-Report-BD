const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const includeDirs = ['config', 'controllers', 'middleware', 'models', 'routes', 'scripts', 'utils', path.join('public', 'admin')];

function collectJsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectJsFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.js') ? [fullPath] : [];
  });
}

const files = [path.join(root, 'server.js')]
  .concat(includeDirs.flatMap((dir) => collectJsFiles(path.join(root, dir))))
  .filter((file, index, arr) => arr.indexOf(file) === index);

let hasError = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    hasError = true;
    console.error(`Syntax error in ${path.relative(root, file)}:`);
    console.error(result.stderr || result.stdout);
  }
}

if (hasError) process.exit(1);
console.log(`Syntax check passed for ${files.length} backend/admin JavaScript files.`);
