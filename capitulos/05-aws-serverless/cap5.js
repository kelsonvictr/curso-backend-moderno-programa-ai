'use strict';
// Cap 05 · A Biblioteca vai para a nuvem. Quiz e togglers vêm de ../../shared/scripts.js (checkQuiz, toggleSection).

// Copia texto, não HTML: o realce é só ajuda de leitura.
async function copyPlain(text){
  if(navigator.clipboard && window.isSecureContext){try{await navigator.clipboard.writeText(text);return;}catch{/* sem foco ou sem permissão: tenta o jeito antigo */}}
  const area=document.createElement('textarea');area.value=text;area.setAttribute('aria-label','Texto para copiar');
  area.style.position='fixed';area.style.top='0';area.style.left='-9999px';document.body.append(area);area.select();
  const ok=document.execCommand('copy');area.remove();if(!ok)throw new Error('Cópia indisponível');
}
function ligarCopia(sel,caixa,msg){
 document.querySelectorAll(sel).forEach(button=>button.addEventListener('click',async()=>{
  const box=button.closest(caixa),status=box.querySelector('.copy-status');
  try{await copyPlain(box.querySelector('pre').textContent.trim()+'\n');status.textContent=msg;}
  catch{status.textContent='Não foi possível copiar automaticamente. Selecione o texto e copie.';}
 }));
}
ligarCopia('[data-copy]','.prompt','Prompt copiado, sem formatação. Cole no agente.');
ligarCopia('[data-copy-code]','[data-copiavel]','Copiado.');

const reduzido=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag,props,...filhos){const e=document.createElement(tag);if(props)Object.assign(e,props);e.append(...filhos);return e;}

const espera=ms=>new Promise(ok=>setTimeout(ok,reduzido?0:ms));

/* ═══ Mapa da nuvem ════════════════════════════════════════════════════════════════════════════
   Um desenho só para o capítulo inteiro. Três modos (data-modo):
   · ligar   — o aluno toca em duas peças para ligá-las; cada ligação certa responde a uma pista.
               As ligações dos passos anteriores já vêm desenhadas; as deste passo ficam salvas
               neste navegador (localStorage "cap05:mapa").
   · vitrine — tudo desenhado, com botões para andar pelos estágios (ponto 01).
   · fixo    — um estágio desenhado, só para ver (ponto 12).
   Estágios: 0 conta vazia · 1 console · 2 IaC · 3 esteira · 4 DynamoDB · 5 página · 6 desafio. */
