
function inicializarSeletorDeNome() {
  const opcoesEscritorio = [
    { nome: "Canto Barbosa", sigla: "CB" },
    { nome: "Gerda Almeida", sigla: "GA" }
  ];

  const botoesPrevia = document.querySelectorAll(".barra-previa button");
  const elementosNome = document.querySelectorAll(".nome-escritorio");
  const elementoSigla = document.querySelector(".sigla-escritorio");

  function atualizarMarca(indice) {
    const selecionado = opcoesEscritorio[indice];
    if (!selecionado) return;

    elementosNome.forEach((el) => {
      el.textContent = selecionado.nome;
    });

    if (elementoSigla) {
      elementoSigla.textContent = selecionado.sigla;
    }

    document.title = `${selecionado.nome} advogados associados · Processos parados na prefeitura`;

    botoesPrevia.forEach((botao, idx) => {
      botao.setAttribute("aria-pressed", idx === indice ? "true" : "false");
    });
  }

  botoesPrevia.forEach((botao) => {
    botao.addEventListener("click", () => {
      const indice = Number(botao.dataset.indiceNome);
      atualizarMarca(indice);
    });
  });
}


function inicializarChat() {
 
  const NUMERO_WHATSAPP = "5500000000000";
  const AREAS_ATENDIMENTO = [
    "Processo parado na prefeitura",
    "Usucapião",
    "Inventário",
    "Direito de família",
    "Outro assunto"
  ];

  const botaoAbrirChat = document.getElementById("btn-abrir-chat");
  const janelaChat = document.getElementById("janela-chat");
  const historicoChat = document.getElementById("chat-historico");
  const areaControles = document.getElementById("chat-controles");

  const dadosCliente = {};
  let chatIniciado = false;

  function adicionarMensagem(texto, ehUsuario = false) {
    const balao = document.createElement("div");
    balao.className = ehUsuario ? "mensagem usuario" : "mensagem";
    balao.textContent = texto;
    historicoChat.appendChild(balao);
    historicoChat.scrollTop = historicoChat.scrollHeight;
  }

  function exibirOpcoes(listaOpcoes, aoSelecionar) {
    areaControles.innerHTML = "";

    listaOpcoes.forEach((opcao) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.textContent = opcao;
      botao.addEventListener("click", () => {
        adicionarMensagem(opcao, true);
        aoSelecionar(opcao);
      });
      areaControles.appendChild(botao);
    });
  }

  function solicitarTexto(placeholder, aoEnviar, permitirPular = false) {
    areaControles.innerHTML = "";

    const campoTexto = document.createElement("input");
    campoTexto.type = "text";
    campoTexto.maxLength = 300;
    campoTexto.setAttribute("aria-label", placeholder);
    campoTexto.placeholder = placeholder;

    const botaoEnviar = document.createElement("button");
    botaoEnviar.type = "button";
    botaoEnviar.textContent = "Enviar";

    function confirmarResposta(valor) {
      adicionarMensagem(valor, true);
      aoEnviar(valor);
    }

    botaoEnviar.addEventListener("click", () => {
      const valor = campoTexto.value.trim();
      if (valor) confirmarResposta(valor);
    });

    campoTexto.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") {
        const valor = campoTexto.value.trim();
        if (valor) confirmarResposta(valor);
      }
    });

    areaControles.appendChild(campoTexto);
    areaControles.appendChild(botaoEnviar);

    if (permitirPular) {
      const botaoPular = document.createElement("button");
      botaoPular.type = "button";
      botaoPular.textContent = "Não sei";
      botaoPular.addEventListener("click", () => confirmarResposta("Não sei"));
      areaControles.appendChild(botaoPular);
    }

    campoTexto.focus();
  }

  function iniciarFluxoPerguntas() {
    adicionarMensagem(
      "Olá! Sou o assistente virtual do escritório. Faço 4 perguntas rápidas para que a advogada receba o seu caso já organizado. Por favor, não envie documentos nem dados sensíveis por aqui."
    );
    adicionarMensagem("Sobre o que você quer falar?");

    exibirOpcoes(AREAS_ATENDIMENTO, (areaEscolhida) => {
      dadosCliente.assunto = areaEscolhida;
      adicionarMensagem("Qual é o seu nome?");

      solicitarTexto("Seu nome", (nome) => {
        dadosCliente.nome = nome;
        adicionarMensagem("Se houver, qual o número do processo, ou o órgão e a cidade?");

        solicitarTexto(
          "Número, órgão ou cidade",
          (referencia) => {
            dadosCliente.referencia = referencia;
            adicionarMensagem("Conte em uma ou duas frases o que está acontecendo.");

            solicitarTexto("Resumo do caso", (resumo) => {
              dadosCliente.resumo = resumo;
              finalizarAtendimento();
            });
          },
          true
        );
      });
    });
  }

  function finalizarAtendimento() {
    const mensagemFormatada = `Olá! Meu nome é ${dadosCliente.nome}. Assunto: ${dadosCliente.assunto}. Processo/órgão/cidade: ${dadosCliente.referencia}. Resumo: ${dadosCliente.resumo}`;

    adicionarMensagem(
      `Obrigado, ${dadosCliente.nome}! Toque abaixo para enviar este resumo pelo WhatsApp e uma advogada responde por lá. Este contato não é aconselhamento jurídico nem cria relação de advogado e cliente.`
    );

    areaControles.innerHTML = "";
    const linkWhatsApp = document.createElement("a");
    linkWhatsApp.className = "botao-whatsapp";
    linkWhatsApp.textContent = "Enviar pelo WhatsApp";

    if (/^5500/.test(NUMERO_WHATSAPP)) {
      linkWhatsApp.href = "#contato";
      adicionarMensagem("[Protótipo: número de WhatsApp ainda não configurado.]");
    } else {
      linkWhatsApp.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagemFormatada)}`;
      linkWhatsApp.target = "_blank";
      linkWhatsApp.rel = "noopener noreferrer";
    }

    areaControles.appendChild(linkWhatsApp);
  }

  function alternarVisibilidadeChat(abrir) {
    janelaChat.classList.toggle("aberto", abrir);
    botaoAbrirChat.setAttribute("aria-expanded", abrir ? "true" : "false");

    if (abrir && !chatIniciado) {
      chatIniciado = true;
      iniciarFluxoPerguntas();
    }
  }

  botaoAbrirChat.addEventListener("click", () => {
    const estaAberto = janelaChat.classList.contains("aberto");
    alternarVisibilidadeChat(!estaAberto);
  });

  document.querySelectorAll("[data-abrir-chat]").forEach((gatilho) => {
    gatilho.addEventListener("click", (evento) => {
      evento.preventDefault();
      alternarVisibilidadeChat(true);
    });
  });
}

// Inicializa os módulos assim que o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  inicializarSeletorDeNome();
  inicializarChat();
});