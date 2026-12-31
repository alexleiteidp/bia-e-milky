/* Telas, progresso, dicas do papai e laço principal. */
const FALAS = {
  intro: 'Bia! Milky! Aqui é o papai, no rádio. Olhem para o céu... as estrelas sumiram! Elas caíram em três mundos diferentes. Vocês topam trazê-las de volta?',
  mapa: 'Escolham um mundo para começar. Se precisarem de ajuda, é só tocar no rádio. Eu estou sempre por perto.',
  w1_intro: 'Esta é a Floresta de Cristal. A luz anda sempre em linha reta, até encontrar um espelho! Toque nos espelhos para virar a luz e acender os cristais.',
  w1_1: 'Siga o raio com o dedo. Onde ele bate no espelho, faz uma curva. Qual espelho está mandando a luz para o lado errado?',
  w1_2: 'Os números são a força da luz. Quando o raio passa pela lente vezes 3, a força fica três vezes maior. Quanto dá 2 vezes 3?',
  w1_3: 'Misturar luz não é igual a misturar tinta! Luz vermelha com luz verde vira amarela. Em inglês, yellow.',
  w1_4: 'A luz branca é feita de vermelho, verde e azul, todos juntos. Some as três forças para chegar ao número do cristal.',
  w2_intro: 'Bem-vindos ao Mar das Bolhas! Segure para encher o submarino de ar: ele fica leve e sobe. Solte, e a água entra: ele fica pesado e desce.',
  w2_1: 'Primeiro, descubra o bicho em inglês. Depois, faça a conta. Só vale o bicho certo com o número certo!',
  w2_2: 'Multiplicar é somar grupos iguais. 4 vezes 3 é o mesmo que 3, mais 3, mais 3, mais 3.',
  w2_3: 'Aqui embaixo, a luz do Sol não chega. Por isso, muitos animais fabricam a própria luz! Use o farol e procure com calma.',
  w3_intro: 'Chegamos ao espaço! Puxe a cápsula do Milky para trás e solte, como um estilingue. Mas cuidado: os planetas puxam tudo para perto deles. Isso se chama gravidade.',
  w3_1: 'Pegue as estrelas na ordem, contando de 3 em 3. Three, six, nine... qual vem depois?',
  w3_2: 'Quanto mais massa tem o planeta, mais forte ele puxa. Use essa curva a seu favor, para chegar aonde a linha reta não chega!',
  w3_3: 'Errar o lançamento faz parte. Os cientistas também testam, observam e tentam de novo. Mude só um pouquinho a mira.',
  w4_intro: 'Vocês conseguiram! Agora, devolvam as estrelas ao céu. Liguem os pontos contando de 4 em 4, e vejam que desenho aparece.',
  w4_1: 'Some 4 ao último número. Se você estava no 12, vá para o 16.',
  final: 'Olhem só... é o Milky! E sabem o que é mais bonito? Em inglês, a nossa galáxia, a Via Láctea, se chama Milky Way. O caminho das estrelas sempre teve o nome dele. Parabéns, exploradores. Estou muito orgulhoso de vocês!',
  bom1: 'Isso aí!', bom2: 'Muito bem!', bom3: 'Que cabeça boa!', bom4: 'Perfeito! O Milky até abanou o rabo!', quase1: 'Quase! Tente mais uma vez.', quase2: 'Calma, olhe de novo.', quase3: 'Errar também é aprender.'
};
const ROTEIRO = {
  luz: { nome: 'Floresta de Cristal', abre: ['w1_intro', 'w1_2', 'w1_3', 'w1_4'], dica: ['w1_1', 'w1_2', 'w1_3', 'w1_4'],
    fatos: ['A luz viaja a cerca de 300 mil quilômetros por segundo. Da Lua até aqui, leva pouco mais de 1 segundo!', 'No jogo, a lente multiplica a força da luz. Na vida real, ela junta a luz num ponto só, como faz uma lupa.', 'A tela que você está vendo usa só luz vermelha, verde e azul. Misturando as três, ela cria milhões de cores.', 'O arco-íris é a luz branca do Sol separada em cores por gotinhas de água.'],
    pal: [['blue'], ['green'], ['red', 'yellow'], ['white']] },
  mar: { nome: 'Mar das Bolhas', abre: ['w2_intro', 'w2_2', 'w2_3'], dica: ['w2_1', 'w2_2', 'w2_3'],
    fatos: ['Perto da superfície fica a zona iluminada. A luz do Sol só consegue iluminar bem os primeiros 200 metros do mar.', 'O polvo tem três corações, e o sangue dele é azul!', 'Abaixo de 1.000 metros é sempre noite. Muitos animais de lá brilham sozinhos: é a bioluminescência.'], pal: [['turtle', 'whale', 'crab', 'dolphin'], ['octopus', 'shark', 'seahorse'], ['jellyfish']] },
  espaco: { nome: 'Caminho dos Planetas', abre: ['w3_intro', 'w3_2', null], dica: ['w3_1', 'w3_2', 'w3_3'],
    fatos: ['Na Lua, a gravidade é seis vezes mais fraca do que na Terra. Você pularia bem mais alto!', 'Em Marte, o pôr do sol é azulado.', 'Júpiter é tão grande que caberiam mais de mil Terras dentro dele.'], pal: [['3', '6', '9', '12'], ['5', '10', '15', '20'], ['18', '24', '30']] },
  ceu: { nome: 'O céu de volta', abre: ['w4_intro'], dica: ['w4_1'], fatos: ['A Via Láctea tem pelo menos 100 bilhões de estrelas. O nosso Sol é uma delas.'], pal: [['milkyway']] }
};
const PALAVRAS = { red: 'vermelho', green: 'verde', blue: 'azul', yellow: 'amarelo', white: 'branco', octopus: 'polvo', turtle: 'tartaruga', whale: 'baleia', shark: 'tubarão', jellyfish: 'água-viva', seahorse: 'cavalo-marinho', dolphin: 'golfinho', crab: 'caranguejo', 3: ['three', '3'], 5: ['five', '5'], 6: ['six', '6'], 9: ['nine', '9'], 10: ['ten', '10'], 12: ['twelve', '12'], 15: ['fifteen', '15'], 18: ['eighteen', '18'], 20: ['twenty', '20'], 24: ['twenty-four', '24'], 30: ['thirty', '30'], milkyway: ['Milky Way', 'Via Láctea'] };
const pal = k => { const v = PALAVRAS[k]; return Array.isArray(v) ? v : [k, v]; };

