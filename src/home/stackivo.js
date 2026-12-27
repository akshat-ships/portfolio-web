import { THREE, RoundedBoxGeometry, still, $, clamp, ease, mix, reg, wait } from '../kit.js';

// ---- Stackivo: the visitor plays a freelancer who is owed money ----
const CASES = [
  {
    say: 'It is with approvals. Will update you.',
    read: 'They say it is “with approvals”',
    block: 'Nobody has named the approver',
    msg: '₹15,000 is still open on my side. Could you tell me who is approving it, and when I should expect it?',
    reply: 'It’s with Meera. Friday.',
    date: 'Friday',
    ask: 'Friday. Did the ₹15,000 arrive?',
    end: '₹15,000 landed.',
    endp: 'They named the approver and a date. Stackivo saved the date, and you confirmed the money.',
  },
  {
    say: 'Oh, did you send the invoice?',
    read: 'They say there is no invoice',
    block: 'Nobody has said who should get it',
    msg: 'Sending the invoice for ₹15,000 again here. Could you confirm who should receive it, and the date it will be paid?',
    reply: 'Got it. Send it to accounts. Monday.',
    date: 'Monday',
    ask: 'Monday. Did the ₹15,000 arrive?',
    end: '₹15,000 landed.',
    endp: 'They said who handles it and gave a date. Stackivo saved the date, and you confirmed the money.',
  },
  {
    say: 'Can we do half now, half later?',
    read: 'They are offering part payment',
    block: '“Later” has no date',
    msg: 'Half now works for me. Please send ₹7,500 today, and confirm the date for the other ₹7,500 so I can note it.',
    reply: 'Sent ₹7,500. Rest on the 10th.',
    date: 'The 10th, for the other ₹7,500',
    ask: 'Did the first ₹7,500 arrive?',
    end: '₹7,500 landed. ₹7,500 has a date.',
    endp: '“Later” became a date in writing. Stackivo saved it, and will ask you about the rest.',
  },
];
const says = $('says'),
  found = $('found'),
  draft = $('draft'),
  mood = { read: 0, nod: 0, coin: 0, wave: 0, phone: [] };
