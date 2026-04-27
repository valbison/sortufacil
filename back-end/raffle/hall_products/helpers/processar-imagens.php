<?php
/**
 * helpers/processar-imagens.php
 * Processa e valida imagens das rifas
 */

function processarImagens($imgJSON) {
    $basePath = $_SERVER['DOCUMENT_ROOT'] . "/Sortu_facil/back-end/";
    $baseUrl  = "http://localhost/Sortu_facil/back-end/";
    $imgErro  = $baseUrl . "assets/erro-imagem/img-quebrada.png";
    
    $images = json_decode($imgJSON, true);
    if (!is_array($images)) {
        $images = [];
    }
    
    $validImages = [];
    foreach ($images as $imgPath) {
        if (!empty($imgPath) && file_exists($basePath . $imgPath)) {
            $validImages[] = $baseUrl . $imgPath;
        }
    }
    
    if (empty($validImages)) {
        $validImages[] = $imgErro;
    }
    
    $imgMap = [];
    foreach ($validImages as $i => $url) {
        $imgMap["img-" . ($i + 1)] = $url;
    }
    
    return [
        'map'   => $imgMap,
        'array' => $validImages
    ];
}
?>
