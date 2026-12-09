/* Reading Coach — storage.
 *
 * Everything lives in the browser. No account, no server, nothing leaves the
 * iPad unless a parent exports it on purpose.
 *
 *   localStorage   profiles and progress (small, synchronous, easy to export)
 *   IndexedDB      recorded sound clips (blobs, too big for localStorage)
 *
 * Both can be missing or throw — private browsing, a full disk, a locked-down
 * iframe — so every call is wrapped and the app still runs without them.
 */
(function (RC) {
  'use strict';

  var KEY = 'rc.v1';
  var DB_NAME = 'reading-coach-audio';
  var STORE = 'sounds';

  var mem = null;          // in-memory copy, always the truth for this tab
  var warned = false;

  function blank() {
    return { profiles: [], activeId: null, prefs: { font: 'andika', evening: 'off', minutes: 12, lastBackup: 0,
      celebrate: 'on', sfx: 'on' } };
  }

  function read() {
    if (mem) return mem;
    try {
      var raw = window.localStorage.getItem(KEY);
      mem = raw ? JSON.parse(raw) : blank();
    } catch (e) {
      if (!warned) { console.warn('Reading Coach: cannot read saved progress', e); warned = true; }
      mem = blank();
    }
    if (!mem.prefs) mem.prefs = blank().prefs;
    if (!Array.isArray(mem.profiles)) mem.profiles = [];
    /* a child saved before worlds existed, or imported from an older copy */
    mem.profiles.forEach(function (p) { if (p && !p.world) p.world = 'oak'; });
    return mem;
  }

  function write() {
    var json;
    try { json = JSON.stringify(mem); } catch (e) { return false; }
    var ok = true;
    try { window.localStorage.setItem(KEY, json); }
    catch (e) {
      ok = false;
      if (!warned) { console.warn('Reading Coach: cannot save progress', e); warned = true; }
    }
    /* Second copy, in IndexedDB. Not belt and braces for its own sake:
       iOS clears localStorage for a site you have not opened in seven days,
       and a browser under storage pressure drops it first. IndexedDB is
       evicted later and separately, so when one goes the other usually
       survives, and boot restores from whichever is newer. */
    mirror(json);
    return ok;
  }

  /* ---- the IndexedDB mirror ----------------------------------------- */
  var MDB = 'reading-coach-state', MSTORE = 'snapshot';
  var mdbp = null;
  function mdb() {
    if (mdbp) return mdbp;
    mdbp = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no indexedDB'));
      var r = window.indexedDB.open(MDB, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(MSTORE)) r.result.createObjectStore(MSTORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return mdbp;
  }
  var mirrorTimer = null, mirrorPending = null;
  function mirror(json) {
    /* Coalesced: a lesson saves after every tap, and we do not need a
       database write for each one. The last state within a second wins. */
    mirrorPending = json;
    if (mirrorTimer) return;
    mirrorTimer = setTimeout(function () {
      mirrorTimer = null;
      var payload = mirrorPending; mirrorPending = null;
      mdb().then(function (d) {
        var t = d.transaction(MSTORE, 'readwrite');
        t.objectStore(MSTORE).put({ json: payload, at: Date.now() }, 'state');
      }).catch(function () { /* no mirror available; localStorage still has it */ });
    }, 1000);
  }

  /** Read the mirror. Resolves to {json, at} or null. */
  function readMirror() {
    return mdb().then(function (d) {
      return new Promise(function (res) {
        var r = d.transaction(MSTORE, 'readonly').objectStore(MSTORE).get('state');
        r.onsuccess = function () { res(r.result || null); };
        r.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }

  function uid() {
    return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function newProfile(name, avatar, world) {
    return {
      id: uid(),
      name: String(name || 'Reader').trim().slice(0, 24) || 'Reader',
      avatar: avatar || 'rabbit',
      world: world || 'oak',   // which journey the fifteen levels run through
      created: new Date().toISOString().slice(0, 10),
      level: 1,
      levelSince: 0,        // the lesson this level started on
      lessonNo: 0,          // lessons finished
      items: {},            // mastery, keyed s:<id> w:<word> t:<word> c:<id>
      stickers: [],         // animals collected
      session: null,        // a lesson in progress, so it resumes exactly
      history: [],          // {date, level, right, wrong, seconds}
      fluency: []           // {date, level, words, seconds, wpm}
    };
  }

  /* ---- profiles ----------------------------------------------------- */
  var S = {
    all: function () { return read().profiles; },
    prefs: function () { return read().prefs; },

    setPref: function (k, v) { read().prefs[k] = v; write(); },

    active: function () {
      var d = read();
      return d.profiles.filter(function (p) { return p.id === d.activeId; })[0] || d.profiles[0] || null;
    },
    setActive: function (id) { read().activeId = id; write(); },

    add: function (name, avatar, world) {
      var d = read(), p = newProfile(name, avatar, world);
      d.profiles.push(p);
      d.activeId = p.id;
      write();
      return p;
    },

    save: function () { return write(); },

    /* ---- not losing the thing -------------------------------------- */

    /** How many lessons have been finished since the last backup. */
    unbacked: function () {
      var d = read(), done = 0;
      d.profiles.forEach(function (p) { done += (p.lessonNo || 0); });
      return Math.max(0, done - (d.prefs.backedUpAt || 0));
    },
    markBackedUp: function () {
      var d = read(), done = 0;
      d.profiles.forEach(function (p) { done += (p.lessonNo || 0); });
      d.prefs.backedUpAt = done;
      d.prefs.lastBackup = Date.now();
      write();
    },
    lastBackup: function () { return read().prefs.lastBackup || 0; },

    /**
     * Called once at boot, before the first screen is drawn.
     *
     * If localStorage came back empty but the IndexedDB mirror has
     * something, the browser dropped one and not the other — so restore.
     * Also asks for persistent storage, which on iOS is what stops a
     * home-screen app being swept up in a routine cleanup.
     */
    recover: function () {
      try {
        if (navigator.storage && navigator.storage.persist) {
          navigator.storage.persisted().then(function (already) {
            if (!already) navigator.storage.persist();
          }).catch(function () {});
        }
      } catch (e) {}
      var d = read();
      if (d.profiles.length) return Promise.resolve(false);
      return readMirror().then(function (snap) {
        if (!snap || !snap.json) return false;
        var parsed;
        try { parsed = JSON.parse(snap.json); } catch (e) { return false; }
        if (!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length) return false;
        mem = parsed;
        if (!mem.prefs) mem.prefs = blank().prefs;
        mem.profiles.forEach(function (q) { if (q && !q.world) q.world = 'oak'; });
        try { window.localStorage.setItem(KEY, snap.json); } catch (e) {}
        return true;
      });
    },

    remove: function (id) {
      var d = read();
      d.profiles = d.profiles.filter(function (p) { return p.id !== id; });
      if (d.activeId === id) d.activeId = d.profiles.length ? d.profiles[0].id : null;
      write();
    },

    /**
     * Fold a remote set of children into this device's set and save.
     *
     * The rule is "further along wins", measured in lessons finished,
     * because the case that actually happens is the same child used on two
     * iPads on different days. A tie goes to whichever copy knows about
     * more items, which is the better record of the same work.
     *
     * Nothing is ever deleted here. A child removed on one device comes
     * back from the other, which is the right way round to be wrong.
     */
    /**
     * Put this browser back to how it was before anybody used it:
     * readers, progress, the family code, the settings, the recorded
     * sounds, both copies. Nothing is kept and nothing is recoverable
     * from here, which is the whole point \u2014 the screen that calls this
     * says so twice before it does.
     *
     * The server row is deliberately left alone. It belongs to the other
     * iPads on that code, and wiping this one is not consent to wipe
     * theirs.
     */
    wipe: function () {
      try { window.localStorage.removeItem(KEY); } catch (e) {}
      mem = null;                      /* the in-memory copy goes too */
      var gone = [MDB, DB_NAME].map(function (name) {
        return new Promise(function (done) {
          try {
            var rq = window.indexedDB.deleteDatabase(name);
            rq.onsuccess = rq.onerror = rq.onblocked = function () { done(); };
          } catch (e) { done(); }
        });
      });
      return Promise.all(gone);
    },

    mergeProfiles: function (remote) {
      var d = read();
      if (!Array.isArray(remote)) return d.profiles;
      remote.forEach(function (r) {
        if (!r || !r.id || !r.name) return;
        if (!r.world) r.world = 'oak';
        var at = -1;
        d.profiles.forEach(function (q, i) { if (q.id === r.id) at = i; });

        /* The likeliest way to pair two iPads is to set both up first and
           think of syncing afterwards \u2014 which means "Chloe" was added
           twice and has two different ids. Left alone that shows the
           family two Chloes and no clue which is which.

           So: a local reader of the same name who has never finished a
           lesson is the same child, typed twice. Fold them together. The
           nothing-is-ever-deleted rule still holds for everything real,
           because a reader with no lessons has nothing to delete. */
        if (at < 0) {
          var empty = -1;
          d.profiles.forEach(function (q, i) {
            if (empty < 0 && !(q.lessonNo > 0) &&
                String(q.name).trim().toLowerCase() ===
                String(r.name).trim().toLowerCase()) empty = i;
          });
          if (empty >= 0) {
            var wasActive = d.activeId === d.profiles[empty].id;
            d.profiles[empty] = r;
            if (wasActive) d.activeId = r.id;
            return;
          }
          d.profiles.push(r);
          return;
        }
        var mine = d.profiles[at];
        var theirs = r;
        var a = mine.lessonNo || 0, b = theirs.lessonNo || 0;
        if (b > a) d.profiles[at] = theirs;
        else if (b === a) {
          var ka = Object.keys(mine.items || {}).length;
          var kb = Object.keys(theirs.items || {}).length;
          if (kb > ka) d.profiles[at] = theirs;
        }
      });
      if (!d.activeId && d.profiles.length) d.activeId = d.profiles[0].id;
      write();
      return d.profiles;
    },

    /* ---- export and import ----------------------------------------- */
    exportJSON: function () {
      var d = read();
      return JSON.stringify({
        app: 'reading-coach', version: 1,
        exported: new Date().toISOString(),
        profiles: d.profiles, prefs: d.prefs
      }, null, 2);
    },

    /** Merge an exported file in. Same child (same id) is replaced. */
    importJSON: function (text) {
      var data = JSON.parse(text);
      if (!data || data.app !== 'reading-coach' || !Array.isArray(data.profiles)) {
        throw new Error('That file is not a Reading Coach backup.');
      }
      var d = read(), added = 0, replaced = 0;
      data.profiles.forEach(function (p) {
        if (!p || !p.id || !p.name) return;
        var at = -1;
        d.profiles.forEach(function (q, i) { if (q.id === p.id) at = i; });
        if (!p.world) p.world = 'oak';
        if (at >= 0) { d.profiles[at] = p; replaced++; }
        else { d.profiles.push(p); added++; }
      });
      if (!d.activeId && d.profiles.length) d.activeId = d.profiles[0].id;
      write();
      return { added: added, replaced: replaced };
    }
  };

  /* ---- recorded sounds (IndexedDB) ---------------------------------- */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no indexeddb'));
      var rq = window.indexedDB.open(DB_NAME, 1);
      rq.onupgradeneeded = function () {
        if (!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE);
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
    return dbp;
  }

  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(STORE, mode), store = t.objectStore(STORE), out;
        out = fn(store);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }

  S.sounds = {
    put: function (id, blob) { return tx('readwrite', function (s) { return s.put(blob, id); }); },
    get: function (id) { return tx('readonly', function (s) { return s.get(id); }); },
    del: function (id) { return tx('readwrite', function (s) { return s.delete(id); }); },
    keys: function () {
      return tx('readonly', function (s) { return s.getAllKeys(); })
        .then(function (k) { return k || []; })
        .catch(function () { return []; });
    }
  };

  RC.store = S;
})(window.RC = window.RC || {});
