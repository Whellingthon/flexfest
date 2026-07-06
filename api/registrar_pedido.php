<?php
// Configurações de CORS para aceitar requisições do React
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Trata a requisição OPTIONS (Preflight) do navegador
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Recebe o corpo da requisição em formato JSON
$json = file_get_contents("php://input");
$dados = json_decode($json);

// Verifica se os dados necessários foram enviados
if (isset($dados->valor_total) && isset($dados->itens_comprados)) {
    try {
        // ATENÇÃO: Ajuste as credenciais abaixo para as do seu banco de dados
        $host = 'localhost';
        $db   = 'flexfest_db'; // Mude para o nome do seu banco
        $user = 'root'; // Seu usuário do banco
        $pass = ''; // Sua senha do banco

        $conn = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
        $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

        $sql = "INSERT INTO pedidos (valor_total, itens_comprados, status) VALUES (:valor_total, :itens_comprados, :status)";
        $stmt = $conn->prepare($sql);
        
        // Transforma o array de itens do React em uma string JSON para o banco
        $itensJson = json_encode($dados->itens_comprados);
        $status = 'Enviado para Maya';

        $stmt->bindParam(':valor_total', $dados->valor_total);
        $stmt->bindParam(':itens_comprados', $itensJson);
        $stmt->bindParam(':status', $status);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode([
                "status" => "sucesso", 
                "mensagem" => "Pedido registrado com sucesso na base de BI."
            ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "status" => "erro", 
                "mensagem" => "Falha ao registrar o pedido no banco."
            ]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            "status" => "erro", 
            "mensagem" => "Erro de conexão com o banco de dados: " . $e->getMessage()
        ]);
    }
} else {
    http_response_code(400);
    echo json_encode([
        "status" => "erro", 
        "mensagem" => "Dados incompletos. 'valor_total' e 'itens_comprados' são obrigatórios."
    ]);
}
?>