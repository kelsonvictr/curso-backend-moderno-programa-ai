// Vídeos do Cap 05 (Backend Moderno) · Programa AI
// Motor do Fullstack, Caps 13b/14 (renderer, sala, fábrica de peças), copiado de classcontent.digital/materiais/fullstack/tooling/videos.
// O gerar.py cola: motor.js + cena-nuvem.js + rodape.js.
// Tudo é função do tempo t (hf-seek).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const T = window.T, EV = T.ev;
const root = document.getElementById('root');
const W = +root.dataset.width, H = +root.dataset.height, VERT = H > W;
const TOP = 0.5; // altura do tampo da placa

// ---------- utilidades de tempo ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const backOut = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const inOut = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const bounce = x => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375;
  return n * (x -= 2.625 / d) * x + .984375;
};
const pop = (t, t0, d = .4) => (t < t0 ? 0 : backOut(prog(t, t0, d)));
const queda = (t, t0, d = .7) => (1 - bounce(prog(t, t0, d))) * 4; // deslocamento em y
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const escala = (g, k) => { g.scale.setScalar(Math.max(.001, k)); g.visible = k > .001; };

// ---------- renderer, cena, luz ----------
const canvas = document.getElementById('cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#efe3cf');
const camera = new THREE.PerspectiveCamera(VERT ? 50 : 32, W / H, 0.1, 200);

const hemi = new THREE.HemisphereLight('#fff6e8', '#9a7350', 1.5); scene.add(hemi);
const amb = new THREE.AmbientLight('#ffffff', 0.35); scene.add(amb);
const sol = new THREE.DirectionalLight('#fff1dc', 2.6);
sol.position.set(9, 16, 11);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
scene.add(sol);

// ---------- fábrica de peças ----------
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o });
function caixa(w, h, d, cor, r = .12) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), typeof cor === 'string' ? mat(cor) : cor);
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w, h, d, mesh: m }; return g;
}
function cilindro(r, h, cor, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), typeof cor === 'string' ? mat(cor) : cor);
  m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2;
  const g = new THREE.Group(); g.add(m); g.userData = { w: r * 2, h, d: r * 2, mesh: m }; return g;
}
const TEXTOS = []; // etiquetas desenhadas em canvas: redesenhadas quando a fonte termina de carregar
function pintaTexto(c, txt, { w = 512, h = 160, bg = '#ffffff', fg = '#22252c', raio = 40, peso = 900, escala = .62, mono = false } = {}) {
  const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, raio); x.fill(); }
  const fam = mono ? 'Menlo, monospace' : 'Nunito';
  let tam = h * escala; x.font = `${peso} ${tam}px ${fam}`;
  while (x.measureText(txt).width > w * .86 && tam > 10) { tam -= 2; x.font = `${peso} ${tam}px ${fam}`; }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + tam * .04);
}
function texturaTexto(txt, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 160;
  pintaTexto(c, txt, o);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  TEXTOS.push(() => { pintaTexto(c, txt, o); tx.needsUpdate = true; });
  return tx;
}
function rotulo(txt, w, h, o = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturaTexto(txt, { w: 512, h: Math.round(512 * h / w), ...o }), transparent: true, toneMapped: false }));
}
function naFrente(g, txt, o = {}) { // etiqueta branca na face da frente (+z)
  const { w, h, d } = g.userData; const lw = Math.min(w * .82, 2.2), lh = Math.min(h * .42, lw * .34);
  const r = rotulo(txt, lw, lh, o); r.position.set(0, h * (o.y ?? .5), d / 2 + .004); g.add(r); return r;
}
function noTopo(g, txt, o = {}) {
  const { w, h, d } = g.userData; const r = rotulo(txt, w * .86, Math.min(d * .6, w * .3), o);
  r.rotation.x = -Math.PI / 2; r.position.set(0, h + .004, 0); g.add(r); return r;
}
function tubo(pontos, cor, raio = .07) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curva, 64, raio, 10, false);
  const m = new THREE.Mesh(geo, mat(cor, { roughness: .4 })); m.castShadow = true;
  m.userData.total = geo.index.count; geo.setDrawRange(0, 0); scene.add(m); return m;
}
const desenha = (tb, p) => { tb.geometry.setDrawRange(0, Math.floor(tb.userData.total * clamp(p) / 3) * 3); tb.visible = p > 0; };
function pessoa({ camisa = '#2bb39b', calca = '#2c3550', pele = '#f1c8a0', cabelo = '#6b4329', sentado = false } = {}) {
  const g = new THREE.Group();
  const pernaY = sentado ? 1.25 : 0;
  for (const x of [-.22, .22]) {
    const p = caixa(.36, sentado ? .4 : 1.1, sentado ? 1.0 : .4, calca, .1); p.position.set(x, pernaY, sentado ? .3 : 0); g.add(p);
    if (sentado) { const c = caixa(.34, 1.05, .36, calca, .1); c.position.set(x, .2, .72); g.add(c); }
  }
  const tronco = caixa(1.0, 1.15, .6, camisa, .18); tronco.position.y = sentado ? 1.6 : 1.1; g.add(tronco);
  const braco = []; for (const x of [-.62, .62]) { const b = caixa(.28, .95, .3, camisa, .12); b.position.set(x, (sentado ? 1.75 : 1.25), 0); g.add(b); braco.push(b); }
  const cab = caixa(.78, .78, .74, pele, .2); cab.position.y = sentado ? 2.8 : 2.3; g.add(cab);
  const cabelo2 = caixa(.84, .32, .8, cabelo, .14); cabelo2.position.y = (sentado ? 2.8 : 2.3) + .58; g.add(cabelo2);
  const nuca = caixa(.84, .5, .2, cabelo, .08); nuca.position.set(0, (sentado ? 2.8 : 2.3) + .3, -.32); g.add(nuca);
  g.userData.bracos = braco; g.userData.cabeca = [cab, cabelo2, nuca];
  return g;
}

// ---------- a sala da Programa AI ----------
function texturaCanvas(desenhar, rep = 5, tam = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = tam; desenhar(c.getContext('2d'), tam);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texturaMadeira(tons = ['#c98f58', '#bf8550', '#d39a62', '#c48a55']) {
  return texturaCanvas((x) => { const r = rng(11);
    for (let i = 0; i < 8; i++) {
      let px = 0; while (px < 1024) {
        const len = 260 + r() * 420; x.fillStyle = tons[Math.floor(r() * tons.length)];
        x.fillRect(px, i * 128, len, 128); x.fillStyle = 'rgba(80,45,20,.35)'; x.fillRect(px, i * 128, 3, 128); px += len;
      }
      x.fillStyle = 'rgba(80,45,20,.4)'; x.fillRect(0, i * 128, 1024, 3);
    } });
}
const piso = (a, b, n = 8) => texturaCanvas((x, T) => { const q = T / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * q, j * q, q, q); } }, 6);
const cimento = () => texturaCanvas((x, T) => { const r = rng(8); x.fillStyle = '#a3a39e'; x.fillRect(0, 0, T, T);
  for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '40,40,40'},${.05 + r() * .06})`; x.fillRect(r() * T, r() * T, 3 + r() * 8, 3 + r() * 8); }
  x.strokeStyle = 'rgba(60,60,60,.35)'; x.lineWidth = 4; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * T / 4, 0); x.lineTo(k * T / 4, T); x.moveTo(0, k * T / 4); x.lineTo(T, k * T / 4); x.stroke(); } }, 4);
const listras = () => texturaCanvas((x, T) => { for (let i = -T; i < 2 * T; i += 80) { x.save(); x.translate(i, 0); x.transform(1, 0, -1, 1, 0, 0); x.fillStyle = (i / 80) % 2 ? '#1f232b' : '#ffd23f'; x.fillRect(0, 0, 80, T); x.restore(); } }, 1, 256);
const carpete = (cor) => texturaCanvas((x, T) => { const r = rng(6); x.fillStyle = cor; x.fillRect(0, 0, T, T);
  for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(0,0,0,${.03 + r() * .05})`; x.fillRect(r() * T, r() * T, 2, 2); } }, 6);

const chao = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: texturaMadeira(), roughness: .8 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
const paredeFundo = new THREE.Mesh(new THREE.PlaneGeometry(70, 24), mat('#f3e7d4', { roughness: .9 }));
paredeFundo.position.set(0, 12, -12); paredeFundo.receiveShadow = true; scene.add(paredeFundo);
const paredeEsq = new THREE.Mesh(new THREE.PlaneGeometry(70, 24), mat('#efdfc6', { roughness: .9 }));
paredeEsq.rotation.y = Math.PI / 2; paredeEsq.position.set(-14, 12, 0); paredeEsq.receiveShadow = true; scene.add(paredeEsq);
const rodape = caixa(70, .5, .2, '#ffffff', .04); rodape.position.set(0, 0, -11.9); scene.add(rodape);

// letreiro da Programa AI na parede do fundo
const logoImg = new Image(); logoImg.src = 'assets/logo-full.svg';
const letreiroCanvas = document.createElement('canvas'); letreiroCanvas.width = 1024; letreiroCanvas.height = 360;
const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.25), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }));
letreiro.position.set(1.5, 6.2, -11.95); scene.add(letreiro);
// quadro do professor na parede esquerda
let quadro = null;
function trocaQuadro(txt, o = {}) {
  if (quadro) scene.remove(quadro);
  quadro = rotulo(txt, 7, 1.6, { bg: '#2f5d4f', fg: '#f4f1e8', raio: 30, peso: 800, escala: .42, ...o });
  quadro.material.toneMapped = true; quadro.rotation.y = Math.PI / 2; quadro.position.set(-13.95, 5.6, -3); scene.add(quadro);
}
trocaQuadro(T.quadro || 'Programa AI · Prof. Kelson');

