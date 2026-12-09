/* sync.js — the same child on two iPads
 * ---------------------------------------------------------------------------
 * There is no account and there is no login. A family code is generated on
 * one device and typed into the other, and that is the whole of it.
 *
 * The code is never sent anywhere. What goes to the server is:
 *
 *     id   = hex( SHA-256(code) )
 *     body = base64( iv || AES-GCM( PBKDF2(code, salt = id, 200k), json ) )
 *
 * So the server stores an opaque string under an opaque name. Somebody who
 * copies the entire database learns how many families there are and roughly
 * when each last finished a lesson. They do not learn a child's name, which
 * is the only even slightly personal thing this app holds.
 *
 * Everything here is best-effort. Every failure path ends in "carry on from
 * local storage", because a sync problem must never cost somebody a lesson.
 */
(function (RC) {
  'use strict';

  /* No I, O, 0 or 1: this gets read off one screen and typed into another,
     usually by an adult holding a small child. */
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* Five characters, 32 to choose from: about 33 million codes.
   *
   * Short enough to read off one screen and type into another without
   * writing it down wrong, which is the only test that matters here.
   * The length is set by collisions, not secrecy: two families landing
   * on the same code would see each other's children merge. Across a
   * hundred families that is better than one in seven at three
   * characters, about one in two hundred at four, and one in six and a
   * half thousand at five.
   *
   * It is still NOT a secret. The id is a plain hash of the code, so
   * anyone can list every code that exists and unscramble the few that
   * do.
   * That is a deliberate trade for something a four-year-old's parent can
   * type one-handed, and it is exactly why this app holds a first name and
   * a level number and nothing else. The UI says so in those words.
   *
   * Codes made before this was shortened were twelve characters, so those
   * are still accepted \u2014 nobody has to re-pair their iPads. */
  var LEN = 5;
  var MAX_LEN = 12;
  var ITERATIONS = 200000;

  /* A server is already running, so nobody else has to set one up. A family
     needs a code and nothing else: no account, no address, no Vercel, no
     Supabase. Families cannot see each other — the id and the key both come
     from the code, so two families are two unrelated rows.

     Anyone forking this can point Settings at their own server instead, and
     anyone who would rather not use mine can clear the address. */
  var DEFAULT_URL = 'https://reading-coach-server-vercel.vercel.app/api/sync';

  var store = RC.store;
  var keyCache = { code: null, key: null };

  function subtle() {
    return (window.crypto && window.crypto.subtle) || null;
  }
  /** WebCrypto needs https (or localhost). Say so rather than failing oddly. */
  function available() {
    return !!(subtle() && window.TextEncoder && window.fetch);
  }

  /* ---- the code ----------------------------------------------------- */

  function newCode() {
    var out = '', i;
    var bytes = new Uint8Array(LEN);
    window.crypto.getRandomValues(bytes);
    for (i = 0; i < LEN; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
    return out;
  }

  /** Accept whatever shape it was typed in: spaces, dashes, lower case. */
  function tidy(code) {
    return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, MAX_LEN);
  }
  function pretty(code) {
    var c = tidy(code);
    /* Only long ones need breaking up; a four-character code reads fine. */
    return c.length === 12 ? c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8) : c;
  }
  function valid(code) {
    var c = tidy(code);
    if (c.length !== LEN && c.length !== 12) return false;
    for (var i = 0; i < c.length; i++) if (ALPHABET.indexOf(c[i]) === -1) return false;
    return true;
  }

  /* ---- bytes and base64 ---------------------------------------------- */

  function utf8(s) { return new TextEncoder().encode(s); }

  function hex(buf) {
    var b = new Uint8Array(buf), out = '', i;
    for (i = 0; i < b.length; i++) out += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return out;
  }

  /* chunked: String.fromCharCode.apply dies on a big enough array, and a
     family a year in is tens of kilobytes */
  function b64(buf) {
    var b = new Uint8Array(buf), s = '', i, CH = 0x8000;
    for (i = 0; i < b.length; i += CH) {
      s += String.fromCharCode.apply(null, b.subarray(i, i + CH));
    }
    return window.btoa(s);
  }
  function unb64(str) {
    var s = window.atob(str), b = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }

  /* ---- id and key ----------------------------------------------------- */

  function idFor(code) {
    return subtle().digest('SHA-256', utf8(tidy(code))).then(hex);
  }

  function keyFor(code) {
    var c = tidy(code);
    if (keyCache.code === c && keyCache.key) return Promise.resolve(keyCache.key);
    return idFor(c).then(function (id) {
      return subtle().importKey('raw', utf8(c), 'PBKDF2', false, ['deriveKey'])
        .then(function (base) {
          return subtle().deriveKey(
            { name: 'PBKDF2', salt: utf8(id), iterations: ITERATIONS, hash: 'SHA-256' },
            base,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
          );
        });
    }).then(function (key) {
      keyCache = { code: c, key: key };   // derivation is slow on an iPad; do it once
      return key;
    });
  }

  function encrypt(code, text) {
    var iv = window.crypto.getRandomValues(new Uint8Array(12));
    return keyFor(code).then(function (key) {
      return subtle().encrypt({ name: 'AES-GCM', iv: iv }, key, utf8(text));
    }).then(function (ct) {
      var out = new Uint8Array(12 + ct.byteLength);
      out.set(iv, 0);
      out.set(new Uint8Array(ct), 12);
      return b64(out.buffer);
    });
  }

  function decrypt(code, packed) {
    var all = unb64(packed);
    var iv = all.subarray(0, 12), ct = all.subarray(12);
    return keyFor(code).then(function (key) {
      return subtle().decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
    }).then(function (buf) {
      return new TextDecoder().decode(buf);
    });
  }

  /* ---- where it goes --------------------------------------------------- */

  function prefs() { return store.prefs(); }
  function base() {
    var u = prefs().syncUrl;
    /* undefined means "never touched it" and takes the default; an empty
       string means somebody deliberately cleared it, which is a choice. */
    if (u === undefined || u === null) u = DEFAULT_URL;
    return String(u).trim().replace(/\/+$/, '');
  }
  function code() { return prefs().syncCode || ''; }
  function on() { return !!(base() && valid(code()) && available()); }

  /* The Cloudflare Worker answers at /<id>; the Vercel function at
     /api/sync?id=<id>. Both are just "a URL that does GET and PUT", so we
     work out which from the URL the parent pasted and support either. */
  function endpoint(id) {
    var b = base();
    return /\/api\/sync$/.test(b) ? b + '?id=' + id : b + '/' + id;
  }

  function pull() {
    return idFor(code()).then(function (id) {
      return window.fetch(endpoint(id), { method: 'GET', mode: 'cors' });
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (row) {
      if (!row || !row.body) return null;
      return decrypt(code(), row.body).then(function (text) {
        var data = JSON.parse(text);
        data.updated = row.updated || 0;
        return data;
      }, function () {
        /* Right address, unreadable contents. A wrong code produces a
           different id and so finds nothing at all, which means this is
           corruption rather than a typo \u2014 but say it in words either way. */
        throw new Error('unreadable');
      });
    });
  }

  function push(payload) {
    return encrypt(code(), JSON.stringify(payload)).then(function (body) {
      return idFor(code()).then(function (id) {
        return window.fetch(endpoint(id), {
          method: 'PUT', mode: 'cors',
          headers: { 'Content-Type': 'text/plain' },
          body: body
        });
      });
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    });
  }

  /* ---- the actual sync -------------------------------------------------
   *
   * Pull, merge, push. Merging is per child and the rule is "whoever has
   * done more lessons is further along", which is true for the only case
   * that really happens: the same child used on two iPads on different
   * days. Two devices used the same day converge on the busier one rather
   * than one silently erasing the other.
   *
   * Only children are synced. Font, evening mode, sound and the chosen
   * world stay device settings, because an iPad at bedtime wants different
   * ones from an iPad at the kitchen table. */
  function sync() {
    if (!on()) return Promise.resolve({ ok: false, reason: 'off' });
    return pull().then(function (remote) {
      var found = (remote && remote.profiles && remote.profiles.length) || 0;
      var merged = store.mergeProfiles(remote && remote.profiles);
      /* Nothing there and nothing here: do not create an empty row. A
         database full of blanks is how you lose track of which codes are
         real. */
      if (!found && !merged.length) return { ok: true, count: 0, found: 0 };
      return push({ profiles: merged, savedAt: Date.now() }).then(function () {
        store.setPref('syncedAt', Date.now());
        return { ok: true, count: merged.length, found: found };
      });
    }).catch(function (e) {
      return { ok: false, reason: (e && e.message) || 'failed' };
    });
  }

  RC.sync = {
    DEFAULT_URL: DEFAULT_URL,
    available: available, on: on, valid: valid, tidy: tidy, pretty: pretty,
    newCode: newCode, sync: sync, pull: pull, push: push,
    idFor: idFor, encrypt: encrypt, decrypt: decrypt
  };
})(window.RC = window.RC || {});
