// pre-cadastro-modal.js
// Configuração - ALTERE ESTA URL PARA O CAMINHO DO SEU ARQUIVO HTML DO MODAL
const MODAL_CONTENT_URL = './modals/index.html'; // Caminho para o arquivo do modal
const API_URL = 'app/backend/api/account.php';    // URL da sua API (ajuste se necessário)

// Configurações do modal
const CLOSE_SELECTORS = [
    '.modal-close',
    '.close-modal',
    '[data-modal-close]',
    '.btn-close-modal'
];
const BACKDROP_CLOSE = true; // Fechar ao clicar no backdrop
const ESC_CLOSE = true;      // Fechar com tecla ESC

// Variáveis de controle
let currentBackdrop = null;
let isModalOpen = false;
let isFetching = false;
let currentFormSubmitHandler = null; // Para remover listener antigo

// Função para fechar o modal
function closeModal() {
    if (!isModalOpen) return;

    const preCadastroSection = document.getElementById('pre-cadastro');
    const modalBackdrop = document.getElementById('modal-backdrop');

    if (preCadastroSection) {
        preCadastroSection.classList.remove('show-modal');
        // Limpa conteúdo ao fechar (útil para evitar resíduos)
        preCadastroSection.innerHTML = '';
    }

    if (modalBackdrop) {
        modalBackdrop.remove();
    }

    document.body.classList.remove('modal-open');

    if (ESC_CLOSE) {
        document.removeEventListener('keydown', handleEscKey);
    }

    currentBackdrop = null;
    isModalOpen = false;
}

// Handler para tecla ESC
function handleEscKey(e) {
    if (e.key === 'Escape' && isModalOpen) {
        closeModal();
    }
}

// Handler para clique no backdrop
function handleBackdropClick(e) {
    if (BACKDROP_CLOSE && e.target === currentBackdrop) {
        closeModal();
    }
}

// Função para anexar evento de fechar aos botões dentro do modal
function attachCloseButtonListeners(modalContainer) {
    if (!modalContainer) return;

    CLOSE_SELECTORS.forEach(selector => {
        const closeButtons = modalContainer.querySelectorAll(selector);
        closeButtons.forEach(button => {
            button.removeEventListener('click', closeModal);
            button.addEventListener('click', closeModal);
        });
    });

    // Fallback para ícone fa-xmark
    const xmarkIcons = modalContainer.querySelectorAll('.fa-xmark');
    xmarkIcons.forEach(icon => {
        let parentButton = icon.closest('button');
        if (parentButton && !parentButton.hasAttribute('data-modal-close')) {
            parentButton.removeEventListener('click', closeModal);
            parentButton.addEventListener('click', closeModal);
        }
    });
}

// Função para exibir mensagem de feedback dentro do modal
function showMessage(modalContainer, message, isError = false) {
    if (!modalContainer) return;

    // Remove mensagem existente
    const existingMsg = modalContainer.querySelector('.modal-feedback');
    if (existingMsg) existingMsg.remove();

    const msgDiv = document.createElement('div');
    msgDiv.className = `modal-feedback ${isError ? 'modal-feedback-error' : 'modal-feedback-success'}`;
    msgDiv.textContent = message;
    
    // Insere após o formulário ou antes do botão de fechar
    const form = modalContainer.querySelector('form');
    if (form) {
        form.insertAdjacentElement('afterend', msgDiv);
    } else {
        modalContainer.appendChild(msgDiv);
    }

    // Remove automaticamente após 5 segundos (opcional)
    setTimeout(() => {
        if (msgDiv.parentNode) msgDiv.remove();
    }, 5000);
}

