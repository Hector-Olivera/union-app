const fs = require('fs');
const file = 'dist/index.html';

let html = fs.readFileSync(file, 'utf8');
if (/<html[^>]*\blang=/.test(html)) {
  html = html.replace(/(<html[^>]*\blang=)"[^"]*"/, '$1"es"');
} else {
  html = html.replace('<html', '<html lang="es"');
}
fs.writeFileSync(file, html);
console.log('index.html: lang="es"');