const App = { tela: 'carregando', mundo: null, nivel: 0, voo: [], tm: [],
  p: (() => { const z = { luz: 0, mar: 0, espaco: 0, ceu: 0 }; try { return { ...z, ...JSON.parse(localStorage.getItem('bia-milky') || '{}') }; } catch { return z; } })(),
  salvar() { try { localStorage.setItem('bia-milky', JSON.stringify(this.p)); } catch { } },
  get estrelas() { return this.p.luz + this.p.mar + this.p.espaco + this.p.ceu; },
  depois(ms, f) { this.tm.push(setTimeout(f, ms)); }, limpa() { this.tm.forEach(clearTimeout); this.tm = []; },
  mostrar(t) { this.tela = t; document.body.dataset.tela = t; for (const e of document.querySelectorAll('.tela')) e.hidden = !e.dataset.em.split(' ').includes(t); $('#cartao').hidden = true; $('#caderno').hidden = true; Part.l = []; this.voo = []; $('#baloes').textContent = ''; },
  titulo() { this.limpa(); Som.parar(); this.mundo = null; $('#via').hidden = true; this.mostrar('titulo'); Fundo.ir(this.p.ceu ? 'ceu' : 'titulo'); $('#comecar').textContent = this.estrelas ? 'Continuar' : 'Começar'; },
  comecar() { Som.iniciar(); Som.toque(); Som.musica('musica1'); if (this.estrelas) return this.mapa(); this.mostrar('prologo'); Fundo.ir('mapa'); Som.falar('intro', { cortar: true }); },
  mapa() {
    this.limpa(); const primeiro = !this.estrelas; $('#via').hidden = true; this.mundo = null; Fundo.energia = 0; Fundo.escuro = 0; this.mostrar('mapa'); Fundo.ir('mapa'); Fundo.energia = this.estrelas / 11; Som.musica('musica1'); if (primeiro) Som.falar('mapa', { cortar: true }); else Som.parar();
    this.posMapa(); $('#total').textContent = this.estrelas;
    for (const k of ['luz', 'mar', 'espaco']) { const b = $(`[data-mundo=${k}]`), n = Mundos[k].niveis; b.querySelector('.est').innerHTML = Array.from({ length: n }, (_, i) => `<img src="assets/img/estrela.webp" alt="" class="${i < this.p[k] ? '' : 'falta'}">`).join(''); b.setAttribute('aria-label', `${ROTEIRO[k].nome}: ${this.p[k]} de ${n} estrelas`); }
    const f = $('#irceu'), ok = this.p.luz + this.p.mar + this.p.espaco >= 10; f.hidden = !ok; $('#faltam').hidden = ok; $('#faltam').textContent = `Faltam ${10 - this.p.luz - this.p.mar - this.p.espaco} estrelas para acender o céu`;
  },
  posMapa() { [['luz', .195, .655], ['mar', .5, .655], ['espaco', .805, .655]].forEach(([k, u, v]) => { const p = Palco.daImagem(u, v), b = $(`[data-mundo=${k}]`); b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; }); },
  jogar(m, n) {
    this.limpa(); Som.toque(); this.mundo = m; n = n ?? (this.p[m] >= Mundos[m].niveis ? 0 : this.p[m]); this.nivel = n; this.mostrar('jogo'); const M = this.M = Mundos[m]; Fundo.ir(M.fundo); Som.musica(M.musica); Som.parar();
    document.body.dataset.fase = m; $('#btnRadio').hidden = false; $('#nome').textContent = M.niveis > 1 ? `${ROTEIRO[m].nome} · fase ${n + 1} de ${M.niveis}` : ROTEIRO[m].nome;
    const a = ROTEIRO[m].abre[n]; if (a) Som.falar(a); M.iniciar(n); if (m === 'mar' && n === 0) Som.falar('w2_1');
  },
  missao(h, k = 0, n = 0) { $('#missao').hidden = !h; $('#missao .txt').innerHTML = h; $('#missao .pontos').innerHTML = n ? Array.from({ length: n }, (_, i) => `<s class="${i < k ? 'ok' : ''}"></s>`).join('') : ''; },
  balao(t, x, y) { const d = document.createElement('div'); d.className = 'balao'; d.textContent = t; d.style.left = lim(x, 260, 1340) + 'px'; d.style.top = lim(y, 190, 760) + 'px'; $('#baloes').append(d); setTimeout(() => d.remove(), 2300); },
  estrela(x, y) { this.voo.push({ x, y, t: 0 }); },
  venceu(espera) {
    const m = this.mundo, n = this.nivel; this.p[m] = Math.max(this.p[m], n + 1); this.salvar(); Som.falar(['bom1', 'bom2', 'bom3', 'bom4'][Math.random() * 4 | 0]);
    this.depois(espera, () => { const R = ROTEIRO[m], ult = n + 1 >= Mundos[m].niveis; Som.vitoria(); $('#fato').textContent = R.fatos[n]; $('#palavras').innerHTML = this.botoes(R.pal[n]); const b = $('#seguir'); b.textContent = ult ? 'Voltar ao mapa' : 'Próxima fase'; b.onclick = () => ult ? this.mapa() : this.jogar(m, n + 1); $('#cartao').hidden = false; b.focus({ preventScroll: true }); });
  },
  botoes(l) { return l.map(k => `<button class="palavra" data-som="${k}"><b>${pal(k)[0]}</b> <span>${pal(k)[1]}</span></button>`).join(''); },
  final() { $('#btnRadio').hidden = true; this.p.ceu = 1; this.salvar(); this.depois(9500, () => { $('#via').hidden = false; $('#via').classList.add('vem'); }); this.depois(21000, () => { this.mostrar('fim'); $('#via').hidden = true; Som.vitoria(); Som.falar('en_milkyway'); const n = $('#nomeCert'); n.value ||= 'Bia e Milky'; }); },
  dica() { const d = ROTEIRO[this.mundo]?.dica[this.nivel]; if (!d || this.M.fim) return; Som.falar(d, { cortar: true }); this.M.dica(); },
  abrirCaderno() { Som.iniciar(); Som.toque(); let ps = [], fs = []; for (const m in ROTEIRO) for (let i = 0; i < this.p[m]; i++) { ps.push(...ROTEIRO[m].pal[i]); fs.push(ROTEIRO[m].fatos[i]); } $('#cadPal').innerHTML = ps.length ? this.botoes(ps) : '<p>As palavras em inglês que você descobrir aparecem aqui.</p>'; $('#cadFatos').innerHTML = fs.map(f => `<li>${f}</li>`).join('') || '<li>As descobertas de ciências aparecem aqui.</li>'; $('#caderno').hidden = false; $('#fecharCad').focus({ preventScroll: true }); },
  desenha(c, t, dt) {
    if (this.tela === 'jogo') { this.M.anda(dt, t); this.M.desenha(c, t); }
    if (this.tela === 'titulo') { if (Math.random() < dt * (this.p.ceu ? .5 : 1.1)) this.cad = [...(this.cad || []), { x: sorte(Palco.x0 + 200, Palco.x1), y: Palco.y0 - 40, v: sorte(420, 700), r: sorte(12, 24), a: sorte(0, 6) }]; for (const s of this.cad || []) { s.x -= s.v * .55 * dt; s.y += s.v * .62 * dt; s.a += dt * 4; Part.solta({ x: s.x, y: s.y, r: s.r * .8, vida: .9, cor: '#ffdf8a' }); c.globalAlpha = lim((560 - s.y) / 160, 0, 1); brilho(c, s.x, s.y, s.r * 3.4, '#ffd76a', c.globalAlpha); c.fillStyle = '#ffe9a0'; estrelaForma(c, s.x, s.y, s.r, s.a); c.fill(); c.globalAlpha = 1; } this.cad = (this.cad || []).filter(s => s.y < 560); }
    if (this.tela === 'fim' && Math.random() < dt * 8) Part.explode(sorte(Palco.x0, Palco.x1), sorte(40, 420), ['#ffe9a0', '#ff9bd2', '#9ff3ff', '#c9b1ff'][Math.random() * 4 | 0], 12, 240);
    Part.anda(dt); Part.desenha(c);
    for (const s of this.voo) { s.t += dt / 1.5; const k = lim(s.t, 0, 1), e = k * k * (3 - 2 * k), x = mix(s.x, 800, e), y = mix(s.y, 440, e) - Math.sin(k * Math.PI) * 130; brilho(c, x, y, 190, '#ffd76a', .9 * (1 - lim((s.t - 1) * 3, 0, 1))); imagem(c, 'estrela', x, y, mix(40, 200, e), Math.sin(s.t * 9) * .2, 1 - lim((s.t - 1) * 3, 0, 1)); Part.solta({ x, y, vx: sorte(-80, 80), vy: sorte(-80, 80), r: 12, vida: .7, cor: '#ffe27a' }); }
    this.voo = this.voo.filter(s => s.t < 1.35);
  } };

