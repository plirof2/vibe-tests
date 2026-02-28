<?php
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>👋 Emoji Font Checker - Complete</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap" rel="stylesheet">
    <style>
        @font-face {
            font-family: 'Noto Color Emoji Local';
            src: url('fonts/NotoColorEmoji-Regular.ttf') format('truetype');
            font-display: swap;
        }

        @font-face {
            font-family: 'Noto Color Emoji WOFF2';
            src: url('fonts/NotoColorEmoji-Regular1.0.7.woff2') format('woff2');
            font-display: swap;
        }

        * { box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #e0e0e0;
            padding: 20px;
            min-height: 100vh;
            margin: 0;
        }

        h1 {
            color: #ffd700;
            text-align: center;
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
            margin-bottom: 30px;
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
        }

        .section {
            background: #0f3460;
            border-radius: 15px;
            padding: 25px;
            margin: 20px 0;
            border: 2px solid #1a4a7a;
        }

        .section h2 {
            color: #64ffda;
            margin-top: 0;
            border-bottom: 1px solid #1a4a7a;
            padding-bottom: 10px;
        }

        .section h3 {
            color: #ffd700;
            margin-top: 20px;
        }

        .emoji-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }

        .emoji-item {
            background: #16213e;
            border-radius: 10px;
            padding: 15px;
            text-align: center;
            border: 2px solid #2a4a7a;
            transition: all 0.3s ease;
        }

        .emoji-item:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
        }

        .emoji-large {
            font-size: 3.5rem;
            display: block;
            margin: 10px 0;
        }

        .emoji-name {
            font-size: 0.85rem;
            color: #8892b0;
        }

        .emoji-code-display {
            font-size: 0.7rem;
            color: #ffd700;
            margin-top: 8px;
            padding: 4px 8px;
            background: #0a1a2a;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            word-break: break-all;
            line-height: 1.4;
        }

        .emoji-reference {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }

        .emoji-ref-item {
            background: #16213e;
            border-radius: 10px;
            padding: 15px;
            border: 2px solid #2a4a7a;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .emoji-ref-item:hover {
            border-color: #ffd700;
            transform: translateY(-2px);
        }

        .emoji-ref-emoji {
            font-size: 2.5rem;
            display: block;
            margin-bottom: 8px;
        }

        .emoji-ref-name {
            font-weight: bold;
            color: #64ffda;
            font-size: 0.95rem;
        }

        .emoji-ref-code {
            font-size: 0.8rem;
            color: #8892b0;
            margin-top: 5px;
            font-family: 'Courier New', monospace;
        }

        .category-title {
            color: #ffd700;
            margin: 25px 0 15px 0;
            padding-bottom: 8px;
            border-bottom: 2px solid #2a4a7a;
        }

        .copied {
            background: #1a5a3a !important;
            border-color: #4ade80 !important;
        }

        .copy-hint {
            font-size: 0.75rem;
            color: #ffd700;
            margin-top: 5px;
        }

        .test-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px;
            margin: 10px 0;
            background: #16213e;
            border-radius: 8px;
        }

        .test-label {
            flex: 1;
            font-weight: bold;
            color: #64ffda;
        }

        .test-label small {
            display: block;
            color: #8892b0;
            font-size: 0.8rem;
            margin-top: 3px;
        }

        .test-emoji {
            font-size: 3.5rem;
            margin: 0 15px;
        }

        .test-status {
            min-width: 100px;
            text-align: center;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.85rem;
            font-weight: bold;
        }

        .status-good {
            background: #1a5a3a;
            color: #4ade80;
        }

        .status-warning {
            background: #5a4a1a;
            color: #ffd700;
        }

        .status-bad {
            background: #5a1a1a;
            color: #ff6b6b;
        }

        .info-box {
            background: #1a2a4a;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
            border-left: 4px solid #64ffda;
        }

        .info-box.error {
            border-left-color: #ff6b6b;
        }

        .info-box.warning {
            border-left-color: #ffd700;
        }

        code {
            background: #0a1a2a;
            padding: 3px 8px;
            border-radius: 4px;
            color: #ffd700;
            font-family: 'Courier New', monospace;
            font-size: 0.9rem;
        }

        .code-block {
            background: #0a1a2a;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
            overflow-x: auto;
            border: 1px solid #2a4a7a;
        }

        .code-block code {
            background: none;
            padding: 0;
            color: #e0e0e0;
            display: block;
            line-height: 1.5;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }

        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #2a4a7a;
        }

        th {
            background: #1a3a5a;
            color: #ffd700;
        }

        .file-info {
            font-size: 0.85rem;
            color: #8892b0;
        }

        .gesture-test {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 100px;
            padding: 40px;
            background: #0a1a2a;
            border-radius: 10px;
            margin-top: 20px;
        }

        .gesture-hand {
            font-size: 8rem;
            transform: rotateX(75deg);
            filter: brightness(0.5) drop-shadow(0 0 15px rgba(255, 215, 0, 0.8)) drop-shadow(0 0 25px rgba(255, 215, 0, 0.7));
        }

        .gesture-left {
            transform: rotateX(75deg) scaleX(-1);
        }

        .summary-box {
            background: #1a3a5a;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }

        .summary-box p {
            margin: 8px 0;
        }

        ul {
            margin: 10px 0;
            padding-left: 20px;
        }

        li {
            margin: 8px 0;
            color: #c0c0c0;
        }

        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }

        @media (max-width: 768px) {
            .grid-2 {
                grid-template-columns: 1fr;
            }
            .test-row {
                flex-wrap: wrap;
            }
            .test-emoji {
                margin: 10px 0;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>👋🤚🖐️✋🖖 Complete Emoji Font Checker</h1>

        <!-- Browser Detection -->
        <div class="section">
            <h2>🌐 Browser & System Detection</h2>
            <div class="summary-box">
                <p><strong>Browser:</strong> <span id="browser">Detecting...</span></p>
                <p><strong>Operating System:</strong> <span id="os">Detecting...</span></p>
                <p><strong>Emoji Rendering:</strong> <span id="emoji-render">Checking...</span></p>
                <p><strong>Current Time:</strong> <?php echo date('Y-m-d H:i:s'); ?></p>
            </div>

            <div class="info-box">
                <h3>Expected Emoji Support by Platform:</h3>
                <ul>
                    <li>✅ <strong>Windows 10/11:</strong> Segoe UI Emoji (color)</li>
                    <li>✅ <strong>macOS 10.12+:</strong> Apple Color Emoji (color)</li>
                    <li>✅ <strong>iOS 8.3+:</strong> Apple Color Emoji (color)</li>
                    <li>✅ <strong>Android 4.4+:</strong> Noto Color Emoji (color)</li>
                    <li>⚠️ <strong>Linux:</strong> Varies by distribution</li>
                </ul>
            </div>
        </div>

        <!-- Local WOFF2 - All Hand Emojis -->
        <div class="section">
            <h2>💾 Local WOFF2 - All Hand Emojis</h2>
            <p style="color: #8892b0; margin-bottom: 20px;">
                All hand emojis rendered using <strong>Local WOFF2 File</strong> (<code>fonts/NotoColorEmoji-Regular1.0.7.woff2</code>).
                <br>Copy the code under each emoji to use it in your project.
            </p>

            <!-- Basic Hands -->
            <h3 class="category-title">👋 Basic Hands</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👋</span>
                    <div class="emoji-name">👋 Waving Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👋&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">✋</span>
                    <div class="emoji-name">✋ Raised Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;✋&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">✊</span>
                    <div class="emoji-name">✊ Raised Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;✊&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">✌️</span>
                    <div class="emoji-name">✌️ Victory Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;✌️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤛</span>
                    <div class="emoji-name">🤛 Left-Facing Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤛&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤜</span>
                    <div class="emoji-name">🤜 Right-Facing Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤜&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Open Hand Variations -->
            <h3 class="category-title">🖐️ Open Hand Variations</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🖐️</span>
                    <div class="emoji-name">🖐️ Hand with Fingers Splayed</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🖐️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤚</span>
                    <div class="emoji-name">🤚 Raised Back of Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤚&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤲</span>
                    <div class="emoji-name">🤲 Palms Up Together</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤲&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Thumbs -->
            <h3 class="category-title">👍 Thumbs</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👍</span>
                    <div class="emoji-name">👍 Thumbs Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👍&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👎</span>
                    <div class="emoji-name">👎 Thumbs Down</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👎&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Pointing Hands -->
            <h3 class="category-title">👆 Pointing Hands</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👆</span>
                    <div class="emoji-name">👆 Backhand Index Pointing Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👆&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">☝️</span>
                    <div class="emoji-name">☝️ Index Pointing Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;☝️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👇</span>
                    <div class="emoji-name">👇 Backhand Index Pointing Down</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👇&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👈</span>
                    <div class="emoji-name">👈 Backhand Index Pointing Left</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👈&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👉</span>
                    <div class="emoji-name">👉 Backhand Index Pointing Right</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👉&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Special Gestures -->
            <h3 class="category-title">✌️ Special Gestures</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">👌</span>
                    <div class="emoji-name">👌 OK Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👌&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤞</span>
                    <div class="emoji-name">🤞 Crossed Fingers</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤞&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤙</span>
                    <div class="emoji-name">🤙 Call Me Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤙&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤘</span>
                    <div class="emoji-name">🤘 Sign of the Horns</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤘&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤟</span>
                    <div class="emoji-name">🤟 Love-You Gesture</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤟&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🖖</span>
                    <div class="emoji-name">🖖 Vulcan Salute</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🖖&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🖕</span>
                    <div class="emoji-name">🖕 Middle Finger</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🖕&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Handshake & Prayer -->
            <h3 class="category-title">🤝 Handshake & Prayer</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🤝</span>
                    <div class="emoji-name">🤝 Handshake</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🤝&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji WOFF2';">🙏</span>
                    <div class="emoji-name">🙏 Folded Hands</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;🙏&lt;/span&gt;</div>
                </div>
            </div>

            <!-- 6-7 Meme Gesture with Local WOFF2 -->
            <h3 class="category-title">🎮 6-7 Meme Gesture (Local WOFF2)</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji WOFF2';">👋</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji WOFF2';">👋</span>
            </div>
            <p style="text-align: center; color: #8892b0; margin-top: 15px;">
                Using: <code>font-family: 'Noto Color Emoji WOFF2';</code>
            </p>

            <div class="info-box" style="margin-top: 25px;">
                <h3>💡 How to Use Local WOFF2 Font</h3>
                <p><strong>1. Add @font-face to your CSS:</strong></p>
                <div class="code-block">
                    <code>@font-face {
  font-family: 'Noto Color Emoji WOFF2';
  src: url('fonts/NotoColorEmoji-Regular1.0.7.woff2') format('woff2');
  font-display: swap;
}</code>
                </div>
                <p><strong>2. Use emoji with local font:</strong></p>
                <div class="code-block">
                    <code>&lt;span style="font-family: 'Noto Color Emoji WOFF2';"&gt;👋&lt;/span&gt;</code>
                </div>
                <p><strong>Benefits of Local WOFF2:</strong></p>
                <ul>
                    <li>✅ Works offline (no internet required)</li>
                    <li>✅ Guaranteed color emoji rendering</li>
                    <li>✅ Consistent across all browsers</li>
                    <li>✅ Smaller file size than TTF</li>
                    <li>✅ No CDN dependency</li>
                </ul>
            </div>
        </div>

        <!-- Google Fonts CDN - All Hand Emojis -->
        <div class="section">
            <h2>🖐️ Google Fonts CDN - All Hand Emojis</h2>
            <p style="color: #8892b0; margin-bottom: 20px;">
                All hand emojis rendered using <strong>Google Fonts Noto Color Emoji</strong> (WOFF2 format).
                <br>Copy the code under each emoji to use it in your project.
            </p>

            <!-- Basic Hands -->
            <h3 class="category-title">👋 Basic Hands</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👋</span>
                    <div class="emoji-name">👋 Waving Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👋&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">✋</span>
                    <div class="emoji-name">✋ Raised Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;✋&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">✊</span>
                    <div class="emoji-name">✊ Raised Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;✊&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">✌️</span>
                    <div class="emoji-name">✌️ Victory Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;✌️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤛</span>
                    <div class="emoji-name">🤛 Left-Facing Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤛&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤜</span>
                    <div class="emoji-name">🤜 Right-Facing Fist</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤜&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Open Hand Variations -->
            <h3 class="category-title">🖐️ Open Hand Variations</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🖐️</span>
                    <div class="emoji-name">🖐️ Hand with Fingers Splayed</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🖐️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤚</span>
                    <div class="emoji-name">🤚 Raised Back of Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤚&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤲</span>
                    <div class="emoji-name">🤲 Palms Up Together</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤲&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Thumbs -->
            <h3 class="category-title">👍 Thumbs</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👍</span>
                    <div class="emoji-name">👍 Thumbs Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👍&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👎</span>
                    <div class="emoji-name">👎 Thumbs Down</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👎&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Pointing Hands -->
            <h3 class="category-title">👆 Pointing Hands</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👆</span>
                    <div class="emoji-name">👆 Backhand Index Pointing Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👆&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">☝️</span>
                    <div class="emoji-name">☝️ Index Pointing Up</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;☝️&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👇</span>
                    <div class="emoji-name">👇 Backhand Index Pointing Down</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👇&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👈</span>
                    <div class="emoji-name">👈 Backhand Index Pointing Left</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👈&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👉</span>
                    <div class="emoji-name">👉 Backhand Index Pointing Right</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👉&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Special Gestures -->
            <h3 class="category-title">✌️ Special Gestures</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">👌</span>
                    <div class="emoji-name">👌 OK Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;👌&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤞</span>
                    <div class="emoji-name">🤞 Crossed Fingers</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤞&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤙</span>
                    <div class="emoji-name">🤙 Call Me Hand</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤙&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤘</span>
                    <div class="emoji-name">🤘 Sign of the Horns</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤘&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤟</span>
                    <div class="emoji-name">🤟 Love-You Gesture</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤟&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🖖</span>
                    <div class="emoji-name">🖖 Vulcan Salute</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🖖&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🖕</span>
                    <div class="emoji-name">🖕 Middle Finger</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🖕&lt;/span&gt;</div>
                </div>
            </div>

            <!-- Handshake & Prayer -->
            <h3 class="category-title">🤝 Handshake & Prayer</h3>
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🤝</span>
                    <div class="emoji-name">🤝 Handshake</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🤝&lt;/span&gt;</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large" style="font-family: 'Noto Color Emoji';">🙏</span>
                    <div class="emoji-name">🙏 Folded Hands</div>
                    <div class="emoji-code-display">&lt;span style="font-family: 'Noto Color Emoji';"&gt;🙏&lt;/span&gt;</div>
                </div>
            </div>

            <!-- 6-7 Meme Gesture with Google Fonts -->
            <h3 class="category-title">🎮 6-7 Meme Gesture (Google Fonts)</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji';">👋</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji';">👋</span>
            </div>
            <p style="text-align: center; color: #8892b0; margin-top: 15px;">
                Using: <code>font-family: 'Noto Color Emoji';</code>
            </p>

            <div class="info-box" style="margin-top: 25px;">
                <h3>💡 How to Use These Emojis</h3>
                <p><strong>1. Add Google Fonts CDN to your HTML &lt;head&gt;:</strong></p>
                <div class="code-block">
                    <code>&lt;link href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&amp;display=swap" rel="stylesheet"&gt;</code>
                </div>
                <p><strong>2. Use any emoji with the inline style:</strong></p>
                <div class="code-block">
                    <code>&lt;span style="font-family: 'Noto Color Emoji';"&gt;👋&lt;/span&gt;</code>
                </div>
                <p><strong>3. Or add to your CSS:</strong></p>
                <div class="code-block">
                    <code>.emoji-class {
  font-family: 'Noto Color Emoji';
}</code>
                </div>
            </div>
        </div>

        <!-- Complete Hand Emoji Reference Gallery -->
        <div class="section">
            <h2>📚 Complete Hand Emoji Reference</h2>
            <p style="color: #8892b0; margin-bottom: 20px;">
                Click any emoji card to copy it to clipboard. Use these emoji names when working with AI agents.
            </p>

            <!-- Basic Hands -->
            <h3 class="category-title">👋 Basic Hands</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('👋', 'Waving Hand')">
                    <span class="emoji-ref-emoji">👋</span>
                    <span class="emoji-ref-name">Waving Hand</span>
                    <span class="emoji-ref-code">U+1F44B</span>
                    <span class="copy-hint">Click to copy 👋</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('✋', 'Raised Hand')">
                    <span class="emoji-ref-emoji">✋</span>
                    <span class="emoji-ref-name">Raised Hand</span>
                    <span class="emoji-ref-code">U+270B</span>
                    <span class="copy-hint">Click to copy ✋</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('✊', 'Raised Fist')">
                    <span class="emoji-ref-emoji">✊</span>
                    <span class="emoji-ref-name">Raised Fist</span>
                    <span class="emoji-ref-code">U+270A</span>
                    <span class="copy-hint">Click to copy ✊</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('✌️', 'Victory Hand')">
                    <span class="emoji-ref-emoji">✌️</span>
                    <span class="emoji-ref-name">Victory Hand</span>
                    <span class="emoji-ref-code">U+270C</span>
                    <span class="copy-hint">Click to copy ✌️</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤛', 'Left-Facing Fist')">
                    <span class="emoji-ref-emoji">🤛</span>
                    <span class="emoji-ref-name">Left-Facing Fist</span>
                    <span class="emoji-ref-code">U+1F91B</span>
                    <span class="copy-hint">Click to copy 🤛</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤜', 'Right-Facing Fist')">
                    <span class="emoji-ref-emoji">🤜</span>
                    <span class="emoji-ref-name">Right-Facing Fist</span>
                    <span class="emoji-ref-code">U+1F91C</span>
                    <span class="copy-hint">Click to copy 🤜</span>
                </div>
            </div>

            <!-- Open Hand Variations -->
            <h3 class="category-title">🖐️ Open Hand Variations</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('🖐️', 'Hand with Fingers Splayed')">
                    <span class="emoji-ref-emoji">🖐️</span>
                    <span class="emoji-ref-name">Hand with Fingers Splayed</span>
                    <span class="emoji-ref-code">U+1F590</span>
                    <span class="copy-hint">Click to copy 🖐️</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤚', 'Raised Back of Hand')">
                    <span class="emoji-ref-emoji">🤚</span>
                    <span class="emoji-ref-name">Raised Back of Hand</span>
                    <span class="emoji-ref-code">U+1F91A</span>
                    <span class="copy-hint">Click to copy 🤚</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤲', 'Palms Up Together')">
                    <span class="emoji-ref-emoji">🤲</span>
                    <span class="emoji-ref-name">Palms Up Together</span>
                    <span class="emoji-ref-code">U+1F932</span>
                    <span class="copy-hint">Click to copy 🤲</span>
                </div>
            </div>

            <!-- Thumbs -->
            <h3 class="category-title">👍 Thumbs</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('👍', 'Thumbs Up')">
                    <span class="emoji-ref-emoji">👍</span>
                    <span class="emoji-ref-name">Thumbs Up</span>
                    <span class="emoji-ref-code">U+1F44D</span>
                    <span class="copy-hint">Click to copy 👍</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('👎', 'Thumbs Down')">
                    <span class="emoji-ref-emoji">👎</span>
                    <span class="emoji-ref-name">Thumbs Down</span>
                    <span class="emoji-ref-code">U+1F44E</span>
                    <span class="copy-hint">Click to copy 👎</span>
                </div>
            </div>

            <!-- Pointing Hands -->
            <h3 class="category-title">👆 Pointing Hands</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('👆', 'Backhand Index Pointing Up')">
                    <span class="emoji-ref-emoji">👆</span>
                    <span class="emoji-ref-name">Backhand Index Pointing Up</span>
                    <span class="emoji-ref-code">U+1F446</span>
                    <span class="copy-hint">Click to copy 👆</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('☝️', 'Index Pointing Up')">
                    <span class="emoji-ref-emoji">☝️</span>
                    <span class="emoji-ref-name">Index Pointing Up</span>
                    <span class="emoji-ref-code">U+261D</span>
                    <span class="copy-hint">Click to copy ☝️</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('👇', 'Backhand Index Pointing Down')">
                    <span class="emoji-ref-emoji">👇</span>
                    <span class="emoji-ref-name">Backhand Index Pointing Down</span>
                    <span class="emoji-ref-code">U+1F447</span>
                    <span class="copy-hint">Click to copy 👇</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('👈', 'Backhand Index Pointing Left')">
                    <span class="emoji-ref-emoji">👈</span>
                    <span class="emoji-ref-name">Backhand Index Pointing Left</span>
                    <span class="emoji-ref-code">U+1F448</span>
                    <span class="copy-hint">Click to copy 👈</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('👉', 'Backhand Index Pointing Right')">
                    <span class="emoji-ref-emoji">👉</span>
                    <span class="emoji-ref-name">Backhand Index Pointing Right</span>
                    <span class="emoji-ref-code">U+1F449</span>
                    <span class="copy-hint">Click to copy 👉</span>
                </div>
            </div>

            <!-- Special Gestures -->
            <h3 class="category-title">✌️ Special Gestures</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('👌', 'OK Hand')">
                    <span class="emoji-ref-emoji">👌</span>
                    <span class="emoji-ref-name">OK Hand</span>
                    <span class="emoji-ref-code">U+1F44C</span>
                    <span class="copy-hint">Click to copy 👌</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤞', 'Crossed Fingers')">
                    <span class="emoji-ref-emoji">🤞</span>
                    <span class="emoji-ref-name">Crossed Fingers</span>
                    <span class="emoji-ref-code">U+1F91E</span>
                    <span class="copy-hint">Click to copy 🤞</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤙', 'Call Me Hand')">
                    <span class="emoji-ref-emoji">🤙</span>
                    <span class="emoji-ref-name">Call Me Hand</span>
                    <span class="emoji-ref-code">U+1F919</span>
                    <span class="copy-hint">Click to copy 🤙</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤘', 'Sign of the Horns')">
                    <span class="emoji-ref-emoji">🤘</span>
                    <span class="emoji-ref-name">Sign of the Horns</span>
                    <span class="emoji-ref-code">U+1F918</span>
                    <span class="copy-hint">Click to copy 🤘</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🤟', 'Love-You Gesture')">
                    <span class="emoji-ref-emoji">🤟</span>
                    <span class="emoji-ref-name">Love-You Gesture</span>
                    <span class="emoji-ref-code">U+1F91F</span>
                    <span class="copy-hint">Click to copy 🤟</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🖖', 'Vulcan Salute')">
                    <span class="emoji-ref-emoji">🖖</span>
                    <span class="emoji-ref-name">Vulcan Salute</span>
                    <span class="emoji-ref-code">U+1F596</span>
                    <span class="copy-hint">Click to copy 🖖</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🖕', 'Middle Finger')">
                    <span class="emoji-ref-emoji">🖕</span>
                    <span class="emoji-ref-name">Middle Finger</span>
                    <span class="emoji-ref-code">U+1F595</span>
                    <span class="copy-hint">Click to copy 🖕</span>
                </div>
            </div>

            <!-- Handshake & Prayer -->
            <h3 class="category-title">🤝 Handshake & Prayer</h3>
            <div class="emoji-reference">
                <div class="emoji-ref-item" onclick="copyEmoji('🤝', 'Handshake')">
                    <span class="emoji-ref-emoji">🤝</span>
                    <span class="emoji-ref-name">Handshake</span>
                    <span class="emoji-ref-code">U+1F91D</span>
                    <span class="copy-hint">Click to copy 🤝</span>
                </div>
                <div class="emoji-ref-item" onclick="copyEmoji('🙏', 'Folded Hands')">
                    <span class="emoji-ref-emoji">🙏</span>
                    <span class="emoji-ref-name">Folded Hands</span>
                    <span class="emoji-ref-code">U+1F64F</span>
                    <span class="copy-hint">Click to copy 🙏</span>
                </div>
            </div>

            <div class="info-box" style="margin-top: 25px;">
                <h3>💡 How to Use These Emojis with AI</h3>
                <p><strong>When describing to an AI agent, use these formats:</strong></p>
                <ul>
                    <li><strong>Emoji + Name:</strong> "Use the 👋 Waving Hand emoji"</li>
                    <li><strong>Just the name:</strong> "Use the Waving Hand emoji"</li>
                    <li><strong>Just the emoji:</strong> "Use this: 👋"</li>
                    <li><strong>For gesture animations:</strong> "Create animation with 👋 Waving Hand"</li>
                </ul>
                <p><strong>Example for your 6-7 game:</strong></p>
                <code>Use the 👋 Waving Hand emoji for the gesture animation</code>
            </div>
        </div>

        <!-- Hand Emoji Test -->
        <div class="section">
            <h2>🖐️ Hand Emoji Test</h2>
            <p style="color: #8892b0;">Testing various hand emojis with system fonts:</p>
            
            <div class="emoji-grid">
                <div class="emoji-item">
                    <span class="emoji-large">👋</span>
                    <div class="emoji-name">👋 Waving Hand</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">🤚</span>
                    <div class="emoji-name">🤚 Raised Back of Hand</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">🖐️</span>
                    <div class="emoji-name">🖐️ Hand with Fingers Splayed</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">✋</span>
                    <div class="emoji-name">✋ Raised Hand</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">🖖</span>
                    <div class="emoji-name">🖖 Vulcan Salute</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">👆</span>
                    <div class="emoji-name">👆 Backhand Index Pointing Up</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">🖕</span>
                    <div class="emoji-name">🖕 Middle Finger</div>
                </div>
                <div class="emoji-item">
                    <span class="emoji-large">👌</span>
                    <div class="emoji-name">👌 OK Hand</div>
                </div>
            </div>
        </div>

        <!-- Font Directory -->
        <div class="section">
            <h2>📁 Font Files in Directory</h2>
<?php
$fontsDir = 'fonts/';
$fontFiles = [];

if (is_dir($fontsDir)) {
    $extensions = ['ttf', 'otf', 'woff', 'woff2'];
    foreach ($extensions as $ext) {
        $files = glob($fontsDir . '*.' . $ext);
        foreach ($files as $file) {
            $fileSize = filesize($file);
            $fontFiles[] = [
                'name' => basename($file),
                'path' => $file,
                'size' => $fileSize,
                'ext' => strtoupper($ext)
            ];
        }
    }

    if (!empty($fontFiles)) {
        echo '<table>';
        echo '<tr><th>Font File</th><th>Type</th><th>Size</th><th>Status</th></tr>';
        foreach ($fontFiles as $font) {
            $status = '<span class="status-good">✅ Found</span>';
            
            // Try to verify font validity using GD
            $gdStatus = '';
            if (function_exists('imagettftext')) {
                try {
                    $image = imagecreatetruecolor(50, 50);
                    if ($image) {
                        $bg = imagecolorallocate($image, 255, 255, 255);
                        imagefill($image, 0, 0, $bg);
                        imagettftext($image, 12, 0, 5, 20, 0, $font['path'], 'A');
                        imagedestroy($image);
                        $gdStatus = ' <span style="color: #4ade80;">(Valid)</span>';
                    }
                } catch (Exception $e) {
                    $gdStatus = ' <span style="color: #ff6b6b;">(Invalid)</span>';
                }
            }
            
            echo '<tr>';
            echo '<td><strong>' . htmlspecialchars($font['name']) . '</strong>' . $gdStatus . '</td>';
            echo '<td>' . $font['ext'] . '</td>';
            echo '<td class="file-info">' . number_format($font['size'] / 1024, 2) . ' KB</td>';
            echo '<td>' . $status . '</td>';
            echo '</tr>';
        }
        echo '</table>';
    } else {
        echo '<div class="info-box warning">';
        echo '⚠️ No font files found in <code>' . htmlspecialchars($fontsDir) . '</code>';
        echo '</div>';
    }
} else {
    echo '<div class="info-box error">';
    echo '❌ Fonts directory not found: <code>' . htmlspecialchars($fontsDir) . '</code>';
    echo '<br><br><strong>Fix:</strong> Create the fonts directory and add your font files.';
    echo '</div>';
}
?>
        </div>

        <!-- Font Loading Tests -->
        <div class="section">
            <h2>🔤 Font Loading Tests</h2>
            <p style="color: #8892b0; margin-bottom: 15px;">Testing different font sources for hand emoji (👋):</p>

            <div class="test-row">
                <div class="test-label">
                    System Default<br>
                    <small>Browser's emoji font</small>
                </div>
                <div class="test-emoji" id="test-system">👋</div>
                <div class="test-status status-good">✅ Native</div>
            </div>

            <div class="test-row">
                <div class="test-label">
                    Google Fonts CDN<br>
                    <small>Noto Color Emoji (WOFF2)</small>
                </div>
                <div class="test-emoji" id="test-cdn">👋</div>
                <div class="test-status status-warning" id="status-cdn">⚠️ Loading...</div>
            </div>

            <div class="test-row">
                <div class="test-label">
                    Local Font<br>
                    <small>fonts/ directory (TTF)</small>
                </div>
                <div class="test-emoji" style="font-family: 'Noto Color Emoji Local';">👋</div>
                <div class="test-status status-warning" id="status-local">⚠️ Loading...</div>
            </div>

            <div class="test-row">
                <div class="test-label">
                    Local WOFF2<br>
                    <small>fonts/NotoColorEmoji-Regular1.0.7.woff2</small>
                </div>
                <div class="test-emoji" style="font-family: 'Noto Color Emoji WOFF2';">👋</div>
                <div class="test-status status-warning" id="status-woff2">⚠️ Loading...</div>
            </div>

            <div class="test-row">
                <div class="test-label">
                    Font Stack<br>
                    <small>Multiple fallbacks</small>
                </div>
                <div class="test-emoji" id="test-stack">👋</div>
                <div class="test-status status-good">✅ Best Practice</div>
            </div>
        </div>

        <!-- WOFF CDN Recommendations -->
        <div class="section">
            <h2>🌐 WOFF/WOFF2 CDN Recommendations</h2>
            
            <div class="grid-2">
                <div class="info-box">
                    <h3>Option 1: Google Fonts (Recommended)</h3>
                    <p><strong>CDN Link:</strong></p>
                    <div class="code-block">
                        <code>&lt;link href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&amp;display=swap" rel="stylesheet"&gt;</code>
                    </div>
                    <p><strong>CSS Usage:</strong></p>
                    <div class="code-block">
                        <code>font-family: 'Noto Color Emoji', sans-serif;</code>
                    </div>
                    <p class="file-info">✅ Best cross-platform support<br>✅ Auto-selects optimal format</p>
                </div>

                <div class="info-box">
                    <h3>Option 2: CDNJS (WOFF2)</h3>
                    <p><strong>Direct WOFF2 Link:</strong></p>
                    <div class="code-block">
                        <code>https://cdnjs.cloudflare.com/ajax/libs/noto-color-emoji/1.0.7/NotoColorEmoji-Regular.woff2</code>
                    </div>
                    <p><strong>@font-face CSS:</strong></p>
                    <div class="code-block">
                        <code>@font-face {
  font-family: 'Noto Color Emoji';
  src: url('https://cdnjs.cloudflare.com/ajax/libs/noto-color-emoji/1.0.7/NotoColorEmoji-Regular.woff2') format('woff2');
  font-display: swap;
}</code>
                    </div>
                    <p class="file-info">✅ Pure WOFF2 format<br>✅ Smallest file size</p>
                </div>
            </div>

            <div class="info-box">
                <h3>Option 3: jsDelivr (Multiple Formats - Optimal)</h3>
                <p><strong>Available Formats:</strong></p>
                <ul>
                    <li><code>https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.ttf</code></li>
                    <li><code>https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.woff</code></li>
                    <li><code>https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.woff2</code></li>
                </ul>
                <p><strong>Optimal @font-face with multiple format fallbacks:</strong></p>
                <div class="code-block">
                    <code>@font-face {
  font-family: 'Noto Color Emoji';
  src:
    url('https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.woff2') format('woff2'),
    url('https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.woff') format('woff'),
    url('https://cdn.jsdelivr.net/npm/noto-color-emoji@2.0.0/fonts/NotoColorEmoji-Regular.ttf') format('truetype');
  font-display: swap;
}</code>
                </div>
                <p class="file-info">✅ Supports all browsers<br>✅ Automatic format selection<br>✅ Best fallback chain</p>
            </div>
            </div>


        <!-- 6-7 Meme Gesture Test -->
        <div class="section">
            <h2>🎮 6-7 Meme Gesture Animation Test</h2>
            <p style="color: #8892b0; margin-bottom: 15px;">This mimics the famous 6-7 meme gesture using different font sources:</p>

            <h3>Using System Font:</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left">👋</span>
                <span class="gesture-hand">👋</span>
            </div>

            <h3>Using Google Fonts CDN:</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji';">👋</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji';">👋</span>
            </div>

            <h3>Using Local Font:</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji Local';">👋</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji Local';">👋</span>
            </div>
        </div>

        <!-- Alternative Hand Emojis Test -->
        <div class="section">
            <h2>🔄 Alternative Hands for 6-7 Gesture</h2>
            <p style="color: #8892b0; margin-bottom: 20px;">Testing other hand emojis that might work better for your gesture:</p>

            <h3 class="category-title">✋ Raised Hand Alternatives</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji';">✋</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji';">✋</span>
            </div>
            <p style="text-align: center; color: #8892b0;">✋ Raised Hand - More open hand, good for gestures</p>

            <h3 class="category-title">🖐️ Hand with Fingers Splayed Alternatives</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji';">🖐️</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji';">🖐️</span>
            </div>
            <p style="text-align: center; color: #8892b0;">🖐️ Hand with Fingers Splayed - Very open hand</p>

            <h3 class="category-title">🤚 Raised Back of Hand Alternatives</h3>
            <div class="gesture-test">
                <span class="gesture-hand gesture-left" style="font-family: 'Noto Color Emoji';">🤚</span>
                <span class="gesture-hand" style="font-family: 'Noto Color Emoji';">🤚</span>
            </div>
            <p style="text-align: center; color: #8892b0;">🤚 Raised Back of Hand - Palm facing forward</p>

            <div class="info-box">
                <h3>💡 Which Hand Emoji is Best for 6-7 Meme?</h3>
                <ul>
                    <li><strong>👋 Waving Hand:</strong> Classic, recognizable (current choice)</li>
                    <li><strong>✋ Raised Hand:</strong> More open, clearly shows palm</li>
                    <li><strong>🖐️ Hand with Fingers Splayed:</strong> Most open, fingers visible</li>
                    <li><strong>🤚 Raised Back of Hand:</strong> Palm facing viewer directly</li>
                </ul>
                <p style="margin-top: 10px;"><strong>Recommendation:</strong> Try each of these with your gesture animation to see which looks best!</p>
            </div>
        </div>

        <!-- Diagnostics -->
        <div class="section">
            <h2>🔍 Diagnostics & Troubleshooting</h2>

            <div class="info-box">
                <h3>How to Check Font Loading in DevTools</h3>
                <ol>
                    <li>Open browser DevTools (F12 or Ctrl+Shift+I)</li>
                    <li>Go to <strong>Network</strong> tab</li>
                    <li>Refresh the page</li>
                    <li>Look for font files in the file list:
                        <ul>
                            <li><code>NotoColorEmoji-Regular.ttf</code> (local)</li>
                            <li><code>fonts.css</code> or similar (Google Fonts)</li>
                        </ul>
                    </li>
                    <li>Status should be <strong>200 OK</strong> or <strong>304 Not Modified</strong></li>
                    <li>Click the file to see timing and headers</li>
                </ol>
            </div>

            <div class="info-box">
                <h3>Expected Results by Font Type</h3>
                <ul>
                    <li>✅ <strong>System Fonts:</strong> Always work, native color emoji support</li>
                    <li>✅ <strong>Google Fonts CDN:</strong> Excellent cross-platform support</li>
                    <li>⚠️ <strong>Local TTF:</strong> May render as monochrome in browsers (TTF limitation)</li>
                    <li>✅ <strong>WOFF/WOFF2:</strong> Best web format, supports color emoji</li>
                </ul>
            </div>

            <div class="info-box">
                <h3>Common Issues & Solutions</h3>
                <p><strong>Issue:</strong> Emoji shows as black/white or square box</p>
                <p><strong>Solution:</strong> Use Google Fonts CDN or system fonts. TTF files don't support color emoji in most browsers.</p>
                <hr style="border-color: #2a4a7a; margin: 10px 0;">
                <p><strong>Issue:</strong> Font won't load from local directory</p>
                <p><strong>Solution:</strong> Check file path is correct and file permissions allow reading.</p>
                <hr style="border-color: #2a4a7a; margin: 10px 0;">
                <p><strong>Issue:</strong> CDN blocked by CSP or network</p>
                <p><strong>Solution:</strong> Add CDN domain to Content-Security-Policy or use local fonts.</p>
            </div>
        </div>

        <!-- Recommendations -->
        <div class="section">
            <h2>💡 Recommendations</h2>

            <div class="info-box">
                <h3>Best Practice for Your Project (index010gesture.html)</h3>
                <p><strong>Option 1: Use Font Stack (Recommended)</strong></p>
                <p>This provides best compatibility and performance:</p>
                <div class="code-block">
                    <code>body {
  font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 
               'Noto Color Emoji', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}</code>
                </div>
                <p class="file-info">✅ Falls back to system fonts first<br>✅ No external dependencies<br>✅ Fastest load time</p>
            </div>

            <div class="info-box">
                <h3>Option 2: Google Fonts CDN for Consistency</h3>
                <p>For guaranteed consistent appearance across all platforms:</p>
                <div class="code-block">
                    <code>&lt;!-- Add in &lt;head&gt; --&gt;
&lt;link href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&amp;display=swap" rel="stylesheet"&gt;

&lt;!-- CSS --&gt;
body {
  font-family: 'Noto Color Emoji', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}</code>
                </div>
                <p class="file-info">✅ Consistent appearance everywhere<br>✅ Auto-updates with Google<br>⚠️ Requires internet connection</p>
            </div>

            <div class="info-box">
                <h3>Option 3: SVG Fallback for Critical UI</h3>
                <p>For game elements like the 6-7 gesture, use SVG for guaranteed rendering:</p>
                <div class="code-block">
                    <code>&lt;!-- Use inline SVG or SVG file --&gt;
&lt;svg id="gesture-hand-right" width="120" height="120" viewBox="0 0 80 80"&gt;
  &lt;path d="..." fill="#FFD700" stroke="#B8860B" stroke-width="2.5"/&gt;
&lt;/svg&gt;</code>
                </div>
                <p class="file-info">✅ Works everywhere, no dependencies<br>✅ Full control over appearance<br>✅ Can be animated with CSS</p>
            </div>

            <div class="summary-box">
                <h3>Quick Summary for index010gesture.html</h3>
                <p><strong>Current setup:</strong> Using 👋 emoji with local TTF font</p>
                <p><strong>Problem:</strong> TTF doesn't support color emoji in browsers</p>
                <p><strong>Solution:</strong></p>
                <ol>
                    <li>Remove local @font-face for TTF</li>
                    <li>Use font stack: <code>'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', sans-serif</code></li>
                    <li>OR: Add Google Fonts CDN link in head</li>
                    <li>OR: Use local WOFF2 (best for offline): <code>fonts/NotoColorEmoji-Regular1.0.7.woff2</code></li>
                    <li>OR: Switch to SVG hands (like v011)</li>
                </ol>
            </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; color: #8892b0; margin-top: 30px; padding: 20px;">
            <p>🎮 Emoji Font Checker for game67 Project</p>
            <p class="file-info">Tests local TTF, local WOFF2, Google Fonts CDN, and system emoji rendering</p>
        </div>
    </div>

    <script>
        // Detect browser and OS
        function detectSystem() {
            const ua = navigator.userAgent;
            let browser = 'Unknown';
            let os = 'Unknown';

            if (ua.includes('Chrome')) browser = 'Chrome';
            else if (ua.includes('Firefox')) browser = 'Firefox';
            else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
            else if (ua.includes('Edge')) browser = 'Edge';
            else if (ua.includes('Opera')) browser = 'Opera';

            if (ua.includes('Windows')) os = 'Windows';
            else if (ua.includes('Mac')) os = 'macOS';
            else if (ua.includes('Linux')) os = 'Linux';
            else if (ua.includes('Android')) os = 'Android';
            else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

            document.getElementById('browser').textContent = browser;
            document.getElementById('os').textContent = os;

            // Check emoji rendering
            const emoji = '👋';
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            ctx.font = '16px sans-serif';
            ctx.fillText(emoji, 0, 0);
            
            const imageData = ctx.getImageData(0, 0, 1, 1).data;
            const hasAlpha = imageData[3] === 0;
            const hasColor = imageData[0] !== 0 || imageData[1] !== 0 || imageData[2] !== 0;
            
            const emojiRender = document.getElementById('emoji-render');
            if (hasAlpha || hasColor) {
                emojiRender.textContent = '✅ Color Emoji Supported';
                emojiRender.style.color = '#4ade80';
            } else {
                emojiRender.textContent = '⚠️ Monochrome Emoji';
                emojiRender.style.color = '#ffd700';
            }
        }

        // Check if fonts loaded
        function checkFonts() {
            document.fonts.ready.then(function () {
                // Check CDN font
                document.fonts.load('16px "Noto Color Emoji"').then(function () {
                    const cdnTest = document.getElementById('test-cdn');
                    const statusCdn = document.getElementById('status-cdn');
                    if (cdnTest && statusCdn) {
                        cdnTest.style.fontFamily = "'Noto Color Emoji', sans-serif";
                        statusCdn.className = 'test-status status-good';
                        statusCdn.textContent = '✅ CDN Loaded';
                    }
                }).catch(function () {
                    const statusCdn = document.getElementById('status-cdn');
                    if (statusCdn) {
                        statusCdn.className = 'test-status status-bad';
                        statusCdn.textContent = '❌ CDN Failed';
                    }
                });

                // Check local font
                document.fonts.load('16px "Noto Color Emoji Local"').then(function () {
                    const statusLocal = document.getElementById('status-local');
                    if (statusLocal) {
                        statusLocal.className = 'test-status status-good';
                        statusLocal.textContent = '✅ Local Loaded';
                    }
                }).catch(function () {
                    const statusLocal = document.getElementById('status-local');
                    if (statusLocal) {
                        statusLocal.className = 'test-status status-bad';
                        statusLocal.textContent = '❌ Local Failed';
                    }
                });

                // Check local WOFF2 font
                document.fonts.load('16px "Noto Color Emoji WOFF2"').then(function () {
                    const statusWoff2 = document.getElementById('status-woff2');
                    if (statusWoff2) {
                        statusWoff2.className = 'test-status status-good';
                        statusWoff2.textContent = '✅ WOFF2 Loaded';
                    }
                }).catch(function () {
                    const statusWoff2 = document.getElementById('status-woff2');
                    if (statusWoff2) {
                        statusWoff2.className = 'test-status status-bad';
                        statusWoff2.textContent = '❌ WOFF2 Failed';
                    }
                });

                // Update font stack test
                const stackTest = document.getElementById('test-stack');
                if (stackTest) {
                    stackTest.style.fontFamily = "'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', sans-serif";
                }
            });
        }

        // Copy emoji to clipboard function
        function copyEmoji(emoji, name) {
            navigator.clipboard.writeText(emoji).then(function() {
                // Visual feedback
                event.target.closest('.emoji-ref-item').classList.add('copied');
                const copyHint = event.target.closest('.emoji-ref-item').querySelector('.copy-hint');
                copyHint.textContent = '✓ Copied: ' + emoji;

                // Remove the copied class after 2 seconds
                setTimeout(function() {
                    event.target.closest('.emoji-ref-item').classList.remove('copied');
                    if (copyHint) {
                        copyHint.textContent = 'Click to copy ' + emoji;
                    }
                }, 2000);
            }).catch(function(err) {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = emoji;
                document.body.appendChild(textArea);
                textArea.select();
                try {
                    document.execCommand('copy');
                    event.target.closest('.emoji-ref-item').classList.add('copied');
                    const copyHint = event.target.closest('.emoji-ref-item').querySelector('.copy-hint');
                    copyHint.textContent = '✓ Copied: ' + emoji;
                    setTimeout(function() {
                        event.target.closest('.emoji-ref-item').classList.remove('copied');
                        if (copyHint) {
                            copyHint.textContent = 'Click to copy ' + emoji;
                        }
                    }, 2000);
                } catch (err) {
                    alert('Failed to copy emoji: ' + emoji);
                }
                document.body.removeChild(textArea);
            });
        }

        // Initialize
        detectSystem();
        checkFonts();
    </script>
</body>
</html>