/* Os três mundos e a constelação final. */
const Mundos = {};

// ================= Mundo 1: Floresta de Cristal =================
Mundos.luz = { fundo: 'bg_forest', musica: 'musica1', niveis: 4, C: 112, X: 352, Y: 236,
  iniciar(n) {
    this.f = Regras.LUZ[n]; this.e = this.f.espelhos.map(o => o.e); this.giro = this.e.map(s => this.ang(s)); this.fim = false; this.dicaI = -1; this.dicaT = 0; this.toques = 0; this.t0 = 0; this.brilhoC = this.f.cristais.map(() => 0);
    Fundo.energia = 0; this.r = Regras.tracar(this.f, this.e);
    const c = this.f.cristais[0]; App.missao(`Acenda o cristal <b>${Regras.CORES[c.cor].en}</b> com força <b>${c.alvo}</b>`); this.falaMissao(true);
  },
  ang: s => s === '/' ? -Math.PI / 4 : Math.PI / 4,
  p(x, y) { return [this.X + x * this.C, this.Y + y * this.C]; },
  falaMissao(fila) { const c = this.f.cristais[0]; Som.falar(['en_' + Regras.CORES[c.cor].som], { cortar: !fila }); },
  baixa(pt) {
    if (this.fim) return; const gx = Math.round((pt.x - this.X) / this.C), gy = Math.round((pt.y - this.Y) / this.C);
    const i = this.f.espelhos.findIndex(o => o.x === gx && o.y === gy);
    if (i >= 0) {
      this.e[i] = this.e[i] === '/' ? '\\' : '/'; this.toques++; Som.espelho(); const [x, y] = this.p(gx, gy); Part.explode(x, y, '#9fe8ff', 8, 160); if (i === this.dicaI) this.dicaI = -1;
      const antes = this.r; this.r = Regras.tracar(this.f, this.e);
      this.r.cristais.forEach((c, k) => { const a = antes.cristais[k]; if (c.cor && (c.cor !== a.cor || c.f !== a.f) && !this.r.acesos[k]) { const cor = Regras.CORES[c.cor]; Som.falar(['en_' + cor.som], { cortar: true }); } });
      if (this.r.venceu) this.vence();
    } else if (this.f.cristais.some(o => o.x === gx && o.y === gy)) this.falaMissao();
  },
  vence() { this.fim = true; Som.parar(); Som.certo(); this.f.cristais.forEach(c => { const [x, y] = this.p(c.x, c.y); Part.explode(x, y, Regras.CORES[c.cor].hex, 70, 620); }); App.estrela(...this.p(this.f.cristais[0].x, this.f.cristais[0].y)); App.venceu(1700); },
  dica() { this.dicaI = Regras.dicaEspelho(this.f, this.e); this.dicaT = 6; },
  anda(dt) {
    this.e.forEach((s, i) => { this.giro[i] += (this.ang(s) - this.giro[i]) * Math.min(1, dt * 16); }); this.dicaT -= dt;
    this.r.acesos.forEach((a, i) => { this.brilhoC[i] = mix(this.brilhoC[i], a ? 1 : 0, dt * 3); }); Fundo.energia = mix(Fundo.energia, this.r.venceu ? 1 : .0, dt * 1.6);
    if (Math.random() < dt * 9) Part.solta({ x: sorte(Palco.x0, Palco.x1), y: sorte(250, 880), vx: sorte(-14, 14), vy: sorte(-22, -4), r: sorte(2, 7), vida: sorte(2, 5), cor: Math.random() < .5 ? '#8effc8' : '#b8a2ff', at: 1 });
    for (const s of this.r.segs) if (Math.random() < dt * 5) { const k = Math.random(), [a, b] = this.p(...s.a), [x, y] = this.p(...s.b); Part.solta({ x: mix(a, x, k), y: mix(b, y, k), vx: sorte(-20, 20), vy: sorte(-40, 0), r: sorte(3, 8), vida: .8, cor: Regras.CORES[s.cor].hex }); }
  },
  desenha(c, t) {
    const { C, f } = this;
    c.save(); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const [a, b] = this.p(x, y); c.fillStyle = (x + y) % 2 ? 'rgba(150,220,255,.075)' : 'rgba(150,220,255,.035)'; c.beginPath(); c.roundRect(a - C / 2 + 4, b - C / 2 + 4, C - 8, C - 8, 20); c.fill(); } c.restore();
    for (const [x, y] of f.pedras) imagem(c, 'pedra', ...this.p(x, y), 100);
    // raios
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const s of this.r.segs) { const [a, b] = this.p(...s.a), [x, y] = this.p(...s.b), cor = Regras.CORES[s.cor].hex, w = 4 + Math.min(s.f, 8) * 1.3, pu = 1 + .12 * Math.sin(t * 9);
      for (const [k, al] of [[7, .07], [4, .13], [2, .35]]) { c.globalAlpha = al; c.strokeStyle = cor; c.lineWidth = w * k * pu; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
      c.globalAlpha = .95; c.strokeStyle = '#fff'; c.lineWidth = w * .55; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke();
      const L = Math.hypot(x - a, y - b); c.globalAlpha = .9; for (let d = (t * 260) % 70; d < L; d += 70) c.drawImage(Brilho.de(cor), a + (x - a) * d / L - 15, b + (y - b) * d / L - 15, 30, 30); }
    c.restore();
    for (const l of f.lentes) { const [x, y] = this.p(l.x, l.y); imagem(c, 'lente', x, y, 96); texto(c, '×' + l.m, x, y + 3, 46, '#1b2a5c', '#ffffffcc'); }
    for (const l of f.lampadas) { const [x, y] = this.p(l.x, l.y), v = { L: [0, 1], S: [Math.PI / 2, 1], N: [-Math.PI / 2, 1], O: [0, -1] }[l.d]; imagem(c, 'lampada', x, y, 84, v[0], 1, v[1]); const d = l.d === 'S' ? [0, 40] : [36, -10]; brilho(c, x + d[0], y + d[1], 58, Regras.CORES[l.cor].hex, .85 + .15 * Math.sin(t * 7)); }
    f.cristais.forEach((k, i) => { const [x, y] = this.p(k.x, k.y), r = this.r.cristais[i], b = this.brilhoC[i], alvo = Regras.CORES[k.cor];
      if (r.cor) brilho(c, x, y - 5, 78 + 10 * Math.sin(t * 5), Regras.CORES[r.cor].hex, .55); if (b > .02) brilho(c, x, y, 330 * b, alvo.hex, b * .9);
      const lc = 74 + b * 10, ha = lc * Img.cristal.height / Img.cristal.width; if (r.cor) c.drawImage(tingir('cristal', Regras.CORES[r.cor].hex), x - lc / 2, y - 12 - ha / 2, lc, ha); else imagem(c, 'cristal', x, y - 12, lc); const ok = this.r.acesos[i];
      texto(c, `${alvo.en} ${k.alvo}`, x, y + 48, 30, '#fff', '#10163a'); if (r.cor && !ok) texto(c, `${Regras.CORES[r.cor].en} ${r.f}`, x, y - 74, 28, Regras.CORES[r.cor].hex); });
    f.espelhos.forEach((o, i) => { const [x, y] = this.p(o.x, o.y), hit = this.r.tocados.has(i), dica = this.dicaT > 0 && i === this.dicaI;
      if (dica) { brilho(c, x, y, 95 + 18 * Math.sin(t * 8), '#ffd24a', .9); }
      c.save(); c.translate(x, y); c.fillStyle = 'rgba(10,20,50,.55)'; c.strokeStyle = dica ? '#ffd24a' : 'rgba(190,235,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.fill(); c.stroke();
      c.rotate(this.giro[i]); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#fff'); g.addColorStop(.5, hit ? '#cdf6ff' : '#7fb4d6'); g.addColorStop(1, '#35608c'); c.fillStyle = '#b8863b'; c.beginPath(); c.roundRect(-50, -11, 100, 22, 11); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(-45, -7, 90, 14, 7); c.fill(); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.restore(); });
    for (const s of this.r.segs) if (s.rot) { const [a, b] = this.p(...s.a), [x, y] = this.p(...s.b), L = Math.hypot(x - a, y - b) || 1, k = Math.min(.5, 78 / L), px = mix(a, x, k), py = mix(b, y, k); c.fillStyle = '#0d1436e6'; c.beginPath(); c.arc(px, py, 23, 0, TAU); c.fill(); c.strokeStyle = Regras.CORES[s.cor].hex; c.lineWidth = 3; c.stroke(); texto(c, s.f, px, py + 2, 30, '#fff', null); }
  } };

// ================= Mundo 2: Mar das Bolhas =================
Mundos.mar = { fundo: 'bg_ocean', musica: 'musica2', niveis: 3,
  iniciar(n) { this.n = n; this.f = Regras.MAR[n]; this.k = 0; this.sub = { x: 370, y: 430, vy: 0, ar: .5, tr: 0 }; this.b = []; this.prox = 1.2; this.segura = false; this.fim = false; this.dicaT = 0; this.onda = 0; Fundo.escuro = 0; this.esc = document.createElement('canvas'); this.nova(true); },
  get m() { return this.f.missoes[Math.min(this.k, 3)]; },
  nova(fila) { const [b, x, y] = this.m; App.missao(`Find the <b>${b.toUpperCase()}</b> with <b>${x} × ${y}</b>`, this.k, 4); this.falaMissao(fila); },
  falaMissao(fila) { const [b, x, y] = this.m; Som.falar(['en_find', 'en_' + b, 'en_' + x, 'en_times', 'en_' + y], { cortar: !fila }); },
  baixa() { this.segura = true; }, solta() { this.segura = false; },
  dica() { this.dicaT = 9; this.prox = Math.min(this.prox, .3); this.onda = 0; },
  cria(b, num) { const faixas = [300, 430, 560, 685].filter(y => !this.b.some(o => o.x > 1330 && Math.abs(o.y0 - y) < 120)); if (!faixas.length) return; const y = faixas[Math.random() * faixas.length | 0]; this.b.push({ b, num, x: Palco.x1 + 140, y0: y, y, f: sorte(0, 6), v: this.f.vel * sorte(.85, 1.2), w: { whale: 210, shark: 190, seahorse: 105, jellyfish: 135, crab: 145 }[b] || 165, st: 0 }); },
  anda(dt, t) {
    const s = this.sub, [b, x, y] = this.m; Fundo.escuro = mix(Fundo.escuro, this.f.escuro, dt * 1.2); Fundo.rolar = (Fundo.rolar + dt * .028) % 2; this.dicaT -= dt;
    s.ar = lim(s.ar + (this.segura ? 1.9 : -1.5) * dt, 0, 1); s.vy += (.5 - s.ar) * 1500 * dt; s.vy *= Math.pow(.2, dt); s.vy = lim(s.vy, -430, 430); s.y += s.vy * dt; if (s.y < 240) { s.y = 240; s.vy = Math.max(0, s.vy); } if (s.y > 765) { s.y = 765; s.vy = Math.min(0, s.vy); } s.tr = Math.max(0, s.tr - dt);
    if (Math.random() < dt * (this.segura ? 26 : 5)) Part.bolha(s.x - 125, s.y + sorte(-10, 22));
    if (Math.random() < dt * 3) Part.bolha(sorte(Palco.x0, Palco.x1), sorte(500, 880));
    if (this.f.escuro > .8 && Math.random() < dt * 10) Part.solta({ x: sorte(Palco.x0, Palco.x1), y: sorte(150, 850), vx: -40, vy: sorte(-8, 8), r: sorte(2, 7), vida: sorte(1, 3), cor: ['#5ffbe0', '#7ea8ff', '#ff8af0'][Math.random() * 3 | 0], at: 1 });
    if (!this.fim) { this.prox -= dt; if (this.prox <= 0) { this.prox = 1.55; const er = Regras.numerosErrados(x, y), e = er[Math.random() * er.length | 0], outros = Object.keys(Regras.BICHOS).filter(q => q !== b), o = outros[Math.random() * outros.length | 0];
      const jaTem = this.b.some(q => q.b === b && q.num === x * y && !q.st && q.x > s.x + 250); this.onda--; if (this.onda <= 0 && !jaTem) { this.cria(b, x * y); this.onda = 2 + (Math.random() * 2 | 0); } else { const r = Math.random(); r < .4 ? this.cria(b, e) : r < .7 ? this.cria(o, x * y) : this.cria(o, e); } } }
    for (const q of this.b) { q.f += dt * 2; q.y = q.y0 + Math.sin(q.f) * 20; q.x -= q.v * (q.st === 2 ? 2.4 : 1) * dt; if (q.st === 1) { q.s = (q.s || 1) - dt * 2; }
      if (!q.st && !this.fim && Math.abs(q.x - s.x) < 110 + q.w * .32 && Math.abs(q.y - s.y) < 95) { if (q.b === b && q.num === x * y) this.pega(q); else this.erra(q, b, x, y); } }
    this.b = this.b.filter(q => q.x > Palco.x0 - 200 && !(q.st === 1 && q.s <= 0));
  },
  pega(q) { q.st = 1; this.k++; Som.certo(); Part.explode(q.x, q.y, '#8ffcff', 45); for (let i = 0; i < 14; i++) Part.bolha(q.x + sorte(-60, 60), q.y, sorte(6, 20)); App.balao(`${q.b.toUpperCase()} = ${Regras.BICHOS[q.b]}`, q.x, q.y - 90); const num = q.num;
    if (this.k >= 4) { this.fim = true; Som.falar(['en_' + num, 'en_great'], { cortar: true }); App.estrela(q.x, q.y); App.missao('Great job!', 4, 4); App.venceu(2000); } else { Som.falar(['en_' + num], { cortar: true }); this.nova(true); } },
  erra(q, b, x, y) { q.st = 2; this.sub.tr = .5; this.sub.vy = q.y > this.sub.y ? -260 : 260; Som.ops(); App.balao(q.b !== b ? `${q.b.toUpperCase()} = ${Regras.BICHOS[q.b]}` : `${x} × ${y} não é ${q.num}`, q.x, q.y - 90); Som.falar(['quase1', 'quase2', 'quase3'][Math.random() * 3 | 0], { seLivre: true }); },
  desenha(c, t) {
    const s = this.sub, [b, x, y] = this.m, ang = lim(s.vy / 1500, -.25, .25) + (s.tr ? Math.sin(t * 50) * .06 : 0);
    const bicho = q => { c.save(); if (q.st === 1) { c.globalAlpha = Math.max(0, q.s); } const e = q.st === 1 ? 1 + (1 - q.s) * .6 : 1; imagem(c, q.b, q.x, q.y, q.w * e, Math.sin(q.f * 1.3) * .06, 1, 1 + Math.sin(q.f * 2.4) * .03, 1 - Math.sin(q.f * 2.4) * .03); c.restore(); };
    this.b.forEach(bicho);
    if (Fundo.escuro > .5) { // escuridão com o farol do submarino
      const e = this.esc, k = .5, w = e.width = Palco.w * k | 0, h = e.height = Palco.h * k | 0, g = e.getContext('2d'), z = Palco.s * k; g.fillStyle = `rgba(2,5,22,${Fundo.escuro * .93})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.setTransform(z, 0, 0, z, Palco.ox * k, Palco.oy * k);
      const fx = s.x + 105, fy = s.y, gr = g.createRadialGradient(fx, fy, 20, fx, fy, 980); gr.addColorStop(0, '#fff'); gr.addColorStop(.6, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(fx, fy - 20); g.lineTo(fx + 1000, fy - 330 + ang * 500); g.lineTo(fx + 1000, fy + 330 + ang * 500); g.lineTo(fx, fy + 20); g.fill();
      const g2 = g.createRadialGradient(s.x, s.y, 30, s.x, s.y, 230); g2.addColorStop(0, '#fff'); g2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = g2; g.fillRect(s.x - 230, s.y - 230, 460, 460); c.drawImage(e, Palco.x0, Palco.y0, Palco.x1 - Palco.x0, Palco.y1 - Palco.y0);
      c.save(); c.globalCompositeOperation = 'lighter'; const l = c.createLinearGradient(fx, 0, fx + 900, 0); l.addColorStop(0, 'rgba(255,240,180,.3)'); l.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(fx, fy - 14); c.lineTo(fx + 950, fy - 310 + ang * 480); c.lineTo(fx + 950, fy + 310 + ang * 480); c.lineTo(fx, fy + 14); c.fill(); c.restore(); }
    for (const q of this.b) if (!q.st) { const by = q.y - q.w * .38 - 36, certo = this.dicaT > 0 && q.b === b && q.num === x * y; if (Fundo.escuro > .5) brilho(c, q.x, q.y, q.w * .5, '#5ffbe0', .22 + .1 * Math.sin(q.f * 3)); if (certo) brilho(c, q.x, q.y, 170 + 20 * Math.sin(t * 8), '#ffd24a', .75);
      c.save(); const g = c.createRadialGradient(q.x - 14, by - 16, 4, q.x, by, 42); g.addColorStop(0, '#ffffffee'); g.addColorStop(.35, '#9be8ff66'); g.addColorStop(1, '#2f8fd055'); c.fillStyle = g; c.strokeStyle = '#e6fbff'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, by, 41, 0, TAU); c.fill(); c.stroke(); c.restore(); texto(c, q.num, q.x, by + 3, 42, '#fff', '#0d2450'); }
    imagem(c, 'sub', s.x, s.y, 300, ang); 
    // tanque de ar e água
    const gx = s.x - 215, gy = s.y - 62; c.save(); c.fillStyle = '#0a1a40cc'; c.beginPath(); c.roundRect(gx, gy, 34, 124, 17); c.fill(); c.save(); c.clip(); c.fillStyle = '#4fc3ff'; c.fillRect(gx, gy + 124 * s.ar, 34, 124); c.restore(); c.strokeStyle = '#ffe39a'; c.lineWidth = 4; c.stroke(); c.restore(); texto(c, 'ar', gx + 17, gy - 18, 26); texto(c, 'água', gx + 17, gy + 144, 26, '#9be0ff');
  } };

// ================= Mundo 3: Espaço =================
Mundos.espaco = { fundo: 'bg_space', musica: 'musica2', niveis: 3,
  iniciar(n) { this.n = n; this.f = Regras.ESPACO[n]; this.e = this.f.estrelas.map(([x, y, v]) => ({ x, y, v, st: 0, f: sorte(0, 6) })); this.seq = this.e.filter(o => o.v % this.f.passo === 0).map(o => o.v).sort((a, b) => a - b); this.k = 0; this.voo = null; this.rastro = []; this.velho = []; this.mira = null; this.erros = 0; this.fim = false; this.dicaV = 0; this.volta = 0; this.mostra(); this.fala(true); },
  mostra() { App.missao(`Count by <b>${this.f.nomes}</b>: ` + this.seq.map((v, i) => i < this.k ? `<i>${v}</i>` : '<i class="vazio">?</i>').join(' ')); },
  fala(fila) { Som.falar(this.k ? this.seq.slice(0, this.k).map(v => 'en_' + v) : ['en_' + this.f.passo], { cortar: !fila }); }, falaMissao() { this.fala(); },
  baixa(p) { if (this.voo || this.fim || this.volta > 0) return; this.mira = { a: p, dx: 0, dy: 0 }; },
  move(p) { if (this.mira) { this.mira.dx = this.mira.a.x - p.x; this.mira.dy = this.mira.a.y - p.y; } },
  solta() { const m = this.mira; this.mira = null; if (!m || Math.hypot(m.dx, m.dy) < 45) return; this.voo = Regras.lancar(m.dx, m.dy); this.pegou = 0; this.rastro = []; this.acc = 0; this.dicaV--; Som.voa(); Som.latido(); Part.explode(Regras.BASE.x, Regras.BASE.y, '#ffb347', 24, 300); },
  dica() { this.dicaV = 3; },
  termina(m) { const v = this.voo; if (m === 'bateu') { Som.bum(); Part.explode(v.x, v.y, '#ffc98a', 26, 280); } this.velho = this.rastro; this.voo = null; this.volta = .45; if (!this.pegou && !this.fim) { this.erros++; if (this.erros % 3 === 0) Som.falar('w3_3', { seLivre: true }); } },
  anda(dt, t) {
    this.volta -= dt; if (!this.voo) return; this.acc += dt;
    while (this.acc >= Regras.DT && this.voo) { this.acc -= Regras.DT; const s = Regras.passoVoo(this.voo, this.f.planetas), v = this.voo;
      if (!this.rastro.length || Math.hypot(v.x - this.rastro.at(-1)[0], v.y - this.rastro.at(-1)[1]) > 14) this.rastro.push([v.x, v.y]);
      for (const o of this.e) if (!o.st && Math.hypot(o.x - v.x, o.y - v.y) < Regras.RAIO_ESTRELA) { if (o.v === this.seq[this.k]) { o.st = 1; this.k++; this.pegou++; Som.certo(); Part.explode(o.x, o.y, '#ffe27a', 40); Som.falar('en_' + o.v, { cortar: true }); this.mostra(); if (this.k >= this.seq.length) { this.fim = true; App.estrela(o.x, o.y); Som.falar('en_great'); App.venceu(2000); } } else if (!(o.no > t)) { o.no = t + 1.2; Som.ops(); App.balao(o.v % this.f.passo ? `${o.v} não está na conta de ${this.f.passo} em ${this.f.passo}` : `Antes do ${o.v} vem outro!`, o.x, o.y - 70); } }
      if (s) this.termina(s); }
    if (this.voo) { Part.solta({ x: this.voo.x, y: this.voo.y, vx: -this.voo.vx * .15 + sorte(-30, 30), vy: -this.voo.vy * .15 + sorte(-30, 30), r: sorte(8, 18), vida: .6, cor: Math.random() < .5 ? '#ffb347' : '#ff6d8a' }); if (this.fim && this.voo.t > 8) this.termina('fora'); }
  },
  desenha(c, t) {
    const B = Regras.BASE;
    for (const p of this.f.planetas) { // campo de gravidade
      c.save(); c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { const k = 1 - ((t * .22 + i / 4) % 1); c.globalAlpha = .34 * Math.sin(k * Math.PI); c.strokeStyle = '#a9d4ff'; c.beginPath(); c.arc(p.x, p.y, p.r + 8 + k * (60 + p.m * 38), 0, TAU); c.stroke(); } c.restore();
      brilho(c, p.x, p.y, p.r * 1.7, '#86b8ff', .3); imagem(c, p.img, p.x, p.y, p.r * 2, Math.sin(t * .2 + p.x) * .12); texto(c, p.en, p.x, p.y + p.r + 30, 30, '#dcecff'); }
    if (this.velho.length) { c.fillStyle = 'rgba(190,215,255,.35)'; this.velho.forEach((q, i) => { if (i % 2) return; c.beginPath(); c.arc(q[0], q[1], 3.5, 0, TAU); c.fill(); }); }
    for (const o of this.e) { if (o.st) continue; const p = 1 + .07 * Math.sin(t * 3 + o.f), tr = o.no > t ? Math.sin(t * 45) * 7 : 0; brilho(c, o.x, o.y, 88 * p, '#ffd24a', .55); c.save(); c.fillStyle = '#ffd34f'; c.strokeStyle = '#fff3c2'; c.lineWidth = 4; c.lineJoin = 'round'; estrelaForma(c, o.x + tr, o.y, 50 * p, Math.sin(t + o.f) * .15); c.fill(); c.stroke(); c.restore(); texto(c, o.v, o.x + tr, o.y + 5, 36, '#4a2a00', null); }
    const m = this.mira, forte = m && Math.hypot(m.dx, m.dy) >= 45;
    if (forte) { const v = Regras.lancar(m.dx, m.dy); c.fillStyle = '#fff'; const max = this.dicaV > 0 ? 700 : 130; for (let i = 0; i < max; i++) { const s = Regras.passoVoo(v, this.f.planetas); if (i % 11 === 0) { c.globalAlpha = 1 - i / max * .85; c.beginPath(); c.arc(v.x, v.y, 6 - i / max * 3, 0, TAU); c.fill(); } if (s) break; } c.globalAlpha = 1; }
    if (!this.voo) { const k = m ? Math.min(1, Math.hypot(m.dx, m.dy) / Regras.PUXA) : 0, a = m ? Math.atan2(m.dy, m.dx) : -.25, px = B.x - Math.cos(a) * k * 60, py = B.y - Math.sin(a) * k * 60 + (m ? 0 : Math.sin(t * 2) * 7);
      c.save(); c.strokeStyle = '#ffd98a'; c.lineWidth = 7; c.setLineDash([2, 17]); c.lineCap = 'round'; c.beginPath(); c.arc(B.x, B.y, 92, 0, TAU); c.stroke(); c.restore(); if (k) brilho(c, px, py, 90 + k * 70, '#ff9b4a', k); imagem(c, 'astro', px, py, 165, Math.cos(a) < 0 ? a + Math.PI : a, 1, Math.cos(a) < 0 ? -1 : 1);
      if (!m && !this.fim && !this.velho.length) { const z = (t * .6) % 1; c.save(); c.globalAlpha = Math.sin(z * Math.PI); c.fillStyle = '#fff'; c.beginPath(); c.arc(B.x - z * 130, B.y + 120 + z * 50, 17, 0, TAU); c.fill(); c.restore(); texto(c, 'puxe e solte', B.x, B.y - 125, 34); } }
    else { const v = this.voo, a = Math.atan2(v.vy, v.vx), e = Math.cos(a) < 0; brilho(c, v.x, v.y, 95, '#ffb347', .6); imagem(c, 'astro', v.x, v.y, 125, e ? a + Math.PI : a, 1, e ? -1 : 1); }
  } };

// ================= Final: a constelação =================
Mundos.ceu = { fundo: 'titulo', musica: 'musica1', niveis: 1,
  iniciar() { this.k = 0; this.fim = false; this.dicaT = 0; this.tl = 0; this.no = {}; this.mostra(); },
  mostra() { App.missao(`Conte de <b>4 em 4</b>: ` + (this.k ? `<i>${this.k * 4}</i> + 4 = <i class="vazio">?</i>` : 'comece no <i>4</i>'), this.k, 10); }, falaMissao() { Som.falar(this.k ? 'en_' + this.k * 4 : 'en_4', { cortar: true }); },
  dica() { this.dicaT = 5; },
  baixa(p) { this.ativo = true; this.toca(p, true); }, move(p) { if (this.ativo) this.toca(p, false); }, solta() { this.ativo = false; },
  toca(p, clique) {
    if (this.fim) return; const C = Regras.CEU;
    C.pontos.forEach(([x, y], i) => { if (Math.hypot(p.x - x, p.y - y) > 58 || this.fim) return; if (i === this.k) { this.k++; this.dicaT = 0; Som.nota(392 * Math.pow(2, i / 9), .6, 'triangle', .4); Part.explode(x, y, '#ffe9a0', 22, 260); Som.falar('en_' + (i + 1) * 4, { cortar: true }); this.mostra(); if (this.k === C.pontos.length) this.completa(); } else if (clique && i > this.k) this.erra(i, x, y, (i + 1) * 4); });
    if (clique) C.falsos.forEach(([x, y, v]) => { if (Math.hypot(p.x - x, p.y - y) < 58) this.erra(v, x, y, v); });
  },
  erra(id, x, y, v) { Som.ops(); App.balao(this.k ? `${this.k * 4} + 4 não é ${v}` : 'Comece no 4!', x, y - 60); Som.falar(['quase1', 'quase2'][Math.random() * 2 | 0], { seLivre: true }); },
  completa() { this.fim = true; this.tf = 0; Som.vitoria(); App.missao(''); setTimeout(() => { if (App.mundo !== 'ceu') return; Fundo.ir('ceu', 4.5); Som.falar('final'); }, 1300); App.final(); },
  anda(dt, t) { this.dicaT -= dt; if (this.fim) { this.tf += dt; if (Math.random() < dt * 16) { const x = sorte(Palco.x0, 1300); Part.solta({ x, y: sorte(0, 420), r: sorte(4, 14), vida: sorte(.6, 1.8), cor: ['#ffe9a0', '#c9b1ff', '#9ff3ff'][Math.random() * 3 | 0], tipo: Math.random() < .3 ? 'estrela' : 'luz' }); } } },
  desenha(c, t) {
    const C = Regras.CEU, P = C.pontos, n = this.k; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (this.fim) { const k = lim(this.tf / 2, 0, 1) * lim((15 - this.tf) / 3 + .35, .35, 1); c.globalAlpha = .2 * k; c.fillStyle = '#dfe9ff'; c.beginPath(); P.forEach(p => c.lineTo(...p)); c.fill(); c.globalAlpha = 1; }
    if (n > 1) { c.beginPath(); P.slice(0, n).forEach(p => c.lineTo(...p)); if (this.fim) c.closePath(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(150,190,255,.28)'; c.lineWidth = 16; c.stroke(); c.strokeStyle = '#eaf2ff'; c.lineWidth = 4; c.stroke(); } c.restore();
    P.forEach(([x, y], i) => { const feito = i < n; if (this.dicaT > 0 && i === n) brilho(c, x, y, 120 + 25 * Math.sin(t * 8), '#ffd24a', .95); brilho(c, x, y, (feito ? 62 : 44) + 6 * Math.sin(t * 3 + i), feito ? '#ffe27a' : '#9ec5ff', .95); if (!this.fim) texto(c, (i + 1) * 4, x, y - 44, 38, feito ? '#ffe9a0' : '#fff'); });
    if (!this.fim) C.falsos.forEach(([x, y, v], i) => { brilho(c, x, y, 44 + 6 * Math.sin(t * 3 + i * 2), '#9ec5ff', .95); texto(c, v, x, y - 44, 38); });
    else { const k = lim(this.tf - .5, 0, 1); C.extras.forEach(([x, y], i) => brilho(c, x, y, (i === 2 ? 52 : 66) * k * (1 + .08 * Math.sin(t * 4 + i)), i === 2 ? '#ffb3c8' : '#aee4ff', k)); }
  } };
