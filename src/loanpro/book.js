import { $, clamp, ease, mix, mouse, reg, still, studio, through, THREE } from '../kit.js';
import { ROWS } from './loans.js';

// The register lies closed on the counter. Scrolling unties it, opens the cover, turns the pages, and leans in to read.
const W = 4.1,
  D = 5.5,
  PAGES = 7,
  SEG = 26;
const k = studio('book', 28, {
  bg: '#5c2a18',
  bounce: '#a02216',
  env: 0.85,
  key: 2.4,
  shade: '#240202',
  dark: 0.55,
  sun: [-6, 10, 4],
  reach: 9,
});
const { T, S, cam, add, box, M } = k;
const cloth = new T.MeshPhysicalMaterial({
    color: '#d12a1a',
    roughness: 0.82,
    sheen: 1,
    sheenColor: '#ff8a5c',
    sheenRoughness: 0.5,
  }),
  paper = '#fbeed2',
  cream = M('#f7e3b8', 0.7, { clearcoat: 0 }),
  gold = new T.MeshPhysicalMaterial({ color: '#ffb52e', metalness: 1, roughness: 0.2 });

const sheet = (from) => {
  const t = k.tex(820, 1100, (x, w, h) => {
    x.fillStyle = paper;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = '#c9a77a';
    x.lineWidth = 1.5;
    for (let i = 0; i < 17; i++) {
      x.beginPath();
      x.moveTo(0, 90 + i * 60);
      x.lineTo(w, 90 + i * 60);
      x.stroke();
    }
    x.strokeStyle = '#d2412d';
    x.lineWidth = 3;
    for (const c of [92, 610]) {
      x.beginPath();
      x.moveTo(c, 0);
      x.lineTo(c, h);
      x.stroke();
    }
    x.fillStyle = '#26315e';
    x.font = '400 33px Kalam';
    for (let i = 0; i < 16; i++) {
      const r = ROWS[(from * 5 + i) % ROWS.length];
      x.textAlign = 'left';
      x.fillText(r[0], 18, 138 + i * 60);
      x.fillText(r[1], 112, 138 + i * 60);
      x.fillText(r[2], 380, 138 + i * 60);
      x.textAlign = 'right';
      x.fillText(r[4], 795, 138 + i * 60);
    }
  });
  t.paint();
  return t;
};
const book = new T.Group();
S.add(book);
// back board, spine and the block of pages underneath
box(W + 0.24, 0.12, D + 0.3, 0.05, cloth, book, W / 2, 0.06, 0);
box(W - 0.02, 0.62, D, 0.03, cream, book, W / 2, 0.43, 0);
const spine = box(0.16, 0.86, D + 0.3, 0.07, cloth, book, -0.06, 0.43, 0);
const cover = new T.Group();
cover.position.set(-0.02, 0.8, 0);
book.add(cover);
box(W + 0.24, 0.12, D + 0.3, 0.05, cloth, cover, W / 2 + 0.03, 0.02, 0);
const label = k.tex(700, 420, (x, w, h) => {
  x.fillStyle = paper;
  x.fillRect(0, 0, w, h);
  x.strokeStyle = '#d12a1a';
  x.lineWidth = 8;
  x.strokeRect(22, 22, w - 44, h - 44);
  x.fillStyle = '#26315e';
  x.textAlign = 'center';
  x.font = '400 98px Kalam';
  x.fillText('Gold loans', w / 2, 190);
  x.font = '400 62px Kalam';
  x.fillText('Book 7', w / 2, 305);
});
label.paint();
const lb = new T.Mesh(new T.PlaneGeometry(2.2, 1.32), new T.MeshStandardMaterial({ map: label, roughness: 0.8 }));
lb.rotation.x = -Math.PI / 2;
lb.position.set(W / 2 + 0.05, 0.085, -0.7);
lb.receiveShadow = true;
cover.add(lb);
// the string, tied across the front
const string = new T.Group();
book.add(string);
const cord = M('#fff1d0', 0.8, { clearcoat: 0 });
box(0.075, 0.075, D + 0.42, 0.035, cord, string, W * 0.82, 0.92, 0);
for (const s of [-1, 1]) {
  const loop = add(new T.TorusGeometry(0.24, 0.036, 10, 40), cord, string, W * 0.82 + s * 0.24, 0.95, 1.25);
  loop.rotation.set(-Math.PI / 2 + 0.15, 0, 0);
  loop.scale.set(1.15, 0.72, 1);
}
// loose pages that bend as they turn
const tops = Array.from({ length: PAGES + 1 }, (_, i) => sheet(i * 2 + 1)),
  pages = [];
