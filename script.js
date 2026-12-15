const clock = document.getElementById('clock');
function tick() {
  clock.textContent = new Date().toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'}).toUpperCase() + ' IST';
}
tick(); setInterval(tick, 30000);
document.getElementById('year').textContent = new Date().getFullYear();

const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold: .15});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---- cursor + mouse state ----
const mouse = {x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0};
const dot = document.getElementById('cursor');
const ring = document.getElementById('ring');
const bgName = document.querySelector('.bg-name');
let rx = mouse.x, ry = mouse.y;

addEventListener('mousemove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = (e.clientX / innerWidth) * 2 - 1;
  mouse.ny = (e.clientY / innerHeight) * 2 - 1;
  dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
});
document.querySelectorAll('a,button').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('big'));
  el.addEventListener('mouseleave', () => ring.classList.remove('big'));
});

// ---- 3D cat ----
const holder = document.getElementById('cat');
if (window.THREE && holder) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.2, 7);
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  holder.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aaff, 0.5); rim.position.set(-4, 2, -3); scene.add(rim);

  const fur = new THREE.MeshStandardMaterial({color: 0xe9e9e9, roughness: 0.7});
  const dark = new THREE.MeshStandardMaterial({color: 0x111111, roughness: 0.4});
  const pink = new THREE.MeshStandardMaterial({color: 0xd98a9a, roughness: 0.6});
  const white = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.2});
  const green = new THREE.MeshStandardMaterial({color: 0x7be07b, roughness: 0.3});

  const cat = new THREE.Group(); scene.add(cat);

  // body (slightly follows, less than the head)
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 32), fur);
  body.scale.set(1, 0.9, 0.8); body.position.set(0, -1.7, -0.3); cat.add(body);

  const head = new THREE.Group(); head.position.set(0, 0.1, 0); cat.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1.15, 40, 40), fur);
  skull.scale.set(1.2, 1, 1); head.add(skull);

  [-1, 1].forEach(s => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), fur);
    ear.position.set(s * 0.82, 1.0, 0); ear.rotation.z = -s * 0.35; ear.rotation.y = Math.PI / 4; head.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.6, 4), pink);
    inner.position.set(s * 0.82, 0.95, 0.12); inner.rotation.z = -s * 0.35; inner.rotation.y = Math.PI / 4; head.add(inner);
  });

  const pupils = [];
  [-1, 1].forEach(s => {
    const eye = new THREE.Group(); eye.position.set(s * 0.5, 0.2, 0.88); head.add(eye);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 24), white); eye.add(ball);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), green); iris.position.z = 0.11; eye.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), dark); pupil.position.z = 0.2; eye.add(pupil);
    pupils.push(iris);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), pink);
  nose.scale.set(1.3, 0.9, 0.8); nose.position.set(0, -0.12, 1.12); head.add(nose);

  [-1, 1].forEach(s => {
    for (let i = 0; i < 3; i++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 6), white);
      w.rotation.z = Math.PI / 2 + s * (i - 1) * 0.18;
      w.position.set(s * 0.95, -0.28 - (i - 1) * 0.1, 0.9); head.add(w);
    }
  });

  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  let tx = 0, ty = 0, t = 0, jt = -1;
  holder.addEventListener('click', () => { if (jt < 0) jt = 0; });
  (function loop() {
    t += 0.016;
    tx += (mouse.nx * 0.7 - tx) * 0.08;
    ty += (mouse.ny * 0.5 - ty) * 0.08;
    head.rotation.y = tx; head.rotation.x = ty;
    body.rotation.y = tx * 0.3;
    if (jt >= 0) { jt += 0.07; if (jt > Math.PI) jt = -1; }
    cat.position.y = Math.sin(t * 1.5) * 0.06 + (jt >= 0 ? Math.sin(jt) * 0.9 : 0);
    cat.position.x = tx * 0.25;
    pupils.forEach(p => { p.position.x = tx * 0.05; p.position.y = -ty * 0.05; });
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
}

// ---- smooth follower ring + parallax name ----
(function follow() {
  rx += (mouse.x - rx) * 0.15; ry += (mouse.y - ry) * 0.15;
  ring.style.transform = `translate(${rx}px,${ry}px)`;
  bgName.style.transform = `translate(${mouse.nx * -24}px,${mouse.ny * -14}px)`;
  requestAnimationFrame(follow);
})();

// ================= extra interactivity =================

// loading intro: counter 0 -> 100, then the black screen slides up
(function () {
  const loader = document.getElementById('loader'), count = document.getElementById('count');
  let n = 0; document.body.classList.add('loading');
  const iv = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 7));
    count.textContent = String(n).padStart(3, '0');
    if (n === 100) {
      clearInterval(iv);
      setTimeout(() => { loader.classList.add('done'); document.body.classList.remove('loading'); }, 300);
    }
  }, 40);
})();

