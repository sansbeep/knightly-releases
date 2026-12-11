// Copies the built web app (src/knightly.html) into app/index.html and swaps the Google Fonts links for bundled local fonts.
const fs = require('fs'), path = require('path');
let html = fs.readFileSync(path.join(__dirname, '..', 'src', 'knightly.html'), 'utf8');
html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, '').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
fs.writeFileSync(path.join(__dirname, '..', 'app', 'index.html'), html);
console.log('app/index.html written', html.length, 'bytes');
