// ===== Utils =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const shuffle = (arr) => arr.map(v => [Math.random(), v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);

let canAdvance = false;
let audioCtx = null;
function playBuzzer(){
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "square";
    o.frequency.value = 120;
    g.gain.setValueAtTime(0.001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime+0.6);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime+0.65);
  }catch(e){}
}
function showLoseOverlay(){ $("#loseOverlay")?.classList.remove("hidden"); playBuzzer(); }
function hideLoseOverlay(){ $("#loseOverlay")?.classList.add("hidden"); }

// ===== Banco de Perguntas =====
const POOL = [
  {q:"O que significa a sigla CIA na segurança da informação?", a:["Confidencialidade, Integridade e Disponibilidade","Criptografia, Internet e Autenticação","Controle, Isolamento e Auditoria","Confiança, Integridade e Acesso"], c:0},
  {q:"Qual é a principal diferença entre autenticação e autorização?", a:["Autenticação verifica quem você é; autorização define o que você pode fazer","Autenticação define permissões; autorização verifica identidade","Ambas significam a mesma coisa","Autorização é sempre anterior à autenticação"], c:0},
  {q:"O que é hashing?", a:["Transformar dados em um valor fixo irreversível","Criptografar dados com uma chave simétrica","Compactar arquivos para economizar espaço","Converter texto em binário"], c:0},
  {q:"Para que serve o 'sal' (salt) em senhas?", a:["Adicionar entropia única antes do hash para evitar ataques de rainbow table","Aumentar o tamanho da senha digitada","Criptografar a senha com AES","Permitir recuperar a senha original"], c:0},
  {q:"Qual ataque injeta código malicioso em campos de entrada para manipular consultas ao banco?", a:["SQL Injection","Cross-Site Scripting (XSS)","CSRF","Phishing"], c:0},
  {q:"Qual ataque executa scripts no navegador da vítima por meio de conteúdo não sanitizado?", a:["XSS","CSRF","DNS Spoofing","Keylogger"], c:0},
  {q:"CSRF tem como principal objetivo:", a:["Forçar ações não intencionais em um site onde o usuário está autenticado","Roubar cookies por script injetado","Derrubar um servidor via tráfego excessivo","Capturar credenciais por e-mail falso"], c:0},
  {q:"'Princípio do menor privilégio' significa:", a:["Conceder apenas as permissões mínimas necessárias para a tarefa","Dar privilégios totais e revogar depois","Permitir acesso amplo mas monitorado","Delegar privilégios ao usuário mais antigo"], c:0},
  {q:"HTTPS utiliza qual protocolo para confidencialidade?", a:["TLS","SSH","IPSec","FTP"], c:0},
  {q:"Assinale a opção que descreve melhor 2FA:", a:["Verificação por dois fatores independentes (ex: senha + token)","Uso de duas senhas diferentes","Dois usuários logando juntos","Dois navegadores ao mesmo tempo"], c:0},
  {q:"Criptografia simétrica é caracterizada por:", a:["Mesma chave para cifrar e decifrar","Uso de par de chaves pública/privada","Não usa chaves","Somente para arquivos muito grandes"], c:0},
  {q:"Assíncrona (chave pública) é caracterizada por:", a:["Par de chaves: pública para cifrar/validar e privada para decifrar/assinar","Mesma chave em ambos os sentidos","Não provê autenticação","Substitui hashing"], c:0},
  {q:"Firewall é melhor descrito como:", a:["Filtro de tráfego entre redes, aplicando regras","Sistema de backup","Antivírus interno do SO","Balanceador de carga"], c:0},
  {q:"LGPD no Brasil trata de:", a:["Proteção de dados pessoais e direitos dos titulares","Licenças de software livre","Padrões de redes sem fio","Exclusivamente crimes cibernéticos"], c:0},
  {q:"Qual prática fortalece senhas?", a:["Tamanho maior + aleatoriedade + gerenciador de senhas","Reutilização em vários sites","Somente caracteres especiais","Anotar em post-it"], c:0},
  {q:"Backup 3-2-1 significa:", a:["3 cópias, 2 mídias diferentes, 1 fora do local","3 cópias diárias, 2 em nuvem, 1 em fita","3 cópias semanais, 2 offsite, 1 online","3 versões, 2 em zip, 1 em pendrive"], c:0},
  {q:"'Segurança por obscuridade' é:", a:["Insuficiente sozinha; deve ser complementar","A melhor estratégia","Igual a criptografia forte","Obrigatória pela LGPD"], c:0},
  {q:"Qual item NÃO é do OWASP Top 10 típico?", a:["Interface por voz","Injeção","Quebra de autenticação","Exposição de dados sensíveis"], c:0},
  {q:"'Defesa em profundidade' significa:", a:["Várias camadas de controles sobrepostos","Apenas um firewall forte","Segurança só no código","Criptografia apenas no banco"], c:0},
  {q:"'Hardening' envolve:", a:["Reduzir superfície de ataque (desabilitar serviços, aplicar patches)","Aumentar permissões para agilizar","Instalar muitos programas","Usar senha padrão"], c:0},
  {q:"Qual é um exemplo de engenharia social?", a:["Phishing por e-mail falso induzindo clique","Ataque DDoS por botnet","Escaneamento de portas","Injeção de dependência"], c:0},
  {q:"'Least surprise' (surpresa mínima) em UX/Segurança ajuda a:", a:["Evitar ações perigosas não intencionais","Aumentar complexidade do sistema","Eliminar logs","Desabilitar avisos"], c:0},
  {q:"Logs seguros devem:", a:["Evitar segredos, registrar eventos relevantes e ter integridade","Conter senhas para auditoria","Nunca serem rotacionados","Serem públicos a todos"], c:0},
  {q:"Proteção 'em trânsito' refere-se a:", a:["Criptografia de dados durante a comunicação","Criptografia só quando armazenado","Apenas backup offsite","Ofuscação de código"], c:0},
  {q:"Proteção 'em repouso' refere-se a:", a:["Criptografar dados no disco/armazenamento","Criptografia só durante a rede","Anti-phishing","Anti-spam"], c:0},
  {q:"Política de atualização segura inclui:", a:["Aplicar patches com testes e janela de manutenção","Nunca atualizar","Atualizar direto em produção sem rollback","Desligar backups antes de atualizar"], c:0},
  {q:"Qual técnica ajuda contra XSS?", a:["Escapar/validar saídas e usar CSP","Armazenar senhas em texto plano","Desabilitar HTTPS","Permitir inline script sem controle"], c:0},
  {q:"Qual a melhor forma de armazenar senhas de usuários?", a:["Hash forte com salt (ex: bcrypt/Argon2)","Criptografia reversível AES","Texto plano","Base64"], c:0},
  {q:"MFA é superior a senha única porque:", a:["Adiciona camadas independentes contra roubo de credenciais","É mais rápida sempre","Evita qualquer phishing","Dispensa políticas de senha"], c:0},
  {q:"Proteções contra SQLi incluem:", a:["Query parametrizada/prepared statements","Concatenar strings","Desabilitar o banco","Somente firewall"], c:0},
];

