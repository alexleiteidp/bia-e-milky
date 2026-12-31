/* Motor: palco, fundo WebGL, partículas e som. */
const $ = s => document.querySelector(s);
const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sorte = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Palco: 1600x900 lógicos, centralizados na janela ----------
const Palco = { W: 1600, H: 900, s: 1, q: 1, ox: 0, oy: 0, cv: $('#jogo'), px: 0, py: 0,
  medir() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * this.q;
    this.w = w; this.h = h; this.d = d; this.s = Math.min(w / 1600, h / 900); this.ox = (w - 1600 * this.s) / 2; this.oy = (h - 900 * this.s) / 2;
    this.cv.width = w * d; this.cv.height = h * d;
    $('#ui').style.transform = `translate(${this.ox}px,${this.oy}px) scale(${this.s})`;
    Fundo.medir();
  },
  ponto(e) { return { x: (e.clientX - this.ox) / this.s, y: (e.clientY - this.oy) / this.s }; },
  // limites visíveis em coordenadas do palco
  get x0() { return -this.ox / this.s; }, get x1() { return 1600 + this.ox / this.s; }, get y0() { return -this.oy / this.s; }, get y1() { return 900 + this.oy / this.s; },
  // ponto (0..1) da pintura de fundo -> palco
  daImagem(u, v) {
    const wa = this.w / this.h, ia = 16 / 9; let x = (u - .5) * Fundo.zoom, y = (v - .5) * Fundo.zoom;
    if (wa > ia) y *= wa / ia; else x *= ia / wa;
    return { x: ((x + .5) * this.w - this.ox) / this.s, y: ((y + .5) * this.h - this.oy) / this.s };
  } };

// ---------- Imagens ----------
const Img = {};
const carregarImg = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { Img[n] = i; ok(); }; i.onerror = () => no(new Error('imagem ' + n)); i.src = `assets/img/${n}.webp`; });

// Cristal tingido pela cor da luz
const Tinta = {}; const tingir = (n, cor) => Tinta[n + cor] ||= (() => { const i = Img[n], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height * .74); x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0); return c; })();

