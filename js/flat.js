/* The home: Flat 3, the 3 BHK at the front corner, 1,118 sq ft carpet, traced from the brochure's floor plan.
   Its shape, materials and traced light arrive ready-made in js/home.js; tools/home rebuilds that file.
   Metres. x: 0 (north wall, 9 m road) to 13.25. z: 0 (west front, 21 m road) back to -8.95. */
window.SV = window.SV || {};
SV.H = 2.9;
SV.ROOMS = [         // name, x0, z0, x1, z1, size printed in the brochure
  ['Sit-out', 7.6, .1, 10.77, -2.42, `10'0" × 6'9"`], ['Living', 7.6, -2.42, 10.77, -7.95, `10'0" × 17'9"`], ['Kitchen and dining', 10.77, 0, 13.25, -6.21, `8'0" × 19'2"`], ['Utility', 10.77, -6.21, 12.72, -7.95, `6'0" × 5'3"`],
  ['Bedroom', 0, 0, 4.42, -3.87, `13'6" × 11'6"`], ['Bedroom', 3.39, -3.87, 4.42, -5.36, `13'6" × 11'6"`], ['Bedroom', 4.42, 0, 7.58, -3.87, `10'0" × 11'6"`], ['Toilet', .84, -3.87, 3.39, -5.36, `8'0" × 4'6"`],
  ['Passage', 4.42, -3.87, 7.6, -5.36, ''], ['Passage', 5.92, -5.36, 7.6, -5.81, ''], ['Bedroom', 0, -5.36, 4.42, -8.95, `13'6" × 11'4"`], ['Bedroom', 4.42, -5.36, 5.92, -6.36, `13'6" × 11'4"`],
  ['Toilet', 4.42, -6.36, 5.92, -8.95, `4'6" × 8'0"`], ['Toilet', 5.92, -5.81, 7.6, -7.95, `5'0" × 6'9"`]];

SV.loadHome = function () { const h = SV.HOME, im = {}, get = (k, u) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(im[k] = i); i.onerror = j; i.src = u; }); return Promise.all([...Object.entries(h.tex).map(([k, v]) => get(k, v[1])), ...['A', 'B'].flatMap(a => [get('lm' + a, h.lm[a]), get('ch' + a, h.ch[a])])]).then(() => { h.img = im; }); };

