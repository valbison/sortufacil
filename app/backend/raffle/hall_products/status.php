<?php
error_reporting(0);
ini_set('display_errors', 0);

/**
 * hall_products/status.php
 * Orquestrador para contagem de rifas por status
 * [Mantido para compatibilidade - recomenda-se usar list_raffles.php?action=status]
 */

require_once __DIR__ . '/../../security/gerar-token.php';
require_once __DIR__ . '/../../db_config/conexao.php';

require_once __DIR__ . '/processors/formatar-resposta.php';
require_once __DIR__ . '/queries/contar-rifas.php';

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
// CONTAR RIFAS POR STATUS
// ============================================================
$statusList = ['ativa', 'adiada', 'cancelada', 'concluida'];
$resultado = [];

foreach ($statusList as $st) {
    $count = contarRifas($conn, $email, $st);
    if ($count === false) {
        responderErro('Erro ao contar rifas', 500);
    }
    $resultado[$st] = $count;
}

responderSucesso($resultado);
?>
