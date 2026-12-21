// Dasturiy saroy: kod oqayotgan ustunlar, jonli oynalar, markazda energiya yadrosi.
// setProgress(0..1) — kamera saroy tashqarisidan ustunlar orasidan yadrogacha uchadi.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createEmperor } from './emperor.js';
import { columnTexture, tickerTexture, panelTexture, glowTexture } from './textures.js';

const AM = 0xffcf13, TE = 0x3fb0bd;
const NOISE = `float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

export function createScene(canvas, { mobile = false } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  gl.setClearColor(0x05090b); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x071115, 0.021);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 160);
  const U = { t: { value: 0 }, surge: { value: 0 } };
  const T = new THREE.Group(); scene.add(T);
  const glow = glowTexture();

  // Osmon: tuman + yulduzlar
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t;varying vec3 p;${NOISE}void main(){vec3 d=normalize(p);float a=n3(d*vec3(3.,7.,3.)+t*.03)*.6+n3(d*vec3(8.,18.,8.)-t*.04)*.4;vec3 c=mix(vec3(.004,.011,.016),vec3(.03,.13,.16),smoothstep(.35,.85,a)*smoothstep(-.1,.35,d.y)*(1.-smoothstep(.3,1.,d.y)));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })));

  // Pol: neon to'r va yadrodan tarqaladigan to'lqin
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `uniform float t,surge;varying vec3 w;float g(vec2 p,float s){vec2 q=abs(fract(p/s-.5)-.5)/fwidth(p/s);return 1.-min(min(q.x,q.y),1.);}
    void main(){float d=length(w.xz-vec2(0.,-15.));float l=g(w.xz,1.2)*.35+g(w.xz,6.)*.5;float r=pow(.5+.5*sin(d*.55-t*2.2),18.);vec3 c=vec3(.05,.22,.26)*l+vec3(1.,.62,.05)*l*r*(1.5+surge*2.);c+=vec3(.9,.45,.04)*.34*exp(-d*.13)+vec3(.01,.02,.025);gl_FragColor=vec4(c*exp(-length(w.xz)*.03),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.2; scene.add(floor);

  // Ustunlar
  const map = columnTexture(), dark = new THREE.MeshBasicMaterial({ color: 0x0c1d22, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }), lineA = new THREE.LineBasicMaterial({ color: AM }), lineT = new THREE.LineBasicMaterial({ color: TE });
  const colGeo = new THREE.CylinderGeometry(0.56, 0.66, 8, 40, 1, true), capGeo = new THREE.BoxGeometry(1.75, 0.34, 1.75), capE = new THREE.EdgesGeometry(capGeo);
  const cols = [];
  const column = (x, z, k) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, map: { value: map }, k: { value: k }, hot: { value: 0 } },
      vertexShader: 'varying vec2 v;varying vec3 n,e;void main(){v=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=-normalize(q.xyz);gl_Position=projectionMatrix*q;}',
      fragmentShader: `uniform sampler2D map;uniform float t,k,hot,surge;varying vec2 v;varying vec3 n,e;void main(){vec3 c=texture2D(map,vec2(v.x*2.+k*.37,v.y*1.9+t*(.035+.012*fract(k*1.7))+k*.21)).rgb;
      float fl=.55+.45*abs(sin(v.x*62.8318));float fr=pow(1.-abs(dot(n,e)),2.);float sc=smoothstep(.06,0.,abs(fract(v.y-t*.13-k*.19)-.5));
      vec3 o=vec3(.012,.035,.042)*fl+c*(.62+.9*sc+hot)+mix(vec3(.05,.3,.34),vec3(1.,.5,.04),step(0.,n.x*sign(k-2.5)))*fr*.75+vec3(1.,.6,.06)*sc*.09;gl_FragColor=vec4(o*(1.+surge*.5),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const c = new THREE.Mesh(colGeo, m); c.position.y = 4; g.add(c);
    [0.02, 8.1].forEach(y => { const b = new THREE.Mesh(capGeo, dark), l = new THREE.LineSegments(capE, y > 1 ? lineA : lineT); b.position.y = l.position.y = y; g.add(b, l); });
    T.add(g); cols.push({ g, m });
  };
  [-7.5, -4.7, -1.9, 1.9, 4.7, 7.5].forEach((x, i) => column(x, 0, i));
  for (let r = 1; r < 5; r++) [-7.5, -4.4, 4.4, 7.5].forEach((x, i) => column(x, -r * 4.4, i < 2 ? i + r * 0.31 : i + 2 + r * 0.31));

  // Zinapoya, to'sin va peshtoq
  const box = (w, h, d, x, y, z, line) => { const G = new THREE.BoxGeometry(w, h, d), b = new THREE.Mesh(G, dark), l = new THREE.LineSegments(new THREE.EdgesGeometry(G), line); b.position.set(x, y, z); l.position.copy(b.position); T.add(b, l); return b; };
  box(18, 0.36, 24, 0, -0.34, -9.6, lineT); box(19.4, 0.36, 25.4, 0, -0.7, -9.6, lineT); box(20.8, 0.3, 26.8, 0, -1.03, -9.6, lineA);
  box(17.4, 1, 1.8, 0, 8.78, 0, lineA); [-7.5, 7.5].forEach(x => box(1.6, 0.8, 18, x, 8.68, -9.4, lineT));
  const tick = tickerTexture(); tick.repeat.x = 1.05;
  const tk = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 0.72), new THREE.MeshBasicMaterial({ map: tick, color: 0xffffff })); tk.position.set(0, 8.78, 0.92); T.add(tk);
  const tri = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath(); return s; };
  const pg = new THREE.ExtrudeGeometry(tri(9.5, 3.5), { depth: 1.8, bevelEnabled: false }), ped = new THREE.Mesh(pg, dark), pl = new THREE.LineSegments(new THREE.EdgesGeometry(pg), lineA);
  ped.position.set(0, 9.34, -0.9); pl.position.copy(ped.position); T.add(ped, pl);
  const inn = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-7.4, 0.35], [7.4, 0.35], [0, 3.05]].map(([x, y]) => new THREE.Vector3(x, y + 9.34, 0.93))), lineT); T.add(inn);
  const logoM = new THREE.MeshBasicMaterial({ color: AM, transparent: true, opacity: 0 }), logo = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.8), logoM); logo.position.set(0, 10.72, 0.96); T.add(logo);
  const im = new Image(); im.onload = () => { // niqob shakli oqqa bo'yaladi, rangni material beradi
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    logoM.map = new THREE.CanvasTexture(c); logoM.opacity = 1; logoM.needsUpdate = true;
  }; im.src = '/logo-mask.png';

  // Yadro
  const core = new THREE.Group(); core.position.set(0, 5.6, -21); core.scale.setScalar(1.25); T.add(core);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 24), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform float t,surge;varying float f;varying vec3 n,e;${NOISE}void main(){f=n3(normal*2.6+t*.55);vec3 p=position+normal*(f-.5)*(.55+surge*.6);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);e=-normalize(q.xyz);gl_Position=projectionMatrix*q;}`,
    fragmentShader: 'varying float f;varying vec3 n,e;void main(){float r=pow(1.-abs(dot(n,e)),1.6);vec3 c=mix(vec3(.55,.16,.01),vec3(1.,.68,.09),smoothstep(.25,.75,f));gl_FragColor=vec4(c*(.6+r*1.3),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); core.add(ball);
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.2, 1)), new THREE.LineBasicMaterial({ color: TE, transparent: true, opacity: 0.75 })); core.add(cage);
  const rings = [2.8, 3.3, 3.9].map((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 140, Math.PI * (1.4 + i * 0.2)), new THREE.MeshBasicMaterial({ color: i % 2 ? TE : AM })); m.rotation.set(1.1 + i * 0.5, i, 0); core.add(m); return m; });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffa51a, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(15); core.add(halo);

  // Taxt supasi, imperator va yorug'lik
  box(8.4, 0.4, 7.6, 0, 0.04, -15.2, lineT); box(7.4, 0.4, 6.8, 0, 0.44, -15.2, lineT); box(6.4, 0.36, 6, 0, 0.82, -15.2, lineA);
  const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.42; pm.dispose();
  const emperor = createEmperor({ wordMap: map, logoMap: null }); emperor.group.position.set(0, 1, -16.2); T.add(emperor.group);
  const lamp = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); T.add(l); };
  lamp(0xffe2b4, 24, 16, 1.8, 7.6, -10.6); lamp(0x3fc6d6, 26, 14, -4.2, 5.4, -14.4); lamp(0xff9a20, 20, 12, 3.6, 6.6, -18);

  // Jonli oynalar
  const P = [['post', -11.8, 5.6, 4.5, 0.42, 5.2], ['funnel', 11.9, 6, 4, -0.42, 5.2], ['chart', -13.5, 11, -2, 0.35, 4.4], ['bot', 13.4, 11.3, -2, -0.35, 4.4], ['plan', -12.3, 1.4, 7, 0.5, 3.4], ['post', 12.2, 1.6, 7, -0.5, 3.4], ['crm', -2.9, 5.7, -8.5, 0.62, 2.5], ['chart', 2.9, 5.7, -8.5, -0.62, 2.5], ['bot', -2.9, 2.6, -11.5, 0.6, 2.3], ['plan', 2.9, 2.6, -11.5, -0.6, 2.3]];
  const kinds = {}; const panels = P.map(([k, x, y, z, ry, w], i) => {
    const tx = (kinds[k] ||= panelTexture(k)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.75), new THREE.MeshBasicMaterial({ map: tx.t, transparent: true, side: THREE.DoubleSide, color: 0xcfcfcf }));
    m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return { m, y, ry, i };
  });
  const kindList = Object.values(kinds);

  // Zarralar
  const N = mobile ? 700 : 2200, pos = new Float32Array(N * 3), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = Math.random() * 28 - 1; pos[i * 3 + 2] = 20 - Math.random() * 60; sd[i] = Math.random(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('s', new THREE.BufferAttribute(sd, 1));
  scene.add(new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float s;uniform float t;varying float a;varying float k;void main(){vec3 p=position;p.y=mod(p.y+t*(.25+s*.8),28.)-1.;p.x+=sin(t*.4+s*40.)*.5;vec4 q=modelViewMatrix*vec4(p,1.);a=max(0.,.4+.6*sin(t*2.+s*60.));k=s;gl_PointSize=min(14.,(1.5+s*3.)*28./max(.5,-q.z));gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying float a,k;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.25,.8,.88),vec3(1.,.75,.15),step(.62,k))*(1.-d*2.)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })));

  // Oynalardan yadroga oqadigan ma'lumot paketlari
  const curves = panels.slice(0, 6).map(({ m }) => new THREE.QuadraticBezierCurve3(m.position.clone(), new THREE.Vector3(m.position.x * 0.15, 6.2, 3), new THREE.Vector3(0, 5.4, -16.4)));
  curves.forEach((c, i) => scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(60)), new THREE.LineBasicMaterial({ color: i % 2 ? TE : AM, transparent: true, opacity: 0.22 }))));
  const packs = curves.flatMap((c, i) => [0, 1, 2].map(j => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: i % 2 ? 0x7fe9f3 : AM, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(s); return { s, c, o: j / 3 + i * 0.13 }; }));

  let composer = null, bloom = null;
  if (!mobile) { composer = new EffectComposer(gl); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.55, 0.42); composer.addPass(bloom); composer.addPass(new OutputPass()); }

  // Kamera yo'li
  const path = new THREE.CatmullRomCurve3([[0, 4.6, 27], [2.6, 3.6, 17], [0.5, 3.4, 7], [0, 4.6, -2], [1.6, 4.6, -7.6], [0.3, 4.6, -8.2]].map(a => new THREE.Vector3(...a)));
  const look = new THREE.CatmullRomCurve3([[0, 6, 0], [0, 5.6, 0], [0, 4.7, -8], [0, 4.5, -16], [0, 4.1, -16], [0, 4.2, -16]].map(a => new THREE.Vector3(...a)));
  let vw = 1, vh = 1, turn = 0, q = 1, slow = 0, seen = 0, target = 0, p = 0, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, last = 0, acc = 0, surge = 0; const v = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);

  function render(dt) {
    U.t.value += dt; const t = U.t.value; p += (target - p) * Math.min(1, dt * 5); mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
    surge = Math.max(0, surge - dt * 0.9); U.surge.value = surge;
    path.getPoint(p, cam.position); look.getPoint(p, v); const amp = 1 - p * 0.7; cam.position.x += mx * 1.9 * amp; cam.position.y += -my * 0.9 * amp + Math.sin(t * 0.5) * 0.07; cam.lookAt(v);
    // yakunda matnga joy: imperator kengda o'ngga, telefonda yuqoriga suriladi
    const k = THREE.MathUtils.smoothstep(p, 0.84, 0.98); if (k > 0) cam.setViewOffset(vw, vh, vw > vh * 1.15 ? -vw * 0.19 * k : 0, vw > vh * 1.15 ? 0 : vh * 0.17 * k, vw, vh); else if (cam.view?.enabled) cam.clearViewOffset();
    if (bloom) { const q = THREE.MathUtils.smoothstep(p, 0.3, 0.6); bloom.strength = 0.55 - 0.33 * q; bloom.threshold = 0.42 + 0.5 * q; bloom.radius = 0.55 - 0.2 * q; } // taxt yonida nur kamayadi — yuz aniq ko'rinadi
    if (p > 0.38) emperor.update(t, dt, mx, my); cam.rotation.z += mx * -0.012;
    tick.offset.x = t * 0.03; core.rotation.y = t * 0.15; cage.rotation.set(t * 0.2, t * 0.32, 0); rings.forEach((r, i) => { r.rotation.z = t * (0.5 + i * 0.22) * (i % 2 ? -1 : 1); r.rotation.x += dt * 0.12; }); halo.scale.setScalar(14 + Math.sin(t * 1.8) * 0.8 + surge * 9);
    panels.forEach(({ m, y, ry, i }) => { m.position.y = y + Math.sin(t * 0.7 + i * 1.4) * 0.22; m.rotation.y = ry + Math.sin(t * 0.45 + i) * 0.07; });
    packs.forEach(k => { const q = (t * 0.16 + k.o) % 1; k.c.getPoint(q * q * 0.6 + q * 0.4, k.s.position); k.s.scale.setScalar((0.35 + 0.45 * Math.sin(q * Math.PI)) * Math.min(1, k.s.position.distanceTo(cam.position) / 12) ** 2); });
    ray.setFromCamera(ndc, cam); const near = ray.ray; cols.forEach(({ g, m }) => { v.set(g.position.x, 4, g.position.z); const on = near.distanceToPoint(v) < 2.2 ? 1 : 0; m.uniforms.hot.value += (on - m.uniforms.hot.value) * Math.min(1, dt * 6); });
    acc += dt; if (acc > (mobile ? 0.06 : 0.03)) { acc = 0; kindList[turn++ % kindList.length].draw(t + 3); } // har safar bitta oyna chiziladi
    if (composer) composer.render(); else gl.render(scene, cam);
  }
  // Kadr sekinlashsa aniqlik bosqichma-bosqich pasayadi, oxirida nur effekti o'chadi
  const size = () => { const r = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5) * q; gl.setPixelRatio(r); gl.setSize(vw, vh, false); composer?.setPixelRatio(r); composer?.setSize(vw, vh); bloom?.setSize(vw * r * 0.5, vh * r * 0.5); };
  const adapt = ms => { if (ms > 200) return; seen++; if (ms > 23) slow++; if (seen >= 45) { if (slow > 22 && q > 0.5) { q *= 0.78; if (q < 0.65 && bloom) bloom.enabled = false; size(); } seen = slow = 0; } };
  const loop = now => { raf = requestAnimationFrame(loop); adapt(now - last); render(Math.min(0.05, (now - last) / 1000)); last = now; };
  return {
    setProgress: x => { target = x; },
    setPointer: (x, y) => { tx = x; ty = y; ndc.set(x, -y); },
    pulse: () => { surge = 1; },
    ready: false,
    // Shader va teksturalarni oldindan tayyorlash: keyin uchish paytida to'xtash bo'lmaydi
    async warm() {
      const culled = []; scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
      if (composer) gl.setRenderTarget(composer.renderTarget1); const c = gl.compileAsync(scene, cam); gl.setRenderTarget(null); await c;
      render(0.0001); await new Promise(r => requestAnimationFrame(r)); emperor.update(0, 0.01); render(0.0001);
      culled.forEach(o => { o.frustumCulled = true; }); this.ready = true;
    },
    resize(w, h) { vw = w; vh = h; size(); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 74 : w / h < 1.3 ? 62 : 50; cam.updateProjectionMatrix(); },
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    still(x, t = 4) { target = p = x; emperor.update(t, 0.0001);  U.t.value = t; kindList.forEach(k => k.draw(t + 5)); render(0.0001); },
    dispose() { this.stop(); scene.traverse(o => {  o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); }); env.dispose(); composer?.dispose(); gl.dispose(); },
  };
}
