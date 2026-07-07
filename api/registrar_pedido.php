<?php
// Configurações de CORS para aceitar requisições do React
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/config/database.php';

// Trata a requisição OPTIONS (Preflight) do navegador
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Recebe o corpo da requisição em formato JSON
$json = file_get_contents("php://input");
$dados = json_decode($json);

if (isset($dados->valor_total) && isset($dados->itens_comprados)) {
    try {
        // Agora você usa a variável $conn que foi criada dentro de database.php
        // Nota: Certifique-se de que database.php define a variável $conn
        
        $sql = "INSERT INTO pedidos (valor_total, itens_comprados, status) VALUES (:valor_total, :itens_comprados, :status)";
        $stmt = $conn->prepare($sql);
        
        $itensJson = json_encode($dados->itens_comprados);
        $status = 'Enviado para Maya';

        $stmt->bindParam(':valor_total', $dados->valor_total);
        $stmt->bindParam(':itens_comprados', $itensJson);
        $stmt->bindParam(':status', $status);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["status" => "sucesso", "mensagem" => "Pedido registrado."]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "erro", "mensagem" => "Erro: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode([
        "status" => "erro", 
        "mensagem" => "Dados incompletos. 'valor_total' e 'itens_comprados' são obrigatórios."
    ]);
}
?>