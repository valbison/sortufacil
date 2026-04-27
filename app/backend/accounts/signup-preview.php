<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../db_config/conexao.php';

if (!isset($conn) || $conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erro de conexão com o banco de dados"
    ]);
    exit();
}

$maxUsuarios = (int) ($_ENV['user_quantity'] ?? 0);

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Método de requisição inválido"
    ]);
    exit();
}

$email = isset($_POST['email']) ? trim($_POST['email']) : '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "E-mail inválido"
    ]);
    exit();
}

$countStmt = $conn->prepare("SELECT COUNT(*) AS total FROM usuarios");

if (!$countStmt) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erro ao verificar limite de usuários"
    ]);
    exit();
}

$countStmt->execute();
$result = $countStmt->get_result();
$row = $result->fetch_assoc();
$totalUsuarios = (int) ($row['total'] ?? 0);

if ($maxUsuarios > 0 && $totalUsuarios >= $maxUsuarios) {
    http_response_code(403);
    echo json_encode([
        "status" => "error",
        "message" => "Ops! Como ainda estamos em fase de desenvolvimento, atingimos nosso limite máximo de usuários. Sentimos muito por não conseguir te incluir na comunidade neste momento!"
    ]);
    exit();
}

$checkEmail = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");

if (!$checkEmail) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erro ao verificar e-mail"
    ]);
    exit();
}

$checkEmail->bind_param("s", $email);
$checkEmail->execute();

if ($checkEmail->get_result()->num_rows > 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Este e-mail já está cadastrado"
    ]);
    exit();
}

$sql = "INSERT INTO usuarios
(email)
VALUES (?)";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erro ao preparar o pré-cadastro"
    ]);
    exit();
}

$stmt->bind_param("s", $email);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erro ao salvar pré-cadastro"
    ]);
    exit();
}

http_response_code(201);
echo json_encode([
    "status" => "success",
    "message" => "Pré-cadastro realizado com sucesso"
]);

$stmt->close();
$checkEmail->close();
$countStmt->close();
$conn->close();