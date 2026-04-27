<?php
/**
 * processors/formatar-resposta.php
 * Formata resposta JSON
 */

function responderJSON($data) {
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function responderErro($mensagem, $httpCode = 400) {
    http_response_code($httpCode);
    responderJSON(['error' => $mensagem]);
}

function responderSucesso($data) {
    responderJSON($data);
}
?>
