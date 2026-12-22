/* Aufstand im Matheheft: Regeln ohne Darstellung.
   Frei zeichnen: Formen werden Figuren, Kreise fangen ein, offene Striche schneiden und mauern.
   Figuren halten ihren Posten und folgen Befehlen. Die geschlossene Form wird lebendig,
   zerquetscht Buchstaben in ihrem Inneren und nimmt eigene Figuren in sich auf (Ecken zählen zusammen). */
const R = (() => {
  const HPW = .8, HPQ = .9, BW = 4.4, BQ = 1, DRY = .038;
  const TAPE = 6, GAP = 30, GRID = 40, TICK = 1 / 60, LAST = 10, hyp = Math.hypot;
  /* Vier Formen, vier Aufgaben. Eine Fusion zählt die Aufgaben ihrer Teile zusammen und kann alles, was sie konnten */
  const KIND = {
    kampf: { n: 'Dreieck', job: 'kämpft', spd: 82 }, schild: { n: 'Viereck', job: 'schützt', spd: 58 }, schuss: { n: 'Fünfeck', job: 'schießt', spd: 62 }, herz: { n: 'Stern', job: 'heilt', spd: 66 }
  }, ROLES = Object.keys(KIND), MAXL = 30;
  const TIERS = [[1, 'Skizze'], [2, 'Zeichnung'], [4, 'Reinzeichnung'], [7, 'Kunstwerk'], [11, 'Meisterwerk'], [16, 'Weltwunder'], [22, 'Legende']];
  const PERK = { 4: 'Trifft jetzt mehrere auf einmal!', 7: 'Neue Kraft: Schockwelle!', 11: 'Neue Kraft: Blitze!', 16: 'Neue Kraft: Dauerheilung!', 22: 'Alles doppelt so stark!' };
  const level = f => ROLES.reduce((n, k) => n + f.c[k], 0), tier = l => TIERS.reduce((b, t, i) => l >= t[0] ? i : b, 0);
  /* Angreifer sind Buchstaben. Das Wort verrät, was kommt */
  const FOE = {
    lauf: { n: 'Mitlaut', hp: 27, spd: 25, r: 13, pts: 10, c: 1 }, vokal: { n: 'Vokal', hp: 30, spd: 22, r: 13, pts: 16, c: 1.4 }, roll: { n: 'O', hp: 24, spd: 54, r: 13, pts: 15, c: 1.2 }, schlange: { n: 'Schlange', hp: 30, spd: 46, r: 13, pts: 16, c: 1.4 },
    klotz: { n: 'Klotz', hp: 88, spd: 17, r: 18, pts: 34, c: 2.7, arm: .45 }, kreuz: { n: 'Ausstreicher', hp: 40, spd: 36, r: 14, pts: 24, c: 2 }, spuck: { n: 'Spucker', hp: 34, spd: 20, r: 14, pts: 22, c: 1.9 }, zack: { n: 'Zickzack', hp: 28, spd: 20, r: 13, pts: 18, c: 1.5 },
    eszett: { n: 'Das scharfe ß', hp: 700, spd: 10, r: 38, pts: 300, boss: 1 }, gross: { n: 'Kapitän Groß-A', hp: 1900, spd: 7, r: 50, pts: 800, boss: 1 }, wurmi: { n: 'Bücherwurm', hp: 85, spd: 50, r: 16, pts: 60 }, wurm: { n: 'Der Bücherwurm', hp: 1500, spd: 66, r: 34, pts: 900, boss: 1 }, null: { n: 'Überläufer', hp: 260, spd: 20, r: 26, pts: 60 }
  };
  // Nur drei Besonderheiten, alle sichtbar: schnell (O S C Z), dick (M W), spuckt (P B)
  const typeOf = c => 'OSCZ'.includes(c) ? 'roll' : 'MW'.includes(c) ? 'klotz' : 'PB'.includes(c) ? 'spuck' : 'lauf';
  /* Jede Seite hat ein Thema. Zauberwörter (MAGIC) tun, was sie bedeuten */
  const THEMES = [
    ['Im Zoo', 'AFFE EULE LÖWE ZEBRA KAMEL TIGER PINGUIN GIRAFFE KROKODIL MAMMUT FAULTIER NILPFERD'], ['Einkaufszettel', 'EIER BROT KÄSE KEKS MILCH WURST GURKE PIZZA BUTTER SALAMI MARMELADE KLOPAPIER'],
    ['Die besten Ausreden', 'BUS OMA HUND STAU KRANK REGEN WECKER ZAHNARZT VERGESSEN BAUCHWEH'], ['Sportunterricht', 'TOR BALL SEIL TURBO MATTE BOXEN SPRINT TRIKOT SCHWITZEN MUSKELKATER'],
    ['Liebesbrief', 'HERZ KUSS ROSE HASE AMOR SEUFZ MAUSI SCHATZ SCHMACHT ROMANTIK'], ['Gruselgeschichte', 'BUH SPUK HEXE GEIST GRUFT VAMPIR ZOMBIE SKELETT SCHLOSS FLEDERMAUS'],
    ['Es war einmal', 'FEE WOLF RIESE ZWERG PRINZ DRACHE FROSCH KRONE ZAUBER RAPUNZEL'], ['Auf der Baustelle', 'KRAN BETON MAUER KABEL BAGGER HAMMER BOHRER ZEMENT PRESSLUFT'],
    ['Chemie-Unfall', 'GAS KNALL BOMBE SÄURE LABOR QUALM SCHLEIM EXPLOSION EXPERIMENT'], ['Kinderzimmer', 'BETT SOCKE CHAOS SCHLAF PUPPE KLECKS KISSEN MONSTER TEDDYBÄR'],
    ['Krimi', 'DIEB GELD SPUR ALIBI TRESOR POLIZEI KOMMISSAR VERHÖR LUPE'], ['Klassenfahrt', 'ZELT ECHO ALM BUS GIPFEL KOMPASS RUCKSACK LAGERFEUER HEIMWEH'], ['Deutschstunde', 'REIM VERB KOMMA DIKTAT AUFSATZ GEDICHT ADJEKTIV GRAMMATIK KONJUNKTIV']
  ].map(([n, w]) => ({ n, w: w.split(' ') }));
  const LONG = 'DONAUDAMPFSCHIFFFAHRT';
  const MAGIC = { RIESE: 'Riesige Buchstaben mit viel Leben.', ZWERG: 'Winzig, aber flink.', TURBO: 'Rast doppelt so schnell.', GEIST: 'Unsichtbar für deine Figuren, bis du das Wort zerreißt.', BOMBE: 'Explodiert kurz nach dem Zerreißen. Trifft alle!', MAUER: 'Fast unverwundbar, solange das Wort hält.', KEKS: 'Krümelt: Beim Zerreißen gibt es 25 Tinte.', HERZ: 'Ganz einkreisen heilt den Urpunkt um 2.', ECHO: 'Kommt wieder: ECHO, CHO, HO.', DIEB: 'Klaut dir Tinte, solange es unterwegs ist.', SCHLAF: 'Macht unterwegs Nickerchen.' };
  /* Konstanten: einkreisen, um sie auszulösen */
  const CONST = { pi: ['π', '3,14159 …', 'Ziffern kreisen um den Urpunkt.'], e: ['e', '2,71828 …', 'Exponentielles Wachstum: Deine stärkste Figur bekommt drei Helfer.'], phi: ['φ', '1,61803 …', 'Goldener Schnitt: Alle Figuren frisch und 62 % stärker.'], i: ['i', 'Wurzel aus −1', 'Imaginär: Deine Figuren sind kurz unverwundbar.'], inf: ['∞', 'unendlich', 'Zeichnen kostet kurz keine Tinte.'], zero: ['0', 'geteilt durch null', 'Ein schwarzes Loch verschluckt Buchstaben.'], sum: ['Σ', 'Summe', 'Tinte voll, und alle Figuren erholen sich.'], a42: ['42', 'die Antwort', 'Löst zwei zufällige Konstanten aus.'] };
  const AXIOM = {
    laenge: ['Tintenfass', '40 mehr Platz für Tinte.'], punkte: ['Füllerpatrone', 'Tinte füllt sich 40 % schneller nach.'], pyth: ['Satz des Pythagoras', 'Dreiecke kämpfen 50 % stärker.'],
    kessel: ['Mengenlehre', 'Einkreisen und Durchstreichen machen 60 % mehr Schaden.'], spitz: ['Spitzer', 'Alle Figuren machen 25 % mehr Schaden.'], tinte: ['Selbstheilende Tinte', 'Figuren erholen sich, wenn sie 3 Sekunden nicht getroffen werden.'],
    ecken: ['Zusatzblatt', '2 Plätze mehr für Figuren und Türme.'], herz: ['Großer Klecks', '3 Leben zurück, auch über das Maximum hinaus.'], daumen: ['Pi mal Daumen', 'Figuren und Türme kosten 30 % weniger Tinte.'],
    thales: ['Satz des Thales', 'Der Urpunkt schießt selbst auf Buchstaben.'], bruch: ['Bruchrechnen', 'Besiegte Buchstaben hinterlassen doppelt so viel Tinte.'], spiegel: ['Achsenspiegelung', 'Jede dritte Zeichnung kommt doppelt.'],
    vier: ['Quadratschädel', 'Vierecke halten 70 % mehr aus.'], knall: ['Urknall', 'Neue Figuren stoßen beim Schlüpfen alle Buchstaben weg.'], turm: ['Hochbau', 'Türme haben 35 % mehr Schaden und Reichweite.'], leim: ['Superkleber', 'Jede Fusion bringt eine Stufe extra.'], kleber: ['Klebeband', 'Zugeklebte Löcher bringen 18 Tinte.'], konst: ['Lieblingszahl', 'Konstanten tauchen doppelt so oft auf.'], pause: ['Schulter an Schulter', 'Figuren mit Nachbarn nehmen 30 % weniger Schaden.']
  };

  /* ---------- Geometrie ---------- */
  const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const center = p => p.reduce((c, a) => [c[0] + a[0] / p.length, c[1] + a[1] / p.length], [0, 0]);
  const ori = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const meet = (a, b, c, d) => ori(a, b, c) * ori(a, b, d) < 0 && ori(c, d, a) * ori(c, d, b) < 0;
  function crossings(p) { let c = 0, n = p.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if ((j + 1) % n !== i && meet(p[i], p[i + 1], p[j], p[(j + 1) % n])) c++; return c; }
  function inside(p, x, y) { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; }
  const segd = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return hyp(x - a[0] - dx * t, y - a[1] - dy * t); };
  // Ecken, die auf einer geraden Linie liegen, zählen nicht
  function clean(p) { let q = p.map(a => a.slice()), go = true; while (go && q.length > 3) { go = false; for (let i = 0; i < q.length; i++) { const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length]; if (Math.abs(ori(a, b, c)) < 1 && (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0) { q.splice(i, 1); go = true; break; } } } return q; }
  function classify(raw) {
    const p = clean(raw), n = p.length, A = area(p), x = crossings(p); if (n < 3 || A < 60 && !x) return null;
    const side = p.map((a, i) => hyp(a[0] - p[(i + 1) % n][0], a[1] - p[(i + 1) % n][1])), c = center(p), rad = p.map(a => hyp(a[0] - c[0], a[1] - c[1]));
    const ang = p.map((b, i) => { const a = p[(i + n - 1) % n], d = p[(i + 1) % n], u = [a[0] - b[0], a[1] - b[1]], v = [d[0] - b[0], d[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (hyp(...u) * hyp(...v) || 1)))) * 57.296; });
    let q = Math.min(...side) / Math.max(...side) * .5 + Math.min(...rad) / Math.max(...rad) * .5, k; const near = (v, t, e) => Math.abs(v - t) <= e, turn = p.map((b, i) => Math.sign(ori(p[(i + n - 1) % n], b, p[(i + 1) % n]))), convex = turn.every(t => t === turn[0]);
    if (n === 3) { if (ang.every(a => near(a, 60, 11))) k = 'gleich'; else if (Math.min(...ang) < 24) { k = 'speer'; q = Math.max(q, .75); } else if (ang.some(a => near(a, 90, 8))) { k = 'recht'; q = Math.max(q, .8); } else if (Math.min(...ang) < 29) { k = 'speer'; q = Math.max(q, .75); } else k = 'drei'; }
    else if (n === 4) {
      const par = i => { const a = p[i], b = p[i + 1], d = p[(i + 2) % 4], e = p[(i + 3) % 4], c = Math.abs((b[0] - a[0]) * (e[1] - d[1]) - (b[1] - a[1]) * (e[0] - d[0])) / (side[i] * side[(i + 2) % 4] || 1); return c < .17; };
      if (x) { k = 'fliege'; q = Math.max(q, .7); } else if (!convex) { k = 'pfeil'; q = Math.max(q, .65); } else if (ang.every(a => near(a, 90, 15))) { k = Math.max(...side) / Math.min(...side) < 1.3 ? 'quadrat' : 'rechteck'; if (k === 'rechteck') q = Math.max(q, .8); } else if (Math.max(...side) / Math.min(...side) < 1.3) { k = 'raute'; q = Math.max(q, .85); } else if (par(0) || par(1)) { k = 'trapez'; q = Math.max(q, .7); } else k = 'vier';
    } else if (n === 5 && x === 5) { k = 'stern'; q = Math.max(q, .85); } else if (x) k = 'krakel'; else k = byN(n);
    return { k, q: Math.min(1, q), n, A: Math.max(A, 900), p };
  }
  const byN = n => ['drei', 'vier', 'fuenf', 'sechs', 'sieben', 'acht'][n - 3] || 'viel', roleOf = c => c.k === 'stern' || c.k === 'krakel' ? 'herz' : c.n === 3 ? 'kampf' : c.n === 4 ? 'schild' : 'schuss';

  /* ---------- Partie ---------- */
  let gen = Math.random; const seeded = n => { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, use = (M, salt) => { gen = M.seed ? seeded(M.seed * 31 + salt * 977) : Math.random; };
  const safe = (M, f) => on(M, 'i') || f.sh > M.t;
  const NAMES = 'Gudrun,Klaus,Zacki,Uschi,Herr Kante,Pythagoras,Bärbel,Rolf,Frau Winkel,Kevin,Heidrun,Der Spitze,Ingo,Lotte,Graf Eck,Mandy,Detlef,Oma Prisma,Torben,Schorsch,Wiebke,Dr. Rund,Jutta,Bodo,Kunigunde,Udo,Tante Trapez,Friedhelm'.split(',');
  function create(W, H, dif = 1, o = {}) { gen = o.seed ? seeded(o.seed) : Math.random; return { seed: o.seed || 0, daily: o.daily || '', last: o.last || LAST, pen: o.pen || 'blei', plus: 0, glitz: 0, star: null, items: [], pud: [], itT: 14, combo: { n: 0, t: -9 }, sprint: 0, tw: { k: '' }, path: null, wt: 12, W, H, dif, t: 0, id: 1, wave: 0, ink: 100, walls: [], figs: [], foes: [], shots: [], fx: [], hp: 10, max: 10, score: 0, ax: {}, line: [], queue: [], state: 'pick', found: {}, stat: { born: 0, crush: 0, kill: 0, best: 0, fuse: 0, slash: 0, word: 0, order: 0 }, rest: 0, words: [], holes: [], con: [], conT: 9, eff: {}, booms: [], loose: [], themes: [...THEMES.keys()].slice(1).sort(() => gen() - .5), endless: false }; }
  const on = (M, k) => (M.eff[k] || 0) > M.t;
  // Tinte bezahlt das Zeichnen. Ecken begrenzen, wie viele Figuren ins Heft passen
  const inkMax = M => 100 + (M.pen === 'fueller' ? 40 : 0) + 40 * (M.ax.laenge || 0), dot = (M, x, y, n = 4) => { M.ink = Math.min(inkMax(M), M.ink + n); M.fx.push({ k: 'ink', x, y }); };
  const cap = M => M.duel ? 8 + 2 * (M.ax.ecken || 0) : 5 + M.plus + (M.wave / 2 | 0) + 2 * (M.ax.ecken || 0), used = M => M.figs.reduce((n, f) => n + (f.free ? 0 : 1), 0), price = (M, turm, g = 1) => on(M, 'inf') ? 0 : Math.round((turm ? 30 : 20) * g ** 1.15 * (M.pen === 'wachs' && g > 1.1 ? .75 : 1) * (M.ax.daumen ? .7 : 1));

  /* Kniffe der Seiten */
  const TWIST = { fluss: ['Tintenfluss', 'Buchstaben müssen über die Brücken.'], nacht: ['Nachtseite', 'Nur bei deinen Figuren brennt Licht.'], gummi: ['Radiergummi', 'Er rutscht übers Feld. Aus der Spur!'], lehrer: ['Der Lehrer guckt', 'Wenn er schaut: Finger weg!'], wind: ['Fenster offen', 'Windstöße schieben alle, nur Türme nicht.'] };
  const REWARD = { platz: '1 Platz mehr', leben: '3 Leben', glitzer: '4 Glitzer', satz: '2 Merksätze statt 1' }, RIV = 190;
  function paths(M) { use(M, 400 + M.wave); const ks = Object.keys(TWIST).sort(() => gen() - .5), n = M.themes.length, a = M.themes[M.wave % n], b = M.themes[(M.wave + 3) % n], rw = Object.keys(REWARD); return [{ th: a, twist: gen() < .35 ? '' : ks[0], hard: 0 }, { th: b, twist: ks[1], hard: 1, reward: rw[gen() * rw.length | 0] }]; }
  function wave(M, path = null) {
    use(M, M.wave + 1); M.path = path; M.foes = []; M.wt = 11; M.tw = { k: path ? path.twist : '', t: 7, ph: '' }; if (M.tw.k === 'fluss') { const a = gen() * 6.283; M.tw.b = [a, a + 2.1, a + 4.2]; }
    M.wave++; M.state = 'plan'; M.walls = []; M.shots = []; M.items = []; M.pud = []; M.itT = 13; M.combo = { n: 0, t: -9 }; M.sprint = 0; for (const f of M.figs) f.sh = 0; M.ink = inkMax(M); for (const f of M.figs) { stats(M, f, 1); f.tgt = f.tgw = 0; } M.rest = 0; M.words = []; M.loose = []; M.booms = []; const w = M.wave, L = []; let b = w === 1 ? 7 : 4 + w * BW + w * w * BQ;
    const boss = w % 5 === 0, th = THEMES[w === 1 ? 0 : path ? path.th : M.themes[(w - 2) % M.themes.length]]; M.theme = boss ? 'Klassenarbeit' : th.n;
    if (boss) { L.push({ k: w % 15 === 0 ? 'gross' : w % 10 === 0 ? 'wurm' : 'eszett', c: 6 }); b *= .6; } if (w > 1) b *= [.8, 1, 1.2][M.dif]; if (path && path.hard) b *= 1.35; if (w === 9) { L.push({ word: LONG, c: 26 }); b -= 26; }
    const cost = t => [...t].reduce((n, c) => n + FOE[typeOf(c)].c, 0), fit = th.w.filter(t => t.length <= 3 + w), mg = fit.find(t => MAGIC[t]); let bag = [];
    if (mg && w > 1) { L.push({ word: mg, c: cost(mg) }); b -= cost(mg); }
    while (b > 2) { if (!bag.length) bag = fit.filter(t => t !== mg).sort(() => gen() - .5); let t = bag.pop(); if (w > 3 && gen() < .16) { const all = Object.keys(MAGIC); t = all[gen() * all.length | 0]; } L.push({ word: t, c: cost(t) }); b -= cost(t); }
    let t = 1.6; M.queue = L.map(o => { const q = { ...o, t }; t += o.c * Math.max(.5, 1.45 - w * .085); return q; }); M.holes = []; for (let i = 0; i < Math.min(4, 1 + (w / 2.5 | 0)); i++) hole(M); const hs = [...M.holes].sort(() => gen() - .5); M.queue.forEach((q, i) => q.h = hs[i % hs.length].id); if (w > 1) for (let i = 0; i < Math.min(3, w >> 1 || 1); i++) thing(M, gen); M.fx.push({ k: 'wave', n: w, t: M.theme });
  }
  const go = M => { if (M.state !== 'plan') return; M.state = 'play'; for (const q of M.queue) q.t += M.t; M.fx.push({ k: 'go' }); };
  /* Der Bücherwurm beißt ein Loch. Darunter liegt das Deutschheft */
  function hole(M) {
    const cx = M.W / 2, cy = M.H / 2; let best = null, bv = -1; for (let i = 0; i < 24; i++) { const x = 60 + gen() * (M.W - 120), y = 70 + gen() * (M.H - 130), d = hyp(x - cx, y - cy); if (d < 235) continue; const v = Math.min(260, ...M.holes.map(h => hyp(h.x - x, h.y - y))) - Math.max(0, d - 330) * .5 + gen() * 60; if (v > bv) { bv = v; best = [x, y]; } }
    const [x, y] = best || [70, 80], h = { id: M.id++, x, y, r: 27, age: 0, tape: 0, worm: 3.2 }; M.holes.push(h); M.fx.push({ k: 'hole', id: h.id, x, y }); return h;
  }
  function foe(M, k, ch, x, y, hp) {
    const f = FOE[k], h = hp || f.hp * (1.5 + (M.wave - 1) * HPW + (M.wave - 1) ** 2 * HPQ * [1, 1.6, 2.6][M.dif]) * [.8, 1.4, 2.15][M.dif], o = { id: M.id++, k, ch, x, y, r: f.r, hp: h, max: h, spd: f.spd, a: Math.random() * 6, cd: 1 + Math.random(), slow: 0, stun: 0, age: 0, kx: 0, ky: 0, w: 0, wind: 0 }; M.foes.push(o); return o;
  }
  /* Ein Wort kriecht Buchstabe für Buchstabe heraus und marschiert als Reihe.
     Solange es zusammenhält, schützen sich die Buchstaben */
  function word(M, t, x, y, h) {
    const cx = M.W / 2, cy = M.H / 2, half = t.length * GAP / 2, d = hyp(cx - x, cy - y) || 1, wx = Math.max(half + 6, Math.min(M.W - half - 6, x + (cx - x) / d * 58)), wy = y + (cy - y) / d * 58;
    const w = { id: M.id++, t, x: wx, y: wy, hx: x, hy: y, n: t.length, left: [...t].map((c, i) => [c, i]), te: 0, h: h ? h.id : 0, m: MAGIC[t] || /^(CHO|HO)$/.test(t) ? t : '', a: 0 }; M.words.push(w); M.fx.push({ k: 'word', t, x, y, m: w.m }); return w;
  }
  function emit(M, w, c, i, x, y) {
    const e = foe(M, typeOf(c), c, x, y); e.i = i; e.w = e.w0 = w ? w.id : 0; const m = w ? w.m : ''; if (w && w.pow) e.hp = e.max *= w.pow * (M.duel ? .62 * HEAT ** ((M.t / 60) ** 1.2) : 1); if (M.duel) e.spd *= 1 + Math.min(.6, M.t / 700); if (m === 'RIESE') { e.hp = e.max *= 1.9; e.r *= 1.4; } if (m === 'ZWERG') { e.hp = e.max *= .55; e.r *= .72; e.spd *= 1.5; } if (m === 'TURBO') e.spd *= 1.5; if (m === 'GEIST') e.ghost = 1; return e;
  }
  const crew = (M, id) => M.foes.filter(e => e.w === id);
  function split(M, id, stun = .7) { const l = crew(M, id), w = M.words.find(o => o.id === id); if (!w) return; M.words.splice(M.words.indexOf(w), 1); w.left.forEach(([c], i) => M.loose.push({ c, h: w.h, x: w.hx, y: w.hy, t: M.t + .5 + i * .35 }));
    const mx = l.length ? l.reduce((s, e) => s + e.x, 0) / l.length : w.x, my = l.length ? l[0].y : w.y; if (w.m === 'BOMBE') { M.booms.push({ x: mx, y: my, t: 1.5 }); M.fx.push({ k: 'fuse2', x: mx, y: my }); } if (w.m === 'KEKS') dot(M, mx, my, 25); if (/^E?C?HO$/.test(w.t) && w.t.length > 2) M.queue.push({ word: w.t.slice(1), c: 1, t: M.t + 3 });
    for (const e of l) { e.w = 0; e.stun = Math.max(e.stun, M.t + stun); e.wind = 0; } if (l.length > 1) M.fx.push({ k: 'split', x: l.reduce((s, e) => s + e.x, 0) / l.length, y: l[0].y, t: w.t }); }
  // Kettenreaktion: Was kurz nacheinander passiert, zählt zusammen. Jede fünfte Aktion bringt Tinte
  function chain(M) { const c = M.combo; c.n = M.t - c.t < 2.8 ? c.n + 1 : 1; c.t = M.t; if (c.n % 5 === 0) { M.score += c.n * 5; dot(M, M.W / 2, M.H / 2, 12); M.fx.push({ k: 'combo', n: c.n }); } }
  /* ---------- Duell: zwei Hefte, durch Wurmlöcher verbunden ---------- */
  // Mit jeder Minute werden Buchstaben stärker, damit ein Duell sicher endet
  const HEAT = 1.78, SPOTS = [[.5, .1], [.13, .8], [.87, .8]], TRAIN = { fuss: ['Fußvolk', 5, 1.3, 'EEEANNIIRTTULDHKFGA'], flink: ['Flinke', 7, 1.7, 'SSOOCZ'], spuck: ['Spucker', 9, 2.2, 'PB'], dick: ['Dicke', 12, 2.8, 'MW'] }, TRAY = 16;
  const MORE = 'NASE TEE EIS ROT NOTE ENTE SOS ELF ZEH NEIN REIS TANTE NEST RADIO KINO SAND LAND HAND TISCH STEIN SEIFE NUDEL TASTE KATZE MAUS FISCH RATTE HUT GELD NEID LIED TANZ STERN ERDE MOND SONNE WIND REGEN OFEN TOMATE BANANE KIWI SALAT SUPPE HOSE HEMD RING KISTE KOPF FUSS BEIN ARM ZAHN HAAR BRETT DREI ACHT NEUN ZEHN EINS NULL PI KREIS SINUS SUMME MINUS PLUS TAFEL HEFT STIFT TINTE LEHRER SCHULE NEE HE DU DA AH OH SO TUT GUT LEINE LINIE RATEN TRETEN RENNEN'.split(' ');
  const DICT = [...new Set([...THEMES.flatMap(t => t.w), ...Object.keys(MAGIC), ...MORE])], REAL = new Set(DICT);
  function duel(W, H, dif, pen) { const M = create(W, H, dif, { pen }); M.duel = 1; M.state = 'play'; M.hp = M.max = 15; M.wave = 2; M.ink = 110; M.tray = [...'ROSETANI']; M.train = []; M.out = []; M.inc = 0; M.kl = 1; M.wild = 14; M.holes = SPOTS.map(([x, y]) => ({ id: M.id++, x: W * x, y: H * y, r: 27, age: 1, tape: 0, worm: 0 })); thing(M, Math.random, 'kugel'); return M; }
  function recruit(M, k) { const t = TRAIN[k]; if (!t || M.train.length > 5 || M.train.length + M.tray.length >= TRAY || M.ink < t[1]) return false; M.ink -= t[1]; M.train.push({ k, t: t[2] }); return true; }
  // Welche Wörter gibt der Setzkasten her?
  function buildable(M, n = 4) { const have = {}; for (const c of M.tray) have[c] = (have[c] || 0) + 1; const l = DICT.filter(w => { if (w.length > M.tray.length || w.length < 2) return false; const u = {}; for (const c of w) if ((u[c] = (u[c] || 0) + 1) > (have[c] || 0)) return false; return true; }).sort((a, b) => b.length + (MAGIC[b] ? 1.5 : 0) - a.length - (MAGIC[a] ? 1.5 : 0)); return l.slice(0, n); }
  function craft(M, w, h) { if (w.length < 2 || w.length > 12) return null; const t = [...M.tray]; for (const c of w) { const i = t.indexOf(c); if (i < 0) return null; t.splice(i, 1); } M.tray = t; const real = REAL.has(w), o = { s: (M.seq = (M.seq || 0) + 1), w, h, p: Math.round((real ? 1.35 : .85) * (1 + .3 * (M.kl - 1)) * 100) / 100 }; M.out.push(o); M.inc += w.length * (real ? .055 : .03); M.stat.sent = (M.stat.sent || 0) + w.length; M.fx.push({ k: 'sent', t: w, real }); return o; }
  const klCost = M => 50 + 40 * (M.kl - 1); function school(M) { const c = klCost(M); if (M.kl >= 6 || M.ink < c) return false; M.ink -= c; M.kl++; return true; }
  // Ein Wort vom Gegner trifft ein. Angaben von außen werden streng geprüft
  function incoming(M, o) { const w = String(o && o.w || ''); if (!/^[A-ZÄÖÜß]{2,12}$/.test(w)) return; const h = M.holes[Math.max(0, Math.min(2, o.h | 0))], p = Math.max(.5, Math.min(3.6, +o.p || 1)); M.queue.push({ word: w, c: w.length, t: M.t + .8, h: h.id, pow: p }); M.fx.push({ k: 'attack', t: w, x: h.x, y: h.y }); }
  function duelStep(M, dt) {
    M.wave = Math.min(14, 2 + (M.t / 55 | 0)); for (const h of M.holes) if (h.tape) { h.tt = (h.tt ?? 13) - dt; if (h.tt <= 0) { h.tape = 0; h.tt = 13; h.worm = 2; M.fx.push({ k: 'hole', id: h.id, x: h.x, y: h.y }); } } M.ink = Math.min(inkMax(M) + 40, M.ink + Math.min(5, M.inc) * dt);
    // Nachsitzen: Nach acht Minuten trocknet der Urpunkt aus, bei fleißigen Angreifern langsamer
    if (M.t > 480) { if (!M.late) { M.late = 1; M.fx.push({ k: 'late' }); } M.hp -= dt * .3 / (1 + Math.min(5, M.inc)); if (M.hp <= 0 && M.state === 'play') { M.state = 'lost'; M.fx.push({ k: 'lost' }); } }
    if (M.train.length) { const t = M.train[0]; t.t -= dt; if (t.t <= 0 && M.tray.length < TRAY) { M.train.shift(); const l = t.k === 'fuss' && M.tray.filter(c => 'AEIOUÄÖÜ'.includes(c)).length < M.tray.length * .36 ? 'EEEAAIIOU' : TRAIN[t.k][3], c = l[Math.random() * l.length | 0]; M.tray.push(c); M.fx.push({ k: 'trained', c }); } }
    // Der Wurm schickt beiden ab und zu ein wildes Wort
    M.wild -= dt; if (M.wild <= 0) { M.wild = 24; const l = MORE.filter(w => w.length <= 2 + M.wave / 2 && w.length > 2); M.queue.push({ word: l[Math.random() * l.length | 0], c: 3, t: M.t, h: M.holes[Math.random() * 3 | 0].id, pow: .8 }); }
  }
  const snap = M => ({ hp: Math.max(0, Math.round(M.hp * 10) / 10), f: M.figs.slice(0, 16).map(f => [Math.round(f.x / M.W * 100), Math.round(f.y / M.H * 100), f.turm ? 1 : 0, f.L]), e: M.foes.slice(0, 40).map(e => [Math.round(e.x / M.W * 100), Math.round(e.y / M.H * 100)]), o: M.holes.map(h => h.tape ? 1 : 0) });
  function harm(M, e, d, by, src) {
    if (e.hp <= 0) return; const F = FOE[e.k], line = by === 'crush' || by === 'slash'; if (!line) { d *= F.arm || 1; if (e.w) { const w = M.words.find(o => o.id === e.w); d *= w && w.m === 'MAUER' ? .12 : .55; } }
    if (src) { src.hits = (src.hits || 0) + 1; }
    e.hp -= d; e.hit = M.t; if (e.hp > 0) return;
    M.foes.splice(M.foes.indexOf(e), 1); M.stat.kill++; M.score += F.pts * (M.sprint ? 2 : 1); chain(M); if (M.duel && /^[A-ZÄÖÜß]$/.test(e.ch) && M.tray.length < TRAY && Math.random() < .4) { M.tray.push(e.ch); M.fx.push({ k: 'catch', c: e.ch, x: e.x, y: e.y }); } M.fx.push({ k: 'pop', x: e.x, y: e.y, r: e.r, e: e.k, ch: e.ch, crush: by === 'crush' }); if (e.w) split(M, e.w);
    if (src && src.hp > 0) { src.kills = (src.kills || 0) + 1; note(M, src); if (src.kills === 4 || src.kills === 10) { src.star = (src.star || 0) + 1; stats(M, src, .4); M.fx.push({ k: 'star', id: src.id, x: src.x, y: src.y }); } }
    if (e.k === 'wurmi') { M.glitz++; dot(M, e.x, e.y, 25); if (e.belly) M.con.push({ id: M.id++, k: e.belly, x: e.x, y: e.y, t: 26, a: 0, age: 0 }); M.fx.push({ k: 'wurmtot', x: e.x, y: e.y, belly: e.belly || '' }); } if (F.boss) M.glitz += 3;
    if (e.k === 'eszett') for (const s of [-1, 1]) { const o = foe(M, 'schlange', 'S', e.x + s * 24, e.y, e.max * .16); o.r = 22; o.spd = 30; }
    // Besiegte Buchstaben hinterlassen Tinte, das I immer
    const n = (e.r > 30 ? 6 : e.ch === 'I' ? 1 : Math.random() < .45 ? 1 : 0) * (M.ax.bruch ? 2 : 1); if (n) dot(M, e.x, e.y, n * 4);
  }

  /* ---------- Freihand-Erkennung ---------- */
  const len = p => p.reduce((s, a, i) => i ? s + hyp(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, 0);
  function rdp(p, e) { let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = segd(p[i][0], p[i][1], p[0], p[p.length - 1]); if (d > m) { m = d; k = i; } } return m > e ? [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)] : [p[0], p[p.length - 1]]; }
  function resample(p, n) { const L = len(p) / n, o = [p[0]]; let d = 0, a = p[0]; for (let i = 1; i < p.length; i++) { let b = p[i], l = hyp(b[0] - a[0], b[1] - a[1]); while (l > 0 && d + l >= L) { const t = (L - d) / l; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); l = hyp(b[0] - a[0], b[1] - a[1]); d = 0; } d += l; a = b; } return o.slice(0, n); }
  const inner = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (hyp(...u) * hyp(...v) || 1)))) * 57.296; };
  /* Liefert { type: 'strich' | 'kreis' | 'form', p, ... } */
  function recognize(raw) {
    if (raw.length < 2) return null; let p = raw, L = len(p); if (L < 34) return null; const s = p[0];
    // Überstand abschneiden: Wer über den Anfang hinausmalt, meint trotzdem eine geschlossene Form
    let cutAt = p.length - 1, m = 1e9, run = 0; for (let i = 1; i < p.length; i++) { run += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (run > L * .72) { const d = hyp(p[i][0] - s[0], p[i][1] - s[1]); if (d < m) { m = d; cutAt = i; } } }
    if (m > Math.max(30, L * .2) || L < 90) return { type: 'strich', p: rdp(p, 7), L }; p = p.slice(0, cutAt + 1); L = len([...p, s]); const ring = resample([...p, s], 48), n = ring.length;
    const turn = ring.map((b, i) => 180 - inner(ring[(i + n - 2) % n], b, ring[(i + 2) % n])).sort((a, b) => a - b), c = center(ring), xs = ring.map(a => a[0]), ys = ring.map(a => a[1]), diag = hyp(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (turn[n >> 1] > 8.5 && turn[n - 2] < 43 && crossings(ring) < 1) return { type: 'kreis', p: ring, x: c[0], y: c[1], L };
    // Ecken suchen: an der äußersten Stelle beginnen, damit der Startpunkt keine falsche Ecke wird
    let k = 0; m = 0; ring.forEach((a, i) => { const d = hyp(a[0] - c[0], a[1] - c[1]); if (d > m) { m = d; k = i; } }); const o = [...ring.slice(k), ...ring.slice(0, k)]; let h = 0; m = 0; o.forEach((a, i) => { const d = hyp(a[0] - o[0][0], a[1] - o[0][1]); if (d > m) { m = d; h = i; } });
    const e = Math.max(5, diag * .062); let q = [...rdp(o.slice(0, h + 1), e).slice(0, -1), ...rdp([...o.slice(h), o[0]], e).slice(0, -1)];
    for (let go = true; go && q.length > 3;) { go = false; const N = q.length; let bi = -1, bv = 0; for (let i = 0; i < N; i++) { const a = q[(i + N - 1) % N], b = q[i], d = q[(i + 1) % N], g = inner(a, b, d), l = hyp(d[0] - b[0], d[1] - b[1]); const v = g > 149 ? g : l < L * .075 ? 100 - l : 0; if (v > bv) { bv = v; bi = i; } } if (bi >= 0) { const N2 = (bi + 1) % N; if (bv <= 100) { q[N2] = [(q[bi][0] + q[N2][0]) / 2, (q[bi][1] + q[N2][1]) / 2]; } q.splice(bi, 1); go = true; } }
    const cl = classify(q); if (cl && cl.n > 6 && cl.k !== 'krakel') return { type: 'kreis', p: ring, x: c[0], y: c[1], L }; if (!cl) return { type: 'strich', p: rdp(raw, 7), L }; const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2, far = Math.max(...ring.map(a => hyp(a[0] - mx, a[1] - my))) || 1; return { type: 'form', L, ...cl, p: ring, g: Math.max(.6, Math.min(1.65, diag / 130)), art: ring.filter((_, i) => i % 2 === 0).map(a => [Math.round((a[0] - mx) / far * 50), Math.round((a[1] - my) / far * 50)]) };
  }
  // Schöne Formen werden geradegezogen
  function ideal(c) { const p = c.p, n = p.length, o = center(p); if (c.k === 'gleich' || c.k === 'quadrat') { const r = p.reduce((s, a) => s + hyp(a[0] - o[0], a[1] - o[1]), 0) / n, d = Math.sign(ori(p[0], p[1], p[2])) || 1, a0 = Math.atan2(p[0][1] - o[1], p[0][0] - o[0]); return p.map((_, i) => [o[0] + Math.cos(a0 + d * i * 6.2832 / n) * r, o[1] + Math.sin(a0 + d * i * 6.2832 / n) * r]); } if (c.k === 'rechteck') { const a = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), u = [Math.cos(a), Math.sin(a)], w = (hyp(p[1][0] - p[0][0], p[1][1] - p[0][1]) + hyp(p[2][0] - p[3][0], p[2][1] - p[3][1])) / 4, h = (hyp(p[2][0] - p[1][0], p[2][1] - p[1][1]) + hyp(p[3][0] - p[0][0], p[3][1] - p[0][1])) / 4; return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [o[0] + u[0] * x - u[1] * y, o[1] + u[1] * x + u[0] * y]); } return p; }

  /* Was würde dieser Strich bewirken? */
  function aim(M, raw, turm = 0) {
    const c = recognize(raw); if (!c) return null; const plan = M.state === 'plan', free = on(M, 'inf');
    if (c.type === 'strich') { const hit = M.foes.filter(e => c.p.some((a, i) => i && segd(e.x, e.y, c.p[i - 1], a) < e.r + 5)); c.trap = hit; c.cost = free ? 0 : 10; c.ok = M.ink >= c.cost; return c; }
    const p = c.p; c.trap = M.foes.filter(e => inside(p, e.x, e.y)); c.holes = plan ? [] : M.holes.filter(h => !h.tape && inside(p, h.x, h.y)); c.cons = M.con.filter(o => inside(p, o.x, o.y)); c.figs = M.figs.filter(f => inside(p, f.x, f.y)); const eff = c.trap.length + c.holes.length + c.cons.length;
    if (c.type === 'form') { c.k = roleOf(c); c.turm = turm; c.cost = price(M, turm, c.g); c.up = c.figs.sort((a, b) => level(b) - level(a))[0]; c.full = !c.up && used(M) >= cap(M); c.ok = M.ink >= c.cost && (!c.full || eff > 0); c.birth = !c.full; }
    else { c.select = !eff && c.figs.length > 0; c.cost = c.select || !eff || free ? 0 : 8; c.ok = c.select || eff > 0 && M.ink >= c.cost; }
    return c;
  }
  const SHAPE = { kampf: 3, schild: 4, schuss: 5 }, poly = k => k === 'herz' ? Array.from({ length: 10 }, (_, i) => { const a = i * .6283, q = i % 2 ? 24 : 50; return [Math.sin(a) * q, -Math.cos(a) * q]; }) : Array.from({ length: SHAPE[k] }, (_, i) => { const a = (i + (k === 'schild' ? .5 : 0)) * 6.2832 / SHAPE[k]; return [Math.sin(a) * 50, -Math.cos(a) * 50]; });
  function stats(M, f, heal = 1) {
    const c = f.c, L = level(f), g = f.g || 1, b = (1 + .1 * (L - 1)) * (L >= 22 ? 2 : 1) * g ** 1.1, old = f.max || 0; f.L = L; f.k = ROLES.reduce((a, k) => c[k] > c[a] || c[k] === c[a] && k === f.k ? k : a, f.k || ROLES[0]); f.p = f.arts && f.arts[f.k] || poly(f.k); f.r = Math.min(46, (20 + Math.sqrt(L) * 4.4) * g ** .45); f.z = f.r / 50; f.p = f.p.map(a => [a[0] * f.z, a[1] * f.z]); const st = 1.2 ** (f.star || 0), T = f.turm ? 1.25 * (M.ax.turm ? 1.35 : 1) : 1, all = b * st * T * (1 + .25 * (M.ax.spitz || 0));
    f.max = (68 * c.kampf + 150 * c.schild * (M.ax.vier ? 1.7 : 1) + 58 * c.schuss + 66 * c.herz) * b * st * (f.turm ? 1.5 : 1); f.hau = (14 * c.kampf * (M.ax.pyth ? 1.5 : 1) + 7 * c.schild + 3 * c.schuss + 4 * c.herz) * all; f.pfeil = 17 * c.schuss * all; f.heil = 7 * c.herz * b * st; f.weit = 165 * (f.turm ? 1.4 * (M.ax.turm ? 1.35 : 1) : 1); f.nah = f.turm ? 100 * (M.ax.turm ? 1.35 : 1) : 6; f.hp = old ? Math.min(f.max, (f.hp / old + heal) * f.max) : f.max; return f;
  }
  function make(M, k, x, y, turm = 0, src = null) { const f = { id: M.id++, name: NAMES[M.id * 5 % NAMES.length], g: src ? src.g : 1, arts: src ? { [k]: src.art } : {}, c: { kampf: 0, schild: 0, schuss: 0, herz: 0 }, k, x, y, px: x, py: y, turm, goal: 0, tgt: 0, tgw: 0, join: 0, cd: .5, cb: .5, ch: 1, cw: 3, cz: 1, age: 0, dir: 0 }; f.c[k] = 1; stats(M, f); M.figs.push(f); return f; }
  // Die beste Figur der Partie wird am Ende in die Galerie geklebt
  function note(M, f) { const v = f.L * 10 + (f.kills || 0); if (v > (M.star ? M.star.v : 0)) M.star = { v, name: f.name, c: { ...f.c }, k: f.k, g: f.g, arts: f.arts, L: f.L, kills: f.kills || 0, turm: f.turm }; }
  // Eine Stufe dazu: gleiche Regel fürs Darüberzeichnen und fürs Zusammenziehen
  function grow(M, f, c, src) { const l0 = f.L; f.g = ((f.g || 1) * l0 + src.g * src.L) / (l0 + src.L); f.arts = { ...src.arts, ...f.arts }; for (const k of ROLES) f.c[k] += c[k] || 0; if (M.ax.leim) f.c[f.k]++; stats(M, f, .4); f.age = Math.max(f.age, .46); f.pop = M.t; M.stat.fuse++; M.stat.top = Math.max(M.stat.top || 1, f.L); M.score += f.L * 6; const perk = Object.keys(PERK).map(Number).filter(p => p > l0 && p <= f.L).pop(); M.fx.push({ k: 'fuse', id: f.id, x: f.x, y: f.y, L: f.L, perk: perk ? PERK[perk] : '', tier: tier(f.L) > tier(l0) ? TIERS[tier(f.L)][1] : '' }); note(M, f); }
  function seal(M, h) { h.tape = 1; let n = 0; for (const w of M.words) if (w.h === h.id) { n += w.left.length; w.left = []; } M.loose = M.loose.filter(o => o.h !== h.id || !++n); M.score += 40 + n * 10; M.stat.tape = (M.stat.tape || 0) + 1; M.fx.push({ k: 'tape', x: h.x, y: h.y, n, worm: h.worm > 0 }); const g = (h.worm > 0 ? 14 : 0) + (M.ax.kleber ? 18 : 0); if (g) dot(M, h.x, h.y, g); h.worm = 0;  chain(M); }
  function commit(M, raw, turm = 0) {
    const c = aim(M, raw, turm); if (!c || !c.ok) return c; M.ink -= c.cost; if (c.type === 'strich') { slash(M, c); return c; } if (c.select) return c;
    const p = c.p, [x, y] = c.type === 'kreis' ? [c.x, c.y] : center(p), n = 4, q = .8;
    // Ein ganzes Wort in einem Strich: durchgestrichen, doppelter Schaden
    const ids = [...new Set(c.trap.map(e => e.w).filter(Boolean))]; let hits = 0; const full = new Set(); for (const id of ids) { const l = crew(M, id), W0 = M.words.find(o => o.id === id); if (l.length > 1 && !W0.left.length && l.every(e => c.trap.includes(e))) { if (W0.m === 'HERZ') M.hp = Math.min(M.max, M.hp + 1.5); l.forEach(e => full.add(e)); M.score += l.length * 20; M.hp = Math.min(M.max, M.hp + .5); M.stat.word++; M.fx.push({ k: 'strike', t: W0.t, x, y }); } } for (const id of ids) split(M, id, 1.1);
    for (const e of c.trap) { hits++; harm(M, e, (34 + 13 * n) * (.7 + .6 * q) * (M.ax.kessel ? 1.6 : 1) * (M.pen === 'rot' ? 1.5 : 1) * (FOE[e.k].boss ? 1.3 : 1) * (full.has(e) ? 2 : 1), 'crush'); } if (hits > 1) M.score += hits * hits * 5; M.stat.crush += hits; M.stat.best = Math.max(M.stat.best, hits);
    for (const h of c.holes) seal(M, h);
    for (const o of c.cons) { M.con.splice(M.con.indexOf(o), 1); invoke(M, o.k, o.x, o.y); }
    M.fx.push({ k: 'close', p, hits, q, x, y, circle: c.type === 'kreis' }); if (!c.birth) return c;
    M.stat.born++; M.stat[c.k] = 1; if (c.up) { grow(M, c.up, { [c.k]: 1 }, { g: c.g, L: 1, arts: { [c.k]: c.art } }); c.f = c.up; } else { const f = c.f = make(M, c.k, x, y, turm, c); if (M.pen === 'glitzer' && M.stat.born % 4 === 0) { f.c[c.k]++; stats(M, f); } if (turm) M.stat.turm = (M.stat.turm || 0) + 1; f.from = c.g * 1.5; note(M, f); if (M.ax.spiegel && M.stat.born % 3 === 0) make(M, c.k, x + 40, y, turm, c).free = 1; M.fx.push({ k: 'born', id: f.id, x, y, f: f.k, turm }); }
    if (M.ax.knall) for (const e of [...M.foes]) { const d = hyp(e.x - x, e.y - y) || 1; if (d < 100) { const s = FOE[e.k].boss ? 30 : 190; e.kx += (e.x - x) / d * s; e.ky += (e.y - y) / d * s; harm(M, e, 7); } }
    return c;
  }
  /* Offener Strich: Er trifft alles auf der Linie, zerreißt Wörter und bleibt als Mauer stehen */
  function slash(M, c) {
    const l = c.trap; M.stat.slash += l.length ? 1 : 0; for (const id of new Set(l.map(e => e.w).filter(Boolean))) split(M, id, 1); for (const e of l) { e.stun = Math.max(e.stun, M.t + (FOE[e.k].boss ? .2 : .6)); harm(M, e, (20 + M.wave * 4) * (M.ax.kessel ? 1.6 : 1) * (M.pen === 'rot' ? 1.5 : 1), 'slash'); }
    const mk = M.pen === 'marker' ? 2 : 1, hp = (70 + M.wave * 16) * mk; M.walls.push({ id: M.id++, p: c.p, hp, max: hp, d: 20 * mk }); if (M.walls.length > 4) M.walls.shift(); M.fx.push({ k: 'slash', p: c.p, n: l.length });
  }
  /* ---------- Befehle ---------- */
  const pick = (M, ids) => M.figs.filter(f => ids.includes(f.id));
  // Aufstellung: Nahkämpfer vorn, Schützen dahinter, vorn ist vom Urpunkt weg
  function order(M, ids, x, y) {
    const l = pick(M, ids).filter(f => !f.turm || M.state === 'plan').sort((a, b) => (a.k === 'schuss' || a.k === 'herz') - (b.k === 'schuss' || b.k === 'herz') || b.max - a.max); if (!l.length) return false; let dx = x - M.W / 2, dy = y - M.H / 2; const d = hyp(dx, dy) || 1; dx /= d; dy /= d; const row = Math.max(1, Math.ceil(Math.sqrt(l.length) * 1.25)), rows = Math.ceil(l.length / row);
    l.forEach((f, i) => { const r = i / row | 0, n = Math.min(row, l.length - r * row), u = (i % row - (n - 1) / 2) * 54, v = ((rows - 1) / 2 - r) * 50; f.px = Math.max(f.r, Math.min(M.W - f.r, x + dx * v - dy * u)); f.py = Math.max(f.r, Math.min(M.H - f.r, y + dy * v + dx * u)); f.goal = 1; f.gt = 0; f.tgt = f.tgw = f.join = 0; }); M.stat.order++; return true;
  }
  const attack = (M, ids, e) => { for (const f of pick(M, ids)) { f.tgt = e.id; f.tgw = e.w0 || 0; f.goal = f.join = 0; } M.stat.order++; };
  const canJoin = (a, b) => a !== b && a.L + b.L <= MAXL;
  // Jeder mit jedem: alle laufen zum Ziel und verschmelzen dort
  function join(M, ids, id2) { const b = M.figs.find(f => f.id === id2); if (!b) return 0; b.join = 0; let n = 0; for (const a of pick(M, ids)) if (canJoin(a, b)) { a.join = id2; a.goal = a.tgt = a.tgw = 0; n++; } return n; }
  function fuse(M, a, b) { M.figs = M.figs.filter(f => f !== a); for (const f of M.figs) if (f.join === a.id) f.join = b.id; b.kills = Math.max(a.kills || 0, b.kills || 0); b.star = Math.max(a.star || 0, b.star || 0); b.free = a.free && b.free; M.fx.push({ k: 'melt', a: a.id, b: b.id }); grow(M, b, a.c, a); }
  function setTurm(M, ids, v) { let n = 0; for (const f of pick(M, ids)) if (!!f.turm !== !!v) { if (v && M.state !== 'plan') { if (M.ink < 10) continue; M.ink -= 10; } f.turm = v ? 1 : 0; f.px = f.x; f.py = f.y; f.goal = 0; stats(M, f, 0); f.pop = M.t; n++; if (v) M.stat.turm = (M.stat.turm || 0) + 1; M.fx.push({ k: 'umbau', x: f.x, y: f.y, v }); } return n; }
  function erase(M, ids) { let n = 0; for (const f of pick(M, ids)) { n += f.free ? 0 : 10; M.fx.push({ k: 'fade', x: f.x, y: f.y, f: f.k, r: f.r }); } M.figs = M.figs.filter(f => !ids.includes(f.id)); if (n) dot(M, M.W / 2, M.H / 2, n); }
  function invoke(M, k, x, y) {
    M.fx.push({ k: 'const', c: k, x, y }); M.stat.con = (M.stat.con || 0) + 1; M.score += 31;
    if (k === 'pi') M.eff.pi = M.t + 14; if (k === 'i') M.eff.i = M.t + 10; if (k === 'inf') M.eff.inf = M.t + 14; if (k === 'phi') { M.eff.phi = M.t + 16; for (const f of M.figs) f.hp = f.max; }
    if (k === 'e') { const f = [...M.figs].sort((a, b) => b.L - a.L)[0]; for (let i = 0; i < 3; i++) { const o = make(M, f ? f.k : 'kampf', (f ? f.x : x) + Math.cos(i * 2.1) * 44, (f ? f.y : y) + Math.sin(i * 2.1) * 44); o.free = 1; o.c[o.k] = Math.max(1, f ? Math.ceil(f.L / 3) : 1); stats(M, o); } }
    if (k === 'sum') { dot(M, x, y, 999); for (const f of M.figs) f.hp = Math.min(f.max, f.hp + f.max * .5); }
    if (k === 'zero') for (const e of [...M.foes]) { const d = hyp(e.x - x, e.y - y); if (d < 250) { if (e.w) split(M, e.w, 1); e.kx += (x - e.x) * 3; e.ky += (y - e.y) * 3; harm(M, e, 70 + M.wave * 16, 'crush'); } }
    if (k === 'a42') Object.keys(CONST).filter(c => c !== 'a42').sort(() => Math.random() - .5).slice(0, 2).forEach(c => invoke(M, c, x, y));
  }
  const digit = (M, i) => { const a = M.t * 1.9 + i * 1.0472, q = 92 + Math.sin(M.t * 1.3) * 22; return [M.W / 2 + Math.cos(a) * q, M.H / 2 + Math.sin(a) * q]; };

  /* ---------- Dinge auf dem Heft: ziehen und loslassen schnipst sie ---------- */
  const ITEM = { kugel: ['Papierkugel', 15], fass: ['Tintenfass', 16], spitzer: ['Anspitzer', 21] };
  function thing(M, rnd = Math.random, k) { const ks = ['kugel', 'kugel', ...(M.wave > 2 ? ['fass'] : []), ...(M.wave > 3 ? ['spitzer'] : [])]; k = k || (M.wave === 3 && !M.items.length ? 'fass' : M.wave === 4 && !M.items.length ? 'spitzer' : ks[rnd() * ks.length | 0]); for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, q = 95 + rnd() * 130, x = M.W / 2 + Math.cos(a) * q, y = M.H / 2 + Math.sin(a) * q; if (M.items.some(o => hyp(o.x - x, o.y - y) < 60) || M.figs.some(o => hyp(o.x - x, o.y - y) < o.r + 30)) continue; const o = { id: M.id++, k, x, y, vx: 0, vy: 0, r: ITEM[k][1], a: 0, age: 0, n: 0, hits: [] }; M.items.push(o); M.fx.push({ k: 'thing', id: o.id, i: k, x, y }); return o; } }
  function flick(M, id, tx, ty) { const o = M.items.find(o => o.id === id); if (!o) return false; const dx = tx - o.x, dy = ty - o.y, d = hyp(dx, dy); if (d < 12) return false; const v = Math.min(720, d * 4.2) * (o.k === 'spitzer' ? .62 : 1); o.vx = dx / d * v; o.vy = dy / d * v; o.hits = []; M.stat.flick = (M.stat.flick || 0) + 1; M.fx.push({ k: 'flick', x: o.x, y: o.y, v }); return true; }
  // Bewegt ein Ding: prallt an Rand, Mauern, Türmen und Urpunkt ab. Auch für die Vorschau benutzt
  function glide(M, o, dt) {
    const k = Math.exp(-dt * (o.k === 'spitzer' ? 2.6 : 1.15)); o.vx *= k; o.vy *= k; const ax = o.x, ay = o.y; o.x += o.vx * dt; o.y += o.vy * dt; let hit = 0; if (o.x < o.r || o.x > M.W - o.r) { o.vx *= -.85; o.x = Math.max(o.r, Math.min(M.W - o.r, o.x)); hit = 1; } if (o.y < o.r || o.y > M.H - o.r) { o.vy *= -.85; o.y = Math.max(o.r, Math.min(M.H - o.r, o.y)); hit = 1; }
    const off = (cx, cy, q, boost) => { const dx = o.x - cx, dy = o.y - cy, d = hyp(dx, dy) || 1; if (d < q + o.r) { const nx = dx / d, ny = dy / d, p = o.vx * nx + o.vy * ny; o.x = cx + nx * (q + o.r + .5); o.y = cy + ny * (q + o.r + .5); if (p < 0) { o.vx = (o.vx - 2 * p * nx) * boost; o.vy = (o.vy - 2 * p * ny) * boost; hit = 2; } } };
    off(M.W / 2, M.H / 2, 24, .9); for (const f of M.figs) if (f.turm) off(f.x, f.y, f.r * .9, 1.12);
    for (const w of M.walls) for (let i = 1; i < w.p.length; i++) { const a = w.p[i - 1], b = w.p[i]; if (segd(o.x, o.y, a, b) < o.r + 3 && segd(o.x, o.y, a, b) < segd(ax, ay, a, b)) { let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = hyp(nx, ny) || 1; nx /= l; ny /= l; const p = o.vx * nx + o.vy * ny; o.vx = (o.vx - 2 * p * nx) * .95; o.vy = (o.vy - 2 * p * ny) * .95; o.x = ax; o.y = ay; hit = 3; } } return hit;
  }
  function course(M, id, tx, ty) { const q = M.items.find(o => o.id === id); if (!q) return []; const d = hyp(tx - q.x, ty - q.y) || 1, v = Math.min(720, d * 4.2) * (q.k === 'spitzer' ? .62 : 1), o = { ...q, vx: (tx - q.x) / d * v, vy: (ty - q.y) / d * v }, out = []; for (let i = 0; i < 80 && hyp(o.vx, o.vy) > 25; i++) { glide(M, o, 1 / 40); if (i % 4 === 0) out.push([o.x, o.y]); if (o.k === 'kugel' && M.holes.some(h => !h.tape && hyp(h.x - o.x, h.y - o.y) < h.r)) break; } return out; }
  function splash(M, o) { M.items.splice(M.items.indexOf(o), 1); M.pud.push({ id: o.id, x: o.x, y: o.y, r: 84, t: 17, t0: 17 }); M.fx.push({ k: 'splash', x: o.x, y: o.y }); for (const e of [...M.foes]) if (hyp(e.x - o.x, e.y - o.y) < 84) { if (e.w) split(M, e.w, .8); harm(M, e, 26 + M.wave * 9, 'crush'); } }
  function things(M, dt) {
    if (M.state === 'play' && M.wave > 1) { M.itT -= dt; if (M.itT <= 0) { M.itT = 12; if (M.items.length < 4) thing(M); } }
    for (const o of [...M.items]) {
      o.age += dt; const v = hyp(o.vx, o.vy); if (v > 6) { const hit = glide(M, o, dt); o.a += v * dt / o.r; if (hit && v > 70) M.fx.push({ k: 'pong', x: o.x, y: o.y, turm: hit === 2 }); if (hit && o.k === 'fass' && v > 110) { splash(M, o); continue; }
        for (const q of M.items) if (q !== o && hyp(q.x - o.x, q.y - o.y) < q.r + o.r && v > 60) { const d = hyp(q.x - o.x, q.y - o.y) || 1, nx = (q.x - o.x) / d, ny = (q.y - o.y) / d; q.vx = nx * v * .9; q.vy = ny * v * .9; q.hits = []; o.vx -= nx * v * .8; o.vy -= ny * v * .8; o.x -= nx * 3; o.y -= ny * 3; M.fx.push({ k: 'pong', x: o.x, y: o.y }); if (q.k === 'fass') splash(M, q); break; }
        if (o.k === 'kugel' && M.state === 'play') { const h = M.holes.find(h => !h.tape && hyp(h.x - o.x, h.y - o.y) < h.r); if (h) { M.items.splice(M.items.indexOf(o), 1); M.fx.push({ k: 'golf', x: h.x, y: h.y }); seal(M, h); continue; } } } else { o.vx = o.vy = 0; }
      if (M.state !== 'play') continue; for (const e of [...M.foes]) { if (e.age < .3 || hyp(e.x - o.x, e.y - o.y) > e.r + o.r) continue; const F = FOE[e.k];
        if (o.k === 'spitzer') { if (e.w) split(M, e.w, .4); harm(M, e, (F.boss ? 160 : 190) * (1 + M.wave * .5) * dt, 'crush'); M.shred = (M.shred || 0) - dt; if (M.shred <= 0) { M.shred = .12; M.fx.push({ k: 'shred', x: o.x, y: o.y }); } if (e.hp <= 0 && ++o.n >= 9) { M.items.splice(M.items.indexOf(o), 1); M.fx.push({ k: 'full', x: o.x, y: o.y }); break; } }
        else if (v > 60 && !o.hits.includes(e.id)) { o.hits.push(e.id); if (o.k === 'fass') { splash(M, o); break; } if (e.w) split(M, e.w, .8); const d = v || 1, s = F.boss ? 20 : v * .55; e.kx += o.vx / d * s; e.ky += o.vy / d * s; harm(M, e, v * .11 * (1 + M.wave * .42), 'crush'); o.vx *= .93; o.vy *= .93; M.fx.push({ k: 'pong', x: o.x, y: o.y }); } }
    }
    for (const p of M.pud) { p.t -= dt; for (const e of M.foes) if (hyp(e.x - p.x, e.y - p.y) < p.r) e.slow = Math.max(e.slow, M.t + .2); for (const f of M.figs) if (hyp(f.x - p.x, f.y - p.y) < p.r) f.hp = Math.min(f.max, f.hp + f.max * .03 * dt); } M.pud = M.pud.filter(p => p.t > 0);
  }
  /* ---------- Superkraft: Leuchtet eine Figur, genügt ein Tipp ---------- */
  function sup(M, id) {
    const f = M.figs.find(f => f.id === id); if (!f || !(f.rage >= 1) || M.state !== 'play') return false; f.rage = 0; f.pop = M.t; M.stat.sup = (M.stat.sup || 0) + 1; const l = q => M.foes.filter(e => e.age > .3 && hyp(e.x - f.x, e.y - f.y) < q + e.r), pow = 40 * f.L * (1 + .1 * f.L) * (f.g || 1);
    if (f.k === 'kampf') for (const e of l(165)) { if (e.w) split(M, e.w, .8); push(e, f, 260); harm(M, e, pow * 1.5, 'crush', f); }
    if (f.k === 'schild') { for (const o of M.figs) if (hyp(o.x - f.x, o.y - f.y) < 185) o.sh = M.t + 5.5; for (const e of l(165)) { push(e, f, 300); e.stun = Math.max(e.stun, M.t + 1.3); } }
    if (f.k === 'schuss') { const t = l(430).sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y)).slice(0, 9); for (const e of t) { M.fx.push({ k: 'rain', x: e.x, y: e.y }); harm(M, e, pow * 1.7, 'crush', f); } }
    if (f.k === 'herz') { for (const o of M.figs) { o.hp = Math.min(o.max, o.hp + o.max * .6); if (o !== f) o.rage = Math.min(1, (o.rage || 0) + .3); } M.hp = Math.min(M.max, M.hp + .5); }
    M.fx.push({ k: 'super', id: f.id, x: f.x, y: f.y, f: f.k }); return true;
  }
  const angd = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const wet = (M, x, y) => { if (M.tw.k !== 'fluss') return false; const dx = x - M.W / 2, dy = y - M.H / 2; return Math.abs(hyp(dx, dy) - RIV) < 25 && !M.tw.b.some(b => angd(b, Math.atan2(dy, dx)) < .25); };
  // Am Tintenfluss führt der Weg zum Urpunkt über die nächste Brücke
  function way(M, x, y) { const cx = M.W / 2, cy = M.H / 2; if (M.tw.k !== 'fluss') return [cx, cy]; const dx = x - cx, dy = y - cy, d = hyp(dx, dy), a = Math.atan2(dy, dx); if (d < RIV + 5) return [cx, cy]; const b = [...M.tw.b].sort((p, q) => angd(p, a) - angd(q, a))[0]; if (angd(a, b) < .13) return [cx, cy]; const near = d < RIV + 75, q = near && angd(a, b) > .5 ? a + Math.sign(Math.sin(b - a)) * .35 : b; return [cx + Math.cos(q) * (RIV + 52), cy + Math.sin(q) * (RIV + 52)]; }
  function twist(M, dt) {
    const w = M.tw; if (!w.k || w.k === 'fluss' || w.k === 'nacht') return false; w.t -= dt;
    if (w.k === 'lehrer') { if (w.t <= 0) { if (!w.ph) { w.ph = 'warn'; w.t = 1.7; } else if (w.ph === 'warn') { w.ph = 'da'; w.t = 3; w.c = 0; } else { w.ph = ''; w.t = 10 + Math.random() * 5; } M.fx.push({ k: 'lehrer', ph: w.ph }); } return w.ph === 'da'; }
    if (w.k === 'gummi') { if (w.t <= 0) { if (!w.ph) { w.ph = 'warn'; w.t = 2.6; w.v = Math.random() < .5; const s = (Math.random() < .5 ? -1 : 1) * (95 + Math.random() * 190); w.at = (w.v ? M.W : M.H) / 2 + s; w.s = Math.random() < .5 ? 1 : -1; w.hit = []; } else if (w.ph === 'warn') { w.ph = 'da'; w.t = 1.9; } else { w.ph = ''; w.t = 9 + Math.random() * 5; } M.fx.push({ k: 'gummi', ph: w.ph }); }
      if (w.ph === 'da') { const L = w.v ? M.H : M.W, q = 1 - w.t / 1.9, p = (w.s > 0 ? q : 1 - q) * (L + 160) - 80; w.p = p; const inn = (x, y) => Math.abs((w.v ? x : y) - w.at) < 52 && Math.abs((w.v ? y : x) - p) < 62; for (const e of [...M.foes]) if (!w.hit.includes(e.id) && inn(e.x, e.y)) { w.hit.push(e.id); harm(M, e, 60 + M.wave * 22, 'crush'); e.stun = M.t + .8; } for (const f of M.figs) if (!w.hit.includes(f.id) && inn(f.x, f.y)) { w.hit.push(f.id); if (!safe(M, f)) f.hp -= f.max * .35; f.hit = M.t; } M.walls = M.walls.filter(o => !o.p.some(a => inn(...a))); } }
    if (w.k === 'wind') { if (w.t <= 0) { if (!w.ph) { w.ph = 'warn'; w.t = 1.3; w.a = Math.random() * 6.283; } else if (w.ph === 'warn') { w.ph = 'da'; w.t = 2.6; } else { w.ph = ''; w.t = 8 + Math.random() * 5; } M.fx.push({ k: 'wind', ph: w.ph }); } if (w.ph === 'da') { const x = Math.cos(w.a) * 58 * dt, y = Math.sin(w.a) * 58 * dt; for (const o of [...M.foes, ...M.words]) { o.x += x; o.y += y; } for (const f of M.figs) if (!f.turm) { f.x += x; f.y += y; bound(M, f); } } }
    return false;
  }
  function caught(M) { const w = M.tw; if (w.k !== 'lehrer' || w.ph !== 'da') return false; if (!w.c) { w.c = 1; M.ink = Math.max(0, M.ink - 25); M.fx.push({ k: 'caught' }); } return true; }

  /* ---------- Ein Zeitschritt ---------- */
  function step(M, dt = TICK) {
    const cx = M.W / 2, cy = M.H / 2; if (M.state === 'plan') { M.t += dt; things(M, dt); for (const h of M.holes) { h.age += dt; h.worm = Math.max(0, h.worm - dt); } for (const f of [...M.figs]) if (M.figs.includes(f)) fig(M, f, dt); return; }
    if (M.state !== 'play') return; if (twist(M, dt)) return; M.t += dt; if (!M.duel && M.wave > 2 && M.wave % 5 && (M.wt -= dt) <= 0) { M.wt = 27; const h = M.holes.filter(h => !h.tape); if (h.length && !M.foes.some(e => e.k === 'wurmi')) { const o = h[Math.random() * h.length | 0], e = foe(M, 'wurmi', '~', o.x, o.y); e.trail = []; M.fx.push({ k: 'wurm', id: e.id, x: o.x, y: o.y }); } } M.ink = Math.min(inkMax(M), M.ink + 2.8 * (1 + .4 * (M.ax.punkte || 0)) * dt); for (const w of M.walls) w.hp -= w.max / w.d * dt; M.walls = M.walls.filter(w => w.hp > 0);
    for (const h of M.holes) { h.age += dt; h.worm = Math.max(0, h.worm - dt); } const open = M.holes.filter(h => !h.tape && h.age > 1 && !M.words.some(w => w.h === h.id && w.left.length));
    if (!M.duel && M.queue.length && !M.holes.some(h => !h.tape)) { M.biteT = (M.biteT ?? TAPE) - dt; if (M.biteT <= 0) { M.biteT = TAPE; hole(M); } }
    M.queue.sort((a, b) => a.t - b.t); const qi = open.length ? M.queue.findIndex(q => q.t <= M.t && (open.some(h => h.id === q.h) || !M.holes.some(h => h.id === q.h && !h.tape))) : -1; if (qi >= 0) { const [q] = M.queue.splice(qi, 1), h = open.find(h => h.id === q.h) || open[Math.random() * open.length | 0]; if (q.word) { const w = word(M, q.word, h.x, h.y, h); w.pow = q.pow || 1; } else { const e = foe(M, q.k, q.k === 'gross' ? 'A' : 'ß', h.x, h.y); M.fx.push({ k: 'boss', id: e.id, n: FOE[q.k].n }); } }
    for (const o of [...M.loose]) if (o.t <= M.t) { M.loose.splice(M.loose.indexOf(o), 1); emit(M, null, o.c, 0, o.x, o.y); }
    for (const w of [...M.words]) {
      w.a += dt; if (w.left.length) { w.te -= dt; if (w.te <= 0) { w.te = w.t.length > 12 ? .2 : .32; const [c, i] = w.left.shift(); emit(M, w, c, i, w.hx, w.hy); M.fx.push({ k: 'crawl', x: w.hx, y: w.hy }); } continue; }
      const l = crew(M, w.id), [qx, qy] = way(M, w.x, w.y), dx = qx - w.x, dy = qy - w.y, d = hyp(dx, dy) || 1; if (l.length < 2 || hyp(cx - w.x, cy - w.y) < 92) { split(M, w.id, 0); continue; } w.z = w.m === 'SCHLAF' && w.a % 4.4 > 2.2; if (w.z) continue;
      const v = (l.some(e => e.blk > M.t - .12) ? 0 : l.some(e => e.wind) ? 8 : 33 + M.wave * 1.1) * (w.m === 'TURBO' ? 2 : w.m === 'ZWERG' ? 1.4 : 1) * (M.sprint ? 1.2 : 1) * (l.some(e => e.slow > M.t) ? .5 : 1); w.x += dx / d * v * dt; w.y += dy / d * v * dt;
      if (w.m === 'DIEB' && M.ink > 0) { M.ink = Math.max(0, M.ink - 5 * dt); w.st = (w.st || 0) - dt; if (w.st <= 0) { w.st = 1.4; M.fx.push({ k: 'steal', x: w.x, y: w.y }); } }
    }
    for (const b of [...M.booms]) { b.t -= dt; if (b.t <= 0) { M.booms.splice(M.booms.indexOf(b), 1); M.fx.push({ k: 'boom', x: b.x, y: b.y }); for (const e of [...M.foes]) if (hyp(e.x - b.x, e.y - b.y) < 125) harm(M, e, 60 + M.wave * 14, 'crush'); for (const f of M.figs) if (hyp(f.x - b.x, f.y - b.y) < 105 && !safe(M, f)) { f.hp -= f.max * .35; f.hit = M.t; } } }
    M.conT -= dt; if (M.conT <= 0) { M.conT = (17 + Math.random() * 7) / (M.ax.konst ? 2 : 1); if (M.con.length < 3) { const ks = Object.keys(CONST), k = Math.random() < .07 ? 'a42' : ks[Math.random() * (ks.length - 1) | 0], a = Math.random() * 6.283, q = 110 + Math.random() * 190, o = { id: M.id++, k, x: Math.max(40, Math.min(M.W - 40, cx + Math.cos(a) * q)), y: Math.max(50, Math.min(M.H - 40, cy + Math.sin(a) * q)), t: 26, a, age: 0 }; M.con.push(o); M.fx.push({ k: 'conNew', id: o.id, x: o.x, y: o.y, c: k }); } }
    for (const o of [...M.con]) { o.age += dt; o.t -= dt; if (o.t <= 0) { M.con.splice(M.con.indexOf(o), 1); continue; } o.a += (Math.random() - .5) * 3 * dt; const v = 15, nx = o.x + Math.cos(o.a) * v * dt, ny = o.y + Math.sin(o.a) * v * dt; if (nx < 40 || ny < 50 || nx > M.W - 40 || ny > M.H - 40 || hyp(nx - cx, ny - cy) < 70) o.a += 1.6; else { o.x = nx; o.y = ny; } }
    if (on(M, 'pi')) { M.piT = (M.piT || 0) - dt; if (M.piT <= 0) { M.piT = .22; for (let i = 0; i < 6; i++) { const [x, y] = digit(M, i); for (const e of [...M.foes]) if (hyp(e.x - x, e.y - y) < e.r + 17) harm(M, e, 13 + M.wave * 2.5); } } }
    things(M, dt); if (M.duel) duelStep(M, dt); if (!M.duel && !M.sprint && !M.queue.length && M.wave > 1 && M.words.some(w => w.left.length)) { M.sprint = 1; M.fx.push({ k: 'sprint' }); }
    if (M.ax.thales) { M.th = (M.th || 0) - dt; if (M.th <= 0) { const e = near(M.foes, cx, cy, 170); if (e) { M.th = .8; shot(M, cx, cy, e, 14, 260); } } }
    for (const f of [...M.figs]) if (M.figs.includes(f)) fig(M, f, dt); for (const e of [...M.foes]) if (e.hp > 0) roll(M, e, dt, cx, cy);
    for (let i = 0; i < M.foes.length; i++) for (let j = i + 1; j < M.foes.length; j++) { const a = M.foes[i], b = M.foes[j]; if (a.w || b.w) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, m = (a.r + b.r) * .88; if (d < m) { const k = (m - d) * .12, wa = b.r / (a.r + b.r); a.x -= dx / d * k * wa; a.y -= dy / d * k * wa; b.x += dx / d * k * (1 - wa); b.y += dy / d * k * (1 - wa); } }
    for (const s of M.shots) {
      s.t -= dt; if (s.foe) { s.x += s.vx * dt; s.y += s.vy * dt; if (M.walls.some(w => w.p.some((a, i) => i && segd(s.x, s.y, w.p[i - 1], a) < 6))) { s.t = 0; M.fx.push({ k: 'blot', x: s.x, y: s.y }); continue; } const f = M.figs.find(f => hyp(f.x - s.x, f.y - s.y) < f.r + 4); if (f) { if (!safe(M, f)) f.hp -= s.d; f.hit = M.t; s.t = 0; M.fx.push({ k: 'blot', x: s.x, y: s.y }); } else if (hyp(cx - s.x, cy - s.y) < 20) { M.hp -= .5; s.t = 0; M.fx.push({ k: 'ouch', x: cx, y: cy }); } continue; } if (s.back && s.t < s.t0 / 2 && !s.ret) { s.ret = 1; s.hits = []; s.vx *= -1; s.vy *= -1; } s.x += s.vx * dt; s.y += s.vy * dt;
      for (const e of [...M.foes]) if (!s.hits.includes(e.id) && hyp(e.x - s.x, e.y - s.y) < e.r + 5) { s.hits.push(e.id); harm(M, e, s.d, 'shot', M.figs.find(f => f.id === s.f)); if (!s.back && !s.thru) { s.t = 0; break; } }
    } M.shots = M.shots.filter(s => s.t > 0);
    if (M.hp <= 0) { M.state = 'lost'; M.fx.push({ k: 'lost' }); } else if (!M.duel && !M.queue.length && !M.foes.some(e => e.k !== 'wurmi') && !M.words.length && !M.loose.length) { M.rest += dt; if (M.rest > 1) { M.line = []; M.shots = []; M.state = M.wave === M.last && !M.endless ? 'won' : 'pick'; M.score += (50 + M.wave * 10) * (M.path && M.path.hard ? 2 : 1); M.glitz++; if (M.path && M.path.hard) { const q = M.path.reward; if (q === 'platz') M.plus++; if (q === 'leben') M.hp = Math.min(M.max, M.hp + 3); if (q === 'glitzer') M.glitz += 4; if (q === 'satz') M.extra = 1; } M.fx.push({ k: 'clear' }); } }
  }
  const near = (l, x, y, r = 1e9) => { let b = null, m = r; for (const e of l) { const d = hyp(e.x - x, e.y - y) - e.r; if (d < m) { m = d; b = e; } } return b; };
  const shot = (M, x, y, e, d, v, o = {}) => { const a = e.a0 ?? Math.atan2(e.y - y, e.x - x); M.shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d, t: 1.1, t0: 1.1, hits: [], ...o }); };
  const strike = (f, M, e, d) => harm(M, e, d * (on(M, 'phi') ? 1.618 : 1), null, f), fire = (f, M, ...a) => { shot(M, ...a); M.shots[M.shots.length - 1].f = f.id; };
  function fig(M, f, dt) {
    const spd = KIND[f.k].spd * 1.25 * (f.g || 1) ** -.7 * (wet(M, f.x, f.y) ? .5 : 1); f.age += dt; for (const k of ['cd', 'cb', 'ch', 'cw', 'cz']) f[k] -= dt * (M.sprint ? 1.2 : 1); if (f.hp <= 0) { M.figs.splice(M.figs.indexOf(f), 1); M.fx.push({ k: 'fade', x: f.x, y: f.y, f: f.k, r: f.r }); return; } if (f.age < .45) return;
    if (M.ax.tinte && M.t - (f.hit || -9) > 3) f.hp = Math.min(f.max, f.hp + f.max * .03 * dt); const post = hyp(f.x - f.px, f.y - f.py), leash = f.turm ? 0 : 170, far = f.c.schuss ? f.weit : f.nah;
    const walk = (x, y, v) => { const d = hyp(x - f.x, y - f.y) || 1, k = Math.min(1, v * dt / d); f.x += (x - f.x) * k; f.y += (y - f.y) * k; f.dir = Math.atan2(y - f.y, x - f.x); f.mv = true; };
    if (f.join) { const o = M.figs.find(o => o.id === f.join); if (!o || !canJoin(f, o)) f.join = 0; else if (hyp(o.x - f.x, o.y - f.y) < (f.r + o.r) * .95) { fuse(M, f, o); return; } else { walk(o.x, o.y, spd * 1.5); return; } }
    // Befehl vor Eigensinn: Marsch, dann Angriffsziel, dann Posten mit Leine
    if (f.goal) { f.gt += dt; if (post < 12 || f.gt > 14) f.goal = 0; } let e = null, m = 1e9; const told = f.tgt || f.tgw;
    for (const o of M.foes) { if (o.ghost && o.w || o.age < .5) continue; const dF = hyp(o.x - f.x, o.y - f.y), mine = o.id === f.tgt || f.tgw && o.w0 === f.tgw; if (f.goal ? dF - o.r - f.r > far : f.turm ? dF - o.r - f.r > Math.max(f.nah, far) : told ? !mine : hyp(o.x - f.px, o.y - f.py) > leash + (far > 50 ? far * .8 : 20) + o.r) continue; const v = dF - (f.turm && mine ? 400 : 0) + (o.w ? 15 : 0); if (v < m) { m = v; e = o; } }
    if (told && !e && !M.foes.some(o => o.id === f.tgt || f.tgw && o.w0 === f.tgw)) f.tgt = f.tgw = 0;
    // Heilen und Meisterkräfte laufen von selbst
    const near2 = q => M.foes.filter(o => o.age > .4 && hyp(o.x - f.x, o.y - f.y) < q + o.r); if (f.heil && f.ch <= 0) { f.ch = 1; const q = f.turm ? 155 : 105; let n = 0; for (const o of M.figs) if (o.hp < o.max && hyp(o.x - f.x, o.y - f.y) < q) { o.hp = Math.min(o.max, o.hp + f.heil); n++; } if (n) { M.fx.push({ k: 'ring', x: f.x, y: f.y, r: q, c: 'heal' }); rage(M, f, .07); } } if (f.L >= 16) f.hp = Math.min(f.max, f.hp + f.max * .025 * dt);
    if (M.state === 'play' && f.L >= 7 && f.cw <= 0 && near2(112).length) { f.cw = 4.5; for (const o of near2(112)) { strike(f, M, o, f.L * 6); push(o, f, 150); } M.fx.push({ k: 'quake', x: f.x, y: f.y, r: 112 }); }
    if (M.state === 'play' && f.L >= 11 && f.cz <= 0) { const l = near2(230), o = l[Math.random() * l.length | 0]; if (o) { f.cz = .9; M.fx.push({ k: 'zap', x: f.x, y: f.y, x2: o.x, y2: o.y }); strike(f, M, o, f.L * 4); } }
    if (f.turm && f.c.schild && !(f.cs > M.t)) { f.cs = M.t + .7; const l = near2(105); for (const o of l) o.slow = M.t + 1; if (l.length) M.fx.push({ k: 'ring', x: f.x, y: f.y, r: 105, c: 'slow' }); }
    f.mv = false; if (f.goal) walk(f.px, f.py, spd * 1.3); if (!e) { if (!f.goal && post > 16 && !f.turm) walk(f.px, f.py, spd); spread(M, f); return; }
    const dx = e.x - f.x, dy = e.y - f.y, d = hyp(dx, dy) || 1, gap = d - e.r - f.r;
    // Reine Schützen und Heiler halten Abstand, alle anderen gehen ran
    const want = f.c.schuss && f.c.schuss >= f.c.kampf + f.c.schild ? f.weit * .85 : f.k === 'herz' && f.L === f.c.herz ? 60 : f.nah;
    if (!f.goal) { f.dir = Math.atan2(dy, dx); if (gap > want && !f.turm) { if (told || post < leash || hyp(e.x - f.px, e.y - f.py) < post) walk(e.x, e.y, spd); else walk(f.px, f.py, spd); } }
    if (f.pfeil && f.cb <= 0 && gap <= f.weit) { f.cb = .85; rage(M, f, .05); f.atk = M.t; const n = f.L >= 4 ? 3 : 1; for (let i = 0; i < n; i++) fire(f, M, f.x, f.y, { a0: f.dir + (i - (n - 1) / 2) * .2 }, f.pfeil / (n > 1 ? 1.9 : 1), 400, { t: f.weit / 330, w: 'arrow', thru: f.L >= 4 ? 1 : 0 }); }
    if (f.hau && f.cd <= 0 && gap <= f.nah + 2) { f.cd = .55; if (!f.pfeil) rage(M, f, .04); f.atk = M.t; if (f.turm) { if (f.c.kampf || !f.pfeil) fire(f, M, f.x, f.y, e, f.hau, 420, { t: .35, w: 'spike', thru: f.L >= 4 ? 1 : 0 }); } else { const l = f.L >= 4 ? near2(f.r + 28) : [e]; for (const o of l) strike(f, M, o, f.hau); M.fx.push({ k: 'hit', x: f.x + dx / d * f.r, y: f.y + dy / d * f.r }); if (f.c.schild) push(e, f, 45 + 12 * f.c.schild); } }
    spread(M, f);
  }
  const rage = (M, f, v) => { if (M.state !== 'play') return; const a = f.rage || 0; f.rage = Math.min(1, a + v); if (a < 1 && f.rage >= 1) M.fx.push({ k: 'ready', id: f.id }); };
  function spread(M, f) { if (f.turm && !f.join && !f.goal) return; for (const o of M.figs) if (o !== f && f.join !== o.id && o.join !== f.id) { const ax = f.x - o.x, ay = f.y - o.y, g = hyp(ax, ay) || 1, w = (f.r + o.r) * .8; if (g < w) { f.x += ax / g * (w - g) * .2; f.y += ay / g * (w - g) * .2; } } bound(M, f); }
  const push = (o, f, s) => { const d = hyp(o.x - f.x, o.y - f.y) || 1; if (FOE[o.k].boss) s *= .12; o.kx += (o.x - f.x) / d * s; o.ky += (o.y - f.y) / d * s; };
  const bound = (M, f) => { f.x = Math.max(f.r, Math.min(M.W - f.r, f.x)); f.y = Math.max(f.r, Math.min(M.H - f.r, f.y)); };
  /* Der Bücherwurm: klein klaut er Konstanten und frisst Mauern, als Boss zieht er immer engere Kreise */
  function crawl(M, e, dt, cx, cy) {
    const boss = e.k === 'wurm', T = e.trail = e.trail || [], sp = boss ? 15 : 8, l = T[0]; if (!l || hyp(l[0] - e.x, l[1] - e.y) > sp) { T.unshift([e.x, e.y]); if (T.length > (boss ? 15 : 8)) T.pop(); } let tx, ty;
    if (boss) { e.o = e.o ?? Math.atan2(e.y - cy, e.x - cx); e.q = (e.q ?? 330) - 7.5 * dt; e.o += (e.hp < e.max / 2 ? .5 : .34) * dt; if (e.q < 105) { tx = cx; ty = cy; } else { tx = cx + Math.cos(e.o + .35) * e.q; ty = cy + Math.sin(e.o + .35) * e.q; } if (e.cd <= 0) { e.cd = 7.5; const th = THEMES[Math.random() * THEMES.length | 0].w.filter(t => t.length < 7); word(M, th[Math.random() * th.length | 0], T[T.length - 1][0], T[T.length - 1][1]); M.fx.push({ k: 'spit', id: e.id }); } if (hyp(e.x - cx, e.y - cy) < 48) { M.hp -= 3; e.q = 300; e.kx = (e.x - cx) * 7; e.ky = (e.y - cy) * 7; M.fx.push({ k: 'ouch', x: cx, y: cy }); } e.wind += dt; if (e.wind > .7) for (const f of M.figs) if (hyp(f.x - e.x, f.y - e.y) < f.r + e.r + 5) { e.wind = 0; if (!safe(M, f)) f.hp -= 34 * (1 + M.wave * .08); f.hit = M.t; e.bit = M.t; M.fx.push({ k: 'bite', id: f.id }); } }
    else { const flee = e.age > 24 || e.hp < e.max * .3 || e.belly; let b = null, m = 1e9; const see = (x, y, o, z) => { const d = hyp(x - e.x, y - e.y) + z; if (d < m) { m = d; b = [x, y, o]; } }; if (flee) for (const h of M.holes) see(h.x, h.y, 'loch', h.tape ? 500 : 0); else { for (const o of M.con) see(o.x, o.y, o, 0); for (const w of M.walls) { const p = w.p[w.p.length >> 1]; see(p[0], p[1], w, 120); } }
      if (!b) { if (!e.tg || hyp(e.tg[0] - e.x, e.tg[1] - e.y) < 20) e.tg = [80 + Math.random() * (M.W - 160), 80 + Math.random() * (M.H - 160)]; b = [...e.tg, null]; } [tx, ty] = b; if (hyp(tx - e.x, ty - e.y) < 24) { if (b[2] === 'loch') { M.foes.splice(M.foes.indexOf(e), 1); M.fx.push({ k: 'weg', x: e.x, y: e.y, belly: e.belly || '' }); return; } if (b[2] && b[2].k) { M.con.splice(M.con.indexOf(b[2]), 1); e.belly = b[2].k; M.fx.push({ k: 'gulp', id: e.id, x: e.x, y: e.y, c: b[2].k }); } else if (b[2]) { b[2].hp -= 60 * dt; b[2].hit = M.t; return; } } }
    const v = e.spd * (e.slow > M.t ? .5 : 1), a = Math.atan2(ty - e.y, tx - e.x) + Math.sin(e.age * 6) * (boss ? .3 : .7); e.dir = a; e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; for (const w of M.walls) if (w.p.some((p, i) => i && segd(e.x, e.y, w.p[i - 1], p) < e.r)) { w.hp -= (boss ? 160 : 20) * dt; w.hit = M.t; }
  }
  function roll(M, e, dt, cx, cy) {
    const F = FOE[e.k]; e.age += dt; e.x += e.kx * dt; e.y += e.ky * dt; const k = Math.exp(-dt * 5); e.kx *= k; e.ky *= k; if (e.stun > M.t) { e.wind = 0; return; } e.cd -= dt; if (e.k === 'wurm' || e.k === 'wurmi') return crawl(M, e, dt, cx, cy);
    if (e.k === 'vokal' && e.cd <= 0) { e.cd = 2.8; let n = 0; for (const o of M.foes) if (o !== e && !FOE[o.k].boss && o.hp < o.max && hyp(o.x - e.x, o.y - e.y) < 72) { o.hp = Math.min(o.max, o.hp + o.max * .2); n++; } if (n) M.fx.push({ k: 'ring', x: e.x, y: e.y, r: 72, c: 'vowel' }); }
    if (e.k === 'gross' && e.cd <= 0) { e.cd = 9; const th = THEMES[Math.random() * THEMES.length | 0].w.filter(t => t.length < 6); word(M, th[Math.random() * th.length | 0], e.x, e.y); M.fx.push({ k: 'spit', id: e.id }); } if (e.k === 'eszett' && e.cd <= 0) { e.cd = 4.5; foe(M, 'schlange', 'S', e.x, e.y + 30); M.fx.push({ k: 'spit', id: e.id }); }
    let f = null, m = 4; for (const o of M.figs) { const taunt = o.c.schild ? 24 : 0, d = hyp(o.x - e.x, o.y - e.y) - o.r - e.r - taunt; if (d < m && o.age > .4) { m = d; f = o; } }
    if (!f && e.k === 'kreuz' && !e.w) { let v = 210; for (const o of M.figs) { const d = hyp(o.x - e.x, o.y - e.y); if (d < v) { v = d; f = o; } } }
    if (e.k === 'spuck' && !f && e.cd <= 0) { const o = near(M.figs, e.x, e.y, 140); if (o) { e.cd = 2.1; const a = Math.atan2(o.y - e.y, o.x - e.x); M.shots.push({ foe: 1, x: e.x, y: e.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, d: 9 * (1 + M.wave * .09), t: 1.4, t0: 1.4, hits: [] }); e.spat = M.t; M.fx.push({ k: 'puff', x: e.x, y: e.y }); } }
    const slow = e.slow > M.t ? .45 : 1; let [tx, ty] = way(M, e.x, e.y);
    if (f) { tx = f.x; ty = f.y; const d = hyp(f.x - e.x, f.y - e.y) - f.r - e.r; if (d < 5) { // Ausholen, dann zuschlagen: Betäuben unterbricht den Schlag
      e.wind += dt * slow; if (e.wind > .62) { e.wind = 0; const pal = M.ax.pause && M.figs.some(o => o !== f && hyp(o.x - f.x, o.y - f.y) < 75) ? .7 : 1; if (!safe(M, f)) f.hp -= pal * (F.boss ? 30 : e.k === 'kreuz' ? 17 : 4.5 + e.r * .38) * (1 + M.wave * .08); f.hit = M.t; e.bit = M.t; M.fx.push({ k: 'bite', id: f.id }); } if (!F.boss) return; [tx, ty] = way(M, e.x, e.y); } else e.wind = 0; } else e.wind = 0;
    if (e.age < .35) return; let v = e.spd * 1.3 * slow * (M.sprint ? 1.2 : 1); const w = e.w && M.words.find(o => o.id === e.w);
    if (w) { tx = w.x + (e.i - (w.n - 1) / 2) * GAP; ty = w.y; const d = hyp(tx - e.x, ty - e.y); if (d > 95 && !w.left.length && w.a > w.n * .35 + 3) e.w = 0; if (d < .5) return; v = Math.min(150, d * 5); }
    let a = Math.atan2(ty - e.y, tx - e.x); if (!w && e.k === 'schlange') a += Math.sin(e.age * 5) * 1.15; if (!w && e.k === 'zack' && e.cd <= 0) { e.cd = 1.5; const s = Math.random() < .5 ? 1 : -1; e.kx += Math.cos(a + s * .8) * 260; e.ky += Math.sin(a + s * .8) * 260; M.fx.push({ k: 'puff', x: e.x, y: e.y }); }
    // Bleistiftmauern halten auf, bis sie durchgenagt sind
    const nx = e.x + Math.cos(a) * v * dt, ny = e.y + Math.sin(a) * v * dt; for (const w0 of M.walls) for (let i = 1; i < w0.p.length; i++) { const d1 = segd(nx, ny, w0.p[i - 1], w0.p[i]); if (d1 < e.r * .75 && d1 < segd(e.x, e.y, w0.p[i - 1], w0.p[i])) { e.blk = M.t; w0.hp -= (F.boss ? 70 : 9 + e.r * .4) * (1 + M.wave * .06) * dt; w0.hit = M.t; return; } }
    e.x = nx; e.y = ny; if (!w) e.a += v * dt / e.r;
    if (hyp(e.x - cx, e.y - cy) < 17 + e.r * .8) { M.hp -= F.boss ? 5 : 1; M.fx.push({ k: 'ouch', x: cx, y: cy }); if (F.boss) { e.kx = (e.x - cx) * 9; e.ky = (e.y - cy) * 9; } else { M.foes.splice(M.foes.indexOf(e), 1); if (e.w) split(M, e.w, 0); } }
  }
  function offer(M) { use(M, 700 + M.wave); const one = ['pyth', 'kessel', 'tinte', 'daumen', 'thales', 'bruch', 'spiegel', 'vier', 'knall', 'pause', 'konst', 'kleber', 'turm', 'leim'], l = Object.keys(AXIOM).filter(k => !(one.includes(k) && M.ax[k]) && !(k === 'ecken' && M.wave < 2) && !(k === 'herz' && M.hp >= M.max && gen() < .7)); return l.sort(() => gen() - .5).slice(0, 3); }
  function take(M, k) { M.ax[k] = (M.ax[k] || 0) + 1; if (k === 'herz') { M.hp += 3; M.max = Math.max(M.max, Math.ceil(M.hp)); } }
  return { GRID, TICK, LAST, KIND, FOE, AXIOM, classify, byN, roleOf, inside, create, wave, step, recognize, aim, commit, order, attack, join, canJoin, fuse, erase, go, inkMax, cap, used, price, setTurm, make, stats, level, tier, TIERS, PERK, ROLES, poly, typeOf, THEMES, MAGIC, CONST, digit, on, invoke, word, hole, paths, TWIST, REWARD, RIV, caught, duel, recruit, buildable, craft, school, klCost, incoming, snap, TRAIN, TRAY, REAL, ITEM, thing, flick, course, sup, offer, take };
})();
