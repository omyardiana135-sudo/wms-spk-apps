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
const layoutTag = '<script id="warehouse-layout-source" type="application/json"></script>';
if (html.split(layoutTag).length !== 2) throw new Error('Expected exactly one warehouse layout source placeholder');
const layout = fs.readFileSync(path.join(root, 'scripts', 'warehouse-layout.html'), 'utf8');
html = html.replace(layoutTag, function() {
  return '<script id="warehouse-layout-source" type="application/json">' +
    JSON.stringify(layout).replace(/</g, '\\u003c') + '</script>';
});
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
