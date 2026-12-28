/* Two things live here. The tour: scroll through the finished rooms, from bare walls to evening.
   The film: what plays after Exit, from the last light on the sit-out to the tower at night. */
window.SV = window.SV || {};
SV.ease = { clamp: (x, a, b) => Math.min(b, Math.max(a, x)), ss: (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); } };

SV.tour = function (X) {
  const { S, cam, calm } = X, { clamp, ss } = SV.ease, $ = s => document.querySelector(s), pic = $('#photo'), DOOR = '49% 46%', up = 'to top', across = 'to right';
  // photographs taken from one spot, so each finish can arrive on its own: [from, to, direction]
  const SETS = [
    { a: 0, b: .47, z: [1, 1.05], at: '50% 55%', im: ['A', 'B', 'C', 'D'], on: [null, [.07, .15, up], [.18, .25, across], [.28, .37, up]], h: [10, 11] },
    { a: .47, b: .62, z: [1.01, 1.09], at: '55% 55%', im: ['dine'], on: [null], h: [12.2, 13] },
    { a: .62, b: .77, z: [1.01, 1.08], at: '45% 50%', im: ['bed'], on: [null], h: [14.8, 15.6] },
    { a: .77, b: 1.01, z: [1.04, 1.09], at: DOOR, im: ['D', 'E'], on: [null, [.8, .89, 'door']], out: [.95, 1], h: [16.4, 17.7] }];
  const TXT = [[.012, .06, 'It starts with bare walls.'], [.385, .45, 'And then it\u2019s home.'], [.9, .955, 'This is five in the evening.']], NAME = [[0, .465, 1], [.482, .61, 2], [.632, .76, 4], [.782, .955, 1]], line = $('#line'), cur = $('#curtain'), ready = {};
  let tallPic = null, vp = 0, p = 0, look = 0, tl = 0, txt = null, nm = -1, hr = -1;
  function hang() { const t = cam.aspect < .85; if (t === tallPic) return; tallPic = t; pic.innerHTML = ''; for (const g of SETS) { g.el = document.createElement('div'); g.el.style.transformOrigin = g.at; g.imgs = g.im.map(n => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.onload = () => ready[i.src] = 1; i.src = `img/${t ? 'p' : 'l'}${n}.jpg`; g.el.append(i); return i; }); pic.append(g.el); } }
  addEventListener('resize', () => tallPic !== null && hang());
  const mask = (el, k, how) => { const v = k <= 0 ? 'linear-gradient(transparent,transparent)' : k >= 1 ? 'none' : how == 'door' ? `radial-gradient(circle at ${DOOR},#000 ${k * 130 - 30}%,transparent ${k * 130}%)` : `linear-gradient(${how},#000 ${k * 125 - 25}%,transparent ${k * 125}%)`; if (el._m !== v) { el._m = v; el.style.webkitMaskImage = el.style.maskImage = v; el.style.visibility = k <= 0 ? 'hidden' : 'visible'; } };
  return {
    hang, get p() { return p; }, START: { 1: .37, 2: .5, 4: .65, 0: .9 },
    jump(x) { p = x; vp = 0; nm = -1; txt = null; }, drag(dx) { tl = clamp(tl + dx, -1, 1); },
    end() { cur.style.visibility = 'hidden'; line.classList.remove('on'); $('#room').classList.remove('on'); },
    step(dt, goal) {
      const b = p; if (calm) { p = goal; vp = 0; } else { const w = 5.2; vp += (w * w * (goal - p) - 2 * w * vp) * dt; p += vp * dt; } if (Math.abs(goal - p) < 4e-5 && Math.abs(vp) < 1e-3) { p = goal; vp = 0; } if (Math.abs(p - b) > dt * .004) tl *= Math.exp(-dt * 2.6); look += (tl - look) * (1 - Math.exp(-dt * 7));
      S.cover = false; for (const g of SETS) {
        const on = p >= g.a && p < g.b && ready[g.imgs[0].src]; g.el.style.display = on ? 'block' : 'none'; if (p >= g.a && p < g.b) hr = g.h[0] + (g.h[1] - g.h[0]) * (p - g.a) / (g.b - g.a); if (!on) continue;
        const t = (p - g.a) / (g.b - g.a), o = g.out ? 1 - ss(g.out[0] + .015, g.out[1] - .004, p) : 1, z = g.z[0] + (g.z[1] - g.z[0]) * (.5 - .5 * Math.cos(Math.PI * t)) + (g.out ? 1.2 * Math.pow(ss(g.out[0], g.out[1] + .02, p), 1.6) : 0);
        g.el.style.opacity = o; g.el.style.transform = `translate3d(${(-look * 2.4).toFixed(2)}%,0,0) scale(${(z + Math.abs(look) * .055).toFixed(4)})`; g.imgs.forEach((im, i) => g.on[i] && mask(im, ready[im.src] ? ss(g.on[i][0], g.on[i][1], p) : 0, g.on[i][2])); S.cover = o >= 1;
      }
      let k = null; for (const c of [.47, .62, .77]) if (Math.abs(p - c) < .032) k = (p - c) / .032; cur.style.visibility = k === null || calm ? 'hidden' : 'visible'; if (k !== null) cur.style.opacity = (.9 * (1 - ss(0, 1, Math.abs(k)))).toFixed(3);
      const t = TXT.find(t => p >= t[0] && p <= t[1])?.[2] || null; if (t !== txt) { txt = t; if (t) line.textContent = t; line.classList.toggle('on', !!t); }
      const r = NAME.find(t => p >= t[0] && p <= t[1])?.[2] ?? null; if (r !== nm) { nm = r; const e = $('#room'); e.classList.toggle('on', r !== null); if (r !== null) { e.children[0].textContent = SV.ROOMS[r][0]; e.children[1].textContent = SV.ROOMS[r][5]; } }
      document.body.classList.toggle('moved', p > .008 && p < .99); $('#bar').style.transform = `scaleX(${p.toFixed(4)})`; return hr;
    }
  };
};

