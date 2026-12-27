import { $ } from '../kit.js';

// Each question moves the dashboard to its answer. Boxes are x, y, width and height as a share of the picture.
const QS = [
  ['How much did we lend?', [0.265, 0.02, 0.23, 0.295]],
  ['How much gold is in the safe?', [0.022, 0.505, 0.285, 0.175]],
  ['How much cash should be in the drawer?', [0.362, 0.508, 0.278, 0.24]],
  ['What came in as interest?', [0.747, 0.02, 0.232, 0.295]],
];
const img = $('dash'),
  ring = $('ring'),
  box = $('screen'),
  qs = $('qs');
let now = -1;
qs.innerHTML = QS.map((q) => `<button type="button" aria-pressed="false">${q[0]}</button>`).join('');
const buttons = [...qs.children];
const place = () => {
  const W = box.clientWidth,
    H = box.clientHeight,
    base = Math.max(W / 1780, H / 860);
  let s = base,
    x = 0,
    y = 0;
  if (now >= 0) {
    const [bx, by, bw, bh] = QS[now][1];
    s = Math.min((W * 0.62) / (bw * 1780), (H * 0.56) / (bh * 860));
    x = W / 2 - (bx + bw / 2) * 1780 * s;
    y = H / 2 - (by + bh / 2) * 860 * s;
    x = Math.min(0, Math.max(W - 1780 * s, x));
    y = Math.min(0, Math.max(H - 860 * s, y));
    ring.style.cssText = `left:${x + bx * 1780 * s - 8}px;top:${y + by * 860 * s - 8}px;width:${bw * 1780 * s + 16}px;height:${bh * 860 * s + 16}px;opacity:1`;
  } else ring.style.opacity = 0;
  img.style.transform = `translate(${x}px,${y}px) scale(${s})`;
};
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      now = now === i ? -1 : i;
      buttons.forEach((c, j) => c.setAttribute('aria-pressed', j === now));
      place();
    }),
);
new ResizeObserver(place).observe(box);
place();
