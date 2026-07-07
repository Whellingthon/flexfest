<?php
// Exemplo simples de conexão segura
$host = 'sql308.infinityfree.com';
    $db   = 'if0_42351870_flexfest_db'; 
    $user = 'if0_42351870';
    $pass = 'rc7ax3LOwA';

try {
    $conn = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Erro de conexão: " . $e->getMessage());
}
?>