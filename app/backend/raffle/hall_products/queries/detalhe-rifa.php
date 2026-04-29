<?php
/**
 * queries/detalhe-rifa.php
 * Query para obter detalhes específicos de uma rifa
 * 
 * Retorna: $row (array) ou false
 * Usa: $conn, $id, $email
 */

function detalheRifa($conn, $id, $email) {
    $sql = "SELECT n_serial FROM rifas WHERE id = ? AND email = ?";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        return false;
    }
    
    $stmt->bind_param("is", $id, $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    return $result->fetch_assoc();
}

/**
 * Busca quantidade de vendas para uma rifa
 */
function buscarVendas($conn, $serial) {
    $sql = "SELECT vendidos FROM vendas WHERE n_serial = ? LIMIT 1";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        return 0;
    }
    
    $stmt->bind_param("s", $serial);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result->fetch_assoc();
    
    return $row ? (int)$row['vendidos'] : 0;
}
?>
