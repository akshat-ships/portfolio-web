import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  $ = (i) => document.getElementById(i),
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ease = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
const through = (e) => {
    const r = e.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  },
  near = (e) => {
    const r = e.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  };
const mix = (a, b, k) => a + (b - a) * k;
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener(
  'pointermove',
  (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  },
  { passive: true },
);

const DR = [],
  reg = (id, f) => DR.push([$(id), f]);
// shared studio for the small 3D scenes: soft panels to reflect, one warm key light
const studio = (id, fov, o = {}) => {
  const T = THREE,
    el = $(id),
    R = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true }),
    S = new T.Scene(),
    cam = o.ortho ? new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100) : new T.PerspectiveCamera(fov, 1, 0.1, 100);
  R.toneMapping = T.NoToneMapping;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const e = new T.Scene();
  e.background = new T.Color(o.bg || '#8a7f74');
  const pane = (c, k, w, h, x, y, z) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    e.add(m);
  };
  pane('#fff', 7, 5, 2.5, -3, 7, 3);
  pane('#fff', 3, 1.6, 7, 8, 3, 2);
  pane('#fff', 2, 1.2, 6, -8, 2, -2);
  pane(o.bounce || '#ffffff', 0.8, 14, 6, 0, -7, 1);
  const pm = new T.PMREMGenerator(R);
  S.environment = pm.fromScene(e, 0.03).texture;
  pm.dispose();
  S.environmentIntensity = o.env || 0.6;
  const key = new T.DirectionalLight('#fff4e6', o.key || 2);
  key.position.set(...(o.sun || [-5, 9, 6]));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const q = o.reach || 7;
  Object.assign(key.shadow.camera, { left: -q, right: q, top: q, bottom: -q, far: 40 });
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.03;
  S.add(key, key.target);
  const M = (c, r = 0.45, x = {}) =>
      new T.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.4, clearcoatRoughness: 0.35, ...x }),
    add = (g, m, p, x = 0, y = 0, z = 0) => {
      const n = new T.Mesh(g, typeof m === 'string' ? M(m) : m);
      n.position.set(x, y, z);
      n.castShadow = n.receiveShadow = true;
      p.add(n);
      return n;
    },
    box = (w, h, d, r, m, p, x, y, z) => add(new RoundedBoxGeometry(w, h, d, 5, r), m, p, x, y, z);
  const ground = new T.Mesh(
    new T.PlaneGeometry(80, 80),
    new T.ShadowMaterial({ color: o.shade || '#000', opacity: o.dark || 0.35 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  S.add(ground);
  const tex = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d'),
      t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.paint = (...a) => {
      f(x, w, h, ...a);
      t.needsUpdate = true;
    };
    return t;
  };
  let w0 = 0,
    h0 = 0;
  const size = (fit) => {
    const W = el.clientWidth,
      H = el.clientHeight;
    if (W !== w0 || H !== h0) {
      w0 = W;
      h0 = H;
      R.setPixelRatio(Math.min(devicePixelRatio, 2));
      R.setSize(W, H, false);
      cam.aspect = W / H;
      fit(W, H, W / H);
      cam.updateProjectionMatrix();
    }
  };
  const ray = new T.Raycaster(),
    v2 = new T.Vector2(),
    pick = (ev, list) => {
      const r = el.getBoundingClientRect();
      v2.set(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2);
      ray.setFromCamera(v2, cam);
      const h = ray.intersectObjects(list, true)[0];
      if (!h) return -1;
      let n = h.object;
      while (n && list.indexOf(n) < 0) n = n.parent;
      return list.indexOf(n);
    };
  return { T, el, R, S, cam, M, add, box, tex, size, pick, ground };
};
const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms)),
  inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
// Sections far below load their scene shortly before the visitor reaches them.
export const lazy = (id, load, font) => {
  const e = $(id);
  let on = false;
  const go = async () => {
    if (on) return;
    on = true;
    await fonts;
    if (font) await document.fonts.load(font, 'A₹').catch(() => {});
    await load();
  };
  new IntersectionObserver(
    (v, o) => {
      if (v.some((x) => x.isIntersecting)) {
        o.disconnect();
        go();
      }
    },
    { rootMargin: '120% 0px' },
  ).observe(e);
  return go;
};
const fonts = Promise.all(
  [
    '600 20px Archivo',
    '800 20px Archivo',
    '600 20px Newsreader',
    '700 20px "Plus Jakarta Sans"',
    '500 20px "Instrument Sans"',
  ].map((f) => document.fonts.load(f, 'A₹')),
).catch(() => {});
function draw(t) {
  mouse.sx += (mouse.x - mouse.sx) * 0.06;
  mouse.sy += (mouse.y - mouse.sy) * 0.06;
  for (const [e, f] of DR) if (near(e)) f(t);
}
const t0 = performance.now();
const loop = (n) => {
  if (!window.HOLD && !document.hidden) draw((n - t0) / 1000);
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

// used by the automated checks to step the scenes frame by frame
window.DRAW = draw;
export { THREE, RoundedBoxGeometry, still, $, clamp, ease, through, near, mix, mouse, reg, studio, wait, inr };
