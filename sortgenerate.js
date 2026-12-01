const fs = require("fs");
const { dir, buf, run, gc } = require("./limits.js");
let runs = 0;

exports.save = function save(ips) {
    fs.writeFileSync(run(++runs), ips);
    gc();
};

exports.merge = function merge() {
    const files = [], vals = [], ids = [];
    const output = dir + "/ipsorted.txt";
    let out = "";
    fs.writeFileSync(output, "");

    function next(i) {
        const f = files[i];
        if (f.at === f.nums.length) {
            const bytes = fs.readSync(f.fd, buf, 0, buf.length, null);
            if (bytes === 0) { fs.closeSync(f.fd); fs.unlinkSync(f.name); return null; }
            f.nums = [];
            for (let k = 0; k < bytes; k += 4) f.nums.push(buf.readUInt32LE(k));
            f.at = 0;
        }
        return f.nums[f.at++];
    }

    function add(v, id) {
        let lo = 0, hi = vals.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (vals[mid] > v) lo = mid + 1; else hi = mid;
        }
        vals.splice(lo, 0, v);
        ids.splice(lo, 0, id);
    }

    for (let i = 0; i < runs; i++) {
        files.push({ name: run(i + 1), fd: fs.openSync(run(i + 1), "r"), nums: [], at: 0 });
        add(next(i), i);
    }

    while (vals.length > 0) {
        const v = vals.pop(), id = ids.pop(), x = next(id);
        out += `${v >>> 24}.${(v >>> 16) & 255}.${(v >>> 8) & 255}.${v & 255}\n`;
        if (out.length > 50000) { fs.appendFileSync(output, out); out = ""; gc(); }
        if (x !== null) add(x, id);
    }
    fs.appendFileSync(output, out);
};
