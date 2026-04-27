<?php
/**
 * processors/processar-rifa-card.php
 * Transforma dados brutos da rifa em card formatado
 * 
 * Retorna: array com card formatado
 * Usa: $conn, $r (row from database)
 */

require_once __DIR__ . '/../helpers/mapear-status.php';
require_once __DIR__ . '/../helpers/processar-imagens.php';
require_once __DIR__ . '/../queries/detalhe-rifa.php';

function processarRifaCard($conn, $r) {
    $id      = (int)$r['id'];
    $serial  = $r['n_serial'];
    
    // ===== Data =====
    $dataSorteio = null;
    if (!empty($r['data_sorteio'])) {
        try {
            $d = new DateTime($r['data_sorteio'], new DateTimeZone('America/Sao_Paulo'));
            $dataSorteio = $d->format('d/m/Y');
        } catch (Exception $e) {
            $dataSorteio = null;
        }
    }
    
    // ===== Status =====
    $statusFinal = mapearStatus($r['status']);
    
    // ===== Imagens =====
    $imagens = processarImagens($r['img']);
    
    // ===== Vendas =====
    $vendidos = buscarVendas($conn, $serial);
    $total = (int)$r['tipo_quantidade_dezenas'];
    
    // ===== Preço =====
    $preco = number_format((float)$r['valor_dezena'], 2, ',', '.');
    
    return [
        "card-$id" => [
            "status"        => $statusFinal,
            "title"         => $r['nome_rifa'],
            "img"           => $imagens['map'],
            "imgs"          => $imagens['array'],
            "description"   => $r['descricao'],
            "price"         => $preco,
            "tickets-sold"  => "$vendidos/$total",
            "draw-date"     => $dataSorteio
        ]
    ];
}
?>
