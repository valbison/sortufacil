<?php
require_once __DIR__ . '/../../vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/../../protected/');
$dotenv->load();

/**
 * Configuração do banco
 */
$host = $_ENV['host_db_raffle'];
$user = $_ENV['user_db_raffle'];
$pass = $_ENV['password_db_raffle'];
$database = $_ENV['name_db_raffle'];

// Função para conectar ao banco
function conectardb() {
    global $host, $user, $pass, $database;

    $conn = new mysqli($host, $user, $pass, $database);

    if ($conn->connect_error) {
        die("Erro na conexão ao banco: " . $conn->connect_error);
    }

    $conn->set_charset("utf8mb4");
    return $conn;
}

$conn = conectardb();
?>
