<html class="no-js" lang="gr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RoboJS - Διαγωνισμός Ρομποτ</title>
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
        padding: 10px;
        display: flex;
        flex-direction: column;
      }
      .main-layout {
        display: flex;
        gap: 15px;
        max-width: 1600px;
        margin: 0 auto;
        width: 100%;
        flex: 1;
      }
      .left-panel {
        flex: 0 0 400px;
        max-width: 400px;
        background: white;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        padding: 20px;
        overflow-y: auto;
        max-height: calc(100vh - 20px);
      }
      .right-panel {
        flex: 1;
        background: white;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        padding: 15px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .left-panel h1 {
        color: #667eea;
        text-align: center;
        margin-bottom: 20px;
        font-size: 1.8em;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
      }
      .filter-section {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        padding: 20px;
        border-radius: 10px;
        margin-bottom: 20px;
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
      }
      .filter-section label {
        font-weight: bold;
        color: #667eea;
        font-size: 0.95em;
        width: 100%;
      }
      .filter-section input {
        width: 100%;
        padding: 10px 15px;
        border: 2px solid #667eea;
        border-radius: 20px;
        font-size: 0.9em;
        outline: none;
        transition: all 0.3s ease;
      }
      .filter-section input:focus {
        border-color: #764ba2;
        box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
      }
      .btn-generate {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 20px;
        font-size: 0.9em;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        flex: 1;
        min-width: 140px;
      }
      .btn-generate:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
      }
      .toggle-section {
        text-align: center;
        margin-bottom: 15px;
      }
      .btn-toggle {
        background: #667eea;
        color: white;
        border: none;
        padding: 8px 15px;
        border-radius: 15px;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s;
        font-size: 0.85em;
      }
      .btn-toggle:hover {
        background: #764ba2;
      }
      .bots-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 8px;
        margin-bottom: 20px;
      }
      .bot-card {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        border-radius: 6px;
        padding: 8px;
        transition: transform 0.2s, box-shadow 0.2s;
        border: 1px solid #667eea;
        text-align: center;
      }
      .bot-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(102, 126, 234, 0.2);
      }
      .bot-card h3 {
        color: #667eea;
        margin: 5px 0;
        font-size: 0.8em;
        word-wrap: break-word;
      }
      .bot-card a {
        display: inline-block;
        background: #667eea;
        color: white;
        text-decoration: none;
        padding: 4px 10px;
        border-radius: 10px;
        font-size: 0.7em;
        font-weight: bold;
        transition: background 0.3s;
      }
      .bot-card a:hover {
        background: #764ba2;
      }
      .tournament-section {
        background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
        padding: 20px;
        border-radius: 10px;
        margin-top: 20px;
      }
      .tournament-section h2 {
        color: #d35400;
        margin-bottom: 15px;
        font-size: 1.5em;
        text-align: center;
      }
      .round {
        margin-bottom: 20px;
      }
      .round h3 {
        color: #d35400;
        margin-bottom: 10px;
        font-size: 1.2em;
      }
      .match {
        background: white;
        padding: 12px;
        margin: 8px 0;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-left: 4px solid #667eea;
      }
      .match-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.9em;
      }
      .match-bot {
        font-weight: bold;
        color: #667eea;
      }
      .match-vs {
        color: #d35400;
        font-weight: bold;
        margin: 0 8px;
      }
      .match-link {
        background: #667eea;
        color: white;
        text-decoration: none;
        padding: 6px 15px;
        border-radius: 15px;
        font-weight: bold;
        transition: background 0.3s;
        font-size: 0.85em;
        text-align: center;
        display: inline-block;
      }
      .match-link:hover {
        background: #764ba2;
      }
      .winner-buttons {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .btn-winner {
        background: #27ae60;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 15px;
        cursor: pointer;
        font-weight: bold;
        transition: all 0.3s;
        font-size: 0.8em;
        flex: 1;
        min-width: 100px;
      }
      .btn-winner:hover {
        background: #2ecc71;
        transform: scale(1.02);
      }
      .btn-winner.winner-selected {
        background: #f39c12;
      }
      .match.completed {
        border-left: 4px solid #27ae60;
        background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
      }
      .winner-display {
        color: #27ae60;
        font-weight: bold;
        font-size: 1em;
        text-align: center;
      }
      .no-bots {
        text-align: center;
        padding: 30px;
        color: #666;
        font-size: 1em;
      }
      .bot-count {
        text-align: center;
        color: #667eea;
        font-size: 0.8em;
        margin-bottom: 8px;
        font-weight: normal;
      }
      .game-frame {
        width: 100%;
        height: 100%;
        border: none;
        border-radius: 10px;
        background: #000;
      }
      .game-header {
        color: #667eea;
        text-align: center;
        margin-bottom: 15px;
        font-size: 1.8em;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
      }
      @media (max-width: 900px) {
        .main-layout {
          flex-direction: column;
        }
        .left-panel {
          flex: none;
          max-width: none;
          max-height: none;
        }
        .right-panel {
          min-height: 600px;
        }
      }
    </style>
  </head>
  <body>
    <div class="main-layout">
      <div class="left-panel">
        <h1>🤖 Διαγωνισμός Ρομποτ</h1>
        
        <div class="filter-section">
          <label for="filter">Φίλτρο:</label>
          <input type="text" id="filter" name="filter" placeholder="Εισάγετε φίλτρο για τα ρομποτ..." 
                 value="<?php echo isset($_GET['filter']) ? htmlspecialchars($_GET['filter']) : ''; ?>">
          <button class="btn-generate" onclick="applyFilter()">Φίλτρο</button>
        </div>

        <div class="bot-count">
          Βρέθηκαν <?php echo count(getFilteredBots()); ?> ρομποτ
        </div>

        <div class="toggle-section">
          <button class="btn-toggle" onclick="toggleBots()">👁️ Toggle Bots List</button>
          <button class="btn-generate" onclick="generateTournament()">🏆 Generate CUP</button>
        </div>

        <div class="bots-grid" id="botsGrid">
          <?php
          $bots = getFilteredBots();
          if (!empty($bots)) {
            foreach ($bots as $bot) {
              echo "<div class='bot-card'>";
              echo "<h3>🤖 $bot</h3>";
              echo "<a href='#' onclick=\"loadMatch('$bot', 'SittingDuck')\">ΜΑΧΗ vs SittingDuck</a>";
              echo "</div>";
            }
          } else {
            echo "<div class='no-bots'>Δεν βρέθηκαν ρομποτ που ταιριάζουν με το φίλτρο</div>";
          }
          ?>
        </div>

        <div class="tournament-section" id="tournament" style="display: none;">
          <div style="text-align: right; margin-bottom: 15px;">
            <button class="btn-generate" onclick="resetTournament()">🔄 Reset</button>
          </div>
          <h2>🏆 Knockout Tournament</h2>
          <div id="tournament-bracket"></div>
        </div>
      </div>

      <div class="right-panel">
        <h2 class="game-header">🎮 Game Arena</h2>
        <iframe id="gameFrame" name="gameFrame" src="index.html" class="game-frame"></iframe>
      </div>
    </div>

    <script>
      let tournamentData = null;
      let tournamentKey = 'robojs_tournament';
      let botsVisible = true;

      function toggleBots() {
        const botsGrid = document.getElementById('botsGrid');
        botsVisible = !botsVisible;
        botsGrid.style.display = botsVisible ? 'grid' : 'none';
      }

      function applyFilter() {
        const filter = document.getElementById('filter').value;
        window.location.href = window.location.pathname + '?filter=' + encodeURIComponent(filter);
      }

      function loadMatch(bot1, bot2) {
        const gameFrame = document.getElementById('gameFrame');
        const url = 'index.html?bot1=' + encodeURIComponent(bot1) + '&bot2=' + encodeURIComponent(bot2);
        gameFrame.src = url;
        return false;
      }

      function generateTournament() {
        const bots = <?php echo json_encode(getFilteredBots()); ?>;
        
        if (bots.length < 2) {
          alert('Χρειζονται τουλάχιστον 2 ρομποτ για να δημιουργηθεί τουρνουά!');
          return;
        }

        const shuffled = [...bots].sort(() => Math.random() - 0.5);
        const firstRound = [];
        
        for (let i = 0; i < shuffled.length; i += 2) {
          if (i + 1 < shuffled.length) {
            firstRound.push({
              bot1: shuffled[i],
              bot2: shuffled[i + 1],
              winner: null
            });
          } else {
            firstRound.push({
              bot1: shuffled[i],
              bot2: 'SittingDuck',
              winner: null
            });
          }
        }

        tournamentData = {
          originalBots: bots,
          currentRound: 1,
          rounds: [firstRound]
        };

        localStorage.setItem(tournamentKey, JSON.stringify(tournamentData));
        renderTournament();
        document.getElementById('tournament').style.display = 'block';
        document.getElementById('tournament').scrollIntoView({ behavior: 'smooth' });
      }

      function renderTournament() {
        const html = tournamentData.rounds.map((round, roundIndex) => {
          const roundHtml = round.map((match, matchIndex) => {
            const hasWinner = match.winner !== null;
            const matchClass = hasWinner ? 'match completed' : 'match';
            const isSittingDuckMatch = match.bot1 === 'SittingDuck' || match.bot2 === 'SittingDuck';
            
            let content = '';
            
            if (hasWinner) {
              content = `
                <div class="winner-display">🏆 ${match.winner}</div>
              `;
            } else if (isSittingDuckMatch) {
              const autoWinner = match.bot1 === 'SittingDuck' ? match.bot2 : match.bot1;
              content = `
                <div class="match-header">
                  <span class="match-bot">${match.bot1}</span>
                  <span class="match-vs">VS</span>
                  <span class="match-bot">${match.bot2}</span>
                </div>
                <div style="color: #f39c12; font-weight: bold; font-size: 0.85em; text-align: center;">🎖️ Auto-win: ${autoWinner}</div>
                <button class="btn-winner" onclick="selectWinner(${roundIndex}, ${matchIndex}, '${autoWinner}')">Confirm Winner</button>
              `;
            } else {
              content = `
                <div class="match-header">
                  <span class="match-bot">${match.bot1}</span>
                  <span class="match-vs">VS</span>
                  <span class="match-bot">${match.bot2}</span>
                </div>
                <a href="#" onclick="loadMatch('${match.bot1}', '${match.bot2}')" class="match-link">Start Match</a>
                <div class="winner-buttons">
                  <button class="btn-winner" onclick="selectWinner(${roundIndex}, ${matchIndex}, '${match.bot1}')">Winner: ${match.bot1}</button>
                  <button class="btn-winner" onclick="selectWinner(${roundIndex}, ${matchIndex}, '${match.bot2}')">Winner: ${match.bot2}</button>
                </div>
              `;
            }
            
            return `<div class="${matchClass}">${content}</div>`;
          }).join('');
          
          return `<div class="round"><h3>🔥 Round ${roundIndex + 1}</h3>${roundHtml}</div>`;
        }).join('');

        document.getElementById('tournament-bracket').innerHTML = html;
      }

      function selectWinner(roundIndex, matchIndex, winner) {
        tournamentData.rounds[roundIndex][matchIndex].winner = winner;
        localStorage.setItem(tournamentKey, JSON.stringify(tournamentData));
        
        const currentRound = tournamentData.rounds[roundIndex];
        const allMatchesCompleted = currentRound.every(match => match.winner !== null);
        
        if (allMatchesCompleted) {
          const winners = currentRound.map(match => match.winner).filter(w => w !== null);
          
          if (winners.length > 1) {
            const nextRound = [];
            
            for (let i = 0; i < winners.length; i += 2) {
              if (i + 1 < winners.length) {
                nextRound.push({
                  bot1: winners[i],
                  bot2: winners[i + 1],
                  winner: null
                });
              } else {
                nextRound.push({
                  bot1: winners[i],
                  bot2: 'SittingDuck',
                  winner: null
                });
              }
            }
            
            tournamentData.rounds.push(nextRound);
            tournamentData.currentRound++;
            localStorage.setItem(tournamentKey, JSON.stringify(tournamentData));
          } else if (winners.length === 1) {
            alert('🏆 Champion: ' + winners[0] + '! 🏆');
          }
        }
        
        renderTournament();
      }

      function resetTournament() {
        if (confirm('Are you sure you want to reset the tournament?')) {
          localStorage.removeItem(tournamentKey);
          tournamentData = null;
          document.getElementById('tournament-bracket').innerHTML = '';
          document.getElementById('tournament').style.display = 'none';
        }
      }

      function loadSavedTournament() {
        const saved = localStorage.getItem(tournamentKey);
        if (saved) {
          tournamentData = JSON.parse(saved);
          document.getElementById('tournament').style.display = 'block';
          renderTournament();
        }
      }

      document.getElementById('filter').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          applyFilter();
        }
      });

      window.onload = loadSavedTournament;
    </script>

    <?php
    function getFilteredBots() {
      $directory = "./bots/";
      $phpfiles = glob($directory . "*.js");
      $bots = [];
      $filter = isset($_GET['filter']) ? strtolower($_GET['filter']) : '';

      foreach ($phpfiles as $phpfile) {
        $phpfile = str_replace($directory, "", $phpfile);
        $phpfile = str_replace(".js", "", $phpfile);
        
        if (empty($filter) || strpos(strtolower($phpfile), $filter) !== false) {
          $bots[] = $phpfile;
        }
      }

      return $bots;
    }
    ?>
  </body>
</html>
