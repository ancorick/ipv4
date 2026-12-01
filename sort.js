const read = require("./reader.js");
const { save, merge } = require("./sortgenerate.js");

const toNumber = (a, b, c, d) => (
    (a << 24) |
    (b << 16) |
    (c << 8) |
    d
) >>> 0;

read(toNumber, (ips) => {
    ips.sort((a, b) => a - b);
    save(ips);
});

merge();
