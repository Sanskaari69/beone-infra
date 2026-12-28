/* Every surface is painted here at load time: no image files to download. */
window.SV = window.SV || {};
SV.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

SV.textures = function (T, aniso) {
  const R = SV.rng(11);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const grain = (g, w, h, a) => { const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (R() - .5) * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(d, 0, 0); };
  const plank = (g, x, y, w, h, hue, s, l) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const L = l + (R() - .5) * 9; g.fillStyle = `hsl(${hue + (R() - .5) * 5} ${s}% ${L}%)`; g.fillRect(x, y, w, h);
    for (let i = 0; i < w / 2.2; i++) { const px = x + R() * w, k = R() * 6; g.strokeStyle = `hsl(${hue - 4} ${s + 6}% ${L - 5 - R() * 9}% / ${.1 + R() * .28})`; g.lineWidth = .5 + R() * 1.6; g.beginPath(); g.moveTo(px, y); g.bezierCurveTo(px + k, y + h * .3, px - k, y + h * .7, px + (R() - .5) * 5, y + h); g.stroke(); }
    g.restore();
  };
  const wood = (hue, s, l) => cv(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++) plank(g, i * 128, 0, 128, h, hue, s, l); grain(g, w, h, 8); });
  const herring = (hue, s, l) => cv(1024, 1024, (g, w, h) => {
    const a = 128, n = 4; // blocks a wide, 4a long, tiled
    g.fillStyle = '#6b5138'; g.fillRect(0, 0, w, h);
    const lay = (x, y, flat) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { const X = x * a + ox, Y = y * a + oy; if (X > 1024 || Y > 1024 || X < -n * a || Y < -n * a) continue; if (!flat) plank(g, X + 1, Y + 1, a - 2, n * a - 2, hue, s, l); else { g.save(); g.translate(X, Y + a); g.rotate(-Math.PI / 2); plank(g, 1, 1, a - 2, n * a - 2, hue, s, l); g.restore(); } } };
    for (let k = 0; k < 2 * n; k++) { lay(k, k, true); lay(k, k - 2 * n + 1, false); }
    grain(g, w, h, 7);
  });
  const marble = (base, vein, n = 26, wmax = 2.4) => cv(1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = 80 + R() * 220, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgb(${vein} / ${.02 + R() * .05})`); q.addColorStop(1, `rgb(${vein} / 0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < n; i++) { let x = R() * w, y = -20, a = 1 + R() * .5; g.beginPath(); g.moveTo(x, y); while (y < h + 20) { a += (R() - .5) * .7; a = Math.max(.5, Math.min(2.4, a)); x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); } g.strokeStyle = `rgb(${vein} / ${.12 + R() * .4})`; g.lineWidth = .4 + R() * R() * wmax * 2; g.stroke(); }
    grain(g, w, h, 4);
  });
  const weave = (a = 34, b = 4) => cv(256, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += b) for (let x = 0; x < w; x += b) { const v = 214 + (((x + y) / b) % 2 ? 12 : -14) + (R() - .5) * a; g.fillStyle = `rgb(${v} ${v} ${v})`; g.fillRect(x, y, b, b); } });
  const boucle = () => cv(256, 256, (g, w, h) => { g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 190 + R() * 65, x = R() * w, y = R() * h; g.strokeStyle = `rgb(${v} ${v} ${v} / .7)`; g.lineWidth = 2; for (const ox of [0, -w]) { g.beginPath(); g.arc(x + ox, y, 2 + R() * 4, 0, 5); g.stroke(); } } });
  const plaster = () => cv(512, 512, (g, w, h) => { g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { const v = 238 + R() * 17; g.fillStyle = `rgb(${v} ${v} ${v} / .22)`; g.save(); g.translate(R() * w, R() * h); g.rotate(R() * 3); g.fillRect(-60, -9, 120 * R() + 30, 18 * R() + 4); g.restore(); } grain(g, w, h, 5); });
  const rug = () => cv(1024, 768, (g, w, h) => {
    g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, w, h);
    g.lineWidth = 10; for (let i = 0; i < 15; i++) { g.strokeStyle = i % 4 == 0 ? '#7f8a78' : '#b3a893'; g.beginPath(); for (let x = -20; x <= w + 20; x += 16) { const y = 40 + i * 52 + Math.sin(x * .006 + i * .55) * 34 + Math.sin(x * .013 + i) * 9; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    grain(g, w, h, 34);
  });
  const art = k => cv(600, 800, (g, w, h) => {
    g.fillStyle = ['#e2dccd', '#28342f', '#d6cbbd'][k]; g.fillRect(0, 0, w, h);
    if (k == 0) { g.fillStyle = '#39493f'; g.beginPath(); g.moveTo(0, 560); g.bezierCurveTo(160, 360, 260, 470, 380, 410); g.bezierCurveTo(480, 360, 540, 440, 600, 400); g.lineTo(600, 800); g.lineTo(0, 800); g.fill(); g.fillStyle = '#8b9a84'; g.beginPath(); g.moveTo(0, 660); g.bezierCurveTo(200, 540, 380, 690, 600, 560); g.lineTo(600, 800); g.lineTo(0, 800); g.fill(); g.fillStyle = '#b98a43'; g.beginPath(); g.arc(405, 235, 74, 0, 7); g.fill(); }
    if (k == 1) for (let i = 0; i < 26; i++) { g.strokeStyle = `rgb(205 178 122 / ${.25 + i * .025})`; g.lineWidth = 3; g.beginPath(); g.ellipse(300, 400, 20 + i * 9, 40 + i * 12, .35, 0, 7); g.stroke(); }
    if (k == 2) { g.fillStyle = '#6d4c50'; g.fillRect(90, 110, 260, 380); g.fillStyle = '#a98f7f'; g.fillRect(250, 330, 260, 340); g.fillStyle = '#2f3a38'; g.beginPath(); g.arc(330, 300, 90, 0, 7); g.fill(); }
    grain(g, w, h, 14);
  });
  const tv = () => cv(1024, 576, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#26304c'); q.addColorStop(.55, '#c67f63'); q.addColorStop(.7, '#f0c48a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe9bd'; g.beginPath(); g.arc(690, 372, 34, 0, 7); g.fill(); [['#8a5660', 370, 60], ['#573d50', 420, 80], ['#2c2a3e', 480, 60]].forEach(([c, y, a], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y - Math.abs(Math.sin(x * .0042 + k * 1.7)) * a - Math.sin(x * .017 + k) * 12); g.lineTo(w, h); g.fill(); }); });
  const tile = () => cv(512, 512, (g, w, h) => { g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 74 + R() * 5; g.fillStyle = `hsl(42 9% ${v}%)`; g.fillRect(x * 128 + 1, y * 128 + 1, 126, 126); } grain(g, w, h, 9); });
  const vit = () => cv(1024, 1024, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { g.save(); g.beginPath(); g.rect(x * 512, y * 256, 512, 256); g.clip(); g.fillStyle = `hsl(${36 + R() * 3} ${24 + R() * 5}% ${83 + R() * 2.2}%)`; g.fillRect(x * 512, y * 256, 512, 256); for (let i = 0; i < 46; i++) { const px = x * 512 + R() * 512, py = y * 256 + R() * 256, r = 30 + R() * 110, q = g.createRadialGradient(px, py, 0, px, py, r), d = R() < .5; q.addColorStop(0, d ? 'rgb(186 164 132 / .13)' : 'rgb(248 240 226 / .16)'); q.addColorStop(1, 'rgb(200 180 150 / 0)'); g.fillStyle = q; g.fillRect(x * 512, y * 256, 512, 256); } g.restore(); g.fillStyle = 'rgb(150 134 110 / .55)'; g.fillRect(x * 512, y * 256, 512, 1.5); g.fillRect(x * 512, y * 256, 1.5, 256); } grain(g, w, h, 4); });
  const abstract = () => cv(600, 800, (g, w, h) => { g.fillStyle = '#e9dfcd'; g.fillRect(0, 0, w, h); const c = ['#c9793f', '#27525a', '#7fa08f', '#e0b06a', '#8f4f3c', '#3b3f38']; for (let i = 0; i < 9; i++) { g.save(); g.translate(300 + Math.cos(i * 2.1) * 60, 640 - i * 62); g.rotate((i % 2 ? 1 : -1) * (.55 + R() * .4)); g.fillStyle = c[i % 6]; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(110, -80, 130, -260, 0, -330); g.bezierCurveTo(-130, -260, -110, -80, 0, 0); g.fill(); g.strokeStyle = 'rgb(240 230 210 / .7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -310); g.stroke(); g.restore(); } grain(g, w, h, 14); });
  const greyrug = () => cv(768, 1024, (g, w, h) => { g.fillStyle = '#c9c2b6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 90, q = g.createRadialGradient(x, y, 0, x, y, r), v = R() < .5 ? '60 58 56' : '190 185 176'; q.addColorStop(0, `rgb(${v} / .16)`); q.addColorStop(1, `rgb(${v} / 0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); } grain(g, w, h, 40); });
  const rustP = () => cv(512, 512, (g, w, h) => { g.fillStyle = '#6e3d25'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), v = ['58 26 16', '140 76 40', '92 48 28', '166 98 58'][R() * 4 | 0]; q.addColorStop(0, `rgb(${v} / .17)`); q.addColorStop(1, `rgb(${v} / 0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); } g.fillStyle = 'rgb(38 18 12 / .7)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); grain(g, w, h, 22); });
  const paver = () => cv(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const d = (x + y) % 2; g.fillStyle = `hsl(34 6% ${(d ? 34 : 72) + R() * 3}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); g.fillStyle = `hsl(34 6% ${(d ? 58 : 44) + R() * 3}%)`; g.fillRect(x * 64 + 20, y * 64 + 20, 24, 24); } grain(g, w, h, 22); });
  const W = weave(), B = boucle();
  return { rust: tex(rustP()), paver: tex(paver()), soffit: tex(wood(24, 46, 40)), tv: tex(tv()) };
};
