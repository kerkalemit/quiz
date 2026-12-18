// Hızlı kontrol: node tools/kontrol.js
// index.html'deki dosya listesini okur, uygulama parçalarını sitedeki gibi birleştirir ve
// sözdizimi hatası var mı bakar (hiçbir şey çalıştırmaz, ek paket gerekmez).
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const libs = JSON.parse(html.match(/var LIBS=(\[[^\]]*\]);/)[1].replace(/'/g, '"'));
const app = JSON.parse(html.match(/var APP=(\[[^\]]*\]);/)[1]);
let bad = 0;
const check = (code, name) => {
  try { new vm.Script(code, { filename: name }); }
  catch (e) { bad++; console.log('HATA  ' + name + ': ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
};
for (const f of libs) check(fs.readFileSync(path.join(root, f), 'utf8'), f);
const parts = app.map(n => {
  const f = path.join(root, 'js/app', n + '.js');
  if (!fs.existsSync(f)) { bad++; console.log('EKSİK  js/app/' + n + '.js'); return ''; }
  const t = fs.readFileSync(f, 'utf8').replace(/\n$/, '');
  check(t, 'js/app/' + n + '.js');           // her parça tek başına da düzgün olmalı (yarım fonksiyon kalmasın)
  return t;
});
check(parts.join('\n'), 'app.js (birleşik)');
const extra = fs.readdirSync(path.join(root, 'js/app')).filter(f => f.endsWith('.js') && !app.includes(f.slice(0, -3)));
if (extra.length) console.log('UYARI  index.html listesinde olmayan dosya(lar) yüklenmez: ' + extra.join(', '));
console.log(bad ? bad + ' sorun bulundu.' : 'Tamam: ' + (libs.length + app.length) + ' dosya, sözdizimi hatası yok.');
process.exit(bad ? 1 : 0);
