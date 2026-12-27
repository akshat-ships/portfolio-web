import { THREE, still, $, clamp, ease, through, mix, mouse, reg } from '../kit.js';
import stackivoShot from './stackivo.webp';
import loanproShot from './loanpro.webp';
import rippleShot from './ripple.webp';
import ventroShot from './ventro.webp';

// ---- opening: a gallery hall. Scroll walks forward and back, hover shows what a screen is, click walks into it ----
const HALL = [
  ['Stackivo', 'Gets freelancers paid when a client goes quiet.', 'stackivo', stackivoShot, '#eef2fb'],
  ['LoanPro', 'Replaces the paper register in gold-loan shops.', 'loanpro', loanproShot, '#7c1212'],
  ['Growth Ops', 'Finds companies worth calling, and books the call.', 'growth', 0, '#ffcf26'],
  ['Ripple', 'Shows what else breaks when a plan changes.', 'ripple', rippleShot, '#1f4a3b'],
  ['RuleLedger', 'Knows today’s rule, and the one before it.', 'ruleledger', 1, '#dcdedb'],
  ['Ventro', 'Checks what investors say against their deals.', 'ventro', ventroShot, '#0b1322'],
];
const N = HALL.length,
  menu = $('menu'),
  openB = $('open'),
  hit = $('hit'),
  top = $('top'),
  veil = $('veil'),
  who = $('who');
menu.innerHTML = HALL.map((r) => `<button type="button">${r[0]}</button>`).join('');
const mb = [...menu.children];
const END = N + 0.55,
  travel = () => top.offsetHeight - innerHeight,
  walkTo = (i) => scrollTo({ top: top.offsetTop + travel() * (i / END), behavior: still ? 'auto' : 'smooth' });
let hov = -1,
  mh = -1,
  act = 0,
  shown = -1,
  fly = null,
  px = -1,
  py = -1,
  over = false;
