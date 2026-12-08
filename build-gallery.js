// Lists the pictures in /gallery. Each sub-folder is a category ("03-exhibitions" -> "Exhibitions");
// the number only sets the order. Pictures placed directly in /gallery have no category.
// `npm run gallery` writes gallery-data.json, which works on any static host or server;
// server.js also serves the same list live at /gallery.json.
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'gallery');
const ok = /\.(jpe?g|png|webp|gif|avif)$/i;
const byName = (a, b) => a.localeCompare(b, undefined, { numeric: true });
const label = (folder) => {
  const t = folder.replace(/^\d+[\s._-]*/, '').replace(/[-_]+/g, ' ').replace(/\band\b/gi, '&').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

function list() {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const loose = entries.filter(e => e.isFile() && ok.test(e.name)).map(e => e.name).sort(byName).map(f => ({ src: 'gallery/' + f, cat: '' }));
  const folders = entries.filter(e => e.isDirectory()).map(e => e.name).sort(byName);
  const sorted = folders.flatMap(d =>
    fs.readdirSync(path.join(dir, d)).filter(f => ok.test(f)).sort(byName).map(f => ({ src: 'gallery/' + d + '/' + f, cat: label(d) })));
  return [...sorted, ...loose];
}

module.exports = { list };
if (require.main === module) {
  const out = list();
  fs.writeFileSync(path.join(__dirname, 'gallery-data.json'), JSON.stringify(out, null, 2));
  console.log(out.length + ' image(s) listed in gallery-data.json');
}
