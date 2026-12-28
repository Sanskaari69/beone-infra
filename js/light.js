/* Light inside the home. Three layers were traced ahead of time for every surface: sky, bounced sun, and lamps.
   They are mixed live, so any hour and any switch is instant. The direct sun and its shadows are live too. */
window.SV = window.SV || {};
SV.materials = function (T, tx) {
  const D = SV.HOME, V3 = () => ({ value: new T.Vector3() }), vec = a => new T.Vector3(...a);
  const tex = (im, o = {}) => { const t = new T.Texture(im); t.colorSpace = o.lin ? T.NoColorSpace : T.SRGBColorSpace; if (o.map) { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = tx.aniso || 8; } else { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } t.needsUpdate = true; return t; };
  const img = {}; for (const k in D.tex) img[k] = tex(D.img[k], { map: 1 }); const LM = {}; for (const a of ['A', 'B']) LM[a] = { l: { value: tex(D.img['lm' + a], { lin: 1 }) }, c: { value: tex(D.img['ch' + a], { lin: 1 }) } };
  const circ = new T.DataTexture(Uint8Array.from(atob(D.circ), c => c.charCodeAt(0)), D.gx, D.gy, T.RGBAFormat); circ.minFilter = circ.magFilter = T.LinearFilter; circ.needsUpdate = true;
  const L = SV.lit = { u: { uSc: { value: vec(D.sc) }, uSky: V3(), uSunC: V3(), uLmp: V3(), uRm: { value: new T.Vector4(0, 0, 0, 0) }, uCirc: { value: circ }, uInv: { value: new T.Matrix4() }, uB0: V3(), uB1: V3(), uBp: V3(), uRef: { value: null }, uRefM: { value: new T.Matrix4() }, uRefK: { value: 0 }, uGloss: { value: 1 } }, tint: D.tint.map(vec), size: [D.gx * D.g, D.gy * D.g] };
  const BOX = T.ShaderChunk.envmap_physical_pars_fragment.replace(/reflectVec = inverseTransformDirection\( reflectVec, viewMatrix \);/, `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
      #ifdef BOXP
        { vec3 a=(uB1-vWp)/reflectVec, b=(uB0-vWp)/reflectVec, f=max(a,b); float k=min(min(f.x,f.y),f.z); if(k>0.) reflectVec = vWp+reflectVec*k-uBp; }
      #endif`);
  function hook(m, o) {
    m.defines = { ...m.defines, ...(o.box ? { BOXP: 1 } : {}), ...(o.mirror ? { MIRROR: 1 } : {}), ...(o.glow ? { GLOW: 1 } : {}) };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, L.u, { uLA: LM[o.a].l, uLC: LM[o.a].c });
      s.vertexShader = 'attribute vec2 luv; varying vec2 vLuv; varying vec3 vWp;' + (o.mirror ? 'uniform mat4 uRefM; varying vec4 vRef;' : '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vLuv = luv; vWp = (modelMatrix*vec4(position,1.)).xyz;${o.mirror ? ' vRef = uRefM*vec4(vWp,1.);' : ''}`);
      s.fragmentShader = `varying vec2 vLuv; varying vec3 vWp; uniform sampler2D uLA,uLC,uCirc; uniform vec3 uSc,uSky,uSunC,uLmp,uB0,uB1,uBp; uniform vec4 uRm; uniform mat4 uInv; uniform float uGloss;${o.mirror ? 'varying vec4 vRef; uniform sampler2D uRef; uniform float uRefK;' : ''}
        float lampAt(){ vec2 p=(uInv*vec4(vWp,1.)).xz*vec2(1.,-1.); return dot(texture2D(uCirc,(p+.15)/vec2(${L.size.map(x => x.toFixed(3)).join(',')})),uRm); }\n` + s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', BOX).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float lampK = lampAt();
        #ifdef GLOW
          totalEmissiveRadiance *= .05+lampK;
        #endif`).replace('#include <lights_fragment_maps>', `
        vec3 lmY = texture2D(uLA,vLuv).rgb; lmY *= lmY*uSc; vec3 bk = texture2D(uLC,vLuv).rgb*2.*(lmY.r*uSky + lmY.g*uSunC + lmY.b*uLmp*lampK)*PI;
        #if defined( RE_IndirectDiffuse )
          irradiance = bk; iblIrradiance = vec3(0.);
        #endif
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
          #ifndef BOXP
            radiance *= clamp(dot(bk,vec3(.33))*.9+.05,0.,1.);
          #endif
          #ifdef MIRROR
            radiance *= 1.-uRefK;
          #endif
        #endif`).replace('#include <opaque_fragment>', `
        #ifdef MIRROR
          { vec2 r=vRef.xy/vRef.w; vec2 w=vec2(.0016,.0026); float lod=1.1; vec3 c=textureLod(uRef,r,lod).rgb*.34+(textureLod(uRef,r+w,lod).rgb+textureLod(uRef,r-w,lod).rgb+textureLod(uRef,r+w*vec2(-1.,1.),lod).rgb+textureLod(uRef,r+w*vec2(1.,-1.),lod).rgb)*.165;
            float f=.1+.75*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.2); f*=uRefK*(.82+.18*diffuseColor.r); outgoingLight=outgoingLight*(1.-f*.75)+min(c,vec3(6.))*f; }
        #endif
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => JSON.stringify(m.defines) + o.a;
  }
  const make = (k, a) => {
    const S = (p, o = {}) => { const m = new T.MeshStandardMaterial({ roughness: .8, metalness: 0, ...p }); m.shadowSide = T.DoubleSide; hook(m, { a: a || 'A', ...o }); return m; }, cl = (k, b, r = 1) => S({ map: img[k], bumpMap: img[k], bumpScale: b, roughness: r });
    return ({
      floor: () => S({ map: img.floor, roughness: .16 }, { box: 1, mirror: 1 }), lime: () => S({ map: img.lime, bumpMap: img.lime, bumpScale: .5, roughness: .78 }), ceil: () => S({ color: '#f1eee8', roughness: .95 }), trav: () => S({ map: img.trav, roughness: .2 }, { box: 1 }), noir: () => S({ map: img.noir, roughness: .08 }, { box: 1 }),
      onyx: () => S({ map: img.onyx, emissiveMap: img.onyx, emissive: '#ffd9b0', emissiveIntensity: .8, roughness: .1 }, { box: 1, glow: 1 }), oakS: () => S({ map: img.oakS, bumpMap: img.oakS, bumpScale: .4, roughness: .36 }, { box: 1 }), oakH: () => S({ map: img.oakH, roughness: .36 }, { box: 1 }), deck: () => S({ map: img.deck, roughness: .6 }),
      boucle: () => cl('boucle', 2.2), velvet: () => cl('velvet', .5, .85), linen: () => cl('linen', .8), bedlin: () => cl('bedlin', .5), silk: () => cl('silk', .8, .9), sage: () => cl('sage', .5, .9), rust: () => cl('rust', .5, .9),
      led: () => S({ color: '#fff1dd', emissive: '#ffcf96', emissiveIntensity: 5 }, { glow: 1 }), glow: () => S({ color: '#fff1dd', emissive: '#ffd6a4', emissiveIntensity: 3 }, { glow: 1 }), bulb: () => S({ color: '#fff1dd', emissive: '#ffdcb0', emissiveIntensity: 7 }, { glow: 1 }),
      screen: () => S({ map: img.trav, roughness: .2, emissive: '#fff', emissiveMap: tx.tv, emissiveIntensity: 0 }, { box: 1 }), bronze: () => S({ color: '#8a6640', roughness: .28, metalness: 1 }, { box: 1 }), mirror: () => S({ color: '#e8e6e2', roughness: .02, metalness: 1 }, { box: 1 }), white: () => S({ color: '#f1ece4', roughness: .12 }, { box: 1 }), black: () => S({ color: '#1b1815', roughness: .35, metalness: .4 }, { box: 1 }),
      ceramic: () => S({ color: '#d3c6b2', roughness: .5 }), cup: () => S({ color: '#f1ece2', roughness: .2 }, { box: 1 }), terra: () => S({ color: '#a4694c', roughness: .7 }), book2: () => S({ color: '#cabda8' }), twig: () => S({ color: '#6b5038' }), leaf: () => S({ color: '#55713a', roughness: .5, side: T.DoubleSide }),
      sheer: () => S({ color: '#f6f1e7', roughness: 1, transparent: true, opacity: .56, side: T.DoubleSide, depthWrite: false }),
      glass: () => new T.MeshStandardMaterial({ color: '#dfeaea', roughness: .02, metalness: 0, transparent: true, opacity: .07, side: T.DoubleSide, depthWrite: false })
    }[k] || (() => { console.warn('no material', k); return S({}); }))();
  };
  tx.tv.channel = 1; const M = {}; M.of = (k, a) => M[k + a] ||= make(k, a); return M;
};
SV.dress = function (T, flat, M) {
  for (const m of flat.meshes) { const { mat: k, atlas: a } = m.userData, thin = ['glass', 'sheer', 'led', 'glow', 'bulb'].includes(k); m.material = M.of(k, a); m.castShadow = !thin && k != 'leaf'; m.receiveShadow = !['led', 'glow', 'bulb', 'glass', 'sheer'].includes(k); if (k == 'glass') m.renderOrder = 3; if (k == 'sheer') m.renderOrder = 2; if (k == 'floor') flat.floor = m; if (k == 'screen') M.tv = m.material; }
};
/* the polished floor: the room drawn once more, upside down */
SV.mirror = function (T, renderer, scene, flat, own) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 0 }), cam = new T.PerspectiveCamera(), n = new T.Vector3(0, 1, 0), p = new T.Vector3(), view = new T.Vector3(), tgt = new T.Vector3(), look = new T.Vector3(), rot = new T.Matrix4(), pl = new T.Plane(), cp = new T.Vector4(), q = new T.Vector4(), u = own || SV.lit.u, sz = new T.Vector2(); cam.layers.enableAll?.();
  return { rt, k: .5, draw(c) {
    renderer.getDrawingBufferSize(sz); const w = Math.max(64, sz.x * this.k | 0), h = Math.max(64, sz.y * this.k | 0); if (rt.width != w || rt.height != h) rt.setSize(w, h); const y = flat.root.matrix.elements[13]; p.set(c.position.x, y, c.position.z); if (c.position.y < y + .05) return; c.updateMatrixWorld();
    view.copy(c.position); view.y = 2 * y - view.y; rot.extractRotation(c.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot); cam.position.copy(view); cam.up.set(0, 1, 0).applyMatrix4(rot); cam.up.reflect(n); tgt.copy(look).reflect(n).add(view); cam.lookAt(tgt); cam.near = c.near; cam.far = c.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix);
    u.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, p).applyMatrix4(cam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = cam.projectionMatrix.elements; q.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1 - .002; e[14] = cp.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    flat.floor.visible = false; const k = u.uRefK.value, sh = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; const o = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(o); renderer.shadowMap.needsUpdate = sh; flat.floor.visible = true; u.uRef.value = rt.texture; u.uRefK.value = k;
  } };
};
