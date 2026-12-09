# The method

Why this app does what it does. Written for the adult, not the child.

---

## 1. The claim this is trying to meet

Commercial tutoring programmes claim three- and four-year-olds reaching a second-grade
reading level. That claim is not magic and it is not a trick. It rests on three things:

1. **Explicit, systematic phonics** — every sound taught directly, in a planned order,
   nothing left to be inferred.
2. **Mastery before moving on** — you do not advance on a schedule, you advance when
   the child is firm.
3. **Frequency** — a short session nearly every day, for a long time.

None of those requires a tutor or an algorithm. They require a script and someone to
read it. That is what this is.

What that claim *does* quietly require is the third item. Roughly 300 sessions sit
between "knows no letters" and "decodes like a second grader". At one a day that is
about a year. There is no version of this that takes six weeks, and anybody selling
you one is selling you something else.

---

## 2. Engelmann

Yes — Siegfried Engelmann's *Teach Your Child to Read in 100 Easy Lessons* and the
Direct Instruction work behind it (DISTAR, Project Follow Through) are the single
biggest influence here. Four things are taken from it more or less whole:

**The script.** Engelmann's insight was not about phonics at all. It was that teaching
fails because adults improvise, and improvising adults are inconsistent — they change
the wording, they give hints, they accept near-misses. So he wrote the teacher's exact
words down. Every screen in this app has a blue line, and that blue line is the script.

**Correction as a four-step routine.** *Model, lead, test, retest.* You say the answer.
You say it together. They say it alone. Then — and this is the part everyone skips —
you come back to it a few items later, and they have to get it cold. Tap "Try again" and
the app walks you through all four, then quietly requeues the item four positions
ahead.

**Pure sounds, continuous first.** *mmm*, not *muh*. The sounds you can hold come
first (`m s f a`) because a child can stretch them while blending; the stop sounds
(`t d b p`) come later and with warning, because they cannot be held and so they are
where "uh" creeps in.

**Blending without stopping.** "Keep your voice on." The slider under the word is a
direct descendant of Engelmann's finger-slide: the child holds each sound while your
finger is under it, and only then says it fast. Blending is taught as its own skill,
with its own screens, before any word reading.

**What was deliberately not taken:**

- *The modified orthography.* Engelmann's book prints joined letters, small silent
  letters and a long-vowel macron, then fades them out around lesson 75. It works, and
  it is one reason the book gets results. But it means the child spends months reading
  letters that do not look like the ones in their books or their own handwriting. This app
  shows normal print from the first screen, with a font (Andika) whose `a`, `g`, `b`
  and `d` are unmistakable, and a Settings switch to a single-storey `a` and `g` if
  that is what their handwriting programme teaches.
- *His letter order.* The book introduces letters in its own sequence. This app uses
  Douglas Carnine's, below.
- *The 100-lesson frame.* The book is a fixed path. This app is adaptive: it tracks
  every sound and word separately and will not advance a level until the sounds of
  that level are solid.

If you want the book, it is about twenty dollars and it is excellent. This app is not
a replacement for it so much as the same ideas with adaptive pacing, a word bank an
order of magnitude larger, and no special print.

---

## 3. The order of the letters

```
a m t s i f d r o g l h u c b n k v e w j p y x q z
```

This is Carnine's Direct Instruction sequence, and three principles are visible in it:

**Look-alikes are kept far apart.** `b` is fifteenth and `d` is seventh — eight letters
between them. `e` and `i`, `m` and `n`, `p` and `q` are likewise separated. Confusable
pairs taught close together produce a confusion that takes months to undo; taught far
apart, most children never form it. (When they *are* both known, the app shows them
side by side on purpose — a "two that get mixed up" screen — because contrasting them
deliberately beats hoping.)

**High-use letters come first.** `a m t s` alone yield *am, at, sat, mat, sam, mast*.
A child who knows six letters should be reading words that week, not in a month.

**Continuous sounds come first.** `m s f a i r` can all be held. That makes the first
blending attempts — by far the hardest thing in the whole programme — as easy as they
can be made.

After the single letters: digraphs (`sh ch th wh ck ng`), then blends, then silent e,
then endings, then r-controlled vowels, then vowel teams. That broad order is the one
nearly all structured-literacy sequences share (UFLI, Orton-Gillingham derivatives,
the English systematic synthetic phonics programmes).

---

## 4. Nothing before it is taught

Every word, sentence and story in the app is checked by
[`tools/validate.js`](../tools/validate.js) against the level it appears at. If a word
contains a grapheme that has not been introduced yet, the build fails. 1,025 words, 206
sentences, 24 stories — all of them pass.

This matters more than it sounds. The moment a child meets a word they cannot decode,
they have to guess, and guessing from pictures and first letters is the exact habit that
produces a ten-year-old who reads badly. The 104 irregular words they do need early
(*the*, *was*, *said*) are marked "tricky", underlined in yellow on the page, and
introduced with a script that says plainly: *this one breaks the rules, so we just
learn it.* Knowing that the rules normally hold is what keeps a child trusting them.

---

## 5. How the app decides what to do next

Each sound, word, tricky word, concept and story is tracked on its own, in a Leitner
box from 0 to 5. A correct answer moves it up one box; a miss drops it two. The box
sets how many lessons pass before the item is due again — 1, 2, 4, 8, then 16. So
things they find easy drift to the back, and things they miss come back tomorrow.