// mesa, monitor e você
const mesa = new THREE.Group(); mesa.position.set(-7.2, 0, -8.6); scene.add(mesa);
const tampo = caixa(5, .22, 2.3, '#c98d55', .06); tampo.position.y = 2.4; mesa.add(tampo);
for (const [x, z] of [[-2.3, -1], [2.3, -1], [-2.3, 1], [2.3, 1]]) { const p = caixa(.16, 2.4, .16, '#ffffff', .05); p.position.set(x, 0, z); mesa.add(p); }
const monitor = caixa(2.5, 1.45, .14, '#1d2028', .05); monitor.position.set(0, 3.15, -.7); mesa.add(monitor);
const pe = caixa(.18, .55, .18, '#1d2028', .05); pe.position.set(0, 2.62, -.75); mesa.add(pe);
(() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 290; const x = c.getContext('2d');
  x.fillStyle = '#14161c'; x.fillRect(0, 0, 512, 290); const cores = ['#c792ea', '#82aaff', '#c3e88d', '#ffcb6b', '#89ddff'];
  const r = rng(5); for (let i = 0; i < 11; i++) { let px = 22 + (i % 3) * 18; for (let j = 0; j < 4; j++) { const len = 30 + r() * 90; x.fillStyle = cores[Math.floor(r() * cores.length)]; x.fillRect(px, 20 + i * 23, len, 10); px += len + 12; } }
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), toneMapped: false }));
  tela.material.map.colorSpace = THREE.SRGBColorSpace; tela.position.set(0, 3.15 + .725, -.62); mesa.add(tela);
})();
const teclado = caixa(1.7, .1, .55, '#e9ecf1', .04); teclado.position.set(0, 2.62, .25); mesa.add(teclado);
const caneca = caixa(.32, .42, .32, '#e2484f', .1); caneca.position.set(1.7, 2.62, .1); mesa.add(caneca);
const cadeira = new THREE.Group(); cadeira.position.set(0, 0, 2.0); mesa.add(cadeira);
const assento = caixa(1.3, .22, 1.2, '#2a2e37', .08); assento.position.y = 1.05; cadeira.add(assento);
const encosto = caixa(1.2, 1.5, .2, '#2a2e37', .08); encosto.position.set(0, 1.25, .6); cadeira.add(encosto);
const haste = caixa(.14, 1.05, .14, '#5b6170', .05); cadeira.add(haste);
const voce = pessoa({ sentado: true }); voce.rotation.y = Math.PI; voce.position.set(0, 0, 1.75); mesa.add(voce);

const tapete = caixa(13, .06, 9.4, '#3fc4ad', .03); tapete.position.set(0, 0, .3); scene.add(tapete);


// ---------- ambiente de cada vídeo (cores da sala) ----------
const AMB = T.ambiente || {};
if (AMB.fundo) scene.background.set(AMB.fundo);
if (AMB.parede) paredeFundo.material.color.set(AMB.parede);
if (AMB.paredeEsq) paredeEsq.material.color.set(AMB.paredeEsq);
if (AMB.tapete) tapete.userData.mesh.material.color.set(AMB.tapete);

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ativo = ev => EV[ev] > -50 && EV[ev] < 1e8;   // o evento acontece dentro deste vídeo
const feito = (t, ev) => t >= EV[ev];                // já aconteceu (ou veio pronto de antes)

// ---------- chips (rótulos HTML presos a pontos 3D) ----------
const camada = document.getElementById('rotulos');
const chips = [];
function chip(txt, cls, ancora, de, ate) {
  if (!(de > -50 && de < 1e8)) return;
  const el = document.createElement('div'); el.className = 'chip ' + (cls || ''); el.textContent = txt; camada.append(el);
  chips.push({ el, ancora, de, ate }); return el;
}
const sobre = (g, dy = .4) => () => { const v = new THREE.Vector3(); g.getWorldPosition(v); v.y += (g.userData.h || 1) * g.scale.y + dy; return v; };
const ponto = (x, y, z) => () => new THREE.Vector3(x, y, z);
const ate = (...xs) => Math.min(...xs.filter(x => x > -50));

// ---------- personagens de brinquedo comuns aos dois mundos ----------
const brilho = (cor, k = 1.3) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: k });
function robo({ chapeu = false } = {}) { // o agente de IA: corpo claro, cabeça azul com tela e antena
  const g = new THREE.Group();
  const base = caixa(1.0, .28, .8, '#5b6170', .1); g.add(base);
  const corpo = caixa(1.1, 1.05, .8, '#e9ecf1', .18); corpo.position.y = .28; g.add(corpo);
  const peito = rotulo('AGENTE', .86, .26, { bg: '#3d9bf0', fg: '#ffffff', raio: 30, escala: .62 }); peito.position.set(0, .86, .405); g.add(peito);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.36; g.add(cabeca);
  const cab = caixa(1.0, .74, .8, '#3d9bf0', .2); cabeca.add(cab);
  const tela = caixa(.8, .44, .04, '#14161c', .06); tela.position.set(0, .15, .4); cabeca.add(tela);
  const olhos = [-.18, .18].map(x => { const o = new THREE.Mesh(new THREE.BoxGeometry(.13, .13, .03), brilho('#5ff2ff', 1.6)); o.position.set(x, .37, .44); cabeca.add(o); return o; });
  const haste = cilindro(.03, .3, '#8a8f99'); haste.position.y = .74; cabeca.add(haste);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 10), brilho('#ff5f57', 1.2)); bola.position.y = 1.1; cabeca.add(bola);
  if (chapeu) {
    const faixa = cilindro(.34, .2, '#ffffff'); faixa.position.y = .74; cabeca.add(faixa);
    for (const [x, z] of [[-.16, 0], [.16, 0], [0, .12], [0, -.12]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), mat('#ffffff')); b.position.set(x, 1.02, z); b.castShadow = true; cabeca.add(b); }
    bola.visible = false; haste.visible = false;
  }
  const bracos = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * .68, 1.15, 0); const m = caixa(.22, .72, .22, '#c9ced6', .08); m.position.y = -.72; b.add(m);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(.15, 14, 10), mat('#3d9bf0')); mao.position.y = -.78; b.add(mao); g.add(b); return b; });
  g.userData = { h: 2.4, cabeca, olhos, bracos, bola };
  return g;
}
function anima_robo(r, t, trabalhando = 0) { // trabalhando: 0 parado, 1 a toda
  const u = r.userData;
  u.bracos.forEach((b, i) => { b.rotation.x = trabalhando ? -1.2 + Math.sin(t * 26 + i * 2) * .9 * trabalhando : -.15 + Math.sin(t * 2 + i) * .06; b.rotation.z = (i ? -1 : 1) * (.12 + trabalhando * .25); });
  u.cabeca.rotation.y = trabalhando ? Math.sin(t * 9) * .35 * trabalhando : Math.sin(t * .9) * .15;
  const pisca = (t % 3.1) < .12 ? .15 : 1; u.olhos.forEach(o => { o.scale.y = pisca; });
  u.bola.material.emissiveIntensity = 1 + .6 * Math.sin(t * 6);
}
function lupa() {
  const g = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.42, .07, 12, 36), mat('#1f232b', { roughness: .35 })); aro.castShadow = true; g.add(aro);
  const vidro = new THREE.Mesh(new THREE.CircleGeometry(.42, 36), new THREE.MeshStandardMaterial({ color: '#bfe3ff', transparent: true, opacity: .28, roughness: .05, side: THREE.DoubleSide }));
  g.add(vidro);
  const cabo = caixa(.13, .75, .13, '#8a4b2a', .05); cabo.position.set(.42, -.95, 0); cabo.rotation.z = .55; g.add(cabo);
  g.userData.h = .9; return g;
}

// ================= Cap 05 · A Biblioteca vai para a nuvem =================
// Um mundo, três cenários (T.cenario): 'serverless' (o servidor que dorme), 'iac' (a receita da infra) e 'cicd' (a esteira).
// Cada cenário monta só as suas peças e devolve a função cena(t). Tudo é função do tempo.
const pulso = (t, t0, d = .45, a = .12) => (t >= t0 && t < t0 + d ? a * Math.sin(Math.PI * (t - t0) / d) : 0);
const voo = (obj, de, para, k, altura) => { obj.position.lerpVectors(de, para, inOut(clamp(k))); obj.position.y += Math.sin(clamp(k) * Math.PI) * altura; };
const vale = x => x > -50 && x < 1e8;
function xadrez(a, b, n, rep = 1) { return texturaCanvas((x, T) => { const q = T / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * q, j * q, q, q); } }, rep); }
const COR = { lambda: '#f58536', api: '#a166ff', iam: '#e2484f', github: '#24292f', verde: '#35c46f', ruim: '#e2484f' };

// ---------- o tablado ----------
const tablado = caixa(12.4, TOP, 7.8, '#6b4f3a', .12); scene.add(tablado);
const pisoT = caixa(12.0, .05, 7.4, new THREE.MeshStandardMaterial({ map: xadrez('#f4f6f8', '#dfe5ee', 12), roughness: .7 }), .02); pisoT.position.y = TOP; scene.add(pisoT);
const P0 = TOP + .05;
function palco(t) { const k = Math.max(.001, pop(t, EV.abre, .5)); tablado.scale.set(k, 1, k); pisoT.scale.set(k, 1, k); tablado.visible = pisoT.visible = k > .001; }

