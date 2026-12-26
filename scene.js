/* 3D golf hole for the hero. Driven by window.teeWx, set by index.html for the chosen tee time.
   #hole holds its space while it loads. If WebGL or three.js is missing, the header stays solid green. */
(() => {
const slot = document.getElementById('hole'), hero = document.getElementById('hero');
if (!slot || !hero) return;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const plain = () => { document.getElementById('scene3d')?.remove(); slot.style.display = 'none'; hero.style.background = ''; hero.style.paddingBottom = '32px'; };
const start = () => { try { run(window.THREE); } catch (e) { plain(); } };
if (window.THREE) start(); else {
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = start; s.onerror = plain; document.head.appendChild(s);
}
function run(T) {
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  const box = document.createElement('div'), cap = document.createElement('p');
  box.id = 'scene3d';
  box.style.cssText = 'position:relative;width:100vw;margin-left:calc(50% - 50vw);height:clamp(330px,48vh,460px);touch-action:pan-y;cursor:grab';
  cap.style.cssText = 'position:absolute;left:16px;right:16px;bottom:10px;margin:0;font-size:14px;text-shadow:0 1px 4px #000b;pointer-events:none';
  R.domElement.style.cssText = 'display:block;width:100%;height:100%';
  R.domElement.setAttribute('role', 'img');
  R.domElement.setAttribute('aria-label', 'A 3D golf green showing the weather at your tee time');
  box.append(R.domElement, cap); slot.after(box); slot.style.display = 'none';
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;

  const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 420);
  S.fog = new T.Fog(0xffffff, 40, 190);
  const V = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, sat = x => Math.min(1, Math.max(0, x));
  const sm = (a, b, x) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wx = { wind: 10, gust: 15, dir: 100, rain: 0, snow: 0, code: 2, rise: 0, set: 1, t: .5, course: 0, label: '' };

  /* Ground */
  const BUNK = [[-8.5, -1.5, 3.3, 2], [8.2, 3.6, 2.5, 1.7], [5.4, -8.6, 3.6, 1.7]], POND = [-19, 9, 8, 5.5];
  let hill = 1;
  const bowl = (b, x, z) => ((x - b[0]) / b[2]) ** 2 + ((z - b[1]) / b[3]) ** 2;
  const H = (x, z) => {
    const d = Math.hypot(x, z), away = sm(9, 34, d), lane = 1 - .75 * sm(13, 4, Math.abs(x)) * sm(4, 14, z);
    let y = hill * away * lane * (1.5 + 1.7 * Math.sin(x * .085 + 1.3) * Math.cos(z * .07 + .4) + .9 * Math.sin(x * .17 - z * .11));
    y += .18 * Math.sin(x * .33 + .6) * Math.sin(z * .28) * sm(1.5, 6, d);
    for (const b of BUNK) y -= .75 * sm(1.15, .25, bowl(b, x, z));
    return y - 1.9 * sm(1.7, .7, bowl(POND, x, z)) * (1 + .3 * away);
  };
  const SZ = 170, TX = 2048;
  const paint = () => {
    const c = document.createElement('canvas'); c.width = c.height = TX; const g = c.getContext('2d'), k = TX / SZ, P = v => (v + SZ / 2) * k;
    g.fillStyle = '#2f6b35'; g.fillRect(0, 0, TX, TX);
    for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > .5 ? '#37783b55' : '#255a2c55'; g.fillRect(rnd() * TX, rnd() * TX, 1 + rnd() * 4, 1 + rnd() * 3); }
    const blob = (x, z, a, b, f) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48 * 6.2832, w = 1 + .07 * Math.sin(t * 3 + x) + .05 * Math.cos(t * 2 + z); g.lineTo(P(x + Math.cos(t) * a * w), P(z + Math.sin(t) * b * w)); } g.closePath(); g.fillStyle = f; g.fill(); };
    g.save(); g.beginPath(); g.moveTo(P(-9), P(6)); g.bezierCurveTo(P(-15), P(26), P(-6), P(46), P(-13), P(86)); g.lineTo(P(14), P(86)); g.bezierCurveTo(P(19), P(48), P(9), P(26), P(10), P(6)); g.closePath(); g.clip();
    for (let i = -10; i < 12; i++) { g.fillStyle = i & 1 ? '#4c9a4a' : '#5aab54'; g.fillRect(P(i * 2.3), P(0), 2.3 * k, TX); } g.restore();
    blob(0, 0, 8.6, 7.6, '#4f9f4c');
    g.save(); g.beginPath(); g.ellipse(P(0), P(0), 6.9 * k, 6 * k, 0, 0, 7); g.clip();
    for (let i = -10; i < 10; i++) { g.fillStyle = i & 1 ? '#77c46a' : '#84d077'; g.fillRect(P(i * .9), P(-8), .9 * k, 16 * k); } g.restore();
    for (const b of BUNK) { blob(b[0], b[1], b[2] * 1.1, b[3] * 1.13, '#3f7f3c'); blob(b[0], b[1], b[2], b[3], '#ead9a8'); }
    blob(POND[0], POND[1], POND[2] * 1.22, POND[3] * 1.25, '#54683c');
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  };
  const gGeo = new T.PlaneGeometry(SZ, SZ, 180, 180).rotateX(-Math.PI / 2);
  const ground = new T.Mesh(gGeo, new T.MeshStandardMaterial({ map: paint(), roughness: .95 })); ground.receiveShadow = true; S.add(ground);
  const pond = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(POND[2] * 1.08, 1, POND[3] * 1.08), new T.MeshPhongMaterial({ color: 0x2f6f8c, specular: 0xffffff, shininess: 90, transparent: true, opacity: .9 })); S.add(pond);

  /* Mountains to the north */
  const ridges = [[-92, 17, 5, .22], [-122, 31, 9, .42]].map(([z, h, s, f]) => {
    const g = new T.PlaneGeometry(420, 1, 150, 9), m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false }));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); m.position.z = z; m.userData = { h, s, f }; S.add(m); return m;
  });
  const shapeRidges = (tone, haze) => ridges.forEach(m => {
    const { h, s, f } = m.userData, p = m.geometry.attributes.position, col = m.geometry.attributes.color, a = new T.Color(), n = 151, scale = wx.course ? .72 : 1;
    for (let i = 0; i < p.count; i++) {
      const ix = i % n, up = 1 - Math.floor(i / n) / 9, x = -210 + ix * 2.8;
      const peak = h * scale * (.52 + .26 * Math.sin(x * .031 + s) + .16 * Math.abs(Math.sin(x * .083 + s * 2)) + .13 * Math.abs(Math.sin(x * .19 + s)) + .05 * Math.sin(x * .7));
      const y = up * peak, j = Math.sin(ix * 12.9 + Math.floor(i / n) * 78.2) * 1.6 * (1 - up) * up * 4;
      p.setXYZ(i, x + j, y - 3, (1 - up) * 22 + j);
      a.set(y > h * .5 + j ? '#f3f7fb' : up > .55 ? '#64788a' : '#35584a').convertSRGBToLinear().multiplyScalar(tone).lerp(haze, f); col.setXYZ(i, a.r, a.g, a.b);
    }
    p.needsUpdate = col.needsUpdate = true; m.geometry.computeVertexNormals();
  });

  /* Trees sway with the wind */
  const uni = { uT: { value: 0 }, uW: { value: 0 } }, NT = 190, trees = [];
  const sway = m => { m.onBeforeCompile = s => { s.uniforms.uT = uni.uT; s.uniforms.uW = uni.uW; s.vertexShader = 'uniform float uT;uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3][0]*.7+instanceMatrix[3][2];transformed.x+=uW*position.y*position.y*.012*(1.+.7*sin(uT*2.1+ph));transformed.z+=uW*position.y*position.y*.005*sin(uT*1.6+ph);'); }; return m; };
  const part = (g, c) => { const m = new T.InstancedMesh(g, sway(new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })), NT); m.castShadow = true; S.add(m); trees.push(m); };
  part(new T.CylinderGeometry(.13, .22, 1.4, 6).translate(0, .6, 0), 0x5b4330);
  part(new T.ConeGeometry(1.55, 2.6, 8).translate(0, 2.1, 0), 0x1f5436);
  part(new T.ConeGeometry(1.2, 2.3, 8).translate(0, 3.5, 0), 0x276540);
  part(new T.ConeGeometry(.78, 2, 8).translate(0, 4.8, 0), 0x31774b);
  const plant = () => {
    seed = 41 + wx.course; const o = new T.Object3D(); let n = 0, guard = 0;
    while (n < NT && guard++ < 6000) {
      const x = (rnd() - .5) * 130, z = -62 + rnd() * 92, d = Math.hypot(x, z);
      if (d < 17 || (z > 0 && Math.abs(x) < 19) || bowl(POND, x, z) < 2.6 || (z < 0 && Math.abs(x) < 7 && z > -26)) continue;
      const s = .75 + rnd() * 1.05; o.position.set(x, H(x, z) - .1, z); o.scale.set(s, s * (.9 + rnd() * .45), s); o.rotation.y = rnd() * 6; o.updateMatrix(); trees.forEach(t => t.setMatrixAt(n, o.matrix)); n++;
    }
    trees.forEach(t => { t.count = n; t.instanceMatrix.needsUpdate = true; });
  };

  /* Flag, cup and ball */
  const add = (g, m, x, y, z, sh) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = !!sh; S.add(q); return q; };
  const HX = 0, HZ = -.6, POLE = 4.3;
  add(new T.CylinderGeometry(.035, .035, POLE, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }), HX, POLE / 2, HZ, 1);
  add(new T.CircleGeometry(.2, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0b1d10 }), HX, .05, HZ);
  add(new T.RingGeometry(.2, .235, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff }), HX, .052, HZ);
  const fGeo = new T.PlaneGeometry(1.9, 1.15, 22, 8).translate(.95, 0, 0), f0 = fGeo.attributes.position.array.slice();
  const flag = add(fGeo, new T.MeshStandardMaterial({ color: 0xdf2430, side: T.DoubleSide, roughness: .7 }), HX, POLE - .62, HZ, 1);
  const ball = add(new T.SphereGeometry(.13, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }), 0, -9, 0, 1);
  const TR = 44, trGeo = new T.BufferGeometry(); trGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(TR * 6), 3));
  { const ix = [], al = new Float32Array(TR * 2 * 3); for (let i = 0; i < TR - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (let i = 0; i < TR * 2; i++) al.fill(1 - (i >> 1) / TR, i * 3, i * 3 + 3); trGeo.setIndex(ix); trGeo.setAttribute('color', new T.BufferAttribute(al, 3)); }
  const trail = new T.Mesh(trGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); trail.frustumCulled = false; S.add(trail);

  /* Sky, clouds, rain and snow */
  const sky = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: V(0, 1, 0) }, g: { value: new T.Color() } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;uniform vec3 a,b,s,g;void main(){vec3 n=normalize(d);vec3 c=mix(b,a,smoothstep(.0,.3,n.y));c+=g*pow(max(dot(n,s),0.),24.);gl_FragColor=vec4(c,1.);}' })); S.add(sky);
  const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const x = 28 + rnd() * 72, y = 56 + rnd() * 30, r = 12 + rnd() * 20, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff66'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return new T.CanvasTexture(c); })();
  const clouds = [...Array(22)].map(() => { const m = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false })), s = 34 + rnd() * 44; m.scale.set(s, s * .55, 1); m.position.set((rnd() - .5) * 260, 34 + rnd() * 34, -84 - rnd() * 60); S.add(m); return m; });
  const NR = 1500, rp = new Float32Array(NR * 6), rs = [...Array(NR)].map(() => [(rnd() - .5) * 46, rnd() * 20, (rnd() - .5) * 40, .8 + rnd() * .5]), rGeo = new T.BufferGeometry(); rGeo.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.LineSegments(rGeo, new T.LineBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .42, depthWrite: false })); rain.frustumCulled = false; S.add(rain);
  const sGeo = new T.BufferGeometry(); sGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(NR * 3), 3));
  const snow = new T.Points(sGeo, new T.PointsMaterial({ color: 0xffffff, size: .15, transparent: true, opacity: .9, depthWrite: false })); snow.frustumCulled = false; S.add(snow);
  const NS = 46, splash = [...Array(NS)].map(() => { const m = new T.Mesh(new T.RingGeometry(.75, 1, 18).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xe6f3ff, transparent: true, depthWrite: false })); m.userData = { a: rnd(), x: 0, z: 0 }; S.add(m); return m; });

  const amb = new T.HemisphereLight(0xffffff, 0x3b5a36, .7), sunL = new T.DirectionalLight(0xffffff, 1.2); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024);
  Object.assign(sunL.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .04; S.add(amb, sunL, sunL.target);

  S.traverse(o => { if (o.material && o.material.color) o.material.color.convertSRGBToLinear(); });
  const lin = c => c.clone().convertSRGBToLinear();
  let built = -1, blow = V(-1, 0, 0), power = .3, nRain = 0, nSnow = 0;
  const apply = () => {
    Object.assign(wx, window.teeWx || {});
    if (built !== wx.course) {
      built = wx.course; hill = [.8, 1.75, .6][wx.course] ?? .8; const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); p.needsUpdate = true; gGeo.computeVertexNormals();
      pond.position.set(POND[0], H(POND[0], POND[1]) + 1.15, POND[1]); plant();
    }
    const f = sat((wx.t - wx.rise) / (wx.set - wx.rise || 1)), lit = Math.sin(Math.PI * f), hrs = (wx.set - wx.rise) / 3600 || 9;
    const alt = Math.max(5, lit * (41 + (hrs - 12) / 4.2 * 23.4)) * Math.PI / 180, az = (180 + (f - .5) * hrs * 14) * Math.PI / 180;
    const dull = wx.rain > .05 || wx.snow > 0 ? 1 : wx.code >= 3 ? .8 : wx.code == 2 ? .35 : 0, gold = sm(.55, .05, lit) * (1 - dull * .7), C = h => new T.Color(h);
    const top = C('#1d5c94').lerp(C('#40566a'), dull).lerp(C('#46406e'), gold * .8), low = C('#b9dcf0').lerp(C('#a3b3bf'), dull).lerp(C('#ffb478'), gold);
    top.multiplyScalar(mix(.75, 1, sm(0, .3, lit))); hero.style.background = '#' + top.getHexString();
    sky.material.uniforms.a.value.copy(top); sky.material.uniforms.b.value.copy(low); sky.material.uniforms.g.value.set(gold > .3 ? '#ff9a4a' : '#fff3d0').multiplyScalar((1 - dull) * .6);
    const dir = V(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)); sky.material.uniforms.s.value.copy(dir);
    sunL.position.copy(dir).multiplyScalar(60); sunL.color.set('#fff6e4').lerp(C('#ffb066'), gold); sunL.intensity = mix(1.7, .75, dull) * mix(.6, 1, sm(0, .4, lit)); amb.intensity = mix(.75, 1.15, dull) * mix(.7, 1, sm(0, .3, lit));
    S.fog.color.copy(lin(low)); S.fog.near = mix(60, 26, dull); S.fog.far = mix(260, 165, dull); if (wx.code == 45 || wx.code == 48) { S.fog.near = 10; S.fog.far = 70; }
    shapeRidges(mix(.95, .8, dull), lin(low));
    clouds.forEach((c, i) => { c.material.color.set('#ffffff').lerp(C('#8d9ba8'), dull * .8).lerp(C('#ffc59a'), gold * .5).convertSRGBToLinear(); c.userData.o = i / 22 < .2 + dull ? mix(.75, .95, dull) : 0; c.material.opacity = c.userData.o; });
    const b = (wx.dir + 180) * Math.PI / 180; blow.set(Math.sin(b), 0, -Math.cos(b)); power = sat(Math.max(wx.gust, wx.wind) / 50); uni.uW.value = blow.x >= 0 ? power * 1.5 : -power * 1.5;
    nSnow = wx.snow > 0 ? 700 : 0; nRain = nSnow || wx.rain < .05 ? 0 : Math.round(mix(260, NR, sat(wx.rain / 2.5)));
    rGeo.setDrawRange(0, nRain * 2); sGeo.setDrawRange(0, nSnow); cap.textContent = (wx.label ? wx.label + '. ' : '') + 'Drag to look around.'; if (still) frame(6);
  };

  /* One approach shot, repeated: flight with tracer, two bounces, then the putt drops */
  const A = V(-21, 0, -44), B = V(1.3, 0, 1), LOOP = 11, tmp = V(0, 0, 0);
  const shot = (t, o) => {
    const drift = blow.x * power * 7;
    if (t < 3.4) { const k = t / 3.4; o.set(mix(A.x, B.x, k) - drift * Math.sin(Math.PI * k) * .9, 0, mix(A.z, B.z, k)); o.y = mix(H(A.x, A.z), H(B.x, B.z), k) + .13 + 10.5 * 4 * k * (1 - k) * (1 - .12 * k); }
    else if (t < 4.7) { const u = t - 3.4, k = u / 1.3, p = u < .75 ? u / .75 : (u - .75) / .55; o.set(mix(B.x, 1.75, k), 0, mix(B.z, 1.9, k)); o.y = H(o.x, o.z) + .13 + (u < .75 ? 1.25 : .3) * 4 * p * (1 - p); }
    else if (t < 7.4) { const k = 1 - (1 - (t - 4.7) / 2.7) ** 1.9; o.set(mix(1.75, HX, k) + Math.sin(k * Math.PI) * .4, 0, mix(1.9, HZ, k)); o.y = H(o.x, o.z) + .13; }
    else o.set(HX, .1 - Math.min(1.2, (t - 7.4) * 4), HZ);
    return o;
  };
  let yaw = 0, vy = 0, drag = null, W = 0, T0 = null;
  box.addEventListener('pointerdown', e => { drag = e.clientX; box.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (drag == null) return; vy = (e.clientX - drag) * -.005; yaw = Math.max(-1.15, Math.min(1.15, yaw + vy)); drag = e.clientX; if (still) frame(6); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; box.style.cursor = 'grab'; });
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; W = w / h; R.setSize(w, h, false); cam.aspect = W; cam.fov = W < 1.3 ? 47 : 38; cam.updateProjectionMatrix(); if (still) frame(6); };

  function frame(t) {
    const g = .72 + .28 * Math.sin(t * .9) * Math.sin(t * .37 + 1), pw = power * g; uni.uT.value = t;
    const p = fGeo.attributes.position, open = sat(.18 + pw * 1.5);
    for (let i = 0; i < p.count; i++) { const x = f0[i * 3], y = f0[i * 3 + 1], k = x / 1.9, sp = 5 + power * 9; p.setXYZ(i, x * mix(.42, 1, open), y * (1 - k * .12) - x * (1 - open) * 1.05, Math.sin(x * 3.6 - t * sp + y) * .2 * k * mix(.5, 1.25, pw) + Math.sin(x * 6.5 - t * sp * 1.4) * .06 * k); }
    p.needsUpdate = true; fGeo.computeVertexNormals(); flag.rotation.y = Math.atan2(-blow.z, blow.x) + Math.sin(t * .8) * .12;
    const s = t % LOOP; shot(s, ball.position); ball.scale.setScalar(Math.max(1, ball.position.distanceTo(cam.position) / 17)); ball.rotation.x = -t * (s < 7.4 ? 7 : 0);
    trail.visible = s < 4.4; trail.material.opacity = .8 * sat((4.4 - s) / 1);
    if (trail.visible) { const a = trGeo.attributes.position; for (let i = 0; i < TR; i++) { shot(Math.max(0, Math.min(s, 3.4) - i * .036), tmp); const w = (.05 + tmp.distanceTo(cam.position) * .0032) * (1 - i / TR); a.setXYZ(i * 2, tmp.x - w, tmp.y, tmp.z); a.setXYZ(i * 2 + 1, tmp.x + w, tmp.y + w, tmp.z); } a.needsUpdate = true; }
    clouds.forEach(c => { c.position.x += (blow.x || .3) * (.004 + power * .05); if (c.position.x > 150) c.position.x = -150; if (c.position.x < -150) c.position.x = 150; });
    if (nRain) for (let i = 0; i < nRain; i++) { const q = rs[i], y = 20 - ((q[1] + t * 19 * q[3]) % 20), dx = blow.x * pw * 1.1, dz = blow.z * pw * 1.1, x = q[0] - dx * y * .45, z = q[2] - dz * y * .45, j = i * 6; rp[j] = x; rp[j + 1] = y; rp[j + 2] = z; rp[j + 3] = x - dx * .3; rp[j + 4] = y + .62; rp[j + 5] = z - dz * .3; }
    rGeo.attributes.position.needsUpdate = nRain > 0;
    if (nSnow) { const a = sGeo.attributes.position; for (let i = 0; i < nSnow; i++) { const q = rs[i], y = 20 - ((q[1] + t * 1.7 * q[3]) % 20); a.setXYZ(i, q[0] + Math.sin(t + i) * .5 - blow.x * power * y, y, q[2] + Math.cos(t * .8 + i) * .5); } a.needsUpdate = true; }
    splash.forEach((m, i) => { m.visible = nRain > 0 && i < NS * sat(.3 + wx.rain / 2); if (!m.visible) return; const u = m.userData, a = (t * 1.7 + u.a) % 1; if (a < (u.l ?? 1)) { const on = i % 3 == 0; u.x = on ? POND[0] + (Math.random() - .5) * 11 : (Math.random() - .5) * 15; u.z = on ? POND[1] + (Math.random() - .5) * 7 : (Math.random() - .4) * 14; u.y = on ? pond.position.y + .03 : H(u.x, u.z) + .06; } u.l = a; m.position.set(u.x, u.y, u.z); m.scale.setScalar(.05 + a * .3); m.material.opacity = (1 - a) * .55; });
    if (drag == null) { yaw += (vy *= .94); yaw *= .996; yaw = Math.max(-1.15, Math.min(1.15, yaw)); }
    const intro = still ? 1 : 1 - (1 - sat(t / 3.2)) ** 3, near = still ? 0 : sm(3.6, 6.8, s) * sm(10.8, 8.6, s), a = yaw + .2 * Math.sin(t * .16) - (1 - intro) * .9, r = mix(30, mix(W < 1.3 ? 14.5 : 13, 10.2, near), intro);
    cam.position.set(HX + Math.sin(a) * r, mix(12, mix(3.5, 2.9, near), intro), HZ + Math.cos(a) * r); cam.position.y = Math.max(cam.position.y, H(cam.position.x, cam.position.z) + 1.3); cam.lookAt(HX, mix(2.6, 2, near), HZ);
    R.render(S, cam);
  }
  let seen = true, id = 0, last = 0, clock = 0;
  const loop = n => { id = 0; if (!seen || document.hidden) { last = 0; return; } clock += last ? Math.min(.05, (n - last) / 1000) : 0; last = n; frame(clock); id = requestAnimationFrame(loop); };
  const wake = () => { if (!still && !id) { last = 0; id = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }); io.observe(box);
  document.addEventListener('visibilitychange', wake); addEventListener('teewx', apply);
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); seen = false; io.disconnect(); plain(); });
  const ro = new ResizeObserver(size); size(); apply(); ro.observe(box); window.teeFrame = frame; wake();
}
})();
