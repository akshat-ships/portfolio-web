import { $, wait } from '../kit.js';
import { ROWS } from './loans.js';

// Find one loan in a paper register, then let LoanPro find it.
const spread = $('spread'),
  task = $('task'),
  ask = $('ask'),
  find = $('find'),
  card = $('card'),
  typed = $('typed');
const GOAL = 17;
// a shop's register is in the order people came, not in a helpful one
const order = [6, 1, 13, 9, 22, 4, 11, 0, 15, 19, 5, 8, 20, 2, 12, 23, 7, 14, 17, 3, 10, 21, 16, 18];
spread.innerHTML = [order.slice(0, 12), order.slice(12)]
  .map(
    (page) =>
      `<div class="page">${page.map((i) => `<button type="button" data-i="${i}"><span>${ROWS[i][0]}</span><span>${ROWS[i][1]}</span><span>${ROWS[i][2]}</span><span>${ROWS[i][3]}</span><span>${ROWS[i][4]}</span></button>`).join('')}</div>`,
  )
  .join('');
const rows = [...spread.querySelectorAll('button')];
let start = 0,
  wrong = 0;
new IntersectionObserver(
  (v, o) => {
    if (v[0].isIntersecting) {
      start = performance.now();
      o.disconnect();
    }
  },
  { threshold: 0.35 },
).observe(spread);

const button = (text, act) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = act;
  ask.replaceChildren(b);
  return b;
};
const solve = (gaveUp) => {
  const secs = Math.max(1, Math.round((performance.now() - (start || performance.now())) / 1000));
  rows.forEach((r) => (r.disabled = true));
  rows.find((r) => +r.dataset.i === GOAL).classList.add('got');
  task.textContent = gaveUp
    ? 'It was loan 118. Now ask LoanPro.'
    : `Found it, in ${secs} ${secs === 1 ? 'second' : 'seconds'}. Now ask LoanPro.`;
  button('Search for Meena Joshi', search).focus({ preventScroll: true });
};
rows.forEach(
  (r) =>
    (r.onclick = () => {
      const i = +r.dataset.i;
      if (i === GOAL) return solve(false);
      wrong++;
      r.classList.remove('no');
      void r.offsetWidth;
      r.classList.add('no');
      task.textContent =
        i === 1
          ? 'Right name, wrong loan. That one is a nose ring.'
          : ROWS[i][1].includes('Joshi')
            ? `That’s ${ROWS[i][1]}. Look again.`
            : 'Not hers. Look again.';
    }),
);
$('giveup').onclick = () => solve(true);

async function search() {
  ask.replaceChildren();
  spread.classList.add('away');
  find.hidden = false;
  for (const c of 'Meena Joshi, chain') {
    typed.textContent += c;
    await wait(38);
  }
  card.hidden = false;
  task.textContent = 'One name, one loan. She has her chain back.';
  button('Try the register again', () => {
    spread.classList.remove('away');
    find.hidden = card.hidden = true;
    typed.textContent = '';
    rows.forEach((r) => {
      r.disabled = false;
      r.classList.remove('got', 'no');
    });
    task.textContent = 'Find her loan.';
    start = performance.now();
    button('I give up', () => solve(true));
  });
}
