/* Curriculum validator. Run with:  node tools/validate.js
 *
 * Checks the one rule the whole programme depends on: a child is never shown
 * a word containing a sound the child has not been taught.
 */
global.window = {};
require('../js/data/phonemes.js');
require('../js/data/levels.js');
var RC = global.window.RC, ph = RC.phonemes, lv = RC.levels;

var errors = [], warnings = [];
function err(m) { errors.push(m); }
function warn(m) { warnings.push(m); }

/* 1. Every word's graphemes must be taught at or before the word's level. */
lv.words.forEach(function (w) {
  w.ids.forEach(function (id) {
    var g = ph.get(id);
    if (!g) { err('L' + w.level + ' "' + w.word + '": unknown sound "' + id + '"'); return; }
    if (g.level > w.level) {
      err('L' + w.level + ' "' + w.word + '": uses ' + g.display + ' [' + id + '] from Level ' + g.level);
    }
  });
  if (!w.ids.length) err('L' + w.level + ' "' + w.word + '": no sounds at all');
});

/* 2. Every word in a sentence or story must be decodable or tricky by then. */
function checkText(level, where, text) {
  text.split(/\s+/).forEach(function (raw) {
    var bare = raw.toLowerCase().replace(/[^a-z']/g, '');
    if (!bare) return;
    var at = lv.availableAt(bare);
    if (at === 99) err('L' + level + ' ' + where + ': "' + bare + '" unreadable  (in: ' + text.trim() + ')');
    else if (at > level) err('L' + level + ' ' + where + ': "' + bare + '" needs Level ' + at + '  (in: ' + text.trim() + ')');
  });
}

lv.all.forEach(function (L) {
  L.sentences.forEach(function (s, i) { checkText(L.n, 'sentence ' + (i + 1), s.split('|')[0]); });
  L.stories.forEach(function (st, i) {
    checkText(L.n, 'story ' + (i + 1) + ' title', st.title);
    st.lines.forEach(function (ln, j) { checkText(L.n, 'story ' + (i + 1) + ' line ' + (j + 1), ln); });
  });
});

/* 3. Duplicates and sanity. */
var seen = {};
lv.words.forEach(function (w) {
  if (seen[w.word]) warn('duplicate word "' + w.word + '" (L' + seen[w.word] + ' and L' + w.level + ')');
  else seen[w.word] = w.level;
});
lv.all.forEach(function (L) {
  if (L.n > 1 && !L.sentences.length) warn('Level ' + L.n + ' has no sentences');
  L.tricky.forEach(function (t) {
    if (!lv.trickyNotes[t]) warn('tricky word "' + t + '" has no note for the adult');
  });
});
var trickySeen = {};
lv.tricky.forEach(function (t) {
  if (trickySeen[t.word]) warn('tricky word "' + t.word + '" listed twice (L' + trickySeen[t.word] + ', L' + t.level + ')');
  else trickySeen[t.word] = t.level;
});

/* 4. Capital letters only from Level 7 on. */
lv.all.forEach(function (L) {
  if (L.n >= 7) return;
  var hits = [];
  L.sentences.concat(L.stories.reduce(function (a, s) { return a.concat([s.title], s.lines); }, []))
    .forEach(function (text) {
      var m = text.replace(/\bI\b/g, '').match(/[A-Z]/g);
      if (m) hits.push(text.trim());
    });
  if (hits.length) warn('Level ' + L.n + ' has capitals before they are taught: ' + hits.slice(0, 3).join(' / '));
});

/* ---- report ---- */
console.log('words ' + lv.words.length + ' | tricky ' + lv.tricky.length +
  ' | sentences ' + lv.all.reduce(function (n, L) { return n + L.sentences.length; }, 0) +
  ' | stories ' + lv.all.reduce(function (n, L) { return n + L.stories.length; }, 0));
if (warnings.length) { console.log('\n' + warnings.length + ' WARNING(S)'); warnings.forEach(function (w) { console.log('  ~ ' + w); }); }
if (errors.length) { console.log('\n' + errors.length + ' ERROR(S)'); errors.forEach(function (e) { console.log('  x ' + e); }); process.exit(1); }
console.log('\nOK — every word is decodable at the level it appears.');