(function(){
 const NS='http://www.w3.org/2000/svg',W=1100,H=560,LW=78,LH=36,CHAVE='cap05:mapa';
 const PECAS=[
  {id:'navegador',rot:'🌐 Navegador',sub:'a Dona Marta',x:100,y:70,de:5,cls:'n'},
  {id:'vercel',rot:'▲ Vercel',sub:'guarda a página',x:100,y:190,de:5,cls:'g'},
  {id:'github',rot:'🐙 GitHub',subs:{0:'o repositório',3:'Actions + Secrets 🔒'},x:100,y:330,de:0,cls:'d'},
  {id:'notebook',rot:'💻 Meu notebook',subs:{0:'eu e o agente',3:'só git push'},x:100,y:490,de:0,cls:'k'},
  {id:'apigw',rot:'🚪 API Gateway',sub:'a porta HTTP',x:350,y:220,de:2,cls:'a',planta:2},
  {id:'cfn',rot:'📜 CloudFormation',sub:'monta o que a receita pede',x:430,y:430,de:3,cls:'c'},
  {id:'ola',rot:'λ ola',sub:'responde um olá',x:640,y:70,de:2,cls:'f',planta:2},
  {id:'cadastrar',rot:'λ cadastrarLivro',sub:'grava um livro',x:640,y:170,de:4,cls:'f'},
  {id:'listar',rot:'λ listarLivros',sub:'lista o acervo',x:640,y:270,de:4,cls:'f'},
  {id:'remover',rot:'λ removerLivro',sub:'apaga um livro',x:640,y:380,de:6,cls:'f'},
  {id:'dynamo',rot:'🗄️ DynamoDB',sub:'tabela livros',x:990,y:220,de:4,cls:'db'},
  {id:'olaconsole',rot:'λ ola-console',sub:'criada clicando',x:830,y:490,de:1,cls:'x'}
 ];
 const LIGS=[
  {de:'notebook',para:'github',rot:'git push',et:0,pista:'O código sai do seu notebook e vai morar onde?'},
  {de:'notebook',para:'olaconsole',rot:'cliques no console',et:1,pista:'Quem cria e testa, clicando, a função que nasce neste passo?'},
  {de:'apigw',para:'ola',rot:'GET /ola',et:2,pista:'A porta HTTP recebe o pedido da internet e entrega a quem?'},
  {de:'github',para:'cfn',rot:'testa e publica',et:3,pista:'Quem executa a receita a cada push, usando a chave do cofre?'},
  {de:'apigw',para:'cadastrar',rot:'POST /livros',et:4,pista:'Um pedido para gravar um livro entra pela porta e vai para qual função?'},
  {de:'apigw',para:'listar',rot:'GET /livros',et:4,pista:'E o pedido para ver o acervo?'},
  {de:'cadastrar',para:'dynamo',rot:'PutItem',et:4,pista:'A função não guarda nada. Onde quem cadastra grava o livro?'},
  {de:'listar',para:'dynamo',rot:'Scan',et:4,pista:'De onde quem lista lê os livros?'},
  {de:'navegador',para:'vercel',rot:'carrega a página',et:5,pista:'De onde o navegador da Dona Marta baixa a página?'},
  {de:'navegador',para:'apigw',rot:'fetch (CORS)',t:.64,et:5,pista:'Com a página aberta, quem chama a API para buscar os livros?'},
  {de:'github',para:'vercel',rot:'publica a página',et:5,pista:'Quem avisa a Vercel de que a página mudou?'},
  {de:'apigw',para:'remover',rot:'DELETE /livros/{id}',et:6,pista:'O pedido de apagar um livro entra pela porta e vai para qual função?'},
  {de:'remover',para:'dynamo',rot:'🔑 qual ação do IAM?',et:6,pista:'Onde a função nova apaga o livro? (O nome da ação é com você.)'}
 ];
 const chave=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 // Ligações erradas que valem uma explicação própria (a confusão mais comum de cada passo).
 const ARMADILHA={};
 const arma=(a,b,de,txt)=>{ARMADILHA[chave(a,b)]={de,txt};};
 ['apigw','ola','cfn','cadastrar','listar','dynamo','remover'].forEach(p=>arma('notebook',p,2,'O notebook não fala com a AWS: a chave não mora nele. Ele só faz git push.'));
 arma('github','apigw',2,'O GitHub não chama a porta HTTP. Ele entrega a receita a quem monta as peças.');
 arma('github','ola',2,'O GitHub não chama a função. Ele entrega a receita a quem monta as peças.');
 arma('apigw','dynamo',4,'A porta não fala com o banco. Quem conversa com a tabela é a função.');
 arma('ola','dynamo',4,'A função ola não recebeu permissão nenhuma para a tabela: cada função recebe só o que usa.');
 arma('vercel','apigw',5,'A Vercel só entrega os arquivos da página. Quem chama a API é o navegador do visitante: por isso existe o CORS.');
 arma('vercel','dynamo',5,'Página nenhuma fala direto com o banco. O caminho é navegador → porta → função → tabela.');
 arma('navegador','dynamo',5,'O navegador nunca fala direto com o banco. O caminho é porta → função → tabela.');
 arma('navegador','cadastrar',5,'O navegador não chama a função direto: ele bate na porta HTTP, e a porta escolhe a função.');
 arma('navegador','listar',5,'O navegador não chama a função direto: ele bate na porta HTTP, e a porta escolhe a função.');
 const ARMADILHA_2={[chave('github','apigw')]:1,[chave('github','ola')]:1};
 const NOMES=['Conta vazia','Console','IaC','Esteira','DynamoDB','Página'];
 const LEGENDA=[
  '<b>Conta vazia.</b> O código vai do notebook para o GitHub. A região da AWS ainda não tem nada dentro.',
  '<b>Depois do console.</b> Uma função criada no clique. Funciona, mas só quem clicou sabe como ela foi feita.',
  '<b>Depois do IaC.</b> A receita (serverless.yml) descreve a porta HTTP e a função ola e já está no GitHub. Mas ninguém a executou: na AWS ainda não existe nada dela.',
  '<b>Depois da esteira.</b> A cada push, o GitHub testa e manda o CloudFormation montar o que a receita pede. A chave mora só no cofre do GitHub; o notebook só faz git push.',
  '<b>Depois do DynamoDB.</b> Duas funções novas e uma tabela, publicadas pelo mesmo push. Em cada seta até a tabela, a única ação que aquela função pode fazer.',
  '<b>Depois da página.</b> O navegador carrega a página na Vercel e chama a API direto. É nessa seta que o CORS atua. Um push publica as duas pontas.',
  '<b>O desafio.</b> Uma função nova, uma rota nova e uma ação nova na tabela.'
 ];
 const BOTAO=['▶ Ver um push passar','','▶ Ver um push passar','▶ Ver um push publicar','▶ Ver um cadastro passar','▶ Ver um cadastro passar','▶ Ver um livro ser apagado'];
 const CAMINHO=[[['notebook','github']],[],[['notebook','github']],[['notebook','github'],['github','cfn'],['apigw','ola']],
  [['apigw','cadastrar'],['cadastrar','dynamo']],[['navegador','vercel'],['navegador','apigw'],['apigw','cadastrar'],['cadastrar','dynamo']],
  [['navegador','apigw'],['apigw','remover'],['remover','dynamo']]];
 const PONTO=['02','03','04','05','06','07'];// estágio → ponto da página em que a peça entra
 const porId={};PECAS.forEach(p=>porId[p.id]=p);
 const sv=(tag,attrs,txt)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e;};
 const nome=id=>porId[id].rot.replace(/^\S+\s/,m=>/^λ/.test(m)?m:'');
 function lerSalvo(){try{const v=JSON.parse(localStorage.getItem(CHAVE));return v&&Array.isArray(v.ligacoes)?v.ligacoes:[];}catch{return [];}}
 function gravar(lista){try{localStorage.setItem(CHAVE,JSON.stringify({v:1,ligacoes:lista}));}catch{/* sem armazenamento: o desenho vale só nesta visita */}}
 // Ponto onde a reta a→b encosta na borda da caixa de b.
 function borda(a,b,folga){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,t=Math.min(dx?(LW+folga)/Math.abs(dx):1e9,dy?(LH+folga)/Math.abs(dy):1e9);return{x:b.x-dx*t,y:b.y-dy*t,ux:dx/d,uy:dy/d};}

 document.querySelectorAll('.mapa-nuvem').forEach((fig,seq)=>{
  const modo=fig.dataset.modo||'fixo';let n=Number(fig.dataset.estagio)||0,escolhida=null,rodando=false;
  const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'group','aria-label':'Arquitetura da Biblioteca na nuvem'});
  const cRegiao=sv('g'),cLig=sv('g'),cPeca=sv('g'),cBola=sv('g');svg.append(cRegiao,cLig,cPeca,cBola);
  cRegiao.append(sv('rect',{class:'regiao',x:240,y:14,width:850,height:532,rx:18}),sv('text',{class:'reg-t',x:258,y:42},'☁️ AWS · us-east-1'));
  const notaPlanta=sv('text',{class:'nota-planta',x:350,y:290,'text-anchor':'middle'},'na receita · ainda não está no ar');cRegiao.append(notaPlanta);
  const notaVazia=sv('text',{class:'nota-vazia',x:665,y:532,'text-anchor':'middle'},'A sua conta começa vazia. Cada passo traz uma peça para cá.');cRegiao.append(notaVazia);
  const barra=el('div',{className:'mapa-barra'}),fb=el('p',{className:'mapa-fb'}),pistas=el('ol',{className:'mapa-pistas'}),cap=el('figcaption');
  fb.setAttribute('aria-live','polite');
  const play=el('button',{type:'button',className:'mapa-play'},''),refazer=el('button',{type:'button',className:'mapa-refazer'},'↺ Refazer este passo');
  if(modo==='vitrine')NOMES.forEach((t,i)=>{const b=el('button',{type:'button'},t);b.dataset.n=i;b.addEventListener('click',()=>{n=i;montar();});barra.append(b);});
  barra.append(play);if(modo==='ligar')barra.append(refazer);
  fig.append(barra,el('div',{className:'svg-scroll'},svg));
  if(modo==='ligar')fig.append(fb,pistas);else fig.append(cap);
  let feitas=new Set(),linhas={};

  function desenhaLig(l,antiga){
   const a=porId[l.de],b=porId[l.para],p0=borda(b,a,2),p1=borda(a,b,9),k=chave(l.de,l.para);
   const g=sv('g',{class:'lig'+(antiga?' antiga':'')+(l.et===n&&modo!=='ligar'&&n>0?' nova':'')});
   const linha=sv('line',{x1:p0.x,y1:p0.y,x2:p1.x,y2:p1.y}),px=-p1.uy,py=p1.ux,bx=p1.x-p1.ux*11,by=p1.y-p1.uy*11;
   const seta=sv('polygon',{points:`${p1.x+p1.ux*3},${p1.y+p1.uy*3} ${bx+px*6},${by+py*6} ${bx-px*6},${by-py*6}`});
   const tt=l.t||.5,mx=p0.x+(p1.x-p0.x)*tt,my=p0.y+(p1.y-p0.y)*tt,fundo=sv('rect',{class:'lig-fundo',rx:6}),txt=sv('text',{class:'lig-t',x:mx,y:my+4,'text-anchor':'middle'},l.rot);
   g.append(linha,seta,fundo,txt);cLig.append(g);
   try{const bb=txt.getBBox();fundo.setAttribute('x',bb.x-6);fundo.setAttribute('y',bb.y-3);fundo.setAttribute('width',bb.width+12);fundo.setAttribute('height',bb.height+6);}catch{/* fora da tela: sem fundo */}
   linhas[k]={p0,p1,g};
  }
  function montar(){
   cLig.replaceChildren();cPeca.replaceChildren();cBola.replaceChildren();pistas.replaceChildren();linhas={};escolhida=null;
   fig.dataset.estagio=n;feitas=new Set(lerSalvo());
   notaPlanta.style.display=n===2?'':'none';
   // Peças que ainda vão chegar aparecem como silhueta: o mapa não parece quebrado e mostra o que vem.
   PECAS.filter(p=>p.de>n&&p.de<=5).forEach(p=>{
    const g=sv('g',{class:'peca fantasma',transform:`translate(${p.x},${p.y})`,'aria-hidden':'true'});
    g.append(sv('rect',{x:-LW,y:-LH,width:LW*2,height:LH*2,rx:14}),sv('text',{class:'p-rot',y:-5,'text-anchor':'middle'},p.rot),sv('text',{class:'p-sub',y:17,'text-anchor':'middle'},'chega no passo '+PONTO[p.de]));
    cPeca.append(g);
   });
   notaVazia.style.display=n===0?'':'none';
   PECAS.filter(p=>p.de<=n).forEach(p=>{
    const g=sv('g',{class:'peca '+p.cls+(p.de===n&&n>0?' nova':'')+(p.planta===n?' planta':''),transform:`translate(${p.x},${p.y})`});
    let sub=p.sub;if(p.subs)Object.keys(p.subs).forEach(k=>{if(Number(k)<=n)sub=p.subs[k];});
    g.append(sv('rect',{x:-LW,y:-LH,width:LW*2,height:LH*2,rx:14}),sv('text',{class:'p-rot',y:-5,'text-anchor':'middle'},p.rot),sv('text',{class:'p-sub',y:17,'text-anchor':'middle'},sub));
    if(modo==='ligar'){g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',p.rot+', '+sub);
     g.addEventListener('click',()=>toca(p.id));
     g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toca(p.id);}});}
    p['el'+seq]=g;cPeca.append(g);
   });
   const visiveis=LIGS.filter(l=>l.et<=n);
   if(modo==='ligar'){
    visiveis.filter(l=>l.et<n).forEach(l=>desenhaLig(l,true));
    visiveis.filter(l=>l.et===n).forEach(l=>{const li=el('li',null,l.pista);l['li'+seq]=li;pistas.append(li);if(feitas.has(chave(l.de,l.para))){desenhaLig(l,false);marca(l);}});
    placar();
   }else{visiveis.forEach(l=>desenhaLig(l,false));cap.innerHTML=LEGENDA[n];
    barra.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n)));
    play.textContent=BOTAO[n];play.hidden=!CAMINHO[n].length;}
  }
  function marca(l){const li=l['li'+seq];li.classList.add('feita');li.dataset.rotulo=nome(l.de)+' → '+nome(l.para)+' · '+l.rot;}
  function doPasso(){return LIGS.filter(l=>l.et===n);}
  function placar(){
   const meus=doPasso(),ok=meus.filter(l=>feitas.has(chave(l.de,l.para))).length,fim=ok===meus.length;
   fig.classList.toggle('completo',fim);play.textContent=BOTAO[n];play.hidden=!fim||!CAMINHO[n].length;refazer.hidden=!ok;
   fb.textContent=fim?'🏆 Desenho deste passo pronto. Agora sim: siga para o próximo item.':'Toque numa peça e depois em outra para ligá-las. ('+ok+' de '+meus.length+' neste passo)';
   return fim;
  }
  function toca(id){
   if(rodando)return;const g=porId[id]['el'+seq];
   if(escolhida===null){escolhida=id;g.classList.add('ativa');fb.textContent=nome(id)+' selecionada. Agora toque na peça que se liga a ela.';return;}
   const a=escolhida;porId[a]['el'+seq].classList.remove('ativa');escolhida=null;
   if(a===id){placar();return;}
   const k=chave(a,id),l=LIGS.find(x=>x.et<=n&&chave(x.de,x.para)===k);
   if(!l){
    const ar=ARMADILHA[k];let msg=ar&&n>=ar.de?ar.txt:nome(a)+' e '+nome(id)+' não se ligam direto. Releia as pistas.';
    if(n===2&&ARMADILHA_2[k])msg='Ainda não: a receita está guardada, mas ninguém a executou. Essa parte nasce no próximo passo.';
    fb.textContent='❌ '+msg;
    [porId[a]['el'+seq],g].forEach(e=>{e.classList.add('treme');setTimeout(()=>e.classList.remove('treme'),500);});return;
   }
   if(l.et<n||feitas.has(k)){fb.textContent='Essa ligação já está no desenho.';return;}
   feitas.add(k);gravar([...feitas]);desenhaLig(l,false);marca(l);
   if(!placar())fb.textContent='✅ '+nome(l.de)+' → '+nome(l.para)+': '+l.rot+'.';
  }
  refazer.addEventListener('click',()=>{const meus=doPasso().map(l=>chave(l.de,l.para));gravar(lerSalvo().filter(k=>!meus.includes(k)));montar();});
  function andar(par){
   const lin=linhas[chave(par[0],par[1])];if(!lin)return Promise.resolve();
   const inv=LIGS.find(l=>chave(l.de,l.para)===chave(par[0],par[1])).de!==par[0],de=inv?lin.p1:lin.p0,ate=inv?lin.p0:lin.p1;
   lin.g.classList.add('ativo');
   return new Promise(ok=>{
    if(reduzido){setTimeout(ok,400);return;}
    const bola=sv('circle',{r:9,class:'bolinha'});cBola.append(bola);
    const dur=Math.max(700,Math.hypot(ate.x-de.x,ate.y-de.y)*5),t0=performance.now();
    (function passo(t){const f=Math.min(1,(t-t0)/dur);bola.setAttribute('cx',de.x+(ate.x-de.x)*f);bola.setAttribute('cy',de.y+(ate.y-de.y)*f);
     if(f<1)requestAnimationFrame(passo);else{bola.remove();ok();}})(t0);
   });
  }
  play.addEventListener('click',async()=>{
   if(rodando)return;rodando=true;play.disabled=true;
   svg.querySelectorAll('.lig.ativo').forEach(g=>g.classList.remove('ativo'));
   for(const par of CAMINHO[n])await andar(par);
   rodando=false;play.disabled=false;
  });
  montar();
 });
})();

