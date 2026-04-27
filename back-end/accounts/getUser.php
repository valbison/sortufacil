<?php

require_once __DIR__ .  '/../security/gerar-token.php';

header("Content-Type: application/json; charset=UTF-8");


// ── 1. Lê o token do cabeçalho Authorization ─────────────────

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
    echo json_encode(["logado" => false, "motivo" => "token_ausente"]);
    exit();
}


// ── 2. Valida assinatura e expiração ─────────────────────────
//
//  Com front e back em origens diferentes (Live Server x XAMPP),
//  o cookie de sessão PHP não é enviado pelo navegador, então
//  a verificação de $_SESSION não funciona nesse setup.
//
//  A assinatura JWT já é suficiente: se alguém tentar forjar um
//  token sem conhecer a JWT_SECRET, a assinatura não vai bater.

$dadosToken = validarToken($tokenRecebido);

if (!$dadosToken) {
    echo json_encode(["logado" => false, "motivo" => "token_invalido_ou_expirado"]);
    exit();
}


// ── 3. Busca dados atualizados do banco ──────────────────────
require_once __DIR__ . '/../db_config/conexao.php';

if ($conn->connect_error) {
    echo json_encode(["logado" => false, "motivo" => "erro_conexao_banco"]);
    exit();
}

$userId = $dadosToken['id'];

$sql = "SELECT id, nome, sobrenome, email, permissoes, assinatura, imagem_perfil, is_verified
        FROM usuarios WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["logado" => false, "motivo" => "usuario_nao_encontrado"]);
    exit();
}

$usuario = $result->fetch_assoc();

// ── 4. Verifica se usuário está verificado ───────────────────
if ($usuario['is_verified'] == 0) {
    echo json_encode([
        "logado" => false,
        "motivo" => "usuario_nao_verificado",
        "message" => "Ops, parece que voce nao esta autenticado. Como nossa plataforma ainda esta em desenvolvimento ainda nao temos como fazer a verificacao de sua conta."
    ]);
    exit();
}


// ── 5. Tudo válido → retorna os dados ───────────────────────

echo json_encode([
    "logado"        => true,
    "id"            => $usuario['id'],
    "nome"          => $usuario['nome'],
    "sobrenome"     => $usuario['sobrenome'],
    "email"         => $usuario['email'],
    "permissao"     => $usuario['permissoes'],
    "assinatura"    => $usuario['assinatura'],
    "imagem_perfil" => $usuario['imagem_perfil'],
]);
exit();
