<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create Robot - RoboJS</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }

        .header h1 {
            margin: 0;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .header p {
            margin: 10px 0 0 0;
            font-size: 1.1em;
            opacity: 0.95;
        }

        .content {
            padding: 40px;
        }

        .form-group {
            margin-bottom: 25px;
        }

        .form-group label {
            display: block;
            font-weight: 600;
            margin-bottom: 8px;
            color: #333;
            font-size: 1em;
        }

        .form-group label .description {
            font-weight: normal;
            color: #666;
            font-size: 0.9em;
            margin-top: 5px;
        }

        .form-group input[type="text"],
        .form-group input[type="password"] {
            width: 100%;
            padding: 12px 15px;
            border: 2px solid #e0e0e0;
            border-radius: 6px;
            font-size: 1em;
            transition: all 0.3s ease;
        }

        .form-group input[type="text"]:focus,
        .form-group input[type="password"]:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-group textarea {
            width: 100%;
            padding: 12px 15px;
            border: 2px solid #e0e0e0;
            border-radius: 6px;
            font-size: 0.95em;
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            min-height: 100px;
            resize: vertical;
            transition: all 0.3s ease;
        }

        .form-group textarea:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .code-section {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 30px;
        }

        .code-section h3 {
            color: #495057;
            margin: 0 0 15px 0;
            font-size: 1.2em;
        }

        .code-section pre {
            background: white;
            border: 1px solid #dee2e6;
            border-radius: 4px;
            padding: 15px;
            overflow-x: auto;
            font-size: 0.85em;
            line-height: 1.6;
            color: #333;
        }

        .code-section .method-list {
            list-style: none;
            padding: 0;
            margin: 15px 0 0 0;
        }

        .code-section .method-list li {
            padding: 5px 0 5px 20px;
            position: relative;
            color: #666;
        }

        .code-section .method-list li:before {
            content: "▸";
            position: absolute;
            left: 0;
            color: #667eea;
        }

        .button-group {
            display: flex;
            gap: 15px;
            margin-top: 30px;
        }

        .button-group input[type="submit"] {
            flex: 1;
            padding: 15px 30px;
            border: none;
            border-radius: 6px;
            font-size: 1.1em;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .button-group .button-primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .button-group .button-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }

        .button-group .button-secondary {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4);
        }

        .button-group .button-secondary:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(245, 87, 108, 0.5);
        }

        .info-box {
            background: #e3f2fd;
            border-left: 4px solid #667eea;
            padding: 15px 20px;
            border-radius: 4px;
            margin: 20px 0;
        }

        .info-box h4 {
            color: #0d47a1;
            margin: 0 0 10px 0;
            font-size: 1.1em;
        }

        .info-box p {
            margin: 0;
            color: #333;
            line-height: 1.6;
        }

        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 0.9em;
        }

        @media (max-width: 768px) {
            .content {
                padding: 20px;
            }

            .button-group {
                flex-direction: column;
            }

            .header h1 {
                font-size: 2em;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖️ Robot Creator</h1>
            <p>Create your own battle robot for RoboJS</p>
        </div>

        <div class="content">
            <form action="" method="post" id="frm_submit_robot">
                <div class="form-group">
                    <label for="game_password">
                        Password
                        <span class="description">Required to save the robot file</span>
                    </label>
                    <input type="password" id="game_password" name="game_password" required placeholder="Enter password to save">
                </div>
                
                <div class="form-group">
                    <label for="tankname">
                        Robot Name (English letters only)
                        <span class="description">Use lowercase letters, numbers, and underscores</span>
                    </label>
                    <input type="text" id="tankname" name="tankname" placeholder="my_robot" required pattern="[a-z0-9_]+" title="Only lowercase letters, numbers, and underscores">
                </div>

                <div class="form-group">
                    <label for="startRound">
                        startRound()
                        <span class="description">Called at the start of each round</span>
                    </label>
                    <textarea id="startRound" name="startRound" rows="3" placeholder="// Initialize variables, set strategy"></textarea>
                </div>

                <div class="form-group">
                    <label for="run">
                        run()
                        <span class="description">Called every game tick - main strategy loop</span>
                    </label>
                    <textarea id="run" name="run" rows="4" placeholder="// Move, scan, fire"></textarea>
                </div>

                <div class="form-group">
                    <label for="onHitWall">
                        onHitWall()
                        <span class="description">What to do when your robot hits a wall</span>
                    </label>
                    <textarea id="onHitWall" name="onHitWall" rows="3" placeholder="// Turn around, move away"></textarea>
                </div>

                <div class="form-group">
                    <label for="onHitByBullet">
                        onHitByBullet(direction, power, velocity)
                        <span class="description">Your robot was hit by an enemy bullet</span>
                    </label>
                    <textarea id="onHitByBullet" name="onHitByBullet" rows="3" placeholder="// Dodge, shield, counter-attack"></textarea>
                </div>

                <div class="form-group">
                    <label for="onBulletHitRobot">
                        onBulletHitRobot(x, y, enemyPower, enemyName)
                        <span class="description">Your bullet hit an enemy robot</span>
                    </label>
                    <textarea id="onBulletHitRobot" name="onBulletHitRobot" rows="3" placeholder="// Track hit, adjust aim"></textarea>
                </div>

                <div class="form-group">
                    <label for="onBulletHitWall">
                        onBulletHitWall(x, y)
                        <span class="description">Your bullet hit a wall</span>
                    </label>
                    <textarea id="onBulletHitWall" name="onBulletHitWall" rows="3" placeholder="// Adjust aim"></textarea>
                </div>

                <div class="form-group">
                    <label for="onScannedRobot">
                        onScannedRobot(name, direction, distance, heading, velocity, power)
                        <span class="description">Your radar detected an enemy robot</span>
                    </label>
                    <textarea id="onScannedRobot" name="onScannedRobot" rows="4" placeholder="// Aim, fire, approach"></textarea>
                </div>



                <div class="button-group">
                    <input type="submit" class="button-primary" value="🚀 Create Robot" onclick="translateform()" onsubmit="return translateform()">
                </div>
            </form>

            <div class="code-section">
                <h3>📚 Available Actions & Properties</h3>
                <pre>
<strong>Movement:</strong>
  this.turnRight(radians);      // Turn robot clockwise
  this.turnLeft(radians);       // Turn robot counter-clockwise
  this.moveForward(distance);   // Move forward
  this.moveBack(distance);       // Move backward

<strong>Gun Control:</strong>
  this.turnGunRight(radians);  // Turn gun clockwise
  this.turnGunLeft(radians);   // Turn gun counter-clockwise
  this.fire(power);             // Fire bullet (0.1 to 3)

<strong>Radar Control:</strong>
  this.turnRadarRight(radians); // Turn radar clockwise
  this.turnRadarLeft(radians);  // Turn radar counter-clockwise

<strong>Adjustments:</strong>
  this.setAdjustGunForRobotTurn(true);     // Compensate gun when robot turns
  this.setAdjustRadarForGunTurn(true);   // Compensate radar when gun turns

<strong>Available Properties:</strong>
  this.x, this.y;              // Current position
  this.angle;                  // Robot heading
  this.gunAngle;               // Gun direction
  this.radarAngle;             // Radar direction
  this.arenaWidth;             // Arena width
  this.arenaHeight;            // Arena height

<strong>Utility Functions (from utils.js):</strong>
  degrees2radians(degrees)   // Convert degrees to radians
  radians2degrees(radians)   // Convert radians to degrees
  getRotation(fromAngle, toAngle)  // Get rotation needed
</pre>
                <h3>💡 Tips</h3>
                <ul class="method-list">
                    <li>All angles are in <strong>radians</strong> (use degrees2radians())</li>
                    <li>Robot turns at 10 degrees/tick, gun at 20 degrees/tick, radar at 45 degrees/tick</li>
                    <li>Maximum acceleration: 1px/tick², Max speed: 8px/tick</li>
                    <li>Gun cools down over time - don't fire continuously at max power</li>
                    <li>Scan strategy: Sweep radar while moving to find enemies</li>
                    <li>Use comments // to document your robot's behavior</li>
                </ul>
            </div>

            <div class="info-box">
                <h4>🔒 Security Note</h4>
                <p>A password is required to save your robot file. This prevents unauthorized creation of robots on the server.</p>
            </div>
        </div>

        <div class="footer">
            <p>Powered by RoboJS | Create awesome robots! 🤖️</p>
        </div>
    </div>

    <script>
        function translateform() {
            var inputs = document.getElementsByTagName('textarea');
            for (var i = 0; i < inputs.length; i++) {
                var textarea = inputs[i];
                var originalValue = textarea.value;

                // Translate Greek keywords to English
                var translated = originalValue
                    .toUpperCase()
                    .replace(/ΟΠΛΟ_ΔΕΞΙΑ/gi, "this.turnGunRight")
                    .replace(/ΟΠΛΟ_ΑΡΙΣΤΕΡΑ/gi, "this.turnGunLeft")
                    .replace(/ΡΑΝΤΑΡ_ΔΕΞΙΑ/gi, "this.turnRadarRight")
                    .replace(/ΡΑΝΤΑΡ_ΑΡΙΣΤΕΡΑ/gi, "this.turnRadarLeft")
                    .replace(/ΔΕΞΙΑ/gi, "this.turnRight")
                    .replace(/ΑΡΙΣΤΕΡΑ/gi, "this.turnLeft")
                    .replace(/ΜΠΡΟΣΤΑ/gi, "this.moveForward")
                    .replace(/ΠΙΣΩ/gi, "this.moveBack")
                    .replace(/ΜΠΡΟΣΤΑ/gi, "this.moveForward")
                    .replace(/ΠΕΡΙΜΕΝΕ/gi, "wait")
                    .replace(/ΣΤΟΠ/gi, "wait")
                    .replace(/ΕΠΙΘΕΣΗ/gi, "this.fire")
                    .replace(/ΠΥΡ/gi, "this.fire")
                    .replace(/ΜΠΑΜ/gi, "this.fire(1)")
                    .replace(/ΜΠΟΥΜ/gi, "this.fire(2)")
                    .replace(/ΔΕ/gi, "this.turnRight")
                    .replace(/ΑΡ/gi, "this.turnLeft")
                    .replace(/ΜΠ/gi, "this.moveForward")
                    .replace(/ΠΙ/gi, "this.moveBack");

                textarea.value = translated;
            }

            // Validate robot name
            var tankname = document.getElementById('tankname').value.trim();
            if (tankname === '') {
                alert('Please enter a robot name!');
                return false;
            }

            if (!/^[a-z0-9_]+$/.test(tankname)) {
                alert('Robot name must contain only lowercase letters, numbers, and underscores!');
                return false;
            }

            // Validate password
            var password = document.getElementById('game_password').value;
            if (password === '') {
                alert('Please enter a password to save your robot!');
                return false;
            }

            return true;
        }

        // Auto-save draft every 30 seconds
        setInterval(function() {
            var tankname = document.getElementById('tankname').value;
            if (tankname && tankname.length > 0) {
                localStorage.setItem('robot_draft_' + tankname, JSON.stringify({
                    startRound: document.getElementById('startRound').value,
                    run: document.getElementById('run').value,
                    onHitWall: document.getElementById('onHitWall').value,
                    onHitByBullet: document.getElementById('onHitByBullet').value,
                    onBulletHitRobot: document.getElementById('onBulletHitRobot').value,
                    onBulletHitWall: document.getElementById('onBulletHitWall').value,
                    onScannedRobot: document.getElementById('onScannedRobot').value,
                    timestamp: Date.now()
                }));
            }
        }, 30000);

        // Load draft if available
        window.addEventListener('load', function() {
            var tankname = document.getElementById('tankname').value;
            if (tankname) {
                var draft = localStorage.getItem('robot_draft_' + tankname);
                if (draft) {
                    try {
                        var data = JSON.parse(draft);
                        if (data && data.startRound) {
                            document.getElementById('startRound').value = data.startRound;
                        }
                        if (data && data.run) {
                            document.getElementById('run').value = data.run;
                        }
                        if (data && data.onHitWall) {
                            document.getElementById('onHitWall').value = data.onHitWall;
                        }
                        if (data && data.onHitByBullet) {
                            document.getElementById('onHitByBullet').value = data.onHitByBullet;
                        }
                        if (data && data.onBulletHitRobot) {
                            document.getElementById('onBulletHitRobot').value = data.onBulletHitRobot;
                        }
                        if (data && data.onBulletHitWall) {
                            document.getElementById('onBulletHitWall').value = data.onBulletHitWall;
                        }
                        if (data && data.onScannedRobot) {
                            document.getElementById('onScannedRobot').value = data.onScannedRobot;
                        }
                    } catch (e) {
                        console.error('Error loading draft:', e);
                    }
                }
            }
        });
    </script>
</body>
</html>
