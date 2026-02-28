<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS, GET');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['playerName'])) {
        $playerName = $_GET['playerName'];
        $filename = $config['save_directory'] . $playerName . '.json';
        
        if (file_exists($filename)) {
            $saveData = file_get_contents($filename);
            sendJsonResponse([
                'success' => true,
                'saveData' => json_decode($saveData, true)
            ]);
        } else {
            sendJsonResponse(['success' => false, 'error' => 'Save file not found'], 404);
        }
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Player name required'], 400);
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['saveId'])) {
    sendJsonResponse(['success' => false, 'error' => 'Save ID required'], 400);
}

$saveId = $data['saveId'];
$filename = $config['save_directory'] . $saveId . '.json';

if (file_exists($filename)) {
    $saveData = file_get_contents($filename);
    
    if ($pdo) {
        $stmt = $pdo->prepare("
            UPDATE saves SET last_loaded = NOW() WHERE player_name = ?
        ");
        $stmt->execute([$saveId]);
    }
    
    sendJsonResponse([
        'success' => true,
        'saveData' => json_decode($saveData, true),
        'loadTime' => date('Y-m-d H:i:s')
    ]);
} else {
    sendJsonResponse(['success' => false, 'error' => 'Save file not found'], 404);
}
?>
