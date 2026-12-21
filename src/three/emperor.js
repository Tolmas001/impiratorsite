// Imperator taxtda hassa bilan o'tiradi: nafas oladi, o'ylanadi, mehmonga qaraydi
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function createEmperor({ wordMap, logoMap }) {
  const G = new THREE.Group();
  const std = (color, roughness, metalness, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const gold = std(0xf2b01e, 0.26, 1), dark = std(0x0b1c21, 0.45, 0.5), skin = std(0xc58a62, 0.62, 0), hair = std(0xe9e4da, 0.85, 0), fur = std(0xf4efe4, 0.95, 0), eye = std(0x0a0c0e, 0.15, 0);
  const velvet = std(0x7a1020, 0.72, 0.05, { emissive: 0x2a0308 }), robe = std(0x0f4650, 0.6, 0.1, { emissive: 0xffffff, emissiveMap: wordMap, emissiveIntensity: 0.16 }), gem = std(0x5fd0db, 0.1, 0.2, { emissive: 0x2aa7b5, emissiveIntensity: 1.1 });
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
  add(body, new THREE.TorusGeometry(0.74, 0.07, 10, 40), gold, 0, 0.72, 0, [1, 0.74, 1.3]).rotateX(Math.PI / 2); add(body, Sph, gem, 0, 0.72, 0.56, 0.1);
  add(body, box(0.2, 1.5, 0.05), gold, 0, 0.75, 0.54).rotateX(-0.06);
  add(body, new THREE.TorusGeometry(0.56, 0.21, 14, 40), fur, 0, 1.52, 0.02, [1.18, 0.86, 1]).rotateX(Math.PI / 2 + 0.2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; add(body, Sph, eye, Math.cos(a) * 0.7, 1.6 + Math.sin(a) * -0.09, 0.05 + Math.sin(a) * 0.55, [0.022, 0.05, 0.022]); }
  const chain = new THREE.CatmullRomCurve3([V(-0.5, 1.6, 0.42), V(-0.3, 1.2, 0.64), V(0, 1.03, 0.68), V(0.3, 1.2, 0.64), V(0.5, 1.6, 0.42)]); add(body, new THREE.TubeGeometry(chain, 40, 0.035, 8), gold); add(body, Cyl, gold, 0, 0.98, 0.68, [0.15, 0.05, 0.15]).rotateX(Math.PI / 2); add(body, Sph, gem, 0, 0.98, 0.71, 0.075);
  // yelkadan tushgan to'n
  [-1, 1].forEach(s => { const c = add(body, lathe([[0.3, 0], [0.62, 0.05], [0.5, 0.9], [0.32, 1.62], [0.1, 1.75]], 24), velvet, s * 0.72, -0.12, -0.16, [0.72, 1, 0.8]); c.rotation.z = s * 0.1; });

  // Bosh
  const head = new THREE.Group(); head.position.set(0, 2.18, 0.1); body.add(head);
  add(body, Cyl, skin, 0, 1.82, 0.05, [0.2, 0.4, 0.2]);
  add(head, Sph, skin, 0, 0.12, 0, [0.37, 0.46, 0.4]); add(head, Sph, hair, 0, 0.14, -0.08, [0.42, 0.46, 0.4]); [-1, 1].forEach(s => { add(head, Sph, hair, s * 0.34, -0.14, -0.04, [0.13, 0.32, 0.2]); add(head, Sph, skin, s * 0.38, 0.08, 0.06, [0.05, 0.1, 0.07]);
    add(head, Sph, fur, s * 0.145, 0.15, 0.335, [0.07, 0.042, 0.05]); add(head, Sph, eye, s * 0.14, 0.148, 0.372, [0.033, 0.036, 0.022]);
    const b = add(head, new THREE.CapsuleGeometry(0.032, 0.14, 4, 10), hair, s * 0.15, 0.245, 0.37); b.rotation.z = Math.PI / 2 + s * 0.24; add(head, Sph, skin, s * 0.2, 0.0, 0.3, [0.11, 0.09, 0.08]);
    const m = add(head, new THREE.CapsuleGeometry(0.052, 0.17, 6, 12), hair, s * 0.115, -0.1, 0.4); m.rotation.z = s * -1.05; });
  const nose = add(head, new THREE.ConeGeometry(0.066, 0.24, 14), skin, 0, 0.06, 0.41); nose.rotation.x = -0.22; add(head, Sph, skin, 0, -0.03, 0.43, [0.06, 0.05, 0.055]);
  add(head, lathe([[0, -0.72], [0.08, -0.62], [0.2, -0.35], [0.3, -0.1], [0.3, 0.06], [0, 0.1]], 24), hair, 0, -0.18, 0.17, [1.08, 1, 0.86]); add(head, Sph, std(0x8a4038, 0.6, 0), 0, -0.165, 0.425, [0.07, 0.018, 0.02]);
  // Toj
  const crown = new THREE.Group(); crown.position.set(0, 0.36, -0.02); crown.rotation.x = -0.08; head.add(crown);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 0.22, 40, 1, true), gold.clone()); ring.material.side = THREE.DoubleSide; crown.add(ring); [-0.11, 0.11].forEach(y => add(crown, new THREE.TorusGeometry(y > 0 ? 0.45 : 0.4, 0.028, 8, 48), gold, 0, y, 0).rotateX(Math.PI / 2));
  add(crown, Sph, velvet, 0, 0.1, 0, [0.38, 0.26, 0.38]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + Math.PI / 2, x = Math.cos(a), z = Math.sin(a), h = i ? 0.3 : 0.46; const c = add(crown, new THREE.ConeGeometry(0.1, h, 4), gold, x * 0.45, 0.11 + h / 2, z * 0.45); c.rotation.y = -a; add(crown, Sph, i % 2 ? gem : gold, x * 0.45, 0.16 + h, z * 0.45, i ? 0.05 : 0.07); add(crown, Sph, i % 2 ? velvet : gem, x * 0.43, 0, z * 0.43, 0.052); }

  // Oyoqlar
  [-1, 1].forEach(s => { limb(G, robe, 0.4, 0.36)(V(s * 0.38, 1.72, -0.2), V(s * 0.5, 1.66, 1)); add(G, Sph, robe, s * 0.5, 1.64, 1, 0.36); limb(G, robe, 0.46, 0.34)(V(s * 0.52, 0.12, 1.05), V(s * 0.5, 1.64, 1)); add(G, Sph, gold, s * 0.52, 0.12, 1.42, [0.2, 0.14, 0.38]); });

  // Qo'llar: ikki bo'g'imli IK
  const L1 = 1.2, L2 = 1.25, SH = s => V(s * 0.8, 1.34, 0.08);
  const arm = s => {
    const up = limb(G, robe, 0.27, 0.23), lo = limb(G, robe, 0.27, 0.17), cuff = add(G, new THREE.TorusGeometry(0.17, 0.07, 10, 24), fur), elb = add(G, Sph, robe, 0, 0, 0, 0.25), sho = add(G, Sph, robe, 0, 0, 0, 0.31), hand = new THREE.Group(); G.add(hand);
    add(hand, Sph, skin, 0, 0, 0, [0.12, 0.075, 0.15]); for (let i = 0; i < 4; i++) { const f = add(hand, new THREE.CapsuleGeometry(0.03, 0.13, 4, 8), skin, (i - 1.5) * 0.058, -0.06, 0.14); f.rotation.x = 2.1; } const th = add(hand, new THREE.CapsuleGeometry(0.034, 0.1, 4, 8), skin, s * -0.12, -0.06, 0.04); th.rotation.set(2.4, 0, s * 0.4); add(hand, new THREE.TorusGeometry(0.04, 0.014, 6, 16), gold, 0.03, -0.045, 0.12);
    const a = V(), d = V(), e = V(), w = V(), pole = V(s * 0.9, -0.75, -0.35);
    return target => {
      a.copy(SH(s)); body.localToWorld(a); G.worldToLocal(a); w.copy(target); d.copy(w).sub(a); let D = d.length(); const M = L1 + L2 - 0.02; if (D > M) { w.copy(a).addScaledVector(d, M / D); D = M; } d.normalize();
      const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - k * k)); e.copy(pole).addScaledVector(d, -pole.dot(d)).normalize().multiplyScalar(h).addScaledVector(d, k).add(a);
      up(a, e); lo(e, w); elb.position.copy(e); sho.position.copy(a); d.copy(w).sub(e).normalize(); cuff.position.copy(w).addScaledVector(d, -0.06); cuff.quaternion.setFromUnitVectors(V(0, 0, 1), d); hand.position.copy(w).addScaledVector(d, 0.1); hand.rotation.set(0, Math.atan2(d.x, d.z), 0);
    };
  };
  const armR = arm(-1), armL = arm(1);

  // Hassa — o'ng qo'lda
  const staff = new THREE.Group(); G.add(staff); add(staff, Cyl, gold, 0, -0.35, 0, [0.045, 4.5, 0.045]);
  [-2.5, 1.5, 1.75].forEach(y => add(staff, Sph, gold, 0, y, 0, 0.09)); add(staff, Sph, gem, 0, 2.08, 0, 0.2);
  [0, 1, 2].forEach(i => { add(staff, new THREE.TorusGeometry(0.29, 0.026, 8, 40), gold, 0, 2.08, 0).rotation.y = (i * Math.PI) / 3; }); add(staff, new THREE.ConeGeometry(0.07, 0.3, 12), gold, 0, 2.5, 0);
  const orb = new THREE.PointLight(0x5fd0db, 2, 4, 1.6); orb.position.y = 2.08; staff.add(orb);

  const chin = V(0.3, 3.26, 0.68), knee = V(1.18, 2.72, 0.62), hr = V(-1.3, 2.75, 0.85), hl = knee.clone(), tl = V(); let think = 0;
  function update(t, dt, px = 0, py = 0) {
    const s = Math.min(1, dt * 3), c = t % 14; think += ((c > 6 && c < 11 ? 1 : 0) - think) * Math.min(1, dt * 2.2); // vaqti-vaqti bilan o'ylanadi
    body.rotation.x = 0.03 + think * 0.09; body.scale.set(1, 1 + Math.sin(t * 1.5) * 0.008, 1 + Math.sin(t * 1.5) * 0.016);
    head.rotation.y += (px * 0.45 + Math.sin(t * 0.35) * 0.1 - head.rotation.y) * s; head.rotation.x += (0.05 + py * 0.14 + think * 0.08 - head.rotation.x) * s; head.rotation.z = Math.sin(t * 0.6) * 0.03 + think * 0.05;
    const lift = Math.max(0, Math.sin(((c - 1.5) / 2.5) * Math.PI)) * (c > 1.5 && c < 4 ? 0.32 : 0); // salom berib hassani ko'taradi
    hr.set(-1.3, 2.75 + lift, 0.85); tl.lerpVectors(knee, chin, sm(think)); hl.lerp(tl, s * 1.5);
    staff.position.set(-1.36, 2.65 + lift, 1.02); staff.rotation.z = Math.sin(t * 0.5) * 0.01; orb.intensity = 2 + Math.sin(t * 2.2) * 0.7 + lift * 8;
    G.updateMatrixWorld(true); armR(hr); armL(hl);
  }
  return { group: G, update };
}