let run = 0;
says.innerHTML = CASES.map((c) => `<button type="button">${c.say}</button>`).join('');
const sb = [...says.children];
const line = (b, s) => {
  const l = document.createElement('li');
  l.innerHTML =
    '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14"/><path d="M8.5 14.5l3.8 3.8 7.4-8" fill="none"/></svg><div><b></b><span></span></div>';
  l.querySelector('b').textContent = b;
  l.querySelector('span').textContent = s;
  found.append(l);
};
let cur = null;
sb.forEach(
  (b, i) =>
    (b.onclick = async () => {
      const me = ++run;
      cur = CASES[i];
      sb.forEach((x) => {
        x.disabled = true;
        x.classList.toggle('no', x !== b);
      });
      mood.phone = [[0, cur.say]];
      mood.read = 1;
      await wait(900);
      if (me !== run) return;
      line('Read the chat you pasted', cur.read);
      await wait(1000);
      if (me !== run) return;
      line('Found the blocker', cur.block);
      mood.nod = 1;
      await wait(700);
      if (me !== run) return;
      mood.read = 0;
      $('s2').hidden = false;
      $('yes').disabled = true;
      for (let k = 0; k <= cur.msg.length; k += 2) {
        draft.textContent = cur.msg.slice(0, k);
        await wait(18);
        if (me !== run) return;
      }
      draft.textContent = cur.msg;
      $('yes').disabled = false;
    }),
);
$('edit').onclick = () => {
  const on = draft.contentEditable !== 'true';
  draft.contentEditable = on;
  $('edit').textContent = on ? 'Done' : 'Edit';
  if (on) {
    draft.focus();
    getSelection().selectAllChildren(draft);
    getSelection().collapseToEnd();
  }
};
$('yes').onclick = async () => {
  const me = run;
  draft.contentEditable = false;
  $('edit').textContent = 'Edit';
  mood.phone = [...mood.phone, [1, draft.textContent]];
  mood.nod = 1;
  $('s2').hidden = true;
  found.replaceChildren();
  line('Sent, because you said yes', 'Nothing goes out without it');
  await wait(1500);
  if (me !== run) return;
  mood.phone = [...mood.phone, [0, cur.reply]];
  line('They replied', cur.reply);
  await wait(1700);
  if (me !== run) return;
  line('Saved the date', cur.date);
  await wait(1100);
  if (me !== run) return;
  $('askq').textContent = cur.ask;
  $('s4').hidden = false;
};
// Stackivo can't see the bank account, so the freelancer says whether the money came.
const settle = (came) => {
  mood.coin = came;
  $('end').textContent = came ? cur.end : 'Still open.';
  $('endp').textContent = came
    ? cur.endp
    : 'Stackivo keeps collecting, and drafts the next follow-up for you to approve.';
  $('s4').hidden = true;
  $('s3').hidden = false;
  $('again').focus({ preventScroll: true });
};
$('came').onclick = () => settle(1);
$('notyet').onclick = () => settle(0);
$('again').onclick = () => {
  run++;
  mood.coin = mood.read = 0;
  mood.phone = [];
  found.replaceChildren();
  $('s2').hidden = $('s3').hidden = $('s4').hidden = true;
  draft.textContent = '';
  sb.forEach((x) => {
    x.disabled = false;
    x.classList.remove('no');
  });
  sb[0].focus({ preventScroll: true });
};
let bot = () => {};
try {
  const T = THREE,
    R = new T.WebGLRenderer({ canvas: $('bot'), antialias: true, alpha: true }),
    S = new T.Scene(),
    cam = new T.PerspectiveCamera(20, 1, 0.1, 60);
  R.toneMapping = T.NoToneMapping;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  {
    const e = new T.Scene();
    e.background = new T.Color('#e9c2b2');
    const pane = (c, k, w, h, x, y, z) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      e.add(m);
    };
    pane('#ffffff', 6, 6, 3, -3, 7, 4);
    pane('#ffffff', 2.5, 2, 7, 8, 2, 3);
    pane('#ffd2bd', 1.4, 12, 4, 0, -7, 2);
    const pm = new T.PMREMGenerator(R);
    S.environment = pm.fromScene(e, 0.04).texture;
    pm.dispose();
  }
  S.environmentIntensity = 0.62;
  const key = new T.DirectionalLight('#fff6ee', 2.1);
  key.position.set(-4, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  key.shadow.radius = 8;
  key.shadow.normalBias = 0.03;
  S.add(key);
  const M = (c, r = 0.38) =>
      new T.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.55, clearcoatRoughness: 0.3 }),
    B = (w, h, d, r, c, p, x = 0, y = 0, z = 0) => {
      const o = new T.Mesh(new RoundedBoxGeometry(w, h, d, 8, r), typeof c === 'string' ? M(c) : c);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      p.add(o);
      return o;
    },
    ball = (r, c, p, x, y, z) => {
      const o = new T.Mesh(new T.SphereGeometry(r, 40, 28), typeof c === 'string' ? M(c) : c);
      o.position.set(x, y, z);
      o.castShadow = true;
      p.add(o);
      return o;
    };
  const man = new T.Group();
  S.add(man);
  const base = B(1.05, 0.5, 0.9, 0.25, '#ffb59a', man, 0, -1.62, 0),
    torso = B(1.55, 0.68, 1.1, 0.34, '#ff9068', man, 0, -1.02, 0),
    head = new T.Group();
  man.add(head);
  head.position.y = 0.28;
  B(1.95, 1.85, 1.5, 0.62, '#ff5a26', head);
  B(1.12, 0.24, 0.8, 0.12, '#ffa27f', head, 0, 1.06, 0);
  const dark = M('#1c2034', 0.22),
    white = new T.MeshBasicMaterial({ color: '#fff' }),
    eyes = [-0.43, 0.43].map((x) => {
      const g = new T.Group();
      g.position.set(x, 0.06, 0.71);
      head.add(g);
      const e = ball(0.17, dark, g, 0, 0, 0);
      e.scale.set(0.86, 1.25, 0.5);
      const s = ball(0.05, white, g, 0.045, 0.09, 0.085);
      s.castShadow = false;
      return { g, s };
    });
  const arc = (r, a, b, t) => {
    const c = new T.EllipseCurve(0, 0, r, r, a, b),
      q = new T.CatmullRomCurve3(c.getPoints(14).map((p) => new T.Vector3(p.x, p.y, 0)));
    return new T.TubeGeometry(q, 20, t, 10);
  };
  const mouth = new T.Mesh(arc(0.17, Math.PI * 1.12, Math.PI * 1.88, 0.034), dark);
  mouth.position.set(0, -0.24, 0.77);
  head.add(mouth);
  const big = new T.Mesh(
    new T.CircleGeometry(0.2, 32, Math.PI, Math.PI),
    new T.MeshBasicMaterial({ color: '#1c2034' }),
  );
  big.position.set(0, -0.24, 0.775);
  head.add(big);
  const brow = [-1, 1].map((s) => {
    const o = new T.Mesh(arc(0.17, Math.PI * 0.25, Math.PI * 0.75, 0.028), dark);
    o.position.set(s * 0.43, 0.25, 0.755);
    head.add(o);
    return o;
  });
  const hl = ball(0.27, '#ff5a26', man, -1.35, -1.0, 0.35),
    hr = new T.Group();
  man.add(hr);
  ball(0.27, '#ff5a26', hr, 0, -0.62, 0.0);
  const pc = document.createElement('canvas');
  pc.width = 360;
  pc.height = 640;
  const px = pc.getContext('2d'),
    pt = new T.CanvasTexture(pc);
  pt.colorSpace = T.SRGBColorSpace;
  pt.anisotropy = 8;
  const ph = B(0.98, 1.7, 0.1, 0.05, '#1c2034', hr, 0, 0.12, 0.0),
    scr = new T.Mesh(new T.PlaneGeometry(0.88, 1.56), new T.MeshBasicMaterial({ map: pt }));
  scr.position.set(0, 0.12, 0.056);
  hr.add(scr);
  let shown = '';
  function phone() {
    const k = JSON.stringify(mood.phone);
    if (k === shown) return;
    shown = k;
    px.fillStyle = '#eef2fb';
    px.fillRect(0, 0, 360, 640);
    px.fillStyle = '#10173a';
    px.font = '700 25px "Plus Jakarta Sans",Arial';
    px.fillText('Aster House', 22, 46);
    px.fillStyle = '#c9d1ea';
    px.fillRect(0, 64, 360, 2);
    let y = 84;
    px.font = '500 21px "Instrument Sans",Arial';
    if (!mood.phone.length) {
      px.fillStyle = '#fff';
      px.beginPath();
      px.roundRect(18, y, 120, 50, 16);
      px.fill();
      px.fillStyle = '#8a92b0';
      for (let i = 0; i < 3; i++) {
        px.beginPath();
        px.arc(52 + i * 26, y + 25, 6, 0, 7);
        px.fill();
      }
    }
    for (const [me, s] of mood.phone) {
      const ls = [];
      let l = '';
      for (const w of s.split(' ')) {
        if (px.measureText(l + w).width > 228) {
          ls.push(l);
          l = '';
        }
        l += w + ' ';
      }
      ls.push(l);
      const h = ls.length * 27 + 24,
        x = me ? 92 : 18;
      px.fillStyle = me ? '#ff7847' : '#fff';
      px.beginPath();
      px.roundRect(x, y, 252, h, 16);
      px.fill();
      px.fillStyle = '#10173a';
      ls.forEach((q, i) => px.fillText(q, x + 14, y + 32 + i * 27));
      y += h + 12;
    }
    pt.needsUpdate = true;
  }
  const cc = document.createElement('canvas');
  cc.width = cc.height = 256;
  const cx = cc.getContext('2d');
  cx.fillStyle = '#ffc12e';
  cx.fillRect(0, 0, 256, 256);
  cx.strokeStyle = '#e59a10';
  cx.lineWidth = 12;
  cx.beginPath();
  cx.arc(128, 128, 100, 0, 7);
  cx.stroke();
  cx.fillStyle = '#c97a00';
  cx.font = '800 150px Arial';
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillText('₹', 128, 136);
  const ct = new T.CanvasTexture(cc);
  ct.colorSpace = T.SRGBColorSpace;
  const gold = M('#ffb81f', 0.25),
    cf = new T.MeshPhysicalMaterial({ map: ct, roughness: 0.3, clearcoat: 0.6 }),
    coin = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.16, 56), [gold, cf, cf]),
    cg = new T.Group();
  coin.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  coin.castShadow = true;
  cg.add(coin);
  man.add(cg);
  const ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: '#c24a1c', opacity: 0.28 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.88;
  ground.receiveShadow = true;
  S.add(ground);
  const el = $('bot');
  let w0 = 0,
    h0 = 0,
    rd = 0,
    co = 0,
    nod = 0,
    bx = 0,
    by = 0,
    look = [0, 0];
  addEventListener(
    'pointermove',
    (e) => {
      const r = el.getBoundingClientRect();
      look = [
        clamp(((e.clientX - r.left - r.width * 0.45) / innerWidth) * 1.8, -1, 1),
        clamp(((e.clientY - r.top - r.height * 0.42) / innerHeight) * 1.8, -1, 1),
      ];
    },
    { passive: true },
  );
  let poke = 0;
  el.onclick = () => (poke = 1);
  bot = (t) => {
    const W = el.clientWidth,
      H = el.clientHeight;
    if (W !== w0 || H !== h0) {
      w0 = W;
      h0 = H;
      R.setPixelRatio(Math.min(devicePixelRatio, 2));
      R.setSize(W, H, false);
      cam.aspect = W / H;
      const d = Math.max(12.6, (12.6 * 0.94) / cam.aspect);
      cam.position.set(0, 0.35, d);
      cam.lookAt(0.12, -0.16, 0);
      cam.updateProjectionMatrix();
    }
    phone();
    const l = still ? 1 : 0.09;
    rd += (mood.read - rd) * l;
    co += (mood.coin - co) * l * 0.7;
    if (mood.nod) {
      nod = 1;
      mood.nod = 0;
    }
    nod *= 0.955;
    poke *= 0.95;
    const T0 = still ? 0 : t,
      tx = mix(look[0], 0.75, rd),
      ty = mix(look[1], 0.45, rd);
    bx += (tx - bx) * l;
    by += (ty - by) * l;
    const bob = Math.sin(T0 * 1.7),
      hop =
        Math.abs(Math.sin(T0 * 6)) * co * 0.16 * Math.max(0, 1 - (co > 0.98 ? 0.5 : 0)) +
        Math.sin(poke * Math.PI) * 0.3;
    man.position.y = hop;
    torso.position.y = -1.02 + bob * 0.02;
    head.position.y = 0.28 + bob * 0.04 - nod * Math.sin(nod * 9) * 0.05;
    head.rotation.set(by * 0.32 + nod * Math.sin(nod * 10) * 0.22, bx * 0.62, -bx * 0.06 + Math.sin(T0 * 0.9) * 0.02);
    torso.rotation.y = bx * 0.25;
    base.rotation.y = bx * 0.1;
    const bl = T0 % 4.1 < 0.13 ? 0.12 : 1;
    eyes.forEach((e) => {
      e.g.scale.y = bl;
      e.g.position.x += 0;
      e.s.position.set(0.045 + bx * 0.045, 0.09 - by * 0.07, 0.085);
    });
    brow.forEach((b, i) => {
      b.position.y = 0.27 + rd * -0.03 + co * 0.07 + poke * 0.1;
      b.rotation.z = (i ? -1 : 1) * rd * -0.22;
    });
    mouth.visible = co < 0.4 && poke < 0.3;
    big.visible = !mouth.visible;
    hl.position.set(-1.35 - co * 0.05, -1.0 + bob * 0.05 + co * (1.35 + 0.12 * Math.sin(T0 * 9)), 0.35);
    hr.position.set(1.5 - rd * 0.16, -0.42 - bob * 0.04 + rd * 0.14 - co * 0.1, 0.75 + rd * 0.1);
    hr.rotation.set(-0.06, -0.34 + rd * 0.12, -0.05);
    cg.position.set(-1.45, mix(4.2, 1.28, ease(co * 1.15)), 0.55);
    cg.rotation.y = T0 * 1.6 * (1 - 0.75 * co) + Math.sin(T0 * 1.4) * 0.3 * co;
    cg.visible = co > 0.02;
    R.render(S, cam);
  };
} catch (err) {
  console.error(err);
}

reg('stackivo', (t) => bot(t));