// ---------- peças comuns ----------
const falando = (papel, t) => Object.values(T.linhas).some(L => L.role === papel && t >= L.s && t < L.s + L.d);
function boneco(nome, cfg, s = .5) {
  const g = pessoa(cfg);
  const cr = rotulo(nome, .82, .28, { bg: '#ffffff', fg: '#1f232b', raio: 30, escala: .66 }); cr.position.set(0, 1.72, .31); g.add(cr);
  g.userData.h = 2.9; g.userData.s = s; g.userData.papel = nome; scene.add(g); return g;
}
function animaBoneco(g, t, k, x, z, rot) { // k: tamanho (0 a 1); pula de leve enquanto fala
  escala(g, g.userData.s * k); if (!g.visible) return;
  const f = falando(g.userData.papel, t);
  g.position.set(x, P0 + (f ? Math.abs(Math.sin(t * 8)) * .1 : 0), z); g.rotation.y = rot + (f ? Math.sin(t * 5) * .08 : 0);
}
const BETO = { camisa: '#f59e4b', calca: '#2c3550', cabelo: '#2b1d14', pele: '#e8b98f' }, LIA = { camisa: '#8e6cf0', calca: '#2c3550', cabelo: '#5a2d1a', pele: '#f1c8a0' };
function peca(txt, cor, { w = 1.5, h = 1.25, d = 1.25, topo = '' } = {}) { // caixinha com etiqueta na frente (e nome em cima)
  const g = caixa(w, h, d, cor, .16);
  naFrente(g, txt, { bg: '#ffffff', fg: '#1f232b', raio: 28, escala: .56 });
  if (topo) noTopo(g, topo, { bg: null, fg: '#ffffff', escala: .62 });
  return g;
}
function bilhete(txt, cor = '#fffdf4', fg = '#c42235') {
  const g = new THREE.Group(); const p = caixa(.86, .52, .05, cor, .04); p.userData.mesh.position.y = 0; g.add(p);
  const r = rotulo(txt, .78, .3, { bg: null, fg, escala: .62 }); r.position.z = .03; g.add(r);
  g.userData.h = .3; g.visible = false; scene.add(g); return g;
}
function voos(lista) { // [{o, t0, d, de, para, alt}]: cada objeto só aparece durante o voo
  return t => { const vistos = new Set();
    for (const v of lista) { if (!vale(v.t0) || t < v.t0 || t >= v.t0 + v.d) continue; v.o.visible = true; vistos.add(v.o); voo(v.o, v.de, v.para, (t - v.t0) / v.d, v.alt ?? .8); v.o.rotation.y = .45; }
    for (const v of lista) if (!vistos.has(v.o)) v.o.visible = false; };
}
function nuvemFofa(s = 1) {
  const g = new THREE.Group(), m = mat('#ffffff', { roughness: .9 });
  for (const [x, y, z, r] of [[-.95, 0, 0, .55], [-.3, .28, .1, .78], [.45, .16, 0, .66], [1.02, -.04, .05, .5], [.1, -.1, .38, .55]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); }
  g.scale.setScalar(s); g.userData.h = .9; return g;
}
function biblioteca() {
  const g = new THREE.Group();
  g.add(caixa(2.8, 1.8, 1.7, '#f3e3c4', .08));
  const teto = caixa(3.1, .28, 2.0, '#b5473c', .08); teto.position.y = 1.8; g.add(teto);
  const porta = caixa(.62, 1.1, .06, '#8a5a35', .04); porta.position.set(-.85, 0, .86); g.add(porta);
  const prat = caixa(1.6, .07, .3, '#a8703f', .02); prat.position.set(.48, .3, .95); g.add(prat);
  ['#e2484f', '#3d9bf0', '#ffd23f', '#5ccf86', '#8e6cf0', '#ff9f43', '#3d9bf0'].forEach((c, i) => { const l = caixa(.17, .44 + (i % 3) * .07, .26, c, .03); l.position.set(-.15 + i * .21, .37, .95); g.add(l); });
  const placa = rotulo('BIBLIOTECA DO BAIRRO', 2.5, .4, { bg: '#1f232b', fg: '#ffd23f', raio: 18, escala: .5 }); placa.position.set(0, 1.45, .86); g.add(placa);
  g.userData.h = 2.1; return g;
}
function rack(w, h, d, nome, cor = '#2a2e37') { // servidor: gabinete com gavetas e luzes
  const g = new THREE.Group(); g.add(caixa(w, h, d, cor, .08)); const leds = [];
  const n = Math.max(2, Math.floor((h - .75) / .44));
  for (let i = 0; i < n; i++) { const f = caixa(w * .86, .34, .04, '#3a3f4b', .03); f.position.set(0, .22 + i * .44, d / 2); g.add(f);
    for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.09, .09, .03), brilho(j === 2 ? '#ffb020' : '#35e07c', 1.4)); l.position.set(-w * .3 + j * .17, .39 + i * .44, d / 2 + .04); g.add(l); leds.push(l); } }
  const r = rotulo(nome, w * .8, .3, { bg: '#ffffff', fg: '#1f232b', raio: 26, escala: .6 }); r.position.set(0, h - .27, d / 2 + .006); g.add(r);
  g.userData = { h, leds }; return g;
}
const luzes = (leds, t, on) => leds.forEach((l, i) => { l.material.emissiveIntensity = on ? (Math.sin(t * (5 + i % 4) + i * 1.7) > -.2 ? 1.6 : .25) : .03; });

