// Le feu, dessiné par la carte graphique : grande flamme, flamme d'allumette, et papier qui brûle entre deux pages.
const Gl = (() => {
  const BRUIT = `precision highp float; uniform vec2 R; uniform float t;
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 17.3; a *= .5; } return s; }
  const vec3 NUIT = vec3(.114, .031, .125), ROUGE = vec3(.769, .071, .184), ORANGE = vec3(.949, .329, .106), JAUNE = vec3(1., .69, 0.), CREME = vec3(1., .906, .69);
  `;
  function creer(cv, source, echelle) {
    const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) return null;
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
    let p; const u = {};
    function monter() {
      p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); g.attachShader(p, sh(g.FRAGMENT_SHADER, BRUIT + source)); g.linkProgram(p); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); for (const k in u) delete u[k];
    }
    try { monter(); } catch (e) { console.warn(e); return null; }
    cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', monter);
    return {
      // v : valeurs des réglages du dessin, nombre ou tableau
      dessiner(v) {
        const d = Math.min(devicePixelRatio || 1, 2) * echelle, w = Math.max(1, Math.round(cv.clientWidth * d)), h = Math.max(1, Math.round(cv.clientHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        g.viewport(0, 0, w, h); const met = (k, x) => { const l = u[k] ??= g.getUniformLocation(p, k); Array.isArray(x) ? g['uniform' + x.length + 'fv'](l, x) : g.uniform1f(l, x); };
        met('R', [w, h]); for (const k in v) met(k, v[k]); g.drawArrays(g.TRIANGLES, 0, 3);
      },
      effacer() { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); }, detruire() { g.getExtension('WEBGL_lose_context')?.loseContext(); }
    };
  }
  return { creer };
})();

// Grande flamme en aplats, de toute la largeur du dessin. haut = hauteur 0 à 1, pouls = coup de batterie, vent = -1 à 1.
const FLAMME = `uniform float haut, pouls, vent, large;
  void main(){
    vec2 u = vec2((gl_FragCoord.x - .5 * R.x) / R.x * 2., gl_FragCoord.y / R.y); float a = R.x / R.y, y = u.y;
    float x = u.x + vent * y * y * .6 + .05 * sin(y * 7. - t * 2.6) * y;
    float langues = fbm(vec2(x * 2.7 * max(a, .85), y * 1.5 - t * 1.05)), fin = fbm(vec2(x * 6.2 * max(a, .85) + 9., y * 4.2 - t * 2.3));
    float pic = .62 + .38 * sin(x * 7. + sin(t * .7) * 1.4) * cos(x * 2.3 - t * .5);
    float bord = 1. - pow(clamp(abs(x) / large, 0., 1.), 2.6);
    float v = haut * (1. + .13 * pouls) * bord * (.34 + 1.05 * langues) * (.72 + .42 * pic) + (fin - .5) * .24 * (.35 + y) - y;
    v -= smoothstep(.45, .9, fin) * y * .28;
    float e = 2.2 / R.y; vec3 c = ROUGE; float o = smoothstep(0., e, v);
    c = mix(c, ORANGE, smoothstep(.085, .085 + e, v)); c = mix(c, JAUNE, smoothstep(.2, .2 + e, v)); c = mix(c, CREME, smoothstep(.36, .36 + e, v + (langues - .5) * .12));
    gl_FragColor = vec4(c * o, o);
  }`;
// Petite flamme en goutte, posée sur un point (allumette, labyrinthe).
const GOUTTE = `uniform vec2 vent; uniform float force;
  void main(){
    vec2 q = gl_FragCoord.xy / R.y; q.x -= .5 * R.x / R.y; float y = (q.y - .16) / (.74 * force);
    float mou = fbm(vec2(q.x * 6., q.y * 4.5 - t * 3.1)) - .5, vif = n(vec2(q.x * 15. + 4., q.y * 9. - t * 6.5)) - .5;
    float yy = clamp(y, 0., 1.2), x = q.x + vent.x * yy * yy * .4 + (mou * .34 + vif * .07) * yy; y += vent.y * .12 * yy;
    float w = .205 * force * sqrt(max(y + .02, 0.)) * 1.62 * (1. - y) * (1.12 + .2 * (1. - y)); w = max(w, 0.); float r = .17 * force; float bas = r - length(vec2(x, (q.y - .16 - .12 * force)));
    float v = max(w - abs(x), y < .34 ? bas : -1.); v = max(v, -.03); float e = 1.6 / R.y;
    float halo = .22 * smoothstep(.5, .0, length(vec2(q.x, (q.y - .36)) * vec2(1., .85))) * (.8 + .2 * mou);
    float d = y * .12; vec3 c = ROUGE; float o = smoothstep(0., e, v);
    c = mix(c, ORANGE, smoothstep(.022, .022 + e, v - d * .16)); c = mix(c, JAUNE, smoothstep(.058, .058 + e, v - d * .5)); c = mix(c, CREME, smoothstep(.1, .1 + e, v - d * .8));
    vec3 h2 = ORANGE * halo; gl_FragColor = vec4(mix(h2, c, o), max(o, halo));
  }`;