/* ═══ Máquinas 3D (CSS preserve-3d, sem biblioteca) ════════════════════════════════════════════
   Nada começa sozinho: cada estado nasce de um clique. Todas têm texto que diz o que mudou. */
function cubo(classe,frente){
 const c=el('div',{className:'cubo '+classe});
 ['f','b','r','l','t','u'].forEach(face=>{const i=el('i',{className:face});if(face==='f'&&frente!=null)i.append(...[].concat(frente));c.append(i);});
 return c;
}
function botao(texto,classe){return el('button',{type:'button',className:'maq-btn'+(classe?' '+classe:'')},texto);}

/* 🧱 Quem cuida de quê: seis camadas, três jeitos de pôr um sistema no ar. */
(function(){
 const box=document.getElementById('torre3d');if(!box)return;
 const CAMADAS=[
  {e:'📗',t:'Seu código',d:'A regra da Biblioteca: cadastrar e listar livros. É a única camada que só você sabe escrever.',r:'Sem ela não existe sistema.'},
  {e:'📡',t:'Programa sempre ligado',d:'Um servidor web: o programa que fica escutando a internet, à espera de pedidos, dia e noite.',r:'Se ele trava às três da manhã, alguém precisa perceber e reiniciar.'},
  {e:'☕',t:'Java instalado',d:'O runtime: o que precisa estar instalado, na versão certa, para o seu código rodar.',r:'Versão velha deixa de receber correção de segurança.'},
  {e:'🧩',t:'Sistema operacional',d:'Linux ou Windows, com usuários, disco, firewall e atualizações.',r:'Sem atualização, vira porta aberta para invasão.'},
  {e:'🖥️',t:'A máquina',d:'Processador, memória e disco de verdade, numa sala em algum lugar.',r:'Disco enche, peça queima, memória acaba.'},
  {e:'🏢',t:'Prédio, luz e internet',d:'O lugar onde a máquina mora: luz, refrigeração, cabo de internet, segurança física.',r:'Faltou luz no bairro, a Biblioteca saiu do ar.'}
 ];
 const MODOS=[
  {id:'casa',b:'🏠 Computador na biblioteca',aws:[],txt:'Um computador da própria biblioteca, ligado dia e noite. <strong>Tudo é seu:</strong> da conta de luz à atualização do sistema.'},
  {id:'aluguel',b:'🏢 Servidor alugado na nuvem',aws:[4,5],txt:'Você aluga uma máquina dentro de um prédio da AWS (o serviço se chama <strong>EC2</strong>). Prédio e máquina deixam de ser problema seu, mas o resto continua: sistema, Java e um programa ligado 24 h. E o aluguel corre mesmo sem visita.'},
  {id:'serverless',b:'⚡ Serverless (Lambda)',aws:[1,2,3,4,5],txt:'Você entrega <strong>só o código</strong>. Não existe mais programa ligado esperando: a AWS guarda a sua função e só a executa quando chega um pedido. Continuam seus: o código, as permissões e a conta.'}
 ];
 let modo=0,sel=null;
 const ctrl=el('div',{className:'maq-ctrl'}),cena=el('div',{className:'torre-cena'}),palco=el('div',{className:'maq-palco torre-palco'},cena);
 const placar=el('p',{className:'torre-placar'}),texto=el('p',{className:'torre-texto'}),info=el('p',{className:'maq-fb'});info.setAttribute('aria-live','polite');
 const botoes=MODOS.map((m,i)=>{const b=botao(m.b);b.addEventListener('click',()=>{modo=i;pinta();});ctrl.append(b);return b;});
 const sep=el('input',{type:'range',min:'0',max:'26',value:'6'}),giro=el('input',{type:'range',min:'-55',max:'10',value:'-28'});
 sep.setAttribute('aria-label','Separar as camadas');giro.setAttribute('aria-label','Girar a torre');
 ctrl.append(el('label',null,'Separar ',sep),el('label',null,'Girar ',giro));
 const lajes=CAMADAS.map((c,i)=>{
  const dono=el('span',{className:'dono'});
  const cb=cubo('laje',[el('span',{className:'laje-e'},c.e),el('span',{className:'laje-t'},c.t),dono]);
  cb.style.setProperty('--i',i);cb.tabIndex=0;cb.setAttribute('role','button');
  const escolhe=()=>{sel=i;pinta();};
  cb.addEventListener('click',escolhe);cb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();escolhe();}});
  cena.append(cb);return{cb,dono};
 });
 const legenda=el('p',{className:'maq-legenda'});legenda.innerHTML='<span class="chip voce">você cuida</span><span class="chip aws">a AWS cuida</span> Toque numa camada para ver o que ela é.';
 box.append(ctrl,el('div',{className:'torre-corpo'},palco,el('div',{className:'torre-painel'},placar,texto,info,legenda)));
 function ajusta(){cena.style.setProperty('--gap',sep.value+'px');cena.style.setProperty('--giro',giro.value+'deg');}
 sep.addEventListener('input',ajusta);giro.addEventListener('input',ajusta);
 function pinta(){
  const m=MODOS[modo];let meus=0;
  botoes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===modo)));
  lajes.forEach((l,i)=>{const aws=m.aws.includes(i);if(!aws)meus++;
   l.cb.classList.toggle('aws',aws);l.cb.classList.toggle('voce',!aws);l.cb.classList.toggle('sel',sel===i);
   l.dono.textContent=aws?'AWS':'você';l.cb.setAttribute('aria-label',CAMADAS[i].t+': '+(aws?'a AWS cuida':'você cuida'));});
  placar.innerHTML='Você cuida de <b>'+meus+' de 6</b> camadas.';texto.innerHTML=m.txt;
  if(sel===null)info.textContent='';
  else{const c=CAMADAS[sel],aws=m.aws.includes(sel);
   info.innerHTML='<strong>'+c.e+' '+c.t+'.</strong> '+c.d+' <em>Se ninguém cuidar:</em> '+c.r+' <strong>Aqui, quem cuida: '+(aws?'a AWS':'você')+'.</strong>'
    +(sel===1&&modo===2?' No serverless esta camada some do seu lado: quem escuta a internet é a porta da AWS (o API Gateway, que você monta no passo 04).':'');}
 }
 ajusta();pinta();
})();