// smooth scrolling (Lenis) + smooth anchor links
let lenis;
if (window.Lenis) {
  lenis = new Lenis({lerp: 0.09});
  (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : document.querySelector(id);
    if (target !== null) { e.preventDefault(); goTo(target); }
  }));
}

// scroll progress bar
const bar = document.getElementById('progress');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, {passive: true});

// cursor spotlight + click ripple
addEventListener('mousemove', e => {
  document.documentElement.style.setProperty('--mx', e.clientX + 'px');
  document.documentElement.style.setProperty('--my', e.clientY + 'px');
});
addEventListener('click', e => {
  const r = document.createElement('div');
  r.className = 'ripple'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
  document.body.appendChild(r); setTimeout(() => r.remove(), 700);
});

// text scramble on hover
const glyphs = '!<>-_\\/[]{}=+*^?#';
function scramble(el) {
  const text = el.dataset.text || (el.dataset.text = el.textContent);
  let f = 0; clearInterval(el._t);
  el._t = setInterval(() => {
    el.textContent = [...text].map((c, i) => i < f / 2 || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
    if (++f > text.length * 2) { clearInterval(el._t); el.textContent = text; }
  }, 30);
}
document.querySelectorAll('.nav a:not(.brand), .btn, .social a').forEach(el => el.addEventListener('mouseenter', () => scramble(el)));

// magnetic links and buttons
document.querySelectorAll('.nav a, .btn, .social a, .mail').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
  });
  el.addEventListener('mouseleave', () => { el.style.transform = ''; });
});

