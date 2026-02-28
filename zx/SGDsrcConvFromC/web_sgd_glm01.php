<?php
/**********************************************************************************************************************************/
/* Project      : SGD Web                                                                                                          */
/* Module       : Main Application                                                                                                   */
/* Description  : Single-file web application for Spectrum Games Database                                                            */
/* Version      : glm01                                                                                                             */
/* Last changed : 30-12-2025                                                                                                        */
/* PHP Version  : 8.x                                                                                                               */
/*                                                                                                                                  */
/**********************************************************************************************************************************/

session_start();

/*==================================================================================================================================*/
/* CONFIGURATION                                                                                                                     */
/*==================================================================================================================================*/

define('DAT_FILE', 'HAD_ZX.DAT');
define('INI_FILE', 'ROMSMINE/_SGD304/sgd.ini');

define('QAOP_PATH', 'QAOP/qaop.html');
define('ROMSMINE_PATH', 'ROMSMINE/');
define('SGD_FILEPATH_PREFIX', 'E:\OPT\SPECTRUM\ROMSMINE');
define('SGD_FILEPATH_PREFIX2', 'E:/OPT/SPECTRUM/ROMSMINE/');

$EDIT_USERS = [
    'admin' => 'admin123',
    'editor' => 'editor456'
];

$EMULATORS = [
    'qaop' => [
        'name' => 'QAOP',
        'path' => 'QAOP/qaop.html',
        'url_pattern' => 'QAOP/qaop.html?#l={file}'
    ],
    'jsspeccy' => [
        'name' => 'JSSpeccy',
        'path' => 'JSSpeccy/index.html',
        'url_pattern' => 'JSSpeccy/index.html?file={file}'
    ],
    'zesarux' => [
        'name' => 'ZEsarUX',
        'path' => 'ZEsarUX/index.html',
        'url_pattern' => 'ZEsarUX/index.html?load={file}'
    ]
];

$fieldDefinitions = [
    'Name' => ['start' => 1, 'length' => 36],
    'Year' => ['start' => 38, 'length' => 4],
    'Publisher' => ['start' => 43, 'length' => 36],
    'Memory' => ['start' => 80, 'length' => 3],
    'NoOfPlayers' => ['start' => 84, 'length' => 1],
    'Together' => ['start' => 86, 'length' => 1],
    'Joysticks' => ['start' => 88, 'length' => 5],
    'PC-Name' => ['start' => 94, 'length' => 12],
    'Type' => ['start' => 107, 'length' => 7],
    'PathIndex' => ['start' => 115, 'length' => 3],
    'FileSize' => ['start' => 119, 'length' => 7],
    'Orig_screen' => ['start' => 127, 'length' => 1],
    'Origin' => ['start' => 129, 'length' => 1],
    'FloppyId' => ['start' => 131, 'length' => 4],
    'Emul_override' => ['start' => 136, 'length' => 2],
    'AYSound' => ['start' => 139, 'length' => 1],
    'MultiLoad' => ['start' => 141, 'length' => 1],
    'Language' => ['start' => 143, 'length' => 3],
    'Score' => ['start' => 147, 'length' => 3],
    'Author' => ['start' => 151, 'length' => 100],
];

/*==================================================================================================================================*/
/* HELPER FUNCTIONS                                                                                                                  */
/*==================================================================================================================================*/

function getField($line, $field) {
    global $fieldDefinitions;
    $start = $fieldDefinitions[$field]['start'];
    $length = $fieldDefinitions[$field]['length'];
    $line = str_replace("'", " ", $line);
    
    if ($field === 'Memory' || $field === 'Score') {
        $value = trim(substr($line, $start - 1, $length));
        return str_pad($value, 3, ' ', STR_PAD_LEFT);
    }
    if ($field === 'FloppyId') {
        $value = trim(substr($line, $start - 1, $length));
        return str_pad($value, 4, ' ', STR_PAD_LEFT);
    }
    if ($field === 'FileSize') {
        $value = trim(substr($line, $start - 1, $length));
        return str_pad($value, 7, ' ', STR_PAD_LEFT);
    }
    return trim(substr($line, $start - 1, $length));
}

function setField($line, $field, $value) {
    global $fieldDefinitions;
    $start = $fieldDefinitions[$field]['start'] - 1;
    $length = $fieldDefinitions[$field]['length'];
    
    if ($field === 'Memory' || $field === 'Score') {
        $value = str_pad($value, 3, ' ', STR_PAD_LEFT);
    } elseif ($field === 'FloppyId') {
        $value = str_pad($value, 4, ' ', STR_PAD_LEFT);
    } elseif ($field === 'FileSize') {
        $value = str_pad($value, 7, ' ', STR_PAD_LEFT);
    }
    
    $paddedValue = str_pad(substr($value, 0, $length), $length, ' ');
    return substr_replace($line, $paddedValue, $start, $length);
}

function parseDatabaseLine($line) {
    global $fieldDefinitions;
    $game = [];
    
    foreach ($fieldDefinitions as $field => $definition) {
        $game[$field] = getField($line, $field);
    }
    
    return $game;
}

function formatDatabaseLine($data) {
    global $fieldDefinitions;
    $line = str_repeat(' ', 252);
    
    foreach ($fieldDefinitions as $field => $definition) {
        $line = setField($line, $field, $data[$field]);
    }
    
    return $line . "\r\n";
}

function readDatabase() {
    global $fieldDefinitions;
    
    $games = [];
    
    if (!file_exists(DAT_FILE)) {
        return $games;
    }
    
    $file = fopen(DAT_FILE, 'r');
    if ($file) {
        while (($line = fgets($file)) !== false) {
            if (strlen(trim($line)) > 0) {
                $games[] = parseDatabaseLine($line);
            }
        }
        fclose($file);
    }
    
    return $games;
}

function backupDatabase($filepath) {
    $backupPath = $filepath . '_' . date('ymd_Hi') . '.dat';
    return copy($filepath, $backupPath);
}

function writeDatabase($entries, $expectedMtime = null) {
    if (!file_exists(DAT_FILE)) {
        return ['success' => false, 'error' => 'Database file not found'];
    }
    
    if ($expectedMtime !== null && filemtime(DAT_FILE) !== $expectedMtime) {
        return ['success' => false, 'error' => 'Database modified by another user. Please reload the page.'];
    }
    
    if (!backupDatabase(DAT_FILE)) {
        return ['success' => false, 'error' => 'Failed to create backup'];
    }
    
    $file = fopen(DAT_FILE, 'w');
    if ($file) {
        foreach ($entries as $entry) {
            fwrite($file, formatDatabaseLine($entry));
        }
        fclose($file);
        return ['success' => true];
    }
    
    return ['success' => false, 'error' => 'Failed to write database'];
}

function loadGameDirs() {
    $gameDirs = [];
    
    if (!file_exists(INI_FILE)) {
        return $gameDirs;
    }
    
    if ($fileHandle = fopen(INI_FILE, 'r')) {
        while (($line = fgets($fileHandle)) !== false) {
            $line = trim($line);
            if (strpos($line, 'GameDir') === 0) {
                $parts = explode('=', $line);
                if (count($parts) === 2) {
                    $path = trim($parts[1]);
                    $gameDirs[] = $path;
                }
            }
        }
        fclose($fileHandle);
    }
    
    return $gameDirs;
}

function resolveLetterDir($pathIndex, $gameDirs) {
    global $SGD_FILEPATH_PREFIX2;
    
    $letterDir = '';
    $pathIndex = intval($pathIndex);
    
    if ($pathIndex >= 0 && $pathIndex < count($gameDirs)) {
        $fullPath = trim($gameDirs[$pathIndex]);
        $prefix = $SGD_FILEPATH_PREFIX2;
        
        if (strpos($fullPath, $prefix) === 0) {
            $letterDir = substr($fullPath, strlen($prefix));
            $letterDir = trim($letterDir, '/\\');
            $letterDir = str_replace('\\', '/', $letterDir);
        } else {
            $parts = explode(DIRECTORY_SEPARATOR, $fullPath);
            $letterDir = end($parts);
            if (empty($letterDir)) {
                $letterDir = $fullPath;
            }
        }
    }
    
    return $letterDir;
}

