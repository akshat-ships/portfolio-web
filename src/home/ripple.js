import { still, $, clamp, reg, studio } from '../kit.js';

// ---- Ripple: push the keynote and everything it touches goes over ----
const HIT = [
  ['Seats', 'The new hall is too small', 'It seats 380. 500 people are registered.', 'Maya'],
  ['Sound', 'The sound kit is in the wrong room', 'Four microphones and the streaming box have to move.', 'Arjun'],
  ['Signs', 'Eight signs point the wrong way', 'They still name the old hall.', 'Maya'],
  ['Coffee', 'Coffee turns up at an empty door', 'The 10:30 break is booked outside the old hall.', 'Rhea'],
  ['Guests', '500 people have the old address', 'It’s in their invite and their welcome email.', 'You'],
];
const push = $('push'),
  list = $('falls');
let mode = 0,
  k0 = 0,
  said = 0;
const act = () => {
  if (mode === 0) {
    mode = 1;
    said = 0;
    list.replaceChildren();
    push.disabled = true;
    push.textContent = 'One change…';
  } else if (mode === 2) {
    mode = 3;
    push.disabled = true;
    push.textContent = 'Handing out the work…';
  } else if (mode === 4) {
    mode = 0;
    k0 = 0;
    said = 0;
    list.replaceChildren();
    push.textContent = 'Move the keynote';
  }
};
push.onclick = act;
try {
  const N = 27,
    k = studio('dom', 30, {
      bg: '#4d6a58',
      bounce: '#1f4a3b',
      env: 0.7,
      key: 2.4,
      shade: '#04160e',
      dark: 0.5,
      sun: [-5, 9, 9],
      reach: 12,
    }),
    { T, S, cam, box, M, el } = k,
    cream = M('#f3ead6', 0.5),
    terra = M('#e2683f', 0.45);
  const pts = [
      [-5.6, 1.4],
      [-3.9, 3.0],
      [-1.0, 2.7],
      [0.9, 0.9],
      [1.0, -1.5],
      [3.2, -2.9],
      [5.9, -1.9],
      [6.2, 0.9],
      [4.4, 2.9],
    ].map((p) => new T.Vector3(p[0], 0, p[1])),
    cv = new T.CatmullRomCurve3(pts),
    D = [];
  const HT = 2.0,
    TH = 0.3;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1),
      p = cv.getPointAt(u),
      q = cv.getTangentAt(u),
      g = new T.Group();
    g.position.copy(p);
    g.rotation.y = Math.atan2(q.x, q.z);
    S.add(g);
    const tip = new T.Group();
    tip.position.z = TH / 2;
    g.add(tip);
    const sp = i === 0 || (i % 5 === 1 && i > 1),
      n = i === 0 ? -1 : sp ? (i - 1) / 5 - 1 : null,
      h = i === 0 ? 2.7 : sp ? 2.3 : HT * 0.82,
      w = i === 0 ? 1.55 : sp ? 1.5 : 1.0,
      m = box(w, h, TH, 0.07, i === 0 ? terra : cream, tip, 0, h / 2, -TH / 2);
    let lab, mat;
    if (sp) {
      const s = i === 0 ? 'Keynote' : HIT[n][0];
      lab = k.tex(420, Math.round((420 * h) / w), (x, W, H, c) => {
        x.fillStyle = i === 0 ? '#e2683f' : c ? '#2f7a56' : '#f3ead6';
        x.fillRect(0, 0, W, H);
        x.fillStyle = i === 0 ? '#1c0d06' : c ? '#fff' : '#1f4a3b';
        x.font = '600 ' + (i === 0 ? 92 : 112) + 'px Newsreader,Georgia';
        x.textAlign = 'center';
        x.fillText(s, W / 2, H * 0.36);
        if (c) {
          x.lineWidth = 20;
          x.strokeStyle = '#fff';
          x.beginPath();
          x.moveTo(W / 2 - 54, H * 0.62);
          x.lineTo(W / 2 - 12, H * 0.69);
          x.lineTo(W / 2 + 66, H * 0.55);
          x.stroke();
        }
      });
      lab.paint(0);
      mat = new T.MeshStandardMaterial({ map: lab, roughness: 0.6 });
      for (const s2 of [1, -1]) {
        const f = new T.Mesh(new T.PlaneGeometry(w - 0.12, h - 0.12), mat);
        f.position.set(0, h / 2, -TH / 2 + s2 * (TH / 2 + 0.004));
        if (s2 < 0) f.rotation.y = Math.PI;
        tip.add(f);
      }
    }
    D.push({ g, tip, lab, n, sp, done: 0 });
  }
  const LAST = Math.PI / 2 - 0.02,
    gap = cv.getLength() / (N - 1),
    LEAN = Math.acos(clamp(TH / gap, 0.1, 0.95)) + 0.1;
  let hv = false,
    last = null,
    small = false;
  el.onpointermove = (e) => {
    hv = mode % 2 === 0 && k.pick(e, [D[0].g]) === 0;
    el.classList.toggle('point', hv);
  };
  el.onclick = (e) => {
    if (
      k.pick(
        e,
        D.map((d) => d.g),
      ) >= 0 &&
      mode % 2 === 0
    )
      act();
  };
  reg('ripple', (t) => {
    k.size((w, h, a) => {
      small = w < 760;
      if (small) {
        cam.fov = 27;
        cam.position.set(-1.5, 13.5, 20.5);
        cam.lookAt(0.25, 0.6, 0.3);
      } else {
        cam.fov = 30;
        const d = 1.1 * Math.max(1, 1.62 / a);
        cam.position.set(-2.4 * d, 11.5 * d, 19.5 * d);
        cam.lookAt(0, 0, -0.4);
        cam.setViewOffset(w, h, w * 0.035, -h * 0.165, w, h);
      }
    });
    const dt = last === null ? 0.016 : Math.min(0.05, t - last);
    last = t;
    if (mode === 1) {
      k0 = still ? 1e3 : k0 + dt;
      if (k0 > N * 0.135 + 0.9) ((mode = 2), (push.disabled = false), (push.textContent = 'Hand out the work'));
    }
    if (mode === 3) {
      k0 = still ? -1e3 : Math.min(k0, N * 0.135 + 0.9) - dt * 1.5;
      if (k0 <= 0) {
        k0 = 0;
        mode = 4;
        push.disabled = false;
        push.textContent = 'Set them up again';
      }
    }
    D.forEach((d, i) => {
      const s = (k0 - i * 0.135) / 0.42,
        q = clamp(s),
        e = q * q * (1.6 - 0.6 * q),
        end = i === N - 1 ? LAST : LEAN;
      d.tip.rotation.x = e * end + (i === 0 && !k0 ? (hv ? 0.12 : 0.03 + 0.025 * Math.sin(t * 2.4)) : 0);
      if (d.sp && d.n >= 0) {
        if (mode === 1 && q > 0.6 && said === d.n) {
          said++;
          const h = HIT[d.n],
            l = document.createElement('li');
          l.innerHTML = '<b style="font-weight:500"></b><span></span>';
          l.children[0].textContent = h[1];
          l.children[1].textContent = h[2];
          list.append(l);
        }
        const ok = mode >= 3 && q < 0.4;
        if (ok !== !!d.done) {
          d.done = ok;
          d.lab.paint(ok ? 1 : 0);
          const l = list.children[d.n];
          if (ok && l && !l.querySelector('em')) {
            const m = document.createElement('em');
            m.textContent = HIT[d.n][3] === 'You' ? 'You’re on it' : HIT[d.n][3] + ' is on it';
            l.lastChild.replaceWith(m);
          }
        }
      }
    });
    k.R.render(S, cam);
  });
} catch (err) {
  console.error(err);
}
