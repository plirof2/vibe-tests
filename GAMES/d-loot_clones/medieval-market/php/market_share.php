<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $markets = [];
        
        if ($pdo) {
            $stmt = $pdo->query("SELECT * FROM market_shares WHERE active = 1 ORDER BY created_at DESC LIMIT 50");
            $results = $stmt->fetchAll();
            
            foreach ($results as $row) {
                $markets[] = [
                    'id' => $row['id'],
                    'playerName' => $row['player_name'],
                    'marketData' => json_decode($row['market_data'], true),
                    'createdAt' => $row['created_at']
                ];
            }
        } else {
            $files = glob($config['save_directory'] . '*.json');
            
            foreach ($files as $file) {
                $content = file_get_contents($file);
                $data = json_decode($content, true);
                
                if (isset($data['markets'])) {
                    foreach ($data['markets'] as $market) {
                        $markets[] = [
                            'id' => basename($file, '.json'),
                            'playerName' => $data['player']['name'],
                            'marketData' => $market,
                            'createdAt' => date('Y-m-d H:i:s', $data['timestamp'])
                        ];
                    }
                }
            }
        }
        
        sendJsonResponse([
            'success' => true,
            'markets' => $markets,
            'count' => count($markets)
        ]);
        
    } catch (Exception $e) {
        error_log('Market share error: ' . $e->getMessage());
        sendJsonResponse(['success' => false, 'error' => 'Failed to retrieve markets'], 500);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['playerName']) || !isset($data['marketData'])) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid request data'], 400);
    }
    
    $playerName = $data['playerName'];
    $marketData = $data['marketData'];
    
    try {
        if ($pdo) {
            $stmt = $pdo->prepare("
                INSERT INTO market_shares (player_name, market_data, created_at, active)
                VALUES (?, ?, NOW(), 1)
            ");
            $stmt->execute([$playerName, json_encode($marketData)]);
            
            sendJsonResponse([
                'success' => true,
                'message' => 'Market shared successfully'
            ]);
        } else {
            $filename = $config['save_directory'] . 'market_share_' . time() . '.json';
            file_put_contents($filename, json_encode([
                'playerName' => $playerName,
                'marketData' => $marketData,
                'createdAt' => time()
            ]));
            
            sendJsonResponse([
                'success' => true,
                'message' => 'Market shared successfully'
            ]);
        }
    } catch (Exception $e) {
        error_log('Share market error: ' . $e->getMessage());
        sendJsonResponse(['success' => false, 'error' => 'Failed to share market'], 500);
    }
}

sendJsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
?>