// ---------- Fundo ----------
const Fundo = { cv: $('#fundo'), zoom: 1.05, atual: null, novo: null, m: 1, energia: 0, escuro: 0, rolar: 0, mx: 0, my: 0, tex: {},
  MODOS: { titulo: 0, ceu: 1, mapa: 2, bg_forest: 3, bg_ocean: 4, bg_space: 5 },
  iniciar() {
    const gl = this.gl = this.cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) { this.c2 = this.cv.getContext('2d'); return; }
    const vs = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;varying vec2 u;uniform sampler2D A,B;uniform float t,m,ma,mb,wa,en,es,ro,zo;uniform vec2 pa;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float est(vec2 p,float g,float lim){vec2 q=p*g,i=floor(q),f=fract(q)-.5;float r=h(i);if(r<lim)return 0.;vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.7;float d=length(f-o);return smoothstep(.09,.0,d)*(.55+.45*sin(t*(1.+3.*h(i+1.3))+r*90.));}
vec3 cena(sampler2D S,float md,vec2 w){
 vec2 c=w-.5;float ia=16./9.;if(wa>ia)c.y*=ia/wa;else c.x*=wa/ia;c/=zo;vec2 v=c+.5;
 if(md<1.5){float pr=smoothstep(.45,1.,v.y);v+=pa*(.002+.012*pr);vec3 k=texture2D(S,v).rgb;
  float l=length((v-vec2(.876,.74))*vec2(1.78,1.));k+=vec3(1.,.55,.16)*.2*(.75+.25*n(vec2(t*5.,1.)))*smoothstep(.3,.0,l);
  if(md>.5){float br=max(k.r,max(k.g,k.b));k+=k*smoothstep(.55,1.,br)*.3*(n(v*vec2(70.,40.)+vec2(t*.9,-t*.6))*2.-1.)*step(v.y,.6);}
  return k;}
 if(md<2.5){float cl=smoothstep(.55,.95,v.y);float il=smoothstep(.1,.25,v.y)*smoothstep(.8,.68,v.y);float col=floor(v.x*3.);
  v.y+=sin(t*.9+col*2.1)*.007*il*smoothstep(0.,.05,abs(fract(v.x*3.)-.0))*smoothstep(1.,.95,fract(v.x*3.));
  v.x+=(fb(v*4.+vec2(t*.05,0.))-.5)*.035*cl;v+=pa*(.004+.014*cl);vec3 k=texture2D(S,v).rgb;
  float s=est(v*vec2(1.78,1.),26.,1.-en*.42)+est(v*vec2(1.78,1.)+3.3,15.,1.-en*.3);k+=s*vec3(1.,.95,.8)*smoothstep(.62,.3,v.y);return k;}
 if(md<3.5){float bo=smoothstep(.25,.6,length((v-.5)*vec2(1.,.9)));v+=pa*(.003+.014*bo);v.x+=sin(t*.7+v.y*7.)*.0014*bo;vec3 k=texture2D(S,v).rgb;
  float cr=smoothstep(.06,.3,max(k.b,k.r)-k.g*.72);k+=k*cr*(.6+2.*en)*(.6+.4*sin(t*1.6+v.x*20.));k*=.92+en*.75;
  float f=fb(v*vec2(3.,5.)+vec2(t*.04,-t*.015));k+=mix(vec3(.03,.09,.11),vec3(.12,.16,.2),en)*smoothstep(.35,.8,f);
  float ra=pow(max(0.,n(vec2(v.x*9.-v.y*3.+t*.07,3.))),3.);k+=vec3(.25,.35,.3)*ra*(1.-v.y)*(.12+en*.5);return k;}
 if(md<4.5){v+=pa*.006;vec2 q=v;q.x=abs(mod(q.x+ro+1.,2.)-1.);float fu=smoothstep(1.,.2,q.y);
  q+=vec2(sin(q.y*22.+t*1.3),cos(q.x*18.+t*1.1))*.0024;vec3 k=texture2D(S,clamp(q,.002,.998)).rgb;
  float ca=pow(1.-abs(n(v*vec2(16.,30.)+vec2(ro*8.+t*.5,t*.6))*2.-1.),5.);k+=vec3(.35,.8,.8)*ca*.3*smoothstep(.45,.0,v.y)*(1.-es);
  float g=n(vec2((v.x-.5)/(v.y*.55+.5)*8.+ro*3.,t*.16));k+=vec3(.2,.55,.6)*pow(g,3.)*fu*.75*(1.-es);
  return k*mix(vec3(1.),vec3(.07,.09,.2),es);}
 v+=pa*.008;vec2 q=v+(vec2(fb(v*3.+t*.03),fb(v*3.+9.-t*.025))-.5)*.05;vec3 k=texture2D(S,clamp(q,.0,1.)).rgb;k*=1.05+.15*sin(t*.4+v.x*3.);
 vec2 z=v*vec2(1.78,1.);k+=vec3(.8,.9,1.)*(est(z+pa*.02,30.,.86)*.8+est(z+pa*.05+5.,13.,.9));return k;}
void main(){vec3 a=cena(A,ma,u);if(m<1.){vec3 b=cena(B,mb,u);float r=(fb(u*vec2(5.,3.2))-.2)/.6,th=m*1.4-.2;float k=smoothstep(th+.03,th-.03,r);float bd=smoothstep(.13,.0,abs(r-th));a=mix(a,b,k)+vec3(1.,.72,.3)*bd*bd*.95;}
 vec2 q=u-.5;a*=1.-dot(q,q)*.5;gl_FragColor=vec4(a,1.);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    this.U = {}; for (const n of ['A', 'B', 't', 'm', 'ma', 'mb', 'wa', 'en', 'es', 'ro', 'zo', 'pa']) this.U[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(this.U.A, 0); gl.uniform1i(this.U.B, 1);
  },
  medir() { const d = Math.min(Palco.d, 1.25) * Palco.q; this.cv.width = Palco.w * d; this.cv.height = Palco.h * d; if (this.gl) this.gl.viewport(0, 0, this.cv.width, this.cv.height); },
  textura(n) {
    if (this.tex[n]) return this.tex[n]; const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, Img[n]);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return this.tex[n] = t;
  },
  ir(n, dur = 1.3) { if (this.novo) { this.atual = this.novo; } if (!this.atual) { this.atual = n; this.novo = null; this.m = 1; return; } if (n === this.atual) { this.novo = null; this.m = 1; return; } this.novo = n; this.m = 0; this.dur = calmo ? .4 : dur; },
  desenhar(t, dt) {
    if (this.novo) { this.m += dt / this.dur; if (this.m >= 1) { this.atual = this.novo; this.novo = null; this.m = 1; } }
    if (!this.atual) return;
    if (!this.gl) { const c = this.c2, i = Img[this.novo || this.atual], k = Math.max(this.cv.width / i.width, this.cv.height / i.height) * this.zoom; c.drawImage(i, (this.cv.width - i.width * k) / 2, (this.cv.height - i.height * k) / 2, i.width * k, i.height * k); if (this.escuro) { c.fillStyle = `rgba(3,5,20,${this.escuro})`; c.fillRect(0, 0, this.cv.width, this.cv.height); } return; }
    this.mx += (Palco.px - this.mx) * .05; this.my += (Palco.py - this.my) * .05;
    const gl = this.gl, U = this.U, b = this.novo || this.atual;
    const ta = this.textura(this.atual), tb = this.textura(b);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb);
    gl.uniform1f(U.t, calmo ? t * .3 : t); gl.uniform1f(U.m, this.novo ? this.m : 1); gl.uniform1f(U.ma, this.MODOS[this.atual]); gl.uniform1f(U.mb, this.MODOS[b]);
    gl.uniform1f(U.wa, Palco.w / Palco.h); gl.uniform1f(U.en, this.energia); gl.uniform1f(U.es, this.escuro); gl.uniform1f(U.ro, this.rolar); gl.uniform1f(U.zo, this.zoom); gl.uniform2f(U.pa, this.mx, this.my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } };

