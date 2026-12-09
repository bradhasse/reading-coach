/* Reading Coach — sound.
 *
 * Deliberately small. Speech synthesis is used for WHOLE WORDS only,
 * where it is fine, and for a two-note chime at the end of a lesson.
 *
 * It is never used for a single sound, and the app never plays one. No
 * voice can say a phoneme: ask any of them for "m" and you get "em";
 * ask for "mmm" and you get a hum with a vowel bolted on. A child who
 * hears "muh" learns to say "muh", and then "mat" comes out
 * "muh-a-tuh" and blending never clicks.
 *
 * Parents used to be able to record the sounds in their own voice. It
 * was removed: it asked for the microphone, stored audio nobody could
 * move between devices, and did nothing the adult was not already
 * doing out loud. The Sound guide now teaches the adult how to say each
 * sound instead, which is the thing that actually matters.
 */
(function (RC) {
  'use strict';

  var canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);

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
    canSpeak: canSpeak,
    speak: speak,
    chime: chime
  };
})(window.RC = window.RC || {});