// =====================================================================================
// 1 · SERVERLESS: o servidor ligado dia e noite × a função que dorme
// =====================================================================================
function montaServerless() {
  const B = V(-4.3, P0, -2.0), VP = V(-2.45, P0, -.1), SP = V(1.3, P0, -1.2), MP = V(3.7, P0, -2.7), CP = V(5.05, P0, .9), MO = V(3.2, P0, -.2);
  const bib = biblioteca(); bib.position.copy(B); scene.add(bib);
  const visit = pessoa({ camisa: '#5ccf86', calca: '#2c3550', cabelo: '#3b2416', pele: '#e0a97e' }); visit.userData.h = 2.9; scene.add(visit);
  { const cel = caixa(.3, .5, .06, '#1f232b', .04); cel.position.set(.62, 1.55, .32); visit.add(cel); }
  const beto = boneco('BETO', BETO), lia = boneco('LIA', LIA);

  // o servidor do Beto e a pilha de moedas
  const serv = rack(1.5, 2.6, 1.3, 'SERVIDOR'); scene.add(serv);
  const moedas = [], tMoeda = [];
  { let tt = EV.ligado + .5; const passo = Math.max(.9, (EV.gastando - EV.ligado) / 6);
    for (let i = 0; i < 15; i++) { const m = cilindro(.3, .09, mat('#ffd23f', { metalness: .45, roughness: .3 })); scene.add(m); moedas.push(m); tMoeda.push(tt); tt += tt >= EV.gastando - .3 ? .2 : passo; } }

  // o relógio (no poste) e a noite
  const rel = new THREE.Group(); rel.position.copy(CP); scene.add(rel); rel.userData.h = 3.95;
  { rel.add(caixa(.16, 2.1, .16, '#5b6170', .05));
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .16, 44), mat('#1f232b')); aro.rotation.x = Math.PI / 2; aro.position.set(0, 2.95, 0); aro.castShadow = true; rel.add(aro);
    const c = document.createElement('canvas'); c.width = c.height = 512; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const pinta = () => { const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#1f232b';
      for (let i = 0; i < 12; i++) { x.save(); x.translate(256, 256); x.rotate(i * Math.PI / 6); x.fillRect(-5, -236, 10, i % 3 ? 26 : 46); x.restore(); }
      x.font = '900 70px Nunito'; x.textAlign = 'center'; x.textBaseline = 'middle'; [['12', 256, 112], ['3', 404, 260], ['6', 256, 404], ['9', 108, 260]].forEach(([n, px, py]) => x.fillText(n, px, py)); tx.needsUpdate = true; };
    pinta(); TEXTOS.push(pinta);
    const face = new THREE.Mesh(new THREE.CircleGeometry(.86, 44), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); face.position.set(0, 2.95, .085); rel.add(face); }
  const pH = new THREE.Group(), pM = new THREE.Group();
  for (const [p, w, l, c] of [[pH, .1, .44, '#1f232b'], [pM, .06, .7, '#e2484f']]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, .03), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.y = l / 2 - .05; p.add(m); p.position.set(0, 2.95, p === pH ? .1 : .12); rel.add(p); }
  const hora = t => 15 + 12 * inOut(prog(t, EV.noite, 1.5)); // das três da tarde às três da manhã
  const DIA = scene.background.clone(), NOITE = new THREE.Color('#1b2340'), PF = paredeFundo.material.color.clone(), PE = paredeEsq.material.color.clone(), PN = new THREE.Color('#2b3560');

  // a função (entra no lugar do servidor), os pedidos e as respostas
  const fn = new THREE.Group(); scene.add(fn); fn.userData.h = 1.45;
  const fnCorpo = caixa(1.5, 1.3, 1.3, COR.lambda, .24); fn.add(fnCorpo);
  const fnMat = fnCorpo.userData.mesh.material; fnMat.emissive = new THREE.Color(COR.lambda);
  const olhos = [-.3, .3].map(x => { const o = new THREE.Mesh(new THREE.BoxGeometry(.2, .22, .04), mat('#1f232b')); o.position.set(x, .95, .665); fn.add(o); return o; });
  { const r = rotulo('FUNÇÃO', 1.16, .32, { bg: '#ffffff', fg: '#1f232b', raio: 26, escala: .62 }); r.position.set(0, .36, .66); fn.add(r); }
  const C_AC = new THREE.Color(COR.lambda), C_DO = new THREE.Color('#a39a93');
  const CH = { p1: EV.acorda, p2: EV.porPedido + .7, p3: EV.frio + .6, p4: EV.quente + .6 }; // quando cada pedido chega na função
  const ACORDADA = [[EV.funcao, EV.dorme, .2], [CH.p1, EV.volta, .25], [CH.p2, CH.p2 + 1.7, .25], [CH.p3, EV.some, Math.max(.3, EV.primeiro - CH.p3)]];
  const acordada = t => { let a = 0; for (const [a0, a1, sobe] of ACORDADA) if (vale(a0)) a = Math.max(a, prog(t, a0, sobe) * (1 - prog(t, a1, .5))); return a; };
  const ped = bilhete('PEDIDO'), res = bilhete('RESPOSTA', '#eafff1', '#12833f');
  const MAO = VP.clone().add(V(.55, 1.05, .1)), NA = SP.clone().add(V(-1.0, 1.15, .35));
  const ida = t0 => ({ o: ped, t0, d: .7, de: MAO, para: NA }), volta = t0 => ({ o: res, t0, d: .75, de: NA, para: MAO });
  const anda = voos([ida(EV.visitas + .3), volta(EV.visitas + 1.15), ida(CH.p1 - .7), volta(EV.responde), ida(CH.p2 - .7), volta(CH.p2 + .5),
    ida(CH.p3 - .6), volta(EV.primeiro), ida(CH.p4 - .6), volta(CH.p4 + .15)]);
  const moedinha = cilindro(.16, .06, mat('#ffd23f', { metalness: .45, roughness: .3 })); scene.add(moedinha);

  // a máquina onde a função roda e a nuvem da Amazon
  const maq = rack(2.3, 1.55, 1.0, 'MÁQUINA', '#5b6170'); maq.position.copy(MP); scene.add(maq);
  const nuv = nuvemFofa(1.25); scene.add(nuv); nuv.userData.h = 1.1;
  { const r = rotulo('AWS', 1.0, .42, { bg: '#232f3e', fg: '#ff9900', raio: 30, escala: .7 }); r.position.set(.1, .05, .95); nuv.add(r); }

  // chips
  chip('visitante', '', sobre(visit, .15), EV.internet + .15, EV.beto);
  chip('ligado dia e noite', '', sobre(serv, .2), EV.ligado + .1, EV.lia);
  chip('40 visitas por dia', 'amarelo', sobre(bib, .25), EV.visitas + .1, EV.relogio);
  const chHora = chip('15:00', 'amarelo', sobre(rel, .1), EV.relogio + .15, ate(EV.tituloServidor, EV.alguem));
  chip('0 visitas', 'ruim', sobre(bib, .25), EV.zero + .1, EV.tituloServidor);
  chip('ligado, gastando', 'ruim', sobre(serv, .2), EV.gastando + .05, EV.tituloServidor);
  chip('e se alguém aparecer?', '', sobre(beto, .2), EV.alguem + .1, EV.troca);
  chip('Zzz…', '', sobre(fn, .2), EV.dorme + .25, CH.p1 - .1);
  chip('acordou!', 'amarelo', sobre(fn, .2), CH.p1 + .05, EV.responde);
  chip('respondeu', 'amarelo', sobre(fn, .2), EV.responde + .05, EV.volta);
  chip('Zzz…', '', sobre(fn, .2), EV.tituloFuncao + 3.25, EV.ninguem);
  chip('quem paga?', '', sobre(lia, .2), EV.paga + .1, EV.ninguem);
  chip('dormindo: custo zero', 'amarelo', sobre(fn, .2), EV.ninguem + .15, CH.p2 - .1);
  chip('cobrado só enquanto roda', 'amarelo', sobre(fn, .2), CH.p2 + .3, EV.tituloConta);
  chip('atualização', 'ruim', ponto(MP.x - 1.5, P0 + 2.3, MP.z), EV.atualiza, EV.amazon);
  chip('disco cheio', 'ruim', ponto(MP.x + .2, P0 + 3.0, MP.z), EV.disco, EV.amazon);
  chip('queda de luz', 'ruim', ponto(MP.x + 1.7, P0 + 2.3, MP.z), EV.luz, EV.amazon);
  chip('a Amazon cuida', 'amarelo', sobre(nuv, .25), EV.amazon + .7, EV.tituloServerless);
  chip('tem pegadinha?', '', sobre(lia, .2), EV.pegadinha + .1, EV.frio);
  chip('Zzz…', '', sobre(fn, .2), EV.pegadinha, CH.p3);
  chip('acordando… partida a frio', 'ruim', sobre(fn, .2), CH.p3 + .05, EV.primeiro);
  chip('respondeu, com atraso', '', sobre(fn, .2), EV.primeiro + .05, EV.tituloFrio);
  chip('já acordada: responde na hora', 'amarelo', sobre(fn, .2), CH.p4 + .1, EV.some);
  chip('sem pedido, sem custo', 'amarelo', sobre(fn, .2), EV.some + .5, EV.fim);

  return function cena(t) {
    palco(t);
    escala(bib, pop(t, EV.biblio, .5)); bib.position.y = P0 + queda(t, EV.biblio, .6) * .4;
    escala(visit, .42 * pop(t, EV.internet, .45)); visit.position.copy(VP); visit.rotation.y = Math.PI / 2 - .5;
    animaBoneco(beto, t, pop(t, EV.beto, .45), -1.0, 1.5, .95); animaBoneco(lia, t, pop(t, EV.lia, .45), -2.9, 2.5, .9);

    // servidor: cai do alto, liga, gasta e vai embora na troca
    const kS = pop(t, EV.servidor, .45) * (1 - prog(t, EV.troca, .4)); escala(serv, kS);
    serv.position.set(SP.x + (t >= EV.ligado && kS > .5 ? Math.sin(t * 60) * .008 : 0), P0 + queda(t, EV.servidor, .7) * .6, SP.z);
    luzes(serv.userData.leds, t, t >= EV.ligado);
    moedas.forEach((m, i) => { const t0 = tMoeda[i], k = vale(t0) ? pop(t, t0, .25) * (1 - prog(t, EV.troca + i * .02, .35)) : 0; escala(m, k);
      m.position.set(MO.x + Math.sin(i * 2.4) * .05, P0 + i * .09 + queda(t, t0, .45) * .5, MO.z + Math.cos(i * 1.7) * .05); });

    // relógio e noite
    escala(rel, pop(t, EV.relogio, .5) * (1 - prog(t, EV.troca + .2, .4)));
    const h = hora(t); pH.rotation.z = -(h % 12) / 12 * Math.PI * 2; pM.rotation.z = -(h % 1) * Math.PI * 2;
    if (chHora) chHora.textContent = t < EV.noite + 1.5 ? String(Math.floor(h + .001) % 24).padStart(2, '0') + ':00' : '03:00 da manhã';
    const n = vale(EV.noite) ? prog(t, EV.noite, 1.3) * (1 - prog(t, EV.troca - .1, .9)) : 0;
    scene.background.lerpColors(DIA, NOITE, n); paredeFundo.material.color.lerpColors(PF, PN, n); paredeEsq.material.color.lerpColors(PE, PN, n);
    sol.intensity = 2.6 * (1 - .78 * n); hemi.intensity = 1.5 * (1 - .62 * n); amb.intensity = .35 * (1 - .3 * n);

    // a função
    const sF = pop(t, EV.funcao, .45), a = acordada(t), frio = t >= CH.p3 && t < EV.primeiro;
    fn.visible = sF > .001; fn.scale.set(Math.max(.001, sF), Math.max(.001, sF * (.84 + .16 * a)), Math.max(.001, sF));
    let salto = queda(t, EV.funcao, .6) * .5; for (const [a0, , sobe] of ACORDADA) if (sobe < .3) salto += Math.abs(pulso(t, a0, .4, .4));
    salto += Math.abs(pulso(t, EV.primeiro, .4, .4));
    fn.position.set(SP.x + (frio ? Math.sin(t * 22) * .03 : 0), P0 + salto, SP.z); fn.rotation.z = (1 - a) * .07;
    fnMat.color.lerpColors(C_DO, C_AC, a); fnMat.emissiveIntensity = a * .28; olhos.forEach(o => { o.scale.y = .12 + .88 * a; });
    anda(t);
    const tm = CH.p2 + .5; escala(moedinha, vale(tm) ? pop(t, tm, .3) * (1 - prog(t, EV.maquina - .3, .3)) : 0);
    moedinha.position.set(SP.x + 1.25, P0 + queda(t, tm, .4) * .35, SP.z + .55);

    // a máquina e a Amazon
    escala(maq, pop(t, EV.maquina, .45)); maq.position.y = P0; luzes(maq.userData.leds, t, true);
    const kN = pop(t, EV.amazon, .6); escala(nuv, 1.25 * kN);
    nuv.position.set(MP.x, P0 + 2.75 + (1 - Math.min(1, prog(t, EV.amazon, .6))) * 4 + Math.sin(t * 1.4) * .06, MP.z + .1);
  };
}

