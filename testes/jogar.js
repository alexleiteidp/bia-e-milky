/* Robô que joga as 11 fases pelos mesmos toques de uma criança. Colar no console da página. */
window.Robo = {
  tq(tipo, x, y) { const p = { clientX: x * Palco.s + Palco.ox, clientY: y * Palco.s + Palco.oy, bubbles: true, cancelable: true, pointerId: 1 }; Palco.cv.dispatchEvent(new PointerEvent(tipo, p)); },
  toque(x, y) { this.tq('pointerdown', x, y); this.tq('pointerup', x, y); },
  t: 0, anda(n = 1) { for (let i = 0; i < n; i++) { this.t += 1 / 60; App.M.anda(1 / 60, performance.now() / 1000 + this.t); } },
  luz() { const M = App.M; let n = 0; while (!M.fim && n++ < 20) { const o = M.f.espelhos[Regras.dicaEspelho(M.f, M.e)]; this.toque(...M.p(o.x, o.y)); } return n; },
  mar() { const M = App.M; let n = 0, erros = 0; const e0 = M.erra; M.erra = function (...a) { erros++; return e0.apply(this, a); };
    while (!M.fim && n++ < 60 * 240) { const [b, x, y] = M.m, bom = M.b.filter(q => !q.st && q.b === b && q.num === x * y && q.x > 300).sort((a, c) => a.x - c.x)[0], ruim = M.b.filter(q => !q.st && !(q.b === b && q.num === x * y) && q.x < 800 && q.x > 230); let alvo = bom && bom.x < 1000 ? bom.y : M.sub.y;
      if (!(bom && bom.x < 1000)) { let mel = 1e9; for (let c = 250; c < 760; c += 30) { const p = ruim.reduce((s, q) => s + (Math.abs(q.y - c) < 130 ? 500 : 0), Math.abs(c - M.sub.y) * .3); if (p < mel) { mel = p; alvo = c; } } }
      const sobe = M.sub.y + M.sub.vy * .45 > alvo; if (sobe !== M.segura) this.tq(sobe ? 'pointerdown' : 'pointerup', 800, 500); this.anda(); } this.tq('pointerup', 800, 500); return { seg: Math.round(n / 60), erros }; },
  espaco() { const M = App.M; let tiros = 0; while (!M.fim && tiros++ < 40) { let mel = null; for (let a = -1.5; a < 1.5; a += .035) for (let f = 90; f <= 230; f += 28) { const v = Regras.lancar(Math.cos(a) * f, Math.sin(a) * f); let k = M.k, s = ''; while (!s && v.t < 14) { s = Regras.passoVoo(v, M.f.planetas); for (const o of M.e) if (o.v === M.seq[k] && Math.hypot(o.x - v.x, o.y - v.y) < Regras.RAIO_ESTRELA) k++; } if (!mel || k > mel.k) mel = { k, a, f }; }
      this.tq('pointerdown', 700, 450); this.tq('pointermove', 700 - Math.cos(mel.a) * mel.f, 450 - Math.sin(mel.a) * mel.f); this.tq('pointerup', 0, 0); let g = 0; while ((M.voo || M.volta > 0) && !M.fim && g++ < 2000) this.anda(); } return tiros; },
  ceu() { this.toque(...Regras.CEU.falsos[0]); const k = App.M.k; for (const p of Regras.CEU.pontos) this.toque(...p); return [k, App.M.k, App.M.fim]; },
  async mundo(m) { document.querySelector(`[data-mundo=${m}]`).click(); const r = []; for (;;) { const n = App.nivel; r.push([n + 1, this[m]()]); const t0 = performance.now(); while ($('#cartao').hidden && performance.now() - t0 < 6000) await new Promise(q => setTimeout(q, 100)); if ($('#cartao').hidden) { r.push('SEM CARTÃO'); return r; } $('#seguir').click(); if (App.tela === 'mapa') return r; } }
};
