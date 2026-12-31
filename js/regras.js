/* Regras puras do jogo (sem tela): dá para testar no Node. */
const Regras = (() => {
  // ---------- Mundo 1: luz ----------
  // Cores em bits: vermelho 1, verde 2, azul 4 (mistura aditiva).
  const CORES = {
    1: { en: 'RED', pt: 'vermelho', hex: '#ff4d5e', som: 'red' },
    2: { en: 'GREEN', pt: 'verde', hex: '#43f08a', som: 'green' },
    4: { en: 'BLUE', pt: 'azul', hex: '#4aa8ff', som: 'blue' },
    3: { en: 'YELLOW', pt: 'amarelo', hex: '#ffe14d', som: 'yellow' },
    5: { en: 'MAGENTA', pt: 'magenta', hex: '#ff6bf0', som: 'magenta' },
    6: { en: 'CYAN', pt: 'ciano', hex: '#5ff4ff', som: 'cyan' },
    7: { en: 'WHITE', pt: 'branco', hex: '#ffffff', som: 'white' }
  };
  const COLS = 9, LINS = 5;
  const DIR = { L: [1, 0], O: [-1, 0], N: [0, -1], S: [0, 1] };
  const VIRA = { // espelho "/" e "\"
    '/': { L: 'N', N: 'L', O: 'S', S: 'O' },
    '\\': { L: 'S', S: 'L', O: 'N', N: 'O' }
  };
  const LUZ = [
    { lampadas: [{ x: 0, y: 2, d: 'L', cor: 4, f: 2 }],
      cristais: [{ x: 8, y: 0, cor: 4, alvo: 2 }],
      espelhos: [{ x: 4, y: 2, e: '\\' }, { x: 4, y: 0, e: '\\' }],
      lentes: [], pedras: [[6, 2], [2, 0], [6, 4]] },
    { lampadas: [{ x: 0, y: 2, d: 'L', cor: 2, f: 2 }],
      cristais: [{ x: 8, y: 2, cor: 2, alvo: 6 }],
      espelhos: [{ x: 2, y: 2, e: '\\' }, { x: 2, y: 0, e: '\\' }, { x: 8, y: 0, e: '/' }, { x: 2, y: 4, e: '\\' }, { x: 8, y: 4, e: '/' }],
      lentes: [{ x: 5, y: 0, m: 3 }, { x: 5, y: 4, m: 2 }], pedras: [[5, 2]] },
    { lampadas: [{ x: 0, y: 1, d: 'L', cor: 1, f: 2 }, { x: 0, y: 4, d: 'L', cor: 2, f: 4 }],
      cristais: [{ x: 8, y: 2, cor: 3, alvo: 10 }],
      espelhos: [{ x: 2, y: 1, e: '\\' }, { x: 2, y: 0, e: '\\' }, { x: 8, y: 0, e: '/' }, { x: 2, y: 2, e: '\\' }, { x: 8, y: 4, e: '\\' }],
      lentes: [{ x: 5, y: 0, m: 3 }, { x: 5, y: 2, m: 2 }], pedras: [[4, 3], [6, 1]] },
    { lampadas: [{ x: 0, y: 2, d: 'L', cor: 1, f: 2 }, { x: 0, y: 4, d: 'L', cor: 2, f: 4 }, { x: 8, y: 0, d: 'S', cor: 4, f: 1 }],
      cristais: [{ x: 4, y: 2, cor: 7, alvo: 12 }],
      espelhos: [{ x: 1, y: 2, e: '\\' }, { x: 1, y: 0, e: '\\' }, { x: 4, y: 0, e: '/' }, { x: 1, y: 4, e: '\\' }, { x: 4, y: 4, e: '/' }, { x: 8, y: 2, e: '\\' }],
      lentes: [{ x: 2, y: 0, m: 3 }, { x: 2, y: 4, m: 2 }, { x: 6, y: 2, m: 2 }], pedras: [[6, 4], [6, 0]] }
  ];
  function tracar(fase, estados) {
    const em = (l, x, y) => l.findIndex(o => o.x === x && o.y === y);
    const segs = [], cristais = fase.cristais.map(() => ({ cor: 0, f: 0 })), tocados = new Set();
    for (const lamp of fase.lampadas) {
      let { x, y, d, f } = lamp, ini = [x, y], rot = true;
      const vistos = new Set();
      for (let i = 0; i < 200; i++) {
        const nx = x + DIR[d][0], ny = y + DIR[d][1];
        const fim = (t, px, py) => { segs.push({ a: ini, b: [px, py], cor: lamp.cor, f, rot, fim: t }); rot = false; ini = [px, py]; };
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= LINS) { fim('fora', x + DIR[d][0] * .75, y + DIR[d][1] * .75); break; }
        x = nx; y = ny;
        const c = em(fase.cristais, x, y);
        if (c >= 0) { fim('cristal', x, y); cristais[c].cor |= lamp.cor; cristais[c].f += f; break; }
        if (fase.pedras.some(p => p[0] === x && p[1] === y) || em(fase.lampadas, x, y) >= 0) { fim('pedra', x - DIR[d][0] * .35, y - DIR[d][1] * .35); break; }
        const l = em(fase.lentes, x, y);
        if (l >= 0) { fim('lente', x, y); f *= fase.lentes[l].m; rot = true; continue; }
        const e = em(fase.espelhos, x, y);
        if (e >= 0) {
          fim('espelho', x, y); tocados.add(e); d = VIRA[estados[e]][d];
          const k = e + d; if (vistos.has(k)) break; vistos.add(k);
        }
      }
    }
    const acesos = cristais.map((c, i) => c.cor === fase.cristais[i].cor && c.f === fase.cristais[i].alvo);
    return { segs, cristais, acesos, tocados, venceu: acesos.every(Boolean) };
  }
  function solucoes(fase) {
    const n = fase.espelhos.length, r = [];
    for (let k = 0; k < 1 << n; k++) {
      const st = fase.espelhos.map((_, i) => k >> i & 1 ? '/' : '\\');
      if (tracar(fase, st).venceu) r.push(st);
    }
    return r;
  }
  // Espelho a girar para se aproximar da solução mais próxima
  function dicaEspelho(fase, estados) {
    let m = null, dm = 99;
    for (const s of solucoes(fase)) { const d = s.filter((v, i) => v !== estados[i]).length; if (d < dm) { dm = d; m = s; } }
    return m ? m.findIndex((v, i) => v !== estados[i]) : -1;
  }

  // ---------- Mundo 2: mar ----------
  const BICHOS = { octopus: 'polvo', turtle: 'tartaruga', whale: 'baleia', shark: 'tubarão', jellyfish: 'água-viva', seahorse: 'cavalo-marinho', dolphin: 'golfinho', crab: 'caranguejo' };
  const MAR = [
    { zona: 'SUNLIGHT ZONE', escuro: 0, vel: 150, missoes: [['turtle', 2, 3], ['whale', 2, 5], ['crab', 3, 3], ['dolphin', 2, 4]] },
    { zona: 'TWILIGHT ZONE', escuro: .45, vel: 175, missoes: [['octopus', 3, 4], ['shark', 4, 5], ['seahorse', 3, 6], ['jellyfish', 2, 8]] },
    { zona: 'MIDNIGHT ZONE', escuro: .93, vel: 165, missoes: [['jellyfish', 4, 6], ['octopus', 5, 6], ['whale', 4, 7], ['crab', 4, 9]] }
  ];
  const numerosErrados = (a, b) => [...new Set([a + b, a * b + a, a * b - a, a * b + 1, a * b - 1, a * (b + 1) + 1])].filter(n => n > 1 && n !== a * b);

  // ---------- Mundo 3: espaço ----------
  const ESPACO = [
    { passo: 3, nomes: 'THREE', planetas: [{ x: 820, y: 520, r: 92, m: 1.0, img: 'lua', en: 'MOON' }],
      estrelas: [[560, 330, 3], [800, 260, 6], [1080, 270, 9], [1200, 640, 12], [560, 700, 8], [1040, 760, 10]] },
    { passo: 5, nomes: 'FIVE', planetas: [{ x: 700, y: 300, r: 84, m: 1.5, img: 'marte', en: 'MARS' }, { x: 1140, y: 620, r: 110, m: 2.2, img: 'netuno', en: 'NEPTUNE' }],
      estrelas: [[560, 520, 5], [880, 470, 10], [1010, 230, 15], [1200, 370, 20], [1290, 200, 18], [800, 740, 12]] },
    { passo: 6, nomes: 'SIX', planetas: [{ x: 860, y: 470, r: 150, m: 4.2, img: 'jupiter', en: 'JUPITER' }, { x: 1300, y: 260, r: 56, m: .6, img: 'lua', en: 'MOON' }],
      estrelas: [[520, 440, 6], [700, 220, 12], [1060, 200, 18], [1190, 620, 24], [1010, 760, 30], [600, 720, 20], [1390, 520, 16]] }
  ];
  const BASE = { x: 190, y: 610 }, G = 5.2e6, VMAX = 780, PUXA = 230, RAIO_ESTRELA = 52, DT = 1 / 120;
  function passoVoo(p, planetas) {
    let ax = 0, ay = 0;
    for (const q of planetas) { const dx = q.x - p.x, dy = q.y - p.y, d2 = Math.max(dx * dx + dy * dy, 1600), d = Math.sqrt(d2), a = G * q.m / d2; ax += a * dx / d; ay += a * dy / d; }
    p.vx += ax * DT; p.vy += ay * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.t = (p.t || 0) + DT;
    for (const q of planetas) if (Math.hypot(q.x - p.x, q.y - p.y) < q.r + 18) return 'bateu';
    if (p.x < -350 || p.x > 1950 || p.y < -450 || p.y > 1350 || p.t > 9) return 'fora';
    return '';
  }
  const lancar = (dx, dy) => { const d = Math.hypot(dx, dy) || 1, k = Math.min(d, PUXA) / PUXA * VMAX; return { x: BASE.x, y: BASE.y, vx: dx / d * k, vy: dy / d * k, t: 0 }; };

  // ---------- Final: constelação ----------
  const CEU = {
    passo: 4,
    pontos: [[372, 327], [262, 127], [452, 211], [612, 211], [802, 127], [692, 327], [664, 447], [572, 535], [492, 535], [400, 447]],
    falsos: [[150, 285, 10], [532, 105, 14], [905, 335, 22], [220, 485, 30], [820, 505, 34]],
    extras: [[472, 351], [592, 351], [532, 435]]
  };
  return { CORES, COLS, LINS, LUZ, tracar, solucoes, dicaEspelho, BICHOS, MAR, numerosErrados, ESPACO, BASE, PUXA, RAIO_ESTRELA, DT, passoVoo, lancar, CEU };
})();
if (typeof module !== 'undefined') module.exports = Regras;