// =====================================================================================
// 2 · IaC: a nuvem clicada (que ninguém sabe refazer) × a nuvem escrita num arquivo
// =====================================================================================
function montaIac() {
  const C1 = V(-3.55, P0, -1.6), C2 = V(3.55, P0, -1.6), AR = V(-.9, P0, 1.7), MQ = V(0, P0, -2.0), GZ = 3.15;
  function conta(pos, cor, nome, corPlaca) {
    const g = new THREE.Group(); g.position.copy(pos); scene.add(g);
    g.add(caixa(4.7, .16, 3.1, cor, .08));
    for (const x of [-1.75, 1.75]) { const p = caixa(.1, 2.5, .1, '#5b6170', .03); p.position.set(x, 0, -1.45); g.add(p); }
    const pl = rotulo(nome, 3.7, .56, { bg: corPlaca, fg: '#ffffff', raio: 20, escala: .5 }); pl.position.set(0, 2.5, -1.38); g.add(pl);
    g.userData.h = 3.25; return g;
  }
  const conta1 = conta(C1, '#dbe8ff', 'CONTA DA BIBLIOTECA', '#2b59c3'), conta2 = conta(C2, '#dcf5e3', 'CONTA DE TESTES', '#1f9d68');
  const LOC = [V(-1.5, .16, .3), V(0, .16, -.45), V(1.5, .16, .3)];
  const TRIO = [['FUNÇÃO', COR.lambda, 'Lambda'], ['PORTA', COR.api, 'API Gateway'], ['PERMISSÃO', COR.iam, 'IAM']];
  const trio = pai => TRIO.map(([n, c, tp], i) => { const p = peca(n, c, { w: 1.3, h: 1.05, d: 1.05, topo: tp }); p.position.copy(LOC[i]); p.userData.h = 1.05; pai.add(p); return p; });
  const p1 = trio(conta1), p2 = trio(conta2);
  const e1 = peca('FUNÇÃO', '#b9bdc4', { w: 1.3, h: 1.05, d: 1.05 }); e1.position.copy(LOC[0]); e1.rotation.set(0, .5, .2); conta2.add(e1);
  const e2 = peca('? ?', '#b9bdc4', { w: 1.3, h: 1.05, d: 1.05 }); e2.position.set(.55, .16, .15); e2.rotation.y = -.45; conta2.add(e2);
  const beto = boneco('BETO', BETO), lia = boneco('LIA', LIA);

  // o cursor do mouse (a seta que clica)
  const cursor = new THREE.Group(); scene.add(cursor);
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -1.0); s.lineTo(.27, -.76); s.lineTo(.45, -1.15); s.lineTo(.6, -1.08); s.lineTo(.42, -.7); s.lineTo(.75, -.7); s.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), mat('#ffffff')); m.castShadow = true; cursor.add(m);
    const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .09, bevelThickness: .01, bevelSegments: 1 }), mat('#1f232b')); b.position.z = -.04; cursor.add(b); }
  const acima = (c, l) => c.clone().add(l).add(V(.15, 1.15, .62));
  const ALVOS = [[EV.clicando, acima(C1, V(0, .2, .3))], [EV.pFuncao, acima(C1, LOC[0])], [EV.pPorta, acima(C1, LOC[1])], [EV.pPerm, acima(C1, LOC[2])],
    [EV.tenta, acima(C2, LOC[0])], [EV.caixinha, acima(C2, V(.55, .16, .15))], [EV.duas, acima(C2, V(1.55, .16, .45))]].filter(a => vale(a[0]));

  // o balão da memória do Beto
  const balao = nuvemFofa(.8); scene.add(balao);
  const lembra = TRIO.map(([, c], i) => { const m = caixa(.34, .34, .34, c, .06); m.position.set(-.55 + i * .55, .7, .2); balao.add(m); return m; });

  // o arquivo, a máquina que executa e a folha que voa de um para a outra
  const arq = new THREE.Group(); arq.position.copy(AR); scene.add(arq); arq.userData.h = 2.55;
  { const folha = caixa(1.75, 2.1, .09, '#fffdf4', .05); folha.rotation.x = -.14; arq.add(folha);
    const tx = texturaCanvas((x, T) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, T, T); const cores = ['#2b59c3', '#f58536', '#1f9d68', '#8e6cf0', '#e2484f'];
      [[0, 300], [1, 240], [2, 200], [3, 520], [3, 260], [4, 440], [1, 280], [2, 220], [3, 380]].forEach(([rec, len], i) => { x.fillStyle = cores[i % 5]; x.beginPath(); x.roundRect(90 + rec * 62, 110 + i * 92, len, 44, 14); x.fill(); }); }, 1);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.9), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); pl.position.set(0, 1.05, .05); folha.add(pl);
    const tag = rotulo('serverless.yml', 1.9, .4, { bg: '#2b59c3', fg: '#ffffff', mono: true, raio: 16, escala: .56 }); tag.position.set(0, 2.38, -.2); arq.add(tag); }
  const folhinha = caixa(.62, .78, .05, '#fffdf4', .04); folhinha.userData.mesh.position.y = 0; folhinha.visible = false; scene.add(folhinha);
  const maq = new THREE.Group(); maq.position.copy(MQ); scene.add(maq); maq.userData.h = 2.0;
  { const c = caixa(2.1, 1.5, 1.3, '#3d9bf0', .16); maq.add(c); naFrente(c, 'DEPLOY', { bg: '#ffffff', fg: '#1f232b', raio: 28, escala: .6 });
    const funil = cilindro(.5, .32, '#1f232b'); funil.position.y = 1.5; maq.add(funil); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), brilho('#35e07c', .2)); lamp.position.set(.78, 1.68, .35); maq.add(lamp);
  const vaiFolha = voos([{ o: folhinha, t0: EV.le, d: .75, de: AR.clone().add(V(0, 2.2, 0)), para: MQ.clone().add(V(0, 1.9, 0)), alt: 1.4 }]);

  // o histórico do Git
  const linha = tubo([[-3.4, P0 + .2, GZ], [3.4, P0 + .2, GZ]], '#5b6170', .06);
  const commits = [-2.3, 0, 2.3].map((x, i) => { const c = cilindro(.36, .24, ['#8e6cf0', '#3d9bf0', '#35c46f'][i]); c.position.set(x, P0 + .08, GZ); c.userData.h = .3; scene.add(c); return c; });
  const lup = lupa(); scene.add(lup);

  chip('37 cliques!', 'amarelo', sobre(beto, .2), EV.cliques + .1, EV.iLia);
  chip('vazia', '', sobre(conta2, .15), EV.conta2 + .4, EV.tenta);
  chip('era assim?', 'ruim', sobre(beto, .2), EV.tenta + .3, EV.caixinha);
  chip('uma caixinha… ou duas?', 'ruim', sobre(beto, .2), EV.caixinha + .1, EV.memoria);
  chip('memória falha', 'ruim', sobre(balao, .5), EV.falha + .05, EV.tituloClicada);
  chip('e se a gente escrevesse?', '', sobre(lia, .2), EV.escrever + .1, EV.tituloIac);
  chip('diz o que deve existir', 'amarelo', sobre(arq, .2), EV.typeYml + 1.0, EV.receita);
  chip('receita de bolo?', '', sobre(beto, .2), EV.receita + .1, EV.maquinaD);
  chip('a ferramenta que executa', '', sobre(maq, .25), EV.maquinaD + .3, EV.le);
  chip('lê o arquivo', '', sobre(maq, .25), EV.le + .1, EV.cria + .45);
  chip('cria tudo', 'amarelo', sobre(conta2, .15), EV.cria + .2, EV.igual);
  chip('sempre igual', 'amarelo', ponto(0, P0 + 3.6, -1.6), EV.igual + .05, EV.tituloComando);
  chip('e se mudar a receita?', '', sobre(lia, .2), EV.mudar + .1, EV.historico);
  chip('quem mudou', '', sobre(commits[0], .35), EV.quem, EV.tituloGit);
  chip('quando', '', sobre(commits[1], .35), EV.quando, EV.tituloGit);
  chip('por quê', '', sobre(commits[2], .35), EV.porque, EV.revisar);
  chip('dá para revisar antes', 'amarelo', sobre(commits[2], 1.5), EV.revisar + .05, EV.tituloGit);
  chip('apagar tudo?', '', sobre(beto, .2), EV.apagarQ + .1, EV.apaga);
  chip('apagou', 'ruim', sobre(conta2, .15), EV.apaga + .25, EV.recria);
  chip('recriou, igual', 'amarelo', sobre(conta2, .15), EV.recria + .35, EV.final);
  chip('escrita: se refaz', 'amarelo', sobre(conta2, .15), EV.refaz, EV.fim);
  chip('clicada: se perde', 'ruim', sobre(conta1, .15), EV.perde, EV.fim);

  const BX = t => -3.3 + 6.0 * inOut(prog(t, EV.tenta - .7, .7));
  return function cena(t) {
    palco(t);
    escala(conta1, pop(t, EV.conta1, .5)); escala(conta2, pop(t, EV.conta2, .5));
    const bx = BX(t), andando = t > EV.tenta - .7 && t < EV.tenta;
    animaBoneco(beto, t, pop(t, EV.iBeto, .45), bx, 1.35, .45); if (andando) beto.position.y += Math.abs(Math.sin(t * 12)) * .12;
    animaBoneco(lia, t, pop(t, EV.iLia, .45), -4.9, 2.1, .9);

    // conta da biblioteca: cada clique faz nascer uma peça; no fim ela "se perde" (fica cinza)
    const perdida = prog(t, EV.perde, .5);
    [EV.pFuncao, EV.pPorta, EV.pPerm].forEach((t0, i) => { escala(p1[i], pop(t, t0 + .12, .35) * (1 + pulso(t, EV.beleza + i * .1, .4, .14)));
      p1[i].userData.mesh.material.color.lerpColors(new THREE.Color(TRIO[i][1]), new THREE.Color('#b9bdc4'), perdida); p1[i].rotation.z = perdida * (i - 1) * .12; });
    // conta de testes: o Beto tenta de memória (errado); depois o comando cria, apaga e recria
    const some = 1 - prog(t, EV.escrever - .1, .3);
    escala(e1, pop(t, EV.tenta + .25, .35) * some); escala(e2, pop(t, EV.caixinha + .12, .35) * some);
    e2.rotation.z = Math.sin(t * 9) * .06 * (t >= EV.duas ? 1 : 0);
    p2.forEach((p, i) => { const t0 = EV.cria + .15 + i * .3;
      const k = pop(t, t0, .4) * (1 - prog(t, EV.apaga + i * .1, .3)) + pop(t, EV.recria + .1 + i * .16, .4);
      escala(p, k * (1 + pulso(t, EV.igual + i * .08, .45, .16) + pulso(t, EV.refaz + i * .08, .45, .16))); p.position.y = LOC[i].y + queda(t, t >= EV.recria ? EV.recria + .1 + i * .16 : t0, .5) * .5; });
    if (vale(EV.igual)) p1.forEach((p, i) => { p.scale.multiplyScalar(1 + pulso(t, EV.igual + i * .08, .45, .16)); });

    // o cursor que clica
    let ic = -1; ALVOS.forEach((a, i) => { if (t >= a[0] - .35) ic = i; });
    cursor.visible = ic >= 0 && t < EV.memoria;
    if (cursor.visible) {
      const a = ALVOS[ic], ant = ALVOS[Math.max(0, ic - 1)];
      cursor.position.lerpVectors(ant[1], a[1], ic === 0 ? 1 : inOut(prog(t, a[0] - .35, .35)));
      let clique = 0; for (const x of ALVOS) clique += pulso(t, x[0], .22, .3);
      if (vale(EV.cliques)) for (let i = 0; i < 4; i++) clique += pulso(t, EV.cliques + i * .28, .2, .3);
      cursor.position.y -= clique; cursor.rotation.set(-.35, 0, 0); cursor.scale.setScalar(.85 * Math.min(1, pop(t, ALVOS[0][0] - .35, .3)));
    }

    // o balão da memória
    const kB = pop(t, EV.memoria, .4) * (1 - prog(t, EV.falha + 1.0, .3)); escala(balao, .68 * kB);
    balao.position.set(bx - 1.0, P0 + 3.05 + Math.sin(t * 2) * .05, 1.2);
    lembra.forEach((m, i) => { const dt = t - (EV.falha + i * .12); m.position.y = .7 - (dt > 0 ? 4 * dt * dt : 0); m.rotation.z = dt > 0 ? dt * 4 * (i - 1) : 0; m.visible = dt < .9; });

    // o arquivo, a máquina e a folha
    escala(arq, .84 * pop(t, EV.arquivo, .5) * (1 + pulso(t, EV.le, .4, .1))); arq.position.y = P0 + queda(t, EV.arquivo, .6) * .5;
    const trabalhando = t >= EV.le + .7 && t < EV.igual;
    escala(maq, pop(t, EV.maquinaD, .45) * (1 + pulso(t, EV.apaga, .4, .08) + pulso(t, EV.recria, .4, .08)));
    maq.position.set(MQ.x + (trabalhando ? Math.sin(t * 46) * .035 : 0), P0 + queda(t, EV.maquinaD, .6) * .5, MQ.z);
    lamp.material.emissiveIntensity = trabalhando ? 1.4 + Math.sin(t * 18) : t >= EV.igual ? 1.2 : .15;
    vaiFolha(t); folhinha.rotation.z = t * 3;

    // o histórico
    desenha(linha, vale(EV.historico) ? prog(t, EV.historico, .7) : 0);
    [EV.quem, EV.quando, EV.porque].forEach((t0, i) => { escala(commits[i], pop(t, t0, .35)); commits[i].position.y = P0 + .08 + queda(t, t0, .4) * .3; });
    lup.visible = t >= EV.revisar && t < EV.apagarQ;
    if (lup.visible) { const k = backOut(prog(t, EV.revisar, .4)); lup.position.set(2.3 + Math.sin(t * 2.2) * .12, P0 + 1.05, GZ + .25); lup.rotation.set(-.6, 0, 0); lup.scale.setScalar(1.25 * k); }
  };
}