const enter = (i) => {
  if (fly) return;
  const s = $(HALL[i][2]);
  if (still) return s.scrollIntoView();
  fly = { i, s, t: performance.now() };
};
mb.forEach((b, i) => {
  b.onclick = () => walkTo(i);
  b.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') mh = i;
  };
  b.onpointerleave = () => (mh = -1);
});
openB.onclick = () => enter(act);
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX;
    py = e.clientY;
    over = e.target === hit || openB.contains(e.target);
  },
  { passive: true },
);
try {
  const T = THREE,
    R = new T.WebGLRenderer({ canvas: $('room'), antialias: true }),
    S = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.05, 90),
    L = new T.TextureLoader(),
    G = new T.Group();
  S.add(G);
  const SW = 3.75,
    SH = 2.5,
    SY = 0.46,
    WW = 4.5,
    HH = 3.5,
    reach = (g) => -(N - 1) * g - 8.5;
  let GAP = 5.2,
    DZ = reach(5.2);
  const mk = () => {
      const c = document.createElement('canvas');
      c.width = 1050;
      c.height = 700;
      return c;
    },
    gc = mk(),
    gx = gc.getContext('2d'),
    rc = mk(),
    rx = rc.getContext('2d');
  const NUM = [84, 31, 58, 76, 22, 64];
  function growthArt(t) {
    gx.fillStyle = '#ffcf26';
    gx.fillRect(0, 0, 1050, 700);
    gx.fillStyle = '#15120a';
    gx.fillRect(0, 500, 1050, 46);
    gx.textAlign = 'center';
    const o = (t * 150) % 330;
    for (let i = -1; i < 5; i++) {
      const n = NUM[(((i - Math.floor((t * 150) / 330)) % 6) + 6) % 6],
        x = i * 330 + o,
        y = n < 40 ? clamp((x - 560) / 230) ** 2 * 420 : 0;
      gx.save();
      gx.translate(x, 390 + y);
      gx.rotate((y / 420) * 0.7);
      gx.fillStyle = n < 40 ? '#d4351c' : '#15120a';
      gx.fillRect(-110, -110, 220, 220);
      gx.fillStyle = n < 40 ? '#fff' : '#ffcf26';
      gx.font = '800 130px Archivo,Arial';
      gx.fillText(n, 0, 46);
      gx.restore();
    }
    gx.textAlign = 'left';
  }
  const RL = [
    ['RETURNS', '14 DAYS'],
    ['RETURNS', '30 DAYS'],
  ];
  function ruleArt(t) {
    const k = (t * 0.35) % 2,
      i = Math.floor(k),
      f = clamp((k - i - 0.8) * 5);
    rx.fillStyle = '#dcdedb';
    rx.fillRect(0, 0, 1050, 700);
    rx.textAlign = 'center';
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 7; c++) {
        const x = 42 + c * 139,
          y = 90 + r * 265,
          a = RL[i][r][c],
          b = RL[1 - i][r][c];
        rx.fillStyle = '#141514';
        rx.fillRect(x, y, 130, 250);
        rx.fillStyle = '#f4f2ee';
        rx.font = '600 215px Archivo,Arial';
        const s = a === b ? 1 : Math.abs(1 - 2 * f);
        rx.save();
        rx.translate(x + 65, y + 125);
        rx.scale(1, Math.max(0.02, s));
        rx.fillText(f > 0.5 ? b : a, 0, 76, 118);
        rx.restore();
        rx.fillStyle = '#000';
        rx.fillRect(x, y + 123, 130, 4);
      }
  }
  growthArt(0);
  ruleArt(0);
  const V =
      'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    NO =
      'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
  const slabs = [],
    mats = [],
    lit = Array(N).fill(1);
  HALL.forEach((r, i) => {
    let tx;
    if (typeof r[3] === 'string')
      tx = L.load(r[3], (q) => {
        const a = q.image.width / q.image.height;
        if (a > 1.5) tx.repeat.x = 1.5 / a;
        else {
          tx.repeat.y = a / 1.5;
          tx.offset.y = 1 - a / 1.5;
        }
      });
    else tx = new T.CanvasTexture(r[3] ? rc : gc);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    tx.minFilter = T.LinearMipmapLinearFilter;
    const m = new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { map: { value: tx }, rp: { value: tx.repeat }, of: { value: tx.offset }, on: { value: 0 } },
        vertexShader: V,
        fragmentShader: `uniform sampler2D map;uniform vec2 rp,of;uniform float on;varying vec2 v;varying vec3 w;${NO}
   void main(){vec2 p=(v-.5)*vec2(${WW.toFixed(2)},${HH.toFixed(2)})-vec2(0.,${(SY + SH / 2 - HH / 2).toFixed(3)}),b=vec2(${(SW / 2).toFixed(3)},${(SH / 2).toFixed(3)}),q=abs(p)-b;vec2 s=p/b*.5+.5;float d=length(max(q,0.));vec3 c;
   if(q.x<0.&&q.y<0.)c=texture2D(map,s*rp+of).rgb*on;else{vec3 g=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)g+=textureLod(map,clamp(s+vec2(i,j)*.17,.04,.96)*rp+of,6.).rgb;g/=9.;float k=n(p*2.3)*.5+n(p*9.)*.3+n(p*46.)*.2;c=vec3(.006)+g*on*(.17*exp(-d*3.)+.012)*(.5+.9*k);if(d<.03)c=vec3(.01)+g*on*.05;}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`,
      }),
      g = new T.Group(),
      o = new T.Mesh(new T.PlaneGeometry(WW, HH), m);
    o.position.y = HH / 2;
    const bk = new T.Mesh(new T.BoxGeometry(WW, HH, 0.16), new T.MeshBasicMaterial({ color: '#060606' }));
    bk.position.set(0, HH / 2, -0.09);
    g.add(o, bk);
    G.add(g);
    slabs.push(g);
    mats.push(m);
    o.userData.i = i;
  });
  // the lit doorway at the far end is the way into the first project
  const door = new T.Mesh(new T.PlaneGeometry(3.4, 5), new T.MeshBasicMaterial({ color: HALL[0][4] }));
  door.position.set(0, 2.5, DZ);
  G.add(door);
  const halo = new T.Mesh(
    new T.PlaneGeometry(15, 15),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: V,
      fragmentShader:
        'varying vec2 v;void main(){vec2 p=abs(v-.5)*15.-vec2(1.7,2.5);float d=length(max(p,0.));gl_FragColor=vec4(vec3(.80,.86,1.)*.22*exp(-d*.85)*smoothstep(7.,3.,d+1.),1.);}',
    }),
  );
  halo.position.set(0, 2.5, DZ - 0.05);
  G.add(halo);
  const RT = new T.WebGLRenderTarget(512, 512, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    type: T.HalfFloatType,
  });
  const F = new T.Mesh(
    new T.PlaneGeometry(60, 140),
    new T.ShaderMaterial({
      uniforms: { r: { value: RT.texture }, res: { value: new T.Vector2() }, cz: { value: 0 } },
      vertexShader: V,
      fragmentShader: `uniform sampler2D r;uniform vec2 res;uniform float cz;varying vec3 w;${NO}
  void main(){vec2 u=gl_FragCoord.xy/res;float k=n(w.xz*1.4)*.6+n(w.xz*6.)*.4,far=clamp((cz-w.z)/9.,0.,1.);u+=(vec2(n(w.xz*34.),n(w.zx*34.))-.5)*.006;float l=mix(3.0,1.0,far)+k*.9;vec3 c=textureLod(r,u,l).rgb*.65+textureLod(r,u+vec2(0.,.03),l+1.5).rgb*.35;gl_FragColor=vec4(c*mix(.16,.46,far)*(.68+.55*k)+.0016,1.);
  #include <colorspace_fragment>
  }`,
    }),
  );
  F.rotation.x = -Math.PI / 2;
  F.position.z = -45;
  S.add(F);
  const el = $('room'),
    ray = new T.Raycaster(),
    v2 = new T.Vector2(),
    v3 = new T.Vector3(),
    P = new T.Vector3(),
    LK = new T.Vector3(),
    pos = new T.Vector3(),
    look = new T.Vector3(),
    nrm = (i) => new T.Vector3(Math.sin(slabs[i].rotation.y), 0, Math.cos(slabs[i].rotation.y));
  let w0 = 0,
    h0 = 0,
    flip = 0,
    X = 0,
    first = true;
  // where you stand and what you face, for each stop
  const stop = (i, ph) => {
    if (i >= N) return [new T.Vector3(0, 1.6, DZ + (i > N ? 1.2 : 6.5)), new T.Vector3(0, 1.9, DZ)];
    const s = slabs[i].position,
      n = nrm(i),
      d = ph ? 7.5 : 4.5,
      p = s.clone().addScaledVector(n, d);
    p.y = 1.6;
    if (!ph) p.x *= 0.55;
    const l = new T.Vector3(s.x * (ph ? 1 : 0.62), 1.6, s.z);
    return [p, l];
  };
  reg('top', (t) => {
    const W = el.clientWidth,
      H = el.clientHeight,
      ph = W < 760,
      p = through(top);
    if (W !== w0 || H !== h0) {
      w0 = W;
      h0 = H;
      const d = Math.min(devicePixelRatio, 1.75);
      R.setPixelRatio(d);
      R.setSize(W, H, false);
      RT.setSize(Math.round(W * d * 0.5), Math.round(H * d * 0.5));
      F.material.uniforms.res.value.set(W * d, H * d);
      X = ph ? 1.5 : 2.25;
      GAP = ph ? 8.4 : 5.2;
      DZ = reach(GAP);
      door.position.z = DZ;
      halo.position.z = DZ - 0.05;
      first = true;
      slabs.forEach((g, i) => {
        const s = i % 2 ? 1 : -1;
        g.position.set(s * X, 0, -i * GAP);
        g.rotation.y = -s * (ph ? 0.2 : 0.42);
      });
    }
    const u = p * END,
      a = Math.min(N, Math.floor(u)),
      f = u - a,
      k = ease((f - 0.12) / 0.76),
      A = stop(a, ph),
      B = stop(a + 1, ph);
    pos.lerpVectors(A[0], B[0], a >= N ? ease(f / 0.55) : k);
    look.lerpVectors(A[1], B[1], a >= N ? 0 : k);
    // the pointer turns your head; a name in the list makes you look at its screen
    let turn = ph ? 0 : mouse.sx * 0.34;
    if (mh >= 0) {
      look.lerp(v3.set(slabs[mh].position.x, 1.6, slabs[mh].position.z), slabs[mh].position.z < pos.z - 1 ? 0.75 : 0);
      turn = 0;
    }
    if (first) {
      P.copy(pos);
      LK.copy(look);
      first = false;
    }
    const l = still ? 1 : 0.1;
    P.lerp(pos, l);
    LK.lerp(look, l);
    let fk = 0;
    cam.position.copy(P);
    v3.copy(LK);
    if (fly) {
      fk = clamp((performance.now() - fly.t) / 1050);
      const e = ease(fk),
        g = slabs[fly.i],
        n = nrm(fly.i),
        c = new T.Vector3(g.position.x, SY + SH / 2, g.position.z);
      cam.position.lerp(c.clone().addScaledVector(n, 1.35), e);
      v3.lerp(c, ease(fk * 1.6));
      turn *= 1 - e;
      if (fk === 1) {
        const s = fly.s;
        fly = null;
        document.documentElement.style.scrollBehavior = 'auto';
        s.scrollIntoView({ behavior: 'instant' });
        document.documentElement.style.scrollBehavior = '';
        fk = 1;
      }
    }
    cam.fov = ph ? 62 : 52;
    cam.aspect = W / H;
    cam.position.y += still ? 0 : Math.sin(t * 0.9) * 0.012 - mouse.sy * 0.06 * (1 - fk);
    cam.lookAt(v3);
    cam.rotateY(-turn);
    const start = clamp(1 - u * 2.2) * (1 - fk);
    cam.setViewOffset(W, H, 0, H * (ph ? 0.15 : 0.1) * start + H * (ph ? 0.05 : 0.02), W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    hov = -1;
    if (over && !fly && px >= 0) {
      v2.set((px / W) * 2 - 1, 1 - ((py - el.getBoundingClientRect().top) / H) * 2);
      ray.setFromCamera(v2, cam);
      const h = ray.intersectObjects(slabs, true)[0];
      if (h) hov = slabs.indexOf(h.object.parent);
    }
    if (mh >= 0) hov = mh;
    hit.classList.toggle('point', hov >= 0);
    act = fly ? fly.i : hov >= 0 ? hov : Math.min(N - 1, Math.round(u));
    mats.forEach((m, i) => {
      const on = still ? 1 : clamp((t - 0.3 - i * 0.2) * 1.5),
        fl = on > 0 && on < 1 ? (Math.sin(t * 61 + i * 9) > 0.1 ? 1 : 0.35) : 1;
      lit[i] += ((hov >= 0 || fly ? (i === act ? 1 : 0.28) : 0.92) - lit[i]) * (still ? 1 : 0.14);
      m.uniforms.on.value = on * fl * lit[i];
    });
    if (++flip % 2 || still) {
      growthArt(t);
      mats[2].uniforms.map.value.needsUpdate = true;
    } else {
      ruleArt(t);
      mats[4].uniforms.map.value.needsUpdate = true;
    }
    F.material.uniforms.cz.value = cam.position.z;
    F.visible = false;
    G.scale.y = -1;
    R.setRenderTarget(RT);
    R.render(S, cam);
    R.setRenderTarget(null);
    G.scale.y = 1;
    F.visible = true;
    R.render(S, cam);
    who.style.opacity = clamp(1 - u * 2.6) * (1 - clamp(fk * 3));
    menu.style.opacity = (1 - clamp((u - N + 0.4) * 3)) * (1 - clamp(fk * 3));
    menu.style.visibility = u > N + 0.1 ? 'hidden' : '';
    veil.style.background = fly || fk ? HALL[act][4] : HALL[0][4];
    veil.style.opacity = Math.max(clamp((fk - 0.72) * 4), clamp((u - N - 0.35) * 7));
    const here = Math.min(N - 1, Math.round(u));
    if (here !== menu.here) {
      menu.here = here;
      mb.forEach((b, i) => b.setAttribute('aria-current', i === here));
      if (ph) menu.scrollTo({ left: mb[here].offsetLeft - 60, behavior: 'smooth' });
    }
    if (act !== shown) {
      shown = act;
      openB.children[0].textContent = 'Open ' + HALL[act][0];
      openB.children[1].textContent = HALL[act][1];
    }
    const g = slabs[act];
    v3.set(0, SY - 0.02, 0.02)
      .applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale))
      .project(cam);
    const lim = ph ? H * 0.6 : H - 190 * start - 60,
      see = v3.z < 1 && Math.abs(v3.x) < 1.15 && u < N - 0.3;
    openB.style.left = clamp(((v3.x + 1) * W) / 2, 170, W - 170) + 'px';
    openB.style.top = Math.min(((1 - v3.y) * H) / 2, start > 0.3 ? H * (ph ? 0.52 : 0.6) : lim) + 'px';
    openB.style.opacity = see && !fly && (hov >= 0 || Math.abs(u - here) < 0.3) ? 1 : 0;
    openB.style.visibility = u > N - 0.3 || fly ? 'hidden' : '';
  });
  hit.onclick = (e) => {
    const H = el.clientHeight;
    v2.set((e.clientX / el.clientWidth) * 2 - 1, 1 - ((e.clientY - el.getBoundingClientRect().top) / H) * 2);
    ray.setFromCamera(v2, cam);
    const h = ray.intersectObjects(slabs, true)[0];
    if (h) enter(slabs.indexOf(h.object.parent));
  };
} catch (err) {
  console.error(err);
  $('room').remove();
  openB.remove();
}
