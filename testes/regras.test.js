const R = require('../js/regras.js'), fs = require('fs'), assert = require('assert');
let ok = 0; const t = (n, f) => { f(); ok++; console.log('ok', n); };
R.LUZ.forEach((f, i) => t('luz ' + (i + 1), () => {
  const ini = f.espelhos.map(e => e.e), s = R.solucoes(f);
  assert(!R.tracar(f, ini).venceu, 'já começa resolvida'); assert(s.length, 'sem solução');
  const st = [...ini]; let n = 0; while (!R.tracar(f, st).venceu) { const d = R.dicaEspelho(f, st); assert(d >= 0 && n++ < 10); st[d] = st[d] === '/' ? '\\' : '/'; }
  console.log('   soluções', s.length, 'de', 2 ** ini.length, '| giros mínimos', n);
}));
const voz = n => assert(fs.existsSync(__dirname + '/../assets/som/en_' + n + '.mp3'), 'falta áudio ' + n);
t('áudios de cores e bichos', () => { Object.values(R.CORES).forEach(c => voz(c.som)); Object.keys(R.BICHOS).forEach(voz); });
R.MAR.forEach((m, i) => t('mar ' + (i + 1), () => m.missoes.forEach(([b, x, y]) => { [b, x, y, x * y].forEach(voz); const e = R.numerosErrados(x, y); assert(e.length >= 3 && !e.includes(x * y)); })));
R.ESPACO.forEach((f, i) => t('espaço ' + (i + 1), () => {
  const seq = f.estrelas.filter(e => e[2] % f.passo === 0).map(e => e[2]).sort((a, b) => a - b);
  seq.forEach((n, k) => { assert.equal(n, f.passo * (k + 1)); voz(n); });
  const hits = f.estrelas.map(() => 0); let tot = 0;
  for (let a = -90; a <= 60; a += 1.5) for (let v = .35; v <= 1; v += .05) {
    tot++; const p = R.lancar(Math.cos(a * Math.PI / 180) * R.PUXA * v, Math.sin(a * Math.PI / 180) * R.PUXA * v), h = new Set(); let s = '';
    while (!s) { s = R.passoVoo(p, f.planetas); f.estrelas.forEach((e, k) => { if (Math.hypot(e[0] - p.x, e[1] - p.y) < R.RAIO_ESTRELA) h.add(k); }); }
    h.forEach(k => hits[k]++);
  }
  console.log('   % de lançamentos que alcançam:', f.estrelas.map((e, k) => e[2] + ':' + (100 * hits[k] / tot).toFixed(1)).join(' '));
  f.estrelas.forEach((e, k) => { assert(hits[k] / tot > .02, 'estrela difícil demais: ' + e[2]); f.planetas.forEach(q => assert(Math.hypot(q.x - e[0], q.y - e[1]) > q.r + 45, 'estrela colada no planeta ' + e[2])); });
}));
t('constelação', () => { R.CEU.pontos.forEach((_, i) => voz(4 * (i + 1))); assert(R.CEU.falsos.every(f => f[2] % 4)); });
console.log(ok, 'testes ok');