// ===== Embaralhar alternativas de cada questão =====
function shuffleQuestion(original){
  const idxs = [0,1,2,3];
  const order = shuffle(idxs);               // ordem aleatória 0..3
  const answers = order.map(i => original.a[i]);
  const newC = order.indexOf(original.c);    // nova posição da correta
  return { q: original.q, a: answers, c: newC };
}

// ===== Baralho (sem repetição até esgotar o POOL) =====
let questionDeck = []; // objetos brutos do POOL
let deckPtr = 0;

function resetDeck(){
  questionDeck = shuffle(POOL.slice()); // copia + embaralha
  deckPtr = 0;
}

// Retorna 1 questão do baralho com alternativas embaralhadas
function drawOne(){
  if (questionDeck.length === 0 || deckPtr >= questionDeck.length){
    resetDeck(); // esgotou -> reinicia
  }
  const base = questionDeck[deckPtr++];
  return shuffleQuestion(base);
}

// Retorna N questões do baralho (todas com alternativas embaralhadas)
function drawMany(n){
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(drawOne());
  return arr;
}

// ===== Estado =====
let game = {
  all: [],
  steps: 10,
  index: 0,
  skipCards: 2,
  usedCartas: false,
  selectedIndex: null,
  answered: false,
  studentsAll: [],
  unisSelected: [],
  remaining: [],          // não usado no fluxo de baralho; mantido por compatibilidade
  votes: {A:0,B:0,C:0,D:0},
  usedUniversitarios: false
};

