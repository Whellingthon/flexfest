<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
require_once __DIR__ . '/config/database.php';

try {
    // Aqui estou assumindo que sua conexão retorna um objeto PDO. 
    // Se a sua variável se chamar diferente, ajuste o $conn abaixo.
    if ($conn) {
        echo "✅ Conexão bem-sucedida com o banco de dados!";
    } else {
        echo "❌ A variável de conexão está vazia (null).";
    }
} catch (Exception $e) {
    echo "❌ Erro ao conectar: " . $e->getMessage();
}
?>