SV.buildFlat = function (T, U) {
  const D = SV.HOME, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), meshes = [], hot = [], bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), bin = bytes(D.bin).buffer, solid = bytes(D.solid), raw = bytes(D.raw);
  const bit = (b, x, z) => { const i = Math.floor((x + .15) / D.g), j = Math.floor((.15 - z) / D.g); if (i < 0 || j < 0 || i >= D.gx || j >= D.gy) return true; const k = j * D.gx + i; return !!(b[k >> 3] >> (7 - (k & 7)) & 1); };
  const moving = {}, part = (d, x, z) => { if (moving[d]) return moving[d]; const g = new T.Group(); g.position.set(x, 0, z); root.add(g); return moving[d] = g; };
  for (const q of D.geo) {
    const n = q.n, p = new Uint16Array(bin, q.p, n * 4), nn = new Int8Array(bin, q.q, n * 4), u = new Uint16Array(bin, q.u, n * 2), ix = q.w ? new Uint32Array(bin, q.x, q.i) : new Uint16Array(bin, q.x, q.i), P = new Float32Array(n * 3), uv = new Float32Array(n * 2), s = D.span / 65535, sz = D.tex[q.m]?.[0] || 1;
    let door = q.d.startsWith('door:') && D.doors.find(d => d.id == q.d.slice(5)), hx = door ? door.x : 0, hz = door ? -door.y : 0;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3] = p[i * 4] * s + D.lo[0], y = P[i * 3 + 1] = p[i * 4 + 1] * s + D.lo[1], z = P[i * 3 + 2] = p[i * 4 + 2] * s + D.lo[2] - 10, ax = Math.abs(nn[i * 4]), ay = Math.abs(nn[i * 4 + 1]), az = Math.abs(nn[i * 4 + 2]);
      // each surface gets its material in real size: floors from above, walls from the side
      if (ay >= ax && ay >= az) { uv[i * 2] = x / sz; uv[i * 2 + 1] = -z / sz; } else { uv[i * 2] = (ax > az ? -z - 2.9 : x) / sz; uv[i * 2 + 1] = y / sz; }
      if (door) { P[i * 3] -= hx; P[i * 3 + 2] -= hz; }
    }
    const g = new T.BufferGeometry(), N = new Int8Array(n * 3); for (let i = 0; i < n; i++) { N[i * 3] = nn[i * 4]; N[i * 3 + 1] = nn[i * 4 + 1]; N[i * 3 + 2] = nn[i * 4 + 2]; }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('luv', new T.BufferAttribute(new Uint16Array(u), 2, true)); g.setIndex(new T.BufferAttribute(ix, 1));
    const m = new T.Mesh(g, null); m.userData = { mat: q.m, atlas: q.a, dyn: q.d }; meshes.push(m); (q.d.startsWith('door') || q.d.startsWith('slide') ? part(q.d, hx, hz) : root).add(m);
    if (q.d == 'screen') { m.userData.mat = 'screen'; g.computeBoundingBox(); const b = g.boundingBox; const t = new Float32Array(n * 2); for (let i = 0; i < n; i++) { t[i * 2] = (P[i * 3 + 2] - b.min.z) / (b.max.z - b.min.z); t[i * 2 + 1] = (P[i * 3 + 1] - b.min.y) / (b.max.y - b.min.y); } g.setAttribute('uv1', new T.BufferAttribute(t, 2)); }
  }
  /* doors open as you walk up and then stay open; the balcony glass opens and shuts with you */
  for (const d of D.doors) hot.push({ id: d.id, type: 'door', g: moving['door:' + d.id], a: d.ang, v: 0, to: 0, at: V(d.x + Math.cos(d.base) * d.w / 2, 1.1, -(d.y + Math.sin(d.base) * d.w / 2)) });
  hot.push({ id: 'living', type: 'slide', parts: [{ g: moving['slide:L'], dx: -.47 }, { g: moving['slide:R'], dx: .47 }], v: 0, to: 0, at: V(9.175, 1.3, -2.42) });
  const lamp = (id, c, label, x, y, z, w, h, d) => hot.push({ id, type: 'lamp', circuit: c, label, at: V(x, y, z), size: V(w, h, d) });
  lamp('l0', 0, 'Living lights', 7.7, 1.62, -3.14, .16, 1.05, 1.05); lamp('l0b', 0, 'Living lights', 9.12, .24, -5.3, .46, .5, .46); lamp('l1', 1, 'Dining lights', 12.02, 1.88, -1.62, .3, .3, 1.6); lamp('l1b', 1, 'Kitchen lights', 13.1, 1.62, -4.6, .4, .24, 2.8);
  lamp('l2', 2, 'Bedroom lights', .07, .95, -1.62, .2, 1.3, 2.4); lamp('l2b', 2, 'Bedroom lights', 7.43, .95, -1.72, .2, 1.3, 2.4); lamp('l3', 3, 'Bedroom lights', 2.2, .95, -8.77, 2.4, 1.3, .2);
  hot.push({ id: 'tv', type: 'tv', label: 'Screen', v: 0, to: 0, at: V(10.63, 1.51, -5.85), size: V(.14, 1.1, 1.9) });
  const walls = D.walls.map(([x0, y0, x1, y1, holes]) => { const X = Math.abs(x1 - x0) > Math.abs(y1 - y0); return { x0, z0: -y0, x1, z1: -y1, holes: X ? holes : holes.map(h => [-h[1], -h[0], h[2], h[3]]).reverse() }; });
  return { root, meshes, hot, walls, moving, free: (x, z) => !bit(solid, x, z), wall: (x, z) => bit(raw, x, z) };
};
