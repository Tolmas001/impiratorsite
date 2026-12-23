// Imperator Suinin (portret asosida): tepada soch tuguni, uzun qora soqol, mo'yna va magatama marjon. Taxtda hassa bilan o'tiradi: nafas oladi, ko'zini qisadi, salom beradi, o'ylanib soqolini silaydi, mehmonni taklif qiladi
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
// Oq libosdagi oltinrang bulut naqshi (portretdagidek)
const cloudTex = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ede5d3'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#a8843e'; x.lineWidth = 3; x.lineCap = 'round';
  const cloud = (cx, cy, r) => { x.beginPath(); x.arc(cx - r, cy, r * 0.7, Math.PI * 0.9, Math.PI * 2.05); x.arc(cx + r * 0.2, cy - r * 0.3, r, Math.PI * 1.05, Math.PI * 1.95); x.arc(cx + r * 1.3, cy, r * 0.6, Math.PI * 1.1, Math.PI * 2.3); x.stroke();
    x.beginPath(); x.arc(cx + r * 1.4, cy + r * 0.1, r * 0.25, 0, Math.PI * 1.6); x.stroke(); x.beginPath(); x.moveTo(cx - r * 1.8, cy + r * 0.3); x.lineTo(cx + r * 2, cy + r * 0.3); x.stroke(); };
  [[60, 60, 18], [190, 110, 22], [90, 190, 16], [215, 225, 14], [24, 140, 12]].forEach(a => cloud(...a));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function createEmperor({ wordMap, logoMap }) {
  const G = new THREE.Group();
  const std = (color, roughness, metalness, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const gold = std(0xf2b01e, 0.26, 1), dark = std(0x0b1c21, 0.45, 0.5), skin = std(0xd9a983, 0.62, 0), hair = std(0x16110e, 0.62, 0.05), fur = std(0x574a3e, 1, 0), eye = std(0x0a0c0e, 0.15, 0);
  const velvet = std(0x7a1020, 0.72, 0.05, { emissive: 0x2a0308 }), robe = std(0xffffff, 0.8, 0, { map: cloudTex() }), gem = std(0x5fd0db, 0.1, 0.2, { emissive: 0x2aa7b5, emissiveIntensity: 1.1 }), jade = std(0x3f9e72, 0.2, 0.1, { emissive: 0x0d3322 });
  const add = (p, geo, mat, x = 0, y = 0, z = 0, s = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); p.add(m); return m; };
  const Sph = new THREE.SphereGeometry(1, 28, 20), Cyl = new THREE.CylinderGeometry(1, 1, 1, 24), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
  // ikki nuqta orasidagi a'zo
  const limb = (p, mat, r1, r2) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1, 20), mat); p.add(m); return (a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }; };

  // Taxt
  const arch = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.quadraticCurveTo(w * 0.75, h + r * 0.45, 0, h + r); s.quadraticCurveTo(-w * 0.75, h + r * 0.45, -w, h); s.closePath(); return s; };
  const ext = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 16 });
  add(G, ext(arch(1.42, 4.5, 0.95), 0.2), gold, 0, 0.1, -1.25); add(G, ext(arch(1.2, 3.2, 0.78), 0.06), velvet, 0, 1.4, -1.02);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) add(G, Sph, gold, -0.84 + (r % 2 ? 0.28 : 0) + i * 0.56, 2.7 + r * 0.55, -0.92, 0.045);
  [-1.42, 1.42].forEach(x => { add(G, Cyl, gold, x, 2.75, -1.12, [0.13, 5.3, 0.13]); [1.2, 3.2, 5.2].forEach(y => add(G, new THREE.TorusGeometry(0.15, 0.045, 8, 24), gold, x, y, -1.12).rotateX(Math.PI / 2)); add(G, Sph, gold, x, 5.55, -1.12, 0.24); add(G, new THREE.ConeGeometry(0.1, 0.42, 16), gold, x, 5.95, -1.12);
    add(G, box(0.36, 0.2, 1.9), gold, x * 0.88, 2.42, -0.2); add(G, box(0.28, 0.07, 1.5), velvet, x * 0.88, 2.55, -0.25); add(G, Sph, gold, x * 0.88, 2.44, 0.8, 0.23); add(G, Cyl, gold, x * 0.88, 1.2, 0.68, [0.12, 2.3, 0.12]); });
  add(G, box(2.5, 1.35, 1.9), dark, 0, 0.7, -0.25); add(G, box(2.6, 0.09, 2), gold, 0, 1.36, -0.25); add(G, box(2.2, 0.2, 1.75), velvet, 0, 1.48, -0.2);
  if (logoMap) add(G, new THREE.PlaneGeometry(0.85, 0.9), new THREE.MeshBasicMaterial({ map: logoMap, color: 0xffcf13, transparent: true }), 0, 5.02, -0.9);

  // Tana — nafas oladi va yurishda oldinga egiladi
  const body = new THREE.Group(); body.position.set(0, 1.6, -0.25); G.add(body);
  add(body, lathe([[0, 0], [0.78, 0.02], [0.8, 0.3], [0.7, 0.85], [0.76, 1.25], [0.72, 1.5], [0.45, 1.72], [0.2, 1.8], [0, 1.8]]), robe, 0, 0, 0, [1, 1, 0.72]);
  add(body, new THREE.TorusGeometry(0.74, 0.07, 10, 40), velvet, 0, 0.72, 0, [1, 0.74, 1.3]).rotateX(Math.PI / 2);
  [-1, 1].forEach(s => limb(body, velvet, 0.032, 0.032)(V(s * 0.4, 1.42, 0.47), V(s * -0.06, 0.78, 0.55))); // kesishgan yoqa
  // yelkadagi paxmoq mo'yna
  [-1, 1].forEach(s => { for (let i = 0; i < 46; i++) { const u = rnd(i + s * 50), w = rnd(i + s * 50 + 300); add(body, Sph, fur, s * (0.28 + u * 0.72), 1.78 - u * 0.2 + (rnd(i + 120) - 0.5) * 0.12, -0.3 + w * 0.5, 0.09 + rnd(i + s * 9 + 40) * 0.06); } });
  for (let i = 0; i < 24; i++) add(body, Sph, fur, (rnd(i + 500) - 0.5) * 0.8, 1.7 + rnd(i + 520) * 0.14, -0.28 - rnd(i + 540) * 0.12, 0.08 + rnd(i + 560) * 0.05); // ensa
  // magatama marjon va ko'krakdagi halqa
  const chain = new THREE.CatmullRomCurve3([V(-0.52, 1.5, 0.44), V(-0.3, 1.2, 0.64), V(0, 1.06, 0.7), V(0.3, 1.2, 0.64), V(0.52, 1.5, 0.44)]); add(body, new THREE.TubeGeometry(chain, 40, 0.014, 6), gold);
  for (let i = 0; i <= 10; i++) { const q = chain.getPoint(i / 10); if (i % 2) add(body, Sph, gold, q.x, q.y, q.z + 0.01, 0.03); else { const m = new THREE.Group(); m.position.copy(q); m.position.z += 0.02; m.rotation.z = (i / 10 - 0.5) * 1.6; body.add(m); add(m, Sph, jade, 0, 0, 0, 0.052); add(m, new THREE.TorusGeometry(0.04, 0.026, 8, 16, Math.PI), jade, 0.0, -0.035, 0, 1).rotation.z = Math.PI * 0.6; } }
  add(body, new THREE.TorusGeometry(0.1, 0.026, 10, 32), gold, 0, 0.95, 0.68); add(body, Sph, jade, 0, 0.95, 0.68, [0.07, 0.07, 0.03]);
  add(body, Sph, gold, 0, 0.8, 0.68, 0.032); [-1, 0, 1].forEach(k => add(body, Sph, gold, k * 0.05, 0.72 - Math.abs(k) * -0.02, 0.68, 0.036)); add(body, new THREE.ConeGeometry(0.03, 0.12, 10), gold, 0, 0.63, 0.68).rotation.x = Math.PI;
  // yelkadan tushgan to'n
  [-1, 1].forEach(s => { const c = add(body, lathe([[0.3, 0], [0.62, 0.05], [0.5, 0.9], [0.32, 1.62], [0.1, 1.75]], 24), velvet, s * 0.72, -0.12, -0.16, [0.72, 1, 0.8]); c.rotation.z = s * 0.1; });

  // Bosh: ko'zlar qisiladi, atrofga qaraydi, qoshlar va og'iz kayfiyatga qarab o'zgaradi
  const head = new THREE.Group(); head.position.set(0, 2.18, 0.1); body.add(head);
  add(body, Cyl, skin, 0, 1.82, 0.05, [0.2, 0.4, 0.2]);
  add(head, Sph, skin, 0, 0.12, 0, [0.37, 0.46, 0.4]); add(head, Sph, hair, 0, 0.14, -0.08, [0.42, 0.46, 0.4]);
  const blush = std(0xe0a088, 0.6, 0), white = std(0xf7f3ec, 0.22, 0), iris = std(0x6b3d1c, 0.25, 0), lip = std(0x9a4a40, 0.55, 0), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lidGeo = new THREE.SphereGeometry(1.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const eyes = [], brows = [];
  [-1, 1].forEach(s => {
    add(head, Sph, skin, s * 0.36, 0.08, 0.04, [0.05, 0.11, 0.08]);
    const sock = new THREE.Group(); sock.position.set(s * 0.14, 0.15, 0.33); sock.scale.setScalar(0.054); head.add(sock);
    const ball = new THREE.Group(); sock.add(ball); add(ball, Sph, white); add(ball, Sph, iris, 0, 0, 0.84, [0.55, 0.55, 0.24]); add(ball, Sph, eye, 0, 0, 0.97, [0.27, 0.27, 0.1]); add(ball, Sph, shine, 0.22, 0.26, 0.98, 0.12);
    const up = add(sock, lidGeo, skin), lo = add(sock, lidGeo, skin); eyes.push({ ball, up, lo });
    const b = add(head, new THREE.CapsuleGeometry(0.038, 0.15, 4, 10), hair, s * 0.15, 0.25, 0.37); brows.push(b);
    add(head, Sph, blush, s * 0.2, 0.0, 0.29, [0.09, 0.07, 0.07]);
    const mc = new THREE.CatmullRomCurve3([V(0, -0.085, 0.395), V(s * 0.08, -0.09, 0.385), V(s * 0.15, -0.115, 0.35), V(s * 0.2, -0.17, 0.31)]);
    add(head, new THREE.TubeGeometry(mc, 24, 0.017, 8), hair); add(head, Sph, hair, s * 0.2, -0.17, 0.31, 0.015);
  });
  const nose = add(head, new THREE.ConeGeometry(0.066, 0.24, 14), skin, 0, 0.06, 0.41); nose.rotation.x = -0.22; add(head, Sph, skin, 0, -0.03, 0.43, [0.06, 0.05, 0.055]);
  const beard = new THREE.Group(); beard.position.set(0, -0.23, 0.2); head.add(beard);
  add(beard, lathe([[0, -1.0], [0.025, -0.92], [0.08, -0.68], [0.14, -0.42], [0.19, -0.18], [0.21, -0.04], [0, 0.02]], 24), hair, 0, 0, 0, [1, 1, 0.75]);
  const mouth = add(head, Sph, eye, 0, -0.165, 0.335, [0.06, 0.01, 0.025]); add(head, Sph, lip, 0, -0.19, 0.33, [0.05, 0.016, 0.022]);
  // Tepada tugunga yig'ilgan soch, oltin halqa va to'g'nog'ich
  add(head, Sph, hair, 0, 0.66, -0.08, [0.17, 0.16, 0.17]); add(head, new THREE.TorusGeometry(0.12, 0.03, 10, 32), gold, 0, 0.53, -0.08).rotation.x = Math.PI / 2;
  add(head, Cyl, gold, 0, 0.66, -0.08, [0.018, 0.56, 0.018]).rotation.z = Math.PI / 2; [-1, 1].forEach(k => add(head, Sph, jade, k * 0.28, 0.66, -0.08, 0.035));

  // Oyoqlar
  [-1, 1].forEach(s => { limb(G, robe, 0.4, 0.36)(V(s * 0.38, 1.72, -0.2), V(s * 0.5, 1.66, 1)); add(G, Sph, robe, s * 0.5, 1.64, 1, 0.36); limb(G, robe, 0.46, 0.34)(V(s * 0.52, 0.12, 1.05), V(s * 0.5, 1.64, 1)); add(G, Sph, gold, s * 0.52, 0.12, 1.42, [0.2, 0.14, 0.38]); });

  // Qo'llar: ikki bo'g'imli IK; barmoqlar bukiladi yoki yoziladi
  const L1 = 1.2, L2 = 1.25, SH = s => V(s * 0.8, 1.34, 0.08);
  const arm = s => {
    const up = limb(G, robe, 0.27, 0.23), lo = limb(G, robe, 0.27, 0.17), cuff = add(G, new THREE.TorusGeometry(0.17, 0.07, 10, 24), fur), elb = add(G, Sph, robe, 0, 0, 0, 0.25), sho = add(G, Sph, robe, 0, 0, 0, 0.31), hand = new THREE.Group(); hand.rotation.order = 'YXZ'; G.add(hand);
    add(hand, Sph, skin, 0, 0, 0, [0.12, 0.075, 0.15]); const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * 0.058, -0.02, 0.12); hand.add(f); add(f, new THREE.CapsuleGeometry(0.03, 0.13, 4, 8), skin, 0, 0.09, 0); fingers.push(f); }
    const th = add(hand, new THREE.CapsuleGeometry(0.034, 0.1, 4, 8), skin, s * -0.12, -0.06, 0.04); th.rotation.set(2.4, 0, s * 0.4); add(hand, new THREE.TorusGeometry(0.04, 0.014, 6, 16), gold, 0.03, -0.045, 0.12);
    const a = V(), d = V(), e = V(), w = V(), pole = V(s * 0.9, -0.75, -0.35);
    const solve = (target, curl = 2.1, pitch = 0, roll = 0) => {
      a.copy(SH(s)); body.localToWorld(a); G.worldToLocal(a); w.copy(target); d.copy(w).sub(a); let D = d.length(); const M = L1 + L2 - 0.02; if (D > M) { w.copy(a).addScaledVector(d, M / D); D = M; } d.normalize();
      const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - k * k)); e.copy(pole).addScaledVector(d, -pole.dot(d)).normalize().multiplyScalar(h).addScaledVector(d, k).add(a);
      up(a, e); lo(e, w); elb.position.copy(e); sho.position.copy(a); d.copy(w).sub(e).normalize(); cuff.position.copy(w).addScaledVector(d, -0.06); cuff.quaternion.setFromUnitVectors(V(0, 0, 1), d); hand.position.copy(w).addScaledVector(d, 0.1);
      hand.rotation.set(pitch, Math.atan2(d.x, d.z), roll); fingers.forEach((f, i) => { f.rotation.x = curl + Math.sin(i * 1.7) * 0.08; });
    };
    return { solve, hand };
  };
  const armR = arm(-1), armL = arm(1);

  // Hassa — o'ng qo'lda mahkam ushlanadi
  const staff = new THREE.Group(); G.add(staff); add(staff, Cyl, gold, 0, -0.35, 0, [0.045, 4.5, 0.045]);
  [-2.5, 1.5, 1.75].forEach(y => add(staff, Sph, gold, 0, y, 0, 0.09)); add(staff, Sph, gem, 0, 2.08, 0, 0.2);
  [0, 1, 2].forEach(i => { add(staff, new THREE.TorusGeometry(0.29, 0.026, 8, 40), gold, 0, 2.08, 0).rotation.y = (i * Math.PI) / 3; }); add(staff, new THREE.ConeGeometry(0.07, 0.3, 12), gold, 0, 2.5, 0);
  const orb = new THREE.PointLight(0x5fd0db, 2, 4, 1.6); orb.position.y = 2.08; staff.add(orb);

  // Sahna: 0-1.5 tinch · 1.5-4.5 salom (hassani ko'tarib uradi, bosh irg'aydi, gapiradi) · 6-11 o'ylanadi (soqolini silaydi) · 12-15.5 qo'l bilan taklif qiladi
  const win = (c, a, b, r = 0.7) => sm((c - a) / r) * sm((b - c) / r);
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const knee = V(1.18, 2.72, 0.62), chin = V(0.22, 3.08, 0.72), offer = V(1.3, 2.95, 1.75), hr = V(), hl = knee.clone(), tl = V(), gaze = V();
  function update(t, dt, px = 0, py = 0) {
    const s = Math.min(1, dt * 3), c = t % 17;
    const greet = win(c, 1.5, 4.5, 0.5), think = win(c, 6, 11, 0.9), wel = win(c, 12, 15.5, 0.8);
    const talk = greet * Math.max(0, Math.sin(t * 11)) * Math.max(0, Math.sin(t * 2.3 + 1)), smile = greet * 0.6 + wel;
    // nafas
    const br = Math.sin(t * 1.5); body.rotation.x = 0.03 + think * 0.09 - wel * 0.03; body.rotation.y = wel * 0.12 + Math.sin(t * 0.3) * 0.02; body.scale.set(1 + br * 0.006, 1 + br * 0.01, 1 + br * 0.018);
    // bosh
    const nod = greet * Math.sin(Math.max(0, c - 2.6) * 4) * 0.12 * (c < 4 ? 1 : 0);
    head.rotation.y += (px * 0.45 + Math.sin(t * 0.35) * 0.1 + think * 0.28 - wel * 0.2 - head.rotation.y) * s;
    head.rotation.x += (0.05 + py * 0.14 + think * 0.1 - wel * 0.04 + nod - head.rotation.x) * Math.min(1, dt * 6);
    head.rotation.z = Math.sin(t * 0.6) * 0.03 + think * 0.07 - wel * 0.08;
    beard.rotation.z = Math.sin(t * 1.1) * 0.025 - head.rotation.z * 0.3; beard.rotation.x = -0.42 - talk * 0.05 + head.rotation.x * 0.3;
    // ko'zlar: tomoshabinga qaraydi, ora-sira nigoh sakraydi, o'ylaganda yuqoriga qaraydi
    const k = Math.floor(t / 1.6); gaze.set(px * 0.4 + (hash(k) - 0.5) * 0.3 * (1 - think) + think * 0.35 - wel * 0.15, -py * 0.25 + (hash(k + 7) - 0.5) * 0.16 + think * 0.32, 0);
    const bp = t % 4.3, bq = (t + 2.1) % 9.1, blink = Math.max(bp < 0.2 ? Math.sin((bp / 0.2) * Math.PI) : 0, bq < 0.18 ? Math.sin((bq / 0.18) * Math.PI) : 0);
    const raise = greet * 0.7 + wel * 0.6;
    eyes.forEach(({ ball, up, lo }) => {
      ball.rotation.y += (gaze.x - ball.rotation.y) * Math.min(1, dt * 18); ball.rotation.x += (-gaze.y - ball.rotation.x) * Math.min(1, dt * 18);
      up.rotation.x = THREE.MathUtils.lerp(-0.2 - raise * 0.2 + think * 0.22, Math.PI / 2, blink); lo.rotation.x = Math.PI + 0.55 - smile * 0.22;
    });
    brows.forEach((b, i) => { const sd = i ? 1 : -1; b.position.y = 0.25 + raise * 0.035 - think * 0.012; b.rotation.z = Math.PI / 2 + sd * (0.06 + think * 0.3 - raise * 0.16); });
    mouth.scale.y = 0.012 + talk * 0.03; mouth.scale.x = 0.065 + smile * 0.012;
    // o'ng qo'l: hassani ko'tarib yerga uradi
    const lift = Math.max(0, Math.sin(((c - 1.5) / 2.5) * Math.PI)) * (c > 1.5 && c < 4 ? 0.34 : 0);
    hr.set(-1.32, 2.72 + lift + br * 0.01, 0.88 + lift * 0.3);
    // chap qo'l: tizzada → soqolni silaydi → mehmonni taklif qiladi
    tl.copy(knee).lerp(chin, think); tl.y += think * Math.sin(t * 2.2) * 0.12; tl.x += think * Math.sin(t * 1.3) * 0.03; tl.lerp(offer, wel); tl.y += wel * Math.sin(t * 1.8) * 0.04;
    hl.lerp(tl, Math.min(1, dt * 4.5));
    G.updateMatrixWorld(true);
    armR.solve(hr, 2.55, 0.15, 0);
    armL.solve(hl, 2.1 + think * 0.35 - wel * 0.55, -think * 0.5 - wel * 0.25, wel * 2.6);
    staff.position.copy(armR.hand.position); staff.position.y -= 0.02; staff.position.z += 0.04; staff.rotation.z = Math.sin(t * 0.5) * 0.015 - lift * 0.08; staff.rotation.x = lift * 0.1;
    const tap = c > 3.4 && c < 4.4 ? Math.exp(-(c - 3.6) * 5) * (c > 3.6 ? 1 : 0) : 0; // hassa yerga tekkanda shar chaqnaydi
    orb.intensity = 2 + Math.sin(t * 2.2) * 0.7 + lift * 8 + tap * 14;
  }
  return { group: G, update };
}
