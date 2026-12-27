import { $, still } from '../kit.js';

// The first version checked fingerprints: hold the reader until the print fills.
const ridges = [];
for (let i = 0; i < 9; i++) {
  const r = 12 + i * 15,
    top = 170 - i * 4,
    leg = 205 + i * 14 - (i > 5 ? (i - 5) * 26 : 0),
    skew = i % 2 ? 10 : -6;
  ridges.push(`M${150 - r} ${leg + skew}V${top}A${r} ${r * 1.06} 0 0 1 ${150 + r} ${top}V${leg + 40 - skew}`);
}
ridges.push('M118 262Q150 236 182 268', 'M96 300Q150 262 204 306', 'M112 344Q150 312 188 346');
$('print').innerHTML = ['', 'lit'].map((c) => ridges.map((d) => `<path class="${c}" d="${d}"/>`).join('')).join('');
const scan = $('scan'),
  said = $('scanned');
let amount = 0,
  held = false,
  running = false,
  matched = false;
const tick = () => {
  if (!matched) amount = Math.min(100, Math.max(0, amount + (held ? 1.5 : -3)));
  scan.style.setProperty('--k', amount + '%');
  if (amount >= 100 && !matched) {
    matched = true;
    said.textContent = 'Matched';
  }
  if (held || (amount > 0 && !matched)) requestAnimationFrame(tick);
  else running = false;
};
const press = (e) => {
  if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return;
  if (e.repeat) return;
  if (e.type === 'keydown') e.preventDefault();
  if (matched) amount = 0;
  matched = false;
  held = true;
  said.textContent = 'Keep holding';
  if (still) amount = 100;
  if (!running) {
    running = true;
    tick();
  }
};
const lift = () => {
  if (!held) return;
  held = false;
  if (!matched) said.textContent = 'Press and hold';
};
scan.addEventListener('pointerdown', press);
scan.addEventListener('keydown', press);
for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) scan.addEventListener(e, lift);
scan.addEventListener('contextmenu', (e) => e.preventDefault());

// One square for each endpoint the web version has to match. A pulse runs through them when they come into view.
const ends = $('ends');
ends.innerHTML = '<i></i>'.repeat(167);
new IntersectionObserver(
  (v) => {
    if (still || !v[0].isIntersecting) return;
    [...ends.children].forEach((c, i) => {
      setTimeout(() => c.classList.add('on'), i * 9);
      setTimeout(() => c.classList.remove('on'), i * 9 + 120);
    });
  },
  { threshold: 0.6 },
).observe(ends);
