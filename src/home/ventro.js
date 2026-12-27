import { still, $, mix, reg } from '../kit.js';

// ---- Ventro: what they say on top, what they funded underneath ----
const V = [
  ['Harbour Street', '“Health is our first love.”', 1, '1 of 10 deals is in health. 7 are in payments.'],
  ['Nine Acre', '“We back people fixing care.”', 7, '7 of 10 deals are in health. 3 are this quarter.'],
  ['Tall Oak', '“The clinic is the next frontier.”', 0, '0 of 10 deals are in health. It has never funded a clinic.'],
];
const A = $('layA'),
  B = $('layB'),
  L = $('lens'),
  P = $('picks'),
  q = $('vq'),
  ask = q.textContent;
A.innerHTML = V.map((v) => `<div><p class="nm">${v[0]}</p><p class="say">${v[1]}</p></div>`).join('');
B.innerHTML = V.map(
  (v) =>
    `<div><p class="nm">${v[0]}, last 10 deals</p><div class="deals">${Array.from({ length: 10 }, (_, i) => `<i class="${i < v[2] ? 'h' : ''}"></i>`).join('')}</div><p class="cnt">${v[3]}</p></div>`,
).join('');
let tx = 0.2,
  ty = 0.5,
  cx = 0.2,
  cy = 0.5,
  inside = false,
  full = 0,
  fr = 0,
  seen = false,
  foc = -1;
L.onpointermove = (e) => {
  const r = L.getBoundingClientRect();
  tx = (e.clientX - r.left) / r.width;
  ty = (e.clientY - r.top) / r.height;
  inside = seen = true;
};
L.onpointerdown = L.onpointermove;
L.onpointerleave = (e) => {
  inside = false;
};
const start = () => {
  full = 0;
  q.textContent = ask;
  P.replaceChildren(
    ...V.map((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'Pitch ' + v[0];
      b.onfocus = () => {
        if (b.matches(':focus-visible')) foc = i;
      };
      b.onblur = () => (foc = -1);
      b.onclick = () => {
        full = 1;
        foc = -1;
        B.removeAttribute('aria-hidden');
        q.textContent =
          i === 1
            ? 'Good pick. Nine Acre says health, and its deals say it too.'
            : `${v[0]} says health. Its deals say something else. Try Nine Acre.`;
        const a = document.createElement('button');
        a.type = 'button';
        a.textContent = 'Look again';
        a.onclick = () => {
          B.setAttribute('aria-hidden', 'true');
          start();
        };
        P.replaceChildren(a);
        a.focus({ preventScroll: true });
      };
      return b;
    }),
  );
};
q.setAttribute('aria-live', 'polite');
start();
reg('ventro', (t) => {
  const w = L.clientWidth,
    h = L.clientHeight,
    ph = innerWidth < 760;
  if (foc >= 0) {
    tx = (foc + 0.5) / 3;
    ty = 0.62;
  } else if (!inside && !full) {
    tx = 0.5 + 0.34 * Math.sin(t * 0.55);
    ty = 0.6 + 0.16 * Math.sin(t * 1.1);
  }
  const l = still ? 1 : inside ? 0.28 : 0.08;
  cx += (tx - cx) * l;
  cy += (ty - cy) * l;
  fr += ((full ? 1 : 0) - fr) * (still ? 1 : 0.09);
  const r = mix(ph ? 74 : Math.min(190, w * 0.15), Math.hypot(w, h), fr * fr);
  L.style.setProperty('--x', cx * 100 + '%');
  L.style.setProperty('--y', cy * 100 + '%');
  L.style.setProperty('--r', r + 'px');
  L.style.setProperty('--o', fr > 0.3 ? 0 : 1);
});