An item is **solid** at box 4. Mastery is sticky: once solid, a single slip does not
undo it, but two in a row does.

**The learning load is capped at three.** Nothing new is introduced while three items
are still shaky. This is the single most important pacing rule in the whole engine, and
it is the one most programmes get wrong — they march a child through a syllabus while
the holes accumulate behind them.

**A level ends when that level's sounds are solid**, its concepts have been taught, and
at least eight of its words are at box 2 or better. There is an escape hatch: after
twenty lessons stuck on one level, a single stubborn sound is allowed through, because
one letter should not be able to hold a child still for a month.

A lesson is built fresh each time, to the length you chose in Settings:

1. warm-up on sounds that are due
2. one new sound (two on the very first lesson), with two drills and a contrast
3. a concept, if there is one to teach
4. blending
5. a tricky word
6. word reading
7. a story every third lesson, otherwise three sentences
8. a timed fluency list every fourth lesson from Level 3

---

## 6. Fluency

From Level 3 there is a timed list once a week. The target by the end of second grade
is about 90 words a minute read correctly.

This is not a stunt. A child who is still sounding out every word is spending all of
their working memory on decoding and has none left for meaning — they can read a sentence
and not know what it said. Automaticity is what frees up the attention that
comprehension runs on. It is also, in practice, the part children enjoy most, because
it is the only part where they can feel themselves getting better.

---

## 7. The design

The question of whether a learning app should be visually rich or visually plain has a
real answer in the research, and it is: **both, in different places.**

The relevant finding is the *seductive details* effect — interesting but irrelevant
material reliably reduces learning, and reduces it most for the learners with the least
working memory to spare, which is to say three-year-olds. Classroom studies find the
same thing at room scale: heavily decorated kindergarten walls produce more off-task
time and less learning than sparse ones.

The opposite finding is just as real: a child who will not sit down learns nothing at
all, and for a daily habit over a year, wanting to open the app is not a nice-to-have.

So the app is split into two zones:

- **The teaching stage** — where the letters are — is deliberately plain. Cream card,
  near-black letters, nothing moving, no animal, no decoration inside the frame where
  their eyes have to be. The only motion on the screen is the blending slider, and that
  motion *is* the instruction.
- **Everything around it** — home, the progress map, the reward screen, the stickers —
  is as warm and illustrated as I could make it: seven hand-drawn worlds, ten animals
  to collect, a path that fills in as they go.

The reward comes at the end of the lesson, not during it, so it never competes with the
letters for their attention. When a lesson finishes, one of that world's creatures runs
across the bottom of the screen, a few leaves fall, and three rising notes play. Then it
stops.

That line — motion at the end, never during — is where the evidence actually falls, and
it is worth being precise about, because "make it more fun" and "help them learn" point
in different directions here.

- Mayer's **coherence principle** finds that extraneous words, pictures and sounds added
  to instruction *reduce* learning, and that the effect is largest for learners with the
  least prior knowledge. A three-year-old meeting their first letter is the most
  vulnerable case there is. So the teaching screen stays still.
- Takacs, Swart and Bus (2015) — a meta-analysis of 43 studies and 2,147 children — found
  that multimedia which *depicts the content* helped (g+ = .17 for comprehension, .20 for
  vocabulary), while interactive hotspots and games did not help at all, and were
  actively harmful for the children with the least support at home. So animation is
  allowed when it shows something that genuinely happened, and never as ornament.
- The **overjustification effect**: expected, completion-contingent rewards are the ones
  that erode the motivation they are meant to build; unexpected, process-focused ones
  largely do not. So nothing is promised in advance. No streaks, no countdown to a prize,
  no "two more and you get a badge".
- **Process praise** — naming what was done rather than what the child is — predicts
  persistence better than person praise. So the reward screen says *"Today they met a new
  sound, sounded out five words and read one more on sight"* rather than "clever girl".
  It is a description, not a prize, which is also why it cannot backfire.

Both the motion and the sound can be switched off in Settings, and both defer to the
system's reduce-motion setting without being asked.

Supporting choices: Andika, SIL's literacy typeface, drawn so `b/d/p/q` cannot be
confused and lowercase `l` cannot be mistaken for `I` or `1`. Tap targets of at least
68px, which is the ~2cm minimum for a toddler's finger. A dimmed evening palette for
bedtime sessions. And the blue/orange split — *you say* in blue, *your child says* in orange —
on every single screen, so a new helper needs one sentence of explanation: read the
blue lines.

---

## 8. What this does not do

- It does not teach comprehension. It teaches decoding. Comprehension comes from being
  read to, far above their own reading level, every day — which you should keep doing
  throughout.
- It does not teach spelling or handwriting, though both get much easier downstream of
  this.
- It will not work without you. There is no version where a child uses it alone. That is
  not a limitation that was worked around; it is the design.

---

## Sources

- Engelmann, Haddox & Bruner, *Teach Your Child to Read in 100 Easy Lessons*
- Carnine, Silbert, Kame'enui & Tarver, *Direct Instruction Reading*
- National Reading Panel (2000), and the Rose Review (2006), on systematic phonics
- Ehri et al., on phonemic awareness and blending instruction
- University of Florida Literacy Institute (UFLI) scope and sequence
- Mayer & Moreno, on cognitive load and the seductive-details effect
- Fisher, Godwin & Seltman (2014), on classroom visual environments and attention
