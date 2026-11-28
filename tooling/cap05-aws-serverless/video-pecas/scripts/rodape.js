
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
