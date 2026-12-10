/* Reading Coach — the controller. Routing, the lesson loop, the slider. */
(function (RC) {
  'use strict';

  var ph = RC.phonemes, lv = RC.levels, eng = RC.engine, store = RC.store, UI = RC.ui, art = RC.art;
  var view, worldEl, backEl;
  var screen = 'home';

  /* ---- chrome -------------------------------------------------------- */
  /* The world a child is travelling through owns these, and nothing else.
     Fourteen custom properties is the whole surface area of a world: get
     this list right and a new world is an afternoon's drawing. */
  var WORLD_VARS = [
    ['--title', 'title'], ['--title-soft', 'titleSoft'],
    ['--card', 'card'], ['--paper', 'paper'], ['--paper-edge', 'edge'],
    ['--ink', 'ink'], ['--letters', 'letters'],
    ['--voice-adult', 'adult'], ['--voice-child', 'child'],
    ['--accent', 'accent'], ['--accent-ink', 'accentInk'],
    ['--good', 'good'], ['--good-ink', 'goodInk'],
    ['--sky-top', 'skyTop'], ['--sky-bot', 'skyBot'],
    /* the old names, kept so nothing in the stylesheet had to be renamed */
    ['--plum', 'accent'], ['--star', 'accent']
  ];
  var DERIVED = ['--ink-soft', '--hill-far', '--hill-mid', '--hill-near'];

  function applyPrefs() {
    var pr = store.prefs();
    var fam = pr.font === 'quicksand'
      ? "'Quicksand', 'Trebuchet MS', sans-serif"
      : "'Andika', 'Comic Sans MS', sans-serif";
    var root = document.documentElement;
    root.style.setProperty('--child-font', fam);
    root.setAttribute('data-evening', pr.evening === 'on' ? 'on' : 'off');

    /* Evening is a palette of its own and must win, so the world's colours
       come off the element entirely rather than fighting the stylesheet —
       an inline custom property would beat the [data-evening] rule. */
    if (pr.evening === 'on') {
      WORLD_VARS.forEach(function (v) { root.style.removeProperty(v[0]); });
      DERIVED.forEach(function (n) { root.style.removeProperty(n); });
      return;
    }

    var p = store.active();
    var w = RC.worlds.get(p && p.world), v = w.vars;
    WORLD_VARS.forEach(function (pair) { root.style.setProperty(pair[0], v[pair[1]]); });
    /* secondary text has to sit on this world's card, not on a grey guess */
    root.style.setProperty('--ink-soft',
      'color-mix(in srgb, ' + v.ink + ' 58%, ' + v.card + ')');
    (w.hills || []).forEach(function (c, i) {
      root.style.setProperty(DERIVED[i + 1], c);
    });
  }

  function paintWorld() {
    var p = store.active();
    worldEl.innerHTML = RC.worlds.backdrop(RC.worlds.get(p && p.world));
  }

  var SCREENS = {
    home: 'home', lesson: 'lesson', map: 'map',
    sounds: 'sounds', method: 'method', settings: 'settings'
  };

  /* Every screen but home is about a particular reader. Landing on one
     with no readers \u2014 a cleared browser, a deep link, a fresh install
     opened at #settings \u2014 used to throw during the first render and
     leave the app showing "Loading..." for ever, with no way out but
     editing the URL. Which is to say it broke hardest in exactly the
     situation the app warns people about. */
  function needsReader(name) { return name !== 'home' && name !== 'method'; }

  var lastScreen = null;

  function render() {
    if (needsReader(screen) && !store.active()) screen = 'home';

    /* Arriving at a screen starts at the top. Redrawing the screen you
       are already on must not move you: tapping Dimmed halfway down
       Settings rebuilds the page, and throwing the reader back to the top
       for it makes the app feel like it lost their place — which it
       did. */
    var sameScreen = screen === lastScreen;
    var keepAt = sameScreen ? (window.pageYOffset || document.documentElement.scrollTop || 0) : 0;

    var fn = UI[SCREENS[screen] || 'home'];
    view.innerHTML = fn ? fn() : UI.home();
    document.documentElement.setAttribute('data-screen', screen);
    applyPrefs();   /* before paintWorld: the backdrop reads data-evening */
    paintWorld();
    paintBack();
    afterRender();

    /* A nav button may name the card it meant, not just the screen:
       Settings is six cards long and syncing is the fourth of them. */
    var want = UI.state.focus ? view.querySelector('#' + UI.state.focus) : null;
    UI.state.focus = null;
    if (want) {
      want.scrollIntoView({ block: 'start' });
      window.scrollBy(0, -12);   /* so the card is not flush to the edge */
    } else {
      window.scrollTo(0, keepAt);
    }
    lastScreen = screen;
  }

  /* The way out, on every screen that is not home.
   *
   * It is fixed to the top-left rather than placed in the page, because
   * every screen here can be taller than an iPad and a Back button at the
   * bottom of a long page is a Back button you cannot find. In a lesson it
   * is the only exit there has ever been, which is a thing an adult needs
   * at the moment the child has had enough. */
  function paintBack() {
    if (!backEl) return;
    var inLesson = screen === 'lesson';
    backEl.hidden = screen === 'home';
    backEl.textContent = inLesson ? 'Leave lesson' : 'Back';
    backEl.className = 'backfab' + (inLesson ? ' backfab-lesson' : '');
  }

  /* ---- clipboard --------------------------------------------------- */

  /* Nobody is going to retype a URL off a screen to invite someone, so
     the sync card hands over the link and the code already worded as a
     message. navigator.clipboard needs a secure context, which the live
     app has and a file opened off disk does not, hence the fallback. */
  function copyText(text) {
    /* Try the modern API, then fall back on REJECTION, not just on the
       API being absent. Present-but-denied is the common case: an iframe
       without allow="clipboard-write" has navigator.clipboard and throws
       NotAllowedError from it, and the old execCommand path still works
       there. */
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (ok, no) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var done = document.execCommand('copy');
        document.body.removeChild(ta);
        if (done) ok(); else no(new Error('refused'));
      } catch (e) { no(e); }
    });
  }

  /* Say so on the button itself. A message elsewhere on the page is a
     message nobody looks at, and this needs no re-render to show. */
  function flash(btn, word) {
    if (!btn) return;
    var was = btn.getAttribute('data-was') || btn.textContent;
    btn.setAttribute('data-was', was);
    btn.textContent = word;
    setTimeout(function () {
      if (btn.getAttribute('data-was')) {
        btn.textContent = btn.getAttribute('data-was');
        btn.removeAttribute('data-was');
      }
    }, 1700);
  }

  function appUrl() {
    return (location.origin + location.pathname).replace(/index\.html$/, '');
  }

  function invite(code) {
    return 'Reading Coach, a free reading app. No account to make.\n' +
      appUrl() + '\n' +
      'Open it, tap "I already have a code", then type: ' + code;
  }

  function go(name, focus) {
    /* Leaving a screen disarms whatever was armed on it: the red confirm
       card and the one-off sync message both belong to the visit that
       raised them, not to the next one. Clearing these in render() would
       wipe them before they were ever shown. */
    UI.state.confirmWipe = false;
    UI.state.syncMsg = null;
    UI.state.focus = focus || null;
    screen = SCREENS[name] ? name : 'home';
    if (location.hash !== '#' + screen) {
      try { location.hash = screen; } catch (e) { }
    }
    render();
  }

  /* things that need the DOM measured ---------------------------------- */
  function afterRender() {
    placeTie();
    /* The one place anything is allowed to move. Fired from here rather than
       from the renderer so that re-rendering the same reward screen (coming
       back from the map, say) does not set it off again. */
    var p = store.active(), s = p && p.session;
    if (screen === 'lesson' && s && s.finished && !s.cheered && view.querySelector('.reward')) {
      s.cheered = true;
      store.save();
      RC.fx.celebrate(RC.worlds.get(p.world), {
        levelled: !!s.levelledUp, sticker: s.newSticker || null
      });
    } else if (screen !== 'lesson') {
      RC.fx.clear();
    }
    if (view.querySelector('#fl-timer')) startFlTicker(); else stopFlTicker();
  }

  /* the arc that shows a silent e reaching back to its vowel */
  function placeTie() {
    var wordEl = view.querySelector('.word.tied');
    if (!wordEl) return;
    var tie = wordEl.querySelector('.tie');
    var us = wordEl.querySelectorAll('.u');
    var vowel = null, silent = null;
    for (var i = 0; i < us.length; i++) {
      if (us[i].classList.contains('silent')) silent = us[i];
    }
    if (!silent) return;
    var word = wordEl.getAttribute('data-word');
    var w = lv.wordIndex[word];
    var units = ph.split(word, w && w.seg);
    units.forEach(function (u, i) { if (u.g && /_e$/.test(u.id)) vowel = us[i]; });
    if (!vowel) return;
    var l = vowel.offsetLeft + vowel.offsetWidth * 0.5;
    var r = silent.offsetLeft + silent.offsetWidth * 0.5;
    tie.style.left = l + 'px';
    tie.style.width = Math.max(10, r - l) + 'px';
  }

  /* ---- the blending slider ------------------------------------------- */
  var anim = null;
  function slide(fast) {
    var wordEl = view.querySelector('.word');
    var track = view.querySelector('#track');
    if (!wordEl || !track) return;
    var us = [].slice.call(wordEl.querySelectorAll('.u'));
    var word = wordEl.getAttribute('data-word');
    var w = lv.wordIndex[word];
    var units = ph.split(word, w && w.seg);

    /* A continuous sound gets time to be held. A stop sound cannot be held,
       so it gets a short beat and we move straight on — that is exactly how
       it has to sound in a real blend. */
    var durs = units.map(function (u) {
      if (u.silent) return 0;
      var base = (u.g && u.g.continuous) ? 560 : 170;
      return fast ? base * 0.3 : base;
    });
    var total = durs.reduce(function (a, b) { return a + b; }, 0) || 600;

    if (anim) cancelAnimationFrame(anim);
    track.classList.add('running');
    var dot = track.querySelector('.track-dot');
    var fastEl = view.querySelector('#sayfast');
    if (fastEl) fastEl.classList.remove('show');
    us.forEach(function (u) { u.classList.remove('on'); });

    var t0 = performance.now();
    var width = track.clientWidth;

    function frame(now) {
      var el = now - t0, acc = 0, idx = -1;
      var prog = Math.min(1, el / total);
      for (var i = 0; i < durs.length; i++) {
        if (el >= acc && el < acc + durs[i] && durs[i] > 0) { idx = i; break; }
        acc += durs[i];
      }
      dot.style.left = (prog * width) + 'px';
      us.forEach(function (u, i) { u.classList.toggle('on', i === idx); });
      if (prog < 1) { anim = requestAnimationFrame(frame); return; }
      us.forEach(function (u) { u.classList.remove('on'); });
      track.classList.remove('running');
      if (fast && fastEl) {
        fastEl.classList.add('show');
        RC.audio.speak(word);
      }
      anim = null;
    }
    anim = requestAnimationFrame(frame);
  }

  /* ---- the lesson loop ----------------------------------------------- */
  function startLesson(fresh) {
    var p = store.active();
    if (!p) return go('home');
    /* A finished session is kept so the reward screen can be re-rendered,
       but it must never be resumed: its last act is the reward itself, so
       resuming it just showed that screen again and there was no way to
       ever start a second lesson. */
    if (fresh || !p.session || p.session.finished || p.session.i >= p.session.acts.length) {
      p.session = {
        acts: eng.buildLesson(p, store.prefs().minutes),
        i: 0, right: 0, wrong: 0, line: 0, requeued: {},
        started: Date.now()
      };
      store.save();
    }
    go('lesson');
  }

  function current() {
    var p = store.active();
    return p && p.session ? p.session.acts[p.session.i] : null;
  }

  function advance(ok) {
    var p = store.active(), s = p.session, act = s.acts[s.i];
    if (!act) return;

    if (act.key && act.type !== 'done' && act.type !== 'fluency') {
      eng.mark(p, act.key, ok);
    }
    if (ok) { s.right++; RC.audio.chime(true); } else { s.wrong++; }

    /* a missed item comes back later in the same lesson, once */
    if (!ok && act.key && !s.requeued[act.key]) {
      s.requeued[act.key] = true;
      var at = Math.min(s.acts.length - 1, s.i + 4);
      var copy = JSON.parse(JSON.stringify(act));
      copy.again = true;
      s.acts.splice(at, 0, copy);
    }

    s.i++;
    s.line = 0;
    s.flStart = null;
    s.fixing = false;
    if (s.acts[s.i] && s.acts[s.i].type === 'done') finish();
    store.save();
    render();
  }

  function finish() {
    var p = store.active(), s = p.session;
    if (s.finished) return;
    s.finished = true;
    p.lessonNo++;

    var before = p.level;

    /* The cast arrives in the world's own order, so the shelf fills up as
       the creatures of one place rather than as a drawer of animals. */
    function nextFriend() {
      var crew = (RC.worlds.get(p.world).creatures || []).concat(art.animals);
      for (var i = 0; i < crew.length; i++) {
        if (p.stickers.indexOf(crew[i]) === -1) return crew[i];
      }
      return null;
    }

    if (eng.maybeAdvance(p)) {
      s.levelledUp = true;
      var friend = nextFriend();
      if (friend) { p.stickers.push(friend); s.newSticker = friend; }
    }
    /* a sticker every ten lessons as well, so there is always something coming */
    if (!s.newSticker && p.lessonNo % 10 === 0) {
      var also = nextFriend();
      if (also) { p.stickers.push(also); s.newSticker = also; }
    }

    p.history.push({
      date: new Date().toISOString().slice(0, 10),
      level: before, right: s.right, wrong: s.wrong,
      seconds: Math.round((Date.now() - s.started) / 1000)
    });
    if (p.history.length > 400) p.history = p.history.slice(-400);
    store.save();

    /* The one moment worth spending a network request on: a finished
       lesson is exactly what the other iPad needs to know about. Fire and
       forget \u2014 the reward screen is already on its way up. */
    if (RC.sync.on()) RC.sync.sync();
  }

  /* ---- fluency timer -------------------------------------------------- */
  var flTimer = null;
  function startFlTicker() {
    var p = store.active(), s = p && p.session;
    if (!s || !s.flStart) { stopFlTicker(); return; }
    if (flTimer) clearInterval(flTimer);
    flTimer = setInterval(function () {
      var el = view.querySelector('#fl-timer');
      if (!el) { stopFlTicker(); return; }
      el.textContent = ((Date.now() - s.flStart) / 1000).toFixed(1) + 's';
    }, 100);
  }
  function stopFlTicker() { if (flTimer) { clearInterval(flTimer); flTimer = null; } }

  function msg(text) {
    var el = view.querySelector('#io-msg');
    if (el) { el.textContent = text; return; }
    var card = view.querySelector('.card');
    if (card) {
      var p = document.createElement('p');
      p.className = 'note'; p.textContent = text;
      card.appendChild(p);
    }
  }

  /* ---- events --------------------------------------------------------- */
  function onClick(e) {
    var t = e.target.closest('[data-act]');

    /* The world picker. The same control serves the new-child form and
       Settings: inside the form it sets a hidden field, because no profile
       exists yet to save it on. */
    var wp = e.target.closest('.world-pick');
    if (wp) {
      e.preventDefault();
      var id = wp.getAttribute('data-world');
      var field = view.querySelector('input[name="world"]');
      view.querySelectorAll('.world-pick').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === wp));
      });
      if (field) { field.value = id; return; }
      var kid = store.active();
      if (kid) { kid.world = id; store.save(); render(); }
      return;
    }

    /* the animal pickers are plain buttons inside forms */
    var an = e.target.closest('.seg-animal');
    if (an) {
      e.preventDefault();
      view.querySelectorAll('.seg-animal').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      an.setAttribute('aria-pressed', 'true');
      var hidden = view.querySelector('input[name="avatar"]');
      if (hidden) hidden.value = an.getAttribute('data-animal');
      return;
    }
    if (!t) return;
    var act = t.getAttribute('data-act');
    var p = store.active();

    switch (act) {
      case 'go': go(t.getAttribute('data-to'), t.getAttribute('data-focus')); break;
      case 'pick': store.setActive(t.getAttribute('data-id')); go('home'); break;
      case 'newkid': view.innerHTML = '<div class="wrap-narrow screen">' + UI.addKidForm() +
        '<button class="btn btn-plain" data-act="go" data-to="home">Cancel</button></div>'; break;

      case 'start': startLesson(false); break;
      case 'restart': startLesson(true); break;
      case 'pause': store.save(); go('home'); break;

      case 'yes': advance(true); break;
      case 'no':
        p.session.fixing = true; RC.audio.chime(false); store.save(); render();
        break;
      case 'fixed': advance(false); break;

      case 'soundout': slide(false); break;
      case 'fast': slide(true); break;
      case 'say': RC.audio.speak(t.getAttribute('data-word')); break;

      case 'storynext':
        p.session.line = (p.session.line || 0) + 1; store.save(); render(); break;

      case 'flstart':
        p.session.flStart = Date.now(); store.save(); render(); break;
      case 'flstop': {
        var s = p.session, act2 = s.acts[s.i];
        var secs = Math.max(1, (Date.now() - s.flStart) / 1000);
        var wpm = Math.round(act2.words.length / secs * 60);
        p.fluency.push({
          date: new Date().toISOString().slice(0, 10), level: p.level,
          words: act2.words.length, seconds: Math.round(secs), wpm: wpm
        });
        stopFlTicker();
        s.flStart = null;
        store.save();
        view.innerHTML = '<div class="wrap-narrow screen" style="gap:20px;justify-content:center">' +
          '<div class="card" style="display:grid;gap:12px">' +
          '<span class="eyebrow">Fast reading</span>' +
          '<h2 style="font-size:var(--step-3)">' + wpm + ' words a minute</h2>' +
          '<p class="note">' + act2.words.length + ' words in ' + secs.toFixed(1) + ' seconds. ' +
          'For reference, the average child reads about 90 words a minute correctly by the end of ' +
          'second grade. Early on this number jumps around a lot, so watch the trend over months, ' +
          'not the number today.</p>' +
          '</div><button class="btn btn-good btn-big" data-act="yes">Carry on</button></div>';
        break;
      }

      case 'opensound': UI.state.sound = t.getAttribute('data-id'); render(); break;
      case 'closesound': UI.state.sound = null; render(); break;

      case 'avatar':
        p.avatar = t.getAttribute('data-animal'); store.save(); render(); break;
      case 'minutes':
        store.setPref('minutes', parseInt(t.getAttribute('data-m'), 10)); render(); break;
      case 'font':
        store.setPref('font', t.getAttribute('data-f')); render(); break;
      case 'evening':
        store.setPref('evening', t.getAttribute('data-v')); render(); break;
      case 'celebrate':
        store.setPref('celebrate', t.getAttribute('data-v')); render(); break;
      case 'sfx': {
        var sv = t.getAttribute('data-v');
        store.setPref('sfx', sv);
        render();
        if (sv === 'on') RC.fx.chime(false);   // so you hear what you just picked
        break;
      }

      case 'newcode':
        /* "Turn on syncing" is one tap: make the code and push straight
           away, so the card comes back already saying it worked. */
        store.setPref('syncCode', RC.sync.newCode());
        UI.state.askCode = false;
        render();
        RC.sync.sync().then(function (r) {
          UI.state.syncMsg = r.ok
            ? 'Syncing is on. Write the code down. It is the only way back to this.'
            : 'Could not reach the server. It will try again after the next lesson.';
          render();
        });
        break;

      case 'startover':
        UI.state.confirmWipe = true;
        render();
        break;

      case 'wipecancel':
        UI.state.confirmWipe = false;
        render();
        break;

      case 'wipeconfirm':
        /* Reload rather than re-render: a hard restart is the only way to
           be sure nothing is still holding a reference to the old data,
           and it is also what "brand new user" should look like. */
        store.wipe().then(function () {
          location.hash = '';
          location.reload();
        });
        break;

      case 'dismissnudge':
        /* Quietly counts as a backup moment: the nudge goes away for
           another five lessons rather than every single time. */
        store.markBackedUp();
        render();
        break;

      case 'usecode':
        UI.state.askCode = true;
        render();
        break;

      case 'cancelcode':
        UI.state.askCode = false;
        UI.state.syncMsg = '';
        render();
        break;

      case 'joincode': {
        var typed = view.querySelector('#sync-code');
        var want = RC.sync.tidy(typed ? typed.value : '');
        if (!RC.sync.valid(want)) {
          UI.state.syncMsg = 'That code is not quite right. It is five letters ' +
            'and numbers, with no I, O, zero or one in it.';
          render();
          break;
        }
        store.setPref('syncCode', want);
        /* On a device with no readers the code field IS the screen, so it
           has to stay up until somebody arrives on it. Closing it would
           drop the parent back to "who is reading?" with no sign of what
           happened to the code they just typed. */
        var blankDevice = !store.all().length;
        if (!blankDevice) UI.state.askCode = false;
        UI.state.syncMsg = 'Looking for that family\u2026';
        render();
        RC.sync.sync().then(function (r) {
          if (!r.ok) {
            UI.state.syncMsg = 'Could not reach the server. Nothing was lost, and this ' +
              'device carries on from its own copy.';
          } else if (r.found) {
            UI.state.syncMsg = 'Found ' + r.found + ' reader' + (r.found === 1 ? '' : 's') +
              ' under that code. They are on this device now.';
            UI.state.askCode = false;
          } else {
            UI.state.syncMsg = 'Nothing was saved under that code yet. Check it matches ' +
              'the other device exactly, or this starts a new family.';
          }
          render();
        });
        break;
      }
      case 'copyinvite':
      case 'copycode': {
        var theCode = RC.sync.pretty(store.prefs().syncCode || '');
        var payload = act === 'copycode' ? theCode : invite(theCode);
        copyText(payload).then(function () {
          flash(t, 'Copied');
        }).catch(function () {
          flash(t, 'Could not copy');
        });
        break;
      }
      case 'syncnow': {
        var msg = view.querySelector('#sync-msg');
        if (msg) msg.textContent = 'Syncing\u2026';
        RC.sync.sync().then(function (r) {
          var m = { textContent: '' };
          /* Saying WHICH of these happened is the only way a parent can
             catch a mistyped code: joining a family that already has
             readers looks quite different from starting a new one. */
          if (!r.ok) {
            m.textContent = r.reason === 'unreadable'
              ? 'Found something but could not read it. Check the family code is ' +
                'exactly the same on both devices.'
              : 'Could not reach the server (' + r.reason + '). Nothing was lost, and ' +
                'this device carries on from its own copy.';
          } else if (r.found) {
            m.textContent = 'Synced. Found ' + r.found + ' reader' +
              (r.found === 1 ? '' : 's') + ' already saved under this code; ' +
              r.count + ' here now.';
          } else if (r.count) {
            m.textContent = 'Nothing was saved under this code yet, so this device\u2019s ' +
              r.count + ' reader' + (r.count === 1 ? ' is' : 's are') + ' now the family copy. ' +
              'If you expected to find somebody here, check the code matches the other device.';
          } else {
            m.textContent = 'Nothing to sync yet. Add a reader first.';
          }
          UI.state.syncMsg = m.textContent;
          render();                      // the result has to outlive the redraw
        });
        break;
      }

      /* Look at any level, and start at any level. The programme has an
         order and says so, but a parent who wants to show their child what
         is coming, re-do a level that did not stick, or skip ahead because
         the child already knows it, should not have to argue with the app.
         Nothing is erased by moving: mastery is kept per sound and per
         word, so coming back finds everything where it was. */
      case 'pick-level':
        UI.state.mapLevel = parseInt(t.getAttribute('data-level'), 10) || 1;
        render();
        break;
      case 'leveldone': {
        var lvlN = parseInt(t.getAttribute('data-level'), 10) || 1;
        var pk = store.active();
        if (pk) { eng.setLevelDone(pk, lvlN, !!t.checked); store.save(); }
        UI.state.mapLevel = lvlN;
        render();
        break;
      }
      case 'jump': {
        var to = parseInt(t.getAttribute('data-level'), 10) || 1;
        var pj = store.active();
        if (pj) {
          pj.level = Math.max(1, Math.min(15, to));
          pj.levelSince = pj.lessonNo;
          pj.session = null;          // a half-done lesson belonged to the old level
          store.save();
        }
        UI.state.mapLevel = null;
        go('home');
        break;
      }
      case 'delete': {
        if (t.getAttribute('data-sure') === '1') {
          store.remove(p.id);
          go('home');
        } else {
          t.setAttribute('data-sure', '1');
          t.textContent = 'Tap again to delete everything for ' + p.name;
        }
        break;
      }
    }
  }

  function onSubmit(e) {
    var form = e.target.closest('[data-act="addkid"]');
    if (!form) return;
    e.preventDefault();
    var fd = new FormData(form);
    var name = (fd.get('name') || '').toString().trim();
    if (!name) return;
    store.add(name, (fd.get('avatar') || 'rabbit').toString(),
      (fd.get('world') || 'oak').toString());
    go('home');
  }

  function onChange(e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-act') === 'rename') {
      var p = store.active();
      if (p) { p.name = t.value.trim().slice(0, 24) || p.name; store.save(); }
      return;
    }
    var act = t.getAttribute && t.getAttribute('data-act');
    /* Saved as they type, so a half-finished setup survives a closed lid.
       No re-render: that would move the caret out from under them. */
    if (act === 'syncurl') { store.setPref('syncUrl', t.value.trim()); return; }
    if (act === 'synccode') {
      store.setPref('syncCode', RC.sync.tidy(t.value));
      return;
    }
  }

  function onKey(e) {
    if (screen !== 'lesson') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === '1') { var y = view.querySelector('[data-act="yes"]'); if (y) y.click(); }
    if (e.key === '2') { var n = view.querySelector('[data-act="no"]'); if (n) n.click(); }
    if (e.key === ' ') {
      var s = view.querySelector('[data-act="soundout"]');
      if (s) { e.preventDefault(); s.click(); }
    }
  }

  /* ---- boot ----------------------------------------------------------- */
  function start() {
    view = document.getElementById('view');
    worldEl = document.getElementById('world');
    backEl = document.getElementById('backfab');
    if (backEl) backEl.addEventListener('click', function () {
      /* A lesson is saved after every tap, so leaving loses nothing and
         needs no "are you sure". Home offers to carry on or start fresh. */
      store.save();
      go('home');
    });
    view.addEventListener('click', onClick);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onChange);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      if (SCREENS[h] && h !== screen) { screen = h; render(); }
    });
    window.addEventListener('resize', placeTie);

    var h = (location.hash || '').replace('#', '');
    screen = SCREENS[h] && h !== 'lesson' ? h : 'home';

    /* Draw at once, then re-draw if the mirror turned up progress that
       localStorage had lost. Waiting on IndexedDB before the first paint
       would put a blank screen in front of everyone for the sake of the
       rare case. */
    render();
    store.recover().then(function (restored) {
      if (restored) render();
      /* Pick up anything the other iPad did. Silent either way: a sync
         that cannot happen is not news, and the lesson works regardless. */
      if (RC.sync.on()) RC.sync.sync().then(function (r) { if (r.ok) render(); });
    }).catch(function () { });

    /* keep a viewer's place across a republish */
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
      window.claude.hot.snapshot(function () { return { screen: screen, sound: UI.state.sound || null }; });
    }
  }

  function boot(data) {
    if (data && data.screen) screen = SCREENS[data.screen] ? data.screen : 'home';
    if (data && data.sound) UI.state.sound = data.sound;
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot);
      else boot(window.claude && window.claude.hot ? (window.claude.hot.data || {}) : {});
    });
  } else {
    if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot);
    else boot({});
  }
})(window.RC = window.RC || {});
