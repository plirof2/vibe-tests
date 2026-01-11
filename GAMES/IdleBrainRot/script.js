// Brain Rot Stealer v1.1 - ES5 Edition with Euro Stats Dashboard

var brainRot = 0;
var productionRate = 1;
var clickMultiplier = 1;
var characters = {};
var totalIdle = 0;
var totalMultAll = 1;

// Character Data
var allCharacters = [
  {name:"Skibidi Toilet",cost:100,boost:{idle:1},luck:20,desc:"The flushing menace that clogs your mind.",steal:{success:50,penalty:50}},
  {name:"Ohio Rizzler",cost:500,boost:{click:1.5},luck:15,desc:"Charms your brain into submission with rizz.",steal:{success:40,penalty:200}},
  {name:"Sigma Mew",cost:1000,boost:{idle:5},luck:10,desc:"The lone wolf cat that mews away your IQ.",steal:{success:30,penalty:500}},
  {name:"Fanum Taxer",cost:2500,boost:{idleMult:2},luck:8,desc:"Taxes your thoughts for ultimate brain drain.",steal:{success:25,penalty:1000}},
  {name:"Grimace Shaker",cost:5000,boost:{idle:10},luck:5,desc:"Shakes up your neurons with purple vibes.",steal:{success:20,penalty:2000}},
  {name:"Goon Cave Dweller",cost:10000,boost:{allMult:2.5},luck:3,desc:"Lurks in the depths of your subconscious.",steal:{success:15,penalty:5000}},
  {name:"Aura Breaker",cost:25000,boost:{idle:25},luck:2,desc:"Shatters your mental aura for profit.",steal:{success:10,penalty:10000}},
  {name:"Mogger Supreme",cost:50000,boost:{click:3},luck:1,desc:"Mogs your brain into eternal rot.",steal:{success:5,penalty:25000}},
  {name:"Edge Lord",cost:100000,boost:{idle:50},luck:0.5,desc:"Edges your sanity to the brink.",steal:{success:2,penalty:50000}},
  {name:"Ultimate Rot King",cost:500000,boost:{allMult:5},luck:0.1,desc:"The final boss of brain decay—steal at your peril.",steal:{success:1,penalty:100000}}
];

for (var i = 0; i < allCharacters.length; i++) {
  characters[allCharacters[i].name] = 0;
}

// --- UI Update ---
function updateDisplay() {
  document.getElementById('brainRotDisplay').innerHTML = "Brain Rot: €" + Math.floor(brainRot);
  document.getElementById('rateDisplay').innerHTML = "Income: €" + productionRate.toFixed(2) + "/sec";
  renderCharacters();
  checkWin();
}

// --- Character UI ---
function renderCharacters() {
  var list = document.getElementById('charactersList');
  list.innerHTML = "";
  for (var i = 0; i < allCharacters.length; i++) {
    var c = allCharacters[i];
    var div = document.createElement('div');
    div.className = "charItem";
    div.innerHTML =
      "<b>" + c.name + "</b> (" + characters[c.name] + "/10)<br>" +
      c.desc + "<br>Cost: €" + c.cost + "<br>" +
      "<button onclick='buyCharacter(\"" + c.name + "\")'>Buy</button>";
    list.appendChild(div);
  }
}

// --- Production ---
function updateProductionRate() {
  var baseIdle = 1, idleAdd = 0, idleMult = 1, allMult = 1;
  var totalPerSec = 0;
  for (var i = 0; i < allCharacters.length; i++) {
    var c = allCharacters[i];
    var count = characters[c.name];
    if (count > 0) {
      if (c.boost.idle) idleAdd += count * c.boost.idle;
      if (c.boost.idleMult) idleMult *= Math.pow(c.boost.idleMult, count);
      if (c.boost.allMult) allMult *= Math.pow(c.boost.allMult, count);
    }
  }
  totalIdle = (baseIdle + idleAdd) * idleMult;
  totalMultAll = allMult;
  productionRate = totalIdle * allMult;
  document.getElementById('rateDisplay').innerHTML = "Income: €" + productionRate.toFixed(2) + "/sec";
}

// --- Buy Function ---
function buyCharacter(name) {
  var c = getCharacterByName(name);
  if (!c) return;
  if (brainRot >= c.cost && characters[name] < 10) {
    brainRot -= c.cost;
    characters[name]++;
    updateProductionRate();
    updateDisplay();
    saveGame();
  }
}