// section headings: letter-by-letter reveal
document.querySelectorAll('h2').forEach(h => {
  h.innerHTML = [...h.textContent].map((c, i) => `<span class="ch" style="transition-delay:${i * 40}ms">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
});

// ---- animated background: code rain + floating CS snippets, reacts to scroll and mouse ----
(function () {
  const c = document.getElementById('bg'), ctx = c.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2), FS = 16;
  const glyphs = '01010101{}[]()<>/;=+*&|#$%';
  const snippets = [
    'async def settle(payment):', 'SELECT * FROM ledger;', 'HMAC-SHA256', 'O(log n)', 'while True:',
    'git commit -m "ship it"', 'docker compose up', '200 OK', '429 Retry-After: 3', 'FOR NO KEY UPDATE',
    'Idempotency-Key', 'await queue.get()', 'def dfs(node):', 'pytest -q', 'CONNECT host:443',
    'class Trie:', 'BEGIN; COMMIT;', 'ssh aneesh@server', 'p95 < 100ms', 'return hash(key) % n',
    'for i in range(n):', 'npm run build', 'SYN → SYN-ACK → ACK', 'if x is None:'
  ];
  let W, H, cols = [], words = [];
  const rnd = n => Math.floor(Math.random() * n);
  const glyph = () => glyphs[rnd(glyphs.length)];

  function newCol(i, first) {
    const len = 8 + rnd(18);
    return {x: i * FS, head: first ? Math.random() * (H / FS) : -rnd(40), speed: .5 + Math.random() * 1.2, len, ch: Array.from({length: len}, glyph)};
  }
  function size() {
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Array.from({length: Math.ceil(W / FS)}, (_, i) => newCol(i, true));
    words = snippets.map(t => ({t, x: Math.random() * W, y: Math.random() * H, s: .3 + Math.random() * .7}));
  }
  size(); addEventListener('resize', size);

  let lastY = scrollY, vel = 0;
  (function draw() {
    vel += ((scrollY - lastY) - vel) * .1; lastY = scrollY;
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = 'top';

    // code rain
    ctx.font = FS + 'px monospace';
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      col.head += col.speed * .12 + Math.abs(vel) * .03;
      if ((col.head - col.len) * FS > H) { cols[i] = newCol(i, false); continue; }
      for (let k = 0; k < col.len; k++) {
        const y = (col.head - k) * FS;
        if (y < -FS || y > H) continue;
        if (Math.random() < .02) col.ch[k] = glyph();
        let a = (1 - k / col.len) * .22;
        const d = Math.hypot(col.x - mouse.x, y - mouse.y);
        if (d < 170) a += (1 - d / 170) * .6;
        ctx.fillStyle = k === 0 ? `rgba(255,255,255,${Math.min(a + .25, 1)})` : `rgba(255,255,255,${Math.min(a, 1)})`;
        ctx.fillText(col.ch[k], col.x, y);
      }
    }

    // floating code snippets (drift upward, parallax with scroll)
    ctx.font = '13px monospace';
    for (const w of words) {
      w.y -= w.s * .35 + vel * w.s * .5;
      if (w.y < -20) { w.y = H + 20; w.x = Math.random() * W; }
      else if (w.y > H + 40) w.y = -20;
      const d = Math.hypot(w.x - mouse.x, w.y - mouse.y);
      ctx.fillStyle = `rgba(255,255,255,${.12 + (d < 220 ? (1 - d / 220) * .6 : 0)})`;
      ctx.fillText(w.t, w.x, w.y);
    }
    requestAnimationFrame(draw);
  })();
})();

// ================= typing line, page transition, jump button =================
(function () {
  const el = document.getElementById('typed');
  const phrases = ['Backend Engineer', 'Security Enthusiast', 'Distributed Systems', 'CS Student @ PSG Tech'];
  let pi = 0, ci = 0, del = false;
  (function type() {
    const word = phrases[pi];
    ci += del ? -1 : 1;
    el.textContent = word.slice(0, ci);
    let delay = del ? 40 : 90;
    if (!del && ci === word.length) { del = true; delay = 1400; }
    else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; delay = 400; }
    setTimeout(type, delay);
  })();
})();

const wipe = document.getElementById('wipe');
let wiping = false;
function goTo(target) {
  if (wiping) return; wiping = true;
  wipe.className = 'in';
  setTimeout(() => {
    if (typeof lenis !== 'undefined' && lenis) lenis.scrollTo(target, {immediate: true});
    else typeof target === 'number' ? scrollTo(0, target) : target.scrollIntoView();
    wipe.className = 'out';
    setTimeout(() => { wipe.className = ''; wiping = false; }, 600);
  }, 600);
}

const jump = document.getElementById('jump');
const atBottom = () => scrollY > document.documentElement.scrollHeight - innerHeight - 200;
addEventListener('scroll', () => { jump.textContent = atBottom() ? '↑ TOP' : '↓ BOTTOM'; }, {passive: true});
jump.addEventListener('click', () => goTo(atBottom() ? 0 : document.documentElement.scrollHeight - innerHeight));
jump.addEventListener('mouseenter', () => ring.classList.add('big'));
jump.addEventListener('mouseleave', () => ring.classList.remove('big'));

// ================= project demos =================
(function () {
  const rid = () => Math.random().toString(36).slice(2, 6);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function log(el, html) {
    const d = document.createElement('div'); d.className = 'line'; d.innerHTML = html;
    el.prepend(d); while (el.children.length > 8) el.lastChild.remove();
  }

  // --- Mintbridge: idempotency ---
  const il = document.getElementById('idem-log'), ic = document.getElementById('idem-count');
  if (il) {
    const seen = new Map(); let n = 0, running = false;
    const send = key => {
      if (seen.has(key)) log(il, `POST /payments · key=<b>${key}</b> → <span class="ok">200 replayed ${seen.get(key)}</span> (no new payment)`);
      else { const p = 'pay_' + rid(); seen.set(key, p); ic.textContent = ++n; log(il, `POST /payments · key=<b>${key}</b> → <span class="new">201 created ${p}</span>`); }
    };
    const burst = async keys => { if (running) return; running = true; for (const k of keys) { send(k); await sleep(180); } running = false; };
    document.getElementById('demo-idem').addEventListener('click', e => {
      const a = e.target.dataset.act;
      if (a === 'dup') { const k = 'key-' + rid(); burst([k, k, k, k, k]); }
      if (a === 'uniq') burst(Array.from({length: 5}, () => 'key-' + rid()));
      if (a === 'reset') { seen.clear(); n = 0; ic.textContent = 0; il.innerHTML = ''; }
    });
  }

  // --- MiniSWG: token bucket ---
  const rb = document.getElementById('rl-bucket'), rlog = document.getElementById('rl-log');
  if (rb) {
    const CAP = 5; let tokens = CAP, last = performance.now(), bursting = false;
    rb.innerHTML = Array.from({length: CAP}, () => '<i></i>').join('') + '<span id="rl-t"></span>';
    const dots = [...rb.querySelectorAll('i')], rt = document.getElementById('rl-t');
    const paint = () => { dots.forEach((d, i) => d.classList.toggle('full', i < Math.floor(tokens))); rt.textContent = tokens.toFixed(1) + ' tokens'; };
    setInterval(() => { const now = performance.now(); tokens = Math.min(CAP, tokens + (now - last) / 1000); last = now; paint(); }, 100);
    const req = () => {
      if (tokens >= 1) { tokens -= 1; log(rlog, 'GET / → <span class="ok">200 OK</span>'); }
      else log(rlog, `GET / → <span class="bad">429 Too Many Requests</span> · Retry-After: ${Math.ceil(1 - tokens)}s`);
      paint();
    };
    paint();
    document.getElementById('demo-rl').addEventListener('click', async e => {
      const a = e.target.dataset.act;
      if (a === 'one') req();
      if (a === 'burst' && !bursting) { bursting = true; for (let i = 0; i < 10; i++) { req(); await sleep(90); } bursting = false; }
    });
  }

  // --- MiniSWG: reverse-label domain trie ---
  const tf = document.getElementById('trie-form');
  if (tf) {
    const rules = ['ads.example.com', '*.tracker.net', 'malware.site', 'evil.org'];
    const root = {c: {}};
    for (const r of rules) {
      let node = root;
      for (const l of r.split('.').reverse()) {
        if (l === '*') { node.wild = true; break; }
        node = node.c[l] || (node.c[l] = {c: {}});
      }
      if (!r.startsWith('*')) node.block = true;
    }
    const render = (node, path, hit) => '<ul>' + Object.keys(node.c).map(k => {
      const ch = node.c[k], p = path ? path + '.' + k : k;
      return `<li><span class="n${hit.has(p) ? ' hit' : ''}">${k}${ch.block ? '<em>BLOCK</em>' : ''}${ch.wild ? '<em>*.</em>' : ''}</span>${render(ch, p, hit)}</li>`;
    }).join('') + '</ul>';

    function check(domain) {
      const labels = domain.toLowerCase().trim().split('.').filter(Boolean).reverse();
      const hit = new Set(); let node = root, path = '', verdict = 'ALLOWED', why = 'no rule matches';
      for (let i = 0; i < labels.length; i++) {
        if (node.wild) { verdict = 'BLOCKED'; why = `wildcard rule *.${path.split('.').reverse().join('.')}`; break; }
        const child = node.c[labels[i]];
        if (!child) { why = `no node for "${labels[i]}", lookup stops`; break; }
        node = child; path = path ? path + '.' + labels[i] : labels[i]; hit.add(path);
        if (i === labels.length - 1) {
          if (node.block) { verdict = 'BLOCKED'; why = 'exact rule'; }
          else why = 'path exists in the trie but no rule ends here';
        }
      }
      document.getElementById('trie-tree').innerHTML = '<span class="n hit">root</span>' + render(root, '', hit);
      const r = document.getElementById('trie-result');
      r.innerHTML = `<span class="${verdict === 'BLOCKED' ? 'bad' : 'ok'}">${verdict}</span> · ${why} · ${hit.size} node${hit.size === 1 ? '' : 's'} visited`;
    }
    tf.addEventListener('submit', e => { e.preventDefault(); check(document.getElementById('trie-input').value); });
    check('ads.example.com');
  }
})();

// ================= mobile / touch support =================
(function () {
  const touch = matchMedia('(hover: none)').matches;

  // touch drags move the cat's gaze and the background reaction, like a mouse would
  function touchPoint(e) {
    const t = e.touches[0]; if (!t) return;
    mouse.x = t.clientX; mouse.y = t.clientY;
    mouse.nx = (t.clientX / innerWidth) * 2 - 1;
    mouse.ny = (t.clientY / innerHeight) * 2 - 1;
  }
  addEventListener('touchstart', touchPoint, {passive: true});
  addEventListener('touchmove', touchPoint, {passive: true});

  if (touch) {
    const hint = document.querySelector('.hint');
    if (hint) hint.textContent = 'Touch the screen · Tap the cat · Scroll ↓';
  }

  // mobile menu
  const btn = document.getElementById('menu'), menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    btn.textContent = open ? 'CLOSE' : 'MENU';
    btn.setAttribute('aria-expanded', open);
    if (typeof lenis !== 'undefined' && lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 700) setMenu(false); });
})();
