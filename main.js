/* Bee Together 소개 사이트. 글과 색은 content.js, 화면은 assets/ 에 있습니다. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const N = SLIDES.length, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - (1 - t) ** 3, eBoth = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const eBack = t => 1 + 2.6 * (t - 1) ** 3 + 1.6 * (t - 1) ** 2;
const TAU = Math.PI * 2, DUR = CALM ? 300 : 1000;

/* ---------- 언어: 주소의 ?lang=en, 지난번에 고른 언어, 없으면 한국어 ---------- */
const store = { get() { try { return localStorage.getItem('bee-lang'); } catch { return null; } }, set(v) { try { localStorage.setItem('bee-lang', v); } catch {} } };
let lang = new URLSearchParams(location.search).get('lang') || store.get(); lang = lang === 'en' ? 'en' : 'ko';
const PACK = { ko: SHOTS }, t_ = k => UI[k][lang === 'en' ? 1 : 0], dir_ = () => lang === 'en' ? 'assets/en/' : 'assets/';
const L10N = k => lang === 'en' ? EN[k] : { MAP_CREDIT, CASE, SCREENS }[k];
const copy = i => lang === 'en' ? { ...SLIDES[i], ...EN.SLIDES[i] } : SLIDES[i];
const shotUri = k => (PACK[lang] || PACK.ko)[k] || PACK.ko[k];
const hasShot = k => !!shotUri(k);

/* ---------- 글 ---------- */
const top = $('#top'), spread = $('#spread'), wOld = $('#wordOld'), wNew = $('#wordNew'), ground = $('#ground');
$('#infos').innerHTML = SLIDES.map(() => '<div class="info"><div class="say"><h2></h2><p></p></div></div>').join('');
$('#dots').innerHTML = SLIDES.map(() => '<button></button>').join('');
const infos = [...document.querySelectorAll('.info')], dots = [...document.querySelectorAll('#dots button')];
const parts = infos.map(n => [...n.querySelectorAll('h2,p')]);
/* 한글은 두 글자, 영어는 두 낱말. 영어는 긴 낱말이 한글 한 글자 폭에 맞게 줄이고 세로로 늘려 덩어리감을 맞춘다 */
const ruler = document.createElement('canvas').getContext('2d');
const setWord = (el, i) => {
  const s = copy(i), en = Array.isArray(s.word); el.classList.toggle('en', en);
  if (en) { ruler.font = '100px "Black Han Sans"'; el.style.setProperty('--fit', (100 / Math.max(...s.word.map(w => ruler.measureText(w).width))).toFixed(4)); }
  el.innerHTML = [...s.word].map(c => `<span>${en ? `<i>${esc(c)}</i>` : esc(c)}</span>`).join(''); el.style.color = s.tone;
};

/* ---------- 3D 휴대폰과 꿀 ---------- */
const H1 = 1, W1 = .487, D1 = .05, R1 = .078;      // 휴대폰 크기 (높이 1 기준)
let gl = null;
try { gl = build3D(); } catch (e) { console.warn('3D를 켤 수 없어 그림으로 보여 줍니다.', e); $('#stage').hidden = true; $('#flat').hidden = false; }

function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
function flatShape(w, h, r) {                       // 그림을 붙일 수 있는 둥근 판
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return g;
}

