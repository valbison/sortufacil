// Arquivo: front-end/avisos/js/controle-exibicao.js
const TEMPO_VISIVEL_MS = 25 * 1000;
const INTERVALO_MS = 60 * 1000;
const CHAVE_STORAGE = "aviso_confirmado";

let timerOcultar = null;
let timerRepetir = null;

function usuarioConfirmou() {
  return localStorage.getItem(CHAVE_STORAGE) === "true";
}

function exibir() {
  const container = document.getElementById("pop-up-avisos");
  if (!container) return;

  container.style.display = "block";
  clearTimeout(timerOcultar);
  timerOcultar = setTimeout(ocultar, TEMPO_VISIVEL_MS);
}

function ocultar() {
  const container = document.getElementById("pop-up-avisos");
  if (!container) return;

  container.style.display = "none";

  if (!usuarioConfirmou()) {
    clearTimeout(timerRepetir);
    timerRepetir = setTimeout(exibir, INTERVALO_MS);
  }
}

function onEntendi() {
  clearTimeout(timerOcultar);
  clearTimeout(timerRepetir);

  localStorage.setItem(CHAVE_STORAGE, "true");

  const container = document.getElementById("pop-up-avisos");
  if (container) container.style.display = "none";
}

export function iniciarControle() {
  const container = document.getElementById("pop-up-avisos");
  if (!container) return;

  if (usuarioConfirmou()) {
    container.style.display = "none";
    console.log("[js3] Aviso já confirmado.");
    return;
  }

  const btnEntendi = document.getElementById("entendi");
  if (btnEntendi) {
    btnEntendi.addEventListener("click", onEntendi);
  } else {
    console.error("[js3] Botão #entendi não encontrado.");
  }

  exibir();
}
