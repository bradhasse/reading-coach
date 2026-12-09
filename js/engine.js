/* Reading Coach — the teaching engine.
 *
 * Three jobs:
 *   1. remember how well the child knows every single sound, word and pattern
 *   2. decide what comes next
 *   3. refuse to move on before the child is ready
 *
 * The third one is the whole trick. A program that advances on a schedule
 * produces a child who has met every sound and can read none of them. This
 * one advances on evidence: a sound is not finished until it has come back
 * after a gap and still been right.
 */
(function (RC) {
  'use strict';

  var ph = RC.phonemes, lv = RC.levels;

  /* How many lessons until an item is due again, by box. A right answer moves
   * it up a box, a wrong answer knocks it down two, so a shaky item comes
   * back tomorrow and a solid one comes back in a fortnight. */
  var INTERVAL = [0, 1, 2, 4, 8, 16];
  var MASTERED = 4;        // box at which we stop drilling it
  var LOAD_CAP = 3;        // never have more than this many shaky sounds at once

  /* Letters children genuinely mix up. When one of a pair is introduced and
   * the other is already known, we put them side by side on purpose. */
  var CONFUSE = { b: 'd', d: 'b', e: 'i', i: 'e', n: 'm', m: 'n', p: 'q', q: 'p', u: 'n', w: 'm', g: 'q', h: 'n' };

  function blankItem() { return { b: 0, r: 0, x: 0, d: 0, n: 0, m: 0, c: 0 }; }
  function item(p, key) { return p.items[key] || blankItem(); }
  function box(p, key) { return item(p, key).b; }
  function seen(p, key) { return !!p.items[key]; }

  /** Record an answer. `ok` is what the adult tapped.
   *
   * Mastery is deliberately STICKY. A child who has owned "mmm" for a month
   * and fumbles it once on a tired Tuesday has not unlearned it, and a
   * program that reacts as though they have will never let anyone finish anything.
   * So one slip lowers the review interval but does not revoke mastery; two
   * misses in a row do, and the sound goes back into active teaching. */
  function mark(p, key, ok) {
    var it = p.items[key] || blankItem();
    it.n++;
    if (ok) {
      it.r++; it.c = 0;
      it.b = Math.min(5, it.b + 1);
      if (it.b >= MASTERED) it.m = 1;
    } else {
      it.x++; it.c = (it.c || 0) + 1;
      it.b = Math.max(0, it.b - 2);
      if (it.c >= 2) it.m = 0;
    }
    it.d = p.lessonNo + INTERVAL[it.b];
    p.items[key] = it;
    return it;
  }

  function solid(p, key) {
    var it = p.items[key];
    return !!it && (it.m === 1 || it.b >= MASTERED);
  }

  /* ---- what has been taught ----------------------------------------- */
  function taughtSounds(p) {
    return ph.all.filter(function (g) { return seen(p, 's:' + g.id); });
  }
  function taughtSet(p) {
    var set = {};
    taughtSounds(p).forEach(function (g) { set[g.id] = true; });
    return set;
  }
  /** The next sound due for introduction, or null. */
  function nextSound(p) {
    for (var i = 0; i < ph.all.length; i++) {
      var g = ph.all[i];
      if (g.level <= p.level && !seen(p, 's:' + g.id)) return g;
    }
    return null;
  }
  function nextConcept(p) {
    var L = lv.get(p.level);
    if (!L) return null;
    for (var i = 0; i < L.concepts.length; i++) {
      if (!seen(p, 'c:' + L.concepts[i].id)) return L.concepts[i];
    }
    return null;
  }
  function nextTricky(p) {
    var list = lv.trickyUpTo(p.level);
    for (var i = 0; i < list.length; i++) {
      if (!seen(p, 't:' + list[i].word)) return list[i];
    }
    return null;
  }

  /** Too much in the air to introduce anything new?
   * Only sounds not yet solid count: this is the brake that
   * stops the programme running ahead of the child. */
  function overloaded(p) {
    var shaky = taughtSounds(p).filter(function (g) { return !solid(p, 's:' + g.id); });
    return shaky.length >= LOAD_CAP;
  }

  /* ---- words and text a child can actually read ------------------------- */
  function readableWords(p) {
    var set = taughtSet(p);
    return lv.wordsUpTo(p.level).filter(function (w) {
      return w.ids.every(function (id) { return set[id]; });
    });
  }

  function canRead(text, p) {
    var set = taughtSet(p);
    return text.split(/\s+/).every(function (raw) {
      var bare = raw.toLowerCase().replace(/[^a-z']/g, '');
      if (!bare) return true;
      if (seen(p, 't:' + bare)) return true;
      var t = lv.trickyIndex[bare];
      if (t && t.level <= p.level) return true;
      var w = lv.wordIndex[bare];
      if (w) return w.ids.every(function (id) { return set[id]; });
      // a regular ending on a word they know
      return lv.availableAt(bare) <= p.level;
    });
  }

  function readableSentences(p) {
    var out = [];
    for (var n = 1; n <= p.level; n++) {
      var L = lv.get(n);
      if (!L) continue;
      L.sentences.forEach(function (s) {
        var text = s.split('|')[0];
        if (canRead(text, p)) out.push({ text: text, level: n });
      });
    }
    return out;
  }

  function readableStories(p) {
    var out = [];
    for (var n = 1; n <= p.level; n++) {
      var L = lv.get(n);
      if (!L) continue;
      L.stories.forEach(function (st, i) {
        var all = [st.title].concat(st.lines);
        if (all.every(function (t) { return canRead(t, p); })) {
          out.push({ title: st.title, lines: st.lines, level: n, id: n + ':' + i });
        }
      });
    }
    return out;
  }

  /* ---- a small seeded shuffle, so a lesson is the same if reloaded --- */
  function rng(seed) {
    var s = seed * 7919 + 13;
    return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  }
  function shuffle(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /** Items of a kind that are due, weakest first. */
  function dueSounds(p) {
    return taughtSounds(p)
      .filter(function (g) { var it = item(p, 's:' + g.id); return it.d <= p.lessonNo; })
      .sort(function (a, b) { return box(p, 's:' + a.id) - box(p, 's:' + b.id); });
  }

  /* ===================================================================
   * Build a lesson.
   * ================================================================= */
  function buildLesson(p, minutes) {
    var rand = rng(p.lessonNo + 1);
    var acts = [];
    var L = lv.get(p.level) || lv.get(1);
    var newSound = overloaded(p) ? null : nextSound(p);
    var concept = nextConcept(p);
    var tricky = nextTricky(p);
    var words = readableWords(p);
    var set = taughtSet(p);

    /* 1. warm up on sounds that are due, weakest first ---------------- */
    var warm = dueSounds(p).slice(0, 6);
    if (warm.length < 4) {
      var others = shuffle(taughtSounds(p).filter(function (g) {
        return warm.indexOf(g) === -1;
      }), rand);
      warm = warm.concat(others.slice(0, 4 - warm.length));
    }
    shuffle(warm, rand).forEach(function (g) {
      acts.push({ type: 'sound', id: g.id, key: 's:' + g.id });
    });

    /* 2. new sounds: teach, check once, and contrast with the letter
     *    it is most often confused with. The SECOND check is deliberately
     *    not here — it goes in after the blending, below. Two identical
     *    screens back to back read as a bug, and a retest the child can
     *    answer from short-term echo teaches nothing: the gap is the point.
     *
     *    The very first lesson introduces TWO sounds rather than one. With
     *    a single sound there is nothing to blend, and blending is the only
     *    thing that matters at this stage — a and m give you "am" on day two. */
    var introduce = [], retest = [];
    if (newSound) {
      introduce.push(newSound);
      if (taughtSounds(p).length === 0) {
        var second = ph.all.filter(function (g) {
          return g.level <= p.level && g.id !== newSound.id;
        })[0];
        if (second) introduce.push(second);
      }
    }
    introduce.forEach(function (g) {
      acts.push({ type: 'sound-new', id: g.id, key: 's:' + g.id });
      acts.push({ type: 'sound', id: g.id, key: 's:' + g.id, fresh: true });
      retest.push({ type: 'sound', id: g.id, key: 's:' + g.id, fresh: true });
      var pair = CONFUSE[g.id];
      if (pair && set[pair]) {
        acts.push({ type: 'contrast', id: g.id, other: pair, key: 's:' + g.id });
      }
      set[g.id] = true;
    });

    /* 3. a new idea — but only once there is something to try it on --- */
    if (concept && (taughtSounds(p).length + introduce.length) >= 2) {
      acts.push({ type: 'concept', id: concept.id, level: p.level, key: 'c:' + concept.id });
    }

    /* 4. blending — the skill the whole thing rests on ---------------- */
    if (introduce.length) {
      words = lv.wordsUpTo(p.level).filter(function (w) {
        return w.ids.every(function (id) { return set[id]; });
      });
    }
    var blendPool = words.filter(function (w) {
      if (p.level <= 4) return w.tier <= 2;        // short, holdable words first
      return true;
    });
    if (newSound) {
      var withNew = blendPool.filter(function (w) { return w.ids.indexOf(newSound.id) !== -1; });
      if (withNew.length) blendPool = withNew.concat(blendPool);
    }
    if (!blendPool.length) blendPool = words;
    var blendPicks = pick(p, blendPool, 'w:', p.level === 1 ? 6 : 4, rand);
    blendPicks.forEach(function (w) {
      acts.push({ type: 'blend', word: w.word, key: 'w:' + w.word });
    });

    /* 4b. the new sound again, now that other work has come between --- *
     * Model, test, then test again cold. This is the "again cold" one. */
    retest.forEach(function (a) { acts.push(a); });

    /* 5. a tricky word, if one has just unlocked ---------------------- */
    if (tricky) acts.push({ type: 'tricky', word: tricky.word, key: 't:' + tricky.word });

    /* 6. reading words without the slider ----------------------------- *
     * At Level 1 we only ask for words already blended at least
     * once: reading a word whole is a different, harder task than sounding
     * it out, and it has to come second. */
    var readPool = words.filter(function (w) {
      if (blendPicks.indexOf(w) !== -1) return false;
      return p.level > 1 || box(p, 'w:' + w.word) >= 1;
    });
    pick(p, readPool, 'w:', 7, rand).forEach(function (w) {
      acts.push({ type: 'word', word: w.word, key: 'w:' + w.word });
    });

    /* 7. text: a story every third lesson, otherwise sentences -------- */
    var stories = readableStories(p);
    var sentences = readableSentences(p);
    var wantStory = stories.length && p.lessonNo % 3 === 2;
    if (wantStory) {
      var st = stories[p.lessonNo % stories.length];
      acts.push({ type: 'story', story: st, key: 'st:' + st.id });
    } else if (sentences.length) {
      shuffle(sentences, rand).slice(0, 3).forEach(function (s) {
        acts.push({ type: 'sentence', text: s.text, key: 'sn:' + s.text });
      });
    }

    /* 8. fluency: from Level 3, every fourth lesson -------------------- */
    if (p.level >= 3 && p.lessonNo % 4 === 3 && words.length >= 12) {
      var strong = words.filter(function (w) { return box(p, 'w:' + w.word) >= 2; });
      var fl = shuffle(strong.length >= 12 ? strong : words, rand).slice(0, 12);
      acts.push({ type: 'fluency', words: fl.map(function (w) { return w.word; }), key: 'fl' });
    }

    /* 9. top the lesson up to the length the parent asked for --------- *
     * Early levels have little content, so without this a Level 1 session
     * would be over in four minutes. We pad with the two things that always
     * pay off: review of known sounds, and more blending. */
    var budget = Math.max(10, Math.round((minutes || 12) * 60 / 25));
    var known = taughtSounds(p).concat(introduce);
    var used = {};
    acts.forEach(function (a) { if (a.key) used[a.key] = (used[a.key] || 0) + 1; });
    var CAP_SOUND = 4, CAP_WORD = 2;   // nobody learns from the tenth repeat
    var guard = 0;
    while (acts.length < budget && guard++ < 80) {
      var added = false;
      pick(p, blendPool.filter(function (w) {
        return (used['w:' + w.word] || 0) < CAP_WORD;
      }), 'w:', 2, rand).forEach(function (w) {
        if (acts.length >= budget) return;
        var k = 'w:' + w.word;
        if ((used[k] || 0) >= CAP_WORD) return;
        used[k] = (used[k] || 0) + 1;
        acts.push({ type: used[k] > 1 ? 'word' : 'blend', word: w.word, key: k });
        added = true;
      });
      shuffle(known, rand).forEach(function (g) {
        if (acts.length >= budget) return;
        var k = 's:' + g.id;
        if ((used[k] || 0) >= CAP_SOUND) return;
        used[k] = (used[k] || 0) + 1;
        acts.push({ type: 'sound', id: g.id, key: k });
        added = true;
      });
      if (!added) break;
    }

    acts.push({ type: 'done', key: 'done' });

    /* ...and trim it if the content overflowed (about 25s an item) ----- */
    if (acts.length - 1 > budget) {
      var done = acts.pop();
      // keep the teaching, trim the drilling
      var keep = [], drills = 0;
      for (var k = 0; k < acts.length; k++) {
        var a = acts[k];
        var isDrill = a.type === 'sound' || a.type === 'word';
        if (isDrill && keep.length >= budget - 4) { drills++; continue; }
        if (keep.length < budget) keep.push(a);
      }
      acts = keep;
      acts.push(done);
    }

    return acts;
  }

  /** Choose n items, due ones first, then unseen, then the rest. */
  function pick(p, pool, prefix, n, rand) {
    if (!pool.length) return [];
    var due = [], fresh = [], rest = [];
    pool.forEach(function (w) {
      var k = prefix + w.word, it = p.items[k];
      if (!it) fresh.push(w);
      else if (it.d <= p.lessonNo && it.b < MASTERED) due.push(w);
      else rest.push(w);
    });
    var out = shuffle(due, rand).slice(0, n);
    if (out.length < n) out = out.concat(shuffle(fresh, rand).slice(0, n - out.length));
    if (out.length < n) out = out.concat(shuffle(rest, rand).slice(0, n - out.length));
    return out;
  }

  /* ---- level advance ------------------------------------------------- */
  /* ---- ticking a level off by hand ---------------------------------
   *
   * An honour system, on purpose. A family arriving with a child who
   * already knows their letters should not have to sit through six weeks
   * of lessons to prove it, and a family who feels a level did not stick
   * should be able to put it back. Nobody is being graded, so there is
   * nothing here to cheat.
   *
   * Ticking marks this level's sounds, ideas and tricky words as known.
   * Unticking FORGETS them, rather than merely marking them shaky, so the
   * level is taught again properly from its first screen — which is what
   * "we should do this again" means. */
  function levelKeys(n) {
    var L = lv.get(n), keys = [];
    if (!L) return keys;
    ph.all.forEach(function (g) { if (g.level === n) keys.push('s:' + g.id); });
    L.concepts.forEach(function (c) { keys.push('c:' + c.id); });
    (L.tricky || []).forEach(function (w) { keys.push('t:' + w); });
    return keys;
  }

  /** Has this level been covered — by working through it, or by hand? */
  function levelDone(p, n) {
    if (n < p.level) return true;
    if (n > p.level) {
      var ks = levelKeys(n).filter(function (k) { return k.indexOf('s:') === 0; });
      return ks.length > 0 && ks.every(function (k) { return solid(p, k); });
    }
    return false;
  }

  /** Tick a level off, or put it back. Returns how many items moved. */
  function setLevelDone(p, n, done) {
    var keys = levelKeys(n), moved = 0;
    keys.forEach(function (k) {
      if (done) {
        var it = p.items[k] || blankItem();
        it.b = 5; it.m = 1;
        it.d = p.lessonNo + INTERVAL[5];
        p.items[k] = it;
      } else if (p.items[k]) {
        delete p.items[k];
      }
      moved++;
    });
    /* Where the child is standing has to follow, or the home screen would
       offer a level they have just said they already know. */
    if (done && p.level <= n) { p.level = Math.min(15, n + 1); p.levelSince = p.lessonNo; p.session = null; }
    if (!done && p.level > n) { p.level = n; p.levelSince = p.lessonNo; p.session = null; }
    return moved;
  }

  function levelComplete(p) {
    var L = lv.get(p.level);
    if (!L) return false;
    /* Only THIS level's sounds are the gate. Everything earlier was already
       gated on its own way through, and keeps coming back in review. */
    var soundsLeft = ph.all.filter(function (g) {
      return g.level === p.level && !solid(p, 's:' + g.id);
    });
    /* ...with one exception. A good teacher does not hold a child on Level 2
       for two months over a single stubborn letter. After twenty lessons on
       one level, one unfinished sound is allowed through — it stays in heavy
       review, and it usually clicks while they are busy with something else. */
    var stuck = (p.lessonNo - (p.levelSince || 0)) >= 20;
    if (soundsLeft.length > (stuck ? 1 : 0)) return false;
    if (soundsLeft.length && !ph.all.some(function (g) {
      return g.level === p.level && seen(p, 's:' + g.id);
    })) return false;
    /* A concept (blending, chunking, flexing) is explained once and then
       practised through every word they read, so "has it been taught" is the
       right test here — not "has it been drilled to mastery". */
    var conceptsLeft = L.concepts.filter(function (c) { return !seen(p, 'c:' + c.id); });
    if (conceptsLeft.length) return false;
    // and they have to have actually read some of this level's words
    var lvlWords = L.wordList.filter(function (w) { return box(p, 'w:' + w.word) >= 2; });
    return lvlWords.length >= Math.min(8, L.wordList.length);
  }

  function maybeAdvance(p) {
    if (p.level < lv.all.length && levelComplete(p)) {
      p.level++;
      p.levelSince = p.lessonNo;
      return true;
    }
    return false;
  }

  /* ---- progress for the parent -------------------------------------- */
  function progress(p) {
    var total = ph.all.length;
    var mastered = ph.all.filter(function (g) { return box(p, 's:' + g.id) >= MASTERED; }).length;
    var introduced = taughtSounds(p).length;
    var next = null;
    for (var i = 0; i < lv.milestones.length; i++) {
      if (lv.milestones[i].level > p.level) { next = lv.milestones[i]; break; }
    }
    if (!next) next = lv.milestones[lv.milestones.length - 1];
    var wordsKnown = Object.keys(p.items).filter(function (k) {
      return k.indexOf('w:') === 0 && p.items[k].b >= 2;
    }).length;
    return {
      level: p.level,
      levelTitle: (lv.get(p.level) || {}).title || '',
      mastered: mastered, introduced: introduced, totalSounds: total,
      fraction: mastered / total,
      wordsKnown: wordsKnown,
      lessons: p.lessonNo,
      nextMilestone: next,
      sessionsToMilestone: Math.max(0, next.sessions[0] - p.lessonNo)
    };
  }

  RC.engine = {
    INTERVAL: INTERVAL, MASTERED: MASTERED, CONFUSE: CONFUSE,
    mark: mark, item: item, box: box, seen: seen, solid: solid,
    taughtSounds: taughtSounds, taughtSet: taughtSet,
    nextSound: nextSound, nextConcept: nextConcept, nextTricky: nextTricky,
    overloaded: overloaded,
    readableWords: readableWords, readableSentences: readableSentences,
    readableStories: readableStories, canRead: canRead,
    buildLesson: buildLesson, maybeAdvance: maybeAdvance, levelComplete: levelComplete,
    levelDone: levelDone, setLevelDone: setLevelDone, levelKeys: levelKeys,
    progress: progress
  };
})(window.RC = window.RC || {});