function build3D() {
  const T = THREE, r = new T.WebGLRenderer({ canvas: $('#stage'), alpha: true, antialias: true });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 10, 20000);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), .03).texture; pm.dispose();
  const sun = new T.DirectionalLight('#fff4d6', 1.6); sun.position.set(-.6, 1, 1.4); scene.add(sun);

  const cache = {};
  const tex = name => cache[(PACK[lang] ? lang : 'ko') + name] ??= (() => {
    const t = new T.Texture(), im = new Image();
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
    im.onload = () => { t.image = im; t.needsUpdate = true; t.userData.ratio = im.height / im.width; r.initTexture(t); };
    im.src = shotUri(name); return t;
  })();

  /* 휴대폰 */
  const edge = new T.MeshPhysicalMaterial({ color: '#e0a21a', metalness: .85, roughness: .26, clearcoat: .6 });
  const black = new T.MeshPhysicalMaterial({ color: '#0b0906', roughness: .18, clearcoat: 1 });
  const back = new T.MeshPhysicalMaterial({ color: '#d99a00', roughness: .3, clearcoat: 1, clearcoatRoughness: .12 });
  const lens = new T.MeshPhysicalMaterial({ color: '#10131c', roughness: .05, clearcoat: 1, metalness: .3 });
  const body = new T.ExtrudeGeometry(roundRect(W1 - .012, H1 - .012, R1 - .006), { depth: D1 - .012, bevelThickness: .006, bevelSize: .006, bevelSegments: 5, curveSegments: 18 });
  body.translate(0, 0, -(D1 - .012) / 2);
  const face = flatShape(W1 - .008, H1 - .008, R1 - .004), glass = flatShape(W1 - .03, (W1 - .03) * 844 / 390, R1 - .017);
  const camPlate = new T.ExtrudeGeometry(roundRect(.2, .2, .05), { depth: .008, bevelThickness: .004, bevelSize: .004, bevelSegments: 3, curveSegments: 12 });
  const lensG = new T.CylinderGeometry(.034, .036, .014, 32).rotateX(Math.PI / 2), key = new T.BoxGeometry(.006, .085, .016);

  function phone() {
    const g = new T.Group(), add = (geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
    add(body, edge); add(face, black, 0, 0, D1 / 2 + .0006); add(face, back, 0, 0, -D1 / 2 - .0006, Math.PI);
    const screen = add(glass, new T.MeshBasicMaterial({ color: '#fff' }), 0, 0, D1 / 2 + .0014);
    add(camPlate, back, .115, .37, -D1 / 2 - .011);
    [[.158, .41], [.158, .33], [.075, .37]].forEach(([x, y]) => add(lensG, lens, x, y, -D1 / 2 - .016));
    add(key, edge, W1 / 2 + .001, .15); add(key, edge, -W1 / 2 - .001, .2); add(key, edge, -W1 / 2 - .001, .1);
    const bee = add(new T.PlaneGeometry(.25, .242), new T.MeshBasicMaterial({ map: tex('bee'), transparent: true }), 0, -.05, -D1 / 2 - .003, Math.PI);
    const cards = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.renderOrder = 3; return m; });
    const root = new T.Group(); root.add(g, ...cards); scene.add(root);
    return { root, g, screen, cards, bee, lifts: [], slide: -1, pose: null };
  }
  const phones = [phone(), phone()];
  const shotOf = (s, night) => ((night || s.night) && hasShot('n_' + s.shot) ? 'n_' : '') + s.shot;
  function dress(p, i, night) {
    const s = SLIDES[i]; p.slide = i; p.lifts.splice(0).forEach(l => cut(p, l)); p.screen.material.map = tex(shotOf(s, night)); p.screen.material.needsUpdate = true;
    p.cards.forEach((m, j) => { const c = s.pieces[j]; m.visible = !!c; if (!c) return;
      m.material.map = tex(((night || s.night) && hasShot('n_' + c[0]) ? 'n_' : '') + c[0]); m.material.needsUpdate = true; });
  }

  /* 눌러서 떠오르는 조각: 화면 그림에서 그 자리만 오려 쓴다. 뒤에 그림자와 꿀색 테두리를 깐다 */
  const SW = W1 - .03, U = SW / 390;                 // 화면 1칸의 크기
  function shade(w, h, r) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), k = 128 / Math.max(w, h), pad = 26; c.width = w * k + pad * 2; c.height = h * k + pad * 2;
    x.shadowColor = 'rgba(20,10,0,.6)'; x.shadowBlur = 20; x.shadowOffsetX = 1000; x.beginPath(); x.moveTo(pad + r * k - 1000, pad);
    const l = pad - 1000, t = pad, R = l + w * k, b = t + h * k, q = r * k; x.arcTo(R, t, R, b, q); x.arcTo(R, b, l, b, q); x.arcTo(l, b, l, t, q); x.arcTo(l, t, R, t, q); x.fill();
    const m = new T.Mesh(new T.PlaneGeometry((w + pad * 2 / k) * U, (h + pad * 2 / k) * U), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.position.y = -5 * U; return m;
  }
  function lift(p, i, box) {
    const [x0, y0, x1, y1, r] = box, w = x1 - x0, h = y1 - y0, geo = flatShape(w * U, h * U, Math.min(r, h / 2) * U), uv = geo.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, (x0 + uv.getX(j) * w) / 390, 1 - (y1 - uv.getY(j) * h) / 844);
    const mat = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, ...o });   // 꿀보다 늘 위에
    const rim = new T.Mesh(flatShape((w + 5) * U, (h + 5) * U, Math.min(r + 2.5, h / 2 + 2.5) * U), mat({ color: '#ffb800' })), pic = new T.Mesh(geo, mat({ map: p.screen.material.map }));
    const g = new T.Group(), all = [shade(w, h, Math.min(r, h / 2)), rim, pic]; all.forEach((m, j) => { m.renderOrder = 5 + j; m.position.z = j * .0006; g.add(m); });
    p.root.add(g); const l = { i, g, all, q: 0, v: 0, x: ((x0 + x1) / 2 - 195) * U, y: (422 - (y0 + y1) / 2) * U, grow: growOf(box) }; p.lifts.push(l); return l;
  }
  function cut(p, l) { p.root.remove(l.g); l.all.forEach((m, j) => { m.geometry.dispose(); if (!j) m.material.map.dispose(); m.material.dispose(); }); }

  /* 꿀: 휴대폰 둘레를 감아 오르는 줄기. 화면을 가리지 않게 앞쪽은 맨 아래로만 지나갑니다 */
  const SEG = 220, RAD = 18, pos = new Float32Array((SEG + 1) * (RAD + 1) * 3), nor = new Float32Array(pos.length), idx = [];
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const honey = new T.BufferGeometry();
  honey.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
  honey.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage)); honey.setIndex(idx);
  const honeyMat = new T.MeshPhysicalMaterial({ color: '#ee8f00', emissive: '#b85200', emissiveIntensity: .3, roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.25 });
  const swirl = new T.Group(), tube = new T.Mesh(honey, honeyMat); tube.frustumCulled = false; swirl.add(tube); scene.add(swirl);
  const dropG = new T.SphereGeometry(1, 20, 14);
  const drops = Array.from({ length: 13 }, (_, i) => { const m = new T.Mesh(dropG, honeyMat); swirl.add(m); return { m, t: .12 + i / 13 * .86, out: .07 + (i * 37 % 11) / 11 * .1, up: ((i * 53 % 13) / 13 - .4) * .13, r: .006 + (i * 29 % 7) / 7 * .013 }; });
  const A0 = -100 * Math.PI / 180, A1 = 292 * Math.PI / 180;
  let rise = 2.3;                                    // 클수록 꿀이 바닥에 오래 머물다 뒤쪽에서 올라간다 (content.js 의 rise)
  const at = (t, o) => { const a = lerp(A0, A1, t), rr = .375 + .02 * Math.sin(t * 9); o.set(Math.sin(a) * rr, (rise > 2.3 ? -.5 : -.535) + .93 * t ** rise + .012 * Math.sin(t * 14), Math.cos(a) * rr * .92); return o; };
  const P = new T.Vector3(), Q = new T.Vector3(), tan = new T.Vector3(), nx = new T.Vector3(), ny = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  function pour(grow, s, r = 2.3) {
    rise = r;
    const end = Math.max(.001, grow); let k = 0;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, t = u * end; at(t, P); at(t + .004, Q); tan.subVectors(Q, P).normalize(); nx.crossVectors(tan, up).normalize(); ny.crossVectors(nx, tan);
      const taper = clamp(u / .3) ** .8 * Math.sqrt(clamp((1 - u) / .025)), bead = .013 * Math.exp(-(((u - .965) / .03) ** 2));
      const thick = (.015 + bead + .005 * Math.sin(t * 19 - s * 1.7) + .003 * Math.sin(t * 47 + s * 1.1)) * taper * clamp(grow / .2);
      for (let j = 0; j <= RAD; j++, k += 3) {
        const a = j / RAD * TAU, c = Math.cos(a), d = Math.sin(a), x = nx.x * c + ny.x * d, y = nx.y * c + ny.y * d, z = nx.z * c + ny.z * d;
        pos[k] = P.x + x * thick * .7; pos[k + 1] = P.y + y * thick * 1.25; pos[k + 2] = P.z + z * thick * .7; nor[k] = x; nor[k + 1] = y; nor[k + 2] = z;
      }
    }
    honey.attributes.position.needsUpdate = honey.attributes.normal.needsUpdate = true;
    drops.forEach((d, i) => { const g = eOut(clamp((grow - d.t) / .3)); at(d.t, P); const f = 1 + d.out * g / .37;
      d.m.position.set(P.x * f, Math.max(-.49, P.y + (r > 2.3 ? Math.min(-.01, d.up) : d.up) * g) + .008 * Math.sin(s * 1.3 + i), P.z * f); d.m.scale.setScalar(Math.max(.0001, d.r * g)); });
  }
  return { r, scene, cam, phones, dress, tex, swirl, pour, shotOf, lift, cut };
}

