// Arquivo: front-end/avisos/js/logica-conteudo.js
export const DADOS_AVISO = {
  tipo: "Aviso:",
  mensagem: "Nossa plataforma está em fase de desenvolvimento. Você também está usando uma conta demo, então não se assuste se encontrar algo estranho por aqui. Obrigado por testar e nos ajudar a melhorar!"
};

export function atualizarConteudo() {
  const elConteudo = document.getElementById("conteudo");

  if (!elConteudo) {
    console.error("[js2] Elementos do pop-up não encontrados.");
    return;
  }

  elConteudo.innerHTML = `<samp id="tipo">${DADOS_AVISO.tipo}</samp> ${DADOS_AVISO.mensagem}`;
  console.log("[js2] Conteúdo do pop-up atualizado.");
}
