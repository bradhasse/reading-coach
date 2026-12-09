# Reading Coach

A free, parent-led phonics programme. **The app is the script. You are the teacher.**

Every screen tells you exactly what to say. You tap "Got it" or "Try again". The app
decides what comes next, remembers what they missed, and brings it back at the right
time. No training, no planning, no prep. A babysitter or a ten-year-old sibling can
pick it up mid-lesson and carry on.

Ten to fifteen minutes a day. Fifteen levels, from the sound `a` to words like
*question* and *picture*.

### 👉 [Open Reading Coach](https://bradhasse.github.io/reading-coach/)

Free, no account, nothing to install. On an iPad, open that link in Safari and tap
**Share → Add to Home Screen** — it then runs full screen like an app and works with
no signal at all. Progress is saved on the device; nothing is ever uploaded. Back it up (see below).

Fork it, change it, use it with your own children. It is MIT licensed.

---

## How to use it

1. Open it on an iPad. Tap **Share → Add to Home Screen** so it opens full-screen.
2. Tap **Add another reader** and type your child's name.
3. Tap **Start lesson 1**.
4. **Read the blue "Teacher says" lines out loud.** The orange line, with your
   child's name on it, is what they say back.
5. Tap **Got it** if they got it. Tap **Try again** if they didn't — the app will show
   you the exact words to fix it.
6. When the lesson ends, tap **Finish for now** — or **Another lesson** if they are
   still keen. There is no daily limit. But stopping while they still want another go
   is what makes them ask for it tomorrow, so the default is to stop.

The button on the home screen always names the next lesson — *Start lesson 12* — so
you can see the count move. Levels come up on their own, once your child is solid on
everything in the one they are on.

That is the whole thing. You never have to decide what to teach.

### The three rules that matter

- **Sounds, never letter names.** `m` is "mmm", not "em". If they learn the names
  first you will spend a year undoing it.
- **No "uh" on the end.** It is "mmm", not "muh"; "t", not "tuh". *c-a-t* blends into
  *cat*. *cuh-a-tuh* blends into nothing. This is the single most important habit in
  the programme — the Sound guide shows you how to say each one.
- **Stop before they want to.** Ten good minutes beat twenty-five bad ones, and the
  difference compounds over a year.

### If they are struggling

Tap **Try again**. The app gives you the correction script: you say the answer, you
say it *with* them, then they say it alone, then you come back to it a moment later.
That four-step pattern is the whole of good teaching, and the app will prompt you
through it every time.

If a whole session is going badly, shorten it. The level will wait.

---

## Record the sounds in your own voice (recommended)

Computer voices cannot say phonemes. They say "muh" and "duh", which is exactly the
habit you are trying to prevent. So the app does not use one for sounds.

Open **Sound guide** → tap any letter → **Record this sound**. It takes about ten
minutes to do the first two levels. Your recordings stay on that device and are never
uploaded anywhere. Text-to-speech is used only for whole words, where it is safe.

(Recording needs a microphone, so it works in Safari/Chrome on your own device but not
inside an embedded preview link.)

---

## Several children

Add as many readers as you like on the home screen. Each one keeps their own progress,
their own stickers, and their own place in the sequence.

Finishing a lesson is the one moment anything moves: a creature runs across, a few
leaves fall, three rising notes. The teaching screens never move, which is deliberate —
[docs/method.md](docs/method.md) sets out the research both halves of that rule come
from. Both can be turned off in Settings.

---

## Where progress lives (read this bit)

**On one device it looks after itself.** Every tap is written immediately, to two
separate places in the browser, so closing the app, locking the iPad or running out
of battery mid-lesson loses nothing. If one of the two is cleared, the app restores
from the other on the next open.

**It does not follow you to another device, and it is not permanent.** There is no
account and no server — that is what makes this free and private, and it is the
price. A cleared browser, a replaced iPad, or iOS reclaiming space after a few
unused weeks will take it with no warning.

