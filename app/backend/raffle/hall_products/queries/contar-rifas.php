<?php
/**
 * queries/contar-rifas.php
 * Query para contar rifas por status
 * 
 * Retorna: $count (int) ou false
 * Usa: $conn, $email, $status
 */

function contarRifas($conn, $email, $status) {
    $sql = "SELECT COUNT(*) as total FROM rifas WHERE email = ? AND status = ?";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        return false;
    }
    
    $stmt->bind_param("ss", $email, $status);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result->fetch_assoc();
    
    return (int)$row['total'];
}
?>
