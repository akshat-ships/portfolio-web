import { still, $, clamp, ease, mix, reg, studio, inr } from '../kit.js';

// ---- LoanPro: the visitor runs the counter. Weigh the gold, photograph it, lend, settle ----
const IT = [
    ['Two bangles', 24.6],
    ['A ring', 5.2],
    ['A chain', 18.4],
  ],
  on = [0, 0, 0],
  chips = $('chips'),
  snap = $('snap');
let shoot = false,
  wt = 0,
  amt = 0,
  no = 118,
  stage = 1;
chips.innerHTML = IT.map(
  (i) => `<button type="button" aria-pressed="false"><span>${i[0]}</span><span>${i[1]} g</span></button>`,
).join('');
const cb = [...chips.children];
const step = (n) => {
    stage = n;
    for (let i = 1; i < 5; i++) $('l' + i).hidden = i !== n;
  },
  total = () => IT.reduce((s, x, i) => s + on[i] * x[1], 0),
  toggle = (i) => {
    if (stage !== 1) return;
    on[i] = on[i] ? 0 : 1;
    cb[i].setAttribute('aria-pressed', !!on[i]);
    snap.disabled = !total();
  };
cb.forEach((b, i) => (b.onclick = () => toggle(i)));
snap.onclick = () => {
  shoot = true;
};
$('save').onclick = () => {
  $('c1').textContent = inr(amt);
  $('c2').textContent = inr(amt * 0.06);
  $('c3').textContent = inr(amt * 1.06);
  step(3);
  $('close').focus({ preventScroll: true });
};
$('close').onclick = () => {
  on.fill(0);
  $('l4p').textContent =
    `${inr(amt * 1.06)} is added to the day’s cash, and loan ${no} is closed. No register, no sums by hand.`;
  no++;
  step(4);
  $('lagain').focus({ preventScroll: true });
};
$('lagain').onclick = () => {
  cb.forEach((b) => b.setAttribute('aria-pressed', false));
  snap.disabled = true;
  step(1);
  cb[0].focus({ preventScroll: true });
};
const took = () => {
  wt = total();
  amt = Math.round(wt * 6) * 1000;
  $('lno').textContent = no;
  $('lwt').textContent = wt.toFixed(1) + ' g';
  $('lam').textContent = inr(amt);
  step(2);
  $('save').focus({ preventScroll: true });
};
try {
  const k = studio('gold', 26, {
      bg: '#5c2a18',
      bounce: '#a02216',
      env: 0.95,
      key: 2.3,
      shade: '#2a0202',
      dark: 0.55,
      sun: [-6, 9, 5],
    }),
    { T, S, cam, add, box, M } = k;
  const gold = new T.MeshPhysicalMaterial({ color: '#ffb52e', metalness: 1, roughness: 0.2 }),
    deep = new T.MeshPhysicalMaterial({ color: '#f09a1c', metalness: 1, roughness: 0.3 }),
    steel = new T.MeshPhysicalMaterial({ color: '#e9e3d8', metalness: 0.35, roughness: 0.3, clearcoat: 0.6 }),
    ink = M('#1c0f0d', 0.4);
  const sc = new T.Group();
  S.add(sc);
  box(3.7, 0.85, 2.7, 0.2, ink, sc, 0, 0.5, 0);
  [
    [-1.4, -0.9],
    [1.4, -0.9],
    [-1.4, 0.9],
    [1.4, 0.9],
  ].forEach((p) => add(new T.CylinderGeometry(0.16, 0.2, 0.16, 24), ink, sc, p[0], 0.07, p[1]));
  const pan = new T.Group();
  sc.add(pan);
  add(new T.CylinderGeometry(0.42, 0.52, 0.2, 40), steel, pan, 0, 1.02, -0.05);
  const prof = [
    [0, 0],
    [1.32, 0],
    [1.5, 0.05],
    [1.6, 0.17],
    [1.63, 0.17],
    [1.54, 0.0],
    [1.34, -0.06],
    [0, -0.06],
  ].map((p) => new T.Vector2(...p));
  add(new T.LatheGeometry(prof, 96), steel, pan, 0, 1.18, -0.05);
  const dt = k.tex(640, 170, (x, w, h, v) => {
    x.fillStyle = '#1d0a06';
    x.fillRect(0, 0, w, h);
    x.font = '600 132px Archivo,Arial';
    x.textAlign = 'right';
    x.fillStyle = '#ffb52e';
    x.fillText(v, 520, 133);
    x.font = '500 64px Archivo,Arial';
    x.fillText('g', 590, 133);
  });
  const dp = new T.Mesh(new T.PlaneGeometry(2.1, 0.56), new T.MeshBasicMaterial({ map: dt }));
  dp.position.set(0, 0.51, 1.36);
  sc.add(dp);
  // jewellery
  const J = [new T.Group(), new T.Group(), new T.Group()];
  J.forEach((g) => S.add(g));
  [
    [0, 0.12, 0, 0],
    [0.12, 0.36, 0.04, 0.08],
  ].forEach((p) => {
    const b = add(new T.TorusGeometry(0.86, 0.12, 24, 120), gold, J[0], p[0], p[1], p[2]);
    b.rotation.set(Math.PI / 2 + p[3], 0, 0);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2,
        q = add(new T.SphereGeometry(0.05, 12, 10), deep, b, Math.cos(a) * 0.985, Math.sin(a) * 0.985, 0);
      q.castShadow = false;
    }
  });
  {
    const r = add(new T.TorusGeometry(0.3, 0.065, 20, 64), gold, J[1], 0, 0.36, 0);
    r.rotation.y = 0.5;
    add(new T.CylinderGeometry(0.15, 0.09, 0.1, 24), gold, J[1], 0, 0.72, 0);
    const g = add(
      new T.OctahedronGeometry(0.16, 0),
      new T.MeshPhysicalMaterial({ color: '#d8102a', roughness: 0.05, clearcoat: 1 }),
      J[1],
      0,
      0.81,
      0,
    );
    g.scale.y = 0.75;
  }
  {
    const n = 54,
      ln = new T.TorusGeometry(0.085, 0.028, 10, 22);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        r = 0.62 + 0.13 * Math.sin(a * 3 + 0.6),
        q = add(ln, i % 2 ? gold : deep, J[2], Math.cos(a) * r * 1.12, 0.09, Math.sin(a) * r * 0.8);
      q.rotation.set(i % 2 ? Math.PI / 2 : 0.35, 0, -a);
      q.rotation.order = 'YXZ';
      q.rotation.y = -a;
      q.rotation.z = 0;
    }
    add(new T.SphereGeometry(0.15, 24, 18), gold, J[2], 0.0, 0.13, 0.66);
  }
  let homes,
    small = false;
  const plates = [
      [-0.05, 1.2, 0],
      [0.12, 1.5, -0.05],
      [0, 1.24, 0.02],
    ],
    cur = [0, 0, 0],
    up = [0, 0, 0];
  let hv = -1,
    show = -1,
    rock = 0,
    W = 0;
  k.el.onpointermove = (e) => {
    hv = stage === 1 ? k.pick(e, J) : -1;
    k.el.style.cursor = hv >= 0 ? 'pointer' : '';
  };
  k.el.onpointerleave = () => (hv = -1);
  k.el.onclick = (e) => {
    const i = k.pick(e, J);
    if (i >= 0) toggle(i);
  };
  reg('loanpro', (t) => {
    k.size((w, h, a) => {
      small = w < 760;
      if (small) {
        homes = [
          [-2.25, 0, 1.75],
          [0, 0, 2.35],
          [2.2, 0, 1.75],
        ];
        cam.position.set(0, 5.6, 10.6);
        cam.fov = 27;
        cam.lookAt(0, 0.75, 0.7);
        cam.clearViewOffset();
      } else {
        homes = [
          [-3.5, 0, 0.5],
          [-2.35, 0, 2.0],
          [3.0, 0, 1.3],
        ];
        cam.fov = 26;
        const d = 1.08 * Math.max(1, 1.62 / a);
        cam.position.set(-0.6 * d, 6.4 * d, 14.6 * d);
        cam.lookAt(0, 1.0, 0.2);
        cam.setViewOffset(w, h, w * 0.085, -h * 0.125, w, h);
      }
    });
    const l = still ? 1 : 0.075;
    let w = 0;
    J.forEach((g, i) => {
      const was = cur[i];
      cur[i] += (on[i] - cur[i]) * l;
      if (Math.abs(on[i] - cur[i]) < 0.004) cur[i] = on[i];
      if (was < 0.93 && cur[i] >= 0.93) rock = 1;
      up[i] += ((hv === i ? 1 : 0) - up[i]) * 0.16;
      const c = ease(cur[i]),
        H = homes[i],
        P = plates[i];
      g.position.set(
        mix(H[0], P[0], c),
        mix(H[1], P[1], c) + Math.sin(c * Math.PI) * 2.1 + up[i] * 0.22,
        mix(H[2], P[2], c),
      );
      g.rotation.y = (i ? -0.3 : 0.35) + c * 1.2 + up[i] * 0.25;
      w += IT[i][1] * clamp((cur[i] - 0.9) * 10);
    });
    rock *= 0.93;
    W += (w - W) * (still ? 1 : 0.2);
    pan.position.y = -Math.min(0.09, w * 0.0018) - Math.sin(t * 26) * rock * 0.03;
    J.forEach((g, i) => {
      if (cur[i] > 0.93) g.position.y += pan.position.y;
    });
    const s = (Math.abs(W - w) < 0.05 ? w : W).toFixed(1);
    if (s !== show) {
      show = s;
      dt.paint(s);
    }
    k.R.render(S, cam);
    if (shoot && J.every((g, i) => cur[i] === on[i] || still)) {
      shoot = false;
      const c = document.createElement('canvas');
      c.width = 720;
      c.height = 450;
      const q = k.el,
        sw = q.width * (small ? 0.62 : 0.36),
        sh = sw / 1.6,
        v = new T.Vector3(0, 1.15, 0.2).project(cam),
        cx = ((v.x + 1) / 2) * q.width,
        cy = ((1 - v.y) / 2) * q.height,
        x = c.getContext('2d');
      x.fillStyle = '#7c1212';
      x.fillRect(0, 0, 720, 450);
      x.drawImage(q, cx - sw / 2, cy - sh / 2, sw, sh, 0, 0, 720, 450);
      $('shot').src = c.toDataURL('image/jpeg', 0.88);
      const f = $('flash');
      f.classList.remove('go');
      f.offsetWidth;
      f.classList.add('go');
      took();
    }
  });
} catch (err) {
  console.error(err);
  snap.onclick = took;
}