SV.film = function (T, X) { // [moment, position, turn, tilt, lens, hour]
  const { S, cam, L } = X, { ss } = SV.ease, PI = Math.PI, at = L(4), O = (p, th, ph, r, ty, fov, h) => ({ p, o: [th, ph, r, ty], v: [fov, h] }), I = (p, x, y, z, yaw, pit, fov, h) => ({ p, i: [x, y, z], a: [yaw, pit], v: [fov, h] });
  const R = [I(0, 9.15, 1.53, -2.1, 3.36, -.03, 58, 17.95), I(.4, 9.1, 1.52, -1.7, 3.46, 0, 54, 18.4), I(.54, 9.6, 2.3, 1.6, 3.75, -.03, 54, 18.65), I(.7, 14, 4.5, 17, 4.75, -.07, 50, 18.95), O(.87, -.2, .06, 54, 13, 44, 19.25), O(1, -.5, .05, 70, 13.5, 42, 19.45)], E = new T.Euler();
  function curve(P, Y) { const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (P[i + 1] - P[i]); m[0] = m[n - 1] = 0; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = P[i] - P[i - 1], b = P[i + 1] - P[i], w = 2 * b + a, v = b + 2 * a; m[i] = (w + v) / (w / d[i - 1] + v / d[i]); } } return p => { let i = 0; while (i < n - 2 && p > P[i + 1]) i++; const h = P[i + 1] - P[i], t = Math.min(1, Math.max(0, (p - P[i]) / h)), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; }; }
  let f = null; function build() { const tall = Math.min(2.6, Math.max(1, 1.3 / cam.aspect)), far = 1 + (tall - 1) * .52, asp = cam.aspect < .8, K = R.map(k => { if (k.o) { let [th, ph, r, ty] = k.o; r *= far; return [Math.sin(th) * Math.cos(ph) * r, ty + Math.sin(ph) * r, Math.cos(th) * Math.cos(ph) * r, th + 2 * PI, -ph, ...k.v]; } const w = at(...k.i); return [w.x, w.y, w.z, ...k.a, asp ? Math.min(82, k.v[0] + 15) : k.v[0], k.v[1]]; }), P = R.map(k => k.p); f = K[0].map((_, c) => curve(P, K.map(q => q[c]))); }
  build(); addEventListener('resize', build);
  return { inside: t => t < .5, set(t) { const q = f.map(g => g(t)); cam.position.set(q[0], q[1], q[2]); cam.quaternion.setFromEuler(E.set(q[4], q[3], 0, 'YXZ')); cam.fov = q[5]; cam.updateProjectionMatrix(); S.fog = 1; const e = ss(17.1, 18.5, q[6]); S.room = [e, e, e * .8, e * .6]; return q[6]; } };
};
// when the sun goes down at Suvidha on a given day (within a couple of minutes)
SV.sunset = function (d) { const la = 18.4863 * Math.PI / 180, lo = 73.8503, n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (n - 81) / 364, eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), de = 23.45 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365), H = Math.acos((Math.sin(-.833 * Math.PI / 180) - Math.sin(la) * Math.sin(de)) / (Math.cos(la) * Math.cos(de))) * 180 / Math.PI, m = Math.round(720 - 4 * lo - eq + 330 + 4 * H); return `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} pm`; };