So: **Settings → Save a backup**. Put the file in iCloud Drive and any other iPad
can import it from there. The app reminds you on the home screen once there are
five lessons riding on it. Importing merges — the same child is updated, a new one
is added. Recorded sounds stay on the device they were made on.

Adding the app to the home screen also helps: iOS treats an installed app's storage
more carefully than a tab you visited once.

**Keep what it holds boring.** A first name, a level number, a list of which letters are
solid. That is all it should ever hold — no surname, no school, no birthday, no photo.

### Two iPads, one child

Open **Settings → Same child, two iPads** and tap **Turn on syncing**. You get a
five-character family code, like `7KQ2W`. On the other iPad, tap **I already have a
code** and type it in. That is the whole thing — no account, no password, no sign-up,
nothing to install, nothing to pay for.

Write the code down. It is the only way back to that family's progress, there is no
account to recover it from, and nobody can look it up — not even me, because the
server never receives it.

Five characters is a deliberate trade. It is short enough to read off one screen and
type into another while holding a small child, and short enough that somebody
determined could try all thirty-three million and read what is there. That is the
reason this app holds a first name, a level number and nothing else — and the reason
to keep it that way. The length itself is set by collisions rather than secrecy: two
families landing on the same code would see each other's children, which is about a
one-in-6,500 risk across a hundred families at five characters, and a one-in-seven
risk at three.

**Start over** at the bottom of Settings puts an iPad back to new: every reader, all
progress, the family code, the recordings, the settings. It names each of those before
it does anything, because there is no account anywhere that can give the code back.
Other iPads on that code are not touched.

A server is already running at the address the app ships with, so a family setting this
up has nothing to deploy. Families cannot see each other: the storage key and the
encryption key both come from the code, so two families are two unrelated rows.

The server cannot read any of it. What gets sent is encrypted with a key made from the
code, stored under a hash of the code. Somebody holding the whole database learns how
many families use it and roughly when each last finished a lesson — not a name, not a
level, not a word.

If you would rather run your own, or you have forked this: `worker/` (Cloudflare) and
`server-vercel/` (Vercel + Supabase) each deploy in about fifteen minutes, and Settings
has a box for the address. Steps in [worker/README.md](worker/README.md), reasoning in
[docs/sync.md](docs/sync.md).

Levels are never locked. **The map → tap any of the fifteen numbers** to read what
that level teaches, and start there if you want to — to show your child what is
coming, to redo one that did not stick, or to skip one they already know. Mastery is
kept per sound and per word, so moving around erases nothing.

---

## Pick a world

The fifteen levels are drawn as one journey, climbed from the bottom of the screen to
the top. There are four to choose from, and **each child has their own** — two readers on
the same iPad never share a map. It is set when you add a child and can be changed any
time in **Settings**; progress is kept per level, not per world, so changing it loses
nothing. They simply arrive at the same stop on a different map.

| World | What it is |
|---|---|
| **The Blossom Tree** | A cherry tree at dusk. Petals coming down, lanterns on the branches, a lilac sky going to rose. |
| **The Islands** | Fifteen islands and a dotted route between them, the way the maps in proper games work. A lighthouse at the end. |
| **The Great Tree** | An oak, climbed from the roots to the highest branch, with somebody living on each one. |
| **The Garden** | A seed goes in on lesson one and grows. Seed, shoot, bud, flower, and a garden filling up behind it. |

The world sets the colours, the map, the landscape behind every screen and which
animals arrive as stickers. **It changes nothing about the teaching** — all four run
the same fifteen levels in the same order.

> One rule held across all four: the world gets *richer* on the way up, never emptier.
> That is why there is no mountain (it ends on bare grey rock) and no dive to the sea
> floor (it ends in the dark). A year of work should finish somewhere worth arriving at.

---

## The fifteen levels

