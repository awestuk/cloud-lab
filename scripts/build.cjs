// Build a single offline web page with no runtime fetches.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
const read = (name) => fs.readFileSync(name, 'utf8');
const encode = (name) => fs.readFileSync(name).toString('base64');
const volumes = Object.fromEntries(
  [0, 2, 3, 4, 5, 6, 7].map((n) => [n, encode('assets/volumes/' + n + '.raw.gz')]),
);
const images = Array.from(
  { length: 9 },
  (_, i) => 'data:image/png;base64,' + encode('assets/clouds/' + i + '.png'),
);
const code = ['model', 'valley', 'scene', 'air', 'ui', 'volume']
  .map((k) => read('src/' + k + '.js'))
  .join('\n')
  .replace('VOLUMES', () => JSON.stringify(volumes))
  .replace('SHADER', () => JSON.stringify(read('src/gpu.glsl')));
new Function(code);
const html =
  read('src/main.html')
    .replace('/*EXTRA*/', read('src/extra.css'))
    .replace('<!--AIR-->', read('src/air.html'))
    .replace('FONTDATA', encode('assets/inter/inter-latin-wght-normal.woff2'))
    .replace('IMAGES', JSON.stringify(images))
    .replace('/*CODE*/', () => code) +
  '\n<!-- Inter typeface license\n' +
  read('assets/inter/LICENSE') +
  '-->';
fs.writeFileSync('index.html', html);