/* 🌙 Um dia na Biblioteca: o mesmo dia para um servidor ligado 24 h e para uma função. */
(function(){
 const box=document.getElementById('dia3d');if(!box)return;
 const VISITAS=[0,0,0,0,0,0,0,0,2,2,2,2,0,5,5,5,5,5,5,2,0,0,0,0];// 40 no dia, quase todas à tarde
 const FRIO=85,RODA=2;
 let s;
 const relogio=el('span',{className:'dia-relogio'}),fb=el('p',{className:'maq-fb'});fb.setAttribute('aria-live','polite');
 const bPedido=botao('📨 Chegou um pedido'),bHora=botao('⏩ Passar 1 hora sem visita'),bDia=botao('▶ Simular o dia inteiro (40 visitas)','forte'),bZera=botao('↺ Recomeçar');
 const ctrl=el('div',{className:'maq-ctrl'},relogio,bPedido,bHora,bDia,bZera);
 function lado(classe,titulo,cb,stats){
  const tira=el('div',{className:'dia-tira'});for(let h=0;h<24;h++)tira.append(el('i'));
  const chip=el('span',{className:'dia-estado'}),carta=el('span',{className:'dia-carta'},'📨');
  const palco=el('div',{className:'maq-palco dia-palco'},el('div',{className:'dia-cena'},el('div',{className:'dia-chao'}),cb),carta);
  const dl=el('dl',{className:'dia-stats'});const v={};
  stats.forEach(([k,rot])=>{v[k]=el('dd');dl.append(el('dt',null,rot),v[k]);});
  const sec=el('section',{className:'dia-lado '+classe},el('h5',null,titulo,chip),palco,dl,el('p',{className:'dia-tira-rot'},'O dia, hora a hora (laranja = tempo cobrado)'),tira);
  return{sec,tira,chip,carta,v,cb};
 }
 const srv=lado('srv','🖥️ Servidor ligado 24 h',cubo('torre-srv',[el('span',{className:'led'}),el('span',{className:'led'}),el('span',{className:'led'})]),
  [['horas','Tempo ligado e cobrado'],['ped','Pedidos atendidos'],['ocio','Trabalhando de verdade']]);
 const lam=lado('lam','⚡ Função (Lambda)',cubo('cubo-lam',el('span',{className:'lam-l'},'λ')),
  [['ms','Tempo cobrado'],['ped','Pedidos atendidos'],['frio','Partidas a frio']]);
 box.append(ctrl,el('div',{className:'dia-grade'},srv.sec,lam.sec),fb,
  el('p',{className:'maq-legenda'},'Números de ilustração, na ordem de grandeza do que você vai ver no botão Test: uns 85 ms para acordar e 2 ms para responder.'));
 function fmtMs(ms){return ms<1000?ms+' ms':(ms/1000).toFixed(2).replace('.',',')+' s';}
 function estadoLam(e){s.lam=e;lam.cb.dataset.estado=e;lam.sec.dataset.estado=e;lam.chip.textContent={dorme:'dormindo',acorda:'acordando (partida a frio)',roda:'rodando',quente:'acordada'}[e];lam.chip.dataset.e=e;}
 function pinta(){
  relogio.textContent='🕒 '+String(s.hora).padStart(2,'0')+':00';
  srv.v.horas.textContent=s.hora+' h';srv.v.ped.textContent=s.ped;
  srv.v.ocio.textContent=s.hora?fmtMs(s.ped*RODA)+' de '+s.hora+' h':'—';
  lam.v.ms.textContent=fmtMs(s.ms);lam.v.ped.textContent=s.ped;lam.v.frio.textContent=s.frios;
  [...srv.tira.children].forEach((c,h)=>c.classList.toggle('pago',h<s.hora));
  [...lam.tira.children].forEach((c,h)=>{c.classList.toggle('pedido',!!s.horasPed[h]);c.classList.toggle('passou',h<s.hora);});
  srv.chip.textContent='ligado';bHora.disabled=bPedido.disabled=s.hora>=24||s.ocupado;bDia.disabled=s.ocupado;
 }
 function zera(){s={hora:0,ped:0,ms:0,frios:0,horasPed:{},ocupado:false};estadoLam('dorme');fb.textContent='Meia-noite. Antes de clicar, preveja: o que cada lado cobra se ninguém aparecer até as 6 h?';pinta();}
 async function voa(){
  [srv,lam].forEach(l=>{l.carta.classList.remove('voa');void l.carta.offsetWidth;l.carta.classList.add('voa');});
  await espera(650);
 }
 // Um pedido: o servidor já estava de pé; a função pode precisar acordar.
 async function pedido(rapido){
  const frio=s.lam==='dorme';s.ped++;s.horasPed[Math.min(s.hora,23)]=true;
  if(frio){s.frios++;s.ms+=FRIO+RODA;}else s.ms+=RODA;
  if(!rapido){
   await voa();srv.sec.classList.add('pisca');
   if(frio){estadoLam('acorda');await espera(1300);}
   estadoLam('roda');await espera(500);srv.sec.classList.remove('pisca');
  }
  estadoLam('quente');
  return frio;
 }
 bPedido.addEventListener('click',async()=>{
  s.ocupado=true;pinta();const frio=await pedido(false);s.ocupado=false;pinta();
  fb.innerHTML=frio?'<strong>Partida a frio.</strong> O servidor respondeu na hora: estava ligado esperando. A função estava dormindo: levou uns '+FRIO+' ms para acordar e '+RODA+' ms para responder. O visitante esperou um pouco mais; a conta subiu '+(FRIO+RODA)+' ms.'
   :'<strong>Função já acordada.</strong> Sem partida a frio: '+RODA+' ms e pronto. Ela continua acordada por alguns minutos à espera do próximo pedido.';
 });
 bHora.addEventListener('click',()=>{
  if(s.hora>=24)return;s.hora++;const dormiu=s.lam!=='dorme';estadoLam('dorme');pinta();
  fb.innerHTML='Uma hora sem visita. <strong>Servidor:</strong> mais 1 hora cobrada, sem atender ninguém. <strong>Função:</strong> '+(dormiu?'voltou a dormir; ':'continua dormindo; ')+'nada cobrado.'+(s.hora>=24?' O dia acabou: compare os dois lados.':'');
 });
 bDia.addEventListener('click',async()=>{
  zera();s.ocupado=true;pinta();
  for(let h=0;h<24;h++){
   for(let i=0;i<VISITAS[h];i++)await pedido(true);
   if(VISITAS[h]){lam.cb.dataset.estado=lam.sec.dataset.estado='roda';await espera(260);}
   s.hora=h+1;estadoLam(VISITAS[h]&&VISITAS[h+1]?'quente':'dorme');pinta();
   fb.textContent=String(h).padStart(2,'0')+' h: '+(VISITAS[h]?VISITAS[h]+' visitas.':'ninguém.');
   await espera(VISITAS[h]?420:260);
  }
  s.ocupado=false;pinta();
  fb.innerHTML='<strong>Fim do dia.</strong> O servidor ficou 24 h ligado (86.400 segundos cobrados) para trabalhar de verdade '+fmtMs(s.ped*RODA)+'. A função atendeu os mesmos '+s.ped+' pedidos e cobrou '+fmtMs(s.ms)+', com '+s.frios+' partidas a frio. É a regra do passo: <strong>sem pedido, sem custo</strong>.';
 });
 bZera.addEventListener('click',zera);
 zera();
})();