// ---------- Brilhos e partículas ----------
const Brilho = { cache: {}, de(cor) {
  if (this.cache[cor]) return this.cache[cor]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff'); g.addColorStop(.12, cor); g.addColorStop(.4, cor + '55'); g.addColorStop(1, cor + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return this.cache[cor] = c; } };
const brilho = (c, x, y, r, cor, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = lim(a, 0, 1); c.drawImage(Brilho.de(cor), x - r, y - r, r * 2, r * 2); c.restore(); };
const imagem = (c, n, x, y, w, rot = 0, a = 1, sx = 1, sy = 1) => { const i = Img[n], h = w * i.height / i.width; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); c.globalAlpha *= a; c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); };
const texto = (c, s, x, y, tam, cor = '#fff', borda = '#10163a', peso = 800) => { c.font = `${peso} ${tam}px Baloo`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borda) { c.strokeStyle = borda; c.lineWidth = tam * .22; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y); };
const estrelaForma = (c, x, y, r, rot = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); };
const Part = { l: [],
  solta(o) { if (this.l.length < 700) this.l.push({ vx: 0, vy: 0, g: 0, r: 10, v: 1, vida: 1, cor: '#ffe9a0', tipo: 'luz', at: .98, ...o }); },
  explode(x, y, cor, n = 30, f = 420) { for (let i = 0; i < (calmo ? n / 3 : n); i++) { const a = sorte(0, TAU), v = sorte(.15, 1) * f; this.solta({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: sorte(6, 20), vida: sorte(.5, 1.3), cor, tipo: Math.random() < .3 ? 'estrela' : 'luz', at: .94, g: 120 }); } },
  bolha(x, y, r) { this.solta({ x, y, vx: sorte(-20, 20), vy: sorte(-140, -60), r: r || sorte(3, 12), vida: sorte(.8, 2.2), tipo: 'bolha', at: .995 }); },
  anda(dt) { for (const p of this.l) { p.v -= dt / p.vida; p.vx *= Math.pow(p.at, dt * 60); p.vy = p.vy * Math.pow(p.at, dt * 60) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.l = this.l.filter(p => p.v > 0); },
  desenha(c) { for (const p of this.l) {
    if (p.tipo === 'bolha') { c.globalAlpha = Math.min(1, p.v * 2) * .75; c.strokeStyle = '#d8fbff'; c.lineWidth = 2; c.beginPath(); c.arc(p.x + Math.sin(p.v * 14) * 4, p.y, p.r, 0, TAU); c.stroke(); c.fillStyle = '#ffffff44'; c.fill(); c.globalAlpha = 1; }
    else if (p.tipo === 'estrela') { c.globalAlpha = p.v; c.fillStyle = '#fff2b0'; estrelaForma(c, p.x, p.y, p.r * .8, p.v * 5); c.fill(); c.globalAlpha = 1; }
    else brilho(c, p.x, p.y, p.r * 1.6 * (.3 + p.v), p.cor, p.v); } } };

// ---------- Som ----------
const Som = { ctx: null, buf: {}, fila: [], falando: null, musicaLigada: true, vozLigada: true,
  iniciar() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C();
    this.gm = c.createGain(); this.gm.gain.value = .32; this.gv = c.createGain(); this.gv.gain.value = 1.15; this.ge = c.createGain(); this.ge.gain.value = .5; for (const g of [this.gm, this.gv, this.ge]) g.connect(c.destination);
    c.resume(); for (const n of ['intro', 'mapa', 'bom1', 'bom2', 'bom3', 'bom4', 'quase1', 'quase2', 'quase3']) this.pegar(n).catch(() => { });
  },
  pegar(n) { return this.buf[n] ||= fetch(`assets/som/${n}.mp3`).then(r => { if (!r.ok) throw new Error('som ' + n); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).catch(e => { delete this.buf[n]; throw e; }); },
  async musica(n) {
    if (!this.ctx || this.mus === n) return; this.mus = n; const velho = this.fonteM;
    if (velho) { velho.g.gain.setTargetAtTime(0, this.ctx.currentTime, .5); setTimeout(() => { try { velho.s.stop(); } catch { } }, 2500); this.fonteM = null; }
    try { const b = await this.pegar(n); if (this.mus !== n) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; s.connect(g); g.connect(this.gm); g.gain.value = 0; g.gain.setTargetAtTime(1, this.ctx.currentTime, .8); s.start(); this.fonteM = { s, g }; } catch { this.mus = null; }
  },
  volumes() { if (!this.ctx) return; const t = this.ctx.currentTime; this.gm.gain.setTargetAtTime(this.musicaLigada ? (this.falando ? .1 : .32) : 0, t, .25); },
  parar() { this.fila = []; this.vez = (this.vez || 0) + 1; if (this.falando) { try { this.falando.s?.stop(); } catch { } this.falando = null; } this.aoFim?.(); this.volumes(); },
  // itens: ids de áudio; opções: cortar a fala atual, só se estiver em silêncio
  falar(itens, { cortar = false, seLivre = false } = {}) {
    if (seLivre && (this.falando || this.fila.length)) return; if (cortar) this.parar();
    this.fila.push(...[].concat(itens)); if (!this.falando) this.proximo();
  },
  async proximo() {
    const n = this.fila.shift(); if (!n) { this.falando = null; this.aoFim?.(); this.volumes(); return; }
    const vez = this.vez = (this.vez || 0) + 1; this.falando = { n }; this.aoFalar?.(n); this.volumes();
    const legenda = () => setTimeout(() => { if (vez === this.vez) this.proximo(); }, n.startsWith('en_') ? 500 : 5500);
    if (!this.ctx || !this.vozLigada) return legenda();
    try { const b = await this.pegar(n); if (vez !== this.vez) return; const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.gv); s.onended = () => { if (vez === this.vez) this.proximo(); }; s.start(); this.falando = { n, s }; } catch { if (vez === this.vez) legenda(); }
  },
  nota(f, d = .25, tipo = 'sine', v = .4, desl = 0, q = 0) { const c = this.ctx; if (!c || !this.vozLigada && !this.musicaLigada) return; const t = c.currentTime + q, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (desl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * desl), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.ge); o.start(t); o.stop(t + d + .05); },
  toque() { this.nota(520, .12, 'triangle', .35, 1.5); }, espelho() { this.nota(900, .18, 'triangle', .3, 1.35); this.nota(1800, .3, 'sine', .12, 1, .03); },
  certo() { [659, 784, 988, 1319].forEach((f, i) => this.nota(f, .5, 'triangle', .32, 0, i * .07)); }, vitoria() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.nota(f, .8, 'triangle', .3, 0, i * .1); this.nota(f * 2, .9, 'sine', .1, 0, i * .1 + .04); }); },
  ops() { this.nota(330, .22, 'sine', .4, .7); this.nota(250, .3, 'sine', .35, .75, .13); }, bum() { this.nota(140, .4, 'triangle', .6, .4); }, voa() { this.nota(220, .7, 'sawtooth', .12, 4); this.nota(110, .7, 'triangle', .4, 5); },
  latido() { this.nota(720, .09, 'square', .13, .6); this.nota(820, .11, 'square', .13, .55, .16); } };