/* ---------- 상태 ----------
   넘기는 도중에 또 넘겨도 멈추거나 튀지 않게, 새 동작은 늘 지금 보이는 자리(from)에서 시작합니다. */
let cur = 0, prev = 0, dir = 1, tS = -1e9, night = false, flipS = -1e9, flipDone = true, dragX = 0, dragging = false, mx = 0, my = 0, goalX = 0, goalY = 0, live = 0, L = {}, t0 = performance.now(), last = t0;
const START = t0 + 150, MOVE = CALM ? 0 : 1;
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), css = c => `rgb(${c.map(Math.round)})`;
let ink = rgb(SLIDES[0].ink), from = { ink, word: [], text: 1, honey: { grow: 0, turn: 0, x: 0 } };
let word = [], text = 1, honeyNow = from.honey, layers = [];

function layout() {
  const W = top.clientWidth, tall = W / innerHeight < 1.15, short = !tall && innerHeight < 560;
  document.documentElement.dataset.mode = tall ? 'tall' : short ? 'short' : 'wide';
  const H = top.clientHeight, bar = $('header').offsetHeight, pad = clamp(W * .044, 20, 64), cx = W / 2;
  let h, cy, size, wx, wy;
  if (tall) {                                        // 큰 글자가 위, 휴대폰이 그 아래쪽에 살짝 겹친다
    size = Math.min(W * .34, H * .17); wx = lang === 'en' ? W * .25 : W / 2 - pad * .8 - size / 2; wy = bar + 4 + size / 2;
    const head = bar + 4 + size * .74, room = H - head - (W <= 760 ? 200 : 244) - (lang === 'en' ? 16 : 0);
    h = Math.min(room, W * 1.24); cy = head + h / 2 + (room - h) * .3;
  } else {                                           // 영상처럼 두 글자가 휴대폰 양옆에 선다
    h = short ? H - bar - 26 : Math.min(H * .74, W * .27 / W1); cy = short ? bar + 2 + h / 2 : Math.max(bar + 8 + h / 2, H * .465);
    const side = cx - h * W1 / 2 - pad; size = Math.min(side * .94, H * .5);
    wx = h * W1 / 2 + side / 2; wy = short ? bar + (H - bar - 50) / 2 : Math.min(cy, H * .43);
  }
  for (const w of [wOld, wNew]) { w.style.fontSize = size + 'px'; w.style.setProperty('--wx', wx + 'px'); w.style.setProperty('--wy', wy + 'px'); }
  Object.assign(ground.style, { top: cy + h * .56 + 'px', width: h * .62 + 'px', height: h * .07 + 'px' });
  Object.assign($('#flat').style, { top: cy + 'px', height: h + 'px' });
  L = { W, H, h, cx, cy, bar, tall, short, mob: tall && W <= 760 }; aim(); seat();
  if (gl) {
    gl.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.r.setSize(W, H, false);
    gl.cam.aspect = W / H; gl.cam.position.z = H / 2 / Math.tan(gl.cam.fov * Math.PI / 360); gl.cam.updateProjectionMatrix();
  }
}
function mark() {
  dots.forEach((d, i) => d.setAttribute('aria-current', i === cur));
  const n = night || !!SLIDES[cur].night;
  $('#day').setAttribute('aria-pressed', !n); $('#night').setAttribute('aria-pressed', n);
  $('meta[name=theme-color]').content = SLIDES[cur].bg;
  if (!gl) { $('#flat').src = `${dir_()}shots/${n ? 'n_' : ''}${SLIDES[cur].shot}.webp`; $('#flat').alt = copy(cur).title; }
}
function paint(bg, s) { const el = document.createElement('i'); el.style.background = bg; el.style.clipPath = 'circle(0)'; spread.append(el); layers.push({ el, bg, s }); }
function go(i, d) {
  i = (i + N) % N; if (i === cur) return;
  shut(); const now = performance.now();
  from = { ink, word, text, honey: honeyNow };
  prev = cur; cur = i; dir = d || (i > prev ? 1 : -1); tS = now; dragX = 0; flipDone = true; flipS = -1e9;
  setWord(wOld, prev); setWord(wNew, cur); paint(SLIDES[cur].bg, now);
  if (gl) { live ^= 1; gl.dress(gl.phones[live], cur, night); }
  mark(); aim();
}
function setNight(v) {
  if (SLIDES[cur].night) { if (!v) { night = false; go(cur - 1, -1); } return; }
  if (night === v) return;
  shut(); night = v; mark();
  const now = performance.now(), f = (now - flipS) / 700;
  if (f < .5) flipDone = false;                      // 아직 뒷면을 보이기 전: 도는 동안 바뀐다
  else if (f < 1) { if (gl) gl.dress(gl.phones[live], cur, night); }
  else { flipS = now; flipDone = false; }
}

