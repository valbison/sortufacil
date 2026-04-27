/**
 * rifa.js — Maestro da aba Rifa
 * Responsável por: orquestrar o carregamento dos módulos da aba.
 * O módulo de navegação/status é o módulo principal observado pelo tabs.js.
 * Os demais módulos continuam sendo carregados de forma isolada.
 */

const MODULO_PRINCIPAL = './navegacao-status.js';

const MODULOS_SECUNDARIOS = [
  './views/rifa/js/modal-criar-rifa_imagem.js',
  './views/rifa/js/modal-criar-rifa_calculo.js',
  './views/rifa/js/modal-criar-rifa_form.js',
  './views/rifa/js/modal-criar-rifa_nomepremio.js',
  './views/rifa/js/modal-criar-rifa_agenda.js',
  './views/rifa/js/modal-criar-rifa_validacao.js',
  './views/rifa/js/modal-criar-rifa_submit.js',
];

let moduloPrincipalAtivo = null;
const modulosSecundariosAtivos = [];

function carregarScriptDemo() {
  return new Promise((resolve, reject) => {
    const isDemo = localStorage.getItem('isDemo') === 'true';

    if (!isDemo) {
      resolve();
      return;
    }

    if (window.rifasDemo) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = '../demo/js/rifas-demo.js';
    script.onload = () => {
      console.log('✓ rifas-demo.js carregado para modo demo');
      resolve();
    };
    script.onerror = () => {
      console.error('Erro ao carregar rifas-demo.js');
      reject(new Error('Falha ao carregar rifas-demo.js'));
    };

    document.head.appendChild(script);
  });
}

async function carregarModulo(src) {
  try {
    return await import(src);
  } catch (err) {
    console.error(`❌ Falha ao carregar módulo: ${src}`, err);
    return null;
  }
}

async function carregarModuloPrincipal() {
  const mod = await carregarModulo(MODULO_PRINCIPAL);

  if (!mod) {
    return {
      sucesso: false,
      vazio: true,
      quantidade: 0,
      mensagemVazio: 'Não foi possível carregar a navegação da aba de rifas.'
    };
  }

  moduloPrincipalAtivo = mod;

  if (mod.init) {
    try {
      const resultado = await mod.init();
      return resultado || {
        sucesso: true,
        vazio: false,
        quantidade: 0
      };
    } catch (err) {
      console.error('❌ Falha ao inicializar navegacao-status.js', err);
      return {
        sucesso: false,
        vazio: true,
        quantidade: 0,
        mensagemVazio: 'Erro ao carregar os dados de rifas.'
      };
    }
  }

  return {
    sucesso: true,
    vazio: false,
    quantidade: 0
  };
}

async function carregarModulosSecundarios() {
  for (const src of MODULOS_SECUNDARIOS) {
    try {
      const mod = await carregarModulo(src);
      if (!mod) continue;

      modulosSecundariosAtivos.push(mod);

      if (mod.init) {
        await mod.init();
      }
    } catch (err) {
      console.error(`❌ Erro ao processar módulo secundário: ${src}`, err);
    }
  }
}

export async function init() {
  console.log('🎟️ rifa.js: init() — carregando script demo se necessário...');
  await carregarScriptDemo();

  console.log('🎟️ rifa.js: carregando módulo principal...');
  const resultadoPrincipal = await carregarModuloPrincipal();

  console.log('🎟️ rifa.js: carregando módulos secundários...');
  await carregarModulosSecundarios();

  console.log('🎟️ rifa.js: todos os módulos processados.');
  return resultadoPrincipal;
}

export function destroy() {
  if (moduloPrincipalAtivo?.destroy) {
    try {
      moduloPrincipalAtivo.destroy();
    } catch (err) {
      console.error('Erro ao destruir módulo principal da aba rifa:', err);
    }
  }

  modulosSecundariosAtivos.forEach(mod => {
    if (mod?.destroy) {
      try {
        mod.destroy();
      } catch (err) {
        console.error('Erro ao destruir módulo secundário da aba rifa:', err);
      }
    }
  });

  modulosSecundariosAtivos.length = 0;
  moduloPrincipalAtivo = null;

  console.log('🎟️ rifa.js: destroy() — módulos destruídos.');
}
