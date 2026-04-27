<?php
/**
 * helpers/mapear-status.php
 * Mapeia status do banco para status de exibição
 */

function mapearStatus($statusDB) {
    $mapeamento = [
        'ativa'      => 'active',
        'adiada'     => 'postponed',
        'cancelada'  => 'canceled',
        'concluida'  => 'finished'
    ];
    
    return $mapeamento[$statusDB] ?? 'active';
}
?>