for (let i = 0; i < PAGES; i++) {
  const rear = tops[(i + 3) % PAGES].clone();
  // the back of a page is seen from behind, so its picture is turned round
  rear.wrapS = T.RepeatWrapping;
  rear.repeat.x = -1;
  rear.needsUpdate = true;
  const g = new T.PlaneGeometry(W - 0.06, D - 0.08, SEG, 1),
    m = new T.MeshStandardMaterial({ map: tops[i], roughness: 0.85 }),
    b = new T.MeshStandardMaterial({ map: rear, roughness: 0.85, side: T.BackSide }),
    p = new T.Mesh(g, m),
    q = new T.Mesh(g, b);
  p.castShadow = p.receiveShadow = q.receiveShadow = true;
  p.position.set(0, 0.75 + (PAGES - i) * 0.006, 0);
  p.add(q);
  book.add(p);
  pages.push({ p, g, k: -1 });
}
const last = new T.Mesh(
  new T.PlaneGeometry(W - 0.06, D - 0.08),
  new T.MeshStandardMaterial({ map: tops[PAGES], roughness: 0.85 }),
);
last.rotation.x = -Math.PI / 2;
last.position.set(W / 2, 0.748, 0);
last.receiveShadow = true;
book.add(last);
const bend = (o, t) => {
  if (Math.abs(o.k - t) < 0.0005) return;
  o.k = t;
  const a = o.g.attributes.position,
    ds = (W - 0.06) / SEG,
    curl = Math.sin(t * Math.PI) * 1.25;
  let x = 0.02,
    y = 0;
  for (let i = 0; i <= SEG; i++) {
    for (const r of [0, 1]) a.setXYZ(r * (SEG + 1) + i, x, y, (r ? 1 : -1) * (D / 2 - 0.04));
    const th = t * Math.PI + curl * (0.55 - i / SEG);
    x += Math.cos(th) * ds;
    y += Math.max(-0.02, Math.sin(th)) * ds;
  }
  a.needsUpdate = true;
  o.g.computeVertexNormals();
};
const bangle = (x, y, z, rx) => {
  const b = add(new T.TorusGeometry(0.74, 0.1, 24, 110), gold, S, x, y, z);
  b.rotation.x = Math.PI / 2 + rx;
};
bangle(4.1, 0.1, 1.9, 0);
bangle(4.35, 0.3, 2.05, 0.09);

const hero = $('top'),
  wash = $('wash'),
  title = document.querySelector('.title'),
  facts = document.querySelector('.facts');
let small = false,
  dist = 1;
const eye = new T.Vector3(),
  at = new T.Vector3();
reg('top', (t) => {
  k.size((w, h, a) => {
    small = w < 760;
    dist = small ? 1.55 : Math.max(1, 1.6 / a);
    cam.fov = small ? 34 : 28;
  });
  const p = still ? 0 : through(hero),
    open = ease((p - 0.05) / 0.32),
    dive = ease((p - 0.62) / 0.34),
    untie = ease(p / 0.1);
  string.visible = untie < 0.99;
  string.position.set(untie * 2.6, Math.sin(untie * Math.PI) * 1.1, untie * 1.4);
  string.rotation.y = untie * 0.9;
  cover.rotation.z = open * (Math.PI - 0.02);
  cover.position.y = mix(0.8, 0.1, ease((open - 0.5) * 2));
  spine.scale.y = mix(1, 0.5, open);
  spine.position.y = mix(0.43, 0.22, open);
  pages.forEach((o, i) => bend(o, clamp(ease((p - 0.25 - i * 0.045) / 0.2)) * 0.985));
  book.position.x = mix(small ? -2 : 0.5, small ? -1.6 : 0.2, open);
  book.rotation.y = mix(-0.32, 0, dive) + (still ? 0 : mouse.sx * 0.06 * (1 - dive) + Math.sin(t * 0.5) * 0.01);
  const bx = book.position.x + W / 2;
  eye.set(mix((small ? 0.2 : -1.2) * dist, bx, dive), mix(8.2 * dist, 4.4, dive), mix(11.2 * dist, 0.35, dive));
  at.set(mix(small ? 0 : -0.4, bx, dive), mix(small ? 0.9 : 0.4, 0.75, dive), mix(small ? -0.6 : -0.1, 0.15, dive));
  cam.position.copy(eye);
  cam.lookAt(at);
  const w = k.el.clientWidth,
    h = k.el.clientHeight;
  cam.setViewOffset(w, h, 0, (small ? h * 0.075 : -h * 0.06) * (1 - dive), w, h);
  cam.updateProjectionMatrix();
  k.R.render(S, cam);
  title.style.opacity = 1 - ease((p - 0.3) / 0.15);
  facts.style.opacity = 1 - ease((p - 0.12) / 0.12);
  facts.style.visibility = p > 0.24 ? 'hidden' : '';
  wash.style.opacity = ease((p - 0.88) / 0.1);
});
