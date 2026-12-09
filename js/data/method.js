/* Reading Coach — the method, in the words a parent needs.
 *
 * This file exists because of a question a parent asked after using the app
 * for a week: why fifteen levels? It deserved a real answer, in the app,
 * where it is being asked — not in a README nobody opens.
 *
 * The copy lives here as data so the screen that shows it is only layout,
 * and so the explanation can be corrected without touching the interface.
 * Every claim in it is one the curriculum actually keeps: if a level changes,
 * its line here changes with it.
 */
(function (RC) {
  'use strict';

  RC.method = {

    /* The one sentence the whole sequence comes from. */
    rule: 'One new kind of difficulty per level, and never more than about ' +
      'six or seven new spellings in any of them. Count the natural jumps in ' +
      'English under that rule and you get fifteen. The number was not chosen.',

    /* Why there are levels at all, rather than a hundred numbered lessons. */
    why: 'English is a code: letters stand for sounds, and about ninety spellings ' +
      'cover almost everything a child will ever read. Taught in the wrong order ' +
      'that code looks like chaos and has to be memorised. Taught in the right ' +
      'order each piece explains the next, and almost nothing has to be remembered ' +
      'on faith. The levels are that order.',

    /* The three things that matter more than anything on this list. */
    rules: [
      { head: 'Sounds, never letter names',
        body: 'They say mmm, not "em". A child who knows letter names has to ' +
          'translate before they can blend; a child who knows sounds just reads.' },
      { head: 'No "uh" on the end',
        body: 'mmm, not "muh". sss, not "suh". The extra sound is the single ' +
          'commonest reason a child who knows every letter still cannot read a word.' },
      { head: 'Stop before they want to',
        body: 'Ten minutes, finished while they are still enjoying it. Finishing ' +
          'early is what makes them ask for it tomorrow. This matters more than ' +
          'any part of the sequence below.' }
    ],

    /* Fifteen levels: what arrives, and why it arrives there. */
    levels: [
      { n: 1, title: 'First Sounds', adds: 'a m t s i f d r',
        why: 'Eight sounds, not twenty-six, because the real work of level one is ' +
          'blending — and they can only practise that on sounds they already own. ' +
          'The continuous ones come first: mmm and sss can be held while you slide ' +
          'them together, and t cannot.' },
      { n: 2, title: 'All the Letters', adds: 'o g l h u c b n k v e w j p y x q z',
        why: 'The rest of the alphabet, deliberately spread out so the look-alikes ' +
          'stay far apart. d is the seventh sound they meet and b the fifteenth, on purpose.' },
      { n: 3, title: 'Double Letters', adds: 'ff ll ss zz',
        why: 'Two letters making one sound they already know. It is the easiest ' +
          'possible version of a hard idea, so they meet the idea before it gets hard.' },
      { n: 4, title: 'Two Letters, One Sound', adds: 'sh ch th wh ck ng',
        why: 'The same idea, now with sounds that are genuinely new. This is the ' +
          'level that unlocks ordinary sentences — almost no real book avoids sh and th.' },
      { n: 5, title: 'Sounds in a Row', adds: 'nothing new',
        why: 'No new sounds at all. The only new difficulty is length: stop, frog, ' +
          'mask, stump. Children commonly stall here, and asking them to learn a new ' +
          'spelling at the same time would be unfair.' },
      { n: 6, title: 'The Sneaky e', adds: 'a_e e_e i_e o_e u_e',
        why: 'The first time one letter changes another from a distance. It earns a ' +
          'level because it rewrites words they can already read: cap becomes cape.' },
      { n: 7, title: 'Longer Words', adds: '-ed -ing -es, two-part words',
        why: 'Words in pieces. Once they can see rabbit as rab and bit, the length of ' +
          'a word stops frightening them.' },
      { n: 8, title: 'Word Endings', adds: 'tch dge -le, y, cold find most',
        why: 'The leftovers of short-vowel English, plus the first few patterns that ' +
          'simply have to be known rather than worked out.' },
      { n: 9, title: 'Bossy r', adds: 'ar or er ir ur',
        why: 'Five spellings that each break the vowel rule they have just learned. ' +
          'They are taught together because they break it in the same way.' },
      { n: 10, title: 'Vowel Teams', adds: 'ee ea ai ay oa ow igh',
        why: 'Long vowels written with two letters. The first of three vowel-team ' +
          'levels: there are far too many to hold in one.' },
      { n: 11, title: 'The oo Family', adds: 'oo ew ue ui au aw augh',
        why: 'Grouped by the sound rather than the spelling, so moon and new arrive ' +
          'as one thing wearing several costumes instead of six unrelated facts.' },
      { n: 12, title: 'Noisy Vowels', adds: 'oi oy ou ow',
        why: 'Four spellings, two sounds, and the last of the vowels. After this ' +
          'level there is no vowel sound in English they have not met.' },
      { n: 13, title: 'Sleeping Letters', adds: 'kn wr mb gn ph, soft c and g',
        why: 'Letters that sit there saying nothing, and the day c and g change ' +
          'their minds. Late on purpose: a child needs to trust letters before letters betray them.' },
      { n: 14, title: 'Word Builders', adds: 'un- re- dis- mis- -er -est -ly -ful',
        why: 'Chunks that carry meaning. This is where they stop decoding long words ' +
          'and starts recognising their parts — the skill that lasts the rest of school.' },
      { n: 15, title: 'The Last Chunks', adds: '-tion -sion -ture eigh ei ough',
        why: 'The endings on the words that look impossible. By here they have the whole ' +
          'code, and this is the polish.' }
    ],

    /* Where it comes from. Named honestly: what was taken, and from whom. */
    sources: [
      { head: 'The order of the letters',
        body: 'Douglas Carnine’s Direct Instruction sequence. Three principles: ' +
          'useful letters first, continuous sounds before stop sounds, and look-alike ' +
          'letters kept far apart.' },
      { head: 'The correction',
        body: 'Siegfried Engelmann. When they get one wrong you say it, say it with ' +
          'them, then let them say it alone — and the same item comes back later in the ' +
          'lesson. The app writes that script for you every time.' },
      { head: 'What comes after the alphabet',
        body: 'The UFLI scope and sequence, the standard structured-literacy ' +
          'progression used in schools. Levels 3 to 15 follow it closely.' },
      { head: 'What is not from anywhere',
        body: 'The fifteen levels, the spacing engine, and the rule that nothing new ' +
          'arrives while three things are still shaky. Those are this app’s own, and ' +
          'they are the parts most worth arguing with.' }
    ]
  };
})(window.RC = window.RC || {});
