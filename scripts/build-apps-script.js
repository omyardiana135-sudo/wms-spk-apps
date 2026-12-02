const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outputPath = path.join(root, 'dist', 'apps-script', 'index.html');
const indexPath = path.join(root, 'index.html');
const scripts = [
  ['scripts/app-core.js', 'scripts/app-core.js'],
  ['scripts/app-operations.js', 'scripts/app-operations.js'],
  ['scripts/app-workflows.js', 'scripts/app-workflows.js']
];

let html = fs.readFileSync(indexPath, 'utf8');
scripts.forEach(function(entry) {
  const tag = '<script src="' + entry[0] + '"></script>';
  const source = fs.readFileSync(path.join(root, entry[1]), 'utf8');
  if (source.indexOf('</script') !== -1) {
    throw new Error('Inline script contains a closing script tag: ' + entry[1]);
  }
  if (html.split(tag).length !== 2) {
    throw new Error('Expected exactly one script reference in index.html: ' + tag);
  }
  html = html.replace(tag, '<script>\n' + source + '\n</script>');
});

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html, 'utf8');
console.log('Apps Script HTML bundle written to ' + path.relative(root, outputPath));
