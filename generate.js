const fs = require('fs');

const FILES = 10;
const PER_FILE = 10_000_000;
const COUNT = FILES * PER_FILE;

const arr = new Uint32Array(COUNT);
for (let i = 0; i < COUNT; i++) arr[i] = i;

for (let i = COUNT - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  const t = arr[i];
  arr[i] = arr[j];
  arr[j] = t;
}

const buf = Buffer.allocUnsafe(32 * 1024 * 1024); // 32 МБ буфер
const tmp = new Uint8Array(10);

function writeFile(name, from, to) {
  const fd = fs.openSync(name, 'w');
  let pos = 0;
  try {
    pos += buf.write('const ips = [', pos);
    for (let i = from; i < to; i++) {
      if (i > from) buf[pos++] = 44; // ,
      let v = arr[i];
      if (v === 0) {
        buf[pos++] = 48;
      } else {
        let n = 0;
        while (v > 0) {
          tmp[n++] = 48 + (v % 10);
          v = (v / 10) | 0;
        }
        while (n > 0) buf[pos++] = tmp[--n];
      }
      if (pos > buf.length - 32) {
        fs.writeSync(fd, buf, 0, pos);
        pos = 0;
      }
    }
    pos += buf.write('];\nmodule.exports = ips;\n', pos);
    fs.writeSync(fd, buf, 0, pos);
  } finally {
    fs.closeSync(fd);
  }
}

const start = Date.now();
for (let f = 0; f < FILES; f++) {
  const name = `ips${f + 1}.js`;
  writeFile(name, f * PER_FILE, (f + 1) * PER_FILE);
  console.log(`${name} готов (${f + 1}/${FILES})`);
}
console.log(`Готово за ${((Date.now() - start) / 1000).toFixed(0)} c`);
