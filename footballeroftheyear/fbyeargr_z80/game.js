let currentLeague = null;
let playerTeam = null;
let allTeams = [];
let standings = [];
let week = 1;
let season = 1;
let recentResults = [];
let currentMatch = null;

function selectLeague(league) {
    currentLeague = league;
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('team-select').classList.remove('hidden');
    
    const title = document.getElementById('league-title');
    title.textContent = league.toUpperCase() + ' LEAGUE';
    
    const teamList = document.getElementById('team-list');
    teamList.innerHTML = '';
    
    allTeams = getTeamsByLeague(league);
    
    allTeams.forEach(team => {
        const btn = document.createElement('button');
        btn.textContent = team;
        btn.onclick = () => selectTeam(team);
        teamList.appendChild(btn);
    });
}

function selectTeam(team) {
    playerTeam = team;
    initGame();
}

function initGame() {
    standings = allTeams.map(team => ({
        team: team,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0
    }));
    
    week = 1;
    season = 1;
    recentResults = [];
    
    document.getElementById('team-select').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    updateDisplay();
}

function backToMenu() {
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('team-select').classList.add('hidden');
    document.getElementById('match-screen').classList.add('hidden');
    document.getElementById('results-screen').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
}

function updateDisplay() {
    document.getElementById('current-team').textContent = playerTeam;
    document.getElementById('season-info').textContent = 'SEASON ' + season;
    document.getElementById('date-info').textContent = 'WEEK ' + week;
    
    updateStandings();
}

function updateStandings() {
    const standingsDiv = document.getElementById('standings');
    
    standings.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        const gdA = a.goalsFor - a.goalsAgainst;
        const gdB = b.goalsFor - b.goalsAgainst;
        if (gdB !== gdA) return gdB - gdA;
        return b.goalsFor - a.goalsFor;
    });
    
    standingsDiv.innerHTML = `
        <table class="standings-table">
            <thead>
                <tr>
                    <th>POS</th>
                    <th>TEAM</th>
                    <th>P</th>
                    <th>W</th>
                    <th>D</th>
                    <th>L</th>
                    <th>GF</th>
                    <th>GA</th>
                    <th>PTS</th>
                </tr>
            </thead>
            <tbody>
                ${standings.map((s, i) => `
                    <tr class="${s.team === playerTeam ? 'player-team' : ''}">
                        <td>${i + 1}</td>
                        <td>${s.team}</td>
                        <td>${s.played}</td>
                        <td>${s.won}</td>
                        <td>${s.drawn}</td>
                        <td>${s.lost}</td>
                        <td>${s.goalsFor}</td>
                        <td>${s.goalsAgainst}</td>
                        <td>${s.points}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function simulateMatch(home, away) {
    const homeStrength = Math.random() * 0.4 + 0.3;
    const awayStrength = Math.random() * 0.4 + 0.3;
    
    const homeGoals = Math.floor(Math.random() * 4 * homeStrength + Math.random() * 0.5);
    const awayGoals = Math.floor(Math.random() * 3 * awayStrength + Math.random() * 0.5);
    
    return {
        home: home,
        away: away,
        homeGoals: homeGoals,
        awayGoals: awayGoals,
        events: generateMatchEvents(home, away, homeGoals, awayGoals)
    };
}

function generateMatchEvents(home, away, homeGoals, awayGoals) {
    const events = [];
    
    for (let i = 0; i < homeGoals; i++) {
        const minute = Math.floor(Math.random() * 90) + 1;
        events.push(`Minute ${minute}: GOAL! ${home} scores!`);
    }
    
    for (let i = 0; i < awayGoals; i++) {
        const minute = Math.floor(Math.random() * 90) + 1;
        events.push(`Minute ${minute}: GOAL! ${away} scores!`);
    }
    
    if (homeGoals === 0 && awayGoals === 0) {
        events.push("End of match: 0-0 draw");
    }
    
    events.sort((a, b) => {
        const minA = parseInt(a.match(/\d+/)[0]);
        const minB = parseInt(b.match(/\d+/)[0]);
        return minA - minB;
    });
    
    return events;
}

function updateStandingsAfterMatch(match) {
    const homeStanding = standings.find(s => s.team === match.home);
    const awayStanding = standings.find(s => s.team === match.away);
    
    homeStanding.played++;
    awayStanding.played++;
    homeStanding.goalsFor += match.homeGoals;
    homeStanding.goalsAgainst += match.awayGoals;
    awayStanding.goalsFor += match.awayGoals;
    awayStanding.goalsAgainst += match.homeGoals;
    
    if (match.homeGoals > match.awayGoals) {
        homeStanding.won++;
        homeStanding.points += 3;
        awayStanding.lost++;
    } else if (match.homeGoals < match.awayGoals) {
        awayStanding.won++;
        awayStanding.points += 3;
        homeStanding.lost++;
    } else {
        homeStanding.drawn++;
        awayStanding.drawn++;
        homeStanding.points++;
        awayStanding.points++;
    }
}

function nextWeek() {
    const matches = [];
    const teams = [...allTeams];
    
    for (let i = 0; i < teams.length - 1; i += 2) {
        const match = simulateMatch(teams[i], teams[i + 1]);
        matches.push(match);
        updateStandingsAfterMatch(match);
    }
    
    recentResults = matches;
    week++;
    
    if (week > allTeams.length - 1) {
        season++;
        week = 1;
    }
    
    updateDisplay();
}

function playMatch() {
    const opponents = allTeams.filter(t => t !== playerTeam);
    const opponent = opponents[Math.floor(Math.random() * opponents.length)];
    
    currentMatch = simulateMatch(playerTeam, opponent);
    updateStandingsAfterMatch(currentMatch);
    
    document.getElementById('match-title').textContent = currentMatch.home + ' vs ' + currentMatch.away;
    document.getElementById('home-team').textContent = currentMatch.home;
    document.getElementById('away-team').textContent = currentMatch.away;
    document.getElementById('score-board').textContent = currentMatch.homeGoals + ' - ' + currentMatch.awayGoals;
    
    const matchLog = document.getElementById('match-log');
    matchLog.innerHTML = currentMatch.events.map(e => `<div>${e}</div>`).join('');
    
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('match-screen').classList.remove('hidden');
    
    recentResults = [currentMatch, ...recentResults].slice(0, 10);
}

function finishMatch() {
    week++;
    if (week > allTeams.length - 1) {
        season++;
        week = 1;
    }
    
    document.getElementById('match-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    updateDisplay();
}

function viewResults() {
    const resultsList = document.getElementById('results-list');
    
    if (recentResults.length === 0) {
        resultsList.innerHTML = '<p>No recent results</p>';
    } else {
        resultsList.innerHTML = recentResults.map(r => `
            <div class="result-item">
                <span>${r.home}</span>
                <span class="result-score">${r.homeGoals} - ${r.awayGoals}</span>
                <span>${r.away}</span>
            </div>
        `).join('');
    }
    
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('results-screen').classList.remove('hidden');
}

function closeResults() {
    document.getElementById('results-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
}