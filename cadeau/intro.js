// Acte 1 : l'allumette. Acte 2 : le labyrinthe et les six lanternes. Contient aussi l'annonce finale, lancée par la page « ouvrir ».
{
  /* ---------- L'allumette ---------- */
  const svg = $('#boite'), all = $('#allumette'), raies = $('#raies');
  const M = { x: 300, y: 70, r: 24 }; let tenu = null, frotte = 0, brule = false, aide;
  const pose = () => all.setAttribute('transform', `translate(${M.x} ${M.y}) rotate(${M.r})`);
  const versSvg = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const tete = () => new DOMPoint(M.x, M.y).matrixTransform(svg.getScreenCTM());
  pose();
  const tl = lettres($('#t1'));
  if (!calme) gsap.from(tl, { yPercent: 60, opacity: 0, rotate: () => rnd(-12, 12), duration: .8, stagger: .022, ease: 'back.out(2)' });

  // Petite démonstration du geste tant que personne n'a touché l'allumette.
  if (!calme) { aide = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1.8, onUpdate: pose });
    aide.to(M, { x: 90, y: 214, r: 34, duration: .8, ease: 'power2.inOut' }).to(M, { x: 200, y: 214, duration: .35, ease: 'power1.in' }).to(M, { x: 300, y: 70, r: 24, duration: .8, ease: 'power2.inOut' }); }

  $('#a1').addEventListener('pointerdown', e => {
    if (brule || e.target.closest('button')) return;
    aide?.kill(); const p = versSvg(e); tenu = { x: p.x, y: p.y, id: e.pointerId };
    $('#a1').setPointerCapture(e.pointerId);
    gsap.to(M, { x: p.x, y: Math.min(256, p.y - 30), r: 30, duration: .18, onUpdate: pose });
  });
  $('#a1').addEventListener('pointermove', e => {
    if (!tenu || brule) return;
    const p = versSvg(e), dx = p.x - tenu.x; tenu.x = p.x; tenu.y = p.y; gsap.killTweensOf(M);
    M.x = Math.max(0, Math.min(400, p.x)); M.y = Math.min(256, p.y - 30); M.r = 30 + Math.max(-14, Math.min(14, dx)); pose();
    if (M.y > 205 && M.x > 26 && M.x < 350 && Math.abs(dx) > 1) {
      M.y = 246; pose(); frotte += Math.abs(dx); Son.frotter(Math.abs(dx) / 40);
      const t = tete(); Feu.gerbe(t.x, t.y, 3, 220);
      if (frotte > 170) craquer();
    }
  });
  const lache = () => { if (!tenu) return; tenu = null; if (!brule) gsap.to(M, { x: 300, y: 70, r: 24, duration: .5, ease: 'back.out(1.6)', onUpdate: pose }); };
  $('#a1').addEventListener('pointerup', lache); $('#a1').addEventListener('pointercancel', lache);
  $('#auto').onclick = () => {
    if (brule) return; aide?.kill(); $('#auto').disabled = true;
    gsap.timeline({ onUpdate: pose }).to(M, { x: 70, y: 246, r: 36, duration: .45, ease: 'power2.inOut' })
      .to(M, { x: 310, duration: .3, ease: 'power2.in', onUpdate() { const t = tete(); Feu.gerbe(t.x, t.y, 2, 240); Son.frotter(.3); } }).add(craquer);
  };

  /* La flamme, posée sur un point de l'écran ; taille = hauteur voulue en pixels. */
  const Torche = (() => {
    const cv = $('#torche'); let gl, x = 0, y = 0, k = 1; const etat = { force: 0, vx: 0 }, penche = { v: 0, d: 0 };
    return {
      etat, pret: () => gl ??= Gl.creer(cv, GOUTTE, 1) || false,
      poser(nx, ny, taille, dt, t) {
        const v = dt ? (nx - x) / dt : 0; x = nx; y = ny; k = taille / 178; etat.vx += (v - etat.vx) * Math.min(1, dt * 10); penche.d += ((Math.max(-1.5, Math.min(1.5, etat.vx / 420)) - penche.v) * 70 - penche.d * 7) * dt; penche.v += penche.d * dt;
        if (!gl) return; cv.style.visibility = 'visible'; cv.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`; gl.dessiner({ t: t % 600, vent: [penche.v, 0], force: Math.max(.02, etat.force) });
      },
      eteindre() { cv.style.visibility = 'hidden'; gl && gl.detruire(); gl = null; }
    };
  })();

  function craquer() {
    if (brule) return; brule = true; tenu = null; gsap.killTweensOf(M); Son.craquer(); navigator.vibrate?.([20, 30, 60]);
    const t = tete(); Feu.jet(t.x, t.y, 46, 760, -.5, 1.1, [C.creme, C.jaune, C.orange], 5); Feu.gerbe(t.x, t.y, 60, 620); for (let i = 0; i < 9; i++) Feu.fumee(t.x + rnd(-10, 10), t.y + rnd(-8, 8), rnd(5, 11));
    $('#bout').setAttribute('fill', '#1d0820'); const l4 = $$('#lueur i'); l4.forEach((e, i) => { e._g = [1, .5, .29, .15][i]; });
    // La flamme hésite, retombe, puis prend pour de bon.
    if (Torche.pret()) gsap.timeline().to(Torche.etat, { force: 1.25, duration: .16, ease: 'power3.out' }).to(Torche.etat, { force: .34, duration: .2 }).to(Torche.etat, { force: .62, duration: .12 }).to(Torche.etat, { force: .4, duration: .14 }).to(Torche.etat, { force: 1.08, duration: .7, ease: 'back.out(3)' });
    gsap.timeline().to(lum, { v: .55, duration: .14, ease: 'power3.out' }).to(lum, { v: .16, duration: .2 }).to(lum, { v: .3, duration: .12 }).to(lum, { v: .2, duration: .14 }).to(lum, { v: 1, duration: 1.1, ease: 'expo.out' });
    gsap.to('#auto', { autoAlpha: 0, duration: .2 });
    const h = $('#t1'), sort = calme ? [] : [...h.querySelectorAll('.l')];
    if (sort.length) gsap.to(sort, { opacity: 0, yPercent: -30, duration: .22, stagger: .006 });
    gsap.delayedCall(calme ? 0 : .5, () => { h.textContent = 'Voilà, on y voit mieux'; const l = lettres(h); $('#s1').textContent = 'Quelqu\u2019un vous a laissé quelque chose, un peu plus loin.'; if (!calme) { gsap.from(l, { scale: 0, rotate: () => rnd(-40, 40), duration: .7, stagger: .02, ease: 'back.out(2.4)' }); gsap.from('#s1', { opacity: 0, y: 14, duration: .5, delay: .5 }); } });
    gsap.to(M, { x: 200, y: 130, r: 0, duration: 1, delay: .12, ease: 'back.out(1.2)', onUpdate: pose });
    gsap.to('#corps', { y: 560, rotate: 9, duration: .9, delay: .55, ease: 'back.in(1.3)' });
    gsap.to(brulure, { v: 46, duration: 3.4, delay: .4, ease: 'none', onUpdate: () => { const y = 8 + brulure.v; $('#noirci').setAttribute('d', `M-6 8L6 8L6 ${y.toFixed(1)}L2 ${(y - 5).toFixed(1)}L-1 ${(y + 2).toFixed(1)}L-6 ${(y - 3).toFixed(1)}Z`); } });
    chaqueImage.add(flammeAll); gsap.delayedCall(3.5, versLabyrinthe);
  }
  let acc = 0; const lum = { v: 0 }, brulure = { v: 0 };
  function flammeAll(dt, temps) {
    const t = tete(), r = Math.min(34, Math.max(20, innerHeight * .032)), trem = calme ? 0 : Math.sin(temps * 23) * .5 + Math.sin(temps * 37 + 1) * .5;
    $$('#lueur i').forEach((e, i) => { e.style.transform = `translate(${t.x.toFixed(1)}px,${(t.y - r).toFixed(1)}px) scale(${Math.max(0, e._g * lum.v * (1 + trem * .025 * (i + 1))).toFixed(4)})`; });
    if (Torche.pret()) Torche.poser(t.x, t.y + r * .2, r * 5.4, dt, temps); else { acc += dt; while (acc > .016) { acc -= .016; Feu.souffle(t.x, t.y, r); } }
    if (Math.random() < .1) Feu.braise(t.x + rnd(-6, 6), t.y - r * rnd(1, 3)); if (Math.random() < .05) Feu.fumee(t.x, t.y - r * 4.6, 5); if (Math.random() < .06) Son.crepite();
  }

  function versLabyrinthe() {
    const t = tete(); chaqueImage.delete(flammeAll);
    $('#a2').hidden = false; $('#passer').focus({ preventScroll: true }); $('#passer').blur(); Laby.lancer(t.x, t.y);
    gsap.to('#a1 .mots', { autoAlpha: 0, y: -40, duration: .4 }); gsap.to('#boite', { y: innerHeight * .7, rotate: 24, duration: .7, ease: 'power2.in' }); gsap.to('#a1', { autoAlpha: 0, duration: .25, delay: .5, onComplete: () => { $('#a1').hidden = true; } });
  }

  /* ---------- Le labyrinthe ---------- */
  const GENS = [['Pauline', 'batterie', 'lance la batterie'], ['Simon', 'basse', 'branche la basse'], ['Marine', 'claviers', 'pose les claviers'], ['Benji', 'guitare', 'accorde la guitare'], ['Romane', 'voix', 'donne de la voix'], ['Laurent', 'shaker', 'secoue le shaker']];
  const Laby = (() => {
    const cv = $('#laby'), x = cv.getContext('2d');
    let W, H, S, ox, oy, N, R, murs, cases, trace, lampes, centre, f, chemin = [], actif = false, lumiere = 0, ouvert = false, fini = false;
    const FONDS = ['#250a29', '#35103a', '#4b0f3e', '#64103d', '#80113a', '#a01235', C.rouge];
    const coul = { fond: FONDS[0] }; let lignes = [], poussieres = [];
    const id = (c, r) => r * N + c, px = c => ox + (c + .5) * S, py = r => oy + (r + .5) * S;

    function creer() {
      W = innerWidth; H = innerHeight; const large = W > H; N = large ? 13 : 7; R = large ? 7 : 9;
      let g = 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647; // tracé fixe, toujours le même
      cases = Array.from({ length: N * R }, () => ({ v: [] })); const vus = new Set([0]), pile = [0];
      const vois = i => { const c = i % N, r = i / N | 0; return [c > 0 && i - 1, c < N - 1 && i + 1, r > 0 && i - N, r < R - 1 && i + N].filter(n => n !== false); };
      while (pile.length) { const i = pile.at(-1), l = vois(i).filter(n => !vus.has(n)); if (!l.length) { pile.pop(); continue; } const n = l[alea() * l.length | 0]; vus.add(n); cases[i].v.push(n); cases[n].v.push(i); pile.push(n); }
      for (let k = 0; k < N * R * .16; k++) { const i = alea() * N * R | 0, l = vois(i).filter(n => !cases[i].v.includes(n)); if (l.length) { const n = l[0]; cases[i].v.push(n); cases[n].v.push(i); } }
      centre = id(N >> 1, R >> 1);
      lampes = (large ? [[1, 5], [12, 6], [9, 4], [11, 1], [0, 0], [3, 2]] : [[1, 7], [6, 8], [6, 4], [5, 1], [0, 0], [0, 4]]).map(([c, r], k) => ({ i: id(c, r), c, r, gens: GENS[k], feu: false, e: 0, a: rnd(-.2, .2), w: 0, zone: null }));
      mesurer();
    }
    function mesurer() {
      W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      const haut = W > H ? 84 : 118, bas = 62; S = Math.min((W - 32) / N, (H - haut - bas) / R); ox = (W - S * N) / 2; oy = haut + (H - haut - bas - S * R) / 2;
      murs = []; for (let r = 0; r < R; r++) for (let c = 0; c < N; c++) { const i = id(c, r);
        if (c === N - 1 || !cases[i].v.includes(i + 1)) murs.push([c + 1, r, c + 1, r + 1]); if (r === R - 1 || !cases[i].v.includes(i + N)) murs.push([c, r + 1, c + 1, r + 1]);
        if (!c) murs.push([0, r, 0, r + 1]); if (!r) murs.push([c, 0, c + 1, 0]); }
      // Les murs alignés sont réunis en longues lignes : la lumière se calcule plus vite et les ombres sont nettes.
      const h = new Map(), v = new Map(); for (const [a, b, c, d] of murs) (b === d ? h : v).set(b === d ? b * 100 + a : a * 100 + b, 1); lignes = [];
      for (const [m, hor] of [[h, true], [v, false]]) for (const k of m.keys()) { if (m.has(k - 1) && (k - 1) % 100 !== 99) continue; let n = 1; while (m.has(k + n)) n++; const l = k / 100 | 0, o = k % 100; lignes.push(hor ? [ox + o * S, oy + l * S, ox + (o + n) * S, oy + l * S] : [ox + l * S, oy + o * S, ox + l * S, oy + (o + n) * S]); }
      for (const l of lampes) l.zone = eclaire(px(l.c), py(l.r), S * 2.6);
      poussieres = Array.from({ length: 26 }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 2.6), q: rnd(0, 6.28) }));
    }
    // Zone vue depuis (cx, cy) : on lance un rayon vers chaque bout de mur, il s'arrête au premier obstacle.
    function eclaire(cx, cy, rayon) {
      const pres = lignes.filter(([a, b, c, d]) => Math.max(a, c) > cx - rayon && Math.min(a, c) < cx + rayon && Math.max(b, d) > cy - rayon && Math.min(b, d) < cy + rayon), angles = [];
      for (let i = 0; i < 24; i++) angles.push(i * Math.PI / 12 - Math.PI); for (const [a, b, c, d] of pres) for (const w of [Math.atan2(b - cy, a - cx), Math.atan2(d - cy, c - cx)]) angles.push(w - 1e-4, w, w + 1e-4);
      const pts = angles.map(w => { const ux = Math.cos(w), uy = Math.sin(w); let m = rayon * 1.05; for (const [a, b, c, d] of pres) { if (b === d) { if (Math.abs(uy) < 1e-9) continue; const u = (b - cy) / uy, z = cx + ux * u; if (u > 1e-6 && u < m && z >= a - .01 && z <= c + .01) m = u; } else { if (Math.abs(ux) < 1e-9) continue; const u = (a - cx) / ux, z = cy + uy * u; if (u > 1e-6 && u < m && z >= b - .01 && z <= d + .01) m = u; } } return [w > Math.PI ? w - 6.283185 : w < -Math.PI ? w + 6.283185 : w, cx + ux * m, cy + uy * m]; }).sort((a, b) => a[0] - b[0]);
      const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[1], q[2]) : p.moveTo(q[1], q[2])); p.closePath(); return p;
    }
    function route(de, a) { const p = new Map([[de, -1]]), q = [de]; while (q.length) { const i = q.shift(); if (i === a) break; for (const n of cases[i].v) if (!p.has(n)) { p.set(n, i); q.push(n); } } const l = []; for (let i = a; i !== de && i !== undefined; i = p.get(i)) l.unshift(i); return l; }
    const caseDe = e => { const c = Math.floor((e.clientX - ox) / S), r = Math.floor((e.clientY - oy) / S); return id(Math.max(0, Math.min(N - 1, c)), Math.max(0, Math.min(R - 1, r))); };
    let doigt = false, vise = -1;
    function viser(e) { const c = caseDe(e); if (c === vise) return; vise = c; aller(c); }
    function aller(a) { if (!actif) return; const de = chemin.length ? chemin[0] : f.i; const l = route(de, a); chemin = chemin.length ? [de, ...l] : l; }
    cv.addEventListener('pointerdown', e => { doigt = true; vise = -1; cv.setPointerCapture(e.pointerId); viser(e); });
    cv.addEventListener('pointermove', e => { if (doigt) viser(e); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { doigt = false; }));
    addEventListener('keydown', e => { if (!actif || fini) return; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key]; if (!d) return; e.preventDefault(); const de = chemin.length ? chemin[0] : f.i; if (cases[de].v.includes(de + d)) chemin = chemin.length ? [de, de + d] : [de + d]; });
    addEventListener('resize', () => { if (cases && !fini) mesurer(); });

    function allumer(l) {
      l.feu = true; lumiere++; const [nom, piste, fait] = l.gens; Son.piste(piste, 1); navigator.vibrate?.(30);
      gsap.to(l, { e: 1, duration: 1, ease: 'elastic.out(1,.5)' }); gsap.to(coul, { fond: FONDS[lumiere], duration: .8 });
      Feu.gerbe(px(l.c), py(l.r), 60, 620); Son.pincer(lumiere * 2);
      const boite = $('#prenom'); gsap.killTweensOf(boite); gsap.set(boite, { opacity: 1 }); boite.innerHTML = '<div class="big"></div><p></p>'; boite.firstChild.textContent = nom; boite.lastChild.textContent = nom + ' ' + fait;
      const le = lettres(boite.firstChild), T = gsap.timeline();
      if (calme) T.to(boite, { opacity: 0, duration: .3, delay: 1.8 });
      else T.from(le, { yPercent: i => i % 2 ? 130 : -130, scaleY: 2.4, opacity: 0, rotate: () => rnd(-25, 25), duration: .55, stagger: .045, ease: 'back.out(1.8)' })
        .from(boite.lastChild, { y: 30, opacity: 0, duration: .3 }, .35)
        .to(le, { yPercent: -26, duration: .14, stagger: .04, yoyo: true, repeat: 1, ease: 'power2.out' }, .95)
        .to(le, { yPercent: i => i % 2 ? -160 : 160, opacity: 0, rotate: () => rnd(-40, 40), duration: .4, stagger: .025, ease: 'back.in(1.6)' }, 1.75).to(boite.lastChild, { opacity: 0, duration: .2 }, 1.8);
      const reste = 6 - lumiere;
      $('#consigne').textContent = reste ? (reste > 1 ? `Encore ${['', '', 'deux', 'trois', 'quatre', 'cinq'][reste]} lanternes.` : 'Encore une lanterne.') : 'Ils sont tous là. Rejoignez le cœur du labyrinthe.';
      if (!reste) { ouvert = true; }
    }
    function dessiner(dt, t) {
      x.fillStyle = coul.fond; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
      const fx = f.x, fy = f.y, bat = Math.pow(1 - (Son.temps() % 1), 3), trem = calme ? 0 : Math.sin(t * 19) * .03 + Math.sin(t * 31) * .02;
      // lumière en paliers, arrêtée par les murs
      const lueur = (zone, cx, cy, r, pal) => { x.save(); x.clip(zone); for (const [k, a, c] of pal) { x.fillStyle = `rgba(${c},${a})`; x.beginPath(); x.arc(cx, cy, r * k, 0, 6.284); x.fill(); } x.restore(); };
      for (const l of lampes) if (l.e > .02) lueur(l.zone, px(l.c), py(l.r), S * 2.5 * Math.min(1.15, l.e) * (1 + bat * .07), [[1, .16, '242,84,27'], [.7, .2, '242,84,27'], [.4, .26, '255,176,0']]);
      if (actif || fini) lueur(eclaire(fx, fy, S * 3.7), fx, fy, S * 3.4 * (1 + trem), [[1, .15, '242,84,27'], [.74, .19, '242,84,27'], [.48, .26, '255,140,20'], [.26, .32, '255,176,0']]);
      // sillage : trace brûlée bordée de braises
      if (trace.length) { for (const [c, w] of [['rgba(29,8,32,.42)', .3], [lumiere > 3 ? C.jaune : C.orange, .11]]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); trace.forEach((i, k) => { const a = px(i % N), b = py(i / N | 0); k ? x.lineTo(a, b) : x.moveTo(a, b); }); x.lineTo(fx, fy); if (w < .2) x.setLineDash([S * .05, S * .24]); x.stroke(); x.setLineDash([]); } }
      // le cœur du labyrinthe s'ouvre quand tout le monde est là
      if (ouvert) { const cx = px(N >> 1), cy = py(R >> 1); [[1.5, C.rouge], [1.15, C.orange], [.8, C.jaune], [.46, C.creme]].forEach(([k, c], n) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, q = S * .42 * k * (1 + .13 * Math.sin(t * 5 - n) + .11 * Math.sin(a * 8 + t * (n % 2 ? 3 : -3))); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); }); }
      // murs : une tranche sombre dessous, un dessus éclairé selon la lumière la plus proche
      const e = Math.max(5, S * .13), ht = e * .85; x.lineWidth = e; x.strokeStyle = 'rgba(29,8,32,.85)'; x.beginPath(); for (const [a, b, c, d] of lignes) { x.moveTo(a, b + ht); x.lineTo(c, d + ht); } x.stroke();
      for (const [a, b, c, d] of murs) { const mx = ox + (a + c) / 2 * S, my = oy + (b + d) / 2 * S; let v = Math.max(0, 1 - Math.hypot(mx - fx, my - fy) / (S * 3.3));
        for (const l of lampes) if (l.e) v = Math.max(v, l.e * (1 - Math.hypot(mx - px(l.c), my - py(l.r)) / (S * 2.7))); v = Math.min(1, v * 1.35);
        x.strokeStyle = `rgb(${Math.round(110 + 145 * v)},${Math.round(62 + 145 * v)},${Math.round(112 + 72 * v)})`; x.beginPath(); x.moveTo(ox + a * S, oy + b * S); x.lineTo(ox + c * S, oy + d * S); x.stroke(); }
      if (!calme) for (const p of poussieres) { p.y -= dt * 7; p.x += Math.sin(t * .7 + p.q) * dt * 9; if (p.y < 0) { p.y = H; p.x = rnd(0, W); } const v = 1 - Math.hypot(p.x - fx, p.y - fy) / (S * 3.6); if (v > 0) { x.fillStyle = `rgba(255,231,176,${(v * .7).toFixed(2)})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.284); x.fill(); } }
      // lanternes : elles pendent à leur crochet et se balancent quand la flamme passe
      for (const l of lampes) { const lx = px(l.c), ly = py(l.r), s = S * .3 * (1 + (l.feu ? bat * .1 : .05 * Math.sin(t * 3 + l.c)) + .5 * Math.max(0, l.e - 1)), pr = Math.hypot(lx - fx, ly - fy) / S;
        if (pr < 1.3 && f.vx) l.w += f.vx / S * dt * 1.6 * (1.3 - pr); l.w += (-l.a * 26 - l.w * 1.1 + (calme ? 0 : .5 * Math.sin(t * 1.4 + l.r * 2))) * dt; l.a += l.w * dt;
        x.save(); x.translate(lx, ly - s * 1.35); x.rotate(Math.max(-1, Math.min(1, l.a))); x.translate(0, s * 1.35); x.lineWidth = Math.max(2.5, S * .055); x.strokeStyle = C.creme; x.beginPath(); x.arc(0, -s * .85, s * .4, Math.PI, 0); x.stroke();
        x.fillStyle = l.feu ? C.orange : C.nuit; x.beginPath(); x.roundRect(-s * .65, -s * .7, s * 1.3, s * 1.6, s * .3); x.fill();
        if (l.feu) for (const [c, k] of [[C.jaune, 1], [C.creme, .55]]) { const o = .12 * Math.sin(t * 9 + l.c + k); x.fillStyle = c; x.beginPath(); x.moveTo(o * s, s * (.78 - 1.32 * k * (1 + .08 * Math.sin(t * 13 + l.r)))); x.bezierCurveTo(s * .62 * k, s * (.78 - .7 * k), s * .55 * k, s * .78, 0, s * .78); x.bezierCurveTo(-s * .55 * k, s * .78, -s * .62 * k, s * (.78 - .7 * k), o * s, s * (.78 - 1.32 * k * (1 + .08 * Math.sin(t * 13 + l.r)))); x.fill(); }
        x.beginPath(); x.roundRect(-s * .65, -s * .7, s * 1.3, s * 1.6, s * .3); x.stroke(); x.beginPath(); x.moveTo(-s * .8, -s * .7); x.lineTo(s * .8, -s * .7); x.moveTo(-s * .8, s * .9); x.lineTo(s * .8, s * .9); x.stroke(); x.restore(); }
    }
    let dose = 0; const taille = { v: 0 };
    function image(dt, t) {
      if (actif && chemin.length) {
        const c = chemin[0], tx = px(c % N), ty = py(c / N | 0), dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy), v = S * 6.4 * dt;
        f.vx = dx / (d || 1) * S * 3; f.vy = dy / (d || 1) * S * 3;
        if (d <= v) { f.x = tx; f.y = ty; if (trace.length > 1 && trace.at(-2) === c) trace.pop(); else if (trace.at(-1) !== c) trace.push(c); f.i = c; chemin.shift();
          const l = lampes.find(l => l.i === c && !l.feu); if (l) allumer(l);
          if (ouvert && c === centre && !fini) { fini = true; actif = false; gsap.to(taille, { v: 3.4, duration: .6, ease: 'back.in(1.4)' }); gsap.delayedCall(.55, () => versJeux(f.x, f.y)); }
        } else { f.x += dx / d * v; f.y += dy / d * v; if (Math.random() < dt * 22) Feu.braise(f.x, f.y); }
      } else if (actif) { f.vx = f.vy = 0; f.x = px(f.i % N); f.y = py(f.i / N | 0); }
      dessiner(dt, t); dose += dt;
      if (Torche.pret()) Torche.poser(f.x, f.y + S * .3, taille.v * S * 1.25, dt, t); else while (dose > .02) { dose -= .02; Feu.souffle(f.x, f.y + S * .12, S * .2, -(f.vx || 0) * .5, -(f.vy || 0) * .5); }
      if (Math.random() < .04) Son.crepite();
    }
    return {
      lancer(sx, sy) {
        creer(); const dep = id(N >> 1, R - 1); trace = [dep]; f = { x: sx, y: sy, i: dep, vx: 0, vy: 0 };
        $('#consigne').textContent = 'Six lanternes attendent dans le noir. Guidez la flamme du doigt.';
        gsap.from('#consigne, #passer', { opacity: 0, duration: .5, delay: .5 }); gsap.from(cv, { opacity: 0, duration: .6 }); taille.v = Math.min(34, Math.max(20, innerHeight * .032)) * 5.4 / (S * 1.25); gsap.to(taille, { v: 1, duration: 1.1, ease: 'power2.inOut' });
        gsap.to(f, { x: px(N >> 1), duration: 1.1, ease: 'sine.inOut' }); gsap.to(f, { y: py(R - 1), duration: 1.1, ease: 'back.in(1.1)', onComplete: () => { actif = true; } });
        chaqueImage.add(image);
      },
      arreter() { actif = false; fini = true; chaqueImage.delete(image); Torche.eteindre(); }, position: () => f || { x: innerWidth / 2, y: innerHeight / 2 },
      _test: () => ({ lampes, centre, aller, px, py, N, f, S })
    };
  })();
  window.__laby = Laby;
  $('#passer').onclick = () => { const p = Laby.position(); versJeux(p.x, p.y); };

  /* ---------- Du labyrinthe aux jeux, puis la grande annonce : tout passe par le feu ---------- */
  const scene = $('#anneaux');
  let parti = false;
  function versJeux(x, y) {
    if (parti) return; parti = true; GENS.forEach(g => Son.piste(g[1], 1)); Son.impact(); navigator.vibrate?.(60);
    const fin = () => { Laby.arreter(); Feu.vider(); $('#intro').remove(); document.body.classList.remove('intro'); $('#site').inert = false; dispatchEvent(new Event('jeux')); requestAnimationFrame(() => Brule.retirer()); };
    if (calme || !Brule.partir(scene, x, y, C.jaune, 1.25, fin)) fin();
  }
  const MOTS = [[C.rouge, C.creme, 'Montez le son'], [C.orange, C.prune, 'Prenez vos manteaux'], [C.jaune, C.prune, 'Vous allez voir'], [C.rose, C.prune, '']];
  window.annoncer = (x, y) => {
    Son.impact(); navigator.vibrate?.([40, 60, 80]); GENS.forEach(g => Son.piste(g[1], 1)); const fin = () => { dispatchEvent(new Event('cadeau')); requestAnimationFrame(() => { Brule.retirer(); scene.textContent = ''; }); };
    if (calme || !Brule.pret()) return fin();
    const temps = 60 / Son.BPM; let avant = null;
    (function mot(i) {
      const [fond, encre, texte] = MOTS[i], ox = i ? innerWidth * [.5, .1, .9, .5][i] : x, oy = i ? innerHeight * [.5, .95, .9, .6][i] : y; if (avant) avant.style.zIndex = 5;
      if (texte) { const a = document.createElement('div'); a.className = 'anneau'; a.style.color = encre; const b = document.createElement('div'); b.className = 'big'; b.textContent = texte; a.append(b); scene.append(a);
        let t = parseFloat(getComputedStyle(b).fontSize); while (t > 40 && (b.scrollWidth > innerWidth - 32 || b.offsetHeight > innerHeight * .86)) b.style.fontSize = (t *= .94) + 'px'; const l = lettres(b); gsap.set(l, { opacity: 0 });
        gsap.timeline({ delay: temps * 1.35 }).fromTo(l, { scale: 5, opacity: 0, rotate: () => rnd(-60, 60), yPercent: () => rnd(-120, 120) }, { scale: 1, opacity: 1, rotate: 0, yPercent: 0, duration: temps * .8, stagger: .018, ease: 'expo.in' }).call(() => { Son.impact(); navigator.vibrate?.(35); Feu.vider(); }).fromTo(b, { y: 18 }, { y: 0, duration: .5, ease: 'elastic.out(1.8,.25)' }).to(l, { scaleY: 1.3, scaleX: .94, transformOrigin: '50% 100%', duration: temps / 4, stagger: .012, yoyo: true, repeat: 1, ease: 'power2.out' }, '-=.1');
        const suivant = a; Brule.partir(scene, ox, oy, fond, temps * 2.3, () => { suivant.style.background = fond; avant?.remove(); avant = suivant; gsap.delayedCall(temps * 1.5, () => mot(i + 1)); }); }
      else Brule.partir(scene, ox, oy, fond, temps * 2.3, () => { avant?.remove(); fin(); });
    })(0);
  };
  if (location.hash === '#jeux') { brule = true; aide?.kill(); addEventListener('load', () => versJeux(innerWidth / 2, innerHeight / 2)); }
}