// Le papier brûle depuis le point o ; p va de 0 à 1 ; derrière le feu apparaît la couleur c.
const PAPIER = `uniform vec2 o; uniform float p; uniform vec3 c;
  void main(){
    vec2 q = gl_FragCoord.xy, m = max(o, R - o); float D = length(m), k = min(R.x, R.y);
    vec2 u = q / k; float gros = fbm(u * 3.4 + 3.), moyen = fbm(u * 9. + vec2(0., -t * .5)), vif = fbm(u * 17. + vec2(5., -t * 2.4));
    float d = distance(q, o) / D + (gros - .5) * .42 + (moyen - .5) * .13, e = p * 1.78 - .27 - d;
    float l = e - (vif - .5) * .085, a = 1.6 / D; vec4 s = vec4(0.);
    float roussi = smoothstep(-.13, -.012, e); s = vec4(NUIT * roussi * .8, roussi * .8);
    s = mix(s, vec4(ROUGE, 1.), smoothstep(-.012, -.012 + a, l)); s = mix(s, vec4(ORANGE, 1.), smoothstep(.012, .012 + a, l)); s = mix(s, vec4(JAUNE, 1.), smoothstep(.04, .04 + a, l));
    s = mix(s, vec4(CREME, 1.), smoothstep(.066, .066 + a, l)); s = mix(s, vec4(c, 1.), smoothstep(.084, .084 + a, l + (moyen - .5) * .03)); gl_FragColor = s;
  }`;

const teinte = s => { const m = /^#(..)(..)(..)$/.exec(s); if (m) return m.slice(1).map(v => parseInt(v, 16) / 255); const r = s.match(/[\d.]+/g) || [0, 0, 0]; return r.slice(0, 3).map(v => v / 255); };

// Une seule toile « papier brûlé », déplacée là où on en a besoin.
const Brule = (() => {
  const cv = document.createElement('canvas'); cv.id = 'brule'; cv.setAttribute('aria-hidden', 'true'); let gl; const etat = { p: 0, actif: false, o: [0, 0], c: [0, 0, 0] };
  function pret() { return gl ??= Gl.creer(cv, PAPIER, .6) || false; }
  function peindre(tps) {
    const r = cv.getBoundingClientRect(); if (!r.width) return; const s = cv.width / r.width || 1, ox = (etat.o[0] - r.left), oy = (r.bottom - etat.o[1]);
    const d = Math.min(devicePixelRatio || 1, 2) * .6; gl.dessiner({ t: tps, o: [ox * d, oy * d], p: etat.p, c: etat.c });
    // braises qui s'envolent du bord du feu
    if (etat.p > .04 && etat.p < .92) { const R = Math.hypot(Math.max(ox, r.width - ox), Math.max(oy, r.height - oy)) * (etat.p * 1.78 - .27); for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283), x = etat.o[0] + Math.cos(a) * R, y = etat.o[1] + Math.sin(a) * R; if (R > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight) Feu.braise(x, y); } }
  }
  return {
    toile: cv, etat, pret,
    // Installe la toile dans parent et choisit d'où part le feu et la couleur qu'il découvre.
    poser(parent, x, y, couleur) { if (!pret()) return false; parent.append(cv); etat.o = [x, y]; etat.c = teinte(couleur); etat.p = 0; if (!etat.actif) { etat.actif = true; chaqueImage.add(tour); } tour(0, performance.now() / 1000); return true; },
    retirer() { etat.actif = false; chaqueImage.delete(tour); gl && gl.effacer(); cv.remove(); },
    // Brûle tout l'écran puis appelle fini() ; la toile reste couverte de la nouvelle couleur jusqu'à retirer().
    partir(parent, x, y, couleur, duree, fini) { if (!this.poser(parent, x, y, couleur)) return false; Son.embraser(duree); gsap.to(etat, { p: 1, duration: duree, ease: 'power1.in', onComplete: fini }); return true; }
  };
  function tour(dt, tps) { if (etat.actif) peindre(tps % 600); }
})();
