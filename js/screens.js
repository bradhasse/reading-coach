/* Reading Coach — screens.
 *
 * The interface has one governing rule: at any moment, an adult who has never
 * seen this app must be able to look at the screen and know
 *
 *     what to say        (the blue line)
 *     what to listen for (the orange line)
 *     what to tap        (two big buttons)
 *
 * No training, no manual, no "set-up". A babysitter can take over mid-lesson.
 */
(function (RC) {
  'use strict';

  var ph = RC.phonemes, lv = RC.levels, eng = RC.engine, art = RC.art, store = RC.store;

  /* Which journey this child is on. Everything illustrated reads from here. */
  function wd(p) { return RC.worlds.get(p && p.world); }
  function where(w, level) { return w.stops[Math.max(0, Math.min(14, level - 1))]; }

  /* One world as a tappable thumbnail: its actual map, at its actual size,
     because a swatch of five colours tells a parent nothing about what their
     child will be looking at every day for a year. */
  function worldThumb(w, level, on) {
    return '<button type="button" class="world-pick" data-world="' + w.id + '" aria-pressed="' +
      (!!on) + '"><span class="frame">' + RC.worlds.map(w, level) + '</span>' +
      '<b>' + esc(w.name) + '</b><em>' + esc(w.who.replace(/^The /, '').replace(/ one$/, '')) +
      '</em></button>';
  }

  function worldPicker(current, level) {
    return '<div class="worlds">' + RC.worlds.offered.map(function (w) {
      return worldThumb(w, level || 1, w.id === current);
    }).join('') + '</div>';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function adult(text) {
    /* "You say" is read aloud by the adult, which makes "you" mean the
       child half a second later. Teacher and student are unambiguous no
       matter who is holding the iPad, and a child who learns to read will
       be able to work out which line is theirs. */
    return '<div class="line line-adult"><span class="line-who">Teacher says</span>' +
      '<span class="line-what">' + text + '</span></div>';
  }
  function child(text) {
    /* The app knows whose lesson this is, so the script says so. It also
       sidesteps a guess about the child that the app has no business making:
       half the children using this are not a "she". */
    var p = store.active();
    var who = p && p.name ? esc(p.name.trim().slice(0, 14)) + ' says' : 'Student says';
    return '<div class="line line-child"><span class="line-who">' + who + '</span>' +
      '<span class="line-what">' + text + '</span></div>';
  }
  function tip(head, body, cls) {
    return '<div class="tip ' + (cls || '') + '"><span class="tip-head">' + esc(head) + '</span>' + body + '</div>';
  }
  function q(s) { return '<q>' + s + '</q>'; }

  var UI = { state: {} };

  /* =================================================================== */
  /* HOME                                                                */
  /* =================================================================== */
  UI.home = function () {
    var profiles = store.all();
    var p = store.active();

    if (!profiles.length) {
      return '<div class="wrap-narrow screen" style="gap:26px">' +
        '<div class="brand"><h1>Reading Coach</h1>' +
        '<p class="tagline">Ten minutes a day. You are the teacher; the app is the script.</p></div>' +
        '<div class="card" style="text-align:left;display:grid;gap:14px">' +
        '<h2 style="font-size:var(--step-2)">How this works</h2>' +
        '<p>Sit beside your child with the iPad between you. The app shows you exactly what to say, ' +
        'in <b style="color:var(--voice-adult)">blue</b>, and what to listen for, in ' +
        '<b style="color:var(--voice-child)">orange</b>. You tap <b>Got it</b> or <b>Try again</b>. ' +
        'It keeps track of every sound and decides what comes next.</p>' +
        '<p>Fifteen levels, from the first eight sounds to the kind of words a seven-year-old reads. ' +
        'Ten to fifteen minutes a day gets most children there in nine to twelve months.</p>' +
        '<p class="note">Nothing is uploaded. Progress is saved on this device, and you can export it ' +
        'to move it to another one.</p>' +
        '</div>' +
        addKidForm() +
        '</div>';
    }

    var pr = eng.progress(p);
    var L = lv.get(p.level);
    var w = wd(p);
    /* "Today's lesson" implied one a day and there is no such limit: do three
       in a row if they are enjoying it. The number says which one is next, so
       the count visibly moves every time they finish one. */
    var resumable = p.session && !p.session.finished &&
      p.session.i < p.session.acts.length - 1;
    var nextNo = p.lessonNo + 1;

    return '<div class="wrap screen" style="gap:24px">' +
      '<div class="brand"><h1>Reading Coach</h1>' +
      '<p class="tagline">' + esc(w.name) + ' &middot; ' + esc(where(w, p.level)) + '</p></div>' +

      '<div class="kids">' + profiles.map(function (k) {
        var kp = eng.progress(k);
        return '<button class="kid" data-act="pick" data-id="' + k.id + '" aria-current="' +
          (k.id === p.id) + '">' + art.animal(k.avatar) +
          '<span class="kid-name">' + esc(k.name) + '</span>' +
          '<span class="kid-meta">Level ' + k.level + ' &middot; ' + kp.lessons + ' lesson' +
          (kp.lessons === 1 ? '' : 's') + '</span></button>';
      }).join('') +
      '<button class="kid" data-act="newkid" style="justify-content:center">' +
      '<span style="font-size:3rem;line-height:1;color:var(--ink-soft)">+</span>' +
      '<span class="kid-name">Add</span><span class="kid-meta">another reader</span></button>' +
      '</div>' +

      '<div class="card today">' +
      art.ring(pr.fraction, pr.mastered + '/' + pr.totalSounds, 'sounds solid') +
      '<div class="next-up">' +
      '<span class="eyebrow">Level ' + p.level + ' of 15 &middot; ' + esc(L.title) + '</span>' +
      '<h2>' + esc(L.goal) + '</h2>' +
      '<p>' + esc(pr.wordsKnown) + ' words read so far. Next up: <b>' +
      esc(pr.nextMilestone.label.toLowerCase()) + '</b>.</p>' +
      '</div>' +
      '<button class="btn btn-primary btn-big" data-act="start">' +
      (resumable ? 'Carry on with lesson ' + nextNo : 'Start lesson ' + nextNo) + '</button>' +
      (resumable ? '<button class="btn btn-plain" data-act="restart">Start a fresh lesson instead</button>' : '') +
      '</div>' +

      backupNudge() +

      '<div class="row">' +
      '<button class="btn" data-act="go" data-to="map">The map</button>' +
      '<button class="btn" data-act="go" data-to="sounds">Sound guide</button>' +
      '<button class="btn" data-act="go" data-to="method">The method</button>' +
      '<button class="btn" data-act="go" data-to="settings">Settings</button>' +
      '</div>' +
      '</div>';
  };

  function addKidForm() {
    return '<form class="card" data-act="addkid" style="display:grid;gap:16px;text-align:left">' +
      '<h2 style="font-size:var(--step-2)">Who is reading?</h2>' +
      '<div class="field"><label for="kid-name">First name</label>' +
      '<input id="kid-name" name="name" maxlength="24" required autocomplete="off">' +
      '<p class="note">A first name or a nickname is all this needs \u2014 it is only used ' +
      'to label the lesson script. Please do not add a surname, a school or a birthday. ' +
      'The less this app knows, the less there is to lose.</p></div>' +
      '<div class="field"><label>Pick an animal</label>' +
      '<div class="seg" role="radiogroup">' + art.animals.map(function (a, i) {
        return '<button type="button" class="seg-animal" data-animal="' + a + '" aria-pressed="' +
          (i === 0) + '" style="padding:8px;min-width:68px">' +
          '<span style="display:block;width:46px;height:46px">' + art.animal(a) + '</span></button>';
      }).join('') + '</div></div>' +
      '<input type="hidden" name="avatar" value="rabbit">' +
      '<div class="field"><label>Pick a world</label>' +
      '<p class="note">Fifteen levels, drawn as one journey. It sets the colours and the ' +
      'map, it changes nothing about the teaching, and it can be changed later in Settings.</p>' +
      worldPicker('oak', 1) +
      '<input type="hidden" name="world" value="oak"></div>' +
      '<button class="btn btn-primary btn-big" type="submit">Start</button>' +
      '</form>';
  }
  UI.addKidForm = addKidForm;

  /* =================================================================== */
  /* LESSON                                                              */
  /* =================================================================== */
  UI.lesson = function () {
    var p = store.active(), s = p.session;
    if (!s) return '<div class="wrap">Nothing in progress. <button class="btn" data-act="go" data-to="home">Home</button></div>';
    var act = s.acts[s.i];
    if (!act) return UI.renderDone(p, s);

    var dots = s.acts.map(function (a, i) {
      return '<span class="dot' + (i < s.i ? ' done' : (i === s.i ? ' now' : '')) + '"></span>';
    }).join('');

    var body = ({
      'sound': rSound, 'sound-new': rSoundNew, 'contrast': rContrast, 'concept': rConcept,
      'blend': rBlend, 'word': rWord, 'tricky': rTricky, 'sentence': rSentence,
      'story': rStory, 'fluency': rFluency, 'done': rDone
    }[act.type] || rSound)(p, act, s);

    /* While a correction is running it is the ONLY thing to do, so the
       activity's own buttons are hidden and the script takes their place.
       Appended below them, as it was, the three steps fell off the bottom of
       an iPad screen — the one moment an adult most needs to be told what to
       say, and it was out of sight. */
    return '<div class="wrap screen' + (s.fixing ? ' is-fixing' : '') + '" style="gap:18px">' +
      '<div class="lesson-top"><div class="dots">' + dots + '</div></div>' +
      body +
      (s.fixing ? correction(p, act) : '') +
      '</div>';
  };

  /* ---- the correction script ---------------------------------------- */
  /* Straight from Engelmann: model it, say it together, let them do it alone,
     then bring the item back later in the same lesson. Never "no". */
  function correction(p, act) {
    var what = act.type === 'blend' || act.type === 'word' ? esc(act.word)
      : act.type === 'sound' || act.type === 'sound-new' ? (ph.get(act.id) || {}).say
        : act.type === 'tricky' ? esc(act.word) : 'it';
    return tip('What to do now',
      '<ol>' +
      '<li><b>My turn.</b> Say ' + q(what) + ' yourself, clearly, once.</li>' +
      '<li><b>Together.</b> ' + q('Say it with me') + ' — then both say it.</li>' +
      '<li><b>Your turn.</b> ' + q('Now you') + ' — let them do it alone.</li>' +
      '<li>If they get it, say <b>yes, that is it</b> and carry on. This one will come back later in the lesson.</li>' +
      '</ol>' +
      '<div class="actions" style="margin-top:16px">' +
      '<button class="btn btn-good btn-big" data-act="fixed">Done, carry on</button></div>', 'fix');
  }

  function buttons(extra) {
    return '<div class="actions">' + (extra || '') +
      '<button class="btn btn-good" data-act="yes">Got it</button>' +
      '<button class="btn btn-retry" data-act="no">Try again</button></div>';
  }

  /* ---- sounds -------------------------------------------------------- */
  function soundHelp(g) {
    return '<details class="tip" style="cursor:pointer">' +
      '<summary class="tip-head" style="cursor:pointer">How to say ' + esc(g.display) + '</summary>' +
      '<p style="margin-top:8px">' + g.how + '</p>' +
      '<p style="margin-top:8px"><b>Watch out:</b> ' + g.watch + '</p>' +
      '<p class="note" style="margin-top:8px">You hear it in: ' + esc(g.examples) + '</p>' +
      '</details>';
  }

  function playBtn(id) {
    return RC.audio.hasSound(id)
      ? '<button class="btn btn-plain" data-act="playsound" data-id="' + id + '">Play my recording</button>' : '';
  }

  function rSound(p, act) {
    var g = ph.get(act.id);
    return '<span class="task-label">Sounds</span>' +
      '<div class="stage"><span class="glyph">' + esc(g.display) + '</span></div>' +
      '<div class="card wrap-narrow">' +
      adult('Point at it. ' + q('What sound?')) +
      child(q(g.say)) +
      soundHelp(g) +
      '</div>' + buttons(playBtn(act.id));
  }

  function rSoundNew(p, act) {
    var g = ph.get(act.id);
    return '<span class="task-label">A new sound</span>' +
      '<div class="stage"><span class="glyph">' + esc(g.display) + '</span></div>' +
      '<div class="card wrap-narrow">' +
      adult('This sound is ' + q(g.say) + '. My turn: ' + q(g.say) + '. Now you.') +
      child(q(g.say)) +
      tip('How to say it', '<p>' + g.how + '</p><p style="margin-top:8px"><b>Watch out:</b> ' + g.watch + '</p>') +
      (g.stop ? tip('This is a stop sound',
        '<p>It cannot be held. Say it <b>once, crisply</b> — and never add ' + q('uh') +
        ' on the end. When you blend it later, keep it short and get to the next sound fast.</p>') : '') +
      '</div>' + buttons(playBtn(act.id));
  }

  function rContrast(p, act) {
    var a = ph.get(act.id), b = ph.get(act.other);
    return '<span class="task-label">Two that get mixed up</span>' +
      '<div class="stage"><div style="display:flex;gap:min(14vw,90px);align-items:flex-end">' +
      '<span class="glyph">' + esc(b.display) + '</span>' +
      '<span class="glyph">' + esc(a.display) + '</span></div></div>' +
      '<div class="card wrap-narrow">' +
      adult('Point to the one that says ' + q(a.say) + '. Now point to ' + q(b.say) + '.') +
      child('Points at each one.') +
      tip('Why this screen exists',
        '<p>' + esc(a.display) + ' and ' + esc(b.display) + ' are the pair children swap most often. ' +
        'Putting them side by side on purpose, early, stops the habit forming. Go slowly and ' +
        'swap the order a few times.</p>') +
      '</div>' + buttons();
  }

  /* ---- concepts ------------------------------------------------------ */
  function rConcept(p, act) {
    var L = lv.get(act.level) || lv.get(p.level);
    var c = L.concepts.filter(function (x) { return x.id === act.id; })[0];
    if (!c) return rSound(p, { id: 'a' });
    return '<span class="task-label">Something new to try</span>' +
      '<div class="card wrap-narrow" style="text-align:left;display:grid;gap:4px">' +
      '<h2 style="font-size:var(--step-3);color:var(--plum)">' + esc(c.title) + '</h2>' +
      tip('What to do', '<p>' + c.how + '</p>') +
      tip('What to expect', '<p>' + c.watch + '</p>') +
      '</div>' +
      '<div class="actions"><button class="btn btn-good btn-big" data-act="yes">Ready</button></div>';
  }

  /* ---- blending ------------------------------------------------------ */
  function wordHTML(word, seg, cls) {
    var units = ph.split(word, seg);
    var tied = units.some(function (u) { return u.silent && u.link; });
    var html = units.map(function (u, i) {
      return '<span class="u' + (u.silent ? ' silent' : '') + '" data-i="' + i + '">' +
        esc(u.letters) + '</span>';
    }).join('');
    return '<div class="word ' + (cls || '') + (tied ? ' tied' : '') + '" data-word="' + esc(word) + '">' +
      html + (tied ? '<span class="tie"></span>' : '') + '</div>';
  }

  function rBlend(p, act) {
    var w = lv.wordIndex[act.word] || { word: act.word, seg: null };
    return '<span class="task-label">Blending</span>' +
      '<div class="stage">' + wordHTML(w.word, w.seg) +
      '<div class="track" id="track"><div class="track-rail"></div><div class="track-dot"></div></div>' +
      '<div class="say-fast" id="sayfast">' + esc(w.word) + '</div></div>' +
      '<div class="card wrap-narrow">' +
      adult('Slide your finger under the letters. ' + q('Hold each sound \u2014 do not stop.') +
        ' Then ' + q('say it fast!')) +
      child(q(stretched(w)) + ' &rarr; ' + q(w.word + '!')) +
      '</div>' +
      buttons('<button class="btn" data-act="soundout">Sound it out</button>' +
        '<button class="btn" data-act="fast">Say it fast</button>');
  }

  function stretched(w) {
    var units = ph.split(w.word, w.seg);
    return units.filter(function (u) { return !u.silent; }).map(function (u) {
      return u.g ? u.g.stretch : u.letters;
    }).join('');
  }

  function rWord(p, act) {
    var w = lv.wordIndex[act.word] || { word: act.word, seg: null };
    return '<span class="task-label">Reading words</span>' +
      '<div class="stage">' + wordHTML(w.word, w.seg) +
      '<div class="track" id="track"><div class="track-rail"></div><div class="track-dot"></div></div>' +
      '<div class="say-fast" id="sayfast">' + esc(w.word) + '</div></div>' +
      '<div class="card wrap-narrow">' +
      adult(q('Read this word.')) +
      child(q(w.word)) +
      tip('If they stall', '<p>Do not say the word for them. Tap <b>Sound it out</b> and slide ' +
        'your finger — they almost always get there. Then have them read it again, whole, from the top.</p>') +
      '</div>' +
      buttons('<button class="btn" data-act="soundout">Sound it out</button>' +
        (RC.audio.canSpeak ? '<button class="btn btn-plain" data-act="say" data-word="' +
          esc(w.word) + '">Hear the word</button>' : ''));
  }

  function rTricky(p, act) {
    var t = lv.trickyIndex[act.word] || { word: act.word, note: '' };
    return '<span class="task-label">A tricky word</span>' +
      '<div class="stage"><div class="word"><span class="u" style="background:linear-gradient(transparent 62%,color-mix(in srgb,var(--star) 50%,transparent) 62%)">' +
      esc(t.word) + '</span></div></div>' +
      '<div class="card wrap-narrow">' +
      adult('This one is tricky — the letters do not play fair. It says ' + q(t.word) + '.') +
      child(q(t.word)) +
      tip('Tell them this', '<p>' + esc(t.note) + '</p>' +
        '<p style="margin-top:8px">Say plainly: <b>this word breaks the rules, so we just learn it.</b> ' +
        'Knowing that the rules normally hold is what keeps a child trusting them.</p>') +
      '</div>' + buttons();
  }

  /* ---- text ---------------------------------------------------------- */
  function sentenceHTML(text, cls) {
    return '<div class="sentence ' + (cls || '') + '">' + lv.tokenize(text).map(function (t) {
      return '<span class="w' + (t.tricky ? ' is-tricky' : '') + '">' + esc(t.raw) + '</span>';
    }).join('') + '</div>';
  }

  function rSentence(p, act) {
    return '<span class="task-label">Reading a sentence</span>' +
      '<div class="stage">' + sentenceHTML(act.text) + '</div>' +
      '<div class="card wrap-narrow">' +
      adult(q('Your turn. Read it to me.')) +
      child('Reads the whole line.') +
      tip('Then do this', '<p>When they get it, say <b>again, a little faster</b> and have them read it ' +
        'twice more. Sounding a word out is not reading it; reading is knowing it on sight, and that ' +
        'only comes from repeats.</p>' +
        '<p style="margin-top:8px">Words with a <span class="chip chip-tricky">yellow</span> line under ' +
        'them are tricky words — just tell them those.</p>') +
      '</div>' + buttons();
  }

  function rStory(p, act, s) {
    var st = act.story, i = s.line || 0;
    var crew = wd(p).creatures;
    var animal = crew[(st.level - 1) % crew.length];

    if (i === 0) {
      return '<span class="task-label">A story</span>' +
        '<div class="card wrap-narrow" style="display:grid;gap:14px;justify-items:center;text-align:center">' +
        '<div style="width:120px;height:120px">' + art.animal(animal) + '</div>' +
        '<h2 style="font-size:var(--step-3);font-family:var(--child-font);font-weight:400">' + esc(st.title) + '</h2>' +
        '<p class="note">' + st.lines.length + ' lines, all in sounds they know.</p>' +
        '</div>' +
        '<div class="actions"><button class="btn btn-primary btn-big" data-act="storynext">Begin</button></div>';
    }
    var line = st.lines[i - 1];
    var last = i >= st.lines.length;
    return '<span class="task-label">' + esc(st.title) + ' &middot; line ' + i + ' of ' + st.lines.length + '</span>' +
      '<div class="stage">' + sentenceHTML(line, 'story-line') + '</div>' +
      '<div class="card wrap-narrow">' +
      adult(i === 1 ? q('Read the first line.') : q('And the next one.')) +
      child('Reads the line.') +
      (last ? tip('At the end', '<p>Ask one question about it — ' + q('why did the hen keep going?') +
        ' Decoding is only half of reading; the other half is caring what happened.</p>') : '') +
      '</div>' +
      '<div class="actions">' +
      (last ? '<button class="btn btn-good btn-big" data-act="yes">Finished the story</button>'
        : '<button class="btn btn-primary" data-act="storynext">Next line</button>') +
      '<button class="btn btn-retry" data-act="no">That line was hard</button>' +
      '</div>';
  }

  /* ---- fluency ------------------------------------------------------- */
  function rFluency(p, act, s) {
    var running = !!s.flStart;
    return '<span class="task-label">Fast reading</span>' +
      '<div class="stage"><div class="fluency-grid">' + act.words.map(function (w) {
        return '<span>' + esc(w) + '</span>';
      }).join('') + '</div></div>' +
      '<div class="card wrap-narrow">' +
      adult(q('Read these as fast as you can. Ready? Go.')) +
      child('Reads down the list.') +
      (running
        ? '<p class="timer" id="fl-timer" style="margin-top:12px">0.0s</p>'
        : tip('Why speed matters', '<p>A child who still sounds out every word has no attention left over ' +
          'to follow a story. The goal by the end of second grade is about <b>90 words a minute</b> read ' +
          'correctly. This drill, once a week, is how you get there — and it is the part children ' +
          'enjoy most, because they can feel themselves getting faster.</p>')) +
      '</div>' +
      '<div class="actions">' +
      (running
        ? '<button class="btn btn-good btn-big" data-act="flstop">Done</button>'
        : '<button class="btn btn-primary btn-big" data-act="flstart">Start the clock</button>' +
          '<button class="btn btn-plain" data-act="yes">Skip this one</button>') +
      '</div>';
  }

  /* ---- done ---------------------------------------------------------- */
  function rDone(p, act, s) { return UI.renderDone(p, s); }

  /* This screen is the only one with three things to offer at once, and at
     620px the row of buttons came two pixels short of fitting. It gets the
     wider column; everything inside it has its own measure anyway. */
  /* What they actually did, in their own terms.
   *
   * Process praise \u2014 naming the thing that was done \u2014 predicts persistence
   * better than praising the child does ("you sounded out six words" beats
   * "clever girl"), and it is the half of a reward screen that cannot
   * backfire: it is a description, not a prize. */
  function didWhat(s) {
    var n = { 'sound-new': 0, blend: 0, word: 0, sentence: 0, story: 0, tricky: 0 };
    (s.acts || []).forEach(function (a, i) {
      if (i < s.i && n[a.type] !== undefined) n[a.type]++;
    });
    var bits = [];
    if (n['sound-new']) bits.push('met ' + (n['sound-new'] === 1 ? 'a new sound' : n['sound-new'] + ' new sounds'));
    if (n.blend) bits.push('sounded out ' + n.blend + ' word' + (n.blend === 1 ? '' : 's'));
    if (n.word) bits.push('read ' + n.word + ' more on sight');
    if (n.tricky) bits.push('learned a tricky word');
    if (n.sentence) bits.push('read ' + n.sentence + ' sentence' + (n.sentence === 1 ? '' : 's'));
    if (n.story) bits.push('read a whole story');
    if (!bits.length) return 'Good work today.';
    var last = bits.pop();
    return 'Today they ' + (bits.length ? bits.join(', ') + ' and ' + last : last) + '.';
  }

  UI.renderDone = function (p, s) {
    var right = s.right || 0, wrong = s.wrong || 0;
    var total = right + wrong;
    var score = total ? right / total : 1;
    var stars = score >= 0.9 ? 3 : score >= 0.7 ? 2 : 1;
    var w = wd(p);
    var levelled = s.levelledUp;
    var newSticker = s.newSticker;

    return '<div class="wrap screen" style="gap:22px">' +
      '<div class="reward">' +
      '<div class="stars">' + [0, 1, 2].map(function (i) {
        return '<span class="' + (i < stars ? 'pop' : '') + '">' + art.star(i < stars) + '</span>';
      }).join('') + '</div>' +
      '<h1 style="font-size:var(--step-3)">' +
      (levelled ? 'You finished ' + esc(lv.get(Math.max(1, p.level - 1)).title) + '!' : 'Lesson done') +
      '</h1>' +
      (newSticker
        ? '<div class="sticker-box">' + art.animal(newSticker) + '</div>' +
          '<p>A new friend for the shelf, from <b>' + esc(w.name) + '</b>.</p>'
        : '<div class="sticker-box">' +
          art.animal(w.creatures[(p.level - 1) % w.creatures.length]) + '</div>') +
      '<p class="did">' + didWhat(s) + '</p>' +
      '<p class="note">' + right + ' right out of ' + total + ' &middot; Level ' + p.level +
      ' &middot; ' + p.lessonNo + ' lesson' + (p.lessonNo === 1 ? '' : 's') + ' done</p>' +
      (p.stickers.length ? '<div class="sticker-shelf">' + art.animals.map(function (a) {
        return '<span class="' + (p.stickers.indexOf(a) === -1 ? 'locked' : '') + '">' + art.animal(a) + '</span>';
      }).join('') + '</div>' : '') +
      '<div class="row">' +
      '<button class="btn btn-primary btn-big" data-act="go" data-to="home">Finish for now</button>' +
      '<button class="btn" data-act="restart">Another lesson</button>' +
      '<button class="btn" data-act="go" data-to="map">The map</button>' +
      '</div>' +
      '<p class="note" style="max-width:42ch">There is no daily limit — if they are still keen, go ' +
      'straight into another one. But the oldest trick in teaching is real: stopping while they ' +
      'still want another go is what makes them ask for it tomorrow.</p>' +
      '</div></div>';
  };

  /* =================================================================== */
  /* THE MAP — the world's own journey, beside the list of levels          */
  /* =================================================================== */
  /* This is the one screen where the illustration is the point, so it gets
     the whole left column. A child should be able to put a finger on where
     they are; a parent should be able to read, beside it, exactly what that
     stop is teaching and roughly how long it takes. */
  /* Progress lives in this browser. That is fine until the day it is not,
     and the day it is not, it is gone without warning. So: once there are
     lessons worth losing, say so, and make the fix one tap. */
  function backupNudge() {
    /* Once an iPad is syncing, this card is lying: progress is not kept
       in this browser only, and nagging about a file is noise. Offer the
       thing that actually fixes it instead, and only to people who have
       not already fixed it. */
    if (RC.sync.on()) return '';

    var n = store.unbacked();
    if (n < 5) return '';
    var last = store.lastBackup();
    return '<div class="card nudge">' +
      '<b>This is only on this iPad</b>' +
      '<p class="note">' + n + ' lesson' + (n === 1 ? '' : 's') +
      ' since the last backup. A cleared browser, a new iPad, or iOS tidying up after ' +
      'a few unused weeks would take all of it. Turning on syncing is one tap and ' +
      'fixes it for good; a backup file does the same job by hand.' +
      (last ? ' Last backup: ' + new Date(last).toLocaleDateString() + '.' : '') + '</p>' +
      '<div class="row" style="justify-content:flex-start">' +
      '<button class="btn btn-good" data-act="go" data-to="settings">Turn on syncing</button>' +
      '<button class="btn" data-act="export">Save a backup</button>' +
      '<button class="btn btn-plain" data-act="dismissnudge">Not now</button>' +
      '</div></div>';
  }

  UI.map = function () {
    var p = store.active(), pr = eng.progress(p), w = wd(p);
    var byLevel = {};
    lv.milestones.forEach(function (m) { byLevel[m.level] = m; });

    /* Which level the list is SHOWING, which is not which level the child
       is ON. Tapping a number reads about that level; the button inside
       then moves there. */
    var sel = Math.max(1, Math.min(15, UI.state.mapLevel || p.level));
    var L = lv.get(sel), m = byLevel[sel];
    /* the plain-English 'why this level is here', written for the method
       screen; the level's own teach note is adult HTML and belongs there */
    var mw = (RC.method && RC.method.levels || []).filter(function (x) { return x.n === sel; })[0];
    var state = sel === p.level ? 'now' : (eng.levelDone(p, sel) ? 'done' : 'ahead');

    /* The map climbs and a list reads downwards, so the two disagree about
       which way is forward. A row of numbers left to right agrees with
       both: it is the direction we read, and it is not a vertical axis
       arguing with the picture beside it. */
    var strip = '<div class="levelstrip" role="tablist" aria-label="The fifteen levels">' +
      lv.all.map(function (x) {
        var cls = x.n === p.level ? 'now' : (eng.levelDone(p, x.n) ? 'done' : 'ahead');
        return '<button class="lvchip ' + cls + (x.n === sel ? ' sel' : '') + '"' +
          ' role="tab" aria-selected="' + (x.n === sel) + '"' +
          ' data-act="pick-level" data-level="' + x.n + '"' +
          ' title="' + esc(x.title) + '">' +
          (cls === 'done' ? '&#10003;' : x.n) +
          (byLevel[x.n] ? '<i class="lvstar">&#9733;</i>' : '') +
          '</button>';
      }).join('') + '</div>';

    var jump = sel === p.level
      ? '<p class="note lv-onnow">' + esc(p.name) + ' is here now.</p>'
      : '<button class="btn btn-good" data-act="jump" data-level="' + sel + '">' +
        (state === 'done' ? 'Go back to level ' + sel : 'Start at level ' + sel) + '</button>';

    /* Nobody is marking this work, so the family gets to say what has
       already been done. Ticking skips a level's teaching; unticking
       forgets it so it is taught again from the beginning. */
    var ticked = state === 'done';
    var tick = '<label class="lvtick' + (ticked ? ' on' : '') + '">' +
      '<input type="checkbox" data-act="leveldone" data-level="' + sel + '"' +
      (ticked ? ' checked' : '') + '>' +
      '<span><b>' + (ticked ? 'Already done' : 'We have already done this') + '</b>' +
      '<span class="note">' + (ticked
        ? 'Untick to teach level ' + sel + ' again from the start. What was learned here is forgotten, so the sounds come back as new.'
        : 'Tick if ' + esc(p.name) + ' already knows this. Its sounds count as known and the lessons move on.') +
      '</span></span></label>';

    return '<div class="wrap screen" style="gap:18px">' +
      '<div class="brand"><h1 style="font-size:var(--step-3)">' + esc(w.name) + '</h1>' +
      '<p class="tagline">' + esc(p.name) + ' is at ' + esc(where(w, p.level)) +
      ' &middot; stop ' + p.level + ' of 15</p></div>' +

      '<div class="journey">' +

      '<div class="card journey-art">' +
      '<div class="frame">' + RC.worlds.map(w, p.level) + '</div>' +
      '<p class="journey-here">' + esc(where(w, p.level)) +
      '<span>Stop ' + p.level + ' of 15</span></p>' +
      '</div>' +

      '<div class="journey-side">' +

      '<div class="card" style="text-align:left;display:grid;gap:12px">' +
      '<div class="milestone">' + art.star(true) +
      '<span><b>Next: ' + esc(pr.nextMilestone.label) + '</b>' +
      '<span>' + esc(pr.nextMilestone.detail) + '</span></span></div>' +
      '<p class="note">At one lesson a day, children usually reach this between lesson ' +
      pr.nextMilestone.sessions[0] + ' and ' + pr.nextMilestone.sessions[1] +
      '. ' + esc(p.name) + ' has done ' + p.lessonNo + '.</p>' +
      '</div>' +

      '<div class="card lvcard" style="text-align:left;display:grid;gap:12px">' +
      '<h2 style="font-size:var(--step-1)">The fifteen levels</h2>' +
      '<p class="note">Tap any one to read it. You can start anywhere ' +
      '&mdash; nothing is locked, and moving loses no progress.</p>' +
      strip +
      '<div class="lvdetail ' + state + '">' +
      '<span class="lvdetail-where">' + esc(w.stops[sel - 1]) +
      ' &middot; stop ' + sel + '</span>' +
      '<h3>' + esc(L.title) + '</h3>' +
      '<p class="lvdetail-goal">' + esc(L.goal) + '</p>' +
      (m ? '<p class="lvdetail-star">&#9733; ' + esc(m.label) + '</p>' : '') +
      '<p class="note">' + esc(mw ? mw.why : '') + '</p>' +
      (mw && mw.adds ? '<p class="lvdetail-adds">' + esc(mw.adds) + '</p>' : '') +
      jump + tick +
      '</div>' +
      '</div>' +

      '<div class="card" style="text-align:left;display:grid;gap:10px">' +
      '<h2 style="font-size:var(--step-1)">Where the time goes</h2>' +
      '<p class="note">Levels 1 and 2 are the slow ones &mdash; blending is the hardest thing they will ' +
      'ever do in reading, and everything after it is easier. Level 5 (four sounds in a row) is the ' +
      'other place children stall. If a level takes three weeks, that is normal and it is not a ' +
      'problem.</p>' +
      '<button class="btn btn-plain" data-act="go" data-to="method" style="justify-self:start">' +
      'Why these fifteen levels?</button>' +
      '</div>' +

      '</div></div>' +
      '</div>';
  };

  /* =================================================================== */
  /* THE METHOD — the answer to "why is it built like this?"              */
  /* =================================================================== */
  /* A parent who understands the order teaches it better, and is far more
     likely to keep going through the slow levels. So the reasoning is in the
     app rather than in a README, written for the person holding the iPad. */
  UI.method = function () {
    var p = store.active(), m = RC.method;
    var level = p ? p.level : 0;

    return '<div class="wrap-narrow screen" style="gap:18px">' +
      '<div class="brand"><h1 style="font-size:var(--step-3)">The method</h1>' +
      '<p class="tagline">Why the levels are in this order</p></div>' +

      '<div class="card" style="text-align:left;display:grid;gap:12px">' +
      '<h2 style="font-size:var(--step-1)">English is a code</h2>' +
      '<p>' + esc(m.why) + '</p>' +
      '<p class="note"><b>The rule that produced fifteen:</b> ' + esc(m.rule) + '</p>' +
      '</div>' +

      '<div class="card" style="text-align:left;display:grid;gap:14px">' +
      '<h2 style="font-size:var(--step-1)">Three things that matter more than the order</h2>' +
      m.rules.map(function (r) {
        return '<div><b style="color:var(--voice-child)">' + esc(r.head) + '</b>' +
          '<p class="note" style="margin-top:3px">' + esc(r.body) + '</p></div>';
      }).join('') +
      '</div>' +

      '<div class="card" style="text-align:left;display:grid;gap:4px">' +
      '<h2 style="font-size:var(--step-1)">The fifteen levels</h2>' +
      '<p class="note" style="margin-bottom:8px">What arrives, and why it arrives there.' +
      (level ? ' ' + esc(p.name) + ' is on level ' + level + '.' : '') + '</p>' +
      '<div class="why">' + m.levels.map(function (L) {
        return '<div class="why-row' + (L.n === level ? ' is-now' : '') + '">' +
          '<span class="why-n">' + L.n + '</span>' +
          '<div><h3>' + esc(L.title) + ' &middot; <span class="new">' + esc(L.adds) + '</span></h3>' +
          '<p>' + esc(L.why) + '</p></div></div>';
      }).join('') + '</div>' +
      '</div>' +

      '<div class="card" style="text-align:left;display:grid;gap:14px">' +
      '<h2 style="font-size:var(--step-1)">Where it comes from</h2>' +
      m.sources.map(function (r) {
        return '<div><b style="color:var(--voice-adult)">' + esc(r.head) + '</b>' +
          '<p class="note" style="margin-top:3px">' + esc(r.body) + '</p></div>';
      }).join('') +
      '</div>' +

      '</div>';
  };

  /* =================================================================== */
  /* SOUND GUIDE                                                         */
  /* =================================================================== */
  UI.sounds = function () {
    var p = store.active();
    var sel = UI.state.sound;
    var g = sel ? ph.get(sel) : null;

    var detail = '';
    if (g) {
      var has = RC.audio.hasSound(g.id);
      detail = '<div class="card wrap-narrow" style="text-align:left;display:grid;gap:12px">' +
        '<div style="display:flex;align-items:center;gap:18px">' +
        '<span class="glyph" style="font-size:var(--step-4);padding:0;border:0">' + esc(g.display) + '</span>' +
        '<div><b style="font-size:var(--step-2);color:var(--voice-child);font-family:var(--child-font)">' +
        esc(g.say) + '</b>' +
        '<p class="note">' + (g.continuous ? 'You can hold this one' : 'A stop sound — say it once, quickly') +
        ' &middot; Level ' + g.level + '</p></div></div>' +
        tip('How to say it', '<p>' + g.how + '</p>') +
        tip('Watch out', '<p>' + g.watch + '</p>') +
        '<p class="note">You hear it in: ' + esc(g.examples) + '</p>' +
        '<div class="row" style="justify-content:flex-start">' +
        (has ? '<button class="btn" data-act="playsound" data-id="' + g.id + '">Play</button>' : '') +
        (RC.audio.canRecord
          ? '<button class="btn btn-primary" data-act="rec" data-id="' + g.id + '">' +
            (has ? 'Record again' : 'Record this sound') + '</button>'
          : '') +
        (has ? '<button class="btn btn-plain" data-act="delsound" data-id="' + g.id + '">Delete</button>' : '') +
        '<button class="btn btn-plain" data-act="closesound">Close</button>' +
        '</div></div>';
    }

    var groups = '';
    for (var n = 1; n <= 15; n++) {
      var gs = ph.forLevel(n);
      if (!gs.length) continue;
      var L = lv.get(n);
      groups += '<div style="display:grid;gap:10px;text-align:left">' +
        '<span class="eyebrow">Level ' + n + ' &middot; ' + esc(L.title) + '</span>' +
        '<div class="sound-grid">' + gs.map(function (x) {
          var known = eng.seen(p, 's:' + x.id);
          return '<button class="sound-tile' + (RC.audio.hasSound(x.id) ? ' has-audio' : '') +
            (known ? '' : ' not-yet') + '" data-act="opensound" data-id="' + x.id + '">' +
            '<span class="g">' + esc(x.display) + '</span>' +
            '<span class="s">' + esc(x.say) + '</span>' +
            '<span class="lvl">' + (known ? 'taught' : 'later') + '</span></button>';
        }).join('') + '</div></div>';
    }

    return '<div class="wrap screen" style="gap:18px">' +
      '<div class="brand"><h1 style="font-size:var(--step-3)">Sound guide</h1>' +
      '<p class="tagline">Every sound, how to say it, and the mistake to avoid</p></div>' +
      detail +
      '<div class="card" style="text-align:left">' +
      (RC.audio.canRecord
        ? '<p>Tap any sound to see how to say it, and record it in your own voice. Recordings are stored ' +
          'on this device only. <b>Pure sounds matter:</b> say ' + q('mmm') + ', never ' + q('muh') + '.</p>'
        : '<p>Tap any sound to see how to say it and what to avoid. ' +
          '<b>Recording is not available on this shared link</b> — browsers block microphone access in an ' +
          'embedded page. Open the app from its own address (or a copy of the files) if you want to record ' +
          'your voice. You are saying the sounds out loud either way, so nothing is lost from the lesson.</p>') +
      '</div>' +
      '<div style="display:grid;gap:22px;width:100%">' + groups + '</div>' +
      '</div>';
  };

  /* =================================================================== */
  /* SETTINGS                                                            */
  /* =================================================================== */
  /* Two iPads, one child. Off until a server address is pasted in, which
     keeps the default build a folder of files with nothing behind it. */
  function syncCard(prefs) {
    var S = RC.sync;
    var code = prefs.syncCode || '';
    var hasCode = S.valid(code);
    var when = prefs.syncedAt ? new Date(prefs.syncedAt).toLocaleString() : null;
    var custom = prefs.syncUrl !== undefined && prefs.syncUrl !== null &&
                 String(prefs.syncUrl).trim() !== S.DEFAULT_URL;

    if (!S.available()) {
      return '<div class="card" style="display:grid;gap:10px;text-align:left">' +
        '<h2 style="font-size:var(--step-1)">Same child, two iPads</h2>' +
        '<p class="note">Not available here. Syncing scrambles everything on the device ' +
        'before it is sent, and browsers only allow that over https \u2014 which the live ' +
        'app has and a file opened from disk does not.</p></div>';
    }

    /* Three states, and the difference between them is the whole design.
       With no code there is one button; with a code there is a code to copy;
       typing one in gets a field and nothing else. No addresses, no
       accounts, nothing to explain to another family. */
    var body = UI.state.askCode
      ? '<p class="note">Type the code from the iPad that already has this ' +
        'child on it. Capitals do not matter.</p>' +

        '<div class="field"><label for="sync-code">Family code</label>' +
        '<input id="sync-code" data-act="synccode" autocomplete="off" ' +
        'spellcheck="false" autocapitalize="characters" maxlength="14" ' +
        'placeholder="7KQ2" value="' + esc(S.pretty(code)) + '"></div>' +

        '<div class="row" style="justify-content:flex-start">' +
        '<button class="btn btn-good" data-act="joincode">Join</button>' +
        '<button class="btn" data-act="cancelcode">Cancel</button>' +
        '</div>'

      : hasCode
      ? '<p class="note">This iPad is syncing. To add another one, open this app on it ' +
        'and type this code into <b>Use a code</b>.</p>' +

        '<div class="famcode">' + esc(S.pretty(code)) + '</div>' +

        '<p class="note">Write it down. It is the only way back to this family\u2019s ' +
        'progress \u2014 there is no account to recover it from, and nobody can look it ' +
        'up for you, including me.</p>' +

        '<div class="row" style="justify-content:flex-start">' +
        '<button class="btn btn-good" data-act="syncnow">Sync now</button>' +
        '<button class="btn" data-act="usecode">Use a different code</button>' +
        '</div>'

      : '<p class="note">Progress lives on this iPad. Turn this on and it follows the ' +
        'child to any other iPad \u2014 no account, no password, no setting anything up.</p>' +

        '<div class="row" style="justify-content:flex-start">' +
        '<button class="btn btn-good" data-act="newcode">Turn on syncing</button>' +
        '<button class="btn" data-act="usecode">I already have a code</button>' +
        '</div>';

    return '<div class="card" style="display:grid;gap:14px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">Same child, two iPads</h2>' +
      body +

      '<p class="note" id="sync-msg" aria-live="polite">' +
      (UI.state.syncMsg ? esc(UI.state.syncMsg)
        : hasCode ? (when ? 'Last synced ' + esc(when) + '.' : 'Not synced yet.')
                  : '') + '</p>' +

      '<details class="note"><summary>What the server can and cannot see</summary>' +
      '<p class="note">What is sent is scrambled with a key made from the code, and the ' +
      'code itself never leaves this iPad. But it is only four characters, so somebody ' +
      'determined could try every one of them and read what is there. That is the trade ' +
      'for a code you can read out loud, and it is exactly why this app holds a first ' +
      'name, a level number and nothing else. Keep it that way: no surname, no school, ' +
      'no birthday.</p>' +
      '<p class="note">It does not carry recorded sounds, which stay on the iPad they were ' +
      'made on, or this screen\u2019s settings \u2014 an iPad at bedtime wants different ones ' +
      'from an iPad at the kitchen table.</p>' +
      '<p class="note">Not needed, but if you would rather not use my server, or you have ' +
      'forked this: <b>worker/</b> and <b>server-vercel/</b> in the repo each deploy in ' +
      'about fifteen minutes. Clearing this box turns syncing off altogether.</p>' +
      '<div class="field"><label for="sync-url">Server address</label>' +
      '<input id="sync-url" data-act="syncurl" type="url" inputmode="url" ' +
      'autocomplete="off" spellcheck="false" ' +
      'value="' + esc(custom ? prefs.syncUrl : '') + '" ' +
      'placeholder="' + esc(S.DEFAULT_URL) + '"></div></details>' +
      '</div>';
  }

  UI.settings = function () {
    var p = store.active(), prefs = store.prefs();
    var mins = [8, 12, 18];
    return '<div class="wrap-narrow screen" style="gap:18px">' +
      '<div class="brand"><h1 style="font-size:var(--step-3)">Settings</h1></div>' +

      '<div class="card" style="display:grid;gap:18px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">' + esc(p.name) + '</h2>' +
      '<div class="field"><label for="rename">Name</label>' +
      '<input id="rename" value="' + esc(p.name) + '" maxlength="24" data-act="rename"></div>' +
      '<div class="field"><label>Animal</label><div class="seg">' + art.animals.map(function (a) {
        return '<button type="button" data-act="avatar" data-animal="' + a + '" aria-pressed="' +
          (p.avatar === a) + '" style="padding:8px;min-width:68px">' +
          '<span style="display:block;width:46px;height:46px">' + art.animal(a) + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="field"><label>Lesson length</label><div class="seg">' + mins.map(function (m) {
        return '<button type="button" data-act="minutes" data-m="' + m + '" aria-pressed="' +
          (prefs.minutes === m) + '">' + m + ' min</button>';
      }).join('') + '</div></div>' +
      '</div>' +

      '<div class="card" style="display:grid;gap:18px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">How it looks</h2>' +
      '<div class="field"><label>Letter shapes</label><div class="seg">' +
      '<button type="button" data-act="font" data-f="andika" aria-pressed="' + (prefs.font === 'andika') + '">' +
      '<span style="font-family:\'Andika\',sans-serif">a g</span> &nbsp;Clearest</button>' +
      '<button type="button" data-act="font" data-f="quicksand" aria-pressed="' + (prefs.font === 'quicksand') + '">' +
      '<span style="font-family:\'Quicksand\',sans-serif">a g</span> &nbsp;Matches handwriting</button>' +
      '</div>' +
      '<p class="note">Andika is built for literacy learners: its l, I and 1 cannot be confused and b/d ' +
      'are clearly different. Quicksand uses the single-storey <b>a</b> and <b>g</b> that most ' +
      'handwriting programmes teach. Pick whichever matches what they write.</p></div>' +
      '<div class="field"><label>Evening</label><div class="seg">' +
      '<button type="button" data-act="evening" data-v="off" aria-pressed="' + (prefs.evening !== 'on') + '">Daylight</button>' +
      '<button type="button" data-act="evening" data-v="on" aria-pressed="' + (prefs.evening === 'on') + '">Dimmed</button>' +
      '</div>' +
      '<p class="note">Dimmed is the same world after dark — for a lesson at bedtime, ' +
      'or a lamp-lit room.</p></div>' +

      '<div class="field"><label>At the end of a lesson</label><div class="seg">' +
      '<button type="button" data-act="celebrate" data-v="on" aria-pressed="' + (prefs.celebrate !== 'off') + '">Celebrate</button>' +
      '<button type="button" data-act="celebrate" data-v="off" aria-pressed="' + (prefs.celebrate === 'off') + '">Still</button>' +
      '</div>' +
      '<p class="note">A creature runs across and the stars pop, once, when a lesson is ' +
      'finished. Nothing moves while anything is being taught \u2014 that is deliberate. Extra ' +
      'motion during instruction measurably reduces how much is learned, and most of all for ' +
      'the children who know least to begin with.</p></div>' +

      '<div class="field"><label>Sound</label><div class="seg">' +
      '<button type="button" data-act="sfx" data-v="on" aria-pressed="' + (prefs.sfx !== 'off') + '">On</button>' +
      '<button type="button" data-act="sfx" data-v="off" aria-pressed="' + (prefs.sfx === 'off') + '">Off</button>' +
      '</div>' +
      '<p class="note">Three rising notes at the end of a lesson, under half a second. There is ' +
      'no other sound in the app: the voice a child needs to hear is yours.</p></div>' +
      '</div>' +

      '<div class="card" style="display:grid;gap:14px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">' + esc(p.name) + '\u2019s world</h2>' +
      '<p class="note">The fifteen levels drawn as one journey, bottom to top. Each child ' +
      'has their own, so two readers on the same iPad never share a map. The teaching is ' +
      'identical in all four \u2014 this is colour, scenery and the shape of the climb.</p>' +
      worldPicker(p.world, p.level) +
      '<p class="note">Progress is kept per level, not per world, so changing this ' +
      'loses nothing: they arrive at the same stop on the new map.</p>' +
      '</div>' +

      '<div class="card" style="display:grid;gap:14px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">Keeping progress safe</h2>' +
      '<p class="note">Saved on this iPad as you go. A backup is the spare copy, ' +
      'for if the iPad is replaced or the browser is cleared.</p>' +
      (store.lastBackup()
        ? '<p class="note"><b>Last backup:</b> ' + new Date(store.lastBackup()).toLocaleString() +
          ', ' + store.unbacked() + ' lesson' + (store.unbacked() === 1 ? '' : 's') + ' ago.</p>'
        : '<p class="note"><b>No backup saved yet.</b></p>') +
      '<div class="row" style="justify-content:flex-start">' +
      '<button class="btn btn-good" data-act="export">Save a backup</button>' +
      '<button class="btn" data-act="copy">Copy to clipboard</button>' +
      '<label class="btn" style="cursor:pointer">Import a file' +
      '<input type="file" accept="application/json,.json" data-act="import" style="display:none"></label>' +
      '<button class="btn btn-plain" data-act="pasteopen">Paste a backup</button>' +
      '</div>' +
      '<p class="note" id="io-msg" aria-live="polite"></p>' +
      '<details class="note"><summary>What is saved, and where</summary>' +
      '<p class="note">Every tap is written straight away, twice, in two places in the ' +
      'browser, so closing the app or a flat battery mid-lesson loses nothing. What can ' +
      'take it: a cleared browser, a replaced iPad, or iOS reclaiming space after a few ' +
      'unused weeks. Syncing or a backup file both stop that mattering.</p>' +
      '<p class="note">The file goes wherever you keep files \u2014 put it in iCloud Drive and ' +
      'another iPad can open it from there. Importing merges: the same child is updated, a ' +
      'new one is added. Recorded sounds stay on the iPad they were made on.</p>' +
      '<p class="note">This app holds a first name, a level number and a list of which ' +
      'letters are solid. That is all it should ever hold \u2014 no surname, no school, no ' +
      'birthday.</p></details>' +
      '</div>' +

      '<div class="card" style="display:grid;gap:12px;text-align:left">' +
      '<h2 style="font-size:var(--step-1)">The method, in one minute</h2>' +
      '<button class="btn btn-plain" data-act="go" data-to="method" style="justify-self:start">' +
      'Read the long version</button>' +
      '<p class="note">Sounds, never letter names. Pure sounds with no ' + q('uh') + ' on the end. ' +
      'Continuous sounds (m, s, f, a) first, because they can be held while blending; stop sounds ' +
      '(t, p, b) later. Look-alike letters kept far apart — <b>d</b> is the seventh sound and ' +
      '<b>b</b> the fifteenth, on purpose. Blending taught as its own skill before any word reading. ' +
      'Nothing new while three things are still shaky. Every sound comes back after a gap, and ' +
      'anything they miss comes back sooner.</p>' +
      '<p class="note">The sequence follows Carnine’s Direct Instruction order for the letters, ' +
      'and the standard structured-literacy progression after that. The correction script — model, ' +
      'together, your turn — is Engelmann’s.</p>' +
      '</div>' +

      syncCard(prefs) +

      '<div class="card" style="display:grid;gap:12px;text-align:left">' +
      '<button class="btn btn-retry" data-act="delete">Delete ' + esc(p.name) + '’s progress</button>' +
      '</div>' +

      startOver(prefs) +
      '</div>';
  };

  /**
   * Two taps, and the first one only shows the warning. Everything this
   * takes is named before it is taken, because "start over" sounds much
   * gentler than it is — the family code goes with it, and there is no
   * account anywhere that can give it back.
   */
  function startOver(prefs) {
    var synced = RC.sync.valid(prefs.syncCode || '');

    if (!UI.state.confirmWipe) {
      return '<div class="card" style="display:grid;gap:10px;text-align:left">' +
        '<h2 style="font-size:var(--step-1)">Start over</h2>' +
        '<p class="note">Put this iPad back to how it was before anybody used it.</p>' +
        '<button class="btn btn-plain" data-act="startover" ' +
        'style="justify-self:start">Start over…</button></div>';
    }

    return '<div class="card" style="display:grid;gap:12px;text-align:left;' +
      'border:2px solid var(--bad,#b3261e)">' +
      '<h2 style="font-size:var(--step-1)">Erase everything on this iPad?</h2>' +

      '<p class="note">This cannot be undone. It erases:</p>' +
      '<ul class="note" style="margin:0;padding-left:1.2em;display:grid;gap:4px">' +
      '<li><b>Every reader</b> on this iPad, and all of their progress — every level, ' +
      'every sound, every lesson.</li>' +
      (synced
        ? '<li><b>The family code ' + esc(RC.sync.pretty(prefs.syncCode)) + '.</b> ' +
          'It is gone for good. Nobody can look it up, including me, and without it ' +
          'there is no way back to what is on the server.</li>'
        : '<li><b>The family code</b>, if one is ever set.</li>') +
      '<li><b>Your recorded sounds</b>, which only exist on this iPad.</li>' +
      '<li><b>These settings</b> — font, evening mode, lesson length.</li>' +
      '</ul>' +

      '<p class="note">You will open the app as a brand new user, with no readers and ' +
      'no code.</p>' +

      (synced
        ? '<p class="note"><b>Other iPads are not touched.</b> Any iPad still on ' +
          'that code keeps its copy and the server keeps its own — erasing this one ' +
          'is not permission to erase theirs. If you want a genuinely clean slate, ' +
          'start over on each iPad.</p>'
        : '') +

      '<p class="note">If you only want to keep the progress, <b>save a backup first</b> ' +
      '— the file survives this and can be imported afterwards.</p>' +

      '<div class="row" style="justify-content:flex-start">' +
      '<button class="btn btn-retry" data-act="wipeconfirm">Yes, erase everything</button>' +
      '<button class="btn btn-good" data-act="wipecancel">Keep my progress</button>' +
      '</div></div>';
  }

  UI.esc = esc;
  UI.wordHTML = wordHTML;
  UI.sentenceHTML = sentenceHTML;
  RC.ui = UI;
})(window.RC = window.RC || {});
