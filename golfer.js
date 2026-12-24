/* Accubirdie's golfer: one original flat-art character, drawn by one rig.
   Opening scene: reads the line, putts and celebrates in the forecast weather. What to wear: stands in the day's outfit.
   Reads window.teeWx (weather at the tee time) and window.teeKit (clothes), both set by index.html. */
(() => {
const NS = 'http://www.w3.org/2000/svg', INK = '#13201a', SKIN = '#b06f49', SKIN2 = '#8f5636', HAIR = '#2a1c18';
const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
const mix = (a, b, k) => a + (b - a) * k, sat = x => Math.min(1, Math.max(0, x)), ease = k => k * k * (3 - 2 * k), f = n => n.toFixed(1);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* A tapered limb segment, and a two-bone joint solver */
const cap = (p, q, r1, r2) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, P = (a, r, s) => f(a[0] + nx * r * s) + ' ' + f(a[1] + ny * r * s); return `M${P(p, r1, 1)}L${P(q, r2, 1)}A${r2} ${r2} 0 0 0 ${P(q, r2, -1)}L${P(p, r1, -1)}A${r1} ${r1} 0 0 0 ${P(p, r1, 1)}Z`; };
const joint = (a, b, l1, l2, s) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = Math.min(d, l1 + l2 - .5), c = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)); dx /= d; dy /= d; return [a[0] + dx * c - dy * h * s, a[1] + dy * c + dx * h * s]; };
const at = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)];
const crease = (p, q, k, w) => { const c = at(p, q, k), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; return `M${f(c[0] + nx * w)} ${f(c[1] + ny * w)}q${f(-nx * w * .5 + 2)} ${f(-ny * w * .5 + 4)} ${f(-nx * w)} ${f(-ny * w)}`; };

