<?php
// 1. Cabeçalhos OBRIGATÓRIOS para permitir que o React faça o POST
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// 2. Libera a requisição de segurança (preflight) do navegador
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Conexão com o banco (ajuste o caminho se necessário)
require_once '../config/database.php'; 

// 4. Recebe os dados do React
$data = json_decode(file_get_contents("php://input"), true);

try {
    // Usando "peso" no lugar de "embalagem" para bater com a sua tabela original
    $sql = "INSERT INTO produtos_flexfest (nome, peso, preco, imagem_url) VALUES (:nome, :peso, :preco, :img)";
    
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ':nome' => $data['produto'] ?? '',
        ':peso' => $data['embalagem'] ?? '',
        ':preco' => !empty($data['preco']) ? $data['preco'] : 0,
        ':img' => $data['imagem_url'] ?? ''
    ]);
    
    echo json_encode(["status" => "sucesso", "novo_id" => $conn->lastInsertId()]);

} catch (PDOException $e) {
    // Se o MySQL der erro, ele devolve a mensagem exata para a tela!
    echo json_encode(["status" => "erro", "mensagem" => $e->getMessage()]);
}
?>