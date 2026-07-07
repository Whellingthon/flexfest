<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'config/database.php';

try {
    // Busca os pedidos
    $sql = "SELECT id_pedido, data_hora, valor_total, itens_comprados, status FROM pedidos ORDER BY data_hora ASC";
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    
    $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Decodifica o JSON da coluna itens_comprados para cada linha antes de enviar ao React
    foreach ($pedidos as &$pedido) {
        $pedido['itens_comprados'] = json_decode($pedido['itens_comprados'], true);
    }

    // Retorna o JSON único no final
    http_response_code(200);
    echo json_encode($pedidos);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "erro", 
        "mensagem" => "Erro no banco: " . $e->getMessage()
    ]);
}
?>