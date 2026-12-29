const fs = require('fs'),
  { execFileSync } = require('child_process'),
  { deflateSync, crc32 } = require('zlib');
const toint = (n) => {
  let v = Buffer.alloc(4);
  v.writeUInt32BE(n);
  return v;
};
const chunk = (name, ...data) => {
  let buf = Buffer.concat([Buffer.from(name), ...data]);
  return Buffer.concat([toint(buf.length - 4), buf, toint(crc32(buf))]);
};
for (const i of process.argv.slice(2)) {
  let n = [475, 285, 360, 405, 380, 325, 270, 225, 225][i],
    b = execFileSync('./scratch/puff', [i, n], { maxBuffer: 1e8 }),
    w = n * 2,
    h = b.length / (w * 4);
  let rows = Buffer.alloc(b.length + h);
  for (let y = 0; y < h; y++) b.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  fs.writeFileSync(
    'assets/clouds/' + i + '.png',
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', toint(w), toint(h), Buffer.from([8, 6, 0, 0, 0])),
      chunk('IDAT', deflateSync(rows)),
      chunk('IEND'),
    ]),
  );
}