function getActualFilename($dir, $filename, $pathIndex, $subfolder = "", $gameDirs) {
    $known_ext = ["sna", "z80", "TAP", "slt"];
    
    if ($pathIndex > 100) {
        return $filename;
    }
    
    $path_parts = pathinfo($filename);
    $filenamebase = $path_parts['filename'];
    
    $normalizedPath = str_replace("\\", "/", trim($gameDirs[$pathIndex]));
    $DOSprefixPath = "E:/OPT/SPECTRUM/ROMSMINE/";
    $lastSlashPos = strrpos($normalizedPath, $DOSprefixPath);
    
    if ($lastSlashPos !== false) {
        $lastFolder = substr($normalizedPath, $lastSlashPos + strlen($DOSprefixPath));
    } else {
        $lastFolder = $normalizedPath;
    }
    
    $scanDir = $dir . $lastFolder . '/' . $subfolder . '/';
    $files = @scandir($scanDir);
    
    if (!$files) {
        return $filenamebase . ".SNA";
    }
    
    foreach ($files as $file) {
        foreach ($known_ext as $extension) {
            $fullFilename = $filenamebase . '.' . $extension;
            
            if (str_replace(' ', '', strtolower($file)) == str_replace(' ', '', strtolower($fullFilename))) {
                return $file;
            }
        }
    }
    
    return $fullFilename;
}

function getActualExtrasFilename($dir, $filename, $pathIndex, $subfolder = "INLAYS", $gameDirs) {
    $known_ext = ["gif", "jpg", "png", "scr", "pok", "txt", "SCR"];
    
    if ($pathIndex > 100) {
        return $filename;
    }
    
    $path_parts = pathinfo($filename);
    $filenamebase = $path_parts['filename'];
    
    $normalizedPath = str_replace("\\", "/", trim($gameDirs[$pathIndex]));
    $DOSprefixPath = "E:/OPT/SPECTRUM/ROMSMINE/";
    $lastSlashPos = strrpos($normalizedPath, $DOSprefixPath);
    
    if ($lastSlashPos !== false) {
        $lastFolder = substr($normalizedPath, $lastSlashPos + strlen($DOSprefixPath));
    } else {
        $lastFolder = $normalizedPath;
    }
    
    $scanDir = $dir . $lastFolder . '/' . $subfolder . '/';
    $files = @scandir($scanDir);
    
    if (!$files) {
        return $filenamebase . ".GIF";
    }
    
    foreach ($files as $file) {
        foreach ($known_ext as $extension) {
            $fullFilename = $filenamebase . '.' . $extension;
            
            if (str_replace(' ', '', strtolower($file)) == str_replace(' ', '', strtolower($fullFilename))) {
                return $file;
            }
        }
    }
    
    return $filenamebase . ".GIF";
}

function getGameFiles($filename, $pathIndex, $gameDirs) {
    $letterDir = resolveLetterDir($pathIndex, $gameDirs);
    
    $actualFilename = getActualFilename("./ROMSMINE/", $filename, $pathIndex, "", $gameDirs);
    $actualInlayFilename = getActualExtrasFilename("./ROMSMINE/", $filename, $pathIndex, "INLAYS", $gameDirs);
    $actualTxtFilename = getActualExtrasFilename("./ROMSMINE/", $filename, $pathIndex, "INFO", $gameDirs);
    $actualSCRSHOTFilename = getActualExtrasFilename("./ROMSMINE/", $filename, $pathIndex, "SCRSHOT", $gameDirs);
    
    $basePath = '';
    $scriptName = $_SERVER['SCRIPT_NAME'];
    $scriptDir = dirname($scriptName);
    $relativeBase = ($scriptDir === '/' || $scriptDir === '.') ? '' : $scriptDir . '/';
    
    $inlayPath = $relativeBase . 'ROMSMINE/' . $letterDir . '/INLAYS/' . $actualInlayFilename;
    $scrshotPath = $relativeBase . 'scr2png.php?scrimg=' . 'ROMSMINE/' . $letterDir . '/SCRSHOT/' . $actualSCRSHOTFilename;
    $txtPath = $relativeBase . 'ROMSMINE/' . $letterDir . '/INFO/' . $actualTxtFilename;
    
    return [
        'success' => true,
        'actualFilename' => $actualFilename,
        'actualInlayFilename' => $actualInlayFilename,
        'actualTxtFilename' => $actualTxtFilename,
        'actualScrshotFilename' => $actualSCRSHOTFilename,
        'letterDir' => $letterDir,
        'basePath' => $basePath,
        'inlayPath' => $inlayPath,
        'scrshotPath' => $scrshotPath,
        'txtPath' => $txtPath,
        'gamePath' => 'ROMSMINE/' . $letterDir
    ];
}

function checkAuth() {
    return isset($_SESSION['authenticated']) && $_SESSION['authenticated'] === true;
}

function login($username, $password) {
    global $EDIT_USERS;
    
    if (isset($EDIT_USERS[$username]) && $EDIT_USERS[$username] === $password) {
        $_SESSION['authenticated'] = true;
        $_SESSION['username'] = $username;
        return ['success' => true, 'username' => $username];
    }
    
    return ['success' => false, 'error' => 'Invalid username or password'];
}

function logout() {
    $_SESSION = [];
    session_destroy();
    return ['success' => true];
}

function getPokeFilePath($filename, $pathIndex, $gameDirs) {
    $letterDir = resolveLetterDir($pathIndex, $gameDirs);
    $pokeDir = './ROMSMINE/' . $letterDir . '/POKES/';
    
    $pathInfo = pathinfo($filename);
    $basename = $pathInfo['filename'];
    
    $pokFilePaths = [
        $pokeDir . $basename . '.POK',
        $pokeDir . $basename . '.pok',
        $pokeDir . strtoupper($basename) . '.POK',
        $pokeDir . strtolower($basename) . '.pok'
    ];
    
    foreach ($pokFilePaths as $path) {
        if (file_exists($path)) {
            return $path;
        }
    }
    
    return null;
}

