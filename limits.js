const path = require("path");
require("v8").setFlagsFromString("--expose-gc");
const CAP = 65536;
const pool = Buffer.alloc(CAP * 4);

module.exports = {
    dir: __dirname,
    FILES: 10,
    CAP,
    pool,
    chunk: Buffer.alloc(65536),
    buf: Buffer.alloc(128),
    arr: new Uint32Array(pool.buffer, 0, CAP),
    gc: require("vm").runInNewContext("gc"),
    run: (i) => path.join(__dirname, `sorted_${i}.bin`),
};
