/* qr.js: draws a real, scannable QR code with no library and no internet.
   It always makes one size (version 2, 25x25, medium error correction), which
   holds up to 26 characters. That is plenty for "SHAREPLATE:SP-7K4MQ".
   Usage: element.innerHTML = qrSvg("SHAREPLATE:SP-7K4MQ"); */

function qrMatrix(text) {
  const SIZE = 25, DATA_BYTES = 28, EC_BYTES = 16;
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 26) throw new Error("QR text is too long");

  // 1. Turn the text into data codewords: mode, length, text, padding.
  let bits = "0100" + bytes.length.toString(2).padStart(8, "0");
  bytes.forEach(b => { bits += b.toString(2).padStart(8, "0"); });
  bits += "0000";
  const data = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8), 2));
  for (let pad = 0xec; data.length < DATA_BYTES; pad ^= 0xec ^ 0x11) data.push(pad);

  // 2. Reed-Solomon error correction, so a smudged code still scans.
  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
    return z;
  };
  const divisor = Array(EC_BYTES).fill(0);
  divisor[EC_BYTES - 1] = 1;
  for (let i = 0, root = 1; i < EC_BYTES; i++, root = mul(root, 2)) {
    for (let j = 0; j < EC_BYTES; j++) divisor[j] = mul(divisor[j], root) ^ (divisor[j + 1] || 0);
  }
  const ec = Array(EC_BYTES).fill(0);
  data.forEach(b => {
    const factor = b ^ ec.shift();
    ec.push(0);
    divisor.forEach((d, i) => { ec[i] ^= mul(d, factor); });
  });
  const all = data.concat(ec);

  // 3. Fixed patterns. m = dark or light, used = reserved cells.
  const m = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  const used = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  const set = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    m[y][x] = !!dark; used[y][x] = true;
  };
  for (let i = 0; i < SIZE; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [SIZE - 4, 3], [3, SIZE - 4]].forEach(([cx, cy]) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy));
      set(cx + dx, cy + dy, d !== 2 && d !== 4);
    }
  });
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    set(18 + dx, 18 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const FORMAT = 0x5412; // medium error correction, mask 0
  const f = i => (FORMAT >>> i) & 1;
  for (let i = 0; i <= 5; i++) set(8, i, f(i));
  set(8, 7, f(6)); set(8, 8, f(7)); set(7, 8, f(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, f(i));
  for (let i = 0; i < 8; i++) set(SIZE - 1 - i, 8, f(i));
  for (let i = 8; i < 15; i++) set(8, SIZE - 15 + i, f(i));
  set(8, SIZE - 8, true);

  // 4. Fill the data in the standard zigzag, then apply mask 0.
  let n = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < SIZE; v++) for (let j = 0; j < 2; j++) {
      const x = right - j;
      const y = ((right + 1) & 2) === 0 ? SIZE - 1 - v : v;
      if (used[y][x]) continue;
      const bit = n < all.length * 8 ? (all[n >>> 3] >>> (7 - (n & 7))) & 1 : 0;
      n++;
      m[y][x] = !!(bit ^ ((x + y) % 2 === 0 ? 1 : 0));
    }
  }
  return m;
}

function qrSvg(text, label = "QR code") {
  const m = qrMatrix(text);
  let path = "";
  m.forEach((row, y) => row.forEach((dark, x) => { if (dark) path += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 33 33" role="img" aria-label="${label}" shape-rendering="crispEdges">` +
    `<path fill="#fff" d="M0 0h33v33H0z"/><path fill="#06291f" d="${path}"/></svg>`;
}
