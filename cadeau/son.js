// Outils partagés, moteur de particules (feu en aplats) et petite musique originale générée en direct.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { nuit: '#1d0820', prune: '#3A0F3D', rouge: '#C4122F', orange: '#F2541B', jaune: '#FFB000', creme: '#FFE7B0', rose: '#F8BBCB' };
const rnd = (a, b) => a + Math.random() * (b - a);

// Découpe un texte en lettres animables, en gardant les mots entiers.
function lettres(el) {
  const txt = el.textContent;
  if (!el.closest('[aria-hidden=true]') && /^H\d$/.test(el.tagName)) el.setAttribute('aria-label', txt);
  el.textContent = '';
  txt.split(' ').forEach((mot, i) => {
    if (i) el.append(' ');
    const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    for (const c of mot) { const l = document.createElement('span'); l.className = 'l'; l.textContent = c; w.append(l); }
    el.append(w);
  });
  return [...el.querySelectorAll('.l')];
}

/* ---------- Musique ---------- */
const Son = (() => {
  const BPM = 108, PAS = 60 / BPM / 4;
  let ctx, master, orchestre, bruit, echo, muet = false, prochain = 0, pas = 0;
  const pistes = {}, actif = { batterie: 0, basse: 0, claviers: 0, guitare: 0, voix: 0, shaker: 0 };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const BASSES = [38, 34, 41, 36], ACCORDS = [[62, 65, 69], [58, 62, 65], [60, 65, 69], [60, 64, 67]];
  const CHANT = [[[0, 69, 5], [6, 72, 2], [8, 74, 7]], [[0, 70, 5], [6, 69, 2], [8, 65, 7]], [[0, 67, 3], [4, 69, 3], [8, 72, 7]], [[0, 71, 5], [6, 67, 8]]];

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = muet ? 0 : .75; master.connect(comp); orchestre = ctx.createGain(); orchestre.connect(master);
    echo = ctx.createDelay(1); echo.delayTime.value = PAS * 3;
    const fb = ctx.createGain(); fb.gain.value = .35; const eg = ctx.createGain(); eg.gain.value = .4;
    echo.connect(fb); fb.connect(echo); echo.connect(eg); eg.connect(orchestre);
    bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const k in actif) { const g = ctx.createGain(); g.gain.value = actif[k]; g.connect(orchestre); if (k === 'guitare' || k === 'voix') g.connect(echo); pistes[k] = g; }
    prochain = ctx.currentTime + .08; setInterval(planifier, 40);
  }
  function note(f, t, dur, vol, type, out, coupe = 0, attaque = .005) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(dur, attaque + .02));
    let n = o; if (coupe) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 3; fl.frequency.setValueAtTime(coupe, t); fl.frequency.exponentialRampToValueAtTime(Math.max(120, coupe * .25), t + dur); o.connect(fl); n = fl; }
    n.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); return o;
  }
  function souffle(t, dur, vol, freq, type, out, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; s.loop = true;
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .8); s.stop(t + dur + .02); return f;
  }
  function jouerPas(n, t) {
    const m = (n >> 4) % 4, s = n % 16, acc = ACCORDS[m], P = pistes;
    if (actif.batterie) {
      if (s === 0 || s === 6 || s === 8 || (m === 3 && s === 14)) { const o = note(130, t, .26, .85, 'sine', P.batterie); o.frequency.exponentialRampToValueAtTime(42, t + .12); }
      if (s === 4 || s === 12) { souffle(t, .17, .45, 1800, 'bandpass', P.batterie, .7); note(190, t, .1, .25, 'triangle', P.batterie); }
      if (s % 2 === 0) souffle(t, s % 4 === 2 ? .11 : .04, .13, 8000, 'highpass', P.batterie);
    }
    if (actif.shaker) souffle(t, .05, s % 4 === 0 ? .16 : .07, 5600, 'bandpass', P.shaker, 1.4);
    if (actif.basse && [0, 3, 6, 8, 11, 14].includes(s)) note(hz(BASSES[m] + (s === 6 || s === 14 ? 12 : 0)), t, .24, .42, 'sawtooth', P.basse, 620);
    if (actif.claviers) {
      if (s === 0) acc.forEach((a, i) => { note(hz(a), t, PAS * 15, .1, 'sawtooth', P.claviers, 1300, .08); note(hz(a) * 1.005, t, PAS * 15, .07, 'triangle', P.claviers, 0, .1 + i * .02); });
      if (s === 6 || s === 10) acc.forEach(a => note(hz(a + 12), t, .16, .06, 'square', P.claviers, 1800));
    }
    if (actif.guitare) { const suite = [0, 1, 2, 1, 0, 2, 1, 2]; if (s % 2 === 0 || s === 7 || s === 15) note(hz(acc[suite[(s >> 1) % 8]] + 12), t, .34, .13, 'sawtooth', P.guitare, 2800, .002); }
    if (actif.voix) for (const [d, h, l] of CHANT[m]) if (d === s) { const o = note(hz(h), t, l * PAS, .2, 'triangle', P.voix, 0, .05), v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 5.5; vg.gain.value = 5; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + l * PAS + .1); }
  }
  function planifier() {
    if (ctx.state !== 'running') return;
    if (prochain < ctx.currentTime - .3) { const saut = Math.ceil((ctx.currentTime - prochain) / PAS); pas += saut; prochain += saut * PAS; }
    while (prochain < ctx.currentTime + .14) { jouerPas(pas, prochain); pas++; prochain += PAS; }
  }
  const reveil = () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, () => { init(); reveil(); }, true));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : reveil(); });
  const pret = () => ctx && ctx.state === 'running' && !muet;
  return {
    BPM, actif,
    piste(k, v) { actif[k] = v ? 1 : 0; if (ctx) pistes[k].gain.setTargetAtTime(actif[k], ctx.currentTime, .06); },
    // Temps musical courant, en noires (sert à caler les animations).
    temps() { return ctx && ctx.state === 'running' ? (pas - (prochain - ctx.currentTime) / PAS) / 4 : performance.now() / 1000 * BPM / 60; },
    couper(v) { muet = v; if (ctx) master.gain.setTargetAtTime(v ? 0 : .75, ctx.currentTime, .04); },
    frotter(v) { if (pret()) souffle(ctx.currentTime, .09, Math.min(.35, v), rnd(2600, 4600), 'bandpass', master, 1.5); },
    craquer() { if (!pret()) return; const f = souffle(ctx.currentTime, 1.3, .7, 5200, 'lowpass', master); f.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 1.1); },
    crepite() { if (pret()) souffle(ctx.currentTime, .02, rnd(.02, .08), rnd(1500, 5000), 'bandpass', master, 6); },
    embraser(d = 1) { if (!pret()) return; const t = ctx.currentTime, f = souffle(t, d + .5, .5, 300, 'bandpass', master, .6); f.frequency.exponentialRampToValueAtTime(2600, t + d * .7); f.frequency.exponentialRampToValueAtTime(500, t + d + .4); for (let i = 0; i < 16; i++) souffle(t + rnd(0, d), .02, rnd(.05, .16), rnd(1800, 6000), 'bandpass', master, 6); },
    declic() { if (!pret()) return; const t = ctx.currentTime; souffle(t, .03, .5, 3800, 'bandpass', master, 2); souffle(t + .07, .05, .35, 2200, 'bandpass', master, 2); },
    couler() { if (!pret()) return; const o = note(rnd(420, 760), ctx.currentTime, .07, .05, 'sine', master); o.frequency.exponentialRampToValueAtTime(rnd(900, 1300), ctx.currentTime + .06); souffle(ctx.currentTime, .1, .05, 1400, 'bandpass', master, .8); },
    griffer(v = .2) { if (pret()) [0, .012, .025].forEach(d => souffle(ctx.currentTime + d, .06, v, rnd(3800, 6400), 'bandpass', master, 3)); },
    miaou() { if (!pret()) return; const t = ctx.currentTime, o = note(520, t, .62, .2, 'sawtooth', master, 2400, .06); o.frequency.linearRampToValueAtTime(880, t + .2); o.frequency.linearRampToValueAtTime(470, t + .6); },
    imprimer(n = 8, d = .09) { if (pret()) for (let i = 0; i < n; i++) { const t = ctx.currentTime + i * d; souffle(t, d * .7, .22, 2600, 'bandpass', master, 2.5); note(118, t, d * .6, .1, 'square', master, 700); } },
    glisser(d = .5) { if (!pret()) return; const f = souffle(ctx.currentTime, d, .22, 900, 'bandpass', master, 1.2); f.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + d); },
    dechirer() { if (pret()) for (let i = 0; i < 9; i++) souffle(ctx.currentTime + i * .028, .035, rnd(.2, .42), rnd(2200, 5200), 'bandpass', master, 1.8); },
    fusee() { if (!pret()) return; const t = ctx.currentTime, o = note(300, t, .7, .05, 'sine', master, 0, .1); o.frequency.exponentialRampToValueAtTime(1300, t + .65); souffle(t + .68, .9, .3, 1500, 'lowpass', master); },
    tchin() { if (pret()) [2093, 2637, 3136, 4186].forEach((f, i) => note(f, ctx.currentTime + i * .012, 1.1 - i * .15, .12, 'sine', master)); },
    coeur() { if (pret()) [0, .22, .9, 1.12].forEach((d, i) => { const o = note(i % 2 ? 70 : 88, ctx.currentTime + d, .2, .9, 'sine', master); o.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + d + .16); }); },
    rire(v = 1) { if (pret()) [84, 88, 86, 89, 91].forEach((m, i) => { const t = ctx.currentTime + i * .1, o = note(hz(m), t, .09, .13 * v, 'triangle', master, 0, .012); o.frequency.linearRampToValueAtTime(hz(m + 3), t + .08); }); },
    pincer(i) { if (pret()) { const g = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84]; note(hz(g[i % 10]), ctx.currentTime, .6, .2, 'triangle', master); note(hz(g[i % 10] + 12), ctx.currentTime, .3, .06, 'square', echo, 3000); } },
    clap(n = 26) { if (pret()) for (let i = 0; i < n; i++) souffle(ctx.currentTime + i * .075 + rnd(0, .05), .07, rnd(.12, .3), rnd(1100, 2200), 'bandpass', master, 1.2); },
    impact() { if (!pret()) return; const t = ctx.currentTime, o = note(150, t, .9, .9, 'sine', master); o.frequency.exponentialRampToValueAtTime(34, t + .5); souffle(t, 1.4, .4, 5000, 'highpass', master); }
  };
})();

