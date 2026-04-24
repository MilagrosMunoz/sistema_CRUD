<?php
$host = "127.0.0.1";
$port = "3307";
$db = "api_test";
$user = "root";
$pass = "mysql";

try {
    $conn = new PDO("mysql:host=$host;port=$port;dbname=$db", $user, $pass);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

} catch (PDOException $e) {
    die(json_encode([
        "error" => "Error de conexión",
        "detalle" => $e->getMessage()
    ]));
}