<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// 🔥 CLAVE: manejar preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require "db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
$id = $_GET['id'] ?? null;

switch ($method) {

    // 🔹 GET
    case 'GET':
        if ($id) {
            $stmt = $conn->prepare("SELECT * FROM clientes WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        } else {
            $stmt = $conn->query("SELECT * FROM clientes");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;

    // 🔹 POST
    case 'POST':
        if (!isset($input['nombre'], $input['email'])) {
            http_response_code(400);
            echo json_encode(["error" => "Faltan datos"]);
            exit;
        }

        $stmt = $conn->prepare("INSERT INTO clientes (nombre, email, telefono) VALUES (?, ?, ?)");
        $stmt->execute([
            $input['nombre'],
            $input['email'],
            $input['telefono'] ?? null
        ]);

        echo json_encode(["message" => "Cliente creado"]);
        break;

    // 🔹 PUT
    case 'PUT':
        if (!$id) {
            echo json_encode(["error" => "ID requerido"]);
            exit;
        }

        $stmt = $conn->prepare("UPDATE clientes SET nombre=?, email=?, telefono=? WHERE id=?");
        $stmt->execute([
            $input['nombre'],
            $input['email'],
            $input['telefono'],
            $id
        ]);

        echo json_encode(["message" => "Cliente actualizado"]);
        break;

    // 🔹 DELETE
    case 'DELETE':
        if (!$id) {
            echo json_encode(["error" => "ID requerido"]);
            exit;
        }

        $stmt = $conn->prepare("DELETE FROM clientes WHERE id=?");
        $stmt->execute([$id]);

        echo json_encode(["message" => "Cliente eliminado"]);
        break;

    default:
        echo json_encode(["error" => "Método no permitido"]);
}