// =====================================================================================
// 3 · CI/CD: publicar do notebook na sexta × a esteira que testa antes de publicar
// =====================================================================================
function montaCicd() {
  const ND = V(-4.5, P0, -1.3), GH = V(-3.2, P0, 1.0), CF = V(-2.2, P0, -1.7), NP = V(4.65, P0, .55), CAL = V(-2.3, P0, -3.0);
  const EX0 = -2.0, EX1 = 3.0, EZ = 1.0, EY = P0 + .74, X1 = -.1, X2 = 1.95;
  const beto = boneco('BETO', BETO), lia = boneco('LIA', LIA);

  // o notebook do Beto e o calendário
  const mesaN = new THREE.Group(); mesaN.position.copy(ND); scene.add(mesaN); mesaN.userData.h = 1.7;
  { mesaN.add(caixa(1.9, .85, 1.0, '#c98d55', .06)); const b = caixa(.95, .06, .62, '#c9ced6', .02); b.position.y = .85; mesaN.add(b);
    const tela = caixa(.95, .64, .05, '#1d2028', .03); tela.position.set(0, .9, -.3); tela.rotation.x = -.22; mesaN.add(tela);
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(.82, .5), new THREE.MeshBasicMaterial({ color: '#82aaff', toneMapped: false })); luz.position.set(0, .32, .03); tela.add(luz); }
  const cal = new THREE.Group(); cal.position.copy(CAL); scene.add(cal); cal.userData.h = 2.3;
  { for (const x of [-.6, .6]) { const p = caixa(.1, .7, .1, '#5b6170', .03); p.position.x = x; cal.add(p); }
    const f = caixa(1.9, 1.5, .12, '#ffffff', .06); f.position.y = .65; cal.add(f);
    const topo = rotulo('SEXTA-FEIRA', 1.9, .46, { bg: '#e2484f', fg: '#ffffff', raio: 14, escala: .58 }); topo.position.set(0, 1.92, .07); cal.add(topo);
    const hr = rotulo('18:00', 1.6, .8, { bg: null, fg: '#1f232b', escala: .9 }); hr.position.set(0, 1.2, .07); cal.add(hr); }

  // a nuvem (AWS) com a Biblioteca no ar
  const nuvG = new THREE.Group(); nuvG.position.copy(NP); scene.add(nuvG); nuvG.userData.h = 3.35;
  { const base = caixa(2.6, 1.0, 2.3, '#dbe8ff', .22); nuvG.add(base);
    for (const [x, z, s] of [[-1.5, 1.0, .42], [1.5, 1.0, .42], [-1.55, -.9, .5], [1.6, -.2, .46]]) { const n = nuvemFofa(s); n.position.set(x, .22, z); nuvG.add(n); }
    const r = rotulo('NUVEM · AWS', 1.5, .34, { bg: '#232f3e', fg: '#ff9900', raio: 24, escala: .56 }); r.position.set(0, .78, 1.16); nuvG.add(r); }
  const mini = biblioteca(); mini.scale.setScalar(.5); mini.position.set(0, 1.0, -.25); nuvG.add(mini);
  const placa = (txt, bg) => { const r = rotulo(txt, 1.9, .46, { bg, fg: '#ffffff', raio: 22, escala: .58 }); r.position.set(0, 2.55, .2); nuvG.add(r); return r; };
  const noAr1 = placa('NO AR · v1', '#1f9d68'), fora = placa('FORA DO AR', '#e2484f'), noAr2 = placa('NO AR · v2', '#1f9d68');
  const fumaca = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), new THREE.MeshStandardMaterial({ color: '#5b6170', transparent: true, opacity: .7 })); scene.add(f); fumaca.push(f); }

  // GitHub, a esteira, as duas estações e a barreira
  const gh = peca('GITHUB', COR.github, { w: 1.5, h: 1.25, d: 1.25, topo: 'repositório' }); gh.position.copy(GH); gh.userData.h = 1.3; scene.add(gh);
  const est = new THREE.Group(); est.position.set((EX0 + EX1) / 2, P0, EZ); scene.add(est);
  const L = EX1 - EX0;
  const lona = texturaCanvas((x, T) => { x.fillStyle = '#2a2e37'; x.fillRect(0, 0, T, T); x.fillStyle = '#4a505c'; for (let i = 0; i < 16; i++) x.fillRect(i * T / 16, 0, T / 44, T); }, 1, 512);
  { const corpo = caixa(L, .26, 1.1, '#5b6170', .08); corpo.position.y = .44; est.add(corpo);
    const tapete2 = caixa(L - .1, .05, .9, new THREE.MeshStandardMaterial({ map: lona, roughness: .8 }), .02); tapete2.position.y = .69; est.add(tapete2);
    for (const x of [-L / 2 + .3, L / 2 - .3]) for (const z of [-.42, .42]) { const p = caixa(.14, .46, .14, '#3a3f4b', .04); p.position.set(x, 0, z); est.add(p); } }
  function estacao(x, nome) {
    const g = new THREE.Group(); g.position.set(x, P0, EZ); scene.add(g);
    for (const z of [-.72, .72]) { const p = caixa(.16, 2.0, .16, '#ffd23f', .04); p.position.z = z; g.add(p); }
    const viga = caixa(.3, .3, 1.75, '#ffd23f', .06); viga.position.y = 2.0; g.add(viga);
    const pl = rotulo(nome, 1.5, .42, { bg: '#1f232b', fg: '#ffd23f', raio: 18, escala: .6 }); pl.position.set(0, 2.62, 0); g.add(pl);
    const lampada = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), brilho('#8a8f99', .2)); lampada.position.set(0, 3.08, 0); g.add(lampada);
    g.userData = { h: 3.3, lampada }; return g;
  }
  const e1 = estacao(X1, 'TESTA'), e2 = estacao(X2, 'PUBLICA');
  const barra = caixa(.16, .2, 1.5, '#e2484f', .05); scene.add(barra);
  const acende = (e, cor, k) => { e.userData.lampada.material.color.set(cor); e.userData.lampada.material.emissive.set(cor); e.userData.lampada.material.emissiveIntensity = k; };

  // os pacotes: o do notebook (sem teste), o que passa e o que falha
  function pacote(cor, txt) { const g = caixa(.62, .5, .62, cor, .07); const r = rotulo(txt, .5, .24, { bg: '#ffffff', fg: '#1f232b', raio: 20, escala: .66 }); r.position.set(0, .25, .315); g.add(r);
    const fita = caixa(.64, .06, .16, '#ffffff', .01); fita.position.y = .47; g.add(fita); g.userData.h = .55; scene.add(g); return g; }
  const pkM = pacote('#c98d55', 'v2'), pkA = pacote(COR.verde, 'v2'), pkB = pacote(COR.ruim, 'v3');
  const TAMPA_N = ND.clone().add(V(.55, .92, .15)), TOPO_NUVEM = NP.clone().add(V(.75, 1.02, .75)), TOPO_GH = GH.clone().add(V(0, 1.3, 0));
  const B0 = V(EX0 + .4, EY, EZ), B1 = V(X1, EY, EZ), B2 = V(X2, EY, EZ);

  // o cofre, a chave e o fio que leva a chave até a esteira sem mostrar
  const cofre = new THREE.Group(); cofre.position.copy(CF); scene.add(cofre); cofre.userData.h = 1.75;
  { cofre.add(caixa(1.4, 1.65, 1.15, mat('#7d8794', { metalness: .45, roughness: .35 }), .1));
    const porta = caixa(1.05, .95, .08, '#4a5160', .06); porta.position.set(0, .14, .58); cofre.add(porta);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .1, 24), mat('#ffd23f', { metalness: .5, roughness: .3 })); disco.rotation.x = Math.PI / 2; disco.position.set(0, .62, .68); cofre.add(disco);
    const r = rotulo('SECRETS', 1.15, .3, { bg: '#ffffff', fg: '#1f232b', raio: 24, escala: .62 }); r.position.set(0, 1.36, .582); cofre.add(r); }
  const chave = new THREE.Group(); scene.add(chave); chave.userData.h = .3;
  { const ouro = mat('#ffd23f', { metalness: .55, roughness: .3 });
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 10, 24), ouro); aro.castShadow = true; chave.add(aro);
    const haste = new THREE.Mesh(new THREE.BoxGeometry(.62, .1, .08), ouro); haste.position.x = .5; chave.add(haste);
    for (const x of [.62, .78]) { const d = new THREE.Mesh(new THREE.BoxGeometry(.09, .2, .08), ouro); d.position.set(x, -.12, 0); chave.add(d); } }
  const fio = tubo([[CF.x, P0 + 1.75, CF.z], [CF.x + .9, P0 + 3.6, CF.z + .4], [X2 - 1.2, P0 + 3.9, EZ - .2], [X2, P0 + 3.3, EZ]], '#ffd23f', .05);
  fio.material.emissive.set('#ffb800'); fio.material.emissiveIntensity = .9;

  chip('direto para o ar', 'ruim', sobre(pkM, .2), EV.voa + .15, EV.perguntaTeste);
  chip('rodou os testes?', '', sobre(lia, .2), EV.perguntaTeste, EV.ontem);
  chip('ontem… acho', 'ruim', sobre(beto, .2), EV.ontem + .05, EV.caiu);
  chip('fora do ar!', 'ruim', sobre(nuvG, .2), EV.caiu + .3, EV.tituloNotebook);
  chip('teste: não rodou', 'ruim', sobre(mesaN, .3), EV.semRodar + .1, EV.tituloNotebook);
  chip('Beto: doente', 'ruim', ponto(ND.x, P0 + 2.0, .3), EV.doente + .35, EV.soNotebook);
  chip('só ele sabe publicar', 'ruim', sobre(mesaN, .3), EV.soNotebook + .05, EV.esteira);
  chip('git push', 'amarelo', sobre(pkA, .2), EV.push + .15, EV.tituloEsteira);
  chip('o que a esteira faz?', '', sobre(beto, .2), EV.faz + .1, EV.testa);
  chip('testes: passou', 'amarelo', sobre(e1, .2), EV.testa + .6, EV.tituloCI);
  chip('teste falhou: a esteira para', 'ruim', sobre(e1, .2), EV.para + .15, EV.chave);
  chip('e se um teste falhar?', '', sobre(lia, .2), EV.falhar + .1, EV.para);
  chip('continua no ar', 'amarelo', sobre(nuvG, .2), EV.continua, EV.chave);
  chip('a chave da nuvem?', '', sobre(beto, .2), EV.chave + .1, EV.cofre);
  chip('cofre do repositório', '', sobre(cofre, .2), EV.cofre + .4, EV.usa);
  chip('usa sem mostrar', 'amarelo', ponto(X2 - 1.4, P0 + 4.3, EZ - .2), EV.usa + .5, EV.kelson);
  chip('nem o prof. Kelson vê', 'amarelo', sobre(cofre, .2), EV.kelson + .05, EV.tituloCofre);
  chip('só publica o que passou no teste', 'amarelo', sobre(e1, .2), EV.final + 1.4, EV.fim);

  return function cena(t) {
    palco(t);
    const kBase = pop(t, EV.abre + .25, .5);
    escala(mesaN, kBase); escala(nuvG, kBase); escala(cal, pop(t, EV.sexta, .45) * (1 - prog(t, EV.esteira - .2, .35)));
    cal.position.y = P0 + queda(t, EV.sexta, .6) * .5;
    // Beto: no notebook, some doente e volta para perguntar da esteira; Lia fica na frente
    const voltou = t >= EV.faz, kBeto = pop(t, EV.cBeto, .45) * (1 - prog(t, EV.doente + .3, .4)) + pop(t, EV.faz, .45);
    animaBoneco(beto, t, kBeto, voltou ? -4.9 : -4.5, voltou ? 2.4 : .1, voltou ? 1.1 : .5);
    animaBoneco(lia, t, pop(t, EV.cLia, .45), -.7, 3.35, .5);

    // a placa da nuvem e a fumaça de quando cai
    const quebrado = t >= EV.caiu && t < EV.esteira, novo = t >= EV.publica + .8;
    fora.visible = quebrado; noAr2.visible = !quebrado && novo; noAr1.visible = !quebrado && !novo;
    for (const p of [noAr1, fora, noAr2]) p.scale.setScalar(1 + pulso(t, EV.caiu, .5, .25) + pulso(t, EV.publica + .8, .5, .25) + pulso(t, EV.continua, .5, .2) + pulso(t, EV.esteira, .5, .15));
    mini.rotation.z = quebrado ? .22 : 0; mini.position.x = quebrado ? Math.sin(t * 40) * .015 * (1 - prog(t, EV.caiu, 1)) : 0;
    fumaca.forEach((f, i) => { f.visible = quebrado; if (!quebrado) return; const u = ((t * .5 + i / 6) % 1);
      f.position.set(NP.x - .3 + Math.sin(i * 2.1 + t) * .25, P0 + 2.2 + u * 1.8, NP.z - .2 + Math.cos(i * 3) * .2); f.scale.setScalar(.7 + u * 1.4); f.material.opacity = .65 * (1 - u); });

    // o pacote que sai direto do notebook
    const kM = pop(t, EV.comando, .35) * (1 - prog(t, EV.esteira - .2, .3)); escala(pkM, kM);
    if (t < EV.voa) pkM.position.copy(TAMPA_N); else voo(pkM, TAMPA_N, TOPO_NUVEM, prog(t, EV.voa, 1.25), 3.6);
    pkM.rotation.y = prog(t, EV.voa, 1.25) * 6.28; pkM.rotation.z = t >= EV.caiu ? .35 : 0;

    // esteira, GitHub e estações
    const kE = pop(t, EV.esteira, .5); escala(est, kE); escala(gh, pop(t, EV.esteira + .15, .45)); gh.position.y = P0 + queda(t, EV.esteira + .15, .6) * .5;
    escala(e1, pop(t, EV.esteira + .3, .45)); escala(e2, pop(t, EV.esteira + .45, .45));
    const parada = t >= EV.para && t < EV.usa, rodou = Math.min(t, EV.para) + Math.max(0, t - EV.usa);
    lona.offset.x = vale(EV.push) && t >= EV.push ? -(parada ? EV.para : rodou) * .5 : 0;

    // pacote verde: git push -> esteira -> TESTA -> PUBLICA -> nuvem
    const kA = pop(t, EV.push, .35) * (1 - prog(t, EV.publica + .7, .15)); escala(pkA, kA);
    if (t < EV.push + .6) voo(pkA, TOPO_GH, B0, prog(t, EV.push, .6), .9);
    else if (t < EV.passou) pkA.position.lerpVectors(B0, B1, inOut(prog(t, EV.testa, .6)));
    else if (t < EV.publica) pkA.position.lerpVectors(B1, B2, inOut(prog(t, EV.passou, Math.min(.6, Math.max(.3, EV.publica - EV.passou)))));
    else voo(pkA, B2, TOPO_NUVEM, prog(t, EV.publica, .8), 1.6);
    // pacote vermelho: sobe na esteira, o teste falha e ele fica barrado
    const kB = pop(t, EV.falhar, .35) * (1 - prog(t, EV.chave - .2, .3)); escala(pkB, kB);
    const desce = EV.falhar + .45, anda = desce + .5;
    if (t < desce) pkB.position.copy(TOPO_GH); else if (t < anda) voo(pkB, TOPO_GH, B0, prog(t, desce, .5), .9);
    else pkB.position.lerpVectors(B0, B1, inOut(prog(t, anda, Math.max(.4, EV.para - anda))));
    if (t >= EV.para) pkB.position.x += Math.sin(t * 50) * .03 * (1 - prog(t, EV.para, .6));

    // lâmpadas e barreira
    const verde1 = (t >= EV.testa + .6 && t < EV.falhar) || t >= EV.final, verm1 = t >= EV.para && t < EV.cofre;
    acende(e1, verm1 ? '#ff4d5e' : verde1 ? '#35e07c' : '#8a8f99', verm1 || verde1 ? 1.5 + .5 * Math.sin(t * 8) : .15);
    const verde2 = (t >= EV.publica && t < EV.falhar) || t >= EV.final;
    acende(e2, verde2 ? '#35e07c' : '#8a8f99', verde2 ? 1.5 + .5 * Math.sin(t * 8) : .15);
    e1.scale.multiplyScalar(1 + pulso(t, EV.testa + .6, .4, .08) + pulso(t, EV.para, .4, .1)); e2.scale.multiplyScalar(1 + pulso(t, EV.publica, .4, .08));
    const kBar = vale(EV.para) ? prog(t, EV.para, .3) * (1 - prog(t, EV.chave - .2, .3)) : 0; escala(barra, kBar);
    barra.position.set(X1 + .5, EY + .25 + (1 - Math.min(1, kBar)) * 1.3, EZ);

    // cofre, chave e fio
    escala(cofre, pop(t, EV.cofre, .45)); cofre.position.y = P0 + queda(t, EV.cofre, .6) * .5;
    const maoBeto = V(-4.3, P0 + 2.0, 2.5), portaCofre = CF.clone().add(V(0, .65, .9));
    const kC = pop(t, EV.chave, .35) * (1 - prog(t, EV.cofre + .95, .2)); escala(chave, 1.5 * kC);
    if (t < EV.cofre + .3) { chave.position.copy(maoBeto); chave.position.y += Math.sin(t * 3) * .06; } else voo(chave, maoBeto, portaCofre, prog(t, EV.cofre + .3, .65), 1.0);
    chave.rotation.set(0, .5, t >= EV.cofre + .3 ? prog(t, EV.cofre + .3, .65) * 3 : .3);
    desenha(fio, vale(EV.usa) ? prog(t, EV.usa, .9) : 0); fio.material.emissiveIntensity = .7 + .5 * Math.sin(t * 6);
  };
}

