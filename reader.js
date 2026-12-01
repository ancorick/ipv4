const fs = require("fs"), path = require("path");
const { dir, FILES, CAP, chunk, arr } = require("./limits.js");

module.exports = function read(toNumber, onFull) {
    const o3 = new Uint32Array(3);
    let n = 0, cur = 0, num = false, oct = 0;
    function done() {
        arr[n++] = oct === 3 ? toNumber(o3[0], o3[1], o3[2], cur) : cur;
        cur = oct = 0; num = false;
        if (n === CAP) { onFull(arr.subarray(0, n)); n = 0; }
    }
    for (let i = 1; i <= FILES; i++) {
        const fd = fs.openSync(path.join(dir, `ips${i}.js`), "r");
        for (let r; (r = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0;) for (let k = 0; k < r; k++) {
            const ch = chunk[k];
            if (ch >= 48 && ch <= 57) { cur = cur * 10 + ch - 48; num = true; }
            else if (ch === 46 && num && oct < 3) { o3[oct++] = cur; cur = 0; num = false; }
            else if (num) done(); else oct = 0;
        }
        if (num) done(); fs.closeSync(fd);
    }
    if (n) onFull(arr.subarray(0, n));
};
