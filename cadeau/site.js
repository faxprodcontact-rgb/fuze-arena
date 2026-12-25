// Les pages du cadeau : passages d'une page à l'autre, indices, carte à gratter, scène, ouverture, affiche, billets, prénoms, disques, fin.
{
  const { vivante, borne, ressort, toile } = Outils, box = el => el.getBoundingClientRect();
  const SCENE = [
    ['Chant', 'voix', C.rose, '<path d="M50 40v70M28 114h44" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path><path d="M50 42 68 24" stroke="currentColor" stroke-width="10" stroke-linecap="round"></path><circle cx="74" cy="17" r="13" fill="currentColor"></circle>'],
    ['Guitare', 'guitare', C.orange, '<g transform="rotate(28 50 70)"><path d="M46 4h8v62h-8z" fill="currentColor"></path><path d="M42-6h16v14H42z" fill="currentColor"></path><path d="M50 56c16-8 26 2 20 14-3 7 8 12 6 26-2 14-14 20-26 20s-24-6-26-20c-2-14 9-19 6-26-6-12 4-22 20-14Z" fill="currentColor"></path><circle cx="50" cy="88" r="7" fill="var(--c)"></circle></g>'],
    ['Claviers', 'claviers', C.jaune, '<path d="M6 58h88v20H6zM22 78 74 116M78 78 26 116" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path><path d="M14 62h6v12h-6zM26 62h6v12h-6zM38 62h6v12h-6zM50 62h6v12h-6zM62 62h6v12h-6zM74 62h6v12h-6z" fill="var(--c)"></path>'],
    ['Basse', 'basse', '#ff7d92', '<g transform="rotate(-24 50 70)"><path d="M46-14h8v82h-8z" fill="currentColor"></path><path d="M41-24h18v14H41z" fill="currentColor"></path><path d="M34 58c4-12 12-2 16-2s18-12 20 2c2 10-6 12 0 24 8 16-4 32-20 32S22 98 30 82c6-12 0-14 4-24Z" fill="currentColor"></path><path d="M42 84h16v5H42zM42 94h16v5H42z" fill="var(--c)"></path></g>'],
    ['Batterie', 'batterie', C.creme, '<circle cx="50" cy="90" r="25" fill="currentColor"></circle><circle cx="50" cy="90" r="16" fill="var(--c)"></circle><path d="M18 56h26v18H18zM56 56h26v18H56z" fill="currentColor"></path><path d="M2 40 30 34M70 34l28 6M16 38v76M84 38v76" stroke="currentColor" stroke-width="5" stroke-linecap="round"></path>']];
  const plateau = $('#plateau'); plateau.innerHTML = '<canvas id="faisceaux" aria-hidden="true"></canvas>' + SCENE.map(([r, k, c, d]) => `<button aria-pressed="false" data-k="${k}" style="--c:${c}"><svg viewBox="0 0 100 120" fill="none" aria-hidden="true">${d}</svg><b>${r}</b></button>`).join('');
  const DISQUES = [
    ['Ici le jour (a tout enseveli)', '2015, le premier album.', C.jaune, C.prune], ['L\u2019Oiseleur', '2018, le deuxième.', C.rose, C.rouge],
    ['Palais d\u2019argile', '2021, disque de platine.', C.creme, C.orange], ['Labyrinthe', '2025, celui de la tournée.', C.rouge, C.jaune]];
  $('#bac').innerHTML = DISQUES.map(([n, t, a, b]) => `<button aria-label="${n} : faire tourner"><span class="vinyle"><svg viewBox="0 0 200 200" aria-hidden="true"><g class="tourne"><circle cx="100" cy="100" r="99" fill="#1d0820"/><g fill="none" stroke="#4a2150" stroke-width="1.5"><circle cx="100" cy="100" r="91"/><circle cx="100" cy="100" r="84"/><circle cx="100" cy="100" r="76"/><circle cx="100" cy="100" r="69"/><circle cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="52"/></g><circle cx="100" cy="100" r="40" fill="${a}"/><path d="M100 60A40 40 0 0 1 100 140Z" fill="${b}"/><path d="M100 68A32 32 0 0 0 72 85" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/></g><path d="M100 100 58 10A99 99 0 0 1 92 1.4ZM100 100 142 190A99 99 0 0 1 108 198.6Z" fill="#fff" opacity=".17"/><path d="M100 100 34 26A99 99 0 0 1 44 18ZM100 100 166 174A99 99 0 0 1 156 182Z" fill="#fff" opacity=".1"/><circle cx="100" cy="100" r="5" fill="#F2541B"/><g class="bras3"><path d="M190 14 182 96 158 130" fill="none" stroke="#FFE7B0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M165 121 151 140" stroke="#C4122F" stroke-width="11" stroke-linecap="round"/><circle cx="190" cy="14" r="11" fill="#FFE7B0"/><circle cx="190" cy="14" r="4" fill="#1d0820"/></g></svg></span><b>${n}</b><span class="t">${t}</span></button>`).join('');
  const PHOTOS = [['romane-simon', 1000, 1330, 'Romane et Simon'], ['pauline-laurent', 1000, 1330, 'Pauline et Laurent'], ['marine-benji-raphael', 1179, 880, 'Marine, Benji et Raphaël']];

  /* ---------- Une foule en ombres chinoises ---------- */
  function foule(el, couleur) {
    let large = 0; const tetes = []; new ResizeObserver(() => { if (!el.clientWidth || el.clientWidth === large) return; large = el.clientWidth; const n = Math.ceil(large / 46); el.setAttribute('viewBox', `0 0 ${n * 46} 100`); let h = '';
      for (let i = -1; i <= n; i++) { const x = i * 46 + 23, y = 44 + (i * 37 % 23 + 23) % 23, bras = ((i % 4) + 4) % 4 === 1, tel = ((i % 9) + 9) % 9 === 5; h += `<g><circle cx="${x}" cy="${y}" r="15"/><path d="M${x - 30} 130C${x - 30} ${y - 4} ${x + 30} ${y - 4} ${x + 30} 130Z"/>${bras ? `<path d="M${x + 22} 100L${x + 30} ${y - 24}" stroke="${couleur}" stroke-width="10" stroke-linecap="round"/>` : ''}${tel ? `<path d="M${x - 20} 100L${x - 24} ${y - 14}" stroke="${couleur}" stroke-width="9" stroke-linecap="round"/><rect x="${x - 33}" y="${y - 38}" width="16" height="26" rx="3" fill="#FFE7B0"/>` : ''}</g>`; }
      el.innerHTML = `<g fill="${couleur}">${h}<rect y="96" width="${n * 46}" height="20"/></g>`; tetes.splice(0, 99, ...el.firstChild.querySelectorAll(':scope > g')); }).observe(el);
    return (b, k = 1) => { if (!calme) tetes.forEach((g, i) => g.setAttribute('transform', `translate(0 ${(-10 * k * Math.abs(Math.sin((b + (i * 7 % 5) * .13) * Math.PI))).toFixed(1)})`)); };
  }

  /* ---------- Les pages ---------- */
  const pages = $$('.page'), suite = $('#suite'), retour = $('#retour'), carton = $('#indice'), site = $('#site'); let ici = 0, bouge = false, fetes = false;
  const INDICES = { simon: 'Ça se joue en direct', laurent: 'On y va à deux', quand: 'Ça se passe dans le noir', marine: 'Ça donne envie de danser', benji: 'Ça fait battre le cœur', groupe: 'Ils sont cinq', romane: 'On se fait beaux pour y aller', pauline: 'Ça chante en français', premier: 'On applaudit à la fin', raphael: 'Papy, tu vas chanter fort' }, CLES = Object.keys(INDICES);
  const eus = () => CLES.filter(k => $('#' + k).dataset.indice).length;
  $('#pas').innerHTML = CLES.map(() => '<i></i>').join(''); const pasFaits = $$('#pas i');
  const boite = $('#depart .morceaux'), noeud = $('#noeud'); boite.innerHTML = CLES.map(() => '<span><i>?</i></span>').join('') + '<div id="papier"></div>'; boite.append(noeud); $('#paquet').innerHTML = CLES.map(k => `<span>${INDICES[k]}</span>`).join('');
  $$('.page:not(#hero):not(#fin) h2').forEach(h => { h._l = lettres(h); }); const titre = p => { const l = p.querySelector('h2')?._l; if (l) gsap.fromTo(l, { yPercent: 130, rotate: i => i % 2 ? 22 : -22, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .6, stagger: .016, ease: 'back.out(1.9)', overwrite: true }); };
  let secours; // si un jeu bloque trop longtemps, le bouton propose de le passer
  function barre(n) {
    clearTimeout(secours); suite.dataset.passer = '';
    const p = pages[n], bloque = 'jeu' in p.dataset && !p.dataset.indice; suite.disabled = bloque; suite.firstElementChild.textContent = bloque ? 'À vous de jouer' : p.id === 'depart' ? 'Commencer' : 'Continuer';
    suite.style.visibility = p.id === 'fin' || p.id === 'ouvrir' ? 'hidden' : ''; retour.disabled = n === 0 || p.id === 'hero'; pasFaits.forEach((e, i) => e.classList.toggle('ok', i < eus()));
    if (bloque && p.id !== 'ouvrir') secours = setTimeout(() => { suite.disabled = false; suite.dataset.passer = '1'; suite.firstElementChild.textContent = 'Passer ce jeu'; }, 45000);
    carton.hidden = !p.dataset.indice || p.id === 'ouvrir'; if (!carton.hidden) { carton.firstElementChild.textContent = `Indice ${CLES.indexOf(p.id) + 1} sur ${CLES.length}`; carton.lastElementChild.textContent = INDICES[p.id]; }
  }
  // Le morceau gagné s'envole du jeu, tourne, et vient se ranger dans la barre du bas.
  function donner(p) {
    if (p.dataset.indice) return; p.dataset.indice = '1'; if (pages[ici] !== p) return; barre(ici); const n = eus(); Son.pincer(n + 2);
    if (calme) return; const jeton = pasFaits[n - 1], a = box(jeton); jeton.classList.remove('ok');
    gsap.fromTo(carton, { y: 260, rotate: 16 }, { y: 0, rotate: -2, duration: .8, ease: 'back.out(1.6)' });
    const vol = document.createElement('i'); vol.className = 'vol'; vol.style.background = getComputedStyle($$('#paquet span')[n - 1]).backgroundColor; document.body.append(vol); const x0 = innerWidth / 2 - 35, y0 = innerHeight * .42, x1 = a.left + a.width / 2 - 35, y1 = a.top + a.height / 2 - 35;
    gsap.timeline({ onComplete: () => vol.remove() }).fromTo(vol, { x: x0, y: y0, scale: 0, rotation: -200 }, { scale: 1.5, rotation: 12, duration: .5, ease: 'back.out(2)' }).to(vol, { x: x1, duration: .6, ease: 'power1.in' }, '+=.08').to(vol, { y: y1, duration: .6, ease: 'back.in(1.6)' }, '<').to(vol, { scale: .3, rotation: 380, duration: .6, ease: 'power2.in' }, '<')
      .call(() => { jeton.classList.add('ok'); Son.pincer(9); Feu.jet(x1 + 35, a.top, 18, 420, -Math.PI / 2, .8, [C.jaune, C.creme], 4); gsap.fromTo(jeton, { scaleY: 1.9, scaleX: 1.4 }, { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1,.35)' }); });
    gsap.fromTo(suite, { y: 60 }, { y: 0, duration: .7, ease: 'back.out(2.5)', delay: .5, clearProps: 'transform' });
  }
  const entrees = {
    simon: () => gsap.fromTo('#clap', { y: -innerHeight * .7, rotation: -40 }, { y: 0, rotation: 0, duration: 1, ease: 'bounce.out' }),
    laurent: () => gsap.fromTo('#verre', { x: 460 }, { x: 0, duration: .9, ease: 'power3.out', delay: .15 }),
    quand: () => { gsap.fromTo('#carte', { rotate: 14, y: innerHeight }, { rotate: 0, y: 0, duration: .9, ease: 'back.out(1.3)' }); demoPatte(); },
    marine: () => gsap.fromTo('.pad', { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: .6, stagger: .09, ease: 'back.out(2)' }),
    benji: () => { gsap.fromTo('#nounours', { y: 460 }, { y: 0, duration: .9, ease: 'back.out(1.3)' }); gsap.fromTo('.outil:not([data-fait])', { y: 200 }, { y: 0, duration: .7, stagger: .08, ease: 'back.out(1.5)', delay: .25 }); },
    groupe: () => gsap.fromTo('#plateau button', { y: 420 }, { y: 0, stagger: .09, duration: .8, ease: 'back.out(1.3)', clearProps: 'transform' }),
    romane: () => { gsap.fromTo('#main', { y: innerHeight * .8, rotation: 9 }, { y: 0, rotation: 0, duration: 1, ease: 'back.out(1.1)', clearProps: 'transform' }); gsap.fromTo('.flacon', { x: 160 }, { x: 0, duration: .6, stagger: .08, ease: 'back.out(1.6)', delay: .3 }); },
    pauline: () => gsap.fromTo('#ville', { y: 300 }, { y: 0, duration: 1, ease: 'power3.out', clearProps: 'transform' }),
    premier: () => gsap.fromTo('#fan', { y: innerHeight * .7 }, { y: 0, duration: .9, ease: 'back.out(1.25)', clearProps: 'transform' }),
    raphael: () => gsap.fromTo('.planque', { y: 500, rotation: () => rnd(-20, 20) }, { y: 0, rotation: 0, duration: .75, stagger: .07, ease: 'back.out(1.3)' }),
    ouvrir: () => gsap.fromTo('#paquet span', { x: i => (i % 2 ? 1 : -1) * innerWidth, y: () => rnd(-300, 300), rotate: () => rnd(-200, 200) }, { x: 0, y: 0, rotate: 0, duration: .9, stagger: { each: .12, onComplete() { Son.pincer(Math.floor(rnd(0, 9))); } }, ease: 'back.out(1.1)' }),
    billets: () => imprimerBillets(), qui: () => entreeNoms(), disques: () => gsap.fromTo('.vinyle', { x: () => innerWidth, rotation: 540 }, { x: 0, rotation: 0, duration: 1.1, stagger: .12, ease: 'power3.out' }),
    fin: () => { gsap.fromTo('#fin h2', { scale: 3, rotate: -10, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: .55, ease: 'expo.in' }); gsap.delayedCall(.55, () => { Son.impact(); gsap.fromTo('#fin', { y: 14 }, { y: 0, duration: .5, ease: 'elastic.out(1.8,.25)', clearProps: 'transform' }); }); gsap.fromTo('#compte, #fin .btn, #note', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .6, stagger: .15, delay: .75, ease: 'back.out(1.6)' }); compter(); }
  };
  // Changer de page : la page en cours prend feu sous le doigt, la suivante apparaît derrière.
  function aller(n, x, y) {
    if (bouge || n === ici || !pages[n] || !fetes) return; bouge = true; const a = pages[ici], b = pages[n], avance = n > ici; Son.pincer(n); clearTimeout(secours); suite.disabled = retour.disabled = true;
    const passer = () => {
      Feu.vider(); ici = n; a.hidden = true; b.hidden = false; b.scrollTop = 0; barre(n); Jeux[a.id]?.sortir?.(); Jeux[b.id]?.entrer?.(); b.focus({ preventScroll: true }); bouge = false;
      if (!calme) { titre(b); entrees[b.id]?.(); } requestAnimationFrame(() => Brule.retirer());
    };
    x ??= avance ? innerWidth - 90 : 40; y ??= innerHeight - 60; if (!calme && !carton.hidden) gsap.to(carton, { y: 200, opacity: 0, duration: .3, onComplete: () => { carton.hidden = true; gsap.set(carton, { y: 0, opacity: 1, rotate: 0 }); } });
    if (calme || !Brule.partir(site, x, y, getComputedStyle(b).backgroundColor, .95, passer)) passer();
  }
  suite.onclick = e => { const x = e.detail ? e.clientX : undefined; if (!suite.dataset.passer) return aller(ici + 1, x);
    const p = pages[ici]; p.dataset.gagne = p.dataset.pret = '1'; p.querySelectorAll('.verdict').forEach(v => { v.hidden = true; }); suite.dataset.passer = ''; suite.disabled = true; clearTimeout(secours); if (p.id === 'quand') return reveler(); Outils.photos[p.id] && !p.querySelector('.photo') ? Outils.photo(p, () => donner(p)) : donner(p); };
  retour.onclick = e => aller(ici - 1, e.detail ? e.clientX : undefined);
  addEventListener('gagne', e => { const p = e.detail; gsap.delayedCall(p.id === 'quand' ? 1.3 : p.id === 'groupe' || p.id === 'premier' ? 2.2 : .1, () => donner(p)); });
  addEventListener('keydown', e => { if (!fetes || e.altKey || e.ctrlKey || e.metaKey) return; if ((e.key === 'ArrowRight' || e.key === 'PageDown') && !suite.disabled && !suite.dataset.passer && suite.style.visibility !== 'hidden') aller(ici + 1); if ((e.key === 'ArrowLeft' || e.key === 'PageUp') && !retour.disabled) aller(ici - 1); });
  chaqueImage.add((dt, t) => { if (fetes) Jeux[pages[ici].id]?.image?.(dt, t); });
  window.__cadeau = { aller: id => aller(pages.findIndex(p => p.id === id)), ici: () => pages[ici].id };
  function montrer(n) { pages[ici].hidden = true; ici = n; const b = pages[n]; b.hidden = false; bouge = false; Feu.vider(); barre(n); Jeux[b.id]?.entrer?.(); }

  /* ---------- Départ : un paquet tombe, le ruban saute, dix morceaux ---------- */
  {
    const cases = [...boite.querySelectorAll('span')], papier = $('#papier'); let pret = calme; if (calme) papier.hidden = true;
    addEventListener('jeux', () => {
      fetes = true; barre(0); PHOTOS.map(p => p[0]).concat('cuisine', 'beaux').forEach(n => { new Image().src = `img/${n}.webp`; }); if (calme) return; titre($('#depart')); gsap.set(noeud, { visibility: 'visible' });
      const coin = () => { const r = box(boite); return [r.left + r.width / 2, r.top + r.height / 2]; };
      gsap.timeline().fromTo(boite, { y: -innerHeight, rotation: -7 }, { y: 0, rotation: 0, duration: .62, ease: 'power3.in' }).call(() => { Son.impact(); navigator.vibrate?.(40); const r = box(boite); for (let i = 0; i < 12; i++) Feu.fumee(r.left + rnd(0, r.width), r.bottom - 6, rnd(8, 18), '255,246,223'); }).fromTo(boite, { scaleY: .86, scaleX: 1.07, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: .8, ease: 'elastic.out(1,.35)' })
        .fromTo(noeud, { scale: 0, rotation: -80, transformOrigin: '50% 55%' }, { scale: 1, rotation: 0, duration: .55, ease: 'back.out(2.4)' }, .75)
        .to(boite, { rotation: 2.4, duration: .07, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 1.75).to(noeud, { scale: 1.25, duration: .5, ease: 'power2.in' }, 1.85)
        .call(() => { const [x, y] = coin(); Son.dechirer(); Son.impact(); Feu.papiers(x, y, 90, 1500, [C.rouge, '#e0304a', C.creme, C.orange], 3.14); Feu.gerbe(x, y, 70, 900); navigator.vibrate?.([30, 40, 80]); }, null, 2.36).to(noeud, { scale: 3.2, rotation: 60, opacity: 0, duration: .3, ease: 'power3.out' }, 2.36).to(papier, { opacity: 0, scale: 1.25, duration: .28, ease: 'power2.out', onComplete: () => { papier.hidden = true; noeud.remove(); } }, 2.36)
        .fromTo(cases, { x: i => (i % 2 ? 1 : -1) * 40, y: i => (i / 2 - 2.5) * 34, rotation: () => rnd(-28, 28), scale: .8 }, { x: 0, y: 0, rotation: 0, scale: 1, duration: .95, stagger: .025, ease: 'elastic.out(1,.55)', immediateRender: false, clearProps: 'transform', onComplete: () => { pret = true; } }, 2.36).fromTo('#depart .morceaux span i', { scale: 0 }, { scale: 1, duration: .5, stagger: .05, ease: 'back.out(3)', immediateRender: true }, 2.4);
    });
    cases.forEach((c, i) => c.addEventListener('click', () => { if (!pret) return; Son.pincer(i); const r = box(c); Feu.gerbe(r.left + r.width / 2, r.top + r.height / 2, 16, 380); gsap.fromTo(c, { rotationY: 0 }, { rotationY: 360, duration: .7, ease: 'back.out(1.4)', clearProps: 'transform' }); }));
    Jeux.depart = { image() { if (!pret || calme) return; const b = Son.temps(); cases.forEach((c, i) => { const f = Math.pow(1 - (b + 1 - (i % 2 + (i >> 1)) * .12) % 1, 3); c.firstChild.style.transform = `scale(${(1 + .24 * f).toFixed(3)}) rotate(${((i % 2 ? 9 : -9) * f).toFixed(1)}deg)`; }); } };
  }

  /* ---------- Carte à gratter, à la griffe ---------- */
  const carte = $('#carte'), foil = $('#foil'), patte = $('#patte'), fx = foil.getContext('2d', { willReadFrequently: true }); let ouvert = false, der = null, coups = 0, griffe = 0, demo;
  function couvrir() {
    if (ouvert) return; const w = carte.clientWidth, h = carte.clientHeight; if (!w || !h || (coups && foil.width)) return; const d = Math.min(devicePixelRatio || 1, 2); foil.width = w * d; foil.height = h * d; fx.setTransform(d, 0, 0, d, 0, 0); fx.globalCompositeOperation = 'source-over';
    fx.fillStyle = C.rouge; fx.fillRect(0, 0, w, h); const T = 74; for (let r = 0; r * T < h + T; r++) for (let c = 0; c * T < w + T; c++) { fx.save(); fx.translate(c * T + (r % 2 ? T / 2 : 0), r * T + 20); fx.rotate((c + r) % 2 ? .35 : -.3); fx.fillStyle = (c + r * 2) % 3 ? '#a50d27' : C.orange; for (const [x, y, a, b] of [[0, 8, 13, 10.5], [-14, -4, 5, 7], [-5, -12, 5, 7.5], [5, -12, 5, 7.5], [14, -4, 5, 7]]) { fx.beginPath(); fx.ellipse(x, y, a, b, 0, 0, 6.284); fx.fill(); } fx.restore(); }
    fx.lineCap = fx.lineJoin = 'round';
  }
  const placer = (x, y, a = 0) => { patte.style.visibility = 'visible'; patte.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`; };
  function rayer(ax, ay, bx, by) { const w = carte.clientWidth, e = Math.max(21, w * .088), l = Math.max(17, w * .068); fx.globalCompositeOperation = 'destination-out'; for (const k of [-1, 0, 1]) { fx.lineWidth = l * (k ? .85 : 1); fx.beginPath(); fx.moveTo(ax + k * e, ay + Math.abs(k) * 7); fx.lineTo(bx + k * e, by + Math.abs(k) * 7 + .1); fx.stroke(); } }
  function gratte(e) {
    demo?.kill(); const r = box(foil), x = e.clientX - r.left, y = e.clientY - r.top, dx = der ? x - der.x : 0; rayer(der ? der.x : x, der ? der.y : y, x, y); griffe += (borne(dx * 1.6, -22, 22) - griffe) * .3; placer(x, y, griffe); der = { x, y };
    if (++coups % 4 === 0) Son.griffer(.16); if (coups % 3 === 0) Feu.papiers(e.clientX, e.clientY, 2, 260, [C.rouge, '#a50d27', C.orange], 1.4); if (coups % 12 === 0) mesure();
  }
  // Un premier coup de patte tout seul, pour montrer le geste.
  function demoPatte() { if (ouvert || coups || calme) return; const w = carte.clientWidth, h = carte.clientHeight, m = { t: 0 }; let av = null; demo = gsap.timeline({ delay: 1 }).to(m, { t: 1, duration: .55, ease: 'power2.in', onStart: () => Son.griffer(.25), onUpdate() { const x = w * (.72 - .3 * m.t), y = h * (.12 + .3 * m.t); if (av) rayer(av.x, av.y, x, y); av = { x, y }; placer(x, y, -18 * m.t); } }).to(patte, { opacity: 0, duration: .3, onComplete: () => { patte.style.visibility = 'hidden'; patte.style.opacity = ''; } }, '+=.25'); }
  function mesure() { if (ouvert) return; const d = fx.getImageData(0, 0, foil.width, foil.height).data; let n = 0, v = 0; for (let i = 3; i < d.length; i += 4 * 397) { n++; if (d[i] < 90) v++; } if (v / n > .36) reveler(); }
  function reveler() {
    if (ouvert) return; ouvert = true; foil.style.pointerEvents = 'none'; patte.style.visibility = 'hidden'; $('#gratter').hidden = true; $('#quand').dataset.gagne = '1'; Outils.dire($('#quand'), 'Papa a sorti son plus beau chapeau.'); dispatchEvent(new CustomEvent('gagne', { detail: $('#quand') })); Son.dechirer(); Son.impact(); gsap.delayedCall(.45, () => Son.miaou()); const r = box(carte);
    [.15, .5, .85].forEach(k => Feu.papiers(r.left + r.width * k, r.top + r.height * .5, 34, 1050, [C.rouge, '#a50d27', C.orange], 2)); if (calme) { foil.style.opacity = 0; return; }
    gsap.to(foil, { opacity: 0, scale: 1.2, duration: .4, ease: 'power2.out' }); gsap.fromTo('#carte img', { scale: 1.5 }, { scale: 1, duration: 1.1, ease: 'expo.out' }); gsap.fromTo(carte, { rotate: -5, scale: .94 }, { scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1,.4)' });
  }
  foil.addEventListener('pointerdown', e => { foil.setPointerCapture(e.pointerId); der = null; gratte(e); }); foil.addEventListener('pointermove', e => { if (e.buttons && der) gratte(e); });
  foil.addEventListener('pointerup', () => { der = null; mesure(); if (!ouvert) patte.style.visibility = 'hidden'; }); foil.addEventListener('pointercancel', () => { der = null; }); $('#gratter').onclick = reveler; new ResizeObserver(couvrir).observe(carte);

  /* ---------- Scène : cinq projecteurs, cinq instruments ---------- */
  {
    const instr = $$('#plateau button'), g = $('#groupe'), cadre = toile($('#faisceaux')), force = instr.map(() => ({ v: 0, d: 0 })), grains = Array.from({ length: 60 }, () => ({ u: Math.random(), v: Math.random(), q: rnd(0, 6.28) })); let notes = [], av = 0; const allume = b => b.getAttribute('aria-pressed') === 'true';
    instr.forEach((b, i) => b.onclick = () => { const on = !allume(b); b.setAttribute('aria-pressed', on); Son.piste(b.dataset.k, on); Son.declic(); if (on) { const r = box(b); Feu.gerbe(r.left + r.width / 2, r.bottom - 150, 26, 480, [SCENE[i][2], C.creme, '#fff']); if (!calme) gsap.fromTo(b, { y: 0 }, { y: -26, duration: .16, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' }); }
      if (!g.dataset.gagne && instr.every(allume)) { g.dataset.gagne = '1'; $('#groupe .aide').textContent = 'Les voilà tous les cinq.'; Son.impact(); navigator.vibrate?.([40, 50, 90]); [.1, .3, .5, .7, .9].forEach((k, j) => gsap.delayedCall(j * .1, () => { Feu.jet(innerWidth * k, innerHeight - 90, 26, 1300, -Math.PI / 2, .16, [C.jaune, C.creme, '#fff'], 5); })); [.05, .95].forEach(k => Feu.papiers(innerWidth * k, innerHeight * .8, 46, 1400, undefined, .5)); dispatchEvent(new CustomEvent('gagne', { detail: g })); } });
    Jeux.groupe = {
      entrer() { if (!g.dataset.gagne) instr.forEach(e => Son.piste(e.dataset.k, allume(e))); }, sortir() { instr.forEach(e => Son.piste(e.dataset.k, 1)); },
      image(dt, t) {
        const { x, W, H } = cadre(); if (!W) return; const b = Son.temps(), pouls = Math.pow(1 - b % 1, 3), sol = H - 46, r0 = box(plateau);
        x.fillStyle = '#2b0d2f'; x.fillRect(0, sol - 6, W, H); x.fillStyle = '#3A0F3D'; x.fillRect(0, sol - 6, W, 5); x.fillStyle = '#4a2150'; x.fillRect(0, 4, W, 7); x.fillRect(0, 20, W, 4); for (let i = 0; i < W; i += 34) { x.save(); x.translate(i, 11); x.rotate(.62); x.fillRect(0, 0, 3, 13); x.restore(); }
        instr.forEach((el, i) => {
          const on = allume(el), r = box(el), cx = r.left - r0.left + r.width / 2, f = calme ? (force[i].v = on ? 1 : 0) : ressort(force[i], on ? 1 : 0, dt, on ? 150 : 90, on ? 9 : 16), sx = cx + (i - 2) * -W * .035, ang = calme ? 0 : (on ? .035 : .16) * Math.sin(t * (.9 + i * .13) + i * 1.9), hx = cx + ang * sol * (on ? 1 : 1.2), c = SCENE[i][2], larg = r.width * (.62 + .05 * pouls);
          for (const [k, a] of [[1.25, .16], [1, .34], [.62, .42]]) { x.globalAlpha = Math.max(.035, a * borne(f, 0, 1.3)) * (on ? 1 : .55 + .45 * Math.sin(t * 2 + i)); x.fillStyle = c; x.beginPath(); x.moveTo(sx - 9, 34); x.lineTo(sx + 9, 34); x.lineTo(hx + larg * k, sol); x.ellipse(hx, sol, larg * k, 15 * k, 0, 0, Math.PI); x.lineTo(sx - 9, 34); x.fill(); }
          x.globalAlpha = Math.max(0, Math.min(1, f)); x.fillStyle = C.creme; x.beginPath(); x.ellipse(hx, sol, larg * .7, 9, 0, 0, 6.284); x.fill();
          if (on && !calme) for (let j = i * 12; j < i * 12 + 12; j++) { const q = grains[j]; q.v -= dt * .06; q.u += Math.sin(t * .8 + q.q) * dt * .05; if (q.v < 0) { q.v = 1; q.u = Math.random(); } const yy = 40 + q.v * (sol - 50), l = (yy - 34) / (sol - 34) * larg; x.globalAlpha = .75 * Math.sin(q.v * 3.14); x.fillStyle = '#fff'; x.beginPath(); x.arc(sx + (hx - sx) * (yy - 34) / (sol - 34) + (q.u * 2 - 1) * l * .8, yy, 1.3 + q.q * .2, 0, 6.284); x.fill(); } x.globalAlpha = 1;
          x.save(); x.translate(sx, 24); x.rotate(-Math.atan2(hx - sx, sol - 30)); x.fillStyle = '#5a2a5e'; x.beginPath(); x.roundRect(-13, -8, 26, 26, [4, 4, 9, 9]); x.fill(); x.fillStyle = on ? '#fff' : '#7a4a80'; x.fillRect(-11, 14, 22, 5); x.restore();
          const s = el.firstElementChild; if (!calme) { const k = i * .7; s.style.transform = on ? ['translateY(' + (-9 * pouls).toFixed(1) + 'px) rotate(' + (7 * Math.sin(b * Math.PI)).toFixed(1) + 'deg)', 'rotate(' + (8 * Math.sin(b * Math.PI * 2)).toFixed(1) + 'deg)', `translateY(${(5 * pouls).toFixed(1)}px) scaleY(${(1 - .09 * pouls).toFixed(3)})`, 'rotate(' + (-7 * Math.sin(b * Math.PI + k)).toFixed(1) + 'deg) translateY(' + (-6 * pouls).toFixed(1) + 'px)', `scale(${(1 + .13 * pouls).toFixed(3)},${(1 - .09 * pouls).toFixed(3)})`][i] : ''; }
        });
        if (calme) return; const m = Math.floor(b * 2); if (m !== av) { av = m; const l = instr.filter(allume); if (l.length) { const e = l[m % l.length], r = box(e); notes.push({ x: r.left - r0.left + r.width * rnd(.3, .7), y: sol - 150, a: 0, q: rnd(0, 6), c: SCENE[instr.indexOf(e)][2], d: m % 3 === 0 }); } }
        notes = notes.filter(n => { n.a += dt / 2.2; n.y -= 78 * dt; if (n.a >= 1) return false; x.save(); x.globalAlpha = Math.min(1, (1 - n.a) * 2.5); x.translate(n.x + Math.sin(n.a * 7 + n.q) * 16, n.y); x.rotate(Math.sin(n.a * 6 + n.q) * .3); x.scale(1.25, 1.25); x.fillStyle = x.strokeStyle = n.c; x.lineWidth = 2.6; x.beginPath(); x.ellipse(0, 0, 6, 4.6, -.4, 0, 6.284); if (n.d) x.ellipse(15, -3, 6, 4.6, -.4, 0, 6.284); x.fill(); x.beginPath(); x.moveTo(5, -1); x.lineTo(5, -22); if (n.d) { x.lineTo(20, -25); x.lineTo(20, -4); } else x.quadraticCurveTo(14, -18, 12, -9); x.stroke(); x.restore(); return true; });
      }
    };
  }
  { const danser = foule($('#foule'), C.prune), avant = Jeux.premier.image; Jeux.premier.image = (dt, t) => { avant(dt, t); danser(Son.temps(), $('#premier').dataset.gagne ? 1.8 : 1); }; }

  /* ---------- Ouvrir : on garde appuyé, le papier brûle depuis le doigt ---------- */
  {
    const q = $('#paquet'), aide = $('#ouvrir .aide'), DIRE = ['Gardez le doigt appuyé sur le cadeau pour y mettre le feu.', 'Ça prend ! Ne lâchez pas.', 'Encore, encore…', 'On aperçoit quelque chose !']; let tient = false, p = 0, fini = false, pose = false, crep = 0, mot = 0;
    const ouvrir = () => { if (fini) return; fini = true; tient = false; const r = box(q), x = r.left + r.width / 2, y = r.top + r.height / 2; q.style.visibility = 'hidden'; Feu.gerbe(x, y, 160, 1200); Feu.papiers(x, y, 60, 1300, undefined, 3.14); annoncer(x, y); };
    const prendre = (x, y) => { if (bouge || fini) return; tient = true; Son.craquer(); if (!pose) { gsap.killTweensOf(q.children); gsap.set(q.children, { clearProps: 'transform' }); pose = Brule.poser(q, x, y, C.nuit); } };
    q.addEventListener('pointerdown', e => { q.setPointerCapture(e.pointerId); prendre(e.clientX, e.clientY); }); ['pointerup', 'pointercancel'].forEach(t => q.addEventListener(t, () => { tient = false; }));
    q.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); const r = box(q); prendre(r.left + r.width / 2, r.bottom); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }); q.addEventListener('keyup', () => { tient = false; }); q.addEventListener('blur', () => { tient = false; });
    q.addEventListener('contextmenu', e => e.preventDefault()); q.addEventListener('click', e => { if (!e.detail) ouvrir(); });
    const remise = () => { p = 0; mot = 0; pose = false; tient = false; aide.textContent = DIRE[0]; q.style.transform = ''; };
    Jeux.ouvrir = { entrer: remise, sortir: remise, etat: () => p, image(dt, t) {
      if (fini || bouge) return; if (tient) p = Math.min(1, p + dt / 3); if (p >= 1) return ouvrir(); if (!pose && !tient) { if (!calme) q.style.transform = `rotate(${(t % 2.4 < .5 ? 1.6 * Math.sin(t * 46) : 0).toFixed(2)}deg)`; return; }
      Brule.etat.p = .1 + p * .82; const m = Math.min(3, Math.floor(p * 4)); if (m !== mot) { mot = m; aide.textContent = DIRE[m]; navigator.vibrate?.(20); }
      const k = tient ? p : p * .15; q.style.transform = calme ? '' : `translate(${(rnd(-7, 7) * k).toFixed(1)}px,${(rnd(-7, 7) * k).toFixed(1)}px) scale(${(1 + p * .05).toFixed(3)})`; crep -= dt; if (tient && crep < 0) { crep = .05; Son.crepite(); const [x, y] = Brule.etat.o; if (p < .3) Feu.fumee(x + rnd(-20, 20), y - 20, rnd(6, 14), '255,231,176'); }
    } };
  }

  /* ---------- L'affiche : la flamme, le nom du groupe, et vous deux devant ---------- */
  const [lf, lc] = [lettres($('.feu')), lettres($('.chat'))], hero = { haut: calme ? .8 : 0, pose: calme, vent: 0, vise: 0 }, couple = $('#couple');
  {
    let flamme, braise = 0, pris = 0; const danser = foule($('#fosse2'), C.prune), bal = { v: 0, d: 0 };
    [...lf, ...lc].forEach((l, i) => { const saute = () => { if (!hero.pose) return; Son.pincer(i); if (!calme) gsap.fromTo(l, { yPercent: 0, scaleY: 1 }, { yPercent: -18, scaleY: 1.14, transformOrigin: '50% 100%', duration: .16, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true }); }; l.addEventListener('pointerenter', saute); l.addEventListener('click', saute); });
    $('#hero').addEventListener('pointermove', e => { hero.vise = borne((e.clientX / innerWidth - .5) * 2.2, -1, 1); }); $('#hero').addEventListener('pointerleave', () => { hero.vise = 0; });
    couple.onclick = () => { if (!hero.pose) return; bal.d -= 9; pris = 1; Son.clap(6); const r = box(couple); Feu.papiers(r.left + r.width / 2, r.top + 40, 50, 1100); gsap.to(hero, { haut: 1.05, duration: .25, yoyo: true, repeat: 1, ease: 'power2.out' }); };
    Jeux.hero = { image(dt, t) {
      flamme ??= Gl.creer($('#feu'), FLAMME, .8) || false; const b = Son.temps(), pouls = calme ? 0 : Math.pow(1 - b % 1, 3); hero.vent += (hero.vise - hero.vent) * Math.min(1, dt * 2.4);
      if (flamme && hero.haut > .01) flamme.dessiner({ t: calme ? 3 : t % 600, haut: hero.haut, pouls, vent: hero.vent + (calme ? 0 : .12 * Math.sin(t * .8)), large: innerWidth > innerHeight ? .98 : 1.25 }); danser(b, 1.3); if (calme) return;
      ressort(bal, 0, dt, 160, 8); $('#couple img').style.transform = `translateY(${(-13 * Math.abs(Math.sin(b * Math.PI / 1)) + bal.v * 60).toFixed(1)}px) rotate(${(1.5 * Math.sin(b * Math.PI / 2) + hero.vent * 1.6).toFixed(2)}deg)`;
      braise += dt; if (hero.haut > .4 && braise > .07) { braise = 0; const r = box($('#feu')); Feu.braise(r.left + r.width * rnd(.08, .92), r.top + r.height * rnd(.35, .8)); }
    } };
  }
  addEventListener('cadeau', () => {
    montrer(pages.indexOf($('#hero'))); if (calme) return; const r = box($('#hero h1'));
    gsap.timeline().from(lf, { scale: 5, opacity: 0, rotate: () => rnd(-30, 30), duration: .5, stagger: .07, ease: 'expo.in' }, .1)
      .call(() => { Son.impact(); navigator.vibrate?.(60); Feu.gerbe(r.left + r.width * .3, r.top + r.height * .3, 90, 900, [C.rouge, C.orange, C.jaune, C.prune]); }, null, .72).fromTo('#hero', { x: 0 }, { x: 14, duration: .045, yoyo: true, repeat: 7, clearProps: 'x' }, .74)
      .from(lc, { yPercent: 130, scaleY: 2, opacity: 0, transformOrigin: '50% 100%', duration: .8, stagger: .05, ease: 'elastic.out(1,.6)' }, .9).call(() => Son.embraser(1.2), null, 1.05).to(hero, { haut: 1.08, duration: .9, ease: 'power3.out' }, 1.05).to(hero, { haut: .8, duration: 1, ease: 'sine.inOut' }, 1.95)
      .from(couple, { yPercent: 115, duration: 1, ease: 'back.out(1.35)' }, 1.5).from('#fosse2', { yPercent: 130, duration: .7, ease: 'back.out(1.4)' }, 1.8).call(() => { const c = box(couple); Feu.papiers(c.left, c.top + c.height * .5, 50, 1200, undefined, .8); Feu.papiers(c.right, c.top + c.height * .5, 50, 1200, undefined, .8); Son.clap(30); }, null, 2.05)
      .from('#ruban', { yPercent: 110, duration: .6, ease: 'expo.out' }, 2.1).from('#ruban p', { opacity: 0, x: -40, duration: .5, ease: 'power3.out' }, 2.4).call(() => { hero.pose = true; }, null, 2.7);
  });

  /* ---------- Les deux billets ---------- */
  const billets = $$('.billet').map((el, i) => ({ el, i, holo: el.querySelector('.holo'), rx: { v: 0, d: 0 }, ry: { v: 0, d: 0 }, cx: 0, cy: 0, tour: 0, libre: calme }));
  billets.forEach(b => {
    b.el.addEventListener('pointermove', e => { const r = box(b.el); b.cy = borne((e.clientX - r.left) / r.width - .5, -.6, .6) * 46; b.cx = -borne((e.clientY - r.top) / r.height - .5, -.6, .6) * 34; b.main = true; }); ['pointerleave', 'pointerup', 'pointercancel'].forEach(t => b.el.addEventListener(t, () => { b.main = false; }));
    b.el.addEventListener('click', () => { if (!b.libre) return; const r = box(b.el); Son.pincer(b.i * 4 + 3); Feu.papiers(r.left + r.width / 2, r.top + r.height / 2, 34, 900, [C.jaune, '#ffdf7e', C.creme, C.orange], 3.14); if (!calme) { b.tour = 0; gsap.to(b, { tour: 360, duration: 1.1, ease: 'back.out(1.2)', onComplete: () => { b.tour = 0; } }); } });
  });
  addEventListener('deviceorientation', e => { if (e.gamma === null) return; billets.forEach(b => { b.pen = [borne((e.beta - 45) * .5, -16, 16), borne(e.gamma * .7, -22, 22)]; }); });
  Jeux.billets = { image(dt, t) { if (calme) return; billets.forEach(b => { if (!b.libre) return; const [px, py] = b.pen || [5 * Math.sin(t * .9 + b.i * 2), 10 * Math.sin(t * .7 + b.i * 1.6)], x = ressort(b.rx, b.main ? b.cx : px, dt, 90, 10), y = ressort(b.ry, b.main ? b.cy : py, dt, 90, 10); b.el.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${(y + b.tour).toFixed(2)}deg)`; b.holo.style.setProperty('--p', (50 + y * 3 + x * 1.2).toFixed(1) + '%'); }); } };
  // Ils sortent de la fente cran par cran, comme d'une imprimante de guichet.
  function imprimerBillets() {
    gsap.fromTo('#fente', { scaleX: 0 }, { scaleX: 1, duration: .4, ease: 'back.out(1.6)' }); gsap.fromTo('#vrais', { opacity: 0 }, { opacity: 1, duration: .6, delay: 3.4 }); const f = box($('#fente'));
    billets.forEach((b, i) => { b.libre = false; gsap.killTweensOf(b); b.tour = 0; const r = b.el.offsetTop + b.el.offsetHeight + 40; gsap.set(b.el, { rotationX: 0, rotationY: 0, clearProps: 'transform' }); gsap.set(b.el, { y: -r, zIndex: 2 - i });
      gsap.timeline({ delay: .35 + i * 1.45 }).call(() => Son.imprimer(12, .075)).to(b.el, { y: -r * .18, duration: .95, ease: 'steps(12)' }).to(b.el, { y: 0, rotation: i ? 1.6 : -1.6, duration: .42, ease: 'power3.in' }).call(() => { Son.dechirer(); Son.impact(); const c = box(b.el); Feu.papiers(c.left + c.width / 2, f.top + 10, 26, 520, [C.creme, '#ffdf7e'], 1.5); Feu.gerbe(c.left + c.width * .85, c.top + c.height / 2, 22, 460, ['#ffdf7e', C.creme, '#fff']); }).fromTo(b.el, { scaleY: .93, scaleX: 1.03 }, { scaleY: 1, scaleX: 1, rotation: 0, duration: .7, ease: 'elastic.out(1,.4)', clearProps: 'transform', onComplete: () => { b.libre = true; b.rx.v = b.ry.v = b.rx.d = b.ry.d = 0; } }); });
  }

  /* ---------- Prénoms : la graisse des lettres suit le doigt ---------- */
  const bandes = $$('#noms .bande').map((el, i) => { el.querySelectorAll('b').forEach(lettres); return { el, i, im: el.querySelector('img'), b: { v: 0, d: 0 } }; }), ln = $$('#noms .l').map(el => ({ el, g: 800 })); let doigt = null, repos = 9, nomsPrets = calme;
  $('#qui').addEventListener('pointermove', e => { doigt = { x: e.clientX, y: e.clientY }; repos = 0; }); $('#qui').addEventListener('pointerleave', () => { doigt = null; });
  function entreeNoms() { nomsPrets = false; bandes.forEach((b, i) => { gsap.fromTo(b.el, { xPercent: i % 2 ? 110 : -110 }, { xPercent: 0, duration: .8, ease: 'expo.out', delay: .1 + i * .28, clearProps: 'transform' }); gsap.fromTo(b.im, { yPercent: 130 }, { yPercent: 0, duration: .7, ease: 'back.out(1.5)', delay: .55 + i * .28, onStart: () => Son.pincer(i * 3 + 1), onComplete: () => { if (i === 2) nomsPrets = true; } }); gsap.fromTo(b.el.querySelectorAll('.l'), { yPercent: 120, rotate: () => rnd(-30, 30) }, { yPercent: 0, rotate: 0, duration: .6, stagger: .03, ease: 'back.out(2)', delay: .5 + i * .28 }); }); }
  Jeux.qui = { image(dt, t) { if (calme || !nomsPrets) return; repos += dt; const R = Math.min(innerWidth * .45, 420), r = doigt && repos < 2 ? ln.map(o => box(o.el)) : null, b = Son.temps();
    ln.forEach((o, i) => { const k = r ? Math.min(1, Math.hypot(r[i].left + r[i].width / 2 - doigt.x, r[i].top + r[i].height / 2 - doigt.y) / R) : .5 + .5 * Math.sin(t * 2.4 - i * .42), cible = r ? 800 - 480 * (1 - k) : 480 + 320 * k; o.g += (cible - o.g) * Math.min(1, dt * 9); o.el.style.fontWeight = Math.round(o.g); });
    bandes.forEach(o => { ressort(o.b, 0, dt, 170, 8); o.im.style.transform = `translateY(${(-9 * Math.abs(Math.sin((b + o.i * .33) * Math.PI)) + o.b.v * 50 + 9).toFixed(1)}px) rotate(${(1.6 * Math.sin(b * Math.PI / 2 + o.i)).toFixed(2)}deg)`; }); } };
  // Toucher une rangée ouvre la vraie photo en grand.
  bandes.forEach((o, i) => { o.el.onclick = e => {
    const [src, w, h, nom] = PHOTOS[i], d = document.createElement('div'); d.id = 'agrandi'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', nom); d.innerHTML = `<div class="tirage"><div class="cadre"><img src="img/${src}.webp" width="${w}" height="${h}" alt="${nom}"><i class="reflet"></i></div><figcaption>${nom}</figcaption></div>`; document.body.append(d); const t = d.firstChild, r = box(o.im); Son.pincer(i * 2 + 1); o.b.d -= 8; Feu.gerbe(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 30, 520, [C.jaune, C.creme, C.rose]);
    const fermer = () => { removeEventListener('keydown', touche, true); if (calme) d.remove(); else { gsap.to(d, { opacity: 0, duration: .25, onComplete: () => d.remove() }); gsap.to(t, { scale: .6, rotation: -14, y: 200, duration: .25, ease: 'power2.in' }); } o.el.focus({ preventScroll: true }); }, touche = k => { k.stopImmediatePropagation(); if (['Escape', 'Enter', ' '].includes(k.key)) { k.preventDefault(); fermer(); } }; addEventListener('keydown', touche, true); d.addEventListener('click', fermer); d.focus();
    if (calme) return; const c = box(t); gsap.from(d, { backgroundColor: 'rgba(29,8,32,0)', duration: .4 }); gsap.fromTo(t, { x: r.left + r.width / 2 - c.left - c.width / 2, y: r.top + r.height / 2 - c.top - c.height / 2, scale: .3, rotation: -20 }, { x: 0, y: 0, scale: 1, rotation: rnd(-2, 2), duration: .75, ease: 'back.out(1.3)' }); gsap.fromTo(d.querySelector('.reflet'), { xPercent: -130, opacity: 1 }, { xPercent: 130, duration: .8, delay: .45, ease: 'power2.inOut' });
    const rx = gsap.quickTo(t, 'rotationX', { duration: .5 }), ry = gsap.quickTo(t, 'rotationY', { duration: .5 }); gsap.set(t, { transformPerspective: 800 }); d.addEventListener('pointermove', m => { rx(-(m.clientY / innerHeight - .5) * 16); ry((m.clientX / innerWidth - .5) * 20); }); }; });

  /* ---------- Disques : on les lance à la main, le bras se pose ---------- */
  {
    const roues = $$('.vinyle').map((v, i) => { const o = { el: v.querySelector('.tourne'), bras: v.querySelector('.bras3'), a: i * 40, w: 0, b: { v: -26, d: 0 }, tient: null }, ang = e => { const r = box(v); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958; };
      v.addEventListener('pointerdown', e => { o.tient = ang(e); o.bouge = 0; v.setPointerCapture(e.pointerId); }); v.addEventListener('pointermove', e => { if (o.tient === null) return; const d = (ang(e) - o.tient + 540) % 360 - 180; o.tient += d; o.a += d; o.w = d * 40; o.bouge += Math.abs(d); if (Math.abs(d) > 1.5) Son.frotter(Math.abs(d) / 60); }); ['pointerup', 'pointercancel'].forEach(t => v.addEventListener(t, () => { o.tient = null; }));
      v.parentNode.addEventListener('click', () => { if (!(o.bouge > 12)) { o.w = 900; Son.pincer(i * 2); const r = box(v); Feu.jet(r.left + r.width / 2, r.top + r.height / 2, 22, 620, -Math.PI / 2, 3.14, [DISQUES[i][2], DISQUES[i][3], C.creme], 4); if (!calme) gsap.fromTo(v, { scale: .92 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.35)' }); } o.bouge = 0; }); return o; });
    Jeux.disques = { image(dt) { for (const o of roues) { if (o.tient === null) { o.a += o.w * dt; o.w += ((calme ? 0 : 60) - o.w) * Math.min(1, dt * .9); } o.el.setAttribute('transform', `rotate(${(o.a % 360).toFixed(1)} 100 100)`); ressort(o.b, o.tient !== null ? -26 : Math.abs(o.w) > 130 ? 6 : -26, dt, 60, 9); o.bras.setAttribute('transform', `rotate(${o.b.v.toFixed(1)} 190 14)`); } } };
  }

  /* ---------- Fin : compte à rebours et feu d'artifice ---------- */
  const JOUR = new Date(2027, 0, 31), reste = () => { const a = new Date(); a.setHours(0, 0, 0, 0); return Math.round((JOUR - a) / 864e5); };
  const phrase = n => n > 1 ? `Plus que ${n} jours avant le 31 janvier` : n === 1 ? 'C\u2019est demain soir, à 19 h' : n === 0 ? 'C\u2019est ce soir, à 19 h' : 'Alors, c\u2019était comment ?';
  function compter() { const n = reste(), e = $('#compte'), o = { v: n + 30 }; if (n < 2 || calme) { e.textContent = phrase(n); return; } gsap.to(o, { v: n, duration: 1.5, delay: .8, ease: 'power2.out', onUpdate: () => { e.textContent = phrase(Math.round(o.v)); } }); }
  $('#compte').textContent = phrase(reste());
  { let flamme, attente = .9, fusees = []; Jeux.fin = { image(dt, t) {
    flamme ??= Gl.creer($('#feufin'), FLAMME, .5) || false; const b = Son.temps(); if (flamme) flamme.dessiner({ t: calme ? 3 : t % 600, haut: .52, pouls: calme ? 0 : Math.pow(1 - b % 1, 3), vent: calme ? 0 : .15 * Math.sin(t * .6), large: 1.3 }); if (calme) return;
    attente -= dt; if (attente < 0) { attente = rnd(.7, 1.5); const x = innerWidth * rnd(.12, .88); fusees.push({ x, y: innerHeight * .9, vx: rnd(-40, 40), vy: -innerHeight * rnd(1.15, 1.45), c: [[C.jaune, C.creme], [C.rose, '#fff'], [C.orange, C.jaune], ['#ff7d92', C.creme]][Math.floor(rnd(0, 4))] }); Son.fusee(); }
    fusees = fusees.filter(f => { f.vy += innerHeight * 1.05 * dt; f.x += f.vx * dt; f.y += f.vy * dt; Feu.jet(f.x, f.y, 1, 60, Math.PI / 2, .5, [f.c[0]], 4); if (f.vy < -innerHeight * .12) return true; Feu.gerbe(f.x, f.y, 70, 640, f.c); Feu.gerbe(f.x, f.y, 26, 300, ['#fff', f.c[1]]); return false; });
  } }; }
  barre(0);
  $('#rejouer').onclick = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); location.reload(); };
}
