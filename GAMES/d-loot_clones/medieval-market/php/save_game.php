<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['saveData']) || !isset($data['playerName'])) {
    sendJsonResponse(['success' => false, 'error' => 'Invalid request data'], 400);
}

$saveData = $data['saveData'];
$playerName = $data['playerName'];
$saveId = isset($data['saveId']) ? $data['saveId'] : null;

$filename = $config['save_directory'] . $playerName . '_' . ($saveId ?? time()) . '.json';

try {
    $saved = file_put_contents($filename, json_encode($saveData, JSON_PRETTY_PRINT));
    
    if ($saved === false) {
        sendJsonResponse(['success' => false, 'error' => 'Failed to save game'], 500);
    }
    
    if ($pdo) {
        $stmt = $pdo->prepare("
            INSERT INTO saves (player_name, save_data, created_at, updated_at)
            VALUES (?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
            save_data = VALUES(save_data),
            updated_at = NOW()
        ");
        $stmt->execute([$playerName, json_encode($saveData)]);
    }
    
    sendJsonResponse([
        'success' => true,
        'saveId' => basename($filename, '.json'),
        'message' => 'Game saved successfully'
    ]);
    
} catch (Exception $e) {
    error_log('Save game error: ' . $e->getMessage());
    sendJsonResponse(['success' => false, 'error' => 'Failed to save game'], 500);
}
?>
