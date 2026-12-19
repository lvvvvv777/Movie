// Запуск тестов в терминале: node tests/run-node.js
const { runAll } = require('./tests');
const results = runAll();
let failed = 0;
results.forEach(function (r) {
  if (r.pass) console.log('  ✓ ' + r.name);
  else { failed++; console.log('  ✗ ' + r.name + '\n      → ' + r.error); }
});
console.log('\nПройдено: ' + (results.length - failed) + ' из ' + results.length);
process.exit(failed ? 1 : 0);
