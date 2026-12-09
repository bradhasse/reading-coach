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
    return { profiles: [], activeId: null, prefs: { font: 'andika', evening: 'off', minutes: 12 } };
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
    try { window.localStorage.setItem(KEY, JSON.stringify(mem)); return true; }
    catch (e) {
      if (!warned) { console.warn('Reading Coach: cannot save progress', e); warned = true; }
      return false;
    }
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

    remove: function (id) {
      var d = read();
      d.profiles = d.profiles.filter(function (p) { return p.id !== id; });
      if (d.activeId === id) d.activeId = d.profiles.length ? d.profiles[0].id : null;
      write();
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
