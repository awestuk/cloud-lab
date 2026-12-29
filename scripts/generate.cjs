// Optional regeneration of the underlying volume fields and their lit sprites.
const { execFileSync: run } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
process.chdir(path.resolve(__dirname, '..'));
fs.mkdirSync('scratch', { recursive: true });
for (const name of ['puff', 'vox']) {
  run(
    process.env.CXX || 'c++',
    ['-std=c++17', '-O3', '-ffast-math', 'scripts/' + name + '.cpp', '-o', 'scratch/' + name],
    { stdio: 'inherit' },
  );
}
run(process.execPath, ['scripts/render.cjs', ...Array.from({ length: 9 }, (_, i) => String(i))], {
  stdio: 'inherit',
});
for (let n of [0, 2, 3, 4, 5, 6, 7]) {
  const data = run('./scratch/vox', [String(n), '136'], { maxBuffer: 1e8 });
  fs.writeFileSync('assets/volumes/' + n + '.raw.gz', gzipSync(data));
}
