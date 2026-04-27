// navegacao-status.js
// Gerencia estado, abas, contadores e orquestra a renderização das rifas.

let estadoAtual = "ativa";
let offsetAtual = 0;
const limite = 4;

// Elementos DOM
let tabs = [];
let contadorAtivas, contadorAdiadas, contadorCanceladas, contadorConcluidas;
let tituloTexto, botaoCriar, btnCarregarMais;

// Referências para o módulo de renderização
let renderRifas = null;

function atualizarContadores(dados) {
  if (contadorAtivas) contadorAtivas.textContent = dados.ativa ?? 0;
  if (contadorAdiadas) contadorAdiadas.textContent = dados.adiada ?? 0;
  if (contadorCanceladas) contadorCanceladas.textContent = dados.cancelada ?? 0;
  if (contadorConcluidas) contadorConcluidas.textContent = dados.concluida ?? 0;
}

async function carregarStatus() {
  const isDemo = localStorage.getItem('isDemo') === 'true';

  if (isDemo) {
    if (window.rifasDemo) {
      try {
        const dados = await window.rifasDemo.carregarStatus();
        atualizarContadores(dados);
      } catch (err) {
        console.error('Erro em carregarStatus (demo):', err);
      }
    } else {
      atualizarContadores({ ativa: 0, adiada: 0, cancelada: 0, concluida: 0 });
    }

    return;
  }

  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Token não encontrado");

    const response = await fetch("../../back-end/api/raffle.php", {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      mode: 'cors',
      body: JSON.stringify({
        action: "status"
      })
    });

    const dados = await response.json();
    atualizarContadores(dados);
  } catch (err) {
    console.error('Erro em carregarStatus:', err);
  }
}

async function carregarRifas(offset) {
  if (!renderRifas) {
    return { sucesso: false, vazio: true, quantidade: 0 };
  }

  return await renderRifas.renderizarRifas(estadoAtual, offset, limite);
}

async function carregarMaisRifas() {
  if (!renderRifas) return;

  const novoOffset = offsetAtual + limite;
  const resultado = await carregarRifas(novoOffset);

  if (resultado?.sucesso) {
    offsetAtual = novoOffset;
  }
}

function trocarStatus(status, texto) {
  estadoAtual = status;
  offsetAtual = 0;

  if (tituloTexto) tituloTexto.textContent = texto;
  if (botaoCriar) {
    botaoCriar.style.display = (status === "ativa") ? "inline-flex" : "none";
  }

  if (renderRifas) {
    renderRifas.limparLista();
    carregarRifas(0);
  } else {
    setTimeout(() => trocarStatus(status, texto), 50);
  }
}

export async function init() {
  if (document.readyState === 'loading') {
    await new Promise(resolve =>
      document.addEventListener('DOMContentLoaded', resolve, { once: true })
    );
  }

  tabs = document.querySelectorAll(".status-vendedor li");
  contadorAtivas = document.getElementById("rifas-ativas");
  contadorAdiadas = document.getElementById("rifas-adiadas");
  contadorCanceladas = document.getElementById("rifas-canceladas");
  contadorConcluidas = document.getElementById("rifas-concluidas");
  tituloTexto = document.getElementById("titulo-texto");
  botaoCriar = document.getElementById("btn-criar-rifa-icone");
  btnCarregarMais = document.getElementById("btn-carregar-mais");

  try {
    const modulo = await import('./render-rifas.js');
    renderRifas = modulo;
    renderRifas.inicializarElementos();
  } catch (err) {
    console.error("Erro ao carregar render-rifas.js:", err);
    return {
      sucesso: false,
      vazio: true,
      quantidade: 0,
      mensagemVazio: "Erro ao preparar a tela de rifas."
    };
  }

  if (tabs.length) {
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("ativo"));
        tab.classList.add("ativo");

        const status = tab.dataset.status;
        const texto = tab.textContent.split(":")[0].trim();
        trocarStatus(status, texto);
      });
    });

    tabs[0].classList.add("ativo");
    estadoAtual = "ativa";

    if (tituloTexto) tituloTexto.textContent = "Ativas";
    if (botaoCriar) botaoCriar.style.display = "inline-flex";
  }

  if (btnCarregarMais) {
    btnCarregarMais.addEventListener("click", carregarMaisRifas);
  }

  await carregarStatus();
  const resultadoRender = await carregarRifas(0);

  return {
    sucesso: !!resultadoRender?.sucesso,
    vazio: !!resultadoRender?.vazio,
    quantidade: resultadoRender?.quantidade ?? 0,
    mensagemVazio: "Você ainda não tem rifas. Clique aqui e crie uma agora.",
    acaoHtml: `<a href="criar-rifa.html" class="btn-criar-vazio">Criar rifa agora</a>`
  };
}

export function destroy() {
  if (btnCarregarMais) {
    btnCarregarMais.removeEventListener("click", carregarMaisRifas);
  }

  if (renderRifas?.destroy) {
    renderRifas.destroy();
  }
}