| | Level | What it teaches | Milestone |
|---|---|---|---|
| 1 | First Sounds | `a m t s i f d r` — and blending | **Blends a first word** |
| 2 | All the Letters | the other eighteen | **Reads a first sentence** |
| 3 | Double Letters | `ff ll ss zz`, s saying "zzz" | |
| 4 | Two Letters, One Sound | `sh ch th wh ck ng` | **Reads a first little story** |
| 5 | Sounds in a Row | blends: *stop*, *lamp*, *drink* | |
| 6 | The Sneaky e | `a_e i_e o_e u_e` | **Reads simple books alone** |
| 7 | Longer Words | `-ed -ing -es`, two-syllable words | |
| 8 | Word Endings | `-tch -dge -le`, y as a vowel | **Not scared of long words** |
| 9 | Bossy r | `ar or er ir ur` | |
| 10 | Vowel Teams | `ee ea ai ay oa ow igh` | **Reads most picture books** |
| 11 | The oo Family | `oo ew ue ui au aw` | |
| 12 | Noisy Vowels | `oi oy ou ow` | |
| 13 | Sleeping Letters | `kn wr mb gn ph`, soft c and g | **Decodes like a 2nd grader** |
| 14 | Word Builders | prefixes and suffixes | |
| 15 | The Last Chunks | `-tion -sion -ture`, `eigh`, `ough` | **Finished the code** |

Along the way: 1,025 decodable words, 206 sentences and 24 little stories — every one
of them checked by a script so that **no word is ever put in front of a child containing a
sound they have not been taught.** 104 irregular words are flagged as "tricky" and taught
explicitly as exceptions, so nobody learns to guess.

## How long it takes

At one lesson a day, most children reach the end of Level 6 — reading simple books on
their own — somewhere between lesson 75 and lesson 140. That is four to seven months.
The full fifteen levels take roughly nine to fourteen months.

The honest version: the range is wide because children differ, and the single biggest
variable is not the child, it is whether the lesson happens most days. Five days a
week beats seven days a week for three weeks and then nothing.

---

## For the curious

**In the app: Home → The method.** Why there are fifteen levels and not a hundred
lessons, what arrives at each one and why it arrives *there*, the three things that
matter more than the order, and where each part of the sequence comes from. Written for
the person holding the iPad — it is worth five minutes before you start, and it makes
the slow levels much easier to sit through.

The short version: English is a code, about ninety spellings cover nearly everything a
child will read, and the levels are the order that makes each piece explain the next.
Fifteen is not a chosen number — it is what you get from one rule, *one new kind of
difficulty per level, never more than six or seven new spellings in any of them*.

[`docs/method.md`](docs/method.md) goes further, for anyone who wants the sources:
why the letters come in the order they do, why blending is taught as a separate skill,
what was taken from Engelmann's *Teach Your Child to Read in 100 Easy Lessons*, and
what was deliberately not.

## Running your own copy

It is a static site — HTML, CSS and plain JavaScript, no build step, no dependencies,
no backend.

```bash
git clone <this repo> && cd reading-coach && python3 -m http.server 8000
```

Then open `http://localhost:8000`.

To publish your own copy free: push to GitHub, then **Settings → Pages → Deploy from
branch → main / (root)**. The `.nojekyll` file is already there. It works offline once
loaded, and installs to the iPad home screen as a full-screen app.

Recording sounds in your own voice needs the microphone, which browsers only allow on
a real `https://` address — so it works on a Pages site like the one above, but not
from a file opened off your disk.

```
index.html              the shell
css/app.css             every colour and size, as CSS variables
js/data/phonemes.js     the 99 graphemes, their order, and the word splitter
js/data/levels.js       the words, sentences and stories, by level
js/data/worlds.js       the four worlds: palette, map, landscape, cast
js/data/method.js       the explanation of the sequence, as data
js/engine.js            mastery tracking and the lesson builder
js/screens.js           every screen, and the adult/child script on it
js/app.js               routing and the lesson loop
js/art.js               the animals and the small furniture
tools/validate.js       checks nothing is shown before it is taught
```

Run `node tools/validate.js` after editing any word list.

Fonts are [Andika](https://software.sil.org/andika/), Nunito and Quicksand, all under
the SIL Open Font License. Everything else is original.

MIT licensed. Fork it, change the words, change the colours, use it with your own kids.