function parsePOKFile($pokFilePath) {
    $pokes = [];
    
    if (!file_exists($pokFilePath)) {
        return $pokes;
    }
    
    $lines = file($pokFilePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    
    if ($lines === false) {
        return $pokes;
    }
    
    $currentDescription = '';
    
    foreach ($lines as $line) {
        $line = trim($line);
        
        if (empty($line)) {
            continue;
        }
        
        $firstChar = substr($line, 0, 1);
        
        if ($firstChar === 'N') {
            $currentDescription = substr($line, 1);
            continue;
        }
        
        if ($firstChar === 'Y') {
            break;
        }
        
        if ($firstChar === 'M' || $firstChar === 'Z') {
            if (preg_match('/^[MZ]\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*$/', $line, $matches)) {
                $bank = intval($matches[1]);
                $address = intval($matches[2]);
                $set = intval($matches[3]);
                $org = intval($matches[4]);
                
                if ($address >= 16384 && $address <= 65535) {
                    $pokes[] = [
                        'bank' => $bank,
                        'address' => $address,
                        'value' => $set,
                        'original' => $org,
                        'description' => $currentDescription
                    ];
                    
                    $currentDescription = '';
                }
            }
        }
    }
    
    return $pokes;
}

function savePOKFile($pokFilePath, $pokes) {
    $content = '';
    
    foreach ($pokes as $poke) {
        if (!empty($poke['description'])) {
            $content .= 'N' . $poke['description'] . "\n";
        }
        
        $type = 'Z';
        $bank = $poke['bank'];
        $address = $poke['address'];
        $value = $poke['value'];
        $original = $poke['original'] ?? 0;
        
        $content .= sprintf("%s  %3d %5d %3d %3d\n", $type, $bank, $address, $value, $original);
    }
    
    $content .= "Y\n";
    
    $dir = dirname($pokFilePath);
    if (!file_exists($dir)) {
        if (!mkdir($dir, 0755, true)) {
            return ['success' => false, 'error' => 'Failed to create POKES directory'];
        }
    }
    
    $result = file_put_contents($pokFilePath, $content, LOCK_EX);
    
    if ($result === false) {
        return ['success' => false, 'error' => 'Failed to write POK file'];
    }
    
    return ['success' => true];
}

/*==================================================================================================================================*/
/* API ENDPOINTS                                                                                                                     */
/*==================================================================================================================================*/

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['api'])) {
    header('Content-Type: application/json');
    
    switch ($_GET['api']) {
        case 'list':
            $games = readDatabase();
            $mtime = file_exists(DAT_FILE) ? filemtime(DAT_FILE) : 0;
            echo json_encode(['success' => true, 'games' => $games, 'mtime' => $mtime]);
            exit;
            
        case 'get':
            $index = intval($_GET['index']);
            $games = readDatabase();
            if (isset($games[$index])) {
                echo json_encode(['success' => true, 'game' => $games[$index]]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Game not found']);
            }
            exit;
            
        case 'getFilenames':
            $filename = $_GET['filename'];
            $pathIndex = intval($_GET['pathIndex']);
            $gameDirs = loadGameDirs();
            $result = getGameFiles($filename, $pathIndex, $gameDirs);
            echo json_encode($result);
            exit;
            
        case 'auth':
            echo json_encode(['success' => true, 'authenticated' => checkAuth(), 'username' => $_SESSION['username'] ?? null]);
            exit;
            
        case 'gameDirs':
            echo json_encode(['success' => true, 'dirs' => loadGameDirs()]);
            exit;
            
        case 'getPokes':
            $filename = $_GET['filename'];
            $pathIndex = intval($_GET['pathIndex']);
            $gameDirs = loadGameDirs();
            $pokFilePath = getPokeFilePath($filename, $pathIndex, $gameDirs);
            
            if ($pokFilePath) {
                $pokes = parsePOKFile($pokFilePath);
                echo json_encode(['success' => true, 'pokes' => $pokes, 'pokFile' => $pokFilePath]);
            } else {
                echo json_encode(['success' => true, 'pokes' => [], 'pokFile' => null]);
            }
            exit;
            
        case 'applyPokes':
            $filename = $_GET['filename'];
            $gameDirs = loadGameDirs();
            
            $pokesString = $_GET['POKES'] ?? '';
            
            $pokeUrl = 'pokesgd.php?file=' . urlencode($filename);
            if (!empty($pokesString)) {
                $pokeUrl .= '&POKES=' . urlencode($pokesString);
            }
            
            $response = file_get_contents($pokeUrl);
            if ($response === false) {
                echo json_encode(['success' => false, 'error' => 'Failed to apply pokes']);
            } else {
                echo $response;
            }
            exit;
            
        default:
            echo json_encode(['success' => false, 'error' => 'Unknown API endpoint']);
            exit;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    $input = json_decode(file_get_contents('php://input'), true);
    
    switch ($_GET['api'] ?? '') {
        case 'login':
            $result = login($input['username'], $input['password']);
            echo json_encode($result);
            exit;
            
        case 'logout':
            $result = logout();
            echo json_encode($result);
            exit;
            
        case 'update':
            if (!checkAuth()) {
                echo json_encode(['success' => false, 'error' => 'Unauthorized']);
                exit;
            }
            
            $index = intval($input['index']);
            $expectedMtime = isset($input['mtime']) ? intval($input['mtime']) : null;
            
            $games = readDatabase();
            
            if ($index < 0 || $index >= count($games)) {
                echo json_encode(['success' => false, 'error' => 'Invalid game index']);
                exit;
            }
            
            foreach ($input['game'] as $field => $value) {
                if (isset($games[$index][$field])) {
                    $games[$index][$field] = $value;
                }
            }
            
            $result = writeDatabase($games, $expectedMtime);
            echo json_encode($result);
            exit;
            
        case 'delete':
            if (!checkAuth()) {
                echo json_encode(['success' => false, 'error' => 'Unauthorized']);
                exit;
            }
            
            $index = intval($input['index']);
            $expectedMtime = isset($input['mtime']) ? intval($input['mtime']) : null;
            
            $games = readDatabase();
            
            if ($index < 0 || $index >= count($games)) {
                echo json_encode(['success' => false, 'error' => 'Invalid game index']);
                exit;
            }
            
            if ($expectedMtime !== null && filemtime(DAT_FILE) !== $expectedMtime) {
                echo json_encode(['success' => false, 'error' => 'Database modified by another user. Please reload the page.']);
                exit;
            }
            
            if (!backupDatabase(DAT_FILE)) {
                echo json_encode(['success' => false, 'error' => 'Failed to create backup']);
                exit;
            }
            
            array_splice($games, $index, 1);
            
            $result = writeDatabase($games, null);
            echo json_encode($result);
            exit;
            
        case 'duplicate':
            if (!checkAuth()) {
                echo json_encode(['success' => false, 'error' => 'Unauthorized']);
                exit;
            }
            
            $index = intval($input['index']);
            $expectedMtime = isset($input['mtime']) ? intval($input['mtime']) : null;
            
            $games = readDatabase();
            
            if ($index < 0 || $index >= count($games)) {
                echo json_encode(['success' => false, 'error' => 'Invalid game index']);
                exit;
            }
            
            if ($expectedMtime !== null && filemtime(DAT_FILE) !== $expectedMtime) {
                echo json_encode(['success' => false, 'error' => 'Database modified by another user. Please reload the page.']);
                exit;
            }
            
            if (!backupDatabase(DAT_FILE)) {
                echo json_encode(['success' => false, 'error' => 'Failed to create backup']);
                exit;
            }
            
            $originalGame = $games[$index];
            $duplicateGame = $originalGame;
            $duplicateGame['Name'] = 'Copy of ' . $duplicateGame['Name'];
            $duplicateGame['PC-Name'] = 'COPY_' . $duplicateGame['PC-Name'];
            
            array_splice($games, $index + 1, 0, [$duplicateGame]);
            
            $result = writeDatabase($games, null);
            if ($result['success']) {
                $result['newIndex'] = $index + 1;
            }
            echo json_encode($result);
            exit;
            
        case 'savePokes':
            if (!checkAuth()) {
                echo json_encode(['success' => false, 'error' => 'Unauthorized']);
                exit;
            }
            
            $filename = $input['filename'];
            $pathIndex = intval($input['pathIndex']);
            $pokes = $input['pokes'];
            
            $gameDirs = loadGameDirs();
            $letterDir = resolveLetterDir($pathIndex, $gameDirs);
            
            $pathInfo = pathinfo($filename);
            $basename = $pathInfo['filename'];
            
            $pokeDir = './ROMSMINE/' . $letterDir . '/POKES/';
            $pokFilePath = $pokeDir . $basename . '.POK';
            
            $result = savePOKFile($pokFilePath, $pokes);
            echo json_encode($result);
            exit;
            
        default:
            echo json_encode(['success' => false, 'error' => 'Unknown API endpoint']);
            exit;
    }
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SGD Web - Spectrum Games Database</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        
        body {
            font-family: 'Courier New', monospace;
            background-color: #f0f0f0;
            display: flex;
            flex-direction: column;
            min-height: 100vh;
        }
        
        header {
            background-color: #2c3e50;
            color: white;
            padding: 15px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        header h1 {
            margin: 0;
            font-size: 24px;
        }
        
        #auth-bar {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        #auth-bar button {
            padding: 8px 15px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: white;
            color: #2c3e50;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #auth-bar button:hover {
            background-color: #ecf0f1;
        }
        
        main {
            display: flex;
            flex: 1;
            padding: 20px;
            gap: 20px;
            overflow: hidden;
        }
        
        #game-list-panel {
            flex: 2;
            background-color: white;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        
        #game-detail-panel {
            flex: 1;
            background-color: #e8e8e8;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        
        h2 {
            margin-bottom: 15px;
            color: #2c3e50;
            border-bottom: 2px solid #3498db;
            padding-bottom: 5px;
        }
        
        #filters {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
            flex-wrap: wrap;
        }
        
        #filters input {
            padding: 8px 12px;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            min-width: 120px;
        }
        
        #filters button {
            padding: 8px 15px;
            border: none;
            border-radius: 4px;
            background-color: #e74c3c;
            color: white;
            cursor: pointer;
            transition: background-color 0.3s;
        }
        
        #filters button:hover {
            background-color: #c0392b;
        }
        
        #games-container {
            flex: 1;
            overflow-y: auto;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
        }
        
        th {
            background-color: #34495e;
            color: white;
            text-align: left;
            padding: 12px 8px;
            position: sticky;
            top: 0;
            z-index: 10;
        }
        
        td {
            padding: 10px 8px;
            border-bottom: 1px solid #ecf0f1;
        }
        
        tbody tr {
            cursor: pointer;
            transition: background-color 0.2s;
        }
        
        tbody tr:hover {
            background-color: #ecf0f1;
        }
        
        tbody tr.selected {
            background-color: #d4edda;
            border-left: 4px solid #28a745;
        }
        
        #detail-container {
            flex: 1;
            overflow-y: auto;
        }
        
        #action-buttons {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
        }
        
        #action-buttons button {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
            transition: transform 0.1s;
        }
        
        #action-buttons button:active {
            transform: scale(0.98);
        }
        
        #play-btn {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #28a745;
            color: white;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #play-btn:hover:not(:disabled) {
            background-color: #218838;
        }
        
        #play-btn:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }
        
        #save-btn {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #007bff;
            color: white;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #save-btn:hover {
            background-color: #0056b3;
        }
        
        #delete-btn {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #dc3545;
            color: white;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #delete-btn:hover:not(:disabled) {
            background-color: #c82333;
        }
        
        #delete-btn:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }
        
        #duplicate-btn {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #ffc107;
            color: #212529;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #duplicate-btn:hover:not(:disabled) {
            background-color: #e0a800;
        }
        
        #duplicate-btn:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }
        
        #emulator-select {
            padding: 10px 15px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #17a2b8;
            color: white;
            font-weight: bold;
            margin-right: 5px;
        }
        
        #emulator-select:hover {
            background-color: #138496;
        }
        
        #save-btn {
            background-color: #007bff;
            color: white;
            flex: 1;
        }
        
        #action-buttons button:disabled {
            background-color: #95a5a6;
            cursor: not-allowed;
            transform: none;
        }
        
        #game-form {
            margin-bottom: 20px;
        }
        
        .form-row {
            display: flex;
            margin-bottom: 10px;
            align-items: center;
            flex-wrap: wrap;
            gap: 5px;
        }
        
        .form-row label {
            min-width: 100px;
            font-weight: bold;
            color: #2c3e50;
        }
        
        .form-row input {
            padding: 6px 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            background-color: white;
            max-width: 200px;
        }
        
        .form-row input[type="text"] {
            min-width: 100px;
        }
        
        .form-row input:disabled {
            background-color: #f8f9fa;
            cursor: not-allowed;
            color: #6c757d;
        }
        
        #path-display {
            background-color: #fff3cd;
            border: 1px solid #ffc107;
            border-radius: 4px;
            padding: 8px;
            margin-bottom: 15px;
            font-size: 13px;
            color: #856404;
        }
        
        #media-panel {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px solid #dee2e6;
        }
        
        #inlay-container,
        #scrshot-container {
            margin-bottom: 15px;
        }
        
        #inlay-container img,
        #scrshot-container img {
            width: 300px;
            height: 200px;
            object-fit: cover;
            cursor: pointer;
            border: 2px solid #dee2e6;
            border-radius: 5px;
            transition: all 0.3s;
            display: none;
        }
        
        #inlay-container img:hover,
        #scrshot-container img:hover {
            border-color: #007bff;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
        
        #info-container {
            background-color: white;
            padding: 15px;
            border: 1px solid #dee2e6;
            border-radius: 5px;
        }
        
        #info-text {
            white-space: pre-wrap;
            max-height: 200px;
            overflow-y: auto;
            font-family: Arial, sans-serif;
            font-size: 14px;
            line-height: 1.6;
            color: #333;
        }
        
        #error-message {
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            border-radius: 4px;
            padding: 12px;
            margin-bottom: 15px;
            color: #721c24;
            display: none;
        }
        
        #success-message {
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            border-radius: 4px;
            padding: 12px;
            margin-bottom: 15px;
            color: #155724;
            display: none;
        }
        
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0,0,0,0.5);
            z-index: 1000;
            display: none;
        }
        
        .modal-content {
            background-color: white;
            margin: 10% auto;
            padding: 25px;
            border-radius: 8px;
            width: 90%;
            max-width: 400px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            position: fixed;
            top: 10%;
            left: 50%;
            transform: translateX(-50%);
        }
        
        .modal-content.large {
            max-width: 90%;
            width: 90%;
            height: 80vh;
            padding: 15px;
        }
        
        .modal-content h2 {
            margin-top: 0;
            color: #2c3e50;
        }
        
        #login-form input {
            width: 100%;
            padding: 12px;
            margin-bottom: 15px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            box-sizing: border-box;
        }
        
        #login-form button {
            width: 100%;
            padding: 12px;
            margin-bottom: 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
        }
        
        #login-form button[type="submit"] {
            background-color: #28a745;
            color: white;
        }
        
        #login-form button[type="submit"]:hover {
            background-color: #218838;
        }
        
        #login-form button[type="button"] {
            background-color: #6c757d;
            color: white;
        }
        
        #emulator-frame {
            width: 100%;
            height: calc(100% - 40px);
            border: 2px solid #2c3e50;
            border-radius: 4px;
            background-color: #000;
        }
        
        #close-emulator {
            position: absolute;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background-color: #e74c3c;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
        }
        
        #loading {
            text-align: center;
            padding: 40px;
            color: #6c757d;
            font-size: 18px;
        }
        
        #user-display {
            font-weight: bold;
        }
        
        body.dark-mode {
            background-color: #1a1a1a;
            color: #e0e0e0;
        }
        
        body.dark-mode header {
            background-color: #0d1117;
        }
        
        body.dark-mode #game-list-panel,
        body.dark-mode #game-detail-panel {
            background-color: #21262d;
            color: #e0e0e0;
            border: 1px solid #30363d;
        }
        
        body.dark-mode h2 {
            color: #e0e0e0;
            border-bottom-color: #30363d;
        }
        
        body.dark-mode #filters input,
        body.dark-mode #filters select {
            background-color: #0d1117;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode table {
            color: #e0e0e0;
        }
        
        body.dark-mode th {
            background-color: #0d1117;
            color: #e0e0e0;
        }
        
        body.dark-mode td {
            border-bottom-color: #30363d;
        }
        
        body.dark-mode tbody tr:hover {
            background-color: #30363d;
        }
        
        body.dark-mode #path-display {
            background-color: #3b2d2d;
            border-color: #854747;
            color: #ff6b6b;
        }
        
        body.dark-mode #media-panel {
            border-top-color: #30363d;
        }
        
        body.dark-mode #info-container {
            background-color: #0d1117;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode .form-row input {
            background-color: #0d1117;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode .form-row input:disabled {
            background-color: #161b22;
            color: #8b949e;
        }
        
        body.dark-mode .game-card {
            background-color: #21262d;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode .game-card:hover {
            border-color: #58a6ff;
        }
        
        body.dark-mode .game-card-title {
            color: #e0e0e0;
        }
        
        body.dark-mode .game-card-info {
            color: #8b949e;
        }
        
        body.dark-mode .game-card-meta {
            border-top-color: #30363d;
            color: #8b949e;
        }
        
        body.dark-mode .modal-content {
            background-color: #21262d;
            color: #e0e0e0;
        }
        
        body.dark-mode #login-form input {
            background-color: #0d1117;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode #new-poke-form {
            background-color: #0d1117;
            border-color: #30363d;
        }
        
        body.dark-mode #new-poke-form input {
            background-color: #161b22;
            border-color: #30363d;
            color: #e0e0e0;
        }
        
        body.dark-mode #batch-actions {
            background-color: #3b2d2d;
            border-color: #854747;
            color: #ff6b6b;
        }
        
        #dark-mode-btn {
            padding: 8px 15px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: bold;
            transition: background-color 0.3s;
            margin-right: 10px;
        }
        
        #dark-mode-btn:hover {
            filter: brightness(1.2);
        }
        
        #pokes-btn {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #6f42c1;
            color: white;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        
        #pokes-btn:hover:not(:disabled) {
            background-color: #5a32a3;
        }
        
        #pokes-btn:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }
        
        #pokes-modal .modal-content {
            max-height: 85vh;
            display: flex;
            flex-direction: column;
        }
        
        #memory-select {
            padding: 10px 15px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            background-color: #20c997;
            color: white;
            font-weight: bold;
        }
        
        #memory-select:hover {
            background-color: #1aa179;
        }
        
        #pokes-modal h2 {
            flex-shrink: 0;
        }
        
        #pokes-info {
            flex-shrink: 0;
        }
        
        #pokes-actions {
            flex-shrink: 0;
        }
        
        #new-poke-form {
            flex-shrink: 0;
        }
        
        #pokes-container {
            flex: 1;
            overflow: auto;
        }
        
        #pokes-table {
            width: 100%;
            border-collapse: collapse;
        }
        
        #pokes-table th {
            position: sticky;
            top: 0;
            z-index: 10;
        }
        
        #pokes-table tbody tr {
            border-bottom: 1px solid #dee2e6;
        }
        
        #pokes-table tbody tr:hover {
            background-color: #f8f9fa;
        }
        
        #pokes-table tbody td {
            padding: 8px;
            vertical-align: middle;
        }
        
        .poke-action-btn {
            padding: 4px 8px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            font-size: 12px;
            margin: 0 2px;
        }
        
        .delete-poke-btn {
            background-color: #dc3545;
            color: white;
        }
        
        .delete-poke-btn:hover {
            background-color: #c82333;
        }
        
        #view-mode-select {
            padding: 8px 12px;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            background-color: white;
            cursor: pointer;
        }
        
        #games-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 15px;
            padding: 10px;
        }
        
        .game-card {
            background-color: white;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 15px;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            height: 100%;
        }
        
        .game-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            border-color: #3498db;
        }
        
        .game-card.selected {
            background-color: #d4edda;
            border-color: #28a745;
            border-width: 2px;
        }
        
        .game-card-image {
            width: 100%;
            height: 150px;
            object-fit: cover;
            border-radius: 4px;
            margin-bottom: 10px;
            background-color: #f0f0f0;
        }
        
        .game-card-title {
            font-weight: bold;
            font-size: 14px;
            margin-bottom: 5px;
            color: #2c3e50;
        }
        
        .game-card-info {
            font-size: 12px;
            color: #6c757d;
            margin-bottom: 3px;
        }
        
        .game-card-meta {
            margin-top: auto;
            padding-top: 10px;
            border-top: 1px solid #dee2e6;
            font-size: 11px;
            color: #868e96;
        }
    </style>