/* ---------- 누르면 떠오르는 설명 ----------
   화면 속 자리마다 투명한 단추를 얹습니다. 누르면 그 부분이 휴대폰에서 떠오르고 옆에 말풍선이 튀어나옵니다.
   도중에 다른 곳을 눌러도 지금 보이는 자리에서 이어서 움직입니다. */
const spots = $('#spots'), tips = $('#tips'), hint = $('#hint');
let open = -1, hold = 0, holdV = 0, over = -1, tip = null, used = false;
/* 누를 수 있다는 안내: 작은 커서가 위에서부터 한 곳씩 콕콕 짚는다. 한 번이라도 누르면 다시 나오지 않는다 */
const guide = $('#guide'), STEP = 850, toured = new Set();
let gT = 0, gStep = -1, peek = -1;
function lead(dt, now) {
  const idle = !CALM && !used && !toured.has(cur) && open < 0 && over < 0 && !dragging && now - tS > DUR + 500 && now - t0 > 1800 && spots.children.length;
  if (!idle) { gT = 0; gStep = -1; peek = -1; guide.classList.remove('on', 'tap'); return; }
  gT += dt; const order = list().map((s, i) => i).sort((a, b) => boxOf(list()[a])[1] - boxOf(list()[b])[1]), step = Math.floor(gT / STEP);
  if (step >= order.length) { toured.add(cur); return; }
  const n = spots.children[order[step]], x = n.offsetLeft + n.offsetWidth * .58, y = n.offsetTop + n.offsetHeight * .55, late = gT - step * STEP > 470;
  if (step !== gStep) {
    if (gStep < 0) { guide.style.transition = 'none'; guide.style.transform = `translate(${x + 26}px,${y - 22}px)`; guide.offsetWidth; guide.style.transition = ''; }
    gStep = step; guide.style.transform = `translate(${x}px,${y}px)`; guide.classList.add('on'); guide.classList.remove('tap');
  }
  if (late) { guide.classList.add('tap'); peek = order[step]; raise(peek); }
}
const list = () => SPOTS[SLIDES[cur].shot], boxOf = s => (lang === 'en' && PACK.en && s.boxEn) || s.box, textOf = s => s[lang];
const growOf = b => L.mob ? clamp(540 / (b[2] - b[0]), 1.5, 1.95) : clamp(300 / (b[2] - b[0]), 1.13, 1.55);   // 휴대폰에서는 글씨가 읽히게 더 크게
const spring = (o, q, v, goal, dt, k = 420, c = 25) => { if (CALM) { o[q] = goal; o[v] = 0; return; } for (let left = dt / 1000; left > 0; left -= .008) { const h = Math.min(left, .008); o[v] += (k * (goal - o[q]) - c * o[v]) * h; o[q] += o[v] * h; } };
function tick(dt) {
  const goal = open >= 0 ? 1 : 0; hold += (goal - hold) * (CALM ? 1 : 1 - Math.exp(-dt / 70)); if (Math.abs(goal - hold) < .002) hold = goal;
  if (!gl) return;
  gl.phones.forEach((p, j) => { p.lifts = p.lifts.filter(l => {
    const mine = j === live, want = mine && l.i === open ? 1 : mine && open < 0 && (l.i === over || l.i === peek) ? .3 : 0;
    spring(l, 'q', 'v', want, dt); if (want || l.q > .004 || Math.abs(l.v) > .02) return true; gl.cut(p, l); return false;
  }); });
}
const raise = i => { if (gl && !gl.phones[live].lifts.some(l => l.i === i)) gl.lift(gl.phones[live], i, boxOf(list()[i])); };
function aim() {                                     // 단추를 지금 화면의 자리에 맞춘다
  if (!L.h) return;
  const S = list(), w = L.h * (W1 - .03) / 390, x = L.cx - 195 * w, y = L.cy - 422 * w;
  if (spots.children.length !== S.length || spots.dataset.for !== SLIDES[cur].shot) { spots.dataset.for = SLIDES[cur].shot; spots.innerHTML = S.map((_, i) => `<button class="spot" data-i="${i}"></button>`).join(''); over = -1; }
  S.forEach((s, i) => { const b = boxOf(s), n = spots.children[i]; Object.assign(n.style, { left: x + b[0] * w + 'px', top: y + b[1] * w + 'px', width: (b[2] - b[0]) * w + 'px', height: (b[3] - b[1]) * w + 'px', borderRadius: b[4] * w + 'px' }); n.setAttribute('aria-label', textOf(s)[0]); n.setAttribute('aria-expanded', i === open); });
  Object.assign(hint.style, { left: L.cx + 'px', top: L.cy + L.h * (L.tall ? .5 : .525) + 'px' });
}
function shut() {
  if (open < 0) return; open = -1; top.classList.remove('open'); [...spots.children].forEach(n => n.setAttribute('aria-expanded', false));
  const old = tip; tip = null; old.classList.remove('on'); old.inert = true; setTimeout(() => old.remove(), 220);
}
function show(i) {
  if (i === open) return shut();
  shut(); open = i; raise(i); used = true; hint.classList.add('off'); top.classList.add('open'); spots.children[i].setAttribute('aria-expanded', true);
  const S = list(), [title, text, rows] = textOf(S[i]), last = i === S.length - 1;
  tip = document.createElement('div'); tip.className = 'tip';
  tip.innerHTML = `<b>${esc(title)}</b><p>${esc(text)}</p>${rows ? `<dl>${rows.map(([a, d]) => `<div><dt>${esc(a)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>` : ''}<div class="more"><span>${i + 1} / ${S.length}</span><button>${esc(t_(last ? 'tipDone' : 'tipNext'))}</button></div><i></i>`;
  tip.querySelector('button').onclick = () => last ? shut() : show(i + 1);
  tips.append(tip); seat(); tip.offsetWidth; tip.classList.add('on');
}
function seat() {                                    // 말풍선 자리: 가로 화면은 휴대폰 옆, 세로 화면은 떠오른 조각의 위나 아래
  if (!tip) return;
  const b = boxOf(list()[open]), w = L.h * (W1 - .03) / 390, g = growOf(b), mx_ = (b[0] + b[2]) / 2, X = L.cx + (mx_ - 195) * 1.06 * w, Y = L.cy + ((b[1] + b[3]) / 2 - 422) * w;
  const hw = (b[2] - b[0]) / 2 * w * g * 1.03, hh = (b[3] - b[1]) / 2 * w * g * 1.03, edge = L.W < 760 ? 14 : 24, st = tip.style;
  st.maxHeight = ''; let x, y, side;
  if (L.tall) {
    st.width = Math.min(L.W - edge * 2, 380) + 'px'; const tw = tip.offsetWidth, th = tip.offsetHeight, foot = L.H - 66, head = 8;
    side = foot - (Y + hh) - 16 >= th || foot - Y > Y - head ? 'b' : 't';
    x = clamp(X - tw / 2, edge, L.W - edge - tw); y = side === 'b' ? Math.min(Y + hh + 16, foot - th) : Math.max(head, Y - hh - 16 - th);
    st.setProperty('--tx', clamp(X - x, 28, tw - 28) + 'px'); st.setProperty('--ty', side === 'b' ? '0px' : th + 'px');
  } else {
    const right = mx_ >= 194, half = L.h * W1 / 2, reach = right ? Math.max(half, X - L.cx + hw) : Math.max(half, L.cx - X + hw), room = L.W / 2 - reach - 26 - edge;
    st.width = Math.min(room, 360) + 'px'; const tw = tip.offsetWidth, th = tip.offsetHeight, foot = L.short ? L.H - 10 : L.H - 96;
    side = right ? 'r' : 'l'; x = right ? L.cx + reach + 26 : L.cx - reach - 26 - tw;
    y = Math.max(L.short ? 8 : L.bar, Math.min(Y - Math.min(th / 2, 70), foot - th));
    st.setProperty('--tx', right ? '0px' : tw + 'px'); st.setProperty('--ty', clamp(Y - y, 26, th - 26) + 'px');
  }
  tip.dataset.side = side; st.left = x + 'px'; st.top = y + 'px';
}
spots.addEventListener('pointerover', e => { const n = e.target.closest('.spot'); if (n && e.pointerType === 'mouse' && !dragging && !CALM) { over = +n.dataset.i; if (open < 0) raise(over); } });
spots.addEventListener('pointerout', () => { over = -1; });
spots.addEventListener('click', e => { const n = e.target.closest('.spot'); if (n && !e.detail) show(+n.dataset.i); });   // 키보드와 화면 낭독기. 마우스와 손가락은 아래 drop 에서

/* ---------- 매 장면 ---------- */
const root = document.documentElement.style;
let still = false;
function draw(now) {
  const dt = Math.min(64, Math.max(0, now - last)); last = now;
  const ease = 1 - Math.exp(-dt / 110); mx += (goalX - mx) * ease; my += (goalY - my) * ease;
  if (!dragging && dragX) { dragX = CALM || Math.abs(dragX) < .5 ? 0 : dragX * Math.exp(-dt / 70); }
  const s = CALM ? 0 : (now - t0) / 1000, t = clamp((now - tS) / DUR), moving = t < 1, B = rgb(SLIDES[cur].ink);
  const k = eOut(clamp(t / .2));
  ink = moving ? B.map((v, i) => lerp(from.ink[i], v, k)) : B; root.setProperty('--ink', css(ink));
  layers.forEach(l => {
    const q = clamp((now - l.s) / (DUR * .6)); l.done = q >= 1;
    if (CALM) { l.el.style.clipPath = 'none'; l.el.style.opacity = q; }
    else l.el.style.clipPath = `circle(${(eOut(q) * Math.hypot(L.W, L.H)).toFixed(1)}px at ${L.cx}px ${L.cy}px)`;
  });
  for (let i = layers.length - 1; i >= 0; i--) if (layers[i].done) { root.setProperty('--bg', layers[i].bg); layers.splice(0, i + 1).forEach(l => l.el.remove()); break; }

  /* 큰 글자: 기울어진 채 올라와 바로 선다 (영상과 같은 동작) */
  const pose = (c, y, r, o) => { c.style.transform = `translate(-50%,-50%) translateY(${(y * MOVE).toFixed(2)}%) rotate(${(r * MOVE).toFixed(2)}deg)`; c.style.opacity = o; };
  wOld.style.display = moving ? 'block' : 'none';
  if (moving) [...wOld.children].forEach((c, j) => { const q = eOut(clamp(t / .24)), w = from.word[j] || { y: 0, r: 0, o: 1 }; pose(c, w.y - 45 * q, w.r, w.o * (1 - q)); });
  word = [...wNew.children].map((c, j) => {
    const q = moving ? eOut(clamp((t - .16 - j * .07) / .55)) : 1, w = { y: (1 - q) * 70, r: (1 - q) * (j ? 11 : -11), o: clamp(q * 1.5) };
    pose(c, w.y, w.r, w.o); return w;
  });
  infos.forEach((n, i) => {
    const on = i === cur, off = i === prev && moving; n.style.display = on || off ? 'block' : 'none';
    if (on) parts[i].forEach((c, j) => { const q = moving ? eOut(clamp((t - .3 - j * .06) / .4)) : 1; if (!j) text = q; c.style.opacity = q; c.style.transform = q < 1 ? `translateY(${(1 - q) * 18 * MOVE}px)` : 'none'; });
    else if (off) parts[i].forEach(c => { const q = eOut(clamp(t / .18)); c.style.opacity = from.text * (1 - q); c.style.transform = `translateY(${-10 * q * MOVE}px)`; });
  });
  lead(dt, now); tick(dt);
  if (gl) draw3D(now, s, t, moving);
}
/* o: x, y 위치(px), sc 크기, turn 회전, tilt 기울기, pop 조각마다 나온 정도 */
function place(p, o, s) {
  const { h, cx, cy, W, H, mob } = L, sway = MOVE;
  p.pose = o;
  p.root.position.set(cx - W / 2 + o.x, H / 2 - cy + o.y, 0); p.root.scale.setScalar(h * o.sc); p.root.rotation.z = o.tilt;
  const rest = 1 - .85 * hold;                       // 설명을 읽는 동안에는 휴대폰이 거의 가만히 있는다
  p.g.rotation.set((.03 * sway * Math.sin(s * .8) + my * .1) * rest, o.turn + (sway * (.1 * Math.sin(s * .7) - .06) + mx * .22) * rest, 0);
  SLIDES[p.slide].pieces.forEach((c, j) => {
    const m = p.cards[j], q = (o.pop[j] ?? 0) * (1 - hold), ratio = m.material.map.userData.ratio || 1, size = c[4] * (.86 + .14 * q);
    m.position.set(c[1] * (mob ? .76 : 1) + mx * .03 * (j + 1), c[2] + sway * .006 * Math.sin(s * 1.5 + j * 2) - my * .02, lerp(D1 / 2 + .004, c[3], clamp(q)));
    m.rotation.set(0, mx * .2, c[5] * Math.PI / 180 * q); m.scale.set(size, size * ratio, 1);
    m.material.opacity = clamp(q * 2); m.visible = q > .001;
  });
  p.screen.material.color.setScalar(1 - .44 * (p === gl.phones[live] ? hold : 0));
  p.lifts.forEach(l => {
    const q = l.q, k = clamp(q), sc = 1 + (l.grow - 1) * q; l.g.visible = q > .002;
    l.g.position.set(l.x * (1 + .06 * k), l.y, lerp(D1 / 2 + .003, .12, k)); l.g.scale.set(sc, sc, 1); l.g.rotation.y = p.g.rotation.y * (1 - k);
    l.all[0].material.opacity = k; l.all[1].material.opacity = clamp(k * 5); l.all[2].material.opacity = clamp(k * 12);
  });
}
function draw3D(now, s, t, moving) {
  const on = gl.phones[live], off = gl.phones[live ^ 1], bob = MOVE * Math.sin(s * 1.2) * L.h * .008;
  const first = clamp((now - START) / 1300), run = moving || first >= 1 ? t : first;
  let flip = 0;
  const f = clamp((now - flipS) / 700);
  if (f < 1 && !CALM) flip = eBoth(f) * TAU;
  if (!flipDone && f >= (CALM ? 0 : .5)) { gl.dress(on, cur, night); flipDone = true; }
  /* 들어오기: 장면마다 다른 동작(content.js 의 enter) */
  const e = SLIDES[cur].enter, away = MOVE * (1 - eOut(clamp(run / .82)));
  const pop = SLIDES[cur].pieces.map((_, j) => CALM ? 1 : eBack(clamp((run - .56 - j * .1) / .4)));
  on.root.visible = true;
  place(on, { x: dir * e.x * L.W * away + dragX * .5, y: e.y * L.H * away + bob, sc: lerp(1, e.size, away), turn: -dir * e.turn * TAU * away + flip + dragX * .0035, tilt: -dir * e.tilt * Math.PI / 180 * away, pop }, s);
  /* 나가기: 지금 있던 자리에서 바로 밀려난다 */
  const start = moving && off.slide >= 0 && (off.leave ||= off.pose);
  off.root.visible = !!start && !CALM && t < .7; on.leave = null;
  if (off.root.visible) { const o = eOut(clamp(t / .7)), was = off.leave; place(off, { x: was.x - dir * L.W * .85 * o, y: was.y, sc: was.sc * (1 - .12 * o), turn: was.turn - dir * o * 1.4, tilt: was.tilt, pop: was.pop.map(v => v * (1 - clamp(t / .12))) }, s); }
  /* 꿀: 감겨 있던 줄기가 먼저 빠지고 새로 감긴다 */
  const drain = moving ? clamp(t / .2) : 1, r2 = moving ? clamp((t - .2) / .8) : run;
  honeyNow = drain < 1 ? { grow: from.honey.grow * (1 - eOut(drain)), turn: from.honey.turn, x: from.honey.x }
    : { grow: CALM ? 1 : eBoth(clamp(r2 / .92)), turn: MOVE * -dir * 2.4 * (1 - eOut(r2)), x: dragX * .5 };
  if (CALM) honeyNow = { grow: 1, turn: 0, x: 0 };
  gl.swirl.position.set(L.cx - L.W / 2 + honeyNow.x, L.H / 2 - L.cy + bob, 0); gl.swirl.scale.set(L.h * (L.mob ? .84 : 1), L.h, L.h * (L.mob ? .84 : 1));
  gl.swirl.rotation.y = honeyNow.turn + mx * .1;
  gl.pour(honeyNow.grow, s, SLIDES[drain < 1 ? prev : cur].rise);
  gl.r.render(gl.scene, gl.cam);
}
let seen = true;
new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(top);
function loop(now) { if (seen && !still) draw(now); requestAnimationFrame(loop); }

/* ---------- 조작 ---------- */
$('#prev').onclick = () => go(cur - 1, -1); $('#next').onclick = () => go(cur + 1, 1);
dots.forEach((d, i) => d.onclick = () => go(i));
$('#day').onclick = () => setNight(false); $('#night').onclick = () => setNight(true);
addEventListener('keydown', e => { if (!seen || e.target.closest('#rail,video')) return; if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1); if (e.key === 'Escape' && open >= 0) { const n = spots.children[open]; if (tip.contains(document.activeElement)) n.focus({ preventScroll: true }); shut(); } });
let wheel = 0, wheelT = 0, wheelHold = 0;               // 한 번 밀면 한 장만: 관성이 남은 동안은 기다린다
top.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
  const n = performance.now(), rest = n - wheelT > 140; wheelT = n;
  if (rest) { wheel = 0; wheelHold = 0; } if (n < wheelHold) return;
  wheel += e.deltaX; if (Math.abs(wheel) > 60) { go(cur + Math.sign(wheel), Math.sign(wheel)); wheel = 0; wheelHold = n + 900; }
}, { passive: false });
let finger = null, pressX = 0, pressT = 0, pressAt = null;
top.addEventListener('pointerdown', e => { if (dragging || e.button || e.target.closest('button:not(.spot),a')) return; dragging = true; over = -1; pressAt = { x: e.clientX, y: e.clientY, on: e.target.closest('.spot,.tip') }; finger = e.pointerId; pressX = e.clientX - dragX; pressT = performance.now(); top.classList.add('drag'); top.setPointerCapture(e.pointerId); });
top.addEventListener('pointermove', e => { if (dragging) { if (e.pointerId === finger) dragX = e.clientX - pressX; } else if (e.pointerType === 'mouse' && !CALM) { goalX = e.clientX / L.W - .5; goalY = e.clientY / L.H - .5; } });
const drop = e => {                                    // 60px 넘게 끌거나 짧게 튕기면 넘긴다. 아니면 제자리로 돌아온다
  if (!dragging || e.pointerId !== finger) return; dragging = false; top.classList.remove('drag');
  if (e.type === 'pointerup' && Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) < 9) {   // 끌지 않고 눌렀다: 설명을 열거나 닫는다
    const n = pressAt.on; if (!n) shut(); else if (n.dataset.i && n.isConnected) show(+n.dataset.i); return;
  }
  const d = dragX, flick = Math.abs(d) > 14 && Math.abs(d) / (performance.now() - pressT) > .3;
  if (e.type === 'pointerup' && (Math.abs(d) > 60 || flick)) go(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
};
top.addEventListener('pointerup', drop); top.addEventListener('pointercancel', drop);
addEventListener('resize', layout);

/* ---------- 아래쪽 ---------- */
const slide = d => $('#rail').scrollBy({ left: d * $('#rail').clientWidth * .6, behavior: CALM ? 'auto' : 'smooth' });
$('#sPrev').onclick = () => slide(-1); $('#sNext').onclick = () => slide(1);
const film = $('#film'), wait = () => $('#player').classList.add('wait');
film.addEventListener('error', wait); if (film.error) wait();
$('#who').innerHTML = [ME.name, ME.role].filter(Boolean).map(esc).join(' · ') + (ME.email ? ` <a href="mailto:${esc(ME.email)}">${esc(ME.email)}</a>` : '') + (/^https:/.test(ME.link) ? ` <a href="${esc(ME.link)}">${esc(ME.link.replace('https://', ''))}</a>` : '');

/* ---------- 직접 해보기: 웹으로 만든 앱을 휴대폰 틀 안에서 연다 ----------
   앱 폴더는 용량이 커서 '체험 시작'을 누를 때만 받는다. 사이트 안(app/)이나 옆(../app/)에서 찾는다. */
const device = $('#device'), tryState = $('#tryState'), tryStart = $('#tryStart');
let appAt = null, appWait = 0;
const appUrl = () => `${appAt}?lang=${lang}`;
const small = () => matchMedia('(max-width:760px)').matches;
const findApp = async () => {
  for (const at of ['app/', '../app/']) { try { const r = await fetch(at + 'version.json'); if (r.ok && (await r.json()).version) return at; } catch {} }
  return null;
};
new ResizeObserver(() => device.style.setProperty('--fit', device.clientWidth / 390)).observe(device);
function say(key) { tryState.hidden = !key; tryState.dataset.key = key || ''; tryState.textContent = key ? t_(key) : ''; }
function launch() {
  device.querySelector('iframe')?.remove(); clearTimeout(appWait);
  const f = document.createElement('iframe'); f.title = 'Bee Together'; f.allow = 'geolocation'; say('tryWait');
  const ready = () => { clearTimeout(appWait); device.classList.add('live'); say(''); };
  f.onload = () => { f.contentWindow.addEventListener('flutter-first-frame', ready); appWait = setTimeout(ready, 15000); };
  f.src = appUrl(); device.append(f);
}
tryStart.onclick = async () => {
  tryStart.hidden = true; say('tryWait'); appAt = await findApp();
  if (!appAt) return say('tryNone');
  if (small()) { say(''); tryStart.hidden = false; location.href = appUrl(); return; }   // 휴대폰에서는 화면 전체로
  $('#tryActs').hidden = false; $('#tryFull').href = appUrl(); launch();
};
$('#tryAgain').onclick = () => { device.classList.remove('live'); launch(); };
function tryLang() {
  $('#tryPoster').src = `${dir_()}shots/welcome.webp`;
  if (tryState.dataset.key) say(tryState.dataset.key);
  if (device.querySelector('iframe')) { $('#tryFull').href = appUrl(); device.classList.remove('live'); launch(); }
}

/* ---------- 언어 바꾸기 ---------- */
function write() {                                     // 지금 언어로 모든 글과 그림을 다시 적는다
  const en = lang === 'en'; document.documentElement.lang = lang; document.title = t_('title'); $('meta[name=description]').content = t_('description');
  document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t_(n.dataset.t); });
  document.querySelectorAll('[data-a]').forEach(n => n.setAttribute('aria-label', t_(n.dataset.a)));
  top.setAttribute('aria-roledescription', t_('aSlide'));
  infos.forEach((n, i) => { n.querySelector('h2').textContent = copy(i).title; n.querySelector('p').textContent = copy(i).text; });
  dots.forEach((d, i) => { const w = copy(i).word; d.textContent = Array.isArray(w) ? w.join(' ') : w; });
  const b = $('#lang'); b.textContent = en ? '한국어' : 'EN'; b.lang = en ? 'ko' : 'en'; b.setAttribute('aria-label', en ? '한국어로 보기' : 'Switch to English');
  $('#rail').innerHTML = L10N('SCREENS').map(([k, n, d]) => `<li><img src="${dir_()}shots/${k}.webp" alt="${esc(t_('shotAlt').replace('{}', n))}" loading="lazy"><b>${esc(n)}</b>${esc(d)}</li>`).join('');
  const c = L10N('CASE'), steps = ['problem', 'role', 'decisions'].filter(k => c[k].length);
  $('#case').hidden = !steps.length;
  $('#caseList').innerHTML = steps.map(k => `<div><dt>${esc(t_(k))}</dt>${Array.isArray(c[k]) ? c[k].map(([a, d]) => `<dd><b>${esc(a)}</b>${esc(d || '')}</dd>`).join('') : `<dd>${esc(c[k])}</dd>`}</div>`).join('');
  $('#mapCredit').textContent = L10N('MAP_CREDIT') ? t_('map') + L10N('MAP_CREDIT') : '';
  tryLang();
  const src = `${dir_()}video/bee-taxi.mp4`;
  if (film.getAttribute('src') !== src) { $('#player').classList.remove('wait'); film.poster = `${dir_()}video/poster.jpg`; film.src = src; }
}
function pack(l) {                                     // 영어 화면은 영어를 고를 때만 받는다
  return PACK[l] ? Promise.resolve() : new Promise(done => {
    const s = document.createElement('script'); s.src = `assets/${l}/shots.js`;
    s.onload = () => { PACK[l] = window.SHOTS_EN; done(); }; s.onerror = () => done(); document.head.append(s);
  });
}
const warm = () => { if (gl) SLIDES.forEach(s => ['', 'n_'].forEach(n => { if (hasShot(n + s.shot)) gl.tex(n + s.shot); s.pieces.forEach(c => hasShot(n + c[0]) && gl.tex(n + c[0])); })); };
let asked = lang;
async function setLang(l) {
  asked = l; store.set(l); await pack(l); if (asked !== l || lang === l) return;
  shut(); lang = l; write(); layout(); setWord(wNew, cur); setWord(wOld, prev); mark(); warm();
  if (gl) { gl.dress(gl.phones[live], cur, night); if (gl.phones[live ^ 1].slide >= 0) gl.dress(gl.phones[live ^ 1], gl.phones[live ^ 1].slide, night); }
}
$('#lang').onclick = () => setLang(asked === 'en' ? 'ko' : 'en');

/* ---------- 시작 ---------- */
write(); setWord(wNew, 0); layout(); mark();
if (gl) gl.dress(gl.phones[0], 0, false);
if (lang === 'en') pack('en').then(() => { warm(); if (gl) { gl.dress(gl.phones[live], cur, night); } }); else warm();
document.fonts?.load('20px "Black Han Sans"', 'HOP').then(() => setWord(wNew, cur)).catch(() => {});
requestAnimationFrame(loop);
/* 확인용: 특정 순간의 장면을 멈춰서 보기 */
window.beeStill = (i, sec = 3, was = null) => {
  still = true; const now = performance.now(); layers.splice(0).forEach(l => l.el.remove());
  cur = i; prev = was ?? i; dir = 1; t0 = now - sec * 1000 - 9000; last = now; tS = was === null ? -1e9 : now - sec * DUR;
  root.setProperty('--bg', SLIDES[prev].bg); from = { ink: rgb(SLIDES[prev].ink), word: [], text: 1, honey: { grow: 1, turn: 0, x: 0 } };
  if (was !== null) paint(SLIDES[i].bg, tS);
  setWord(wNew, i); setWord(wOld, prev);
  if (gl) { live = 0; gl.dress(gl.phones[0], i, night); gl.dress(gl.phones[1], prev, night); gl.phones[1].leave = { x: 0, y: 0, sc: 1, turn: 0, tilt: 0, pop: [1, 1] }; }
  mark(); draw(now);
};
}
