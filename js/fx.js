/* fx.js — the celebration, and nothing else
 * ---------------------------------------------------------------------------
 * Where the motion in this app is allowed to be, and why.
 *
 * The research is not ambiguous, and it does not say "add delight". Mayer's
 * coherence principle finds that extraneous words, pictures and sounds during
 * instruction REDUCE learning, with the effect strongest for learners with the
 * least prior knowledge — which is exactly a three-year-old meeting a letter.
 * Takacs, Swart and Bus (2015), 43 studies and 2,147 children, split the
 * difference usefully: multimedia that depicts the content helped (g+ = .17
 * comprehension, .20 vocabulary), while interactive hotspots and games did not
 * help at all, and actively hurt the children who had least support at home.
 *
 * So the rule here is CONGRUENCE, not decoration:
 *
 *   1. Nothing moves while something is being taught. A letter on screen gets
 *      a still screen. This is the whole of the coherence principle and it is
 *      not negotiable for a cute animation.
 *   2. Motion is allowed to SHOW what happened. The creature crossing the
 *      screen at the end of a lesson is the lesson ending; the sticker landing
 *      on the shelf is the sticker being earned. Neither is ornament.
 *   3. Nothing is promised in advance. Expected, completion-contingent rewards
 *      are the ones that undermine the motivation they are meant to build
 *      (the overjustification effect); unexpected, process-focused ones
 *      largely do not. So: no streaks, no countdowns to a prize, no "two more
 *      and you get a badge".
 *   4. Sound at the end, never during. One short phrase, well under a second.
 *
 * All of it is switchable off, and all of it defers to prefers-reduced-motion.
 */
(function (RC) {
  'use strict';

  var reduce = false;
  try {
    reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { }

  function prefs() { return (RC.store && RC.store.prefs && RC.store.prefs()) || {}; }
  function motionOn() { return !reduce && prefs().celebrate !== 'off'; }
  function soundOn() { return prefs().sfx !== 'off'; }

  function layer() {
    var el = document.getElementById('fx');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fx';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    return el;
  }

  /* --- the creature crossing ----------------------------------------- *
   * It runs along the bottom, where the landscape is, and it runs the way
   * the map climbs: left to right, the direction of travel. */
  function runner(world, name) {
    if (!motionOn()) return;
    var art = RC.art;
    var who = name || (world && world.creatures && world.creatures[0]) ||
      (art.animals && art.animals[0]);
    if (!who) return;

    var el = document.createElement('div');
    el.className = 'fx-runner';
    el.innerHTML = '<span class="fx-hop">' + art.animal(who) + '</span>';
    layer().appendChild(el);
    el.addEventListener('animationend', function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  /* --- a few of whatever grows in this world ------------------------- */
  var MOTE = {
    oak: '<circle cx="7" cy="7" r="6"/>',
    blossom: '<circle cx="7" cy="7" r="6"/>',
    islands: '<circle cx="7" cy="7" r="5"/>',
    garden: '<circle cx="7" cy="7" r="6"/>'
  };

  function motes(world) {
    if (!motionOn()) return;
    var id = (world && world.id) || 'oak';
    var shape = MOTE[id] || MOTE.oak;
    var host = layer();
    for (var i = 0; i < 14; i++) {
      var m = document.createElement('div');
      m.className = 'fx-mote';
      m.style.left = (6 + Math.random() * 88) + 'vw';
      m.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's';
      m.style.animationDuration = (2.4 + Math.random() * 1.6).toFixed(2) + 's';
      m.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      m.innerHTML = '<svg viewBox="0 0 14 14" width="14" height="14" fill="currentColor">' +
        shape + '</svg>';
      host.appendChild(m);
      /* eslint-disable no-loop-func */
      m.addEventListener('animationend', function () {
        if (this.parentNode) this.parentNode.removeChild(this);
      });
    }
  }

  /* --- one short phrase, at the end only ----------------------------- *
   * Synthesised rather than a file: no download, no licence, and it can be
   * kept quiet and brief by construction. Rising thirds, because every
   * child on earth knows what that shape means. */
  function chime(levelled) {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var notes = levelled ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
      var t0 = ctx.currentTime + 0.02;
      notes.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        var at = t0 + i * 0.11;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.16, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, at + 0.42);
        o.connect(g); g.connect(ctx.destination);
        o.start(at); o.stop(at + 0.45);
      });
      setTimeout(function () { try { ctx.close(); } catch (e) { } }, 1600);
    } catch (e) { /* no audio here; the lesson is unaffected */ }
  }

  /** Everything, once, when a lesson has just been finished. */
  function celebrate(world, opts) {
    opts = opts || {};
    chime(!!opts.levelled);
    runner(world, opts.sticker);
    motes(world);
  }

  function clear() {
    var el = document.getElementById('fx');
    if (el) el.innerHTML = '';
  }

  RC.fx = {
    celebrate: celebrate, runner: runner, motes: motes, chime: chime,
    clear: clear, motionOn: motionOn, soundOn: soundOn, reduced: reduce
  };
})(window.RC = window.RC || {});
