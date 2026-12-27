import { still, $, clamp, ease, near, mix, reg, studio, wait } from '../kit.js';

// ---- Growth Ops: a sorting line. The machine scores, the visitor makes the close calls ----
const CO = [
  ['Northlane', 84, 'Selling to big companies. No security certificate yet.'],
  ['Pocketfern', 31, 'Sells to shoppers, not businesses.'],
  ['Quillbase', 58, 'Growing fast, but nobody there owns security.'],
  ['Tallyroom', 76, 'Hiring its first security lead.'],
  ['Mossbox', 22, 'Already certified.'],
  ['Dockyard', 64, 'Big customers are asking, but it’s a small team.'],
];
const say = (a, b) => {
    const [h, p] = $('gmsg').children;
    h.textContent = a;
    p.textContent = b || '';
  },
  btn = (...L) => {
    const g = $('gbtn');
    g.replaceChildren(
      ...L.map(([s, f, alt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = s;
        b.onclick = f;
        if (alt) b.className = 'alt';
        return b;
      }),
    );
  };
let go = 0,
  n = 0,
  held = null,
  kept = [],
  mail = 0,
  book = 0,
  clock = 0,
  state = [];
const reset = () => {
  go = n = mail = book = clock = 0;
  held = null;
  kept = [];
  state = CO.map((c, i) => ({ x: -7.4 - i * 3.1, v: 'on', y: 0, a: 0, z: 0 }));
  say('Six companies just raised money.', 'Which ones are worth an email?');
  btn([
    'Start the line',
    () => {
      go = 1;
      btn();
      say('Scoring…', 'Each company is scored out of 100, using evidence found on its own website.');
    },
  ]);
};
const decide = (k) => {
  const s = state[held];
  s.v = k ? 'pass' : 'drop';
  say(k ? `You kept ${CO[held][0]}.` : `You dropped ${CO[held][0]}.`, '');
  held = null;
  btn();
  $('growth').tabIndex = -1;
};
const done = () => {
  const c = CO[0];
  say(
    `${kept.length} of 6 are worth an email.`,
    `Draft to ${c[0]}: “Congratulations on the raise. Your larger customers will soon ask for security proof. Can I show you how teams get ready?”`,
  );
  btn([
    'Approve and send',
    async () => {
      btn();
      mail = 0.001;
      say('Sent, because you approved it.', 'From here the agent handles the replies.');
      await wait(1900);
      say('They replied: “Sounds useful. When?”', 'The agent offered three free times, never back to back.');
      await wait(2300);
      book = 1;
      say(
        'Call booked. Tuesday, 11:00 AM.',
        'You made two close calls and approved one email. The agent did the rest.',
      );
      btn(['Run it again', reset]);
    },
  ]);
};
reset();
try {
  const k = studio('belt', 0, {
      ortho: 1,
      bg: '#c9b06a',
      bounce: '#ffcf26',
      env: 0.75,
      key: 2.2,
      shade: '#7a5200',
      dark: 0.38,
      sun: [-5, 10, 7],
      reach: 11,
    }),
    { T, S, cam, add, box, M } = k,
    ink = M('#15120a', 0.5),
    grey = M('#3a3428', 0.5),
    white = M('#fffaf0', 0.55),
    red = M('#dd3a1e', 0.45);
  const bt = k.tex(1024, 128, (x, w, h) => {
    x.fillStyle = '#2a251a';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#3b3527';
    for (let i = 0; i < 16; i++) x.fillRect(i * 64, 0, 8, h);
  });
  bt.wrapS = T.RepeatWrapping;
  bt.repeat.x = 2;
  bt.paint();
  box(26, 0.5, 2.1, 0.2, ink, S, 0, 1.15, 0);
  const top = new T.Mesh(new T.PlaneGeometry(26, 1.7), new T.MeshStandardMaterial({ map: bt, roughness: 0.8 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 1.41;
  top.receiveShadow = true;
  S.add(top);
  for (let x = -11; x <= 11; x += 4.4) box(0.3, 1.1, 1.5, 0.08, grey, S, x, 0.55, 0);
  // scanner arch, with its score on top
  const ar = new T.Group();
  S.add(ar);
  ar.position.x = -1;
  box(0.55, 3.2, 0.4, 0.12, white, ar, 0, 2.6, -1.35);
  box(0.55, 3.2, 0.4, 0.12, white, ar, 0, 2.6, 1.35);
  const hd = box(1.5, 1.5, 3.5, 0.2, white, ar, 0, 4.75, 0);
  const sg = k.tex(512, 220, (x, w, h, s, c) => {
    x.fillStyle = c;
    x.fillRect(0, 0, w, h);
    x.fillStyle = c === '#ffcf26' ? '#15120a' : '#fff';
    x.font = '800 190px Archivo,Arial';
    x.textAlign = 'center';
    x.fillText(s, w / 2, 177);
  });
  const sp = new T.Mesh(new T.PlaneGeometry(2.9, 1.24), new T.MeshBasicMaterial({ map: sg }));
  sp.position.set(0.78, 0, 0);
  sp.rotation.y = Math.PI / 2;
  hd.add(sp);
  const beam = new T.Mesh(
    new T.BoxGeometry(0.06, 2.6, 2.2),
    new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 }),
  );
  beam.position.set(-1, 2.75, 0);
  S.add(beam);
  // bin for the drops
  const bin = new T.Group();
  S.add(bin);
  bin.position.set(2.2, 0, 3.35);
  box(3.6, 0.95, 0.16, 0.06, red, bin, 0, 0.5, 1.1);
  box(3.6, 0.95, 0.16, 0.06, red, bin, 0, 0.5, -1.1);
  box(0.16, 0.95, 2.3, 0.06, red, bin, -1.75, 0.5, 0);
  box(0.16, 0.95, 2.3, 0.06, red, bin, 1.75, 0.5, 0);
  const B = CO.map((c, i) => {
    const g = new T.Group();
    S.add(g);
    const lab = k.tex(512, 512, (x, w, h) => {
      x.fillStyle = '#fffaf0';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#15120a';
      x.font = '800 270px Archivo,Arial';
      x.textAlign = 'center';
      x.fillText(c[0][0], w / 2, 300);
      x.font = '700 ' + Math.min(84, 820 / c[0].length) + 'px Archivo,Arial';
      x.fillText(c[0], w / 2, 430);
    });
    lab.paint();
    const m = box(1.36, 1.36, 1.36, 0.1, white, g, 0, 0.68, 0);
    for (const [ry, x, z] of [
      [0, 0, 0.685],
      [Math.PI / 2, 0.685, 0],
    ]) {
      const q = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), new T.MeshStandardMaterial({ map: lab, roughness: 0.7 }));
      q.position.set(x, 0.68, z);
      q.rotation.y = ry;
      g.add(q);
    }
    const tp = new T.Mesh(new T.BoxGeometry(1.38, 0.02, 0.26), M('#ffcf26', 0.5));
    tp.position.y = 1.365;
    g.add(tp);
    return g;
  });
  const en = new T.Group();
  S.add(en);
  box(1.9, 1.2, 0.08, 0.03, white, en, 0, 0, 0);
  {
    const e = k.tex(380, 240, (x, w, h) => {
      x.fillStyle = '#fffaf0';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#15120a';
      x.lineWidth = 9;
      x.beginPath();
      x.moveTo(8, 8);
      x.lineTo(w / 2, h * 0.6);
      x.lineTo(w - 8, 8);
      x.stroke();
      x.fillStyle = '#dd3a1e';
      x.beginPath();
      x.arc(w / 2, h * 0.6, 28, 0, 7);
      x.fill();
    });
    e.paint();
    const q = new T.Mesh(new T.PlaneGeometry(1.86, 1.16), new T.MeshBasicMaterial({ map: e }));
    q.position.z = 0.05;
    en.add(q);
  }
  const cal = new T.Group();
  S.add(cal);
  box(2.6, 2.6, 0.3, 0.14, white, cal, 0, 1.3, 0);
  box(2.62, 0.66, 0.34, 0.14, red, cal, 0, 2.3, 0);
  {
    const e = k.tex(400, 300, (x, w, h) => {
      x.fillStyle = '#fffaf0';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#15120a';
      x.textAlign = 'center';
      x.font = '800 120px Archivo,Arial';
      x.fillText('Tue', w / 2, 130);
      x.font = '700 74px Archivo,Arial';
      x.fillText('11:00', w / 2, 232);
    });
    e.paint();
    const q = new T.Mesh(new T.PlaneGeometry(2.3, 1.72), new T.MeshBasicMaterial({ map: e }));
    q.position.set(0, 0.97, 0.16);
    cal.add(q);
  }
  let last = null,
    sign = '',
    off = 0,
    ph = false,
    cz = 0;
  const put = (s, c) => {
    if (sign !== s + c) {
      sign = s + c;
      sg.paint(s, c);
    }
  };
  put('0', '#15120a');
  reg('growth', (t) => {
    k.size((w, h, a) => {
      ph = w < 760;
      const v = ph ? 4.7 : Math.max(4.7, 8 / a);
      cam.left = -v * a;
      cam.right = v * a;
      cam.top = v;
      cam.bottom = -v;
      cam.position.set(12, 11.5, 19);
      cam.lookAt(ph ? -0.2 : 0.6, ph ? 2.05 : 2.75, 0);
    });
    const dt = last === null || still ? 0.016 : Math.min(0.05, t - last);
    last = t;
    const stop = held !== null;
    let near = 9,
      ni = -1;
    if (go && !stop) {
      off += dt * 2.5;
      state.forEach((s, i) => {
        if (s.v === 'on' || s.v === 'pass' || s.v === 'mid') s.x += dt * 2.5;
      });
    }
    state.forEach((s, i) => {
      const c = CO[i],
        g = B[i];
      if (s.v === 'on' && s.x >= -1) {
        if (c[1] >= 70) {
          s.v = 'pass';
          say(`${c[0]}: ${c[1]}. In.`, c[2]);
        } else if (c[1] < 40) {
          s.v = 'mid';
          say(`${c[0]}: ${c[1]}. Out.`, c[2]);
        } else {
          s.x = -1;
          s.v = 'held';
          held = i;
          say(`${c[0]}: ${c[1]}. Your call.`, c[2]);
          btn(['Keep it', () => decide(1)], ['Drop it', () => decide(0), 1]);
        }
      }
      if (s.v === 'mid' && s.x >= 2) s.v = 'drop';
      if (s.v === 'drop') {
        s.a = Math.min(1, s.a + dt * 1.15);
        if (s.a === 1) {
          s.v = 'gone';
        }
      }
      if (s.v === 'pass' && s.x > 4.6) {
        s.v = 'kept';
        s.a = 0;
        s.slot = kept.length;
        kept.push(i);
      }
      if (s.v === 'kept') s.a = Math.min(1, s.a + dt * 1.6);
      const d = Math.abs(s.x + 1);
      if (d < near && (s.v === 'on' || s.v === 'held' || s.v === 'pass' || s.v === 'mid')) {
        near = d;
        ni = i;
      }
      let x = s.x,
        y = 1.42,
        z = 0,
        r = 0,
        sc = 1;
      if (s.v === 'drop' || s.v === 'gone') {
        const q = s.a;
        x = mix(s.x, 2.2 + ((i % 3) - 1) * 0.75, ease(q));
        z = 3.35 * ease(q * 1.25);
        y = 1.42 + Math.sin(Math.min(1, q * 1.15) * Math.PI) * 1.1 - 1.3 * q * q + (i === 5 ? 0.55 * q : 0);
        r = q * 2.9;
      }
      if (s.v === 'kept') {
        const q = ease(s.a),
          sx = 6.3 + (s.slot % 2) * 1.6,
          sy = 1.42 + (s.slot >> 1) * 1.38;
        x = mix(s.x, ph ? sx - 3.4 : sx, q);
        y = mix(1.42, sy, q) + Math.sin(q * Math.PI) * 0.8;
      }
      g.position.set(x, y, z);
      g.rotation.set(s.v === 'kept' ? 0 : r * 0.5, s.v === 'kept' ? 0 : r * 0.3, 0);
      g.visible = x > -14;
    });
    if (go === 1 && state.every((s) => s.v === 'gone' || (s.v === 'kept' && s.a === 1))) {
      go = 2;
      done();
    }
    beam.material.opacity = go === 1 && near < 1.1 ? 0.55 * (1 - near / 1.1) + (stop ? 0.15 * Math.sin(t * 5) : 0) : 0;
    if (go === 1 && ni >= 0 && near < 1.3) {
      const c = CO[ni][1],
        k2 = clamp(1.4 - near),
        v = stop || state[ni].x > -1 ? c : Math.round(c * k2);
      put(String(v), state[ni].x < -1.02 ? '#15120a' : c >= 70 ? '#1c8a4c' : c < 40 ? '#dd3a1e' : '#ffcf26');
    } else if (!go) put('?', '#15120a');
    else if (go === 2) put(String(kept.length), '#1c8a4c');
    bt.offset.x = -off / 13;
    if (mail) mail = still ? 1 : Math.min(1, mail + dt * 0.75);
    const m = ease(mail),
      bx = ph ? 3.6 : 6.8;
    en.visible = mail > 0 && mail < 0.98;
    en.position.set(mix(bx, bx + 3, m), 3.8 + Math.sin(m * Math.PI) * 2.4 + m * 3.4, 1.6);
    en.rotation.set(-0.12, 0.5, m * 0.5 - 0.1);
    cz += ((book ? 1 : 0) - cz) * (still ? 1 : 0.11);
    cal.visible = cz > 0.01;
    const cs = cz * (1 + 0.12 * Math.sin(cz * Math.PI));
    cal.scale.setScalar(Math.max(0.01, cs) * (ph ? 0.95 : 1.15));
    cal.position.set(ph ? 0.9 : 3.1, mix(6, 1.42, ease(cz)), 0.55);
    cal.rotation.y = 0.55 + Math.sin(t * 1.3) * 0.06;
    k.R.render(S, cam);
  });
} catch (err) {
  console.error(err);
}
