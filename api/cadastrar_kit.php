<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

require '../config/database.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!empty($data['produto_id']) && !empty($data['embalagem_id'])) {
    $sql = "INSERT INTO sugestoes_kits (produto_id, embalagem_id) VALUES (:p_id, :e_id)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['p_id' => $data['produto_id'], 'e_id' => $data['embalagem_id']]);
    echo json_encode(["status" => "sucesso"]);
} else {
    echo json_encode(["status" => "erro", "mensagem" => "Dados incompletos"]);
}
?>