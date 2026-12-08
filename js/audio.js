/* Reading Coach — sound.
 *
 * Why a parent records the sounds instead of the computer saying them:
 * speech synthesis cannot say a phoneme. Ask any voice for "m" and it says
 * "em"; ask for "mmm" and you get a hum with a vowel bolted on. A child who
 * hears "muh" learns to say "muh", and then "mat" comes out "muh-a-tuh" and
 * blending never clicks. One minute of a parent recording their own voice
 * beats every synthetic option.
 *
 * Speech synthesis is used for WHOLE WORDS only, where it is fine.
 *
 * Recording needs microphone access, which a browser only grants on a real
 * site (or a local file). Inside the sandboxed share link it is blocked, so
 * everything here is feature-detected and the app simply hides what it cannot
 * do — the adult is saying the sounds out loud either way.
 */
(function (RC) {
  'use strict';

  var urls = {};     // graphemeId -> object URL
  var have = {};     // graphemeId -> true
  var rec = null;

  var canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
    window.MediaRecorder);
  var canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);

  function refresh() {
    return RC.store.sounds.keys().then(function (keys) {
      have = {};
      keys.forEach(function (k) { have[k] = true; });
      return have;
    });
  }

  function hasSound(id) { return !!have[id]; }

  function play(id) {
    if (!have[id]) return Promise.resolve(false);
    var go = function (url) {
      var a = new Audio(url);
      a.play().catch(function () { });
      return true;
    };
    if (urls[id]) return Promise.resolve(go(urls[id]));
    return RC.store.sounds.get(id).then(function (blob) {
      if (!blob) return false;
      urls[id] = URL.createObjectURL(blob);
      return go(urls[id]);
    }).catch(function () { return false; });
  }

  function start() {
    if (!canRecord) return Promise.reject(new Error('This browser will not let the page use the microphone.'));
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [];
      var mime = ['audio/webm', 'audio/mp4', 'audio/ogg'].filter(function (m) {
        return window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m);
      })[0];
      var mr = new window.MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.start();
      rec = {
        stop: function () {
          return new Promise(function (res) {
            mr.onstop = function () {
              stream.getTracks().forEach(function (t) { t.stop(); });
              res(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
            };
            mr.stop();
          });
        },
        cancel: function () {
          try { mr.stop(); } catch (e) { }
          stream.getTracks().forEach(function (t) { t.stop(); });
        }
      };
      return rec;
    });
  }

  function save(id, blob) {
    return RC.store.sounds.put(id, blob).then(function () {
      have[id] = true;
      if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; }
      return true;
    });
  }

  function remove(id) {
    return RC.store.sounds.del(id).then(function () {
      delete have[id];
      if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; }
    });
  }

  /** Whole words only. Never a single sound. */
  function speak(text) {
    if (!canSpeak) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.rate = 0.82;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  /* a short warm chime for a correct answer — made with the Web Audio API so
     it ships no files and never needs a network */
  var ctx = null;
  function chime(up) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var notes = up ? [523.25, 659.25, 783.99] : [392, 349.23];
      notes.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        var t = ctx.currentTime + i * 0.085;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.32);
      });
    } catch (e) { /* sound is a nicety, never a requirement */ }
  }

  RC.audio = {
    canRecord: canRecord, canSpeak: canSpeak,
    refresh: refresh, hasSound: hasSound, play: play,
    start: start, save: save, remove: remove,
    speak: speak, chime: chime,
    current: function () { return rec; }
  };
})(window.RC = window.RC || {});
