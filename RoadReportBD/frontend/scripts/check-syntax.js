const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['node_modules', '.expo', 'dist', '.git']);
const files = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (ignored.has(name)) continue;
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full);
    if (stat.isFile() && full.endsWith('.js')) files.push(full);
  }
}

walk(root);
for (const file of files) {
  parser.parse(fs.readFileSync(file, 'utf8'), {
    sourceType: 'module',
    plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator'],
  });
}
console.log(`Syntax check passed for ${files.length} frontend JavaScript files.`);