// ---------- Legendas do rádio ----------
Som.aoFalar = n => { const r = $('#legenda'); if (FALAS[n]) { r.hidden = false; $('#legenda p').textContent = FALAS[n]; document.body.classList.add('radio'); } else { r.hidden = true; document.body.classList.remove('radio'); } };
Som.aoFim = () => { $('#legenda').hidden = true; document.body.classList.remove('radio'); };

// ---------- Entrada ----------
const alvoUI = e => e.target.closest('button,input,.painel');
addEventListener('pointerdown', e => { if (App.tela !== 'jogo' || alvoUI(e) || !$('#cartao').hidden) return; e.preventDefault(); App.M.baixa?.(Palco.ponto(e)); });
addEventListener('pointermove', e => { Palco.px = e.clientX / innerWidth * 2 - 1; Palco.py = e.clientY / innerHeight * 2 - 1; if (App.tela === 'jogo') App.M.move?.(Palco.ponto(e)); });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => App.tela === 'jogo' && App.M.solta?.());
addEventListener('contextmenu', e => { if (App.tela === 'jogo') e.preventDefault(); });
addEventListener('keydown', e => { if (App.tela !== 'jogo' || !$('#cartao').hidden) return; if (App.mundo === 'mar' && [' ', 'ArrowUp'].includes(e.key) && !e.target.closest('button')) { e.preventDefault(); App.M.segura = true; } if (e.key === 'h' || e.key === 'H') App.dica(); });
addEventListener('keyup', e => { if (App.tela === 'jogo' && App.mundo === 'mar' && [' ', 'ArrowUp'].includes(e.key)) App.M.segura = false; });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const q = b.id;
  if (b.dataset.mundo) App.jogar(b.dataset.mundo); else if (b.dataset.som) { Som.iniciar(); Som.falar('en_' + b.dataset.som, { cortar: true }); }
  else if (q === 'comecar') App.comecar(); else if (q === 'partiu') { Som.parar(); App.mapa(); } else if (q === 'irceu') App.jogar('ceu', 0); else if (q === 'voltar') App.mapa(); else if (q === 'btnRadio') App.dica(); else if (q === 'repetir') App.M.falaMissao();
  else if (b.classList.contains('abreCad')) App.abrirCaderno(); else if (q === 'fecharCad') $('#caderno').hidden = true; else if (q === 'fimMapa') App.mapa(); else if (q === 'fimTitulo') App.titulo();
  else if (q === 'btnSom') { Som.iniciar(); const l = !Som.musicaLigada; Som.musicaLigada = l; Som.volumes(); b.setAttribute('aria-pressed', l); b.setAttribute('aria-label', l ? 'Desligar a música' : 'Ligar a música'); }
  if (!['seguir', 'comecar'].includes(q)) b.blur();
});
addEventListener('resize', () => { Palco.medir(); if (App.tela === 'mapa') App.posMapa(); });
document.addEventListener('visibilitychange', () => { if (Som.ctx) document.hidden ? Som.ctx.suspend() : Som.ctx.resume(); });