/* 🏭 A esteira: um push percorre os passos; um teste quebrado para tudo antes de publicar. */
(function(){
 const box=document.getElementById('esteira3d');if(!box)return;
 const PASSOS=[
  {e:'📥',t:'Baixa o código',d:'Uma máquina limpa do GitHub (o runner) nasce e baixa o repositório.'},
  {e:'🧪',t:'Roda os testes',d:'./mvnw test. É a integração contínua: toda mudança é testada, sempre.'},
  {e:'📦',t:'Gera o jar',d:'./mvnw package empacota o código que passou no teste.'},
  {e:'🔑',t:'Pega a chave no cofre',d:'Só agora os Secrets são entregues ao runner. Ninguém vê o valor, nem no log.'},
  {e:'🚀',t:'Publica na AWS',d:'serverless deploy executa a receita. É a entrega contínua.'}
 ];
 let pos=-1,versao=1,falhou=false,rodadas=0,ocupado=false;
 const bPush=botao('⬆️ git push','forte'),bProx=botao('▶ Próximo passo'),bZera=botao('↺ Recomeçar');
 const bug=el('input',{type:'checkbox'}),lBug=el('label',{className:'maq-check'},bug,' 🐛 este push tem um teste quebrado');
 const ctrl=el('div',{className:'maq-ctrl'},bPush,bProx,lBug,bZera);
 const cena=el('div',{className:'est-cena'}),pacote=cubo('pacote',el('span',null,'📦')),nuvem=el('div',{className:'est-nuvem'});
 const placas=PASSOS.map((p,i)=>{const pl=el('div',{className:'est-placa'},el('span',{className:'est-e'},p.e),el('span',{className:'est-t'},p.t));pl.style.setProperty('--i',i);cena.append(pl);return pl;});
 cena.append(cubo('correia'),pacote,nuvem);
 const lista=el('ol',{className:'est-lista'}),itens=PASSOS.map(p=>{const li=el('li',null,p.e+' '+p.t);lista.append(li);return li;});
 const noar=el('p',{className:'est-noar'}),fb=el('p',{className:'maq-fb'});fb.setAttribute('aria-live','polite');
 const palco=el('div',{className:'maq-palco est-palco'},cena);
 box.append(ctrl,palco,el('div',{className:'est-painel'},lista,noar),fb);
 function pinta(){
  pacote.style.setProperty('--pos',Math.max(pos,0));pacote.dataset.estado=pos<0?'fora':falhou?'falhou':pos>=PASSOS.length?'subiu':'andando';
  placas.forEach((pl,i)=>{pl.dataset.e=pos<0?'':i<pos?'ok':i===pos?(falhou?'erro':'agora'):(falhou?'pulou':'');});
  itens.forEach((li,i)=>{li.dataset.e=placas[i].dataset.e;});
  nuvem.textContent='☁️ no ar: v'+versao;nuvem.classList.toggle('nova',pos>=PASSOS.length);
  noar.innerHTML='No ar agora: <b>versão '+versao+'</b>'+(falhou?' (a anterior, funcionando)':'');
  // Em tela estreita o palco rola para o lado: mantém o pacote à vista.
  if(palco.scrollWidth>palco.clientWidth)palco.scrollTo({left:100+Math.max(pos,0)*120-palco.clientWidth/2,behavior:reduzido?'auto':'smooth'});
  bPush.disabled=ocupado||(pos>=0&&pos<PASSOS.length&&!falhou);bProx.disabled=ocupado||pos<0||pos>=PASSOS.length||falhou;bug.disabled=pos>=0&&pos<PASSOS.length&&!falhou;
 }
 bPush.addEventListener('click',()=>{pos=0;falhou=false;rodadas++;pinta();
  fb.innerHTML='<strong>Push '+rodadas+' recebido.</strong> '+PASSOS[0].d+' Antes de avançar, preveja: com um teste quebrado, até onde este pacote chega?';});
 bProx.addEventListener('click',async()=>{
  if(pos===1&&bug.checked){falhou=true;pinta();
   fb.innerHTML='<strong>❌ Teste vermelho: a esteira parou.</strong> Os passos seguintes nem rodaram: o jar não foi gerado, a chave não saiu do cofre e nada foi publicado. Os visitantes continuam na versão '+versao+'. Desmarque o 🐛 (você corrigiu o código) e dê push de novo.';return;}
  pos++;
  if(pos>=PASSOS.length){ocupado=true;pinta();await espera(700);versao++;ocupado=false;pinta();
   fb.innerHTML='<strong>✅ Publicado.</strong> A versão '+versao+' está no ar, e só porque passou por todos os passos, nesta ordem. Ninguém rodou deploy no notebook.';return;}
  pinta();fb.innerHTML='<strong>'+PASSOS[pos].e+' '+PASSOS[pos].t+'.</strong> '+PASSOS[pos].d;
 });
 bZera.addEventListener('click',()=>{pos=-1;versao=1;falhou=false;rodadas=0;bug.checked=false;pinta();fb.textContent='A versão 1 está no ar. Dê um push para mandar uma mudança pela esteira.';});
 pinta();fb.textContent='A versão 1 está no ar. Dê um push para mandar uma mudança pela esteira.';
})();
