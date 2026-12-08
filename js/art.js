/* Reading Coach — the illustrated world.
 *
 * Everything in here is drawn with simple shapes on purpose: round heads,
 * dot eyes, two or three flat tones. It reads as hand-made rather than
 * clip-art, stays sharp at any size, and weighs almost nothing.
 *
 * None of it ever appears beside letters the child is decoding. See the note
 * at the top of css/app.css for why.
 */
(function (RC) {
  'use strict';

  function svg(inner, extra) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" ' +
      'aria-hidden="true" focusable="false"' + (extra || '') + '>' + inner + '</svg>';
  }
  /* two dot eyes with a catchlight, the thing that makes a face look alive */
  function eyes(x1, x2, y, r) {
    r = r || 4;
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#2B2521"/>' +
      '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#2B2521"/>' +
      '<circle cx="' + (x1 + r * 0.4) + '" cy="' + (y - r * 0.45) + '" r="' + (r * 0.3) + '" fill="#fff"/>' +
      '<circle cx="' + (x2 + r * 0.4) + '" cy="' + (y - r * 0.45) + '" r="' + (r * 0.3) + '" fill="#fff"/>';
  }
  function blush(x1, x2, y) {
    return '<ellipse cx="' + x1 + '" cy="' + y + '" rx="5" ry="3.4" fill="#E89A8E" opacity=".55"/>' +
      '<ellipse cx="' + x2 + '" cy="' + y + '" rx="5" ry="3.4" fill="#E89A8E" opacity=".55"/>';
  }
  function smile(d) { return '<path d="' + d + '" fill="none" stroke="#2B2521" stroke-width="2.4" stroke-linecap="round"/>'; }

  var A = {};

  A.rabbit = function () {
    return svg(
      '<ellipse cx="50" cy="74" rx="24" ry="20" fill="#D9CFC0"/>' +
      '<ellipse cx="38" cy="30" rx="7.5" ry="18" fill="#D9CFC0" transform="rotate(-11 38 30)"/>' +
      '<ellipse cx="62" cy="30" rx="7.5" ry="18" fill="#D9CFC0" transform="rotate(11 62 30)"/>' +
      '<ellipse cx="38" cy="32" rx="3.6" ry="12" fill="#F2C9CE" transform="rotate(-11 38 32)"/>' +
      '<ellipse cx="62" cy="32" rx="3.6" ry="12" fill="#F2C9CE" transform="rotate(11 62 32)"/>' +
      '<circle cx="50" cy="55" r="22" fill="#E8DFD2"/>' +
      '<circle cx="78" cy="80" r="8" fill="#F7F2EA"/>' +
      eyes(42, 58, 53) + blush(35, 65, 62) +
      '<path d="M50 60 l-3.2 -3.6 h6.4 z" fill="#C9808C"/>' + smile('M44 66 q6 5 12 0'));
  };

  A.fox = function () {
    return svg(
      '<path d="M50 88 q-30 -4 -32 -26 q14 10 22 2 q10 -8 20 0 q8 8 22 -2 q-2 22 -32 26 z" fill="#D9833F"/>' +
      '<path d="M22 44 l-4 -24 l20 10 z" fill="#D9833F"/><path d="M78 44 l4 -24 l-20 10 z" fill="#D9833F"/>' +
      '<path d="M24 40 l-2 -14 l12 6 z" fill="#3B2B26"/><path d="M76 40 l2 -14 l-12 6 z" fill="#3B2B26"/>' +
      '<path d="M50 30 q24 6 26 24 q-8 20 -26 26 q-18 -6 -26 -26 q2 -18 26 -24 z" fill="#E59A52"/>' +
      '<path d="M50 56 q12 2 13 14 q-6 8 -13 10 q-7 -2 -13 -10 q1 -12 13 -14 z" fill="#FBF4EA"/>' +
      eyes(40, 60, 52) +
      '<path d="M50 70 l-4 -4.5 h8 z" fill="#2B2521"/>' + smile('M44 76 q6 4 12 0'));
  };

  A.frog = function () {
    return svg(
      '<ellipse cx="50" cy="66" rx="30" ry="26" fill="#6FA861"/>' +
      '<ellipse cx="22" cy="86" rx="12" ry="7" fill="#5E9152"/><ellipse cx="78" cy="86" rx="12" ry="7" fill="#5E9152"/>' +
      '<circle cx="33" cy="36" r="14" fill="#7DB86D"/><circle cx="67" cy="36" r="14" fill="#7DB86D"/>' +
      '<circle cx="33" cy="36" r="9" fill="#FBF7EC"/><circle cx="67" cy="36" r="9" fill="#FBF7EC"/>' +
      eyes(33, 67, 37, 5) +
      '<ellipse cx="50" cy="72" rx="16" ry="9" fill="#8CC47A" opacity=".7"/>' +
      smile('M34 62 q16 14 32 0'));
  };

  A.hedgehog = function () {
    var sp = '';
    for (var i = 0; i < 9; i++) {
      var a = Math.PI * (0.08 + i * 0.105);
      var x = 52 - Math.cos(a) * 34, y = 64 - Math.sin(a) * 34;
      sp += '<path d="M' + (52 - Math.cos(a) * 24) + ' ' + (64 - Math.sin(a) * 24) +
        ' L' + x + ' ' + y + '" stroke="#6E5540" stroke-width="6" stroke-linecap="round"/>';
    }
    return svg(sp +
      '<ellipse cx="52" cy="66" rx="28" ry="24" fill="#8A6C50"/>' +
      '<path d="M24 64 q-14 2 -16 12 q8 8 20 2 z" fill="#E4D3BC"/>' +
      '<circle cx="12" cy="74" r="3.6" fill="#2B2521"/>' +
      '<circle cx="26" cy="66" r="4" fill="#2B2521"/><circle cx="27.6" cy="64.4" r="1.3" fill="#fff"/>' +
      '<ellipse cx="60" cy="88" rx="9" ry="5" fill="#E4D3BC"/>');
  };

  A.owl = function () {
    return svg(
      '<path d="M26 34 l-6 -16 l16 7 z" fill="#8A6B8E"/><path d="M74 34 l6 -16 l-16 7 z" fill="#8A6B8E"/>' +
      '<ellipse cx="50" cy="58" rx="30" ry="33" fill="#9A7A9E"/>' +
      '<ellipse cx="50" cy="66" rx="20" ry="24" fill="#C6AFC9"/>' +
      '<circle cx="37" cy="48" r="13" fill="#FBF7EC"/><circle cx="63" cy="48" r="13" fill="#FBF7EC"/>' +
      eyes(37, 63, 48, 6.5) +
      '<path d="M50 56 l-5 7 h10 z" fill="#E0A33C"/>' +
      '<path d="M22 60 q-6 18 6 26 q4 -14 2 -26 z" fill="#8A6B8E"/>' +
      '<path d="M78 60 q6 18 -6 26 q-4 -14 -2 -26 z" fill="#8A6B8E"/>' +
      '<path d="M42 90 l-3 6 M58 90 l3 6" stroke="#E0A33C" stroke-width="3.4" stroke-linecap="round"/>');
  };

  A.whale = function () {
    return svg(
      '<path d="M14 58 q10 -24 36 -24 q30 0 36 22 q-8 20 -36 20 q-22 0 -36 -18 z" fill="#5A86A8"/>' +
      '<path d="M86 56 q10 -14 14 -8 q-2 10 -6 16 q-6 -2 -8 -8 z" fill="#5A86A8"/>' +
      '<path d="M18 62 q14 14 34 14 q22 0 34 -12 q-10 14 -34 14 q-22 0 -34 -16 z" fill="#4A7291"/>' +
      '<path d="M26 66 q22 12 48 4 q-22 10 -48 -4 z" fill="#CFE2EC"/>' +
      '<circle cx="36" cy="50" r="4" fill="#2B2521"/><circle cx="37.4" cy="48.6" r="1.4" fill="#fff"/>' +
      '<path d="M52 34 q-2 -12 4 -16 M52 34 q4 -11 12 -12" stroke="#A8CBDD" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
      smile('M28 58 q6 5 12 1'));
  };

  A.bear = function () {
    return svg(
      '<circle cx="28" cy="30" r="11" fill="#8C6A52"/><circle cx="72" cy="30" r="11" fill="#8C6A52"/>' +
      '<circle cx="28" cy="30" r="5.5" fill="#C29B7E"/><circle cx="72" cy="30" r="5.5" fill="#C29B7E"/>' +
      '<ellipse cx="50" cy="56" rx="31" ry="29" fill="#9C7458"/>' +
      '<ellipse cx="50" cy="68" rx="18" ry="14" fill="#E0C6AC"/>' +
      eyes(40, 60, 50) +
      '<ellipse cx="50" cy="63" rx="5.5" ry="4" fill="#2B2521"/>' +
      smile('M43 72 q7 6 14 0') + blush(30, 70, 62) +
      '<ellipse cx="30" cy="90" rx="10" ry="6" fill="#8C6A52"/><ellipse cx="70" cy="90" rx="10" ry="6" fill="#8C6A52"/>');
  };

  A.deer = function () {
    return svg(
      '<path d="M34 26 q-4 -14 -12 -18 M34 26 q-10 -4 -16 -2 M66 26 q4 -14 12 -18 M66 26 q10 -4 16 -2" ' +
      'stroke="#A07B4E" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="28" cy="40" rx="8" ry="11" fill="#C79A66" transform="rotate(-18 28 40)"/>' +
      '<ellipse cx="72" cy="40" rx="8" ry="11" fill="#C79A66" transform="rotate(18 72 40)"/>' +
      '<ellipse cx="50" cy="60" rx="24" ry="28" fill="#D6AA78"/>' +
      '<ellipse cx="50" cy="74" rx="14" ry="13" fill="#F0DCC2"/>' +
      eyes(41, 59, 54) +
      '<ellipse cx="50" cy="70" rx="5" ry="3.6" fill="#2B2521"/>' + smile('M44 78 q6 5 12 0') +
      '<circle cx="36" cy="46" r="2.4" fill="#F0DCC2"/><circle cx="64" cy="46" r="2.4" fill="#F0DCC2"/>');
  };

  A.cat = function () {
    return svg(
      '<path d="M26 34 l-2 -20 l18 10 z" fill="#7E8794"/><path d="M74 34 l2 -20 l-18 10 z" fill="#7E8794"/>' +
      '<path d="M29 32 l-1 -12 l10 6 z" fill="#F2C9CE"/><path d="M71 32 l1 -12 l-10 6 z" fill="#F2C9CE"/>' +
      '<ellipse cx="50" cy="58" rx="29" ry="28" fill="#8E97A4"/>' +
      '<ellipse cx="50" cy="68" rx="15" ry="11" fill="#E6E9ED"/>' +
      eyes(40, 60, 52, 4.6) +
      '<path d="M50 64 l-3.4 -4 h6.8 z" fill="#C9808C"/>' + smile('M44 70 q6 5 12 0') +
      '<path d="M20 64 h12 M20 70 h12 M68 64 h12 M68 70 h12" stroke="#E6E9ED" stroke-width="2" stroke-linecap="round"/>');
  };

  A.duck = function () {
    return svg(
      '<ellipse cx="54" cy="66" rx="28" ry="22" fill="#E8C455"/>' +
      '<circle cx="34" cy="40" r="17" fill="#EFD070"/>' +
      '<path d="M18 42 q-12 2 -12 7 q4 5 14 3 z" fill="#E08A3C"/>' +
      '<circle cx="32" cy="36" r="4" fill="#2B2521"/><circle cx="33.4" cy="34.6" r="1.4" fill="#fff"/>' +
      '<path d="M58 60 q18 4 20 16 q-14 2 -22 -8 z" fill="#D9B245"/>' +
      '<path d="M44 86 l-3 7 M60 86 l3 7" stroke="#E08A3C" stroke-width="3.4" stroke-linecap="round"/>');
  };

  /* ---- worlds ------------------------------------------------------- */
  var WORLDS = {
    meadow:   { label: 'The Meadow',   animal: 'rabbit',   sky: ['#CDE8F0', '#EDF5E6'] },
    woodland: { label: 'The Woodland', animal: 'fox',      sky: ['#C6E3EA', '#F0EFDE'] },
    river:    { label: 'The River',    animal: 'frog',     sky: ['#BFE1E8', '#E4F1E4'] },
    forest:   { label: 'The Forest',   animal: 'hedgehog', sky: ['#C2DFD6', '#E9F0DD'] },
    mountain: { label: 'The Mountain', animal: 'owl',      sky: ['#CBDCEC', '#EAEDF2'] },
    coast:    { label: 'The Coast',    animal: 'whale',    sky: ['#BEE2EE', '#E8F2F1'] },
    night:    { label: 'The Night Sky', animal: 'bear',    sky: ['#2E3A52', '#5A6B7E'], dark: true }
  };

  /* The fixed backdrop: three layers of hills, and a few things on them. */
  function backdrop(worldName) {
    var w = WORLDS[worldName] || WORLDS.meadow;
    var extras = '';

    /* In the evening palette the whole page darkens, so the sky has to come
       from the theme tokens rather than from the world's own daylight pair.
       Hills and furniture already read from CSS variables. */
    var evening = typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-evening') === 'on';
    var skyTop = evening ? 'var(--sky-top)' : w.sky[0];
    var skyBot = evening ? 'var(--sky-bot)' : w.sky[1];

    var night = w.dark || evening;

    if (night) {
      for (var i = 0; i < 26; i++) {
        var sx = (i * 137) % 100, sy = (i * 61) % 46, r = 0.3 + (i % 3) * 0.22;
        extras += '<circle cx="' + sx + '" cy="' + sy + '" r="' + r + '" fill="#FFF8E0" opacity="' + (0.4 + (i % 4) * 0.15) + '"/>';
      }
      extras += '<circle cx="78" cy="20" r="7" fill="#FFF6DC" opacity=".92"/>' +
                '<circle cx="74.5" cy="17" r="6" fill="#4A5A72" opacity=".55"/>';
    } else {
      extras += '<circle cx="80" cy="17" r="6.5" fill="#FDE9A8" opacity=".85"/>';
      extras += '<ellipse cx="22" cy="18" rx="11" ry="4.6" fill="#fff" opacity=".6"/>' +
                '<ellipse cx="30" cy="15" rx="7" ry="3.6" fill="#fff" opacity=".5"/>' +
                '<ellipse cx="58" cy="11" rx="9" ry="3.8" fill="#fff" opacity=".42"/>';
    }

    /* trees on the near hill, for the wooded worlds */
    if (worldName === 'woodland' || worldName === 'forest' || worldName === 'night') {
      [8, 17, 84, 93].forEach(function (x, i) {
        var h = 11 + (i % 2) * 4;
        extras += '<path d="M' + x + ' 100 L' + x + ' ' + (100 - h) + '" stroke="#2F4034" stroke-width="1.6"/>' +
          '<path d="M' + (x - 5) + ' ' + (100 - h * 0.55) + ' L' + x + ' ' + (100 - h - 6) + ' L' + (x + 5) + ' ' + (100 - h * 0.55) + ' z" fill="#39543F"/>';
      });
    }
    if (worldName === 'mountain') {
      extras += '<path d="M0 74 L18 48 L30 62 L44 40 L62 74 z" fill="' + (night ? '#44525F' : '#8FA3B4') + '"/>' +
                '<path d="M44 40 L50 48 L38 48 z" fill="#F2F6F8"/>' +
                '<path d="M18 48 L23 55 L13 55 z" fill="#F2F6F8"/>';
    }
    if (worldName === 'coast') {
      extras += '<path d="M0 78 q25 -5 50 0 t50 0 V100 H0 z" fill="' + (night ? '#2E4752' : '#79AEC0') + '"/>' +
                '<path d="M0 84 q25 -4 50 0 t50 0 V100 H0 z" fill="' + (night ? '#3A5663' : '#95C4D1') + '" opacity=".8"/>';
    }

    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" ' +
      'aria-hidden="true" style="height:100%">' +
      '<rect width="100" height="100" fill="url(#sky)"/>' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + skyTop + '"/><stop offset="1" stop-color="' + skyBot + '"/>' +
      '</linearGradient></defs>' + extras +
      '<path d="M0 72 q18 -10 34 -2 q16 8 30 -2 q18 -12 36 -2 V100 H0 z" fill="var(--hill-far)" opacity=".85"/>' +
      '<path d="M0 82 q22 -9 42 -1 q20 8 34 -3 q14 -8 24 -2 V100 H0 z" fill="var(--hill-mid)" opacity=".9"/>' +
      '<path d="M0 92 q26 -7 48 -1 q24 6 52 -3 V100 H0 z" fill="var(--hill-near)"/>' +
      '</svg>';
  }

  /* ---- bits of furniture -------------------------------------------- */
  function star(filled) {
    var d = 'M50 8 L61 38 L94 38 L67 57 L77 90 L50 70 L23 90 L33 57 L6 38 L39 38 z';
    return svg('<path d="' + d + '" fill="' + (filled ? '#E0A33C' : 'none') +
      '" stroke="#C78A24" stroke-width="5" stroke-linejoin="round"/>');
  }

  function ring(pct, label, sub) {
    var r = 56, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return '<div class="ring"><svg viewBox="0 0 132 132" width="132" height="132">' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="rgba(87,64,131,.16)" stroke-width="12"/>' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="var(--plum)" stroke-width="12" ' +
      'stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg><span class="ring-label"><b>' + label + '</b><span>' + sub + '</span></span></div>';
  }

  RC.art = {
    animals: Object.keys(A),
    animal: function (name) { return (A[name] || A.rabbit)(); },
    worlds: WORLDS,
    world: function (n) { return WORLDS[n] || WORLDS.meadow; },
    backdrop: backdrop,
    star: star,
    ring: ring
  };
})(window.RC = window.RC || {});