const cena = ({ serverless: montaServerless, iac: montaIac, cicd: montaCicd })[T.cenario]();


// ---------- títulos de peça (vêm do timings: [evento, letra, nome, conta]) ----------
const TIT = (T.titulos || []).filter(([ev]) => ativo(ev));
const tmp = new THREE.Vector3();
function posicionaChips(t) {
  let titulo = 0; for (const [ev] of TIT) titulo = Math.max(titulo, t >= EV[ev] - .1 && t < EV[ev] + 3.2 ? 1 - prog(t, EV[ev] + 2.9, .3) : 0);
  for (const c of chips) {
    const vis = t >= c.de && t < c.ate;
    if (!vis) { c.el.style.opacity = 0; continue; }
    tmp.copy(c.ancora()).project(camera);
    const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H;
    const k = backOut(prog(t, c.de, .35)), sai = 1 - prog(t, c.ate - .2, .2);
    c.el.style.opacity = Math.min(1, prog(t, c.de, .12)) * sai * (1 - titulo);
    c.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${.4 + .6 * k})`;
  }
}

// ---------- câmera ----------
const DIR = new THREE.Vector3(.55, .78, 1).normalize();
const DIST = VERT ? 1.12 : 1;
const tiro = (t0, alvo, dist, dir = DIR) => ({ t0, alvo: new THREE.Vector3(...alvo), pos: new THREE.Vector3(...alvo).addScaledVector(dir, dist * DIST) });
const TIROS = [];
for (const [t0, alvo, dist, dir] of T.tiros) {
  if (alvo === 'mesa') TIROS.push({ t0, alvo: new THREE.Vector3(-7.2, 3.3, -9.2), pos: new THREE.Vector3(-3.6, 6.2, -2.2) });
  else TIROS.push(tiro(t0, alvo, dist, dir ? new THREE.Vector3(...dir).normalize() : DIR));
}
TIROS.sort((a, b) => a.t0 - b.t0);
const pA = new THREE.Vector3(), pB = new THREE.Vector3(), aA = new THREE.Vector3(), aB = new THREE.Vector3();
function poseDe(i, t, pos, alvo) {
  const s = TIROS[i], dt = t - s.t0, ang = dt * .014;
  const off = s.pos.clone().sub(s.alvo); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).multiplyScalar(1 - Math.min(dt, 12) * .005);
  alvo.copy(s.alvo); pos.copy(s.alvo).add(off);
}
function camera_em(t) {
  let i = 0; while (i + 1 < TIROS.length && t >= TIROS[i + 1].t0) i++;
  poseDe(i, t, pA, aA);
  const k = i > 0 ? inOut(prog(t, TIROS[i].t0, 1.2)) : 1;
  if (k < 1) { poseDe(i - 1, t, pB, aB); pA.lerpVectors(pB, pA, k); aA.lerpVectors(aB, aA, k); }
  camera.position.copy(pA); camera.lookAt(aA);
}

// ---------- HUD: editor que digita ----------
const ed = document.getElementById('editor'), edT = document.getElementById('editor-texto'), edTit = document.getElementById('editor-titulo');
const DIGITA = window.DIGITA || {}, TIPO = window.TIPO_EDITOR || {}, VEL = window.VEL || {};
const DIG = Object.keys(DIGITA).filter(ativo).sort((a, b) => EV[a] - EV[b]);
const PASSO = .045;
const passo = ev => VEL[ev] || PASSO;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function pinta(s, re, classes) { // envolve cada grupo casado na classe do mesmo índice; o resto só é escapado
  let out = '', i = 0;
  s.replace(re, (m, ...g) => {
    const pos = g[g.length - 2]; out += esc(s.slice(i, pos));
    const k = g.slice(0, classes.length).findIndex(x => x !== undefined);
    out += k >= 0 ? `<span class="${classes[k]}">${esc(m)}</span>` : esc(m); i = pos + m.length; return m;
  });
  return out + esc(s.slice(i));
}
function realce(s, tipo) {
  if (tipo === 'txt') return esc(s);
  if (tipo === 'yml') return pinta(s, /(^\s*(?:- )?[A-Za-z]+(?=:))|((?<=: ).+$)/gm, ['pr', 'st']);
  if (tipo === 'css') return pinta(s, /(^[^{\n]+(?=\{))|([a-z-]+(?=:))|(#[0-9a-fA-F]{3,6}|\d+px)/gm, ['sel', 'pr', 'va']);
  return pinta(s, /("[^"\n]*"?)|(<\/?[a-zA-Z][a-zA-Z0-9]*|>)|([a-z-]+(?==))/g, ['st', 'tg', 'at']);
}
// início de cada digitação: se o texto continua o anterior, só digita o que falta
const INICIO = {};
DIG.forEach((ev, i) => { const ant = DIG[i - 1]; INICIO[ev] = ant && DIGITA[ev].startsWith(DIGITA[ant]) ? DIGITA[ant].length : 0; });
const fimDigita = ev => EV[ev] + .15 + passo(ev) * (DIGITA[ev].length - INICIO[ev]);
function editor(t) {
  let atual = null; for (const ev of DIG) if (t >= EV[ev]) atual = ev;
  if (!atual) { ed.style.opacity = 0; return; }
  const txt = DIGITA[atual], t0 = EV[atual] + .15, n0 = INICIO[atual];
  const n = n0 + Math.floor(clamp((t - t0) / (passo(atual) * Math.max(1, txt.length - n0))) * (txt.length - n0));
  const fimDig = fimDigita(atual), some = prog(t, fimDig + (window.SEGURA?.[atual] ?? 2.6), .3);
  const continua = n0 > 0 && t < EV[atual] + .3; // continuação: o editor não pisca nem salta
  ed.style.opacity = (1 - some) * (continua ? 1 : prog(t, EV[atual], .15));
  ed.style.transform = continua ? 'none' : `translateY(${(1 - backOut(prog(t, EV[atual], .3))) * -30}px)`;
  edTit.textContent = (window.TITULO_EDITOR || {})[atual] || '';
  ed.className = TIPO[atual] === 'txt' ? 'prosa' : '';
  const piscando = n >= txt.length && Math.floor((t - fimDig) * 2.5) % 2 === 1;
  edT.innerHTML = realce(txt.slice(0, n), TIPO[atual]) + (piscando ? '' : '<span class="cursor"></span>');
}
const digitando = t => DIG.some(ev => t >= EV[ev] && t < fimDigita(ev));

// ---------- HUD: contador, títulos, legenda, carimbo, cartão final ----------
const pecasEl = document.getElementById('pecas'), CONT = T.contador || {};
const tp = document.getElementById('titulo-peca'), tl = document.getElementById('titulo-letra'), tn = document.getElementById('titulo-nome');
function titulos(t) {
  if (CONT.total) { let n = 0; for (const x of TIT) if (x[3] && t >= EV[x[0]]) n++; pecasEl.innerHTML = `${CONT.rotulo || 'PEÇAS'} <b>${n}/${CONT.total}</b>`; }
  else pecasEl.innerHTML = CONT.texto || '';
  pecasEl.style.opacity = 1 - prog(t, EV.fim - .2, .4);
  let at = null; for (const x of TIT) if (t >= EV[x[0]] && t < EV[x[0]] + 3.2) at = x;
  if (!at) { tp.style.opacity = 0; return; }
  const [ev, l, nome] = at, k = backOut(prog(t, EV[ev], .45));
  tl.textContent = l; tn.textContent = nome;
  tl.style.fontSize = l.length > 10 ? (VERT ? '92px' : '108px') : l.length > 3 ? (VERT ? '104px' : '124px') : '';
  tp.style.opacity = prog(t, EV[ev], .1) * (1 - prog(t, EV[ev] + 2.9, .3));
  tp.style.transform = `scale(${.3 + .7 * k}) rotate(${(1 - k) * -6}deg)`;
}
const pal = document.getElementById('palavra');
function legenda(t) {
  let linha = null; for (const L of Object.values(T.linhas)) if (t >= L.s - .05 && t < L.s + L.d + .3) linha = L;
  if (!linha) { pal.style.opacity = 0; return; }
  let p = linha.w[0]; for (const x of linha.w) if (t >= x[1] - .03) p = x;
  pal.textContent = p[0].replace(/[.,!?:…]+$/, '');
  pal.className = p[2] ? 'kw' : '';
  const k = backOut(prog(t, p[1] - .03, .14));
  pal.style.opacity = 1; pal.style.transform = `scale(${.7 + .3 * k})`;
}
const carimbo = document.getElementById('carimbo'), fim = document.getElementById('fim');
if (T.fim) { fim.querySelector('h1').innerHTML = T.fim.h1; fim.querySelector('p').textContent = T.fim.p; }
function finais(t) {
  const kc = backOut(prog(t, EV.carimbo, .35));
  carimbo.style.opacity = prog(t, EV.carimbo, .08) * (1 - prog(t, EV.fim - .3, .3));
  carimbo.style.transform = `rotate(-8deg) scale(${2.2 - 1.2 * kc})`;
  fim.style.opacity = prog(t, EV.fim, .5);
}

// confete do final
const confete = []; { const r = rng(99); const cores = ['#ffd23f', '#3d9bf0', '#f37ea8', '#5ccf86', '#8e6cf0', '#ff9f43'];
  for (let i = 0; i < 70; i++) { const c = caixa(.16, .04, .22, cores[i % cores.length], .02); c.userData.p = new THREE.Vector3((r() - .5) * 14, 9 + r() * 6, (r() - .5) * 9); c.userData.s = .6 + r() * .8; c.userData.r = r() * 6; scene.add(c); confete.push(c); } }
function confetes(t) {
  confete.forEach(c => { const dt = t - EV.final; c.visible = dt > 0 && dt < 7;
    if (c.visible) { const p = c.userData.p; c.position.set(p.x + Math.sin(dt * 2 + c.userData.r) * .4, Math.max(.05, p.y - dt * 2.4 * c.userData.s), p.z); c.rotation.set(dt * 4 + c.userData.r, dt * 3, dt * 2); } });
}

function desenhaQuadro(tt) {
  cena(tt); confetes(tt); camera_em(tt); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  posicionaChips(tt); editor(tt); titulos(tt); legenda(tt); finais(tt);
}

// ---------- pronto para renderizar ----------
async function preparar() {
  await document.fonts.load('900 64px Nunito');
  await document.fonts.load('700 64px Nunito');
  await logoImg.decode();
  const x = letreiroCanvas.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(0, 0, 1024, 360, 60); x.fill();
  x.strokeStyle = '#2b59c3'; x.lineWidth = 14; x.beginPath(); x.roundRect(7, 7, 1010, 346, 54); x.stroke();
  x.drawImage(logoImg, 82, 51, 860, 258);
  const tx = new THREE.CanvasTexture(letreiroCanvas); tx.colorSpace = THREE.SRGBColorSpace; letreiro.material.map = tx; letreiro.material.needsUpdate = true;
  TEXTOS.forEach(f => f());
  if (typeof aoCarregarFontes === 'function') aoCarregarFontes();
  desenhaQuadro(window.__hfThreeTime || 0);
}
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady['cap05-pecas'] = preparar();
window.addEventListener('hf-seek', e => desenhaQuadro(e.detail.time));
