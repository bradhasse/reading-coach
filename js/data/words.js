/* Reading Coach — decodable word bank.
 *
 * RULES used to build this list (keep them if you add words):
 *  - every letter says the sound we taught it with, every time;
 *  - short vowels only, no r-controlled vowels (car, her, for, bird);
 *  - no -ng, no soft c/g (ice, age), no silent letters, no long-vowel spellings
 *    except the "ee" team, which is taught explicitly;
 *  - plural -s only where it really says "sss" (mats, not dogs);
 *  - irregular words (is, the, said, was...) live in TRICKY below and are
 *    always shown to the child flagged as tricky.
 *
 * A word becomes available as soon as every one of its graphemes has been
 * taught, so the list is ordered by nothing in particular — the engine sorts it.
 */
(function (RC) {
  'use strict';

  var WORDS = [
    // ---- short a ----
    'at', 'am', 'mat', 'sat', 'fat', 'rat', 'ram', 'dad', 'mad', 'sad', 'lad',
    'had', 'hat', 'cat', 'cab', 'bat', 'bad', 'bag', 'nag', 'van', 'vat',
    'wag', 'jam', 'map', 'pat', 'tap', 'cap', 'nap', 'lap', 'fan', 'man',
    'ran', 'can', 'tan', 'pan', 'gas', 'wax', 'tax', 'zap',
    'fast', 'last', 'mast', 'cast', 'past', 'task', 'mask', 'raft',
    'flat', 'flag', 'glad', 'slam', 'clap', 'trap', 'grab', 'crab', 'snap',
    'plan', 'stand', 'hand', 'sand', 'band', 'land',
    // ---- short i ----
    'it', 'if', 'sit', 'fit', 'fig', 'dig', 'dip', 'rip', 'rid', 'rim',
    'big', 'bit', 'bib', 'win', 'wig', 'hit', 'him', 'hid', 'lid', 'lit',
    'kid', 'kit', 'tin', 'fin', 'pin', 'pig', 'pit', 'zip', 'six', 'mix',
    'fix', 'jig', 'in', 'mist', 'fist', 'list', 'gift', 'lift', 'drift',
    'hint', 'mint', 'print', 'quit', 'quiz', 'slip', 'trip', 'grin', 'skin',
    'swim', 'twin', 'drip', 'spin', 'skid',
    // ---- short o ----
    'on', 'hot', 'dot', 'got', 'not', 'rod', 'rot', 'top', 'hop', 'mop',
    'pop', 'pot', 'pod', 'job', 'jog', 'log', 'dog', 'fog', 'cot', 'cop',
    'cod', 'box', 'fox', 'ox', 'nod', 'lot', 'mob', 'rob', 'sob', 'cost',
    'stop', 'drop', 'trot', 'frog', 'spot', 'slot', 'blob', 'clot',
    // ---- short u ----
    'up', 'us', 'mug', 'mud', 'bug', 'bud', 'but', 'bun', 'bus', 'cut',
    'cup', 'cub', 'gum', 'gun', 'hug', 'hut', 'hum', 'jug', 'rug', 'run',
    'rub', 'sun', 'sum', 'nut', 'tub', 'tug', 'dug', 'fun', 'just', 'must',
    'dust', 'rust', 'dusk', 'husk', 'plum', 'plug', 'drum', 'jump', 'bump',
    'lump', 'stump', 'skunk', 'trunk', 'snug',
    // ---- short e ----
    'get', 'let', 'met', 'net', 'pet', 'set', 'wet', 'yet', 'vet', 'bed',
    'fed', 'led', 'red', 'beg', 'leg', 'peg', 'hen', 'men', 'pen', 'ten',
    'den', 'bet', 'jet', 'web', 'end', 'send', 'bend', 'mend', 'lend',
    'best', 'nest', 'rest', 'test', 'vest', 'west', 'pest', 'left', 'kept',
    'help', 'melt', 'belt', 'next', 'step', 'stem', 'sled', 'slept',
    'yes', 'yum', 'yap',
    // ---- sh / ch / th ----
    'ship', 'shop', 'shut', 'shed', 'fish', 'dish', 'wish', 'cash', 'rush',
    'hush', 'mash', 'dash', 'shelf',
    'chip', 'chop', 'chin', 'chat', 'chest', 'much', 'such', 'rich', 'lunch',
    'bench', 'chug',
    'this', 'that', 'them', 'then', 'with', 'thin', 'path', 'bath', 'moth',
    'math', 'thick', 'cloth',
    // ---- ck ----
    'duck', 'luck', 'stuck', 'truck', 'sock', 'rock', 'lock', 'dock',
    'clock', 'block', 'shock', 'kick', 'sick', 'lick', 'pick', 'trick',
    'brick', 'chick', 'stick', 'neck', 'peck', 'check', 'speck', 'back',
    'pack', 'sack', 'track', 'snack', 'black', 'quack',
    // ---- ee ----
    'see', 'bee', 'feet', 'feel', 'deep', 'keep', 'keen', 'seem', 'seed',
    'feed', 'need', 'weed', 'week', 'meet', 'green', 'sheep', 'sheet',
    'cheek', 'teeth', 'three', 'free', 'tree', 'creek', 'sleep', 'sweet'
  ];

  /* Irregular / high-frequency words. `after` = how many sounds must be
   * taught before we introduce it. These are always shown with a "tricky"
   * flag so the child learns that the rules are not being broken, they are
   * being suspended for this one word. */
  var TRICKY = [
    { word: 'a',    after: 4,  say: 'uh',   note: 'In a sentence we say it quickly, "uh".' },
    { word: 'I',    after: 14, say: 'eye',  note: 'The only capital letter they need early. It says its name.' },
    { word: 'is',   after: 16, say: 'iz',   note: 'The s says "zzz" here. Just tell them.' },
    { word: 'the',  after: 18, say: 'thuh', note: 'Needs th. Say "thuh" — we just learn this one by sight.' },
    { word: 'his',  after: 18, say: 'hiz',  note: 'Another s saying "zzz".' },
    { word: 'has',  after: 18, say: 'haz',  note: 'Another s saying "zzz".' },
    { word: 'to',   after: 20, say: 'too',  note: 'The o says "oo". Tricky.' },
    { word: 'go',   after: 20, say: 'goh',  note: 'The o says its name.' },
    { word: 'no',   after: 20, say: 'noh',  note: 'The o says its name.' },
    { word: 'he',   after: 22, say: 'hee',  note: 'The e says its name.' },
    { word: 'we',   after: 22, say: 'wee',  note: 'The e says its name.' },
    { word: 'me',   after: 22, say: 'mee',  note: 'The e says its name.' },
    { word: 'she',  after: 24, say: 'shee', note: 'The e says its name.' },
    { word: 'you',  after: 26, say: 'yoo',  note: 'Learn it by sight.' },
    { word: 'was',  after: 26, say: 'wuz',  note: 'Learn it by sight — nothing about it is regular.' },
    { word: 'said', after: 28, say: 'sed',  note: 'Learn it by sight.' },
    { word: 'of',   after: 28, say: 'ov',   note: 'The f says "vvv".' }
  ];

  var ph = RC.phonemes;

  function enrich(w) {
    var g = ph.graphemes(w);
    var unlock = 0, bad = null;
    g.forEach(function (x) {
      var r = ph.rank(x);
      if (r === -1) bad = x;
      if (r > unlock) unlock = r;
    });
    var first = ph.get(g[0]);
    return {
      word: w,
      graphemes: g,
      unlock: unlock,            // index in the teaching order of its last-taught sound
      len: g.length,
      startsContinuous: !!(first && first.continuous),
      bad: bad,
      // tier 1 = easiest to stretch (2-3 sounds, starts with a holdable sound)
      tier: g.length <= 3 ? (first && first.continuous ? 1 : 2) : 3
    };
  }

  var all = WORDS.map(enrich);
  var broken = all.filter(function (w) { return w.bad; });

  RC.words = {
    all: all,
    broken: broken,
    tricky: TRICKY,
    byWord: all.reduce(function (m, w) { m[w.word] = w; return m; }, {}),
    /** Words readable with the given set of taught grapheme ids. */
    available: function (taughtSet) {
      return all.filter(function (w) {
        return w.graphemes.every(function (g) { return taughtSet[g]; });
      });
    },
    /** Tricky words unlocked once `n` sounds have been introduced. */
    trickyAvailable: function (n) {
      return TRICKY.filter(function (t) { return n >= t.after; });
    }
  };
})(window.RC = window.RC || {});
