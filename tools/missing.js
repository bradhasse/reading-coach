/* Reports every word used in a sentence or story that the word bank cannot
 * account for, and works out what to do about it:
 *
 *   ADD <level>    decodable with sounds already taught — just add it there
 *   LATE <level>   decodable, but not until a later level — rewrite the line
 *   IRREGULAR      contains a sound we never teach — make it a tricky word
 */
global.window = {};
require('../js/data/phonemes.js');
require('../js/data/levels.js');
var RC = global.window.RC, ph = RC.phonemes, lv = RC.levels;

var used = {};   // bare word -> earliest level it is used at
lv.all.forEach(function (L) {
  function scan(text) {
    text.split(/\s+/).forEach(function (raw) {
      var b = raw.toLowerCase().replace(/[^a-z']/g, '');
      if (b && (used[b] === undefined || L.n < used[b])) used[b] = L.n;
    });
  }
  L.sentences.forEach(function (s) { scan(s.split('|')[0]); });
  L.stories.forEach(function (st) { scan(st.title); st.lines.forEach(scan); });
});

var add = {}, late = [], irregular = [];
Object.keys(used).sort().forEach(function (w) {
  var at = lv.availableAt(w);
  if (at <= used[w]) return;                        // fine
  var units = ph.split(w), min = 0, bad = false;
  units.forEach(function (u) {
    if (u.silent) return;
    if (!u.g) { bad = true; return; }
    if (u.g.level > min) min = u.g.level;
  });
  if (bad) { irregular.push(w + ' (used L' + used[w] + ')'); return; }
  if (at !== 99) { late.push(w + ': used L' + used[w] + ', available L' + at); return; }
  if (min <= used[w]) { (add[min] = add[min] || []).push(w); }
  else late.push(w + ': used L' + used[w] + ', earliest possible L' + min +
                 '  [' + units.map(function (u) { return u.letters; }).join('-') + ']');
});

console.log('=== ADD to these levels (decodable already, just missing) ===');
Object.keys(add).sort(function (a, b) { return a - b; }).forEach(function (l) {
  console.log('  L' + l + ': ' + add[l].join(' '));
});
console.log('\n=== REWRITE the line (word is not available yet) ===');
late.forEach(function (x) { console.log('  ' + x); });
console.log('\n=== MAKE TRICKY (sound we never teach) ===');
irregular.forEach(function (x) { console.log('  ' + x); });
