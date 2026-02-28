<?php
$save_to_file = true;
$show_data_in_screen = true;
$require_password = false;
$secret_password = "";
$debug = isset($_GET["debug"]) ? true : false;

if($debug) echo "<h2>Debug Mode: ON</h2>";

// Security: Check password if required
if ($require_password) {
    $secret_password = "your_secret_password_here"; // Change this to your desired password
    if (!isset($_POST["game_password"]) || $_POST["game_password"] !== $secret_password) {
        $save_to_file = false;
        if ($show_data_in_screen) {
            echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>🔒 Incorrect Password</h3><p>You need to enter the correct password to save a robot file.</p></div>";
        }
    }
}

// Open template file
$template_file = "bots/template-gr.js";
if (!file_exists($template_file)) {
    if ($show_data_in_screen) {
        echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>❌ Template File Not Found</h3><p>Could not find: $template_file</p></div>";
    }
    $save_to_file = false;
} else {
    $data = file_get_contents($template_file);
    if($debug) echo "<h2>Template file loaded successfully</h2>";
}

// Validate robot name
$tankname = isset($_POST["tankname"]) ? trim($_POST["tankname"]) : "";

if ($tankname === "") {
    if ($show_data_in_screen) {
        echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>⚠️ No Robot Name</h3><p>Please enter a name for your robot.</p></div>";
    }
    $save_to_file = false;
} elseif (mb_strlen($tankname) < 3) {
    if ($show_data_in_screen) {
        echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>⚠️ Name Too Short</h3><p>Robot name must be at least 3 characters.</p></div>";
    }
    $save_to_file = false;
} elseif (!preg_match('/^[a-z0-9_]+$/', $tankname)) {
    if ($show_data_in_screen) {
        echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>⚠️ Invalid Name</h3><p>Robot name must contain only lowercase letters (a-z), numbers (0-9), and underscores (_).</p></div>";
    }
    $save_to_file = false;
}

// Validate and sanitize input fields
$sanitizers = array(
    "startRound" => function($str) {
        return str_replace("/*startRound*/", "//", $str);
    },
    "run" => function($str) {
        return str_replace("/*run*/", "//", $str);
    },
    "onHitWall" => function($str) {
        return str_replace("/*onHitWall*/", "//", $str);
    },
    "onHitByBullet" => function($str) {
        return str_replace("/*onHitByBullet*/", "//", $str);
    },
    "onBulletHitRobot" => function($str) {
        return str_replace("/*onBulletHitRobot*/", "//", $str);
    },
    "onBulletHitWall" => function($str) {
        return str_replace("/*onBulletHitWall*/", "//", $str);
    },
    "onScannedRobot" => function($str) {
        return str_replace("/*onScannedRobot*/", "//", $str);
    }
);

// Replace template placeholders with user code
foreach ($sanitizers as $key => $sanitizer) {
    if (isset($_POST[$key])) {
        $userCode = $_POST[$key];
        // Remove comment markers from user input
        $cleanCode = $sanitizer($userCode);
        $data = str_replace("/*" . $key . "*/", $cleanCode, $data);
    }
}

if ($debug) echo "<h2>After replacements</h2>";

// Replace robot name
$data = str_replace("---TEMPLATE PLEASE RENAME---", $tankname, $data);

// Check for empty methods and add placeholder comments
$emptyMethods = array("startRound", "run", "onHitWall", "onHitByBullet", "onBulletHitRobot", "onBulletHitWall", "onScannedRobot");
foreach ($emptyMethods as $method) {
    $placeholder = "/*" . $method . "*/";
    if (strpos($data, $placeholder . "    //") === false && strpos($data, $placeholder . "\n") === false) {
        if (!isset($_POST[$method]) || trim($_POST[$method]) === "") {
            $data = str_replace($placeholder, $placeholder . " // " . $method . " method not implemented", $data);
        }
    }
}

// Save the robot file
if ($save_to_file) {
    $filename = "bots/" . $tankname . ".js";
    if (file_exists($filename)) {
        if ($show_data_in_screen) {
            echo "<div style='background: #fff3cd; color: #856404; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>⚠️ File Exists</h3><p>A robot named '<strong>$tankname</strong>' already exists. Please choose a different name.</p></div>";
        }
    } else {
        $saved = file_put_contents($filename, $data);
        if ($saved !== false) {
            if ($show_data_in_screen) {
                echo "<div style='background: #d4edda; color: white; padding: 20px; border-radius: 5px; margin-bottom: 20px;'><h3>✅ Robot Created Successfully!</h3><div style='background: #f8f9fa; padding: 15px; border-radius: 4px; margin-top: 15px;'><strong>File:</strong> $filename<br><strong>Size:</strong> " . number_format(filesize($filename) / 1024, 2) . " KB<br><br><a href='..' style='display: inline-block; padding: 10px 20px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;'>← Back to Battle Arena</a></div></div>";
            }
        } else {
            if ($show_data_in_screen) {
                echo "<div style='background: #fee; color: #c33; padding: 15px; border-radius: 5px; margin-bottom: 20px;'><h3>❌ Error Saving File</h3><p>Could not write to: $filename<br>Please check file permissions.</p></div>";
            }
        }
    }
}

if ($debug && $show_data_in_screen) {
    echo "<hr><h3>Debug Information</h3><pre>";
    echo "Tankname: " . htmlspecialchars($tankname) . "\n";
    echo "Filename: $filename\n";
    echo "Save to file: " . ($save_to_file ? "Yes" : "No") . "\n";
    echo "Data length: " . strlen($data) . " characters\n";
    echo "</pre>";
}
?>
