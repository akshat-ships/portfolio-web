import { still, $, reg, wait } from '../kit.js';

// ---- RuleLedger: a flip board that winds back to the rule that applied ----
const Q = [
  {
    q: 'A customer wants to return shoes they bought 20 days ago. Can they?',
    now: ['RETURNS', '14 DAYS'],
    then: ['RETURNS', '30 DAYS'],
    yes: 1,
    why: 'When they bought them, the rule was 30 days.',
    src: '“From Monday, returns are 14 days, not 30.”',
    by: 'Head of support, in the team chat',
  },
  {
    q: 'Someone paid ₹4,000 for a client dinner last month. Do they need a receipt?',
    now: ['RECEIPTS', 'OVER ₹2,000'],
    then: ['RECEIPTS', 'OVER ₹5,000'],
    yes: 0,
    why: 'Back then, only bills over ₹5,000 needed one.',
    src: '“Receipts are now needed above ₹2,000.”',
    by: 'Finance, in an email to all staff',
  },
  {
    q: 'An ₹80,000 invoice was paid before the last change. Did it need two approvals?',
    now: ['2 APPROVALS', 'OVER ₹1 LAKH'],
    then: ['2 APPROVALS', 'OVER ₹50,000'],
    yes: 1,
    why: 'At the time, anything over ₹50,000 needed two.',
    src: '“Second approval starts at ₹1 lakh from now on.”',
    by: 'The approvals sheet, row 12',
  },
];
const C = 12,
  cv = $('flap'),
  x = cv.getContext('2d'),
  AB = ' ABCDEFGHIJKLMNOPRSTUVY₹0123456789,',
  cells = Array.from({ length: 3 * C }, () => ({ c: ' ', nx: ' ', to: ' ', k: 1, w: 0 }));
let i = 0,
  back = 0,
  kk = '',
  dirty = true;
const set = (a, b, c) => {
  [a, b, c].forEach((s, r) => {
    for (let j = 0; j < C; j++) {
      const o = cells[r * C + j];
      o.to = s[j] || ' ';
      o.w = j * 0.035 + r * 0.1;
      o.left = o.to === o.c && o.k === 1 ? 0 : 3 + ((j * 7 + r * 3) % 4);
    }
  });
  cv.setAttribute('aria-label', `A flip board. ${a}: ${b}. ${c}.`);
  dirty = true;
};
const btn = (L) =>
  $('rb').replaceChildren(
    ...L.map(([s, f]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      b.onclick = f;
      return b;
    }),
  );
const show = () => set(...Q[i].now, 'RULE TODAY'),
  ask = () => {
    back = 0;
    $('rq').hidden = false;
    $('rq').textContent = Q[i].q;
    $('ra').replaceChildren();
    show();
    btn([
      ['Yes', () => ans(1)],
      ['No', () => ans(0)],
    ]);
  };
const ans = async (a) => {
  const q = Q[i];
  btn([]);
  set(...q.then, 'RULE THEN');
  await wait(1500);
  const b = document.createElement('b'),
    c = document.createElement('blockquote'),
    d = document.createElement('cite');
  b.textContent = `${a === q.yes ? 'Right' : 'Not quite'}. ${q.yes ? 'Yes' : 'No'}. ${q.why}`;
  c.textContent = q.src;
  d.textContent = q.by + ', which is where the rule changed';
  c.append(d);
  $('rq').hidden = true;
  $('ra').replaceChildren(b, c);
  back = 1;
  const flip = () => {
      back ^= 1;
      back ? set(...q.then, 'RULE THEN') : show();
      btn([
        [back ? 'Show today’s rule' : 'Wind it back', flip],
        ['Next question', next],
      ]);
    },
    next = () => {
      i = (i + 1) % Q.length;
      ask();
    };
  btn([
    ['Show today’s rule', flip],
    ['Next question', next],
  ]);
};
const half = (ch, X, Y, w, h, up, s, sh) => {
  x.save();
  x.beginPath();
  if (up) x.rect(X, Y + h / 2 - (h / 2) * s, w, (h / 2) * s);
  else x.rect(X, Y + h / 2, w, (h / 2) * s);
  x.clip();
  x.translate(0, Y + h / 2);
  x.scale(1, s);
  x.fillStyle = up ? '#1b1c1b' : '#161716';
  x.beginPath();
  x.roundRect(X, -h / 2, w, h, w * 0.07);
  x.fill();
  x.fillStyle = '#f6f3ea';
  x.font = `600 ${h * 0.8}px Archivo,Arial`;
  x.textAlign = 'center';
  x.fillText(ch, X + w / 2, h * 0.285, w * 0.86);
  if (sh) {
    x.fillStyle = `rgba(0,0,0,${sh})`;
    x.fillRect(X, -h / 2, w, h);
  }
  x.restore();
};
let last = null;
reg('ruleledger', (t) => {
  const W = cv.clientWidth,
    H = cv.clientHeight,
    d = Math.min(devicePixelRatio, 2),
    dt = last === null ? 0.016 : Math.min(0.05, t - last);
  last = t;
  if (kk !== W + 'x' + H) {
    kk = W + 'x' + H;
    cv.width = W * d;
    cv.height = H * d;
    dirty = true;
  }
  let mv = false;
  for (const o of cells) {
    if (o.k < 1) {
      o.k = Math.min(1, o.k + dt * 13);
      mv = true;
      if (o.k === 1) o.c = o.nx;
    } else if (o.left) {
      mv = true;
      if (o.w > 0) o.w -= dt;
      else {
        o.left--;
        o.nx = o.left ? AB[Math.floor(Math.random() * AB.length)] : o.to;
        o.k = 0;
      }
    }
    if (still && (o.left || o.k < 1)) {
      o.c = o.to;
      o.left = 0;
      o.k = 1;
    }
  }
  if (!mv && !dirty) return;
  dirty = mv;
  x.setTransform(d, 0, 0, d, 0, 0);
  x.clearRect(0, 0, W, H);
  x.fillStyle = '#0a0b0a';
  x.beginPath();
  x.roundRect(0, 0, W, H, W * 0.008);
  x.fill();
  const pad = W * 0.014,
    g = W * 0.005,
    cw = (W - 2 * pad - (C - 1) * g) / C,
    rh = (H - 2 * pad - 2 * g * 2) / 3;
  cells.forEach((o, n) => {
    const X = pad + (n % C) * (cw + g),
      Y = pad + Math.floor(n / C) * (rh + g * 2),
      k = o.k;
    if (k >= 1) {
      half(o.c, X, Y, cw, rh, 1, 1);
      half(o.c, X, Y, cw, rh, 0, 1);
    } else {
      half(o.nx, X, Y, cw, rh, 1, 1);
      half(o.c, X, Y, cw, rh, 0, 1);
      if (k < 0.5) half(o.c, X, Y, cw, rh, 1, Math.cos(k * Math.PI), k * 0.8);
      else half(o.nx, X, Y, cw, rh, 0, -Math.cos(k * Math.PI), (1 - k) * 0.8);
    }
    x.fillStyle = '#050605';
    x.fillRect(X, Y + rh / 2 - Math.max(1, rh * 0.008), cw, Math.max(2, rh * 0.016));
  });
});
document.fonts && document.fonts.ready.then(() => (dirty = true));
ask();