/* ---------- Feu et étincelles ---------- */
const Feu = (() => {
  const cv = $('#etincelles'), x = cv.getContext('2d'); let W, H, flammes = [], brins = [], papiers = [], fumees = [], vide = true;
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  taille(); addEventListener('resize', taille);
  const COUCHES = [[C.rouge, 1, 0], [C.orange, .74, .1], [C.jaune, .5, .22], [C.creme, .26, .32]];
  return {
    // Une bouffée de flamme à la position donnée, r = taille du foyer.
    souffle(px, py, r, vx = 0, vy = 0) { flammes.push({ x: px + rnd(-.35, .35) * r, y: py, vx: vx + rnd(-.25, .25) * r, vy: vy - rnd(2.6, 4.2) * r, r: r * rnd(.7, 1.05), a: 0, v: rnd(.45, .75) }); },
    gerbe(px, py, n = 40, force = 500, couleurs = [C.jaune, C.orange, C.creme, C.rouge]) {
      if (calme) n = Math.min(n, 6);
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), f = force * rnd(.2, 1); brins.push({ x: px, y: py, vx: Math.cos(a) * f, vy: Math.sin(a) * f - force * .35, r: rnd(2, 6), a: 0, v: rnd(.5, 1.5), c: couleurs[i % couleurs.length] }); }
    },
    braise(px, py) { if (!calme) brins.push({ x: px, y: py, vx: rnd(-60, 60), vy: rnd(-260, -60), r: rnd(1.5, 4), a: 0, v: rnd(.5, 1.2), g: -160, c: Math.random() < .6 ? C.jaune : C.orange }); },
    // Gouttes ou éclats qui partent dans une direction (a = angle en radians, ouv = ouverture).
    jet(px, py, n, force, a, ouv, couleurs, r = 5) { if (calme) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const b = a + rnd(-ouv, ouv), f = force * rnd(.35, 1); brins.push({ x: px, y: py, vx: Math.cos(b) * f, vy: Math.sin(b) * f, r: rnd(r * .5, r * 1.4), a: 0, v: rnd(.6, 1.2), g: 1200, c: couleurs[i % couleurs.length] }); } },
    // Petits papiers qui tournent sur eux-mêmes en retombant.
    papiers(px, py, n = 40, force = 700, couleurs = [C.jaune, C.rose, C.creme, C.orange, C.rouge], ouv = 1.1) {
      if (calme) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rnd(-ouv, ouv), f = force * rnd(.3, 1); papiers.push({ x: px, y: py, vx: Math.cos(a) * f, vy: Math.sin(a) * f, l: rnd(7, 15), h: rnd(5, 10), r: rnd(0, 6.283), w: rnd(-7, 7), q: rnd(0, 6.283), s: rnd(6, 13), a: 0, v: rnd(2, 3.6), c: couleurs[i % couleurs.length] }); } },
    fumee(px, py, r = 10, c = '248,187,203') { if (!calme) fumees.push({ x: px, y: py, vx: rnd(-12, 12), vy: rnd(-70, -36), r, a: 0, v: rnd(1.1, 2), c }); },
    vider() { flammes = []; brins = []; papiers = []; fumees = []; },
    tour(dt) {
      if (!flammes.length && !brins.length && !papiers.length && !fumees.length) { if (!vide) { x.clearRect(0, 0, W, H); vide = true; } return; }
      vide = false; x.clearRect(0, 0, W, H);
      for (const p of flammes) { p.a += dt / p.v; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; }
      flammes = flammes.filter(p => p.a < 1);
      for (const [c, k, bas] of COUCHES) {
        x.fillStyle = c; x.beginPath();
        for (const p of flammes) { const r = p.r * k * Math.sin(Math.PI * Math.min(1, .28 + p.a * .72)); if (r < .4) continue; const y = p.y + bas * p.r * 1.6; x.moveTo(p.x + r, y); x.arc(p.x, y, r, 0, 6.284); }
        x.fill();
      }
      for (const p of fumees) { p.a += dt / p.v; p.x += p.vx * dt + Math.sin(p.a * 7 + p.r) * 16 * dt; p.y += p.vy * dt; x.fillStyle = `rgba(${p.c},${(.3 * (1 - p.a)).toFixed(3)})`; x.beginPath(); x.arc(p.x, p.y, p.r * (1 + p.a * 2.4), 0, 6.284); x.fill(); }
      fumees = fumees.filter(p => p.a < 1);
      for (const p of papiers) { p.a += dt / p.v; p.vy += 760 * dt; const f = Math.exp(-2.1 * dt); p.vx *= f; p.vy *= f; p.q += p.s * dt; p.r += p.w * dt; p.x += (p.vx + Math.sin(p.q) * 46) * dt; p.y += p.vy * dt; const k = Math.min(1, (1 - p.a) * 5); x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(k, k * Math.cos(p.q)); x.fillStyle = p.c; x.fillRect(-p.l / 2, -p.h / 2, p.l, p.h); x.restore(); }
      papiers = papiers.filter(p => p.a < 1 && p.y < H + 30);
      for (const p of brins) { p.a += dt / p.v; p.vy += (p.g ?? 620) * dt; p.vx *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.max(0, 1 - p.a), s = Math.hypot(p.vx, p.vy) * .02 + 1;
        x.strokeStyle = p.c; x.lineWidth = p.r * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .02 * k, p.y - p.vy * .02 * k + (s < 1 ? 1 : 0)); x.stroke(); }
      brins = brins.filter(p => p.a < 1);
    }
  };
})();

$('#son').onclick = e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); Son.couper(!on); };
const chaqueImage = new Set();
{ let av = performance.now(); (function tour(t) { const dt = Math.min(.05, Math.max(0, (t - av) / 1000)); av = t; for (const f of chaqueImage) f(dt, t / 1000); Feu.tour(dt); requestAnimationFrame(tour); })(av); }