// Função para lidar com o submit do formulário
async function handleFormSubmit(event, modalContainer) {
    event.preventDefault();

    const form = event.target;
    const emailInput = form.querySelector('input[type="email"]');
    if (!emailInput) return;

    const email = emailInput.value.trim();
    if (!email) {
        showMessage(modalContainer, 'Por favor, insira um e-mail válido.', true);
        return;
    }

    // Desabilita o botão de submit para evitar múltiplos envios
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn?.innerText || 'Registrar';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Enviando...';
    }

    try {
        const formData = new FormData();
        formData.append('action', 'precadastro');
        formData.append('email', email);

        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });

        // Verifica se o conteúdo é realmente JSON
        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            // Se não for JSON, trata como erro
            const text = await response.text();
            console.error('Resposta não é JSON:', text);
            throw new Error('O servidor retornou uma resposta inválida (esperado JSON)');
        }

        if (response.ok && data.status === 'success') {
            showMessage(modalContainer, data.message || 'Pré-cadastro realizado com sucesso!', false);
            // Limpa o campo de e-mail após sucesso (opcional)
            emailInput.value = '';
        } else {
            const errorMsg = data.message || 'Erro ao realizar pré-cadastro. Tente novamente.';
            showMessage(modalContainer, errorMsg, true);
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        showMessage(modalContainer, 'Erro de conexão com o servidor. Tente novamente mais tarde.', true);
    } finally {
        // Reabilita o botão
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = originalText;
        }
    }
}

// Função para exibir o modal com o conteúdo injetado
function showModalWithContent() {
    const preCadastroSection = document.getElementById('pre-cadastro');
    if (!preCadastroSection) {
        console.error('Elemento #pre-cadastro não encontrado');
        return;
    }

    if (isModalOpen) closeModal();

    // Criar backdrop
    const backdrop = document.createElement('div');
    backdrop.id = 'modal-backdrop';
    backdrop.className = 'modal-backdrop';
    document.body.appendChild(backdrop);

    preCadastroSection.classList.add('show-modal');
    document.body.classList.add('modal-open');

    currentBackdrop = backdrop;
    backdrop.addEventListener('click', handleBackdropClick);

    if (ESC_CLOSE) {
        document.addEventListener('keydown', handleEscKey);
    }

    attachCloseButtonListeners(preCadastroSection);

    // Configura o evento de submit do formulário (se já existir)
    const form = preCadastroSection.querySelector('form');
    if (form) {
        if (currentFormSubmitHandler) {
            form.removeEventListener('submit', currentFormSubmitHandler);
        }
        currentFormSubmitHandler = (e) => handleFormSubmit(e, preCadastroSection);
        form.addEventListener('submit', currentFormSubmitHandler);
    }

    isModalOpen = true;
}

// Função principal para abrir o modal e buscar o conteúdo
async function openPreCadastroModal(event) {
    if (event) event.preventDefault();

    if (isFetching) {
        console.log('Carregando modal, aguarde...');
        return;
    }

    const preCadastroSection = document.getElementById('pre-cadastro');
    if (!preCadastroSection) {
        console.error('Elemento #pre-cadastro não encontrado no DOM');
        return;
    }

    isFetching = true;

    try {
        const response = await fetch(MODAL_CONTENT_URL, {
            method: 'GET',
            headers: { 'Content-Type': 'text/html' }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const htmlContent = await response.text();
        preCadastroSection.innerHTML = htmlContent;

        showModalWithContent();

    } catch (error) {
        console.error('Erro ao carregar o modal:', error);
        preCadastroSection.innerHTML = `
            <div class="modal-error">
                <i class="fa-solid fa-circle-exclamation"></i>
                <h3>Erro ao carregar</h3>
                <p>Não foi possível carregar o formulário de pré-cadastro.</p>
                <p class="error-detail">${error.message}</p>
                <button class="modal-close btn btn-outline-light">Tentar novamente</button>
            </div>
        `;
        const retryBtn = preCadastroSection.querySelector('.modal-close');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                closeModal();
                setTimeout(() => openPreCadastroModal(), 100);
            });
        }
        showModalWithContent();
    } finally {
        isFetching = false;
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    const ctaButton = document.getElementById('btn-precadastro');
    if (ctaButton) {
        ctaButton.removeEventListener('click', openPreCadastroModal);
        ctaButton.addEventListener('click', openPreCadastroModal);
    } else {
        console.warn('Botão #btn-precadastro não encontrado.');
    }
});