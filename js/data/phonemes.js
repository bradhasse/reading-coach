/* Reading Coach — the sound (grapheme) table.
 *
 * This is the single source of truth for WHAT is taught and IN WHAT ORDER.
 * Everything else — lessons, word choice, review scheduling — is derived.
 *
 * Order within Levels 1-2 follows Carnine's Direct Instruction sequence,
 * which deliberately separates look-alike and sound-alike letters (b/d, e/i,
 * m/n) and front-loads high-frequency letters. Levels 3-15 follow the standard
 * structured-literacy progression (digraphs -> blends -> silent e -> endings
 * and syllables -> r-controlled -> vowel teams -> diphthongs -> affixes),
 * which is the same road UFLI Foundations, Reading Horizons and Wilson take.
 * Finishing it means a child can decode essentially any regular English word,
 * which is what "reading at a 2nd-grade level" actually consists of.
 *
 * Fields:
 *   id         unique key. Letters, except where one spelling has two sounds
 *              (th/th2, oo/oo2, ow/ow2, s/s_z, y/y_i/y_e, c/c_s, g/g_j).
 *   display    what the child sees on the sound card.
 *   say        how the ADULT should pronounce it, written for a human.
 *   stretch    what it looks like held out during blending.
 *   continuous true if it can be held without distortion ("mmmm"). We blend
 *              with these first; stop sounds need different handling.
 *   how        mouth/voice instruction for the adult.
 *   watch      the mistake adults actually make with this sound.
 *   level      which level introduces it.
 */