// ===== UI =====
function renderQuestion() {
  hideLoseOverlay();
  canAdvance = false;
  const curr = game.all[game.index];
  $("#pergunta").textContent = curr.q;
  const container = $("#opcoes");
  container.innerHTML = "";
  const letters = ["A","B","C","D"];
  curr.a.forEach((txt, i)=>{
    const btn = document.createElement("button");
    btn.className = "option";
    btn.innerHTML = `<strong>${letters[i]}.</strong> ${txt}`;
    btn.addEventListener("click", ()=> selectOption(i));
    container.appendChild(btn);
  });
  $("#universitariosBox")?.classList.add("hidden");
  $("#btnReiniciar")?.classList.add("hidden");
  $("#btnConfirmar").disabled = true;
  game.selectedIndex = null;
  game.answered = false;
  $("#stepNow").textContent = game.index+1;
  $("#stepTotal").textContent = game.steps;
}

function selectOption(i){
  if(game.answered) return;
  game.selectedIndex = i;
  $$("#opcoes .option").forEach((b,idx)=>{
    b.classList.toggle("chosen", idx===i);
  });
  $("#btnConfirmar").disabled = false;
}

function confirmAnswer(){
  if(game.selectedIndex===null || game.answered) return;
  game.answered = true;
  const curr = game.all[game.index];
  const options = $$("#opcoes .option");
  options.forEach((b,idx)=>{
    b.classList.add(idx===curr.c ? "correct":"wrong");
    if(idx!==curr.c) b.classList.add("disabled");
  });
  options[game.selectedIndex].classList.add("chosen");

  if(game.selectedIndex===curr.c){
    canAdvance = true;
  } else {
    canAdvance = false;
    $("#btnReiniciar")?.classList.remove("hidden");
    showLoseOverlay();
  }
}

function nextQuestion(){
  if(!canAdvance) return;
  game.index++;
  if(game.index>=game.all.length){
    hideLoseOverlay();
    $("#pergunta").textContent = "Parabéns! Você concluiu o jogo! 🏆";
    $("#opcoes").innerHTML = "";
    $("#btnConfirmar").disabled = true;
    return;
  }
  renderQuestion();
}

function reiniciar(){
  hideLoseOverlay();
  $("#setup")?.classList.remove("hidden");
  $("#game")?.classList.add("hidden");
}

// ===== UI Ajudas =====
function setBtnDepleted(btn, depleted, tip){
  if(!btn) return;
  if(depleted){
    btn.classList.add("depleted");
    btn.setAttribute("aria-disabled","true");
    btn.disabled = true;
    if(tip) btn.title = tip;
  } else {
    btn.classList.remove("depleted");
    btn.removeAttribute("aria-disabled");
    btn.disabled = false;
  }
}
function updateLifelinesUI(){
  setBtnDepleted($("#btnPular"), game.skipCards<=0, "Sem pulos restantes");
  setBtnDepleted($("#btnCartas"), !!game.usedCartas, "Cartas já utilizada");
  const uniDisabled = !(game.unisSelected && game.unisSelected.length) || game.usedUniversitarios;
  setBtnDepleted($("#btnUniversitarios"), uniDisabled, uniDisabled ? "Universitários indisponível" : "");
}

