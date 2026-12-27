import '../fonts.css';
import '../base.css';
import './home.css';
import { lazy } from '../kit.js';
import './gallery.js';

const scenes = [
  lazy('stackivo', () => import('./stackivo.js')),
  lazy('loanpro', () => import('./loanpro.js')),
  lazy('growth', () => import('./growth-ops.js')),
  lazy('ripple', () => import('./ripple.js')),
  lazy('ruleledger', () => import('./ruleledger.js')),
  lazy('ventro', () => import('./ventro.js')),
];

// Once the opening is up, get the rest ready one at a time, so flying into a screen never lands on an empty section.
addEventListener('load', async () => {
  for (const start of scenes) {
    await new Promise((r) => setTimeout(r, 900));
    await start();
  }
});
