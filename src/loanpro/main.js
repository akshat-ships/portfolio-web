import '../fonts.css';
import '../base.css';
import './loanpro.css';
import { lazy } from '../kit.js';
import './register.js';
import './closing-time.js';
import './versions.js';

lazy('top', () => import('./book.js'), '400 30px Kalam');
lazy('interest', () => import('./interest.js'));
