/* Reading Coach — the worlds.
 *
 * A world is what the fifteen levels are a journey THROUGH. It owns three
 * things: a palette, a backdrop, and the shape of the path its fifteen stops
 * sit on. Everything else in the app reads from it, so swapping worlds swaps
 * the whole feel without touching a screen.
 *
 * Each world exports:
 *   vars      the CSS custom properties, as an object
 *   nodes()   fifteen {x, y} points on a 100 x 170 portrait map
 *   sky()     what is behind the path
 *   deco()    what is in front of it but behind the nodes
 *   rider()   the thing that sits on the child's current stop
 *   stops     fifteen short place names, bottom of the journey first
 *
 * The map is drawn by map() at the bottom, which is shared by all of them.
 */
(function (RC) {
  'use strict';

  var W = {};
  var TAU = Math.PI * 2;

  /* ---- helpers -------------------------------------------------------- */

  function grad(id, a, b, horiz) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' +
      (horiz ? 1 : 0) + '" y2="' + (horiz ? 0 : 1) + '">' +
      '<stop offset="0" stop-color="' + a + '"/>' +
      '<stop offset="1" stop-color="' + b + '"/></linearGradient>';
  }

  /* a smooth path through points, as a catmull-rom-ish bezier */
  function through(pts) {
    if (!pts.length) return '';
    var d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ',' +
        c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ',' +
        p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
    }
    return d;
  }

  function stars(n, seed, fill, maxY) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var x = (i * seed) % 100, y = (i * 61) % (maxY || 60), r = .4 + (i % 3) * .3;
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill +
        '" opacity="' + (.3 + (i % 4) * .17) + '"/>';
    }
    return s;
  }

  /* a soft round canopy blob */
  function blob(cx, cy, r, fill, op) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill +
      '" opacity="' + (op == null ? 1 : op) + '"/>';
  }

  /* =================================================================== *
   * 1. THE GREAT TREE — the neutral one. An oak, climbed root to crown.  *
   * =================================================================== */
  W.oak = {
    id: 'oak',
    name: 'The Great Tree',
    who: 'The neutral one',
    blurb: 'An oak, climbed from the roots to the highest branch. Fifteen branches, ' +
      'and somebody living on each one. The whole climb fits on one screen, so a child can ' +
      'always see how far they have come and exactly what is next.',
    swatch: ['#4E7A3A', '#8FB356', '#C8A24A', '#6B4A2E', '#FFFDF4'],
    stops: ['The Roots', 'The Beetle Hollow', 'The Mouse Door', 'First Branch',
      'The Mossy Fork', 'The Squirrel Larder', 'The Woodpecker Tree', 'The Big Bend',
      'The Rope Bridge', 'The Owl Hollow', 'The Lantern Branch', 'The Leafy Deck',
      'The Crow Nest', 'The Top Branch', 'Above the Leaves'],
    vars: {
      title: '#22301A', titleSoft: '#5A6B4E', card: '#FFFDF4', paper: '#FFFDF4',
      edge: '#E3D9BE', ink: '#232A1B', letters: '#1E2417',
      adult: '#1C6B5E', child: '#AF5311', accent: '#C8A24A', accentInk: '#241A06',
      good: '#3E7F43', goodInk: '#fff',
      skyTop: '#9FC7D6', skyBot: '#DCE9C6',
      path: '#6B4A2E', pathDone: '#C8A24A', node: '#FFFDF4', locked: '#AFC2A0'
    },
    nodes: function () {
      var out = [];
      for (var i = 0; i < 15; i++) {
        var t = i / 14;
        var amp = 13 + 9 * Math.sin(t * Math.PI);
        out.push({ x: 50 + (i % 2 ? 1 : -1) * amp, y: 160 - t * 148 });
      }
      return out;
    },
    sky: function () {
      var s = '<defs>' + grad('oaksky', '#9FC7D6', '#DCE9C6') + '</defs>' +
        '<rect width="100" height="170" fill="url(#oaksky)"/>';
      /* canopy, massed behind everything */
      [[30, 34, 22], [68, 28, 20], [50, 18, 18], [22, 56, 16], [78, 54, 17],
       [44, 46, 19], [62, 62, 14]].forEach(function (c) {
        s += blob(c[0], c[1], c[2], '#6E9B46', .5);
      });
      [[34, 40, 15], [64, 36, 14], [50, 26, 13], [26, 58, 11], [74, 58, 12]].forEach(function (c) {
        s += blob(c[0], c[1], c[2], '#8FB356', .55);
      });
      return s;
    },
    deco: function (nodes) {
      /* trunk, then a branch out to each stop */
      var s = '<path d="M50 170 C47 140, 53 110, 50 80 C48 56, 52 34, 50 10" ' +
        'stroke="#6B4A2E" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M50 170 C44 156, 30 152, 22 154" stroke="#6B4A2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M50 170 C57 157, 71 153, 80 156" stroke="#6B4A2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
      nodes.forEach(function (n) {
        s += '<path d="M50 ' + (n.y + 3).toFixed(1) + ' Q' + ((50 + n.x) / 2).toFixed(1) +
          ' ' + (n.y + 2).toFixed(1) + ' ' + n.x.toFixed(1) + ' ' + n.y.toFixed(1) +
          '" stroke="#6B4A2E" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      });
      /* a few leaves in front */
      [[20, 44], [80, 38], [30, 96], [72, 104], [40, 140], [64, 18]].forEach(function (p, i) {
        s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5.5" ry="2.6" fill="#4E7A3A" ' +
          'opacity=".65" transform="rotate(' + (i * 37 % 90 - 45) + ' ' + p[0] + ' ' + p[1] + ')"/>';
      });
      return s;
    },
    rider: function (x, y) {   /* a squirrel */
      return '<g transform="translate(' + x + ',' + (y - 9) + ') scale(.95)">' +
        '<path d="M3 2 C8 1, 9 -5, 5 -8 C9 -7, 11 -1, 7 3z" fill="#B2672E"/>' +
        '<ellipse cx="0" cy="1" rx="3.6" ry="3" fill="#C2762F"/>' +
        '<circle cx="-2.6" cy="-2.2" r="2.6" fill="#C2762F"/>' +
        '<circle cx="-3.9" cy="-4.3" r="1.1" fill="#C2762F"/>' +
        '<circle cx="-3.4" cy="-2.5" r=".5" fill="#2A1A0C"/></g>';
    }
  };

  /* =================================================================== *
   * 2. THE BLOSSOM TREE — the pink-and-purple one.                       *
   * =================================================================== */
  W.blossom = {
    id: 'blossom',
    name: 'The Blossom Tree',
    who: 'The pink-and-purple one',
    blurb: 'The same climb, but a cherry tree at dusk. Petals coming down, lanterns ' +
      'on the branches, a lilac sky going to rose. Pink and purple because the tree is, ' +
      'not because somebody decided a girl needed them.',
    swatch: ['#E88AB4', '#F6B8D0', '#7C5A9E', '#4A3461', '#FFFBF8'],
    stops: ['The Roots', 'The Petal Drift', 'The Low Branch', 'The Lantern Fork',
      'The Nest', 'The Blossom Arch', 'The Quiet Bough', 'The Ribbon Branch',
      'The Firefly Hollow', 'The Songbird Perch', 'The Pink Deck', 'The Swing',
      'The Little Door', 'The Top Branch', 'Above the Blossom'],
    vars: {
      title: '#FFF0F6', titleSoft: '#D9B9D2', card: '#FFFBF8', paper: '#FFFBF8',
      edge: '#F0D9E6', ink: '#2E1F38', letters: '#2A1A33',
      adult: '#6B3E8F', child: '#C0356F', accent: '#E8679E', accentInk: '#fff',
      good: '#2F8E72', goodInk: '#fff',
      skyTop: '#7C5A9E', skyBot: '#FBC9D8',
      path: '#6E4A7A', pathDone: '#E8679E', node: '#FFFBF8', locked: '#C9A8CE'
    },
    nodes: W.oak.nodes,
    sky: function () {
      var s = '<defs>' + grad('blsky', '#5B3E80', '#FBC9D8') + '</defs>' +
        '<rect width="100" height="170" fill="url(#blsky)"/>' +
        stars(18, 97, '#FFF3C4', 70);
      s += '<circle cx="76" cy="22" r="7" fill="#FFF2DC" opacity=".9"/>' +
        '<circle cx="73" cy="19.5" r="6" fill="#6B4A8E" opacity=".55"/>';
      [[30, 36, 23], [68, 30, 21], [50, 20, 18], [22, 58, 17], [78, 56, 18],
       [44, 48, 20], [62, 66, 15]].forEach(function (c) {
        s += blob(c[0], c[1], c[2], '#C4578E', .42);
      });
      [[34, 42, 16], [64, 38, 15], [50, 28, 13], [26, 60, 12], [74, 60, 13],
       [46, 54, 14]].forEach(function (c) {
        s += blob(c[0], c[1], c[2], '#F6B8D0', .55);
      });
      return s;
    },
    deco: function (nodes) {
      var s = '<path d="M50 170 C47 140, 53 110, 50 80 C48 56, 52 34, 50 10" ' +
        'stroke="#5A3F63" stroke-width="7" fill="none" stroke-linecap="round"/>';
      nodes.forEach(function (n) {
        s += '<path d="M50 ' + (n.y + 3).toFixed(1) + ' Q' + ((50 + n.x) / 2).toFixed(1) +
          ' ' + (n.y + 2).toFixed(1) + ' ' + n.x.toFixed(1) + ' ' + n.y.toFixed(1) +
          '" stroke="#5A3F63" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      });
      /* falling petals */
      for (var i = 0; i < 22; i++) {
        var x = (i * 53) % 100, y = (i * 71) % 165;
        s += '<ellipse cx="' + x + '" cy="' + y + '" rx="1.5" ry=".9" fill="#FFD6E6" ' +
          'opacity="' + (.5 + (i % 3) * .17) + '" transform="rotate(' + (i * 41 % 120) +
          ' ' + x + ' ' + y + ')"/>';
      }
      /* lanterns on a few branches */
      [[28, 112], [72, 86], [34, 60], [68, 132]].forEach(function (p) {
        s += '<line x1="' + p[0] + '" y1="' + (p[1] - 5) + '" x2="' + p[0] + '" y2="' + (p[1] - 2) +
          '" stroke="#5A3F63" stroke-width=".7"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#FFE9A8"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.6" fill="#FFE9A8" opacity=".22"/>';
      });
      return s;
    },
    rider: function (x, y) {   /* a songbird */
      return '<g transform="translate(' + x + ',' + (y - 9) + ')">' +
        '<ellipse cx="0" cy="0" rx="4" ry="3.2" fill="#F283B4"/>' +
        '<circle cx="-3" cy="-2.4" r="2.4" fill="#F9A6C9"/>' +
        '<path d="M1 -1 C5 -3, 7 1, 3 2z" fill="#D9558F"/>' +
        '<path d="M-5.4 -2.2 l-2 .8 l2 .8z" fill="#E8A33C"/>' +
        '<circle cx="-3.6" cy="-2.8" r=".5" fill="#2A1428"/></g>';
    }
  };

  /* =================================================================== *
   * 3. THE LONG RIVER — a boat, a spring in the hills, the sea.          *
   * =================================================================== */
  W.river = {
    id: 'river',
    name: 'The Long River',
    who: 'The adventure one',
    blurb: 'An expedition up the river, from the open sea to the spring it starts from. ' +
      'Fifteen bends, every one of them somewhere new — harbour, marsh, rapids, the ' +
      'waterfall to get past — and snow on the peaks at the top.',
    swatch: ['#1D6E7A', '#3FA3A8', '#E2702F', '#2E4A3C', '#FFFCF2'],
    stops: ['The Open Sea', 'The River Mouth', 'The Harbour', 'The Mill',
      'The Heron Marsh', 'The Wide Water', 'The Old Bridge', 'The Otter Bank',
      'The Reed Bend', 'The Rapids', 'The Plunge Pool', 'The Waterfall',
      'The Stepping Stones', 'The Trickle', 'The Spring'],
    swatchNote: 'teal and ember',
    vars: {
      title: '#0F2630', titleSoft: '#4E6B74', card: '#FFFCF2', paper: '#FFFCF2',
      edge: '#DCE5D4', ink: '#102028', letters: '#0E1C24',
      adult: '#115E6B', child: '#C0491A', accent: '#E2702F', accentInk: '#fff',
      good: '#2C7F5E', goodInk: '#fff',
      skyTop: '#BCE0E8', skyBot: '#EDF2DC',
      path: '#3FA3A8', pathDone: '#E2702F', node: '#FFFCF2', locked: '#9FBFB4'
    },
    /* Hand-placed rather than generated: a sine wave either bunches the first
       bends together or flattens the middle, and a river wants even spacing with
       a proper swing to it. Listed from the spring down, then reversed, because
       every world in the app climbs: stop one at the bottom of the map, stop
       fifteen at the top. So the journey runs UP the river, sea to source. */
    nodes: function () {
      return [[74, 18], [66, 28], [71, 39], [63, 49], [50, 56], [36, 61], [27, 71],
              [32, 82], [45, 88], [57, 95], [62, 106], [54, 117], [40, 125],
              [34, 137], [46, 151]]
        .map(function (p) { return { x: p[0], y: p[1] }; }).reverse();
    },
    sky: function () {
      var s = '<defs>' + grad('rvsky', '#BCE0E8', '#EDF2DC') + '</defs>' +
        '<rect width="100" height="170" fill="url(#rvsky)"/>';
      /* hills at the top, land getting flatter going down, sea at the bottom */
      s += '<path d="M0 34 L18 10 L30 22 L44 4 L62 34 z" fill="#8CA3AE"/>' +
        '<path d="M44 4 L50 12 L38 12 z" fill="#F4F8F9"/>' +
        '<path d="M0 30 q24 -8 48 -2 q26 5 52 -4 V60 H0z" fill="#6E9668" opacity=".85"/>' +
        '<path d="M0 50 q28 -7 54 -1 q24 5 46 -4 V110 H0z" fill="#5C8A5A" opacity=".8"/>' +
        '<path d="M0 100 q30 -6 58 -1 q22 4 42 -3 V150 H0z" fill="#79A86B" opacity=".75"/>' +
        '<path d="M0 144 q25 -5 50 0 t50 0 V170 H0z" fill="#2E7A86"/>' +
        '<path d="M0 152 q25 -4 50 0 t50 0 V170 H0z" fill="#1D6E7A"/>';
      return s;
    },
    deco: function (nodes) {
      /* the river itself: a fat soft band under the trail */
      var d = through(nodes);
      var s = '<path d="' + d + '" stroke="#2E7A86" stroke-width="11" fill="none" ' +
        'stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>' +
        '<path d="' + d + '" stroke="#5EC2C8" stroke-width="7.5" fill="none" ' +
        'stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>';
      /* trees along the banks */
      [[14, 64], [86, 78], [20, 104], [82, 118], [12, 40], [88, 46]].forEach(function (p, i) {
        var h = 8 + (i % 2) * 3;
        s += '<path d="M' + p[0] + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] - h) + '" ' +
          'stroke="#2E4A3C" stroke-width="1.4"/>' +
          '<path d="M' + (p[0] - 4.5) + ' ' + (p[1] - h * .5) + ' L' + p[0] + ' ' + (p[1] - h - 5) +
          ' L' + (p[0] + 4.5) + ' ' + (p[1] - h * .5) + 'z" fill="#356B4A"/>';
      });
      /* the waterfall sits where the land steepens, not at a stop index */
      s += '<rect x="59" y="49" width="8" height="12" fill="#CFEFF2" opacity=".75" rx="2"/>' +
        '<ellipse cx="63" cy="62" rx="5.5" ry="2" fill="#CFEFF2" opacity=".55"/>';
      /* a whale at the sea */
      s += '<g opacity=".92"><ellipse cx="76" cy="150" rx="10" ry="3.8" fill="#17525E"/>' +
        '<path d="M86 150 l5.5 -4.5 v9z" fill="#17525E"/>' +
        '<path d="M69 146.5 q2.5 -5.5 5.5 -1" stroke="#CFEFF2" stroke-width="1.1" fill="none"/>' +
        '<circle cx="70" cy="149.4" r=".8" fill="#CFEFF2"/></g>';
      return s;
    },
    rider: function (x, y) {   /* a little boat, clear of the stop marker */
      return '<g transform="translate(' + (x + 9) + ',' + (y - 4) + ')">' +
        '<path d="M-5.5 2 q5.5 3.4 11 0 l-1.6 2.6 q-3.9 1.8 -7.8 0z" fill="#C0491A"/>' +
        '<path d="M-5.5 2 h11 l-1.4 2 h-8.2z" fill="#E2702F"/>' +
        '<line x1="0" y1="2" x2="0" y2="-7" stroke="#6B4A2E" stroke-width="1.1"/>' +
        '<path d="M.8 -6.6 L5.4 -1.2 H.8z" fill="#FFFCF2"/>' +
        '<path d="M-.8 -5.4 L-4.4 -1.2 H-.8z" fill="#FFE3C4"/></g>';
    }
  };

  /* =================================================================== *
   * 4. THE BALLOON — rising from the village into the first stars.       *
   * =================================================================== */
  W.balloon = {
    id: 'balloon',
    name: 'The Balloon',
    who: 'The beautiful one',
    blurb: 'Up from the village at dusk. Rooftops, then fields, then hills, then into ' +
      'the clouds, then above them, then the first stars. Each level is higher than the ' +
      'last, and the view keeps opening out.',
    swatch: ['#E4738E', '#F2A65A', '#6B5A9E', '#2E2550', '#FFFBF4'],
    stops: ['The Field', 'Over the Rooftops', 'The Church Tower', 'Over the Orchard',
      'The Hedgerows', 'The Low Hills', 'The Kite Line', 'The Swifts',
      'The First Cloud', 'Inside the Cloud', 'Above the Cloud', 'The Long Light',
      'The Cold Air', 'The First Star', 'Among the Stars'],
    vars: {
      title: '#FFF1E6', titleSoft: '#D3BCC9', card: '#FFFBF4', paper: '#FFFBF4',
      edge: '#EEDDCB', ink: '#2A2038', letters: '#241B30',
      adult: '#3F5C9E', child: '#C25034', accent: '#F2A65A', accentInk: '#36200A',
      good: '#3C8A6E', goodInk: '#fff',
      skyTop: '#3A2F62', skyBot: '#F6B48A',
      path: '#8E7AB8', pathDone: '#F2A65A', node: '#FFFBF4', locked: '#A99BC4'
    },
    nodes: function () {
      var out = [];
      for (var i = 0; i < 15; i++) {
        var t = i / 14;
        out.push({ x: 50 + 24 * Math.sin(t * TAU * 1.35), y: 158 - t * 146 });
      }
      return out;
    },
    sky: function () {
      var s = '<defs>' + grad('blnsky', '#2E2550', '#F6B48A') + '</defs>' +
        '<rect width="100" height="170" fill="url(#blnsky)"/>' +
        stars(26, 137, '#FFF6D8', 80);
      s += '<circle cx="24" cy="18" r="5.5" fill="#FFF3D0" opacity=".9"/>';
      /* cloud bank through the middle */
      [[28, 70, 17], [52, 64, 20], [76, 72, 16], [40, 78, 15], [66, 80, 14]].forEach(function (c) {
        s += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + (c[2] * .45) +
          '" fill="#E8D3E0" opacity=".5"/>';
      });
      /* the ground, far below */
      s += '<path d="M0 150 q24 -7 48 -2 q26 5 52 -4 V170 H0z" fill="#6B5A7E" opacity=".85"/>' +
        '<path d="M0 158 q28 -5 54 -1 q24 4 46 -3 V170 H0z" fill="#4A3E5E"/>';
      /* village rooftops */
      [[16, 158], [26, 160], [38, 157], [70, 159], [82, 157]].forEach(function (p) {
        s += '<path d="M' + (p[0] - 3.4) + ' ' + p[1] + ' l3.4 -3.4 l3.4 3.4z" fill="#362C48"/>' +
          '<circle cx="' + p[0] + '" cy="' + (p[1] + 1.6) + '" r=".9" fill="#FFD98A" opacity=".9"/>';
      });
      return s;
    },
    deco: function (nodes) {
      /* a dotted rising trail, plus birds at the low stops */
      var s = '';
      [[18, 128], [26, 124], [78, 112], [84, 116]].forEach(function (p) {
        s += '<path d="M' + p[0] + ' ' + p[1] + ' q2 -2 4 0 q2 -2 4 0" stroke="#FFF1E6" ' +
          'stroke-width=".8" fill="none" opacity=".7"/>';
      });
      return s;
    },
    rider: function (x, y) {   /* the balloon itself */
      return '<g transform="translate(' + x + ',' + (y - 13) + ')">' +
        '<path d="M0 -9 C6 -9, 8 -3, 5.6 2 C4 5, 1.6 6.4, 0 6.4 C-1.6 6.4, -4 5, -5.6 2 ' +
        'C-8 -3, -6 -9, 0 -9z" fill="#E4738E"/>' +
        '<path d="M0 -9 C2.6 -9, 3.4 -3, 2.2 2 C1.6 5, .6 6.4, 0 6.4z" fill="#F2A65A"/>' +
        '<path d="M0 -9 C-2.6 -9, -3.4 -3, -2.2 2 C-1.6 5, -.6 6.4, 0 6.4z" fill="#FFE3C4" opacity=".75"/>' +
        '<line x1="-2.4" y1="6.2" x2="-1.6" y2="9" stroke="#6B4A2E" stroke-width=".6"/>' +
        '<line x1="2.4" y1="6.2" x2="1.6" y2="9" stroke="#6B4A2E" stroke-width=".6"/>' +
        '<rect x="-2.2" y="8.8" width="4.4" height="3.2" rx=".8" fill="#9A6B3E"/></g>';
    }
  };

  /* =================================================================== *
   * 5. THE BURROW AND THE HILL — underground, then up and out.           *
   * =================================================================== */
  W.burrow = {
    id: 'burrow',
    name: 'The Burrow and the Hill',
    who: 'The cosy one',
    blurb: 'Starts down in the rabbit burrow, in the warm dark, and winds up through ' +
      'the soil, out into the grass, and all the way to the tree at the top of the hill. ' +
      'The first levels are small and safe. The last one is the whole sky.',
    swatch: ['#8A5A3C', '#C98B5E', '#5F8F4E', '#A8D0E6', '#FFFCF0'],
    stops: ['The Sleeping Burrow', 'The Food Store', 'The Round Room', 'The Long Tunnel',
      'The Root Door', 'The Side Passage', 'The Daylight Crack', 'Out in the Grass',
      'The Clover Patch', 'The Stone Wall', 'The Gate', 'The Sheep Field',
      'The Steep Bit', 'The Last Gate', 'The Tree on Top'],
    vars: {
      title: '#2A1F16', titleSoft: '#7A6450', card: '#FFFCF0', paper: '#FFFCF0',
      edge: '#E8DAC2', ink: '#2A1F16', letters: '#241A12',
      adult: '#1F6060', child: '#B05218', accent: '#8A5A3C', accentInk: '#FFF6E6',
      good: '#4A7F3E', goodInk: '#fff',
      skyTop: '#A8D0E6', skyBot: '#DCEDD2',
      path: '#C98B5E', pathDone: '#E8A05E', node: '#FFFCF0', locked: '#C4B49C'
    },
    nodes: function () {
      var out = [];
      for (var i = 0; i < 15; i++) {
        var t = i / 14;
        /* tight meander underground, opening out above ground */
        var amp = t < .47 ? 15 : 24;
        out.push({ x: 50 + amp * Math.sin(t * TAU * 1.5 + 1), y: 160 - t * 148 });
      }
      return out;
    },
    sky: function () {
      var s = '<defs>' + grad('busky', '#A8D0E6', '#DCEDD2') + '</defs>' +
        '<rect width="100" height="170" fill="url(#busky)"/>';
      s += '<circle cx="76" cy="20" r="7" fill="#FFECA8" opacity=".9"/>';
      /* hill, rising to the left; ground line at y=88 */
      s += '<path d="M0 104 q26 -20 52 -14 q26 5 48 -8 V170 H0z" fill="#6FA355"/>' +
        '<path d="M0 112 q30 -16 58 -10 q22 4 42 -6 V170 H0z" fill="#5F8F4E"/>';
      /* soil below */
      s += '<path d="M0 120 q30 -12 58 -7 q22 3 42 -5 V170 H0z" fill="#9A6A46"/>' +
        '<path d="M0 128 q30 -10 58 -5 q22 3 42 -5 V170 H0z" fill="#8A5A3C"/>';
      /* the tree on top */
      s += '<path d="M86 86 L86 72" stroke="#6B4A2E" stroke-width="2.2"/>' +
        blob(86, 66, 8, '#4E7A3A') + blob(81, 70, 5.5, '#5F8F4E') + blob(91, 70, 5, '#5F8F4E');
      /* little stones and roots underground */
      for (var i = 0; i < 12; i++) {
        var x = (i * 71) % 100, y = 132 + (i * 29) % 34;
        s += '<ellipse cx="' + x + '" cy="' + y + '" rx="2" ry="1.2" fill="#6E452C" opacity=".5"/>';
      }
      return s;
    },
    deco: function (nodes) {
      /* the tunnel: a wide soft band for the underground half */
      var under = nodes.slice(0, 8);
      var s = '<path d="' + through(under) + '" stroke="#6E452C" stroke-width="12" ' +
        'fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
        '<path d="' + through(under) + '" stroke="#C98B5E" stroke-width="8" ' +
        'fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>';
      /* grass tufts along the upper path */
      nodes.slice(8).forEach(function (n, i) {
        s += '<path d="M' + (n.x - 7) + ' ' + (n.y + 5) + ' l1.4 -3 M' + (n.x - 5) + ' ' +
          (n.y + 5) + ' l.6 -3.4 M' + (n.x - 3) + ' ' + (n.y + 5) + ' l-.8 -3" ' +
          'stroke="#4E7A3A" stroke-width=".8" opacity=".8"/>';
      });
      return s;
    },
    rider: function (x, y) {   /* the bunny */
      return '<g transform="translate(' + x + ',' + (y - 9) + ')">' +
        '<ellipse cx="0" cy="1" rx="4" ry="3.2" fill="#D8C8B4"/>' +
        '<circle cx="-.6" cy="-2.2" r="2.8" fill="#E4D6C4"/>' +
        '<ellipse cx="-2" cy="-5.6" rx="1" ry="2.8" fill="#E4D6C4"/>' +
        '<ellipse cx=".8" cy="-5.8" rx="1" ry="3" fill="#E4D6C4"/>' +
        '<ellipse cx="-2" cy="-5.6" rx=".4" ry="1.6" fill="#F2B8C4"/>' +
        '<ellipse cx=".8" cy="-5.8" rx=".4" ry="1.7" fill="#F2B8C4"/>' +
        '<circle cx="-1.9" cy="-2.4" r=".5" fill="#2A1A14"/>' +
        '<circle cx=".7" cy="-2.4" r=".5" fill="#2A1A14"/>' +
        '<circle cx="3.6" cy="1.4" r="1.6" fill="#F2EAE0"/></g>';
    }
  };

  /* =================================================================== *
   * 6. THE ISLANDS — a boat between fifteen islands. The most game-like. *
   * =================================================================== */
  W.islands = {
    id: 'islands',
    name: 'The Islands',
    who: 'The map one',
    blurb: 'Fifteen islands and a dotted route between them, which is exactly how the ' +
      'maps in proper games work — and there is a reason that design is forty years old. ' +
      'One island, one animal, one colour. A lighthouse at the end.',
    swatch: ['#2A9FB5', '#7FD4D4', '#E8C47A', '#E2703F', '#FFFCF2'],
    stops: ['Home Beach', 'Shell Island', 'Crab Rock', 'Palm Island',
      'The Sandbar', 'Turtle Bay', 'The Little Cove', 'Gull Rock',
      'The Reef', 'Dolphin Water', 'The Long Island', 'The Blue Lagoon',
      'Storm Rock', 'Whale Water', 'The Lighthouse'],
    vars: {
      title: '#0C2630', titleSoft: '#43707C', card: '#FFFCF2', paper: '#FFFCF2',
      edge: '#E4DCC4', ink: '#0E2630', letters: '#0C222C',
      adult: '#10697E', child: '#C04C1E', accent: '#E2703F', accentInk: '#fff',
      good: '#2B8A72', goodInk: '#fff',
      skyTop: '#9FDCE4', skyBot: '#D8F0EC',
      path: '#FFFCF2', pathDone: '#E2703F', node: '#E8C47A', locked: '#A8CFD4'
    },
    nodes: function () {
      var out = [];
      for (var i = 0; i < 15; i++) {
        var t = i / 14;
        out.push({
          x: 50 + 31 * Math.sin(t * TAU * 1.6 + .3) * (.75 + .25 * Math.cos(t * 9)),
          y: 158 - t * 146
        });
      }
      return out;
    },
    sky: function () {
      var s = '<defs>' + grad('issky', '#2A9FB5', '#7FD4D4') + '</defs>' +
        '<rect width="100" height="170" fill="url(#issky)"/>';
      for (var i = 0; i < 26; i++) {
        var x = (i * 43) % 100, y = (i * 67) % 170;
        s += '<path d="M' + x + ' ' + y + ' q3 -2 6 0" stroke="#C6EFF0" stroke-width=".7" ' +
          'fill="none" opacity=".45"/>';
      }
      return s;
    },
    deco: function (nodes) {
      /* an island under each stop */
      var s = '';
      nodes.forEach(function (n, i) {
        var r = 7.5 + (i % 3) * 1.6;
        s += '<ellipse cx="' + n.x.toFixed(1) + '" cy="' + (n.y + 4.4).toFixed(1) +
          '" rx="' + r + '" ry="' + (r * .42) + '" fill="#1E7F94" opacity=".35"/>' +
          '<ellipse cx="' + n.x.toFixed(1) + '" cy="' + (n.y + 3.4).toFixed(1) +
          '" rx="' + (r * .92) + '" ry="' + (r * .38) + '" fill="#E8C47A"/>';
        if (i % 3 === 1) {
          s += '<path d="M' + (n.x + r * .45) + ' ' + (n.y + 2.4) + ' l-.6 -5" stroke="#6B4A2E" stroke-width=".9"/>' +
            '<ellipse cx="' + (n.x + r * .4) + '" cy="' + (n.y - 3.4) + '" rx="3.4" ry="1.4" fill="#3E9668"/>';
        }
      });
      /* the lighthouse on the last island */
      var last = nodes[14];
      s += '<rect x="' + (last.x + 4) + '" y="' + (last.y - 9) + '" width="3" height="11" rx="1" fill="#FFFCF2"/>' +
        '<rect x="' + (last.x + 4) + '" y="' + (last.y - 5) + '" width="3" height="3" fill="#E2703F"/>' +
        '<circle cx="' + (last.x + 5.5) + '" cy="' + (last.y - 10) + '" r="1.6" fill="#FFE9A8"/>';
      return s;
    },
    rider: W.river ? null : null   /* set below, reuses the boat */
  };
  W.islands.rider = function (x, y) { return W.river.rider(x, y); };

  /* =================================================================== *
   * 7. THE GARDEN — a seed planted on day one, grown for a year.               *
   * =================================================================== */
  W.garden = {
    id: 'garden',
    name: 'The Garden',
    who: 'The quiet one',
    blurb: 'A seed goes in on lesson one and grows. Seed, shoot, first leaf, bud, ' +
      'flower, and a garden filling up with bees and butterflies behind it. The metaphor ' +
      'for what is actually happening is exact — and the growth is visibly caused by the child.',
    swatch: ['#4E8A3E', '#9ECE62', '#E8A33C', '#D4608E', '#FFFDF2'],
    stops: ['The Seed', 'The First Root', 'The Shoot', 'Out of the Soil',
      'The First Leaf', 'The Second Leaf', 'The Tall Stem', 'The Side Shoot',
      'The Bud', 'The Green Bud', 'The First Petal', 'Half Open',
      'The Full Flower', 'The Bees Come', 'The Whole Garden'],
    vars: {
      title: '#1E3318', titleSoft: '#5A7452', card: '#FFFDF2', paper: '#FFFDF2',
      edge: '#E2E4C8', ink: '#1E2A16', letters: '#1A2414',
      adult: '#1C6B6B', child: '#B04E14', accent: '#D4608E', accentInk: '#fff',
      good: '#4E8A3E', goodInk: '#fff',
      skyTop: '#BEE4F0', skyBot: '#F2F6DC',
      path: '#6FA350', pathDone: '#D4608E', node: '#FFFDF2', locked: '#BACFA8'
    },
    nodes: function () {
      var out = [];
      for (var i = 0; i < 15; i++) {
        var t = i / 14;
        /* a gentle serpentine, not an alternating zigzag: a stem bends, it does not fold */
        out.push({ x: 50 + 11 * Math.sin(t * Math.PI * 2.6 + .4), y: 160 - t * 146 });
      }
      return out;
    },
    sky: function () {
      var s = '<defs>' + grad('gdsky', '#BEE4F0', '#F2F6DC') + '</defs>' +
        '<rect width="100" height="170" fill="url(#gdsky)"/>' +
        '<circle cx="78" cy="18" r="7" fill="#FFECA8" opacity=".85"/>';
      /* soil at the bottom */
      s += '<path d="M0 136 q25 -4 50 -1 q25 3 50 -2 V170 H0z" fill="#7A5A3E"/>' +
        '<path d="M0 142 q25 -3 50 0 q25 2 50 -2 V170 H0z" fill="#6A4C34"/>';
      /* other flowers behind */
      [[14, 118, '#D4608E'], [88, 110, '#E8A33C'], [24, 126, '#9B6FC4'], [78, 124, '#F2C2D4']].forEach(function (f) {
        s += '<line x1="' + f[0] + '" y1="136" x2="' + f[0] + '" y2="' + f[1] + '" stroke="#6FA350" stroke-width="1.2"/>' +
          '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="3.2" fill="' + f[2] + '" opacity=".75"/>';
      });
      return s;
    },
    deco: function (nodes) {
      /* the stem threads through every stop; leaves at the alternating ones */
      var s = '<path d="' + through(nodes) + '" stroke="#4E8A3E" stroke-width="3.4" ' +
        'fill="none" stroke-linecap="round"/>';
      nodes.forEach(function (n, i) {
        if (i < 3 || i > 12) return;
        var dir = i % 2 ? 1 : -1;
        s += '<path d="M' + n.x + ' ' + n.y + ' q' + (dir * 9) + ' -5 ' + (dir * 13) + ' 2 q' +
          (dir * -7) + ' 3 ' + (dir * -13) + ' -2z" fill="#9ECE62" opacity=".9"/>';
      });
      /* the flower at the top */
      var top = nodes[14];
      for (var a = 0; a < 8; a++) {
        var ang = a / 8 * TAU;
        s += '<ellipse cx="' + (top.x + Math.cos(ang) * 6).toFixed(1) + '" cy="' +
          (top.y + Math.sin(ang) * 6).toFixed(1) + '" rx="3.6" ry="2.2" fill="#E07EA4" ' +
          'transform="rotate(' + (ang / TAU * 360) + ' ' + (top.x + Math.cos(ang) * 6).toFixed(1) +
          ' ' + (top.y + Math.sin(ang) * 6).toFixed(1) + ')"/>';
      }
      return s;
    },
    rider: function (x, y) {   /* a bee */
      return '<g transform="translate(' + x + ',' + (y - 10) + ')">' +
        '<ellipse cx="0" cy="0" rx="3.4" ry="2.6" fill="#E8B23C"/>' +
        '<path d="M-1.2 -2.4 v5 M1 -2.5 v5" stroke="#3A2A12" stroke-width="1"/>' +
        '<ellipse cx="-1" cy="-3.4" rx="2.6" ry="1.4" fill="#FFFDF2" opacity=".8" transform="rotate(-24 -1 -3.4)"/>' +
        '<ellipse cx="1.6" cy="-3.4" rx="2.6" ry="1.4" fill="#FFFDF2" opacity=".8" transform="rotate(20 1.6 -3.4)"/>' +
        '<circle cx="-3" cy="-.4" r="1.4" fill="#3A2A12"/></g>';
    }
  };

  /* =================================================================== *
   * What a world needs beyond its map.                                   *
   *                                                                      *
   * Three things the app asks for once a world is actually worn rather    *
   * than previewed: the hills behind every screen, the creatures that     *
   * arrive as stickers, and whatever sits on the horizon. They live here  *
   * in one table rather than inside each world so the offered worlds can  *
   * be compared down a column — and so a fifth world is a short addition  *
   * rather than a hunt through four hundred lines.                        *
   *                                                                      *
   * hills are far, middle, near. The near one is the ground the child's   *
   * eye rests on, so it is always the most saturated of the three.        *
   *                                                                      *
   * sky is painted behind the hills; ground stands on the near ridge, in  *
   * front of them. Getting that the wrong way round hides every tree.     *
   * =================================================================== */
  var PAGE = {

    oak: {
      hills: ['#A6C78B', '#7FAC63', '#5B8A45'],
      sky: sunAndClouds,
      ground: function () {
        var s = '';
        [6, 15, 86, 95].forEach(function (x, i) {
          var base = 95, h = 13 + (i % 2) * 4;
          s += '<path d="M' + x + ' ' + base + ' V' + (base - h) + '" stroke="#4A3620" stroke-width="1.2"/>' +
            blob(x, base - h - 2.5, 4.6, '#3F6B2E', .98) +
            blob(x - 3.2, base - h + 1.4, 3.6, '#4E7A3A', .98) +
            blob(x + 3.2, base - h + 2, 3.2, '#6E9B46', .98);
        });
        return s;
      }
    },

    blossom: {
      hills: ['#8B6AA6', '#654478', '#46305C'],
      sky: function () {
        var s = stars(22, 97, '#FFF3C4', 58) +
          '<circle cx="79" cy="18" r="6.4" fill="#FFF2DC" opacity=".92"/>' +
          '<circle cx="76" cy="15.4" r="5.4" fill="#A17FBB" opacity=".45"/>';
        /* petals on their way down, which is the whole feeling of this one */
        [[12, 30], [26, 52], [41, 24], [57, 44], [71, 33], [88, 56], [34, 66], [64, 62]]
          .forEach(function (pt, i) {
            s += '<ellipse cx="' + pt[0] + '" cy="' + pt[1] + '" rx="1.9" ry="1.1" fill="#FBC9D8" ' +
              'opacity="' + (.5 + (i % 3) * .16) + '" transform="rotate(' + (i * 37 % 90 - 45) +
              ' ' + pt[0] + ' ' + pt[1] + ')"/>';
          });
        return s;
      },
      ground: function () {
        /* paper lanterns hung along the near ridge */
        var s = '';
        [7, 18, 82, 93].forEach(function (x, i) {
          var y = 87 + (i % 2) * 2.5;
          s += '<path d="M' + x + ' ' + (y - 8) + ' V' + (y - 3.4) + '" stroke="#2E2142" stroke-width=".7"/>' +
            '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="7.5" fill="#FFD9A8" opacity=".14"/>' +
            '<ellipse cx="' + x + '" cy="' + y + '" rx="2.3" ry="2.9" fill="#FFD9A8" opacity=".96"/>';
        });
        return s;
      }
    },

    islands: {
      /* the three layers are open water, nearer water, then the sand
         underfoot — a coast read as hills, which is what it is */
      hills: ['#7FD4D4', '#49B5BE', '#E8C47A'],
      sky: sunAndClouds,
      ground: function () {
        /* a sail out on the water, and a palm at each end of the sand */
        /* kept off the centre line, where the buttons sit on every screen */
        var s = '<path d="M27 80 V72 l5 8 z" fill="#FFFCF2" opacity=".96"/>' +
          '<path d="M25.4 80.4 h8 l-1.4 1.5 h-5.2 z" fill="#C04C1E" opacity=".92"/>';
        [9, 92].forEach(function (x, i) {
          var base = 96, h = 13 + i * 2, lean = i ? 1.4 : -1.4;
          s += '<path d="M' + x + ' ' + base + ' q' + lean + ' -' + (h / 2) + ' ' +
            (lean * 0.8) + ' -' + h + '" stroke="#8A6A3C" stroke-width="1.3" fill="none"/>';
          var tx = x + lean * 0.8, ty = base - h;
          for (var a = 0; a < 5; a++) {
            var ang = Math.PI + (a / 4) * Math.PI;
            s += '<path d="M' + tx.toFixed(1) + ' ' + ty + ' q' + (Math.cos(ang) * 3.4).toFixed(1) +
              ' ' + (Math.sin(ang) * 2.2 - 1.6).toFixed(1) + ' ' + (Math.cos(ang) * 6.4).toFixed(1) +
              ' ' + (Math.sin(ang) * 1.4 + 1.2).toFixed(1) +
              '" stroke="#2E8F72" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
          }
        });
        return s;
      }
    },

    garden: {
      hills: ['#9ECE62', '#79B04E', '#4E8A3E'],
      sky: function () {
        return sunAndClouds() +
          '<g transform="translate(68,52)">' +
          '<ellipse cx="-2" cy="0" rx="2.6" ry="1.8" fill="#E8A33C" opacity=".9" transform="rotate(-24 -2 0)"/>' +
          '<ellipse cx="2" cy="0" rx="2.6" ry="1.8" fill="#D4608E" opacity=".9" transform="rotate(24 2 0)"/>' +
          '<path d="M0 -1.6 V1.6" stroke="#3A2A12" stroke-width=".8"/></g>';
      },
      ground: function () {
        var s = '';
        [5, 12, 20, 80, 88, 96].forEach(function (x, i) {
          var base = 96, h = 8 + (i % 3) * 2.5, col = ['#D4608E', '#E8A33C', '#FFF4E2'][i % 3];
          s += '<path d="M' + x + ' ' + base + ' V' + (base - h) + '" stroke="#3C6B30" stroke-width=".9"/>' +
            '<path d="M' + x + ' ' + (base - h * .55) + ' q-3 -1.4 -4 1" stroke="#3C6B30" stroke-width=".8" fill="none"/>' +
            '<circle cx="' + x + '" cy="' + (base - h) + '" r="2" fill="' + col + '"/>' +
            '<circle cx="' + x + '" cy="' + (base - h) + '" r=".75" fill="#E8A33C"/>';
        });
        return s;
      }
    }
  };

  /* The sticker creatures, in the order they arrive. A child meets the one
     that belongs to where they are, so the shelf fills up as a cast rather
     than as a random drawer of animals. */
  var CREATURES = {
    oak:     ['hedgehog', 'owl', 'fox', 'deer', 'bear', 'rabbit', 'cat', 'frog', 'duck', 'whale'],
    blossom: ['rabbit', 'deer', 'duck', 'cat', 'owl', 'frog', 'fox', 'hedgehog', 'bear', 'whale'],
    islands: ['whale', 'duck', 'frog', 'cat', 'fox', 'owl', 'deer', 'rabbit', 'hedgehog', 'bear'],
    garden:  ['frog', 'hedgehog', 'rabbit', 'duck', 'cat', 'deer', 'owl', 'fox', 'bear', 'whale']
  };

  function sunAndClouds() {
    return '<circle cx="80" cy="17" r="6.5" fill="#FDE9A8" opacity=".85"/>' +
      '<ellipse cx="22" cy="18" rx="11" ry="4.6" fill="#fff" opacity=".6"/>' +
      '<ellipse cx="30" cy="15" rx="7" ry="3.6" fill="#fff" opacity=".5"/>' +
      '<ellipse cx="58" cy="11" rx="9" ry="3.8" fill="#fff" opacity=".42"/>';
  }

  Object.keys(PAGE).forEach(function (k) {
    W[k].hills = PAGE[k].hills;
    W[k].pageSky = PAGE[k].sky;
    W[k].pageGround = PAGE[k].ground;
    W[k].creatures = CREATURES[k];
  });

  /* =================================================================== *
   * The page backdrop: the same world, behind every screen.              *
   *                                                                      *
   * Three hill silhouettes and a sky, which is all it can be — anything   *
   * busier competes with the letters, and the research this app is built  *
   * on is unambiguous about what happens then. The detail goes on the     *
   * near ridge, below where any card sits.                               *
   *                                                                      *
   * In the evening palette the page darkens, so the colours come from the *
   * theme tokens instead of from the world's own daylight pair.           *
   * =================================================================== */
  function backdrop(world) {
    var evening = typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-evening') === 'on';
    var v = world.vars;
    var skyTop = evening ? 'var(--sky-top)' : v.skyTop;
    var skyBot = evening ? 'var(--sky-bot)' : v.skyBot;
    var h = evening
      ? ['var(--hill-far)', 'var(--hill-mid)', 'var(--hill-near)']
      : (world.hills || ['#A6C78B', '#7FAC63', '#5B8A45']);

    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" ' +
      'xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="height:100%">' +
      '<defs>' + grad('pagesky', skyTop, skyBot) + '</defs>' +
      '<rect width="100" height="100" fill="url(#pagesky)"/>' +
      (evening ? stars(24, 137, '#FFF8E0', 46) +
        '<circle cx="78" cy="20" r="7" fill="#FFF6DC" opacity=".9"/>' +
        '<circle cx="74.5" cy="17" r="6" fill="#4A5A72" opacity=".55"/>'
        : (world.pageSky ? world.pageSky() : sunAndClouds())) +
      '<path d="M0 72 q18 -10 34 -2 q16 8 30 -2 q18 -12 36 -2 V100 H0 z" fill="' + h[0] + '" opacity=".85"/>' +
      '<path d="M0 82 q22 -9 42 -1 q20 8 34 -3 q14 -8 24 -2 V100 H0 z" fill="' + h[1] + '" opacity=".9"/>' +
      '<path d="M0 92 q26 -7 48 -1 q24 6 52 -3 V100 H0 z" fill="' + h[2] + '"/>' +
      (evening || !world.pageGround ? '' : world.pageGround()) +
      '</svg>';
  }

  /* =================================================================== *
   * The shared map renderer.                                             *
   * =================================================================== */
  function map(world, level) {
    var n = world.nodes(), v = world.vars;
    var evening = typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-evening') === 'on';
    var done = n.slice(0, Math.max(0, level - 1));
    var trail = through(n);
    var doneTrail = done.length > 1 ? through(done.concat([n[level - 1]])) : '';

    var s = '<svg viewBox="0 0 100 170" xmlns="http://www.w3.org/2000/svg" ' +
      'style="width:100%;height:100%;display:block">';
    s += world.sky();
    s += world.deco(n);

    /* the route, where the world has not drawn one of its own */
    if (world.id !== 'oak' && world.id !== 'blossom' && world.id !== 'garden') {
      s += '<path d="' + trail + '" stroke="' + v.path + '" stroke-width="1.6" fill="none" ' +
        'stroke-linecap="round" stroke-dasharray="3 3.4" opacity=".85"/>';
      if (doneTrail) {
        s += '<path d="' + doneTrail + '" stroke="' + v.pathDone + '" stroke-width="2.2" ' +
          'fill="none" stroke-linecap="round" opacity=".95"/>';
      }
    }

    /* the stops */
    n.forEach(function (p, i) {
      var num = i + 1;
      if (num < level) {
        s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.4" fill="' +
          v.pathDone + '"/>' +
          '<path d="M' + (p.x - 1.9).toFixed(1) + ' ' + p.y.toFixed(1) + ' l1.4 1.5 l2.5 -2.9" ' +
          'stroke="' + v.node + '" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      } else if (num === level) {
        s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="8" fill="' +
          v.accent + '" opacity=".25"/>' +
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="5.4" fill="' +
          v.node + '" stroke="' + v.accent + '" stroke-width="1.8"/>' +
          '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + 1.9).toFixed(1) + '" text-anchor="middle" ' +
          'font-size="5" font-weight="800" fill="' + v.ink + '" ' +
          'font-family="Nunito, system-ui, sans-serif">' + num + '</text>';
      } else {
        s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3" fill="' +
          v.locked + '" opacity=".75"/>';
      }
    });

    /* the traveller, on the current stop */
    var here = n[level - 1];
    if (here && world.rider) s += world.rider(here.x, here.y);

    /* Dusk, in the evening palette: the same journey, lit for bedtime. */
    if (evening) s += '<rect width="100" height="170" fill="#141A22" opacity=".55"/>';

    return s + '</svg>';
  }

  /* `all` is every world that was drawn, and the gallery in docs/ shows them
     all. `offered` is the four the app actually puts in front of a parent:
     the three asked for, plus the Garden. Four is already a lot of choosing
     to do before a first lesson; the rest stay in the file, one line from
     being offered again. */
  RC.worlds = {
    all: ['oak', 'blossom', 'river', 'balloon', 'burrow', 'islands', 'garden'].map(function (k) { return W[k]; }),
    offered: ['blossom', 'islands', 'oak', 'garden'].map(function (k) { return W[k]; }),
    get: function (id) { return W[id] || W.oak; },
    map: map,
    backdrop: backdrop
  };
})(window.RC = window.RC || {});