// ===== Start =====
function _startImpl(){
  const qtdPerg = Math.min(parseInt($("#qtdPerguntas").value||"10",10), POOL.length);
  const qtdPulos = Math.max(0, parseInt($("#qtdCartasPular").value||"0",10));
  const qtdUnis = Math.max(0, parseInt($("#qtdUniversitarios").value||"0",10));
  const alunosRaw = $("#alunos").value.trim();
  const students = alunosRaw ? alunosRaw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean) : [];

  game.steps = qtdPerg;
  game.index = 0;
  game.skipCards = qtdPulos;
  game.usedCartas = false;
  game.usedUniversitarios = false;
  game.studentsAll = students;

  const qtdUnisClamp = Math.min(qtdUnis, students.length);
  game.unisSelected = qtdUnisClamp > 0 ? shuffle(students).slice(0, qtdUnisClamp) : [];

  $("#pularesRestantes").textContent = String(game.skipCards);
  $("#unisSorteados").textContent = game.unisSelected.length ? ("Universitários: " + game.unisSelected.join(", ")) : "Universitários: (nenhum selecionado)";

  // ===== monta o conjunto de questões a partir do baralho, sem repetição =====
  if (questionDeck.length === 0) resetDeck();
  game.all = drawMany(qtdPerg);

  game.remaining = []; // legado não utilizado
  game.votes = {A:0,B:0,C:0,D:0};

  renderQuestion();
  $("#setup")?.classList.add("hidden");
  $("#game")?.classList.remove("hidden");
  updateLifelinesUI();
}
window.start = _startImpl;

// ===== Pular =====
function usePular(){
  if (game.skipCards <= 0) return;
  game.skipCards--;
  $("#pularesRestantes").textContent = String(game.skipCards);

  // troca a questão atual por outra vinda do baralho (sem repetição)
  const nova = drawOne();
  game.all[game.index] = nova;

  renderQuestion();
  updateLifelinesUI();
}

// ===== Cartas =====
function useCartas(){
  if(game.usedCartas || game.answered) return;
  openModal(renderCartas());
}
function renderCartas(){
  const container = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = "Escolha uma carta";
  const grid = document.createElement("div");
  grid.className = "cartas-grid";
  const efeitos = shuffle(["descarta1","descarta2","nada","nada"]);
  efeitos.forEach((ef, idx)=>{
    const c = document.createElement("button");
    c.className = "carta";
    c.textContent = "Carta " + (idx+1);
    c.addEventListener("click", ()=>{
      c.classList.add("revelada");
      if(ef==="descarta1"){
        c.textContent = "Descarta 1 opção ❌";
        descartarOpcoes(1);
      } else if(ef==="descarta2"){
        c.textContent = "Descarta 2 opções ❌❌";
        descartarOpcoes(2);
      } else {
        c.textContent = "Em branco — não faz nada";
      }
      game.usedCartas = true;
      updateLifelinesUI();
      setTimeout(closeModal, 700);
    });
    grid.appendChild(c);
  });
  container.appendChild(title);
  container.appendChild(grid);
  return container;
}
function descartarOpcoes(qtd){
  const curr = game.all[game.index];
  const options = $$("#opcoes .option");
  const ativasErradas = [0,1,2,3].filter(i=>i!==curr.c && !options[i].classList.contains("disabled"));
  shuffle(ativasErradas).slice(0,qtd).forEach(i=>{
    options[i].classList.add("disabled");
    options[i].style.opacity = .45;
  });
}

// ===== Universitários (consulta + votos, uma vez por jogo) =====
function useUniversitarios(){
  if(game.usedUniversitarios) return;
  const content = document.createElement("div");
  const h3 = document.createElement("h3");
  h3.textContent = "Universitários";
  content.appendChild(h3);

  const info = document.createElement("p");
  info.textContent = "Consulte os universitários sorteados e anote rapidamente os votos em A/B/C/D. A marcação da alternativa é feita manualmente na tela do jogo.";
  content.appendChild(info);

  const lista = document.createElement("div");
  lista.style.display = "grid";
  lista.style.gap = "6px";

  if(game.unisSelected.length === 0){
    const p = document.createElement("p");
    p.textContent = "Nenhum universitário foi selecionado. Adicione nomes e quantidade na tela inicial.";
    lista.appendChild(p);
  } else {
    game.unisSelected.forEach((nome, i)=>{
      const row = document.createElement("div");
      row.textContent = (i+1) + ") " + nome;
      lista.appendChild(row);
    });
  }
  content.appendChild(lista);

  const votosBox = document.createElement("div");
  votosBox.style.marginTop = "12px";
  const votosTitle = document.createElement("strong");
  votosTitle.textContent = "Votação (anote os votos):";
  votosBox.appendChild(votosTitle);

  const grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "repeat(4, minmax(90px, 1fr))";
  grid.style.gap = "8px";
  grid.style.marginTop = "8px";

  const letras = ["A","B","C","D"];
  const makeCard = (L)=>{
    const wrap = document.createElement("div");
    wrap.style.background = "var(--panel)";
    wrap.style.border = "2px solid var(--muted)";
    wrap.style.borderRadius = "10px";
    wrap.style.padding = "8px";
    wrap.style.textAlign = "center";

    const label = document.createElement("div");
    label.style.fontWeight = "800";
    label.style.marginBottom = "6px";
    label.textContent = L;
    wrap.appendChild(label);

    const count = document.createElement("div");
    count.style.fontSize = "1.2rem";
    count.style.fontWeight = "800";
    count.style.margin = "6px 0";
    count.textContent = String(game.votes[L]);
    wrap.appendChild(count);

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.gap = "6px";
    row.style.justifyContent = "center";

    const btnMinus = document.createElement("button");
    btnMinus.className = "secondary";
    btnMinus.textContent = "−1";
    btnMinus.addEventListener("click", ()=>{
      game.votes[L] = Math.max(0, (game.votes[L]||0) - 1);
      count.textContent = String(game.votes[L]);
    });

    const btnPlus = document.createElement("button");
    btnPlus.className = "primary";
    btnPlus.textContent = "+1";
    btnPlus.addEventListener("click", ()=>{
      game.votes[L] = (game.votes[L]||0) + 1;
      count.textContent = String(game.votes[L]);
    });

    row.appendChild(btnMinus);
    row.appendChild(btnPlus);
    wrap.appendChild(row);

    return wrap;
  };

  letras.forEach(L=> grid.appendChild(makeCard(L)));
  votosBox.appendChild(grid);

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.justifyContent = "space-between";
  actions.style.gap = "8px";
  actions.style.marginTop = "12px";

  const limpar = document.createElement("button");
  limpar.className = "secondary";
  limpar.textContent = "Limpar votos";
  limpar.addEventListener("click", ()=>{
    game.votes = {A:0,B:0,C:0,D:0};
    grid.querySelectorAll("div").forEach(w=>{
      const val = w.querySelector("div:nth-child(2)");
      if(val) val.textContent = "0";
    });
  });

  const ok = document.createElement("button");
  ok.className = "primary";
  ok.textContent = "OK";
  ok.addEventListener("click", ()=>{
    closeModal();
    game.usedUniversitarios = true;
    updateLifelinesUI();
  });

  actions.appendChild(limpar);
  actions.appendChild(ok);

  content.appendChild(votosBox);
  content.appendChild(actions);

  openModal(content);
}

// ===== Modal helpers =====
function openModal(node){
  const content = $("#modalContent");
  if(!content) return;
  content.innerHTML = "";
  content.appendChild(node);
  $("#modalBackdrop")?.classList.remove("hidden");
}
function closeModal(){ $("#modalBackdrop")?.classList.add("hidden"); }

// ===== Tema & Tela Cheia =====
function toggleTheme(){
  const isLight = document.documentElement.classList.toggle("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
}
function applyTheme(){
  const t = localStorage.getItem("theme");
  if(t==="light") document.documentElement.classList.add("light");
}
function toggleFullscreen(){
  const el = document.documentElement;
  if(!document.fullscreenElement){
    el.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

// ===== Eventos =====
document.addEventListener("DOMContentLoaded", ()=>{
  $("#btnConfirmar")?.addEventListener("click", confirmAnswer);
  $("#btnProxima")?.addEventListener("click", nextQuestion);
  $("#btnReiniciar")?.addEventListener("click", reiniciar);
  $("#btnPular")?.addEventListener("click", usePular);
  $("#btnCartas")?.addEventListener("click", useCartas);
  $("#btnUniversitarios")?.addEventListener("click", useUniversitarios);
  $("#themeToggle")?.addEventListener("click", toggleTheme);
  $("#fullscreenBtn")?.addEventListener("click", toggleFullscreen);
  updateLifelinesUI();
  applyTheme();
});