// ---------- Início ----------
let ant = 0, soma = 0, qd = 0, antes = 0, ajuste = true; function quadro(ms) {
  const t = ms / 1000, bruto = t - ant || 0, dt = Math.min(.05, bruto); ant = t;
  // Aparelho lento: baixa a resolução só se isso realmente acelerar o jogo
  if (ajuste && bruto < .3) { qd++; soma += bruto; if (qd >= 90) { const m = soma / qd; if (antes && m > antes * .88) { Palco.q = Math.min(1, Palco.q / .78); ajuste = false; Palco.medir(); } else if (m > 1 / 40 && Palco.q > .62) { antes = m; Palco.q *= .78; Palco.medir(); } else antes = 0; qd = soma = 0; } } Fundo.desenhar(t, Math.min(.25, bruto)); const c = Palco.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, Palco.cv.width, Palco.cv.height); const k = Palco.s * Palco.d; c.setTransform(k, 0, 0, k, Palco.ox * Palco.d, Palco.oy * Palco.d); App.desenha(c, t, dt); requestAnimationFrame(quadro);
}
(async () => {
  const nomes = ['titulo', 'ceu', 'mapa', 'bg_forest', 'bg_ocean', 'bg_space', 'estrela', 'lampada', 'cristal', 'lente', 'pedra', 'sub', 'astro', 'marte', 'jupiter', 'lua', 'netuno', ...Object.keys(Regras.BICHOS)]; let k = 0;
  try { await Promise.all([document.fonts.load('800 40px Baloo'), ...nomes.map(n => carregarImg(n).then(() => { $('#barra i').style.width = ++k / nomes.length * 100 + '%'; }))]); Fundo.iniciar(); Palco.medir(); App.titulo(); requestAnimationFrame(quadro); }
  catch (e) { $('#carregando p').textContent = 'Não consegui carregar o jogo. Confira a internet e recarregue a página.'; console.error(e); }
})();
