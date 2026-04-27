<?php
error_reporting(0);
ini_set('display_errors', 0);

/**
 * hall_products/list_raffles.php
 * Orquestrador principal para operações de listagem de rifas
 * 
 * Ações:
 * - listar: Lista rifas paginadas
 * - status: Retorna contagem por status
 * - detalhes: Retorna detalhes de uma rifa específica
 */

// ============================================================
// IMPORTAÇÕES
// ============================================================
require_once __DIR__ . '/../../security/gerar-token.php';
require_once __DIR__ . '/../../db_config/conexao.php';

require_once __DIR__ . '/processors/formatar-resposta.php';
require_once __DIR__ . '/queries/listar-rifas.php';
require_once __DIR__ . '/queries/contar-rifas.php';
require_once __DIR__ . '/queries/detalhe-rifa.php';
require_once __DIR__ . '/processors/processar-rifa-card.php';

// ============================================================
// VALIDAÇÃO DO TOKEN
// ============================================================
$tokenRecebido = null;
$cabecalho = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

if (empty($cabecalho) && function_exists('apache_request_headers')) {
    $headers = apache_request_headers();
    $cabecalho = $headers['Authorization'] ?? '';
}

if (!empty($cabecalho) && str_starts_with($cabecalho, 'Bearer ')) {
    $tokenRecebido = substr($cabecalho, 7);
}

if (!$tokenRecebido) {
    responderErro('Token não fornecido', 401);
}

$dadosToken = validarToken($tokenRecebido);
if (!$dadosToken) {
    responderErro('Token inválido', 401);
}

// ============================================================
// CONEXÃO COM BANCO
// ============================================================
$conn = conectardb();
if (!$conn) {
    responderErro('Erro na conexão com o banco', 500);
}

$email = $dadosToken['email'];

// ============================================================
// DETERMINAR AÇÃO
// ============================================================
$action = null;
$input = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $inputJSON = file_get_contents('php://input');
    $input = json_decode($inputJSON, true) ?? [];
    $action = $input['action'] ?? null;
} else {
    $action = $_GET['action'] ?? null;
}

// Padrão: "listar"
if (!$action) {
    $action = 'listar';
}

// ============================================================
// ROTEAMENTO
// ============================================================
switch ($action) {
    
    case 'listar':
        $status = $input['status'] ?? $_GET['status'] ?? 'ativa';
        $offset = isset($input['offset']) ? (int)$input['offset'] : (isset($_GET['offset']) ? (int)$_GET['offset'] : 0);
        $limit  = isset($input['limite']) ? (int)$input['limite'] : (isset($_GET['limite']) ? (int)$_GET['limite'] : 4);
        
        $result = listarRifas($conn, $email, $status, $limit, $offset);
        
        if (!$result) {
            responderErro('Erro na consulta ao banco', 500);
        }
        
        $saida = [];
        while ($r = $result->fetch_assoc()) {
            $card = processarRifaCard($conn, $r);
            $saida[] = $card;
        }
        
        responderSucesso($saida);
        break;
    
    case 'status':
        $statusList = ['ativa', 'adiada', 'cancelada', 'concluida'];
        $counts = [];
        
        foreach ($statusList as $st) {
            $count = contarRifas($conn, $email, $st);
            if ($count === false) {
                responderErro('Erro ao contar rifas', 500);
            }
            $counts[$st] = $count;
        }
        
        responderSucesso($counts);
        break;
    
    case 'detalhes':
        $id = $input['id'] ?? $_GET['id'] ?? 0;
        
        if (!$id) {
            responderErro('ID não informado', 400);
        }
        
        $row = detalheRifa($conn, $id, $email);
        
        if (!$row) {
            responderErro('Rifa não encontrada', 404);
        }
        
        responderSucesso([
            'success'   => true,
            'n_serial'  => $row['n_serial']
        ]);
        break;
    
    default:
        responderErro('Ação inválida', 400);
        break;
}
?>