const PLAIN = { top: '#e2572f', top2: '#b83f1d', legs: '#f0c24b', legs2: '#cf9f2b', shorts: false, sleeves: true, hat: 'cap', hatC: '#f0c24b', glove: '#ffffff', both: false, shoe: '#ffffff', collar: 'polo', brolly: false };
class Fig {
  constructor(p) {
    const g = this.g = el('g', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p), m = (n, t = 'path', a = {}) => this[n] = el(t, a, g);
    this.br = el('g', {}, g);
    el('path', { d: 'M0 34V-92', stroke: INK, 'stroke-width': 5 }, this.br); el('path', { d: 'M-92 -76C-84 -150 84 -150 92 -76Q61 -96 31 -76Q0 -96 -31 -76Q-61 -96 -92 -76Z', fill: '#e2572f' }, this.br); el('path', { d: 'M-31 -76C-28 -118 -14 -132 0 -131.500C14 -132 28 -118 31 -76Q0 -96 -31 -76Z', fill: '#fff4dc' }, this.br);
    m('legB'); m('legF'); m('skB', 'path', { fill: SKIN }); m('skF', 'path', { fill: SKIN }); m('kn', 'path', { fill: 'none', stroke: INK, 'stroke-width': 3 });
    this.sh = [0, 1].map(() => { const s = el('g', {}, g); return { s, up: el('path', { d: 'M-15 -14Q-16 -30 4 -29H15Q18 -18 30 -14Q52 -8 52 6H-15Z' }, s), so: el('path', { d: 'M-17 5H54Q55 14 47 14H-12Q-18 13 -17 5Z' }, s), la: el('path', { d: 'M13 -22l8 -5M19 -16l8 -5M26 -12l7 -4', fill: 'none', stroke: INK, 'stroke-width': 3 }, s) }; });
    m('to'); m('ts'); m('zip', 'path', { fill: 'none', 'stroke-width': 3 });
    m('cl', 'path', { fill: 'none', stroke: '#e9eef0', 'stroke-width': 4 }); m('gr', 'path', { fill: 'none', stroke: INK, 'stroke-width': 7 }); m('ch', 'path', { fill: '#5d6b72' });
    m('nk', 'path', { fill: SKIN2 }); m('co');
    const h = this.hd = el('g', {}, g);
    this.hair = el('path', { d: 'M-22 -2Q-32 4 -25 13Q-26 24 -14 23L-12 -14ZM22 -2Q32 4 25 13Q26 24 14 23L12 -14Z', fill: HAIR }, h);
    el('path', { d: 'M-19 -8Q-19 -25 0 -25T19 -8V6Q17 25 0 25T-19 6Z', fill: SKIN }, h);
    this.top = el('path', { d: 'M-24 -4Q-31 -18 -20 -25Q-15 -36 -3 -32Q9 -39 17 -28Q29 -23 24 -4Q15 -16 0 -15T-24 -4Z', fill: HAIR }, h);
    this.face = el('g', {}, h); el('path', { d: 'M-8 -1v4M8 -1v4', stroke: INK, 'stroke-width': 4 }, this.face); el('path', { d: 'M1 3q5 6 -1 7', fill: 'none', stroke: SKIN2, 'stroke-width': 3 }, this.face); el('path', { d: 'M-7 15q8 6 14 0', fill: 'none', stroke: INK, 'stroke-width': 3 }, this.face);
    this.cap = el('g', {}, h); this.c1 = el('path', { d: 'M-23 -7Q-25 -36 0 -36T23 -7Z' }, this.cap); this.c2 = el('path', { d: 'M-24 -9Q0 -20 24 -9Q34 -4 30 1Q0 -8 -30 1Q-34 -4 -24 -9Z' }, this.cap); el('path', { d: 'M0 -35V-16', stroke: '#0003', 'stroke-width': 2.500 }, this.cap);
    this.bn = el('g', {}, h); this.b1 = el('path', { d: 'M-25 -8Q-27 -43 0 -43T25 -8Z' }, this.bn); this.b0 = el('circle', { cx: 0, cy: -46, r: 9, fill: '#fff4dc' }, this.bn); el('path', { d: 'M-27 -17Q0 -24 27 -17L26 -3Q0 -11 -26 -3Z', fill: '#fff4dc' }, this.bn); el('path', { d: 'M-15 -18v11M-5 -20v11M5 -20v11M15 -18v11', stroke: '#0002', 'stroke-width': 2.500 }, this.bn);
    m('aB'); m('aF'); m('fB', 'path', { fill: SKIN }); m('fF', 'path', { fill: SKIN }); m('el', 'path', { fill: 'none', stroke: INK, 'stroke-width': 3 }); m('hB', 'circle', { r: 11.500 }); m('hF', 'circle', { r: 11.500 }); m('kk', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2.500 });
    this.dress(PLAIN);
  }
  dress(k) {
    this.k = k; const show = (e, v) => e.style.display = v ? '' : 'none';
    set(this.legB, { fill: k.legs2 }); set(this.legF, { fill: k.legs }); set(this.to, { fill: k.top }); set(this.ts, { fill: k.top2 }); set(this.aB, { fill: k.top2 }); set(this.aF, { fill: k.top });
    set(this.zip, { stroke: k.collar == 'polo' ? k.top2 : '#fff4dc' }); set(this.co, { fill: k.collar == 'polo' ? '#fff4dc' : k.top2 });
    this.sh.forEach(s => { set(s.up, { fill: k.shoe }); set(s.so, { fill: k.shoe == '#ffffff' ? '#c9d2cf' : '#fff4dc' }); set(s.la, { stroke: k.shoe == '#ffffff' ? INK : '#fff4dc' }); });
    set(this.c1, { fill: k.hatC }); set(this.c2, { fill: k.hatC }); this.c2.style.filter = 'brightness(.82)'; set(this.b1, { fill: k.hatC });
    show(this.cap, k.hat == 'cap'); show(this.bn, k.hat == 'beanie'); show(this.top, k.hat != 'beanie'); show(this.br, k.brolly && this.stand);
    set(this.hF, { fill: k.both ? k.glove : SKIN }); set(this.hB, { fill: k.glove }); [this.skB, this.skF].forEach(e => show(e, k.shorts)); [this.fB, this.fF].forEach(e => show(e, !k.sleeves));
  }
  /* p: hip, chest, head, h1 and h2 (hands), a (club angle, 0 is straight down), look, heel */
  pose(p) {
    const k = this.k, hB = [p.hip[0] - 15, p.hip[1]], hF = [p.hip[0] + 15, p.hip[1]], lift = p.heel || 0, aB = [148 + lift * 13, 304 - lift * 15], aF = [256, 304];
    const kB = joint(hB, aB, 58, 56, 1), kF = joint(hF, aF, 58, 56, -1);
    if (k.shorts) { const u = at(hB, kB, .92), v = at(hF, kF, .92); set(this.legB, { d: cap(hB, u, 26, 25) }); set(this.legF, { d: cap(hF, v, 26, 25) }); set(this.skB, { d: cap(hB, kB, 14, 15) + cap(kB, aB, 15, 10) }); set(this.skF, { d: cap(hF, kF, 14, 15) + cap(kF, aF, 15, 10) }); }
    else { set(this.legB, { d: cap(hB, kB, 26, 22) + cap(kB, [aB[0], aB[1] - 8], 22, 15) }); set(this.legF, { d: cap(hF, kF, 26, 22) + cap(kF, [aF[0], aF[1] - 8], 22, 15) }); }
    if (k.shorts) { this.g.insertBefore(this.skB, this.legB); this.g.insertBefore(this.skF, this.legB); }
    set(this.kn, { d: crease(hB, kB, .9, 13) + crease(hF, kF, .9, 13) + (k.shorts ? '' : crease(kF, aF, .8, 11)) });
    this.sh[0].s.setAttribute('transform', `translate(${f(aB[0])} ${f(aB[1])}) scale(-1 1) rotate(${f(-lift * 38)})`); this.sh[1].s.setAttribute('transform', `translate(${aF[0]} ${aF[1]})`);
    const c = p.chest, w = 35 - Math.abs(p.turn || 0) * 9, s1 = [c[0] - w, c[1] + (p.tilt || 0)], s2 = [c[0] + w, c[1] - (p.tilt || 0)], q1 = [p.hip[0] - 34, p.hip[1] + 10], q2 = [p.hip[0] + 34, p.hip[1] + 10];
    set(this.to, { d: `M${f(s1[0] - 8)} ${f(s1[1] + 4)}Q${f(s1[0] - 6)} ${f(s1[1] - 15)} ${f(c[0])} ${f(c[1] - 17)}Q${f(s2[0] + 6)} ${f(s2[1] - 15)} ${f(s2[0] + 8)} ${f(s2[1] + 4)}Q${f(q2[0] + 2)} ${f(mix(s2[1], q2[1], .55))} ${f(q2[0] + 3)} ${f(q2[1])}Q${f(p.hip[0])} ${f(q2[1] + 14)} ${f(q1[0] - 3)} ${f(q1[1])}Q${f(q1[0] - 2)} ${f(mix(s1[1], q1[1], .55))} ${f(s1[0] - 8)} ${f(s1[1] + 4)}Z` });
    const mx = c[0] + (p.turn || 0) * 15, hx = p.hip[0] + (p.turn || 0) * 9;
    set(this.ts, { d: `M${f(mx)} ${f(c[1] - 17)}Q${f(mx - 14)} ${f(mix(c[1], q1[1], .5))} ${f(hx)} ${f(q1[1] + 6.500)}Q${f(q1[0] + 14)} ${f(q1[1] + 7)} ${f(q1[0] - 3)} ${f(q1[1])}Q${f(q1[0] - 2)} ${f(mix(s1[1], q1[1], .55))} ${f(s1[0] - 8)} ${f(s1[1] + 4)}Q${f(s1[0] - 6)} ${f(s1[1] - 15)} ${f(mx)} ${f(c[1] - 17)}Z` });
    set(this.zip, { d: k.collar == 'polo' ? `M${f(mx)} ${f(c[1] - 6)}v22` : `M${f(mx)} ${f(c[1] - 8)}Q${f(mx - 13)} ${f(mix(c[1], q1[1], .5))} ${f(hx)} ${f(q1[1] + 4)}` });
    const H = p.head; set(this.nk, { d: cap([H[0], H[1] + 14], [mx, c[1] - 10], 9, 11) });
    set(this.co, { d: k.collar == 'polo' ? `M${f(mx - 16)} ${f(c[1] - 17)}L${f(mx)} ${f(c[1] - 2)}L${f(mx + 16)} ${f(c[1] - 17)}L${f(mx + 11)} ${f(c[1] - 23)}L${f(mx)} ${f(c[1] - 12)}L${f(mx - 11)} ${f(c[1] - 23)}Z` : `M${f(mx - 18)} ${f(c[1] - 12)}L${f(mx - 14)} ${f(c[1] - 28)}Q${f(mx)} ${f(c[1] - 21)} ${f(mx + 14)} ${f(c[1] - 28)}L${f(mx + 18)} ${f(c[1] - 12)}Q${f(mx)} ${f(c[1] - 3)} ${f(mx - 18)} ${f(c[1] - 12)}Z` });
    this.hd.setAttribute('transform', `translate(${f(H[0])} ${f(H[1])}) rotate(${f(p.nod || 0)})`); const L = p.look || [0, 0]; this.face.setAttribute('transform', `translate(${f(L[0] * 7)} ${f(L[1] * 5)})`); this.c2.setAttribute('transform', `translate(${f(L[0] * 7)} ${f(L[1] * 3)})`);
    const h1 = p.h1, h2 = p.h2, e1 = joint(s1, h1, 53, 51, p.e1 || 1), e2 = joint(s2, h2, 53, 51, p.e2 || -1);
    const sl = k.sleeves; set(this.aB, { d: sl ? cap(s1, e1, 18, 14) + cap(e1, h1, 14, 10) : cap(s1, at(s1, e1, .62), 18, 17) }); set(this.aF, { d: sl ? cap(s2, e2, 18, 14) + cap(e2, h2, 14, 10) : cap(s2, at(s2, e2, .62), 18, 17) });
    if (!sl) { this.g.insertBefore(this.fB, this.aB); this.g.insertBefore(this.fF, this.aB); set(this.fB, { d: cap(s1, e1, 11, 11) + cap(e1, h1, 11, 8) }); set(this.fF, { d: cap(s2, e2, 11, 11) + cap(e2, h2, 11, 8) }); }
    set(this.el, { d: crease(s1, e1, .95, 8) + crease(s2, e2, .95, 8) }); set(this.hB, { cx: f(h1[0]), cy: f(h1[1]) }); set(this.hF, { cx: f(h2[0]), cy: f(h2[1]) });
    const r = p.a * Math.PI / 180, dx = Math.sin(r), dy = Math.cos(r), g = p.grip || h1, len = p.len || 112, e = [g[0] + dx * len, g[1] + dy * len];
    set(this.kk, { d: `M${f(h1[0] - 3)} ${f(h1[1] + 1)}l6 2M${f(h2[0] - 3)} ${f(h2[1] + 1)}l6 2` });
    set(this.cl, { d: `M${f(g[0])} ${f(g[1])}L${f(e[0])} ${f(e[1])}` }); set(this.gr, { d: `M${f(g[0] - dx * 12)} ${f(g[1] - dy * 12)}L${f(g[0] + dx * 18)} ${f(g[1] + dy * 18)}` });
    const nx = dy, ny = -dx, fl = p.flip || 1; if (this.putter) set(this.ch, { d: `M${f(e[0] - nx * 9 - dx * 5)} ${f(e[1] - ny * 9 - dy * 5)}L${f(e[0] + nx * 21 - dx * 5)} ${f(e[1] + ny * 21 - dy * 5)}L${f(e[0] + nx * 21 + dx * 6)} ${f(e[1] + ny * 21 + dy * 6)}L${f(e[0] - nx * 9 + dx * 6)} ${f(e[1] - ny * 9 + dy * 6)}Z` }); else set(this.ch, { d: `M${f(e[0] - dx * 7)} ${f(e[1] - dy * 7)}L${f(e[0] + nx * 22 * fl - dx * 3)} ${f(e[1] + ny * 22 * fl - dy * 3)}Q${f(e[0] + nx * 27 * fl + dx * 8)} ${f(e[1] + ny * 27 * fl + dy * 8)} ${f(e[0] + nx * 15 * fl + dx * 9)} ${f(e[1] + ny * 15 * fl + dy * 9)}L${f(e[0] - nx * 4 * fl + dx * 7)} ${f(e[1] - ny * 4 * fl + dy * 7)}Z` });
    if (k.brolly && this.stand) this.br.setAttribute('transform', `translate(${f(h2[0])} ${f(h2[1])}) rotate(${f(p.sway || 0)})`);
    return e;
  }
}