(function (RC) {
  'use strict';

  var G = [];
  function add(level, id, display, say, opts) {
    opts = opts || {};
    G.push({
      level: level, id: id, display: display, say: say,
      stretch: opts.stretch || say,
      continuous: !!opts.cont, stop: !!opts.stop, vowel: !!opts.vowel,
      team: display.length > 1,
      how: opts.how || '', watch: opts.watch || '', examples: opts.examples || '',
      letters: opts.letters || display.replace('…', '')
    });
  }

  /* ===== LEVEL 1 — first sounds, and blending them ===================== */
  add(1, 'a', 'a', 'aaa', { cont: true, vowel: true, stretch: 'aaa',
    how: 'Open your mouth wide, like the doctor is looking at your throat. "aaa" as in <b>at</b>.',
    watch: 'Not "ay", not "uh". Short and open.', examples: 'at, cat, map' });
  add(1, 'm', 'm', 'mmm', { cont: true, stretch: 'mmm',
    how: 'Lips together and hum. Hold it as long as you like: "mmmmm".',
    watch: 'Never "muh". No "uh" on the end — this is the single most important habit in the whole programme.', examples: 'mom, am, him' });
  add(1, 't', 't', 't', { stop: true,
    how: 'Tongue tip just behind your top teeth, then one tiny puff of air: "t".',
    watch: 'A stop sound. Say it <b>once, quickly</b> — "t", not "tuh", not "t-t-t".', examples: 'top, sat, it' });
  add(1, 's', 's', 'sss', { cont: true, stretch: 'sss',
    how: 'Teeth almost closed, hiss like a snake: "ssssss".',
    watch: 'Not "suh". Hold the hiss.', examples: 'sun, bus, sit' });
  add(1, 'i', 'i', 'iii', { cont: true, vowel: true, stretch: 'iii',
    how: 'Short and relaxed, "iii" as in <b>it</b>. Mouth barely open.',
    watch: 'Do not let it slide into "eee" (as in eat). Keep it short and lazy.', examples: 'it, sit, pig' });
  add(1, 'f', 'f', 'fff', { cont: true, stretch: 'fff',
    how: 'Top teeth resting on your bottom lip, and blow: "fffff".',
    watch: 'Not "fuh". No voice in it — it is only moving air.', examples: 'fan, if, off' });
  add(1, 'd', 'd', 'd', { stop: true,
    how: 'Same tongue position as "t", but switch your voice on: "d".',
    watch: 'A stop sound. One quick "d" — never "duh".', examples: 'dad, did, mud' });
  add(1, 'r', 'r', 'rrr', { cont: true, stretch: 'rrr',
    how: 'Growl like a small engine: "rrrrr".',
    watch: 'Not "er", not "ruh". Start the growl straight away.', examples: 'rat, run, red' });

  /* ===== LEVEL 2 — the rest of the single letters ====================== */
  add(2, 'o', 'o', 'ooo', { cont: true, vowel: true, stretch: 'ooo',
    how: 'Open, round mouth: "ooo" as in <b>on</b> and <b>hot</b>.',
    watch: 'Not "oh". Short sound only.', examples: 'on, hot, dog' });
  add(2, 'g', 'g', 'g', { stop: true,
    how: 'Back of the tongue up, voice on, quick: "g" as in <b>go</b>.',
    watch: 'A stop sound — "g", never "guh". Always hard, never "j".', examples: 'go, bag, dig' });
  add(2, 'l', 'l', 'lll', { cont: true, stretch: 'lll',
    how: 'Tongue tip up behind your top teeth, and hum around it: "llllll".',
    watch: 'Not "luh", not "ul".', examples: 'log, let, fell' });
  add(2, 'h', 'h', 'h', {
    how: 'Just a warm breath out, like fogging a window: "h".',
    watch: 'No voice and no "uh" — only breath. Keep it short.', examples: 'hat, hop, him' });
  add(2, 'u', 'u', 'uuu', { cont: true, vowel: true, stretch: 'uuu',
    how: 'Relaxed grunt: "uuu" as in <b>up</b> and <b>mud</b>.',
    watch: 'Not "you". Short sound only.', examples: 'up, bus, cut' });
  add(2, 'c', 'c', 'k', { stop: true,
    how: 'Back of the tongue up, no voice, quick: "k" as in <b>cat</b>.',
    watch: 'A stop sound — "k", never "kuh". Tell them plainly: <b>c says k</b>.', examples: 'cat, cup, cot' });
  add(2, 'b', 'b', 'b', { stop: true,
    how: 'Lips together, voice on, pop them open: "b".',
    watch: 'A stop sound — "b", never "buh". We taught <b>d</b> ten sounds ago on purpose, so b and d never collide while both are new.', examples: 'bat, bug, cab' });
  add(2, 'n', 'n', 'nnn', { cont: true, stretch: 'nnn',
    how: 'Tongue tip up behind your top teeth, hum through your nose: "nnnnn".',
    watch: 'Easy to confuse with "mmm" — check their lips are apart for n.', examples: 'no, in, sun' });
  add(2, 'k', 'k', 'k', { stop: true,
    how: 'Exactly the same sound as <b>c</b>: "k".',
    watch: 'Say "this letter says k too" — two letters, one sound. Still a stop: no "kuh".', examples: 'kid, kit, milk' });
  add(2, 'v', 'v', 'vvv', { cont: true, stretch: 'vvv',
    how: 'Like "fff" but with your voice buzzing: "vvvvv".',
    watch: 'Not "vuh".', examples: 'van, vet, have' });
  add(2, 'e', 'e', 'eh', { cont: true, vowel: true, stretch: 'ehh',
    how: 'Short "eh" as in <b>wet</b> — mouth slightly open, lips relaxed.',
    watch: 'This one sits close to <b>i</b>. Exaggerate it. If they mix them up, put both letters side by side and contrast them.', examples: 'red, bed, get' });
  add(2, 'w', 'w', 'www', { cont: true, stretch: 'www',
    how: 'Round your lips tight and glide: "wwww" as in <b>we</b>.',
    watch: 'Not the letter name, and not "wuh". Round lips first.', examples: 'we, win, wet' });
  add(2, 'j', 'j', 'j', { stop: true,
    how: 'Quick "j" as in <b>jam</b>.',
    watch: 'A stop sound. One quick "j", never "juh".', examples: 'jam, jug, jet' });
  add(2, 'p', 'p', 'p', { stop: true,
    how: 'Lips together, no voice, a little puff: "p".',
    watch: 'A stop sound — "p", never "puh". Hold a tissue in front of your mouth; it should flick.', examples: 'pig, up, tap' });
  add(2, 'y', 'y', 'y', { cont: true, stretch: 'yyy',
    how: 'The beginning of <b>yes</b>: "y".',
    watch: 'Keep it short — it glides straight into the next sound.', examples: 'yes, yet, yum' });
  add(2, 'x', 'x', 'ks', {
    how: 'Two sounds squeezed together: "ks", as at the end of <b>ox</b>.',
    watch: 'Almost always at the end of a word. Say "ks", not "eks".', examples: 'ox, fox, six' });
  add(2, 'qu', 'qu', 'kw', {
    how: 'q and u work as a team and say "kw", as in <b>quit</b>.',
    watch: 'Teach them as one unit. You will never meet q without u.', examples: 'quit, quiz, quack' });
  add(2, 'z', 'z', 'zzz', { cont: true, stretch: 'zzz',
    how: 'Buzz like a bee: "zzzzz".',
    watch: 'Not "zuh". It is "sss" with the voice switched on.', examples: 'zip, zap, buzz' });

  /* ===== LEVEL 3 — doubles and the two jobs of final s ================= */
  add(3, 'ff', 'ff', 'fff', { cont: true, stretch: 'fff',
    how: 'Two letters, the one sound they know: "fff".',
    watch: 'At the end of a short word, f, l, s and z usually double. Nothing new to say — just show them.', examples: 'off, puff, stiff' });
  add(3, 'll', 'll', 'lll', { cont: true, stretch: 'lll',
    how: 'Two letters, one "lll".', watch: 'Same rule as ff.', examples: 'fell, hill, bell' });
  add(3, 'ss', 'ss', 'sss', { cont: true, stretch: 'sss',
    how: 'Two letters, one "sss".', watch: 'Same rule as ff.', examples: 'miss, less, pass' });
  add(3, 'zz', 'zz', 'zzz', { cont: true, stretch: 'zzz',
    how: 'Two letters, one "zzz".', watch: 'Same rule as ff.', examples: 'buzz, fizz, jazz' });
  add(3, 'all', 'all', 'awl', { cont: true, vowel: true, stretch: 'awl', letters: 'all',
    how: 'When a follows l l, it changes its mind and says "aw": <b>ball</b>, <b>tall</b>, <b>small</b>.',
    watch: 'A small family worth learning as a group: all, ball, call, fall, hall, tall, wall, small.', examples: 'ball, tall, small' });
  add(3, 's_z', 's', 'zzz', { cont: true, stretch: 'zzz', letters: 's',
    how: 'Sometimes the letter s does the "zzz" job — at the end of <b>his</b>, <b>dogs</b>, <b>is</b>.',
    watch: 'Do not make a rule of it. Say "here the s says zzz" and move on.', examples: 'his, dogs, legs' });

  /* ===== LEVEL 4 — consonant digraphs ================================== */
  add(4, 'sh', 'sh', 'shhh', { cont: true, stretch: 'shhh',
    how: 'Two letters, one sound: "shhhh", like hushing someone.',
    watch: 'Point at both letters together and say "these two say shhh". Never sound them apart.', examples: 'ship, fish, shop' });
  add(4, 'ch', 'ch', 'ch', { stop: true,
    how: 'Two letters, one sound: "ch", like a little steam train.',
    watch: 'Short and crisp, never "chuh".', examples: 'chip, chat, much' });
  add(4, 'th', 'th', 'th (buzzy)', { cont: true, stretch: 'ththth',
    how: 'Tongue tip between your teeth, and buzz: "ththth" as in <b>this</b>.',
    watch: 'Teach the buzzy one first — it is in the words they need (this, that, them).', examples: 'this, that, with' });
  add(4, 'th2', 'th', 'th (quiet)', { cont: true, stretch: 'ththth', letters: 'th',
    how: 'Same two letters, but no voice — just air: "th" as in <b>thin</b>.',
    watch: 'Show them both on one card: "these two letters have a buzzy job and a quiet job."', examples: 'thin, bath, moth' });
  add(4, 'wh', 'wh', 'www', { cont: true, stretch: 'www',
    how: 'Says "www", the same as w: <b>when</b>, <b>which</b>.',
    watch: 'Do not hunt for a breathy "hw" — almost nobody says it any more.', examples: 'when, which, whip' });
  add(4, 'ck', 'ck', 'k', { stop: true,
    how: 'Two letters, one "k" — the sound they already own.',
    watch: 'Only ever at the end of a short word: duck, sock, kick.', examples: 'duck, sock, kick' });
  add(4, 'ng', 'ng', 'nng', { cont: true, stretch: 'nnng',
    how: 'Hum it in the back of your throat: "nng" as at the end of <b>sing</b>.',
    watch: 'One sound, not n + g. Never say "nuh-guh".', examples: 'sing, long, ring' });

  /* ===== LEVEL 5 — blends (no new sounds, new difficulty) ============== */
  /* Nothing is added here: Level 5 is pure practice at holding three or four
     known sounds in working memory (stop, frog, mask, pond). It is where most
     children slow down, and where the stretch-slider earns its keep. */

  /* ===== LEVEL 6 — silent e ("the sneaky e") ========================== */
  add(6, 'a_e', 'a…e', 'ay (long a)', { cont: true, vowel: true, stretch: 'aaay', letters: 'a_e',
    how: 'The e at the end is silent and it reaches back to make the a say its <b>name</b>: <b>cake</b>.',
    watch: 'Teach it as a job, not a letter: "this e is silent, and it makes the a say its name."', examples: 'cake, made, game' });
  add(6, 'i_e', 'i…e', 'eye (long i)', { cont: true, vowel: true, stretch: 'iiiye', letters: 'i_e',
    how: 'Silent e makes the i say its name: <b>kite</b>.', watch: 'Same script every time.', examples: 'kite, bike, time' });
  add(6, 'o_e', 'o…e', 'oh (long o)', { cont: true, vowel: true, stretch: 'oooh', letters: 'o_e',
    how: 'Silent e makes the o say its name: <b>home</b>.', watch: 'Same script every time.', examples: 'home, bone, rope' });
  add(6, 'u_e', 'u…e', 'you (long u)', { cont: true, vowel: true, stretch: 'yooo', letters: 'u_e',
    how: 'Silent e makes the u say its name: <b>cute</b>, <b>mule</b>.', watch: 'Same script every time.', examples: 'cute, mule, tube' });
  add(6, 'e_e', 'e…e', 'ee (long e)', { cont: true, vowel: true, stretch: 'eeee', letters: 'e_e',
    how: 'The rarest one: <b>these</b>, <b>Pete</b>.', watch: 'Mention it, do not drill it.', examples: 'these, Pete, eve' });

  /* ===== LEVEL 7 — endings and two-syllable words ===================== */
  add(7, 'ed_t', '-ed', 't', { stop: true, letters: 'ed',
    how: '-ed has three jobs. After a quiet sound it says "t": <b>jumped</b>, <b>asked</b>.',
    watch: 'Never make them sound out "e-d". Teach -ed as one chunk with three voices.', examples: 'jumped, asked, mixed' });
  add(7, 'ed_d', '-ed', 'd', { stop: true, letters: 'ed',
    how: 'After a voiced sound it says "d": <b>filled</b>, <b>hugged</b>.', watch: 'Same chunk, different voice.', examples: 'filled, hugged, played' });
  add(7, 'ed_ed', '-ed', 'ed', { letters: 'ed',
    how: 'After t or d it says "ed": <b>wanted</b>, <b>landed</b>.', watch: 'This is the only one that adds a syllable.', examples: 'wanted, landed, needed' });
  add(7, 'ing', '-ing', 'ing', { cont: true, letters: 'ing',
    how: 'One chunk: "ing". <b>jumping</b>, <b>reading</b>.', watch: 'Cover the -ing, read the base word, then add it back.', examples: 'jumping, going, singing' });
  add(7, 'es', '-es', 'ez', { letters: 'es',
    how: 'After s, x, ch, sh we add -es and it says "ez": <b>boxes</b>, <b>wishes</b>.', watch: 'One chunk.', examples: 'boxes, wishes, buses' });

  /* ===== LEVEL 8 — ending patterns and y as a vowel =================== */
  add(8, 'tch', 'tch', 'ch', { stop: true,
    how: 'Three letters, one "ch", at the end of a short word: <b>catch</b>.', watch: 'Same sound as ch. Just a spelling.', examples: 'catch, match, witch' });
  add(8, 'dge', 'dge', 'j', { stop: true,
    how: 'Three letters, one "j", at the end of a short word: <b>bridge</b>.', watch: 'Same sound as j. Just a spelling.', examples: 'bridge, badge, edge' });
  add(8, 'le', '-le', 'ul', { cont: true, letters: 'le',
    how: 'The last chunk of <b>table</b>, <b>little</b> — it says "ul".', watch: 'Teach it as the final syllable of a two-part word.', examples: 'table, little, apple' });
  add(8, 'y_i', 'y', 'eye (long i)', { cont: true, vowel: true, stretch: 'iiiye', letters: 'y',
    how: 'At the end of a short word, y says "eye": <b>my</b>, <b>try</b>, <b>fly</b>.', watch: 'They already know y as a consonant. This is its second job.', examples: 'my, by, fly' });
  add(8, 'y_e', 'y', 'ee (long e)', { cont: true, vowel: true, stretch: 'eeee', letters: 'y',
    how: 'At the end of a longer word, y says "ee": <b>happy</b>, <b>baby</b>.', watch: 'Rule of thumb: short word "eye", long word "ee".', examples: 'happy, baby, funny' });
  add(8, 'ild', '-ild/-old/-ind', 'long vowel', { letters: 'ild',
    how: 'In <b>wild</b>, <b>cold</b>, <b>find</b>, <b>most</b>, <b>colt</b> the vowel says its <b>name</b>, even without a silent e.',
    watch: 'A small family to learn as a group: -ild -old -ind -olt -ost.', examples: 'wild, cold, find, most' });

  /* ===== LEVEL 9 — r-controlled ("bossy r") ========================== */
  add(9, 'ar', 'ar', 'ar', { cont: true, vowel: true, stretch: 'arrr',
    how: 'The r bosses the vowel: "ar" as in <b>car</b>, <b>barn</b>.',
    watch: 'Do not try to hear a separate "a". It is one sound now.', examples: 'car, barn, star' });
  add(9, 'or', 'or', 'or', { cont: true, vowel: true, stretch: 'orrr',
    how: '"or" as in <b>fork</b>, <b>corn</b>.', watch: 'One sound.', examples: 'fork, corn, short' });
  add(9, 'er', 'er', 'er', { cont: true, vowel: true, stretch: 'errr',
    how: '"er" as in <b>her</b>, <b>fern</b>.', watch: 'er, ir and ur all say the same thing. Say so out loud — it is a relief, not a problem.', examples: 'her, fern, winter' });
  add(9, 'ir', 'ir', 'er', { cont: true, vowel: true, stretch: 'errr',
    how: 'Also "er": <b>bird</b>, <b>girl</b>.', watch: 'Same sound as er.', examples: 'bird, girl, shirt' });
  add(9, 'ur', 'ur', 'er', { cont: true, vowel: true, stretch: 'errr',
    how: 'Also "er": <b>turn</b>, <b>hurt</b>.', watch: 'Same sound as er.', examples: 'turn, hurt, curl' });

  /* ===== LEVEL 10 — long vowel teams ================================= */
  add(10, 'ee', 'ee', 'ee', { cont: true, vowel: true, stretch: 'eeee',
    how: 'Two e’s say "ee": <b>see</b>, <b>tree</b>.', watch: 'The friendliest team in English. Start here.', examples: 'see, tree, green' });
  add(10, 'ea', 'ea', 'ee', { cont: true, vowel: true, stretch: 'eeee',
    how: 'Usually also "ee": <b>eat</b>, <b>team</b>.', watch: 'Later they will meet <b>head</b> and <b>bread</b>. Mention it only when it comes up.', examples: 'eat, team, read' });
  add(10, 'ai', 'ai', 'ay', { cont: true, vowel: true, stretch: 'aaay',
    how: '"ay" in the middle of a word: <b>rain</b>, <b>paint</b>.', watch: 'ai in the middle, ay at the end. That pair of rules holds up well.', examples: 'rain, paint, sail' });
  add(10, 'ay', 'ay', 'ay', { cont: true, vowel: true, stretch: 'aaay',
    how: '"ay" at the end: <b>play</b>, <b>day</b>.', watch: 'See ai.', examples: 'play, day, stay' });
  add(10, 'oa', 'oa', 'oh', { cont: true, vowel: true, stretch: 'oooh',
    how: '"oh": <b>boat</b>, <b>road</b>.', watch: 'Middle of the word.', examples: 'boat, road, soap' });
  add(10, 'ow', 'ow', 'oh', { cont: true, vowel: true, stretch: 'oooh',
    how: 'Here ow says "oh": <b>snow</b>, <b>slow</b>.', watch: 'ow has two jobs. This is the one that rhymes with go.', examples: 'snow, slow, grow' });
  add(10, 'igh', 'igh', 'eye', { cont: true, vowel: true, stretch: 'iiiye',
    how: 'Three letters, one sound, "eye": <b>light</b>, <b>night</b>.', watch: 'One chunk. Do not try to justify it.', examples: 'light, night, high' });

  /* ===== LEVEL 11 — the oo family and friends ======================== */
  add(11, 'oo', 'oo', 'oo (moon)', { cont: true, vowel: true, stretch: 'oooo',
    how: 'The long one: <b>moon</b>, <b>food</b>.', watch: 'Teach this one first, it is more common.', examples: 'moon, food, soon' });
  add(11, 'oo2', 'oo', 'oo (book)', { cont: true, vowel: true, stretch: 'oooo', letters: 'oo',
    how: 'The short one: <b>book</b>, <b>good</b>.', watch: 'Show both on one card and let them try each when they are stuck. "Flex it."', examples: 'book, good, look' });
  add(11, 'ew', 'ew', 'oo', { cont: true, vowel: true, stretch: 'oooo',
    how: 'Says "oo": <b>new</b>, <b>flew</b>.', watch: 'Same sound as moon-oo.', examples: 'new, flew, chew' });
  add(11, 'ue', 'ue', 'oo', { cont: true, vowel: true, stretch: 'oooo',
    how: 'Says "oo": <b>blue</b>, <b>glue</b>.', watch: 'Same sound again.', examples: 'blue, glue, true' });
  add(11, 'ui', 'ui', 'oo', { cont: true, vowel: true, stretch: 'oooo',
    how: 'Says "oo": <b>fruit</b>, <b>suit</b>.', watch: 'Rare. A handful of words.', examples: 'fruit, suit, juice' });
  add(11, 'au', 'au', 'aw', { cont: true, vowel: true, stretch: 'awww',
    how: 'Says "aw": <b>haul</b>, <b>August</b>.', watch: 'Middle of a word.', examples: 'haul, launch, sauce' });
  add(11, 'aw', 'aw', 'aw', { cont: true, vowel: true, stretch: 'awww',
    how: 'Says "aw": <b>saw</b>, <b>draw</b>.', watch: 'End of a word.', examples: 'saw, draw, yawn' });
  add(11, 'augh', 'augh', 'aw', { cont: true, vowel: true, stretch: 'awww',
    how: 'Four letters, one "aw": <b>caught</b>, <b>taught</b>.', watch: 'One chunk, a few words.', examples: 'caught, taught, daughter' });

  /* ===== LEVEL 12 — diphthongs ======================================= */
  add(12, 'oi', 'oi', 'oy', { cont: true, vowel: true, stretch: 'oooy',
    how: '"oy" in the middle: <b>coin</b>, <b>boil</b>.', watch: 'oi in the middle, oy at the end.', examples: 'coin, boil, join' });
  add(12, 'oy', 'oy', 'oy', { cont: true, vowel: true, stretch: 'oooy',
    how: '"oy" at the end: <b>boy</b>, <b>toy</b>.', watch: 'See oi.', examples: 'boy, toy, joy' });
  add(12, 'ou', 'ou', 'ow', { cont: true, vowel: true, stretch: 'owww',
    how: '"ow" as in <b>out</b>, <b>cloud</b>.', watch: 'The hurt-yourself sound.', examples: 'out, cloud, found' });
  add(12, 'ow2', 'ow', 'ow (cow)', { cont: true, vowel: true, stretch: 'owww', letters: 'ow',
    how: 'ow’s second job: <b>cow</b>, <b>down</b>.', watch: 'Put <b>snow</b> and <b>cow</b> side by side. Teach them to try one, then the other.', examples: 'cow, down, now' });

  /* ===== LEVEL 13 — silent letters and soft sounds =================== */
  add(13, 'kn', 'kn', 'nnn', { cont: true, stretch: 'nnn',
    how: 'The k is silent: <b>knee</b>, <b>know</b>.', watch: 'Just tell them the k is asleep.', examples: 'knee, know, knock' });
  add(13, 'wr', 'wr', 'rrr', { cont: true, stretch: 'rrr',
    how: 'The w is silent: <b>write</b>, <b>wrong</b>.', watch: 'Same script.', examples: 'write, wrong, wrap' });
  add(13, 'mb', 'mb', 'mmm', { cont: true, stretch: 'mmm',
    how: 'The b is silent at the end: <b>lamb</b>, <b>thumb</b>.', watch: 'Same script.', examples: 'lamb, thumb, climb' });
  add(13, 'gn', 'gn', 'nnn', { cont: true, stretch: 'nnn',
    how: 'The g is silent: <b>sign</b>, <b>gnaw</b>.', watch: 'Rare.', examples: 'sign, gnaw, gnome' });
  add(13, 'ph', 'ph', 'fff', { cont: true, stretch: 'fff',
    how: 'Two letters, one "fff": <b>phone</b>, <b>graph</b>.', watch: 'Same sound as f.', examples: 'phone, graph, dolphin' });
  add(13, 'c_s', 'c', 'sss', { cont: true, stretch: 'sss', letters: 'c',
    how: 'Before e, i or y, c goes soft and says "sss": <b>city</b>, <b>ice</b>, <b>cycle</b>.',
    watch: 'Give them the rule — it is reliable: "c before e, i or y says sss."', examples: 'city, ice, face' });
  add(13, 'g_j', 'g', 'j', { stop: true, letters: 'g',
    how: 'Before e, i or y, g often says "j": <b>gem</b>, <b>giant</b>, <b>gym</b>.',
    watch: 'Less reliable than soft c (get, girl break it). Say "try j, then try g."', examples: 'gem, giant, page' });

  /* ===== LEVEL 14 — prefixes, suffixes, spelling changes ============= */
  add(14, 'un', 'un-', 'un', { letters: 'un',
    how: 'A chunk on the front that means "not": <b>unhappy</b>, <b>undo</b>.',
    watch: 'Cover the prefix, read the base word, then put it back. That is the whole strategy for long words.', examples: 'undo, unhappy, unlock' });
  add(14, 're', 're-', 'ree', { letters: 're',
    how: 'A chunk on the front meaning "again": <b>redo</b>, <b>reread</b>.', watch: 'Same strategy.', examples: 'redo, retell, reread' });
  add(14, 'dis', 'dis-', 'dis', { letters: 'dis',
    how: 'A chunk on the front: <b>disagree</b>, <b>dislike</b>.', watch: 'Same strategy.', examples: 'dislike, disagree' });
  add(14, 'mis', 'mis-', 'mis', { letters: 'mis',
    how: 'A chunk on the front: <b>mistake</b>, <b>misplace</b>.', watch: 'Same strategy.', examples: 'mistake, misplace' });
  add(14, 'er_s', '-er', 'er', { cont: true, letters: 'er',
    how: 'On the end it means "more" or "someone who": <b>faster</b>, <b>farmer</b>.', watch: 'Same sound as bossy-r "er".', examples: 'faster, farmer, bigger' });
  add(14, 'est', '-est', 'est', { letters: 'est',
    how: 'On the end it means "the most": <b>fastest</b>.', watch: 'One chunk.', examples: 'fastest, biggest' });
  add(14, 'ly', '-ly', 'lee', { letters: 'ly',
    how: 'On the end: <b>slowly</b>, <b>quickly</b>.', watch: 'One chunk.', examples: 'slowly, quickly, badly' });
  add(14, 'ful', '-ful', 'ful', { letters: 'ful',
    how: 'On the end: <b>helpful</b>, <b>playful</b>.', watch: 'One l, not two.', examples: 'helpful, playful' });

  /* ===== LEVEL 15 — the last big chunks ============================== */
  add(15, 'tion', '-tion', 'shun', { letters: 'tion',
    how: 'Four letters, one chunk: "shun". <b>action</b>, <b>station</b>.', watch: 'Learn it as a shape, never sound it out.', examples: 'action, station, nation' });
  add(15, 'sion', '-sion', 'zhun', { letters: 'sion',
    how: 'Nearly the same: <b>vision</b>, <b>division</b>.', watch: 'One chunk.', examples: 'vision, division' });
  add(15, 'ture', '-ture', 'cher', { letters: 'ture',
    how: 'One chunk: "cher". <b>picture</b>, <b>nature</b>.', watch: 'One chunk.', examples: 'picture, nature, future' });
  add(15, 'eigh', 'eigh', 'ay', { cont: true, vowel: true, stretch: 'aaay',
    how: 'Says "ay": <b>eight</b>, <b>weigh</b>.', watch: 'One chunk.', examples: 'eight, weigh, sleigh' });
  add(15, 'ei', 'ei', 'ee', { cont: true, vowel: true, stretch: 'eeee',
    how: 'Often "ee": <b>ceiling</b>, <b>receive</b>.', watch: 'Flex between "ee" and "ay".', examples: 'ceiling, receive' });
  add(15, 'ough', 'ough', 'varies', { letters: 'ough',
    how: 'The worst chunk in English: <b>though</b>, <b>through</b>, <b>rough</b>, <b>cough</b>.',
    watch: 'Teach these four as shapes, by sight. Tell them English is being silly and they are allowed to find it silly.', examples: 'though, through, rough' });

  /* ---- index and helpers -------------------------------------------- */
  var byId = {};
  G.forEach(function (g, i) { g.order = i; g.kind = g.continuous ? 'continuous' : 'stop'; byId[g.id] = g; });

  function hasVowel(s) {
    for (var i = 0; i < s.length; i++) if ('aeiou'.indexOf(s[i]) !== -1) return true;
    return false;
  }
  function isCons(ch) { return !!ch && 'aeiou'.indexOf(ch) === -1; }

  /* Multi-letter spellings, longest first. Ambiguous spellings resolve to
     their most common sound; a word needing the other declares it explicitly. */
  var MULTI = ['augh', 'eigh', 'ough',
               'igh', 'tch', 'dge',
               'all',
               'sh', 'ch', 'th', 'wh', 'ck', 'ng', 'ff', 'll', 'ss', 'zz', 'qu',
               'ee', 'ea', 'ai', 'ay', 'oa', 'ow', 'oo', 'ew', 'ue', 'ui',
               'au', 'aw', 'oi', 'oy', 'ou', 'ar', 'or', 'er', 'ir', 'ur',
               'kn', 'wr', 'mb', 'gn', 'ph'];

  /* Chunks that are only chunks in the right place. A suffix must end the
     word and leave a stem with a vowel in it, otherwise "sing" becomes
     s + ing and "bed" becomes b + ed. Only the endings whose letters do NOT
     give their sound are listed: -est, -ful and -ly sound out correctly as
     letters, so they need no special case.
     Prefixes (un-, re-, dis-, mis-) are NOT detected automatically, because
     "missed", "rested", "under" and "dishes" all start with one by accident.
     Level 14 words mark them explicitly with a segmentation string. */
  var SUFFIX = ['tion', 'sion', 'ture', 'ing', 'ed', 'es', 'le'];
  /* Spellings that only do their special job in one position. */
  var START_ONLY = { kn: 1, wr: 1, gn: 1 };   // knee, write, gnaw — but not magnet
  var END_SYLLABLE = { all: 1 };               // ball, small — but not shallow
  var END_ONLY = { mb: 1 };                    // lamb — but not number

  function lookup(letters) {
    if (byId[letters]) return byId[letters];
    for (var i = 0; i < G.length; i++) if (G[i].letters === letters) return G[i];
    return null;
  }
  function unit(letters, id) {
    var g = id ? byId[id] : lookup(letters);
    return { letters: letters, id: g ? g.id : letters, g: g };
  }

  /* Which of -ed's three voices this word uses. */
  function edId(stem) {
    var last = stem.slice(-1), last2 = stem.slice(-2);
    if (last === 't' || last === 'd') return 'ed_ed';
    if ('pkfsx'.indexOf(last) !== -1 || last2 === 'sh' || last2 === 'ch' || last2 === 'ss' || last2 === 'ff') return 'ed_t';
    return 'ed_d';
  }

  function autoSplit(word) {
    var out = [], i = 0, n = word.length;

    while (i < n) {
      var letters = null, id = null;

      // a suffix, only at the end, only if the stem has a vowel
      for (var si = 0; si < SUFFIX.length; si++) {
        var suf = SUFFIX[si];
        if (word.substr(i, suf.length) === suf && i + suf.length === n && hasVowel(word.slice(0, i))) {
          // "le" only says "ul" when a consonant comes first (table, little).
          // In hole, mule, smile the l belongs to a silent-e pattern instead.
          if (suf === 'le' && !isCons(word[i - 1])) break;
          if (suf === 'ed') { letters = 'ed'; id = edId(word.slice(0, i)); }
          else if (byId[suf]) { letters = suf; id = suf; }
          break;
        }
      }

      if (letters === null) {
        for (var m = 0; m < MULTI.length; m++) {
          var s = MULTI[m];
          if (word.substr(i, s.length) !== s || !lookup(s)) continue;
          if (START_ONLY[s] && i !== 0) continue;
          if (END_ONLY[s] && i + s.length !== n) continue;
          if (END_SYLLABLE[s] && i + s.length !== n) continue;
          letters = s; break;
        }
      }
      if (letters === null) letters = word[i];

      out.push(unit(letters, id));
      i += letters.length;
    }

    return postRules(word, out);
  }

  /* Patterns that can only be seen once the word is split. */
  function postRules(word, u) {
    var n = u.length;

    // final y: short word -> "eye" (my, fly); longer word -> "ee" (happy)
    var last = u[n - 1];
    if (last && last.letters === 'y' && n >= 2) {
      var before = word.slice(0, word.length - 1);
      last.id = (word.length <= 3 || !hasVowel(before)) ? 'y_i' : 'y_e';
      last.g = byId[last.id];
    }

    // silent e. VCe (cake, kite, home) makes the vowel long; otherwise
    // (house, dance, large) the e is simply asleep.
    if (n >= 3 && u[n - 1].letters === 'e') {
      var v = u[n - 3], c = u[n - 2];
      var isSingleVowel = v && v.letters.length === 1 && 'aeiou'.indexOf(v.letters) !== -1;
      var isSingleCons = c && c.letters.length === 1 && 'aeiouy'.indexOf(c.letters) === -1;
      if (isSingleVowel && isSingleCons && byId[v.letters + '_e']) {
        v.id = v.letters + '_e'; v.g = byId[v.id];
        u[n - 1] = { letters: 'e', id: '@silent', silent: true, g: null, link: v.id };
      } else if (hasVowel(word.slice(0, word.length - 1))) {
        u[n - 1] = { letters: 'e', id: '@silent', silent: true, g: null };
      }
    }

    return u;
  }

  /* Explicit segmentation: "c-a@a_e-k-e@silent" */
  function parseSeg(seg) {
    return seg.split('-').map(function (tok) {
      var parts = tok.split('@'), letters = parts[0], id = parts[1];
      if (id === 'silent') return { letters: letters, id: '@silent', silent: true, g: null };
      return unit(letters, id);
    });
  }

  RC.phonemes = {
    all: G,
    byId: byId,
    get: function (id) { return byId[id]; },
    forLevel: function (n) { return G.filter(function (g) { return g.level === n; }); },
    upTo: function (n) { return G.filter(function (g) { return g.level <= n; }); },
    rank: function (id) { return byId[id] ? byId[id].order : -1; },
    split: function (word, seg) { return seg ? parseSeg(seg) : autoSplit(word); },
    /** Sounded (non-silent) unit ids, for mastery bookkeeping. */
    ids: function (units) {
      return units.filter(function (u) { return !u.silent; }).map(function (u) { return u.id; });
    },
    hasVowel: hasVowel,
    levels: 15
  };
})(window.RC = window.RC || {});
