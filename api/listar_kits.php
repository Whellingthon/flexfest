<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/config/database.php';

$categoria = isset($_GET['categoria']) ? $_GET['categoria'] : '';

// Query com filtro opcional
$sql = "SELECT p.nome AS produto, e.modelo AS embalagem, p.categoria 
        FROM produtos_flexfest p 
        JOIN sugestoes_kits s ON p.id = s.produto_id 
        JOIN embalagens_eos e ON s.embalagem_id = e.id";

if (!empty($categoria)) {
    $sql .= " WHERE p.categoria LIKE :categoria";
}

$stmt = $conn->prepare($sql);

if (!empty($categoria)) {
    $stmt->execute(['categoria' => "%$categoria%"]);
} else {
    $stmt->execute();
}

echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>