/* The putt, as key poses: time, hand 1 x y, hand 2 x y, elbow bends, club angle, hip x y, chest x y, head x y, turn, tilt, look x y, heel */
const K = [
  [0, 134, 200, 226, 71, 1, 1, -5, 203, 203, 203, 128, 206, 78, .3, 2, 1, .1, 0], [1.8, 132, 200, 230, 70, 1, 1, -6, 206, 203, 210, 128, 215, 79, .45, 3, 1, .2, 0],
  [2.6, 205, 200, 211, 210, 1, -1, 6, 199, 203, 199, 139, 206, 93, .05, 0, .2, 1, 0], [3, 205, 200, 211, 210, 1, -1, 6, 199, 203, 199, 139, 207, 92, .1, 0, 1, .4, 0], [3.5, 205, 200, 211, 210, 1, -1, 6, 199, 203, 199, 139, 206, 93, .05, 0, .2, 1, 0], [3.8, 205, 200, 211, 210, 1, -1, 6, 199, 203, 199, 139, 206, 93, .05, 0, .2, 1, 0],
  [4.35, 190, 198, 196, 208, 1, -1, -16, 199, 203, 197, 139, 205, 93, -.1, -2, .2, 1, 0], [4.65, 206, 200, 212, 210, 1, -1, 7, 199, 203, 199, 139, 206, 93, .05, 0, .2, 1, 0], [4.95, 223, 197, 229, 207, 1, -1, 27, 201, 203, 202, 138, 207, 92, .2, 2, .5, .8, 0],
  [5.4, 223, 196, 229, 206, 1, -1, 25, 203, 203, 206, 134, 214, 84, .4, 2, 1, .4, .1], [6.5, 214, 188, 222, 198, 1, -1, 16, 214, 201, 224, 131, 238, 84, .7, 9, 1, .5, .7], [6.9, 208, 184, 216, 194, 1, -1, 10, 212, 201, 220, 130, 232, 82, .6, 8, 1, .6, .5],
  [7.2, 138, 46, 266, 50, -1, 1, 176, 202, 197, 202, 121, 203, 70, 0, 0, .3, -.4, 0], [9.1, 140, 50, 268, 54, -1, 1, 172, 202, 199, 202, 123, 203, 72, 0, 0, .1, -.3, 0], [10, 134, 200, 226, 71, 1, 1, -5, 203, 203, 203, 128, 206, 78, .3, 2, 1, .1, 0]];
const LOOP = 10, HIT = 4.65, ROLL = 2.25, IN = HIT + ROLL, STILL = 5.6;
const putt = t => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], raw = sat((t - A[0]) / (B[0] - A[0])), k = t > 4.35 && t < 4.95 ? raw : ease(raw), v = A.map((x, j) => mix(x, B[j], k)), up = t > 7.2 && t < 9.1 ? Math.sin((t - 7.2) * 11) * 5 : 0;
  return { h1: [v[1], v[2] + up], h2: [v[3], v[4] - up], e1: v[5] || .01, e2: v[6] || .01, a: v[7] + up, hip: [v[8], v[9]], chest: [v[10], v[11]], head: [v[12], v[13]], turn: v[14], tilt: v[15], look: [v[16], v[17]], heel: v[18], nod: v[14] * 9 }; };
const jump = t => t < 7.05 || t > 8.75 ? 0 : Math.abs(Math.sin((t - 7.05) / .85 * Math.PI)) * (t < 7.9 ? 30 : 17);

/* Opening scene */
const hero = document.getElementById('hero'), old = document.getElementById('hole'), man = document.getElementById('man');
let sc = null, wf = null;
const wx = () => Object.assign({ wind: 10, gust: 14, dir: 100, rain: 0, snow: 0, code: 2, rise: 0, set: 1, t: .5, course: 0, label: '' }, window.teeWx || {});
const scene = () => {
  const s = el('svg', { id: 'swing', role: 'img', 'aria-label': 'An illustrated golfer holing a putt in the weather forecast for your tee time', preserveAspectRatio: 'xMidYMax slice' });
  s.style.cssText = 'display:block;width:100vw;margin-left:calc(50% - 50vw);height:clamp(320px,46vh,440px)'; old.after(s); old.style.display = 'none';
  const G = n => el('g', { id: n }, s), o = { s, W: 0 };
  o.sun = el('circle', { r: 54 }, s); o.cl = G('g-cloud'); o.b1 = el('path', { fill: '#1d5b4a' }, s); o.b2 = el('path', { fill: '#2b7d52' }, s); o.tr = el('path', { fill: '#174a3c' }, s); o.b3 = el('path', { fill: '#5cb050' }, s); o.st = el('path', { fill: 'none', stroke: '#3f8f3f', 'stroke-width': 5, 'stroke-linecap': 'round' }, s);
  o.gn = el('path', { fill: '#86cc5c' }, s); o.gs = el('path', { fill: 'none', stroke: '#78bf52', 'stroke-width': 13 }, s); o.trail = el('path', { fill: 'none', stroke: '#c9efa0', 'stroke-width': 5, 'stroke-linecap': 'round' }, s);
  o.cup = el('ellipse', { rx: 17, ry: 5.500, fill: INK }, s); o.pole = el('path', { stroke: '#fff4dc', 'stroke-width': 5, 'stroke-linecap': 'round' }, s); o.fl = el('path', { fill: '#e2572f' }, s); o.pop = el('path', { fill: 'none', stroke: '#fff4dc', 'stroke-width': 5, 'stroke-linecap': 'round' }, s);
  o.sh = el('ellipse', { rx: 104, ry: 9, fill: '#3f8f3f' }, s); o.fg = el('g', {}, s); o.fig = new Fig(o.fg); o.fig.putter = true; o.ball = el('circle', { r: 7, fill: '#ffffff', stroke: INK, 'stroke-width': 2 }, s); o.div = el('path', { fill: '#2b7d52' }, s); o.wet = G('g-wet');
  return o;
};
const blob = (x, y, w) => `M${f(x - w * .5)} ${f(y)}a${f(w * .14)} ${f(w * .14)} 0 0 1 ${f(w * .08)} ${f(-w * .26)}a${f(w * .2)} ${f(w * .2)} 0 0 1 ${f(w * .37)} ${f(-w * .1)}a${f(w * .17)} ${f(w * .17)} 0 0 1 ${f(w * .33)} ${f(w * .08)}a${f(w * .14)} ${f(w * .14)} 0 0 1 ${f(w * .14)} ${f(w * .28)}Z`;
const Rn = (i, a) => { const v = Math.sin((i + 1) * a) * 9973; return v - Math.floor(v); };
const lay = () => {
  const o = sc, w = wx(), b = o.s.getBoundingClientRect(); if (!b.width) return; const W = o.W = Math.max(330, 380 * b.width / b.height); set(o.s, { viewBox: `0 0 ${f(W)} 380` });
  const fr = sat((w.t - w.rise) / (w.set - w.rise || 1)), low = Math.sin(Math.PI * fr) < .42, wet = w.rain > .05 || w.snow > 0, dull = wet || w.code >= 3, C = w.snow > 0 ? '#5b7288' : wet ? '#40607a' : low && !dull ? '#a9432c' : dull ? '#3f6f80' : low ? '#8c4a52' : '#17699c';
  hero.style.background = C; o.s.style.background = C; o.dull = dull; o.wetOn = wet; o.snow = w.snow > 0; o.wind = Math.sin((w.dir + 180) * Math.PI / 180) >= 0 ? 1 : -1; o.pow = sat(Math.max(w.gust, w.wind) / 45); o.fx = W * (W < 480 ? .36 : .34) - 200;
  const hx = o.hx = W * (W < 480 ? .86 : .74), hy = o.hy = 331, r = w.course == 1 ? 34 : w.course == 2 ? 10 : 18;
  set(o.sun, { cx: f(mix(W * .3, W * .92, fr)), cy: f(118 - Math.sin(Math.PI * fr) * 56), fill: low ? '#f7b23b' : '#ffd15c' }); o.sun.style.display = dull ? 'none' : '';
  set(o.b1, { d: `M0 ${232 - r}Q${f(W * .2)} ${182 - r} ${f(W * .44)} ${222 - r}T${f(W)} ${196 - r}V380H0Z` }); set(o.b2, { d: `M0 262Q${f(W * .3)} 232 ${f(W * .6)} 250T${f(W)} 240V380H0Z` }); set(o.b3, { d: `M0 296Q${f(W * .4)} 270 ${f(W)} 292V380H0Z` });
  let tr = ''; for (let x = 16, i = 0; x < W; x += 34 + (i * 37 % 29), i++) { const h = 34 + (i * 53 % 26); tr += `M${x} ${254 - h}L${x + 15} 258H${x - 15}Z`; } set(o.tr, { d: tr });
  set(o.gn, { d: `M${f(-20)} 338Q${f(W * .1)} 314 ${f(W * .42)} 312T${f(W + 20)} 309V380H-20Z` }); set(o.gs, { d: `M-10 372Q${f(W * .5)} 356 ${f(W + 10)} 362M-10 348Q${f(W * .5)} 330 ${f(W + 10)} 334` }); set(o.cup, { cx: f(hx), cy: hy }); set(o.pole, { d: `M${f(hx)} ${hy}V${hy - 158}` }); set(o.st, { d: `M${f(W * .62)} 299h30M${f(W * .9)} 296h20` });
  o.fg.setAttribute('transform', `translate(${f(o.fx)} 26)`); set(o.sh, { cx: f(o.fx + 204), cy: 345 }); set(o.div, { d: '' });
  o.cl.textContent = ''; o.c = [...Array(dull ? 6 : 3)].map((_, i) => { const n = 90 + i * 47 % 80; return { e: el('path', { d: blob(0, 0, n), fill: dull ? (i & 1 ? '#c3ced3' : '#8fa3ae') : '#fff4dc' }, o.cl), x: (i * 211 + 60) % (W + 200) - 100, y: 40 + i * 43 % 88, v: 4 + i % 3 * 3 }; });
  o.wet.textContent = ''; const n = o.snow ? 46 : wet ? Math.round(mix(26, 74, sat(w.rain / 2.5))) : 0; o.d = [...Array(n)].map((_, i) => ({ e: o.snow ? el('circle', { r: 3 + i % 3, fill: '#fff' }, o.wet) : el('path', { d: `M0 0l${f(-o.wind * (3 + o.pow * 12))} -22`, stroke: i % 3 ? '#cfe6f3' : '#ffffff', 'stroke-width': 3.500, 'stroke-linecap': 'round' }, o.wet), x: Rn(i, 12.99) * (W + 80) - 40, y: Rn(i, 78.23) * 400, v: (o.snow ? 38 : 420) * (1 + i % 5 * .09) }));
};
const ballAt = (u, o) => { const k = 1 - Math.pow(1 - sat(u), 1.7); return [mix(o.fx + 226, o.hx, k), mix(347, o.hy, k) + Math.sin(k * Math.PI) * 11]; };
const drawHero = T => {
  const o = sc; if (!o || !o.W) return; const t = T % LOOP, j = jump(t); o.fig.pose(putt(t)); o.fg.setAttribute('transform', `translate(${f(o.fx)} ${f(26 - j)})`); set(o.sh, { rx: f(104 - j * 1.2), cy: 345 });
  const u = (t - HIT) / ROLL, B = ballAt(u, o), drop = sat((t - IN) / .16), back = t > 9.500; if (back) { B[0] = o.fx + 226; B[1] = 347; }
  set(o.ball, { cx: f(B[0]), cy: f(B[1] + (back ? 0 : drop * 6)), r: f(back ? 7 : mix(7, 6, sat(u)) * (1 - drop)) }); o.ball.style.opacity = back ? sat((t - 9.500) / .3) : drop >= 1 ? 0 : 1;
  if (u > 0 && t < IN + 1.2) { let d = ''; for (let i = 0; i <= 18; i++) { const p = ballAt(Math.min(1, u) * i / 18, o); d += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); } set(o.trail, { d, opacity: f(.85 * sat((IN + 1.2 - t) / .8)) }); } else set(o.trail, { d: '' });
  const v = (t - IN - .05) / .55; if (v > 0 && v < 1) { let d = ''; for (const a of [-155, -122, -90, -58, -25]) { const q = a * Math.PI / 180, r1 = 16 + ease(v) * 30, r2 = r1 + 17 * (1 - v); d += `M${f(o.hx + Math.cos(q) * r1)} ${f(o.hy - 4 + Math.sin(q) * r1)}L${f(o.hx + Math.cos(q) * r2)} ${f(o.hy - 4 + Math.sin(q) * r2)}`; } set(o.pop, { d, opacity: f(1 - v * v) }); } else set(o.pop, { d: '' });
  const L = mix(28, 66, sat(o.pow * 1.6)), dr = (1 - sat(o.pow * 1.6)) * 30, wv = Math.sin(T * (4 + o.pow * 8)) * 6, q = o.hx, y = o.hy - 156, s = o.wind; set(o.fl, { d: `M${f(q)} ${y}Q${f(q + s * L * .5)} ${f(y + wv - 2)} ${f(q + s * L)} ${f(y + 19 + dr - wv)}Q${f(q + s * L * .5)} ${f(y + 33 + dr * .6 + wv)} ${f(q)} ${y + 42}Z` });
  o.c.forEach(c => { const span = o.W + 220; let x = (c.x + 110 + T * s * c.v * (1 + o.pow * 5)) % span; if (x < 0) x += span; c.e.setAttribute('transform', `translate(${f(x - 110)} ${c.y})`); });
  o.d.forEach((p, i) => { const y = (p.y + T * p.v) % 410 - 10, sp = o.W + 80; let x = (p.x + s * y * (o.snow ? .15 : .1 + o.pow * .45) + (o.snow ? Math.sin(T * 1.4 + i) * 10 : 0) + 40) % sp; if (x < 0) x += sp; p.e.setAttribute('transform', `translate(${f(x - 40)} ${f(y)})`); });
};