function getCharacterByName(name) {
  for (var i = 0; i < allCharacters.length; i++) {
    if (allCharacters[i].name === name) return allCharacters[i];
  }
  return null;
}

// --- Idle Loop ---
setInterval(function() {
  brainRot += productionRate;
  updateDisplay();
  saveGame();
}, 1000);

// --- Click Steal ---
document.getElementById('clickButton').onclick = function() {
  var gain = 1;
  brainRot += gain;
  updateDisplay();
};

// --- Attempt Steal ---
document.getElementById('stealButton').onclick = function() {
  var c = allCharacters[Math.floor(Math.random() * allCharacters.length)];
  var roll = Math.random() * 100;
  if (roll < c.steal.success) {
    characters[c.name]++;
    updateProductionRate();
    alert("💀 You stole " + c.name + "! The rot grows.");
  } else {
    brainRot = Math.max(0, brainRot - c.steal.penalty);
    alert("Steal failed! Lost €" + c.steal.penalty);
  }
  updateDisplay();
  saveGame();
};

// --- Random Luck Events ---
function randomLuckEvent() {
  var roll = Math.random() * 100;
  for (var i = 0; i < allCharacters.length; i++) {
    var c = allCharacters[i];
    if (roll < c.luck) {
      if (characters[c.name] < 10) {
        characters[c.name]++;
        alert("🍀 Lucky drop! You found " + c.name + "!");
      }
      break;
    }
  }
  updateProductionRate();
  saveGame();
  setTimeout(randomLuckEvent, Math.floor(Math.random() * 50000) + 10000);
}
setTimeout(randomLuckEvent, 20000);

// --- Win Condition ---
function checkWin() {
  var allOwned = true;
  for (var i = 0; i < allCharacters.length; i++) {
    if (characters[allCharacters[i].name] === 0) {
      allOwned = false;
      break;
    }
  }
  if (allOwned || brainRot >= 1000000) {
    document.getElementById('winMessage').style.display = 'block';
  }
}

// --- Inventory with Stats ---
function openInventory() {
  var modal = document.getElementById('inventoryModal');
  var content = document.getElementById('inventoryContent');
  var summary = document.getElementById('rateSummary');
  
  content.innerHTML = "";
  summary.innerHTML = "💸 Total Income: €" + productionRate.toFixed(2) + "/sec<br>" +
                      "🧩 Idle Base: €" + totalIdle.toFixed(2) + "/sec<br>" +
                      "💀 Overall Multiplier: ×" + totalMultAll.toFixed(2);

  for (var i = 0; i < allCharacters.length; i++) {
    var c = allCharacters[i];
    if (characters[c.name] > 0) {
      var div = document.createElement('div');
      var rarity = c.luck >= 10 ? "Common" :
                   c.luck >= 5 ? "Uncommon" :
                   c.luck >= 1 ? "Rare" : "Mythic";
      var rate = (c.boost.idle ? c.boost.idle * characters[c.name] : 0);
      div.className = "inventoryItem";
      div.innerHTML = "<b>" + c.name + "</b> ×" + characters[c.name] +
                      " | Rarity: " + rarity + " | Generates: €" + rate.toFixed(2) + "/s";
      content.appendChild(div);
    }
  }
  if (content.innerHTML === "") content.innerHTML = "<p>Your vault is empty. Rot harder!</p>";

  modal.style.display = "block";
}

function closeInventory() {
  document.getElementById('inventoryModal').style.display = "none";
}

document.getElementById('inventoryButton').onclick = openInventory;
document.getElementById('closeInventory').onclick = closeInventory;
window.onclick = function(e) {
  var modal = document.getElementById('inventoryModal');
  if (e.target === modal) modal.style.display = "none";
};

// --- Save / Load ---
function saveGame() {
  var save = {
    brainRot: brainRot,
    characters: characters
  };
  localStorage.setItem("brainRotSave", JSON.stringify(save));
}

function loadGame() {
  var data = localStorage.getItem("brainRotSave");
  if (data) {
    var save = JSON.parse(data);
    brainRot = save.brainRot || 0;
    characters = save.characters || characters;
  }
  updateProductionRate();
  updateDisplay();
}
loadGame();
