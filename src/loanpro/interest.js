import { $, inr, reg, still } from '../kit.js';

// One coin is ₹1,000 of interest on ₹1,00,000. Misreading the rate buries the screen in coins.
const cv = $('coins'),
  x = cv.getContext('2d'),
  months = $('months'),
  mis = $('mis');
const coins = [];
let wrong = false,
  key = '',
  last = null,
  W = 0,
  H = 0;
const target = () => months.value * (wrong ? 24 : 2);
const text = () => {
  const n = +months.value;
  $('mn').textContent = n === 1 ? '1 month' : `${n} months`;
  $('how').textContent = wrong ? 'Read as 24% a month' : 'Read as 24% a year';
  $('owed').textContent = inr(target() * 1000);
  mis.textContent = wrong ? 'Read it correctly' : 'Now misread it';
  mis.setAttribute('aria-pressed', wrong);
};
months.oninput = text;
mis.onclick = () => {
  wrong = !wrong;
  text();
};
text();
const coin = (px, py, r, th) => {
  const ry = r * 0.3;
  x.fillStyle = '#b06a08';
  x.beginPath();
  x.ellipse(px, py + th, r, ry, 0, 0, 7);
  x.fill();
  x.fillRect(px - r, py, 2 * r, th);
  x.strokeStyle = '#7a4304';
  x.lineWidth = 1;
  x.beginPath();
  x.ellipse(px, py + th, r, ry, 0, 0, Math.PI);
  x.stroke();
  x.fillStyle = '#ffcf4d';
  x.beginPath();
  x.ellipse(px, py, r, ry, 0, 0, 7);
  x.fill();
  x.strokeStyle = '#c98a12';
  x.lineWidth = Math.max(1, r * 0.05);
  x.beginPath();
  x.ellipse(px, py, r * 0.72, ry * 0.7, 0, 0, 7);
  x.stroke();
};
reg('interest', (t) => {
  const d = Math.min(devicePixelRatio, 2),
    dt = last === null ? 0.016 : Math.min(0.05, t - last);
  last = t;
  if (key !== cv.clientWidth + 'x' + cv.clientHeight) {
    W = cv.clientWidth;
    H = cv.clientHeight;
    key = W + 'x' + H;
    cv.width = W * d;
    cv.height = H * d;
  }
  const n = target(),
    HIGH = W < 760 ? 36 : 18,
    cols = 288 / HIGH,
    slot = W / cols,
    r = slot * 0.46,
    th = Math.min(slot * 0.26, (H - r) / (HIGH + 1.2));
  if (coins.length < n) {
    const add = still ? n : Math.max(1, Math.ceil((n - coins.length) * dt * 4));
    for (let i = 0; i < add && coins.length < n; i++)
      coins.push({ y: -40 - Math.random() * 60, v: 0, j: (Math.random() - 0.5) * 0.12 });
  } else if (coins.length > n)
    coins.length = Math.max(n, coins.length - (still ? 999 : Math.ceil((coins.length - n) * dt * 9)));
  x.setTransform(d, 0, 0, d, 0, 0);
  x.clearRect(0, 0, W, H);
  coins.forEach((c, i) => {
    const col = Math.floor(i / HIGH),
      up = i % HIGH,
      floor = H - r * 0.32 - th * (up + 1);
    if (c.y < floor) {
      c.v += 2600 * dt;
      c.y = still ? floor : Math.min(floor, c.y + c.v * dt);
    } else c.y = floor;
    coin((col + 0.5 + c.j) * slot, c.y, r, th);
  });
});