/* What to wear */
const wear = () => {
  if (!man) return; man.textContent = ''; const k = window.teeKit; if (!k) return; const V = k.brolly ? [34, -62, 340, 400] : [44, 6, 320, 332], Q = (i, a) => { const v = Math.sin(i * a) * 9973; return v - Math.floor(v); }; set(man, { viewBox: V.join(' ') }); const cid = el('clipPath', { id: 'mcl' }, man); el('rect', { x: V[0], y: V[1], width: V[2], height: V[3], rx: 16 }, cid); const bg = el('g', { 'clip-path': 'url(#mcl)' }, man); el('rect', { x: V[0], y: V[1], width: V[2], height: V[3], fill: k.snow ? '#5b7288' : k.wet ? '#40607a' : k.shorts ? '#17699c' : '#3f7f8c' }, bg); if (k.shorts) el('circle', { cx: 318, cy: 56, r: 34, fill: '#ffd15c' }, bg); else { el('path', { d: blob(112, 74, 110), fill: '#c3ced3' }, bg); el('path', { d: blob(330, 118, 92), fill: '#8fa3ae' }, bg); } el('path', { d: `M${V[0]} 268Q150 232 260 256T${V[0] + V[2]} 244V${V[1] + V[3]}H${V[0]}Z`, fill: '#2b7d52' }, bg); el('path', { d: `M${V[0]} 300Q200 282 ${V[0] + V[2]} 298V${V[1] + V[3]}H${V[0]}Z`, fill: '#5cb050' }, bg);
  el('ellipse', { cx: 204, cy: 319, rx: 122, ry: 8, fill: '#3f8f3f' }, man); wf = { fig: new Fig(man), d: [] }; wf.fig.stand = true; wf.fig.dress(k);
  const wg = el('g', { 'clip-path': 'url(#mcl)' }, man); if (k.wet) wf.d = [...Array(26)].map((_, i) => ({ e: k.snow ? el('circle', { r: 3.500, fill: '#ffffff' }, wg) : el('path', { d: 'M0 0l-4 -16', stroke: '#cfe6f3', 'stroke-width': 3, 'stroke-linecap': 'round' }, wg), x: V[0] + Q(i + 1, 12.99) * V[2], y: Q(i + 1, 78.23) * 400, v: (k.snow ? 26 : 230) * (1 + i % 4 * .12) }));
};
const drawWear = T => {
  if (!wf) return; const k = wf.fig.k, b = Math.sin(T * 1.7), c = Math.sin(T * .8), up = k.brolly, g = [126, 200];
  wf.fig.pose({ hip: [202 + c * 2, 204], chest: [200 + c * 3, 130 + b * 1.4], head: [201 + c * 4, 81 + b * 2], h1: g, h2: up ? [256, 128 + b * 1.500] : [262, 204 + b], e2: -1, a: -5, len: 108, grip: g, flip: -1, look: [Math.sin(T * .55) * .8, 0], nod: c * 3, turn: .15, sway: c * 2 });
  wf.d.forEach(p => { const y = (p.y + T * p.v) % 400 - 78, hide = up && y > -10 && p.x > 158 && p.x < 356; p.e.setAttribute('transform', `translate(${f(p.x - (y + 78) * .1)} ${f(y)})`); p.e.style.opacity = hide ? 0 : 1; });
};

