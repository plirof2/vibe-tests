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
        padding: 20px;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        background: white;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        padding: 30px;
      }
      h1 {
        color: #667eea;
        text-align: center;
        margin-bottom: 30px;
        font-size: 2.5em;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
      }
      .filter-section {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        padding: 25px;
        border-radius: 10px;
        margin-bottom: 30px;
        display: flex;
        gap: 15px;
        align-items: center;
        flex-wrap: wrap;
      }
      .filter-section label {
        font-weight: bold;
        color: #667eea;
        font-size: 1.1em;
      }
      .filter-section input {
        flex: 1;
        min-width: 200px;
        padding: 12px 20px;
        border: 2px solid #667eea;
        border-radius: 25px;
        font-size: 1em;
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
        padding: 12px 30px;
        border-radius: 25px;
        font-size: 1em;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        text-transform: uppercase;
        letter-spacing: 1px;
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
        padding: 8px 20px;
        border-radius: 20px;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s;
      }
      .btn-toggle:hover {
        background: #764ba2;
      }
      .bots-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 10px;
        margin-bottom: 30px;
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
        font-size: 0.9em;
        word-wrap: break-word;
      }
      .bot-card a {
        display: inline-block;
        background: #667eea;
        color: white;
        text-decoration: none;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.75em;
        font-weight: bold;
        transition: background 0.3s;
      }
      .bot-card a:hover {
        background: #764ba2;
      }
      .tournament-section {
        background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
        padding: 30px;
        border-radius: 10px;
        margin-top: 30px;
      }
      .tournament-section h2 {
        color: #d35400;
        margin-bottom: 20px;
        font-size: 2em;
        text-align: center;
      }
      .round {
        margin-bottom: 30px;
      }
      .round h3 {
        color: #d35400;
        margin-bottom: 15px;
        font-size: 1.5em;
      }
      .match {
        background: white;
        padding: 15px;
        margin: 10px 0;
        border-radius: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-left: 4px solid #667eea;
      }
      .match-bot {
        font-weight: bold;
        color: #667eea;
      }
      .match-vs {
        color: #d35400;
        font-weight: bold;
        margin: 0 15px;
      }
      .match-link {
        background: #667eea;
        color: white;
        text-decoration: none;
        padding: 8px 20px;
        border-radius: 20px;
        font-weight: bold;
        transition: background 0.3s;
      }
      .match-link:hover {
        background: #764ba2;
      }
      .winner-buttons {
        display: flex;
        gap: 10px;
      }
      .btn-winner {
        background: #27ae60;
        color: white;
        border: none;
        padding: 8px 15px;
        border-radius: 20px;
        cursor: pointer;
        font-weight: bold;
        transition: all 0.3s;
      }
      .btn-winner:hover {
        background: #2ecc71;
        transform: scale(1.05);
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
        font-size: 1.2em;
      }
      .no-bots {
        text-align: center;
        padding: 40px;
        color: #666;
        font-size: 1.2em;
      }
      .bot-count {
        text-align: center;
        color: #667eea;
        font-size: 0.85em;
        margin-bottom: 8px;
        font-weight: normal;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>🤖 Διαγωνισμός Ρομποτ</h1>
      
      <div class="filter-section">
        <label for="filter">Φίλτρο:</label>
        <input type="text" id="filter" name="filter" placeholder="Εισάγετε φίλτρο για τα ρομποτ..." 
               value="<?php echo isset($_GET['filter']) ? htmlspecialchars($_GET['filter']) : ''; ?>">
        <button class="btn-generate" onclick="applyFilter()">Εφαρμογή Φίλτρου</button>
        <button class="btn-generate" onclick="generateTournament()">🏆 Generate CUP</button>
      </div>

      <div class="bot-count">
        Βρέθηκαν <?php echo count(getFilteredBots()); ?> ρομποτ
      </div>

      <div class="toggle-section">
        <button class="btn-toggle" onclick="toggleBots()">👁️ Toggle Bots List</button>
      </div>

      <div class="bots-grid" id="botsGrid">
        <?php
        $bots = getFilteredBots();
        if (!empty($bots)) {
          foreach ($bots as $bot) {
            echo "<div class='bot-card'>";
            echo "<h3>🤖 $bot</h3>";
            echo "<a href='index.html?bot1=$bot&bot2=SittingDuck' target='_blank'>ΜΑΧΗ vs SittingDuck</a>";
            echo "</div>";
          }
        } else {
          echo "<div class='no-bots'>Δεν βρέθηκαν ρομποτ που ταιριάζουν με το φίλτρο</div>";
        }
        ?>
      </div>

      <div class="tournament-section" id="tournament" style="display: none;">
        <div style="text-align: right; margin-bottom: 20px;">
          <button class="btn-generate" onclick="resetTournament()">🔄 Reset Tournament</button>
        </div>
        <h2>🏆 Knockout Tournament</h2>
        <div id="tournament-bracket"></div>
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
                <span class="winner-display">🏆 ${match.winner}</span>
              `;
            } else if (isSittingDuckMatch) {
              const autoWinner = match.bot1 === 'SittingDuck' ? match.bot2 : match.bot1;
              content = `
                <span class="match-bot">${match.bot1}</span>
                <span class="match-vs">VS</span>
                <span class="match-bot">${match.bot2}</span>
                <span style="color: #f39c12; font-weight: bold;">🎖️ Auto-win: ${autoWinner}</span>
                <button class="btn-winner" onclick="selectWinner(${roundIndex}, ${matchIndex}, '${autoWinner}')">Confirm Winner</button>
              `;
            } else {
              content = `
                <span class="match-bot">${match.bot1}</span>
                <span class="match-vs">VS</span>
                <span class="match-bot">${match.bot2}</span>
                <a href="index.html?bot1=${encodeURIComponent(match.bot1)}&bot2=${encodeURIComponent(match.bot2)}" target="_blank" class="match-link">Start Match</a>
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
