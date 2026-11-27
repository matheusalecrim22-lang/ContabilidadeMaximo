// ====== CONFIGURAÇÃO ======
// "const" cria uma constante (valor que não muda). Fica no topo para ser fácil de achar e editar.
// Formato: código do país (55) + DDD + número, só dígitos. Ex: 5532999998888
const WHATSAPP = "5533991152883";

// ====== MENU MOBILE ======
// Pegamos os dois elementos do HTML pelos seus ids
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");

// "click" = quando o usuário clica no botão hambúrguer
menuBtn.addEventListener("click", () => {
  // classList.toggle: se a classe "aberto" existe, REMOVE; se não existe, ADICIONA.
  // Retorna true/false dizendo se a classe ficou. O CSS (.menu.aberto) mostra o menu.
  const aberto = menu.classList.toggle("aberto");
  menuBtn.setAttribute("aria-expanded", aberto); // atualiza a acessibilidade
});

// Fecha o menu ao clicar em algum link (senão ele ficaria aberto cobrindo a página)
// querySelectorAll("a") pega TODOS os links do menu; forEach repete o código para cada um
menu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    menu.classList.remove("aberto");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

// ====== ANO NO RODAPÉ ======
// new Date().getFullYear() devolve o ano atual (ex.: 2026). textContent troca o texto do elemento.
document.getElementById("ano").textContent = new Date().getFullYear();

// ====== CONTADORES ANIMADOS (seção Sobre) ======
// Função = bloco de código reutilizável. Esta recebe um elemento <strong> e anima de 0 até o alvo.
function animarContador(elemento) {
  const alvo = Number(elemento.dataset.alvo); // lê o atributo data-alvo do HTML (vem como texto, Number converte)
  const duracao = 1500;                       // duração da animação em milissegundos (1,5 s)
  const inicio = performance.now();           // marca o instante em que a animação começou

  function passo(agora) {
    // progresso vai de 0 a 1 conforme o tempo passa. Math.min garante que nunca passe de 1.
    const progresso = Math.min((agora - inicio) / duracao, 1);
    elemento.textContent = Math.floor(progresso * alvo); // Math.floor arredonda para baixo (sem casas decimais)
    if (progresso < 1) requestAnimationFrame(passo);     // ainda não terminou? agenda o próximo quadro
  }
  requestAnimationFrame(passo); // pede ao navegador para rodar "passo" no próximo quadro da tela (~60x por segundo)
}

// IntersectionObserver: "vigia" um elemento e avisa quando ele aparece na tela.
// Assim a contagem só começa quando o usuário chega na seção, e não lá no topo da página.
const observador = new IntersectionObserver((entradas, obs) => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) { // true quando o elemento está visível
      entrada.target.querySelectorAll("strong[data-alvo]").forEach(animarContador);
      obs.unobserve(entrada.target); // para de vigiar: a animação roda só uma vez
    }
  });
}, { threshold: 0.4 }); // dispara quando 40% do elemento estiver visível

const secaoSobre = document.querySelector(".numeros"); // querySelector pega o PRIMEIRO elemento com essa classe
if (secaoSobre) observador.observe(secaoSobre);        // "if" evita erro caso o elemento não exista

// ====== CHECKLIST DE DOCUMENTOS ======
// Objeto: guarda dados em pares "chave: valor". Cada chave (mei, empresa, irpf)
// é igual ao "value" das <option> do HTML. O valor é um array (lista) de textos.
const documentos = {
  mei: [
    "Documento de identidade (RG ou CNH)",
    "CPF",
    "Comprovante de residência",
    "Título de eleitor ou recibo da última declaração de IR",
    "Definição da atividade que será exercida",
    "Acesso à conta gov.br"
  ],
  empresa: [
    "Documentos pessoais dos sócios (RG/CNH e CPF)",
    "Comprovante de residência dos sócios",
    "Endereço da empresa",
    "Descrição das atividades (CNAE)",
    "Definição do capital social e divisão entre sócios",
    "Sugestões de nome empresarial"
  ],
  irpf: [
    "CPF e dados pessoais",
    "Declaração do ano anterior",
    "Informes de rendimentos (empregador, bancos, INSS)",
    "Comprovantes de despesas médicas e de educação",
    "Dados de dependentes",
    "Documentos de bens e dívidas (imóveis, veículos, financiamentos)"
  ]
};