try { sc = scene(); } catch { document.getElementById('swing')?.remove(); if (old) old.style.display = ''; sc = null; }
if (!sc) return;
const vis = { hero: true, man: false }; let id = 0, T = 0, last = 0;
const paint = () => { if (vis.hero) drawHero(still ? STILL : T); if (vis.man) drawWear(still ? 0 : T); };
const loop = n => { id = 0; if (document.hidden || !(vis.hero || vis.man)) { last = 0; return; } T += last ? Math.min(.05, (n - last) / 1000) : 0; last = n; paint(); id = requestAnimationFrame(loop); };
const wake = () => { if (still) return paint(); if (!id) { last = 0; id = requestAnimationFrame(loop); } };
const kit = () => { if (window.teeKit) sc.fig.dress(Object.assign({}, window.teeKit)); wear(); drawWear(T); }, weather = () => { lay(); drawHero(still ? STILL : T); };
const io = new IntersectionObserver(es => { es.forEach(e => vis[e.target == man ? 'man' : 'hero'] = e.isIntersecting); wake(); }); io.observe(sc.s); if (man) io.observe(man);
addEventListener('teewx', weather); addEventListener('teekit', kit); document.addEventListener('visibilitychange', wake); const ro = new ResizeObserver(weather); ro.observe(sc.s);
weather(); kit(); wake(); window.teeDraw = t => { drawHero(t); drawWear(t); };
})();
