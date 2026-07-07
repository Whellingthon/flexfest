<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

require '../config/database.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!empty($data['produto']) && !empty($data['preco'])) {
    $sql = "INSERT INTO sugestoes_kits (produto, embalagem, preco, imagem_url) 
            VALUES (:produto, :embalagem, :preco, :imagem_url)";
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ':produto' => $data['produto'],
        ':embalagem' => $data['embalagem'],
        ':preco' => $data['preco'],
        ':imagem_url' => $data['imagem_url']
    ]);
    echo json_encode(["status" => "sucesso"]);
} else {
    echo json_encode(["status" => "erro", "mensagem" => "Dados incompletos"]);
}
?>