// Pegando os elementos que vamos manipular
const seletor = document.getElementById("tipoServico");
const areaChecklist = document.getElementById("areaChecklist");
const listaDocs = document.getElementById("listaDocs");
const barra = document.getElementById("barra");
const textoProgresso = document.getElementById("textoProgresso");

// Recalcula a barra e o texto de progresso. Chamada toda vez que algo muda.
function atualizarProgresso() {
  const caixas = listaDocs.querySelectorAll("input");                 // todos os checkboxes
  const marcadas = listaDocs.querySelectorAll("input:checked").length; // só os marcados (.length = quantidade)
  // Regra de três: (marcadas / total) * 100 = porcentagem. Se não há caixas, usa 0 (evita dividir por zero).
  const porcentagem = caixas.length ? (marcadas / caixas.length) * 100 : 0;

  barra.style.width = porcentagem + "%"; // .style muda o CSS direto; o "transition" do CSS anima

  // Operador ternário: condição ? valorSeVerdadeiro : valorSeFalso
  // Template string (crase `...`): permite colocar variáveis no texto com ${...}
  textoProgresso.textContent = marcadas === caixas.length && caixas.length > 0
    ? "Tudo pronto! Você já pode entrar em contato. ✅"
    : `${marcadas} de ${caixas.length} itens reunidos`;
}

// Evento "change": dispara quando a pessoa escolhe outra opção no <select>
seletor.addEventListener("change", () => {
  const tipo = seletor.value;  // valor da opção escolhida: "mei", "empresa", "irpf" ou ""
  listaDocs.innerHTML = "";    // limpa a lista antiga antes de montar a nova

  if (!tipo) {                 // se escolheu "Selecione..." (vazio), esconde a área e para
    areaChecklist.hidden = true;
    return;                    // return encerra a função aqui
  }

  // documentos[tipo] acessa a lista certa. forEach repete para cada documento (doc) com seu índice (i).
  documentos[tipo].forEach((doc, i) => {
    const li = document.createElement("li");  // cria um <li> novo (ainda solto, fora da página)
    const id = `doc-${tipo}-${i}`;            // id único para ligar label e checkbox (ex.: doc-mei-0)
    li.innerHTML = `<label for="${id}"><input type="checkbox" id="${id}"> ${doc}</label>`;

    // Escuta quando ESTE checkbox é marcado/desmarcado
    li.querySelector("input").addEventListener("change", (e) => {
      li.classList.toggle("feito", e.target.checked); // e.target = o checkbox. Marcado -> adiciona "feito" (riscado)
      atualizarProgresso();
    });

    listaDocs.appendChild(li); // agora sim coloca o <li> dentro da lista na página
  });

  areaChecklist.hidden = false; // mostra a área que estava escondida
  atualizarProgresso();         // zera a barra para a nova lista
});

// ====== FAQ (acordeão) ======
// Acordeão = só um item aberto por vez.
document.querySelectorAll(".faq-pergunta").forEach(botao => {
  botao.addEventListener("click", () => {
    const resposta = botao.nextElementSibling; // o elemento logo DEPOIS do botão no HTML (a div da resposta)
    const estaAberto = botao.getAttribute("aria-expanded") === "true"; // === compara valor e tipo

    // 1º fecha TODOS os itens...
    document.querySelectorAll(".faq-pergunta").forEach(b => {
      b.setAttribute("aria-expanded", "false");
      b.nextElementSibling.style.maxHeight = null; // null remove o estilo e volta ao CSS (altura 0)
    });

    // 2º ...e abre só o clicado (se ele já estava aberto, fica fechado: comportamento de "alternar")
    if (!estaAberto) {  // "!" = negação
      botao.setAttribute("aria-expanded", "true");
      resposta.style.maxHeight = resposta.scrollHeight + "px";
      // scrollHeight = altura real do conteúdo, mesmo escondido. Define até onde a animação deve crescer.
    }
  });
});

// ====== MÁSCARA DE TELEFONE ======
// Formata enquanto a pessoa digita: 32999998888 -> (32) 99999-8888
const campoTelefone = document.getElementById("telefone");

campoTelefone.addEventListener("input", () => { // "input" dispara a cada letra digitada
  // .replace(/\D/g, "") remove tudo que NÃO é dígito (\D = não-dígito, g = em todo o texto)
  // .slice(0, 11) mantém no máximo 11 dígitos
  let n = campoTelefone.value.replace(/\D/g, "").slice(0, 11);

  // Regex (expressões regulares) com grupos () que são reorganizados em $1, $2, $3.
  if (n.length > 10) {
    n = n.replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3"); // celular: (DD) 9XXXX-XXXX
  } else if (n.length > 6) {
    n = n.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3"); // fixo / ainda digitando
  } else if (n.length > 2) {
    n = n.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  } else if (n.length > 0) {
    n = n.replace(/^(\d*)/, "($1");
  }
  campoTelefone.value = n; // devolve o texto formatado ao campo
});

// ====== FORMULÁRIO DE CONTATO ======
const form = document.getElementById("formContato");
const retorno = document.getElementById("retorno");

// Mostra ou limpa a mensagem de erro de um campo.
// Parâmetros: id do campo, id do <small> de erro, e a mensagem ("" = sem erro).
function mostrarErro(idCampo, idErro, mensagem) {
  const campo = document.getElementById(idCampo);
  document.getElementById(idErro).textContent = mensagem;
  // closest(".campo") sobe na árvore até achar a div pai com a classe "campo"
  // toggle com 2º parâmetro: adiciona "invalido" se mensagem não é vazia, remove se é vazia
  campo.closest(".campo").classList.toggle("invalido", mensagem !== "");
  return mensagem === ""; // devolve true se o campo está OK, false se tem erro
}

// Valida todos os campos. Retorna true só se TODOS estiverem corretos.
function validar() {
  // .trim() remove espaços do começo e do fim (evita "   " passar como nome)
  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const telefone = document.getElementById("telefone").value.replace(/\D/g, ""); // só os dígitos
  const mensagem = document.getElementById("mensagem").value.trim();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // padrão: texto + @ + texto + . + texto, sem espaços

  // Cada validação usa o ternário: se tem problema -> mensagem de erro; senão -> "" (sem erro)
  const okNome = mostrarErro("nome", "erroNome",
    nome.length < 3 ? "Digite seu nome completo." : "");
  const okEmail = mostrarErro("email", "erroEmail",
    !regexEmail.test(email) ? "Digite um e-mail válido." : ""); // .test() verifica se o texto bate com o padrão
  const okTel = mostrarErro("telefone", "erroTelefone",
    telefone.length < 10 ? "Digite um telefone com DDD." : "");
  const okMsg = mostrarErro("mensagem", "erroMensagem",
    mensagem.length < 10 ? "Escreva uma mensagem com pelo menos 10 caracteres." : "");

  // Guardamos cada resultado em uma variável (em vez de retornar direto) para que
  // TODOS os erros apareçam de uma vez, e não só o primeiro.
  return okNome && okEmail && okTel && okMsg; // && = "e": só true se todos forem true
}

// Evento "submit": quando o formulário é enviado (clique no botão ou Enter)
form.addEventListener("submit", (e) => {
  e.preventDefault(); // impede o comportamento padrão (recarregar a página)
  retorno.textContent = "";

  if (!validar()) return; // se algo está errado, para aqui e os erros ficam na tela

  // Monta o texto da mensagem. "\n" = quebra de linha.
  const texto =
    `Olá! Meu nome é ${document.getElementById("nome").value.trim()}.\n` +
    `Assunto: ${document.getElementById("assunto").value}\n` +
    `E-mail: ${document.getElementById("email").value.trim()}\n` +
    `Telefone: ${document.getElementById("telefone").value}\n\n` +
    `${document.getElementById("mensagem").value.trim()}`;

  // wa.me é o link oficial do WhatsApp. encodeURIComponent converte espaços e acentos
  // para um formato seguro de colocar em endereço de internet (ex.: espaço vira %20).
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank"); // abre em uma nova aba

  retorno.textContent = "Abrindo o WhatsApp com a sua mensagem...";
  form.reset(); // limpa o formulário
});
