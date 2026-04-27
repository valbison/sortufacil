<?php
/**
 * queries/listar-rifas.php
 * Query para listar rifas paginadas
 * 
 * Retorna: $result (mysqli_result) ou false
 * Usa: $conn, $email, $status, $limit, $offset
 */

function listarRifas($conn, $email, $status, $limit, $offset) {
    $sql = "
        SELECT 
            id,
            n_serial,
            nome_rifa,
            data_sorteio,
            tipo_quantidade_dezenas,
            valor_dezena,
            descricao,
            img,
            quantidade_premios,
            status
        FROM rifas
        WHERE email = ? AND status = ?
        ORDER BY id DESC
        LIMIT ? OFFSET ?
    ";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        return false;
    }
    
    $stmt->bind_param("ssii", $email, $status, $limit, $offset);
    $stmt->execute();
    
    return $stmt->get_result();
}
?>
