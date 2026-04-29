// tabs.js
import { spinnerController } from '../../spiner/js/spinner.js';

const abas = {
  rifa: {
    view: './views/rifa/index.html',
    module: () => import('../views/rifa/js/rifa.js'),
  },
  bingo: {
    view: './views/bingo/index.html',
    module: () => import('../views/bingo/js/bingo.js'),
  },
  bicho: {
    view: './views/bicho/index.html',
    module: () => import('../views/bicho/js/bicho.js'),
  },
  leilao: {
    view: './views/leilao/index.html',
    module: () => import('../views/leilao/js/leilao.js'),
  },
};

let moduloAtivo = null;
const cacheAbas = {};

function renderizarEstadoVazio(container, mensagem, acaoHtml = '') {
  container.innerHTML = `
    <div class="estado-vazio">
      <p>${mensagem}</p>
      ${acaoHtml}
    </div>
  `;
}

async function carregarAba(nome) {
  const aba = abas[nome];
  if (!aba) return;

  const container = document.getElementById('conteudo-aba');
  spinnerController.register(container, { text: 'Carregando conteúdo...' });

  try {
    await spinnerController.wrap(container, async () => {
      if (moduloAtivo?.destroy) {
        moduloAtivo.destroy();
        moduloAtivo = null;
      }

      let html = cacheAbas[nome];

      if (!html) {
        const resposta = await fetch(aba.view);
        if (!resposta.ok) throw new Error(`Erro ao buscar view da aba: ${nome}`);
        html = await resposta.text();
        cacheAbas[nome] = html;
      }

      container.innerHTML = html;

      const mod = await aba.module();
      moduloAtivo = mod;

      let resultado = { sucesso: true, vazio: false };

      if (mod.init) {
        resultado = await mod.init();
      }

      if (resultado?.vazio) {
        renderizarEstadoVazio(
          container,
          resultado.mensagemVazio || 'Nenhum dado encontrado.',
          resultado.acaoHtml || ''
        );
      }
    }, 'Carregando dados...');
  } catch (erro) {
    console.error(erro);
    renderizarEstadoVazio(
      container,
      'Erro ao carregar conteúdo.',
      ''
    );
  }
}

function ativarAba(nome) {
  document.querySelectorAll('#nav-aba a').forEach(link => {
    link.classList.toggle('ativa', link.dataset.aba === nome);
  });

  carregarAba(nome);
}

document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('#nav-aba a');

  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      ativarAba(link.dataset.aba);
    });
  });

  const primeiraAba = links[0]?.dataset.aba;
  if (primeiraAba) ativarAba(primeiraAba);
});
