// Helper script to fix remaining ES6 patterns in data.js
var fs = require('fs');

var content = fs.readFileSync('data.js', 'utf8');

// Fix Array.fill().map() patterns (most common issue)
content = content.replace(/new Array\((\d+)\)\)\.fill\(([^)]+)\)\)\.map\(\(\) => ([^)]+)\)/g, 
  'CSB.arrayFrom($1, function() { return $2; })');

// Fix template literals
content = content.replace(/`([^`]*)`/g, function(match) {
  return "'" + match.slice(1, -1).replace(/\$\{[^}]+\}/g, "' + $& + '") + "'";
});

// Remove module.exports block
content = content.replace(/if \(typeof module[^;]*;/g, '// ES5: Removed module exports')
  .replace(/module\.exports[^;]*;/g, '// ES5: Removed module exports')
  .replace(/if \(typeof module[^}]*}/g, '');

fs.writeFileSync('data.js', content);
console.log('Fixed data.js');