</head>
<body>
    <header>
        <h1>SGD Web - Spectrum Games Database</h1>
        <div id="auth-bar">
            <button id="dark-mode-btn" style="background-color: #343a40; color: white;">🌙 Dark</button>
            <span id="user-display"></span>
            <button id="login-btn">Login</button>
            <button id="logout-btn" style="display:none">Logout</button>
        </div>
    </header>

    <div id="error-message"></div>
    <div id="success-message"></div>

    <main>
        <div id="game-list-panel">
            <h2>Game List</h2>
            <div id="filters">
                <input type="text" id="filter-name" placeholder="Filter by name">
                <input type="text" id="filter-type" placeholder="Filter by type">
                <input type="text" id="filter-year" placeholder="Filter by year">
                <input type="text" id="filter-letter" placeholder="First letter">
                <select id="filter-memory" style="padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-family: 'Courier New', monospace;">
                    <option value="">All Memory</option>
                    <option value="48">48K</option>
                    <option value="128">128K</option>
                </select>
                <select id="filter-players" style="padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-family: 'Courier New', monospace;">
                    <option value="">All Players</option>
                    <option value="1">1 Player</option>
                    <option value="2">2 Players</option>
                    <option value="3">3+ Players</option>
                </select>
                <button onclick="clearFilters()">Clear</button>
                <select id="view-mode-select" style="margin-left: 10px;">
                    <option value="list">List View</option>
                    <option value="grid">Grid View</option>
                </select>
            </div>
            <div id="games-container">
                <div id="loading">Loading games...</div>
                <div id="batch-actions" style="display:none; padding: 10px; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin-bottom: 10px;">
                    <span style="font-weight: bold; margin-right: 15px;">Batch Actions: <span id="selected-count">0</span> selected</span>
                    <button onclick="batchDeleteSelected()" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 10px;">Delete Selected</button>
                    <button onclick="batchExportSelected()" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Export Selected</button>
                    <button onclick="clearBatchSelection()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Clear Selection</button>
                </div>
                <table id="games-table" style="display:none">
                    <thead>
                        <tr>
                            <th style="width: 40px;"><input type="checkbox" id="select-all-games" onchange="toggleSelectAll(this)"></th>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Year</th>
                            <th>PC-Name</th>
                            <th>Author</th>
                        </tr>
                    </thead>
                    <tbody id="games-body">
                    </tbody>
                </table>
                <div id="games-grid" style="display:none; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px; padding: 10px;">
                </div>
            </div>
        </div>

        <div id="game-detail-panel">
            <h2>Game Details</h2>
            <div id="detail-container">
                <div id="action-buttons">
                    <select id="emulator-select">
                        <option value="qaop">QAOP</option>
                        <option value="jsspeccy">JSSpeccy</option>
                        <option value="zesarux">ZEsarUX</option>
                    </select>
                    <select id="memory-select" style="margin-left: 5px;">
                        <option value="48">48K</option>
                        <option value="128">128K</option>
                    </select>
                    <button id="play-btn" disabled>PLAY</button>
                    <button id="save-btn" style="display:none">SAVE</button>
                    <button id="duplicate-btn" style="display:none" disabled>Duplicate</button>
                    <button id="delete-btn" style="display:none" disabled>Delete</button>
                    <button id="pokes-btn" style="display:none" disabled>POKES</button>
                </div>

                <form id="game-form">
                    <input type="hidden" id="form-index" value="-1">
                    
                    <div class="form-row">
                        <label>Name:</label>
                        <input type="text" id="form-Name" maxlength="36" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Publisher:</label>
                        <input type="text" id="form-Publisher" maxlength="36" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Author:</label>
                        <input type="text" id="form-Author" maxlength="100" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Year:</label>
                        <input type="text" id="form-Year" maxlength="4" disabled>
                        <label>Memory:</label>
                        <input type="text" id="form-Memory" maxlength="3" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Players:</label>
                        <input type="text" id="form-NoOfPlayers" maxlength="1" disabled>
                        <label>Together:</label>
                        <input type="text" id="form-Together" maxlength="1" disabled>
                        <label>Score:</label>
                        <input type="text" id="form-Score" maxlength="3" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>PC-Name:</label>
                        <input type="text" id="form-PC-Name" maxlength="12" disabled>
                        <label>Type:</label>
                        <input type="text" id="form-Type" maxlength="7" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Joysticks:</label>
                        <input type="text" id="form-Joysticks" maxlength="5" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Orig_screen:</label>
                        <input type="text" id="form-Orig_screen" maxlength="1" disabled>
                        <label>Origin:</label>
                        <input type="text" id="form-Origin" maxlength="1" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>FloppyId:</label>
                        <input type="text" id="form-FloppyId" maxlength="4" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>Emul_override:</label>
                        <input type="text" id="form-Emul_override" maxlength="2" disabled>
                        <label>AYSound:</label>
                        <input type="text" id="form-AYSound" maxlength="1" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>MultiLoad:</label>
                        <input type="text" id="form-MultiLoad" maxlength="1" disabled>
                        <label>Language:</label>
                        <input type="text" id="form-Language" maxlength="3" disabled>
                    </div>
                    
                    <div class="form-row">
                        <label>PathIndex:</label>
                        <input type="text" id="form-PathIndex" maxlength="3" disabled>
                        <label>FileSize:</label>
                        <input type="text" id="form-FileSize" maxlength="7" disabled>
                    </div>
                    
                    <div id="path-display"></div>
                </form>

                <div id="media-panel">
                    <div id="inlay-container">
                        <img id="inlay-img" alt="Inlay">
                    </div>
                    
                    <div id="scrshot-container">
                        <img id="scrshot-img" alt="Screenshot">
                    </div>
                    
                    <div id="info-container">
                        <pre id="info-text">Select a game to view details</pre>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <div id="login-modal" class="modal-overlay">
        <div class="modal-content">
            <h2>Login</h2>
            <form id="login-form">
                <input type="text" id="username" placeholder="Username" required>
                <input type="password" id="password" placeholder="Password" required>
                <button type="submit">Login</button>
                <button type="button" onclick="closeLoginModal()">Cancel</button>
            </form>
        </div>
    </div>

    <div id="emulator-modal" class="modal-overlay">
        <div class="modal-content large">
            <button id="close-emulator" onclick="closeEmulator()">Close Emulator</button>
            <iframe id="emulator-frame" src="" allowfullscreen></iframe>
        </div>
    </div>

    <div id="pokes-modal" class="modal-overlay">
        <div class="modal-content large">
            <h2>Poke Editor</h2>
            <div id="pokes-info" style="margin-bottom: 15px; font-size: 14px; color: #666;"></div>
            
            <div id="pokes-actions" style="display: flex; gap: 10px; margin-bottom: 15px;">
                <button id="add-poke-btn" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">Add Poke</button>
                <button id="save-pokes-btn" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Save Pokes</button>
                <button id="apply-pokes-btn" style="padding: 8px 15px; background-color: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer;">Apply & Download</button>
                <button onclick="closePokesModal()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
            
            <div id="new-poke-form" style="display: none; background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 15px; border: 1px solid #dee2e6;">
                <h3 style="margin-top: 0; color: #2c3e50;">New Poke</h3>
                <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
                    <div style="flex: 1; min-width: 200px;">
                        <label style="display: block; font-weight: bold; margin-bottom: 5px;">Description:</label>
                        <input type="text" id="poke-description" style="width: 100%; padding: 6px; border: 1px solid #ccc; border-radius: 4px;" placeholder="e.g. Infinite Lives">
                    </div>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <div>
                        <label style="display: block; font-weight: bold; margin-bottom: 5px;">Address (16384-65535):</label>
                        <input type="number" id="poke-address" style="width: 120px; padding: 6px; border: 1px solid #ccc; border-radius: 4px;" min="16384" max="65535" placeholder="e.g. 32768">
                    </div>
                    <div>
                        <label style="display: block; font-weight: bold; margin-bottom: 5px;">Value (0-255):</label>
                        <input type="number" id="poke-value" style="width: 100px; padding: 6px; border: 1px solid #ccc; border-radius: 4px;" min="0" max="255" placeholder="e.g. 255">
                    </div>
                    <div style="display: flex; align-items: flex-end;">
                        <button onclick="confirmAddPoke()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; margin-bottom: 1px;">Add</button>
                        <button onclick="cancelAddPoke()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 5px; margin-bottom: 1px;">Cancel</button>
                    </div>
                </div>
            </div>
            
            <div id="pokes-container" style="max-height: 400px; overflow-y: auto; border: 1px solid #dee2e6; border-radius: 5px;">
                <table id="pokes-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #34495e; color: white; position: sticky; top: 0;">
                            <th style="padding: 10px; text-align: left;">Description</th>
                            <th style="padding: 10px; text-align: left;">Address</th>
                            <th style="padding: 10px; text-align: left;">Value</th>
                            <th style="padding: 10px; text-align: center;">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="pokes-body">
                    </tbody>
                </table>
                <div id="no-pokes" style="padding: 40px; text-align: center; color: #6c757d;">
                    No pokes defined for this game
                </div>
            </div>
        </div>
    </div>

    <script>
    const state = {
        games: [],
        filteredGames: [],
        selectedGame: null,
        isAuthenticated: false,
        username: null,
        gameDirs: [],
        selectedGamePath: null,
        dbMtime: 0,
        pokes: [],
        pokFile: null,
        viewMode: 'list',
        selectedGames: new Set()
    };

    async function apiCall(endpoint, method = 'GET', data = null) {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        try {
            const response = await fetch('?api=' + endpoint, options);
            return await response.json();
        } catch (error) {
            console.error('API call failed:', error);
            return { success: false, error: 'Network error' };
        }
    }

    function showError(message) {
        const errorDiv = document.getElementById('error-message');
        const successDiv = document.getElementById('success-message');
        
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
        
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    function showSuccess(message) {
        const successDiv = document.getElementById('success-message');
        const errorDiv = document.getElementById('error-message');
        
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        errorDiv.style.display = 'none';
        
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    }

    async function init() {
        await loadGames();
        await loadGameDirs();
        await checkAuth();
        renderGames();
    }

    async function loadGames() {
        const response = await apiCall('list');
        if (response.success) {
            state.games = response.games;
            state.filteredGames = [...state.games];
            state.dbMtime = response.mtime || 0;
            
            document.getElementById('loading').style.display = 'none';
            document.getElementById('games-table').style.display = 'table';
        } else {
            showError('Failed to load games: ' + (response.error || 'Unknown error'));
        }
    }

    async function loadGameDirs() {
        const response = await apiCall('gameDirs');
        if (response.success) {
            state.gameDirs = response.dirs;
        }
    }

    async function checkAuth() {
        const response = await apiCall('auth');
        if (response.success) {
            state.isAuthenticated = response.authenticated;
            state.username = response.username;
            updateAuthUI();
        }
    }

    function updateAuthUI() {
        const loginBtn = document.getElementById('login-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const userDisplay = document.getElementById('user-display');
        
        if (state.isAuthenticated) {
            loginBtn.style.display = 'none';
            logoutBtn.style.display = 'inline';
            userDisplay.textContent = 'Welcome, ' + state.username;
            enableEditing(true);
        } else {
            loginBtn.style.display = 'inline';
            logoutBtn.style.display = 'none';
            userDisplay.textContent = '';
            enableEditing(false);
        }
    }

    function enableEditing(enabled) {
        const saveBtn = document.getElementById('save-btn');
        const deleteBtn = document.getElementById('delete-btn');
        const duplicateBtn = document.getElementById('duplicate-btn');
        const pokesBtn = document.getElementById('pokes-btn');
        const formInputs = document.querySelectorAll('#game-form input:not([type="hidden"])');
        
        if (enabled && state.selectedGame) {
            saveBtn.style.display = 'inline';
            deleteBtn.style.display = 'inline';
            duplicateBtn.style.display = 'inline';
            pokesBtn.style.display = 'inline';
            deleteBtn.disabled = false;
            duplicateBtn.disabled = false;
            pokesBtn.disabled = false;
            formInputs.forEach(input => input.disabled = false);
        } else {
            saveBtn.style.display = 'none';
            deleteBtn.style.display = 'none';
            duplicateBtn.style.display = 'none';
            pokesBtn.style.display = 'none';
            deleteBtn.disabled = true;
            duplicateBtn.disabled = true;
            pokesBtn.disabled = true;
            formInputs.forEach(input => input.disabled = true);
        }
    }

    function renderGames() {
        if (state.viewMode === 'grid') {
            renderGamesGrid();
        } else {
            renderGamesList();
        }
    }
    
    function renderGamesList() {
        const tbody = document.getElementById('games-body');
        tbody.innerHTML = '';
        
        state.filteredGames.forEach((game) => {
            const originalIndex = state.games.indexOf(game);
            const tr = document.createElement('tr');
            tr.dataset.index = originalIndex;
            const isSelected = state.selectedGames.has(originalIndex);
            tr.innerHTML = `
                <td><input type="checkbox" class="game-checkbox" data-index="${originalIndex}" ${isSelected ? 'checked' : ''} onchange="toggleGameSelection(${originalIndex}, this)"></td>
                <td><strong>${escapeHtml(game.Name)}</strong></td>
                <td>${escapeHtml(game.Type)}</td>
                <td>${escapeHtml(game.Year)}</td>
                <td>${escapeHtml(game['PC-Name'])}</td>
                <td>${escapeHtml(game.Author)}</td>
            `;
            
            tr.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    selectGame(originalIndex);
                }
            });
            tbody.appendChild(tr);
        });
    }
    
    function renderGamesGrid() {
        const grid = document.getElementById('games-grid');
        grid.innerHTML = '';
        
        state.filteredGames.forEach((game) => {
            const originalIndex = state.games.indexOf(game);
            const pathIndex = game['PathIndex'];
            const letterDir = resolveLetterDirJS(pathIndex);
            
            const card = document.createElement('div');
            card.className = 'game-card';
            card.dataset.index = originalIndex;
            
            const letterDirClean = letterDir.replace(/\//g, '');
            const pcName = game['PC-Name'];
            const inlayPath = 'ROMSMINE/' + letterDir + '/INLAYS/' + pcName + '.GIF';
            
            card.innerHTML = `
                <img class="game-card-image" src="${inlayPath}" alt="${escapeHtml(game.Name)}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 150%22><rect fill=%22%23f0f0f0%22 width=%22200%22 height=%22150%22/><text fill=%22%23999%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22>No Image</text></svg>'">
                <div class="game-card-title">${escapeHtml(game.Name)}</div>
                <div class="game-card-info">Type: ${escapeHtml(game.Type)}</div>
                <div class="game-card-info">Year: ${escapeHtml(game.Year)}</div>
                <div class="game-card-meta">
                    <div>${escapeHtml(game.Publisher)}</div>
                    <div>Memory: ${escapeHtml(game.Memory)}K</div>
                </div>
            `;
            
            card.addEventListener('click', () => selectGame(originalIndex));
            grid.appendChild(card);
        });
    }
    
    function setViewMode(mode) {
        state.viewMode = mode;
        
        const table = document.getElementById('games-table');
        const grid = document.getElementById('games-grid');
        
        if (mode === 'grid') {
            table.style.display = 'none';
            grid.style.display = 'grid';
        } else {
            table.style.display = 'table';
            grid.style.display = 'none';
        }
        
        renderGames();
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async function selectGame(index) {
        if (state.viewMode === 'grid') {
            document.querySelectorAll('.game-card').forEach(card => {
                card.classList.remove('selected');
            });
            
            const selectedCard = document.querySelector('.game-card[data-index="' + index + '"]');
            if (selectedCard) {
                selectedCard.classList.add('selected');
            }
        } else {
            document.querySelectorAll('#games-body tr').forEach(tr => {
                tr.classList.remove('selected');
            });
            
            const selectedRow = document.querySelector('tr[data-index="' + index + '"]');
            if (selectedRow) {
                selectedRow.classList.add('selected');
            }
        }
        
        const game = state.games[index];
        state.selectedGame = game;
        
        Object.keys(game).forEach(field => {
            const input = document.getElementById('form-' + field);
            if (input) {
                input.value = game[field];
            }
        });
        
        document.getElementById('form-index').value = index;
        
        document.getElementById('play-btn').disabled = false;
        if (state.isAuthenticated) {
            enableEditing(true);
        }
        
        await loadGameMedia(game);
    }

    async function loadGameMedia(game) {
        const response = await apiCall(
            'getFilenames&filename=' + encodeURIComponent(game['PC-Name']) + '&pathIndex=' + game['PathIndex']
        );
        
        if (response.success) {
            state.selectedGamePath = response.gamePath;
            
            const pathDisplay = document.getElementById('path-display');
            pathDisplay.textContent = 'Directory: ' + (response.letterDir || 'Unknown');
            
            const inlayImg = document.getElementById('inlay-img');
            if (response.inlayPath) {
                inlayImg.src = response.inlayPath;
                inlayImg.onload = () => inlayImg.style.display = 'block';
                inlayImg.onerror = () => inlayImg.style.display = 'none';
            }
            
            const scrshotImg = document.getElementById('scrshot-img');
            if (response.scrshotPath) {
                scrshotImg.src = response.scrshotPath;
                scrshotImg.onload = () => scrshotImg.style.display = 'block';
                scrshotImg.onerror = () => scrshotImg.style.display = 'none';
            }
            
            const infoText = document.getElementById('info-text');
            if (response.txtPath) {
                try {
                    const infoResponse = await fetch(response.txtPath);
                    const text = await infoResponse.text();
                    infoText.textContent = text;
                } catch (e) {
                    infoText.textContent = 'No description available';
                }
            } else {
                infoText.textContent = 'No description available';
            }
        }
    }

    function filterGames() {
        const nameFilter = document.getElementById('filter-name').value.toLowerCase();
        const typeFilter = document.getElementById('filter-type').value.toLowerCase();
        const yearFilter = document.getElementById('filter-year').value.toLowerCase();
        const letterFilter = document.getElementById('filter-letter').value.toLowerCase();
        const memoryFilter = document.getElementById('filter-memory').value;
        const playersFilter = document.getElementById('filter-players').value;
        
        state.filteredGames = state.games.filter(game => {
            const nameMatch = game.Name.toLowerCase().includes(nameFilter);
            const typeMatch = game.Type.toLowerCase().includes(typeFilter);
            const yearMatch = game.Year.includes(yearFilter);
            const letterMatch = !letterFilter || game.Name.toLowerCase().startsWith(letterFilter);
            const memoryMatch = !memoryFilter || game.Memory === memoryFilter;
            const playersMatch = !playersFilter || 
                (playersFilter === '3' ? parseInt(game.NoOfPlayers) >= 3 : game.NoOfPlayers === playersFilter);
            
            return nameMatch && typeMatch && yearMatch && letterMatch && memoryMatch && playersMatch;
        });
        
        renderGames();
    }

    function clearFilters() {
        document.getElementById('filter-name').value = '';
        document.getElementById('filter-type').value = '';
        document.getElementById('filter-year').value = '';
        document.getElementById('filter-letter').value = '';
        document.getElementById('filter-memory').value = '';
        document.getElementById('filter-players').value = '';
        filterGames();
    }

    function showLoginModal() {
        document.getElementById('login-modal').style.display = 'block';
    }

    function closeLoginModal() {
        document.getElementById('login-modal').style.display = 'none';
        document.getElementById('login-form').reset();
    }

    async function handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const response = await apiCall('login', 'POST', { username: username, password: password });
        
        if (response.success) {
            state.isAuthenticated = true;
            state.username = response.username;
            updateAuthUI();
            closeLoginModal();
            showSuccess('Logged in successfully as ' + response.username);
        } else {
            showError(response.error || 'Login failed');
        }
    }

    async function handleLogout() {
        const response = await apiCall('logout', 'POST');
        if (response.success) {
            state.isAuthenticated = false;
            state.username = null;
            updateAuthUI();
            showSuccess('Logged out successfully');
        }
    }

    async function saveGame() {
        const index = parseInt(document.getElementById('form-index').value);
        
        const gameData = {};
        const inputs = document.querySelectorAll('#game-form input:not([type="hidden"])');
        inputs.forEach(input => {
            const field = input.id.replace('form-', '');
            gameData[field] = input.value;
        });
        
        const response = await apiCall('update', 'POST', {
            index: index,
            mtime: state.dbMtime,
            game: gameData
        });
        
        if (response.success) {
            showSuccess('Game saved successfully!');
            await loadGames();
            renderGames();
            if (state.selectedGame) {
                const newIndex = state.games.findIndex(g => g['PC-Name'] === gameData['PC-Name']);
                if (newIndex >= 0) {
                    selectGame(newIndex);
                }
            }
        } else {
            showError(response.error || 'Save failed');
        }
    }

    async function deleteGame() {
        const index = parseInt(document.getElementById('form-index').value);
        const gameName = state.selectedGame ? state.selectedGame.Name : 'this game';
        
        if (!confirm('Are you sure you want to delete "' + gameName + '"?')) {
            return;
        }
        
        const response = await apiCall('delete', 'POST', {
            index: index,
            mtime: state.dbMtime
        });
        
        if (response.success) {
            showSuccess('Game deleted successfully!');
            await loadGames();
            renderGames();
            state.selectedGame = null;
            document.getElementById('game-form').reset();
            document.getElementById('form-index').value = -1;
            enableEditing(false);
            document.getElementById('play-btn').disabled = true;
        } else {
            showError(response.error || 'Delete failed');
        }
    }

    async function duplicateGame() {
        const index = parseInt(document.getElementById('form-index').value);
        const gameName = state.selectedGame ? state.selectedGame.Name : 'this game';
        
        if (!confirm('Are you sure you want to duplicate "' + gameName + '"?')) {
            return;
        }
        
        const response = await apiCall('duplicate', 'POST', {
            index: index,
            mtime: state.dbMtime
        });
        
        if (response.success) {
            showSuccess('Game duplicated successfully!');
            await loadGames();
            renderGames();
            if (typeof response.newIndex !== 'undefined' && response.newIndex >= 0) {
                selectGame(response.newIndex);
            }
        } else {
            showError(response.error || 'Duplicate failed');
        }
    }

    function launchEmulator() {
        if (!state.selectedGame || !state.selectedGamePath) {
            showError('No game selected');
            return;
        }
        
        const pcName = document.getElementById('form-PC-Name').value;
        const pathIndex = state.selectedGame['PathIndex'];
        const selectedEmulatorId = document.getElementById('emulator-select').value;
        const memoryMode = document.getElementById('memory-select').value;
        
        const actualFilename = getActualFilenameJS(pcName, pathIndex);
        const gamePath = state.selectedGamePath + '/' + actualFilename;
        
        const emulatorUrl = getEmulatorUrl(selectedEmulatorId, gamePath, memoryMode);
        
        document.getElementById('emulator-frame').src = emulatorUrl;
        document.getElementById('emulator-modal').style.display = 'block';
    }

    function getEmulatorUrl(emulatorId, gamePath, memoryMode) {
        const emulators = <?php echo json_encode($EMULATORS); ?>;
        const emulator = emulators[emulatorId];
        
        if (emulator && emulator.url_pattern) {
            return emulator.url_pattern.replace('{file}', encodeURIComponent(gamePath));
        }
        
        return 'QAOP/qaop.html?#l=' + encodeURIComponent(gamePath);
    }

    function getActualFilenameJS(filename, pathIndex) {
        return filename;
    }

    function closeEmulator() {
        document.getElementById('emulator-modal').style.display = 'none';
        document.getElementById('emulator-frame').src = '';
    }

    async function openPokesModal() {
        if (!state.selectedGame) {
            showError('No game selected');
            return;
        }
        
        const pcName = state.selectedGame['PC-Name'];
        const pathIndex = state.selectedGame['PathIndex'];
        
        document.getElementById('pokes-info').textContent = 'Game: ' + state.selectedGame.Name + ' (' + pcName + ')';
        
        const response = await apiCall(
            'getPokes&filename=' + encodeURIComponent(pcName) + '&pathIndex=' + pathIndex
        );
        
        if (response.success) {
            state.pokes = response.pokes || [];
            state.pokFile = response.pokFile;
            renderPokes();
            document.getElementById('pokes-modal').style.display = 'block';
        } else {
            showError('Failed to load pokes: ' + (response.error || 'Unknown error'));
        }
    }

    function closePokesModal() {
        document.getElementById('pokes-modal').style.display = 'none';
        cancelAddPoke();
    }

    function renderPokes() {
        const tbody = document.getElementById('pokes-body');
        const noPokes = document.getElementById('no-pokes');
        
        tbody.innerHTML = '';
        
        if (state.pokes.length === 0) {
            noPokes.style.display = 'block';
            document.getElementById('pokes-table').style.display = 'none';
        } else {
            noPokes.style.display = 'none';
            document.getElementById('pokes-table').style.display = 'table';
            
            state.pokes.forEach((poke, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${escapeHtml(poke.description || 'No description')}</td>
                    <td>${poke.address}</td>
                    <td>${poke.value}</td>
                    <td style="text-align: center;">
                        <button class="poke-action-btn delete-poke-btn" onclick="deletePoke(${index})">Delete</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    function showAddPokeForm() {
        document.getElementById('new-poke-form').style.display = 'block';
        document.getElementById('poke-description').value = '';
        document.getElementById('poke-address').value = '';
        document.getElementById('poke-value').value = '';
        document.getElementById('poke-description').focus();
    }

    function cancelAddPoke() {
        document.getElementById('new-poke-form').style.display = 'none';
        document.getElementById('poke-description').value = '';
        document.getElementById('poke-address').value = '';
        document.getElementById('poke-value').value = '';
    }

    function confirmAddPoke() {
        const description = document.getElementById('poke-description').value.trim();
        const address = parseInt(document.getElementById('poke-address').value);
        const value = parseInt(document.getElementById('poke-value').value);
        
        if (!description) {
            showError('Please enter a description');
            return;
        }
        
        if (isNaN(address) || address < 16384 || address > 65535) {
            showError('Please enter a valid address (16384-65535)');
            return;
        }
        
        if (isNaN(value) || value < 0 || value > 255) {
            showError('Please enter a valid value (0-255)');
            return;
        }
        
        state.pokes.push({
            description: description,
            address: address,
            value: value,
            bank: 8,
            original: 0
        });
        
        renderPokes();
        cancelAddPoke();
    }

    function deletePoke(index) {
        if (!confirm('Are you sure you want to delete this poke?')) {
            return;
        }
        
        state.pokes.splice(index, 1);
        renderPokes();
    }

    async function savePokes() {
        if (!state.selectedGame) {
            showError('No game selected');
            return;
        }
        
        const pcName = state.selectedGame['PC-Name'];
        const pathIndex = state.selectedGame['PathIndex'];
        
        const response = await apiCall('savePokes', 'POST', {
            filename: pcName,
            pathIndex: pathIndex,
            pokes: state.pokes
        });
        
        if (response.success) {
            showSuccess('Pokes saved successfully!');
        } else {
            showError('Failed to save pokes: ' + (response.error || 'Unknown error'));
        }
    }

    async function applyPokesAndDownload() {
        if (!state.selectedGame) {
            showError('No game selected');
            return;
        }
        
        if (state.pokes.length === 0) {
            showError('No pokes to apply');
            return;
        }
        
        const pcName = state.selectedGame['PC-Name'];
        const pathIndex = state.selectedGame['PathIndex'];
        const letterDir = resolveLetterDirJS(pathIndex);
        
        const gamePath = 'ROMSMINE/' + letterDir + '/' + getActualFilenameJS(pcName, pathIndex);
        
        const pokesString = state.pokes.map(p => p.address + ',' + p.value).join(':');
        
        const url = 'pokesgd.php?file=' + encodeURIComponent(gamePath) + '&POKES=' + encodeURIComponent(pokesString);
        
        window.open(url, '_blank');
        
        showSuccess('Pokes applied! Check new tab for download.');
    }

    function resolveLetterDirJS(pathIndex) {
        if (!state.gameDirs || pathIndex < 0 || pathIndex >= state.gameDirs.length) {
            return '';
        }
        
        const fullPath = state.gameDirs[pathIndex];
        const prefix = 'E:/OPT/SPECTRUM/ROMSMINE/';
        
        if (fullPath.indexOf(prefix) === 0) {
            let letterDir = fullPath.substring(prefix.length);
            letterDir = letterDir.replace(/\\/g, '/');
            letterDir = letterDir.replace(/^\/+/, '');
            return letterDir;
        }
        
        const parts = fullPath.split(/[\/\\]/);
        return parts[parts.length - 1] || fullPath;
    }

    function toggleSelectAll(checkbox) {
        const checkboxes = document.querySelectorAll('.game-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = checkbox.checked;
            const index = parseInt(cb.dataset.index);
            if (checkbox.checked) {
                state.selectedGames.add(index);
            } else {
                state.selectedGames.delete(index);
            }
        });
        updateBatchActions();
    }
    
    function toggleGameSelection(index, checkbox) {
        if (checkbox.checked) {
            state.selectedGames.add(index);
        } else {
            state.selectedGames.delete(index);
        }
        updateBatchActions();
    }
    
    function updateBatchActions() {
        const batchActions = document.getElementById('batch-actions');
        const selectAll = document.getElementById('select-all-games');
        const selectedCount = document.getElementById('selected-count');
        
        if (state.selectedGames.size > 0) {
            batchActions.style.display = 'block';
            selectedCount.textContent = state.selectedGames.size;
        } else {
            batchActions.style.display = 'none';
        }
    }
    
    function clearBatchSelection() {
        state.selectedGames.clear();
        document.querySelectorAll('.game-checkbox').forEach(cb => cb.checked = false);
        if (document.getElementById('select-all-games')) {
            document.getElementById('select-all-games').checked = false;
        }
        updateBatchActions();
    }
    
    async function batchDeleteSelected() {
        if (state.selectedGames.size === 0) {
            showError('No games selected');
            return;
        }
        
        const count = state.selectedGames.size;
        if (!confirm('Are you sure you want to delete ' + count + ' selected game(s)? This action cannot be undone.')) {
            return;
        }
        
        let successCount = 0;
        let errorCount = 0;
        
        for (const index of state.selectedGames) {
            const response = await apiCall('delete', 'POST', {
                index: index,
                mtime: state.dbMtime
            });
            
            if (response.success) {
                successCount++;
            } else {
                errorCount++;
            }
        }
        
        if (successCount > 0) {
            showSuccess('Deleted ' + successCount + ' game(s)' + (errorCount > 0 ? ', ' + errorCount + ' failed' : ''));
            await loadGames();
            renderGames();
            clearBatchSelection();
            state.selectedGame = null;
            document.getElementById('game-form').reset();
            document.getElementById('form-index').value = -1;
            enableEditing(false);
            document.getElementById('play-btn').disabled = true;
        } else {
            showError('Failed to delete games');
        }
    }
    
    function batchExportSelected() {
        if (state.selectedGames.size === 0) {
            showError('No games selected');
            return;
        }
        
        const selectedGamesList = Array.from(state.selectedGames).map(index => state.games[index]);
        
        const csvContent = "data:text/csv;charset=utf-8," 
            + "Name,Publisher,Author,Year,Memory,Players,Type,PC-Name\n"
            + selectedGamesList.map(game => {
                return [
                    '"' + game.Name.replace(/"/g, '""') + '"',
                    '"' + game.Publisher.replace(/"/g, '""') + '"',
                    '"' + game.Author.replace(/"/g, '""') + '"',
                    game.Year,
                    game.Memory,
                    game.NoOfPlayers,
                    '"' + game.Type.replace(/"/g, '""') + '"',
                    '"' + game['PC-Name'].replace(/"/g, '""') + '"'
                ].join(',');
            }).join('\n');
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "games_export_" + new Date().toISOString().slice(0, 10) + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showSuccess('Exported ' + state.selectedGames.size + ' game(s) to CSV');
    }
    
    function toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const btn = document.getElementById('dark-mode-btn');
        if (document.body.classList.contains('dark-mode')) {
            btn.textContent = '☀️ Light';
            btn.style.backgroundColor = '#f0f0f0';
            btn.style.color = '#212529';
            localStorage.setItem('darkMode', 'true');
        } else {
            btn.textContent = '🌙 Dark';
            btn.style.backgroundColor = '#343a40';
            btn.style.color = 'white';
            localStorage.setItem('darkMode', 'false');
        }
    }
    
    function loadDarkModePreference() {
        const darkMode = localStorage.getItem('darkMode');
        if (darkMode === 'true') {
            document.body.classList.add('dark-mode');
            const btn = document.getElementById('dark-mode-btn');
            if (btn) {
                btn.textContent = '☀️ Light';
                btn.style.backgroundColor = '#f0f0f0';
                btn.style.color = '#212529';
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        init();
        loadDarkModePreference();
        
        document.getElementById('filter-name').addEventListener('input', filterGames);
        document.getElementById('filter-type').addEventListener('input', filterGames);
        document.getElementById('filter-year').addEventListener('input', filterGames);
        document.getElementById('filter-letter').addEventListener('input', filterGames);
        document.getElementById('filter-memory').addEventListener('change', filterGames);
        document.getElementById('filter-players').addEventListener('change', filterGames);
        document.getElementById('view-mode-select').addEventListener('change', (e) => {
            setViewMode(e.target.value);
        });
        document.getElementById('dark-mode-btn').addEventListener('click', toggleDarkMode);
        
        document.getElementById('login-btn').addEventListener('click', showLoginModal);
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        
        document.getElementById('play-btn').addEventListener('click', launchEmulator);
        document.getElementById('save-btn').addEventListener('click', saveGame);
        document.getElementById('delete-btn').addEventListener('click', deleteGame);
        document.getElementById('duplicate-btn').addEventListener('click', duplicateGame);
        document.getElementById('pokes-btn').addEventListener('click', openPokesModal);
        
        document.getElementById('add-poke-btn').addEventListener('click', showAddPokeForm);
        document.getElementById('save-pokes-btn').addEventListener('click', savePokes);
        document.getElementById('apply-pokes-btn').addEventListener('click', applyPokesAndDownload);
        
        document.getElementById('inlay-img').addEventListener('click', function() {
            this.style.width = this.style.width === '100%' ? '300px' : '100%';
            this.style.height = this.style.width === '100%' ? 'auto' : '200px';
            this.style.objectFit = this.style.width === '100%' ? 'contain' : 'cover';
        });
        
        document.getElementById('scrshot-img').addEventListener('click', function() {
            this.style.width = this.style.width === '100%' ? '300px' : '100%';
            this.style.height = this.style.width === '100%' ? 'auto' : '200px';
            this.style.objectFit = this.style.width === '100%' ? 'contain' : 'cover';
        });
        
        document.getElementById('login-modal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeLoginModal();
            }
        });
        
        document.getElementById('pokes-modal').addEventListener('click', function(e) {
            if (e.target === this) {
                closePokesModal();
            }
        });
    });
    </script>
</body>
</html>
