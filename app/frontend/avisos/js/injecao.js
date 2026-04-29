// Arquivo: front-end/avisos/js/injecao.js
import { atualizarConteudo } from "./logica-conteudo.js";
import { iniciarControle } from "./controle-exibicao.js";

const ARQUIVO_ACESSORIO = "../avisos/html/pop-up-avisos.html";
const SELETOR_BLOCO = "#cont-avisos";

async function capturarEInjetar() {
  try {
    const container = document.getElementById("pop-up-avisos");
    if (!container) {
      throw new Error('Container "#pop-up-avisos" não encontrado.');
    }

    const resposta = await fetch(ARQUIVO_ACESSORIO);
    if (!resposta.ok) {
      throw new Error(`Não foi possível carregar "${ARQUIVO_ACESSORIO}": ${resposta.status}`);
    }

    const textoHTML = await resposta.text();
    const parser = new DOMParser();
    const docTemp = parser.parseFromString(textoHTML, "text/html");
    const bloco = docTemp.querySelector(SELETOR_BLOCO);

    if (!bloco) {
      throw new Error(`Bloco "${SELETOR_BLOCO}" não encontrado em "${ARQUIVO_ACESSORIO}".`);
    }

    container.innerHTML = bloco.outerHTML;

    atualizarConteudo();
    iniciarControle();
  } catch (erro) {
    console.error("[js1] Erro na captura/injeção:", erro);
  }
}

document.addEventListener("DOMContentLoaded", capturarEInjetar);
