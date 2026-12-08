/* Reading Coach — the 15-level road to reading.
 *
 * Each level: the sounds it introduces (from phonemes.js), any new CONCEPT
 * (blending, blends, syllables, prefix strategy), the words that first become
 * readable, decodable sentences, and mini-stories.
 *
 * Hard rule: a word may only appear at a level where every one of its
 * graphemes has already been taught. `npm test` equivalent: open
 * tools/validate.js — it fails loudly if this is ever violated.
 *
 * Sentences in Levels 1-6 are deliberately all lowercase: the child has only
 * met lowercase letters. Capitals are taught as a concept in Level 7.
 *
 * A word may carry an explicit segmentation after a pipe, when automatic
 * splitting would get it wrong:   cake|c-a@a_e-k-e@silent
 */
(function (RC) {
  'use strict';

  var LEVELS = [];
  function L(def) { LEVELS.push(def); return def; }

  /* ================================================================== */
  L({
    n: 1, title: 'First Sounds', world: 'meadow',
    goal: 'Eight sounds, and the one skill everything rests on: blending.',
    teach: 'This level is 90% blending. Knowing the sounds is easy; pushing them together without stopping is the whole ballgame. Expect to spend two to four weeks here, and do not move on until she can blend a new three-sound word she has never seen.',
    concepts: [{
      id: 'blend', title: 'Blending', icon: 'slide',
      how: 'Put your finger under the first letter and slide it slowly along while she holds each sound: "mmmaaattt". Then sweep your finger fast and say "now say it fast!" — "mat!"',
      watch: 'The one thing that must not happen is a pause between sounds. "mmm — aaa — t" is three words, not one. If she pauses, do not correct her words, just slide your finger more smoothly and model it yourself first.'
    }],
    words: 'at am it if mat sat fat rat ram rim rid dad mad sad sit fit dim did mist fist fast mast raft trim',
    sentences: [],
    stories: []
  });

  /* ================================================================== */
  L({
    n: 2, title: 'All the Letters', world: 'meadow',
    goal: 'Every single letter, and her first real sentences.',
    teach: 'Twenty-six sounds is a lot, but blending is already in place, so this level moves faster than Level 1. Keep the daily session at 10–15 minutes even when it is going well — stopping while she still wants more is what makes her come back tomorrow.',
    tricky: ['a', 'I', 'the', 'is'],
    words: 'on hot dot got not rod rot top hop mop pop pot pod job jog log dog fog cot cop cod box fox ox nod lot mob rob sob ' +
      'up us mug mud bug bud but bun bus cut cup cub gum gun hug hut hum jug rug run rub sun sum nut tub tug dug fun ' +
      'get let met net pet set wet yet vet bed fed led red beg leg peg hen men pen ten den bet jet web yes yum yap ' +
      'had hat cat cab bat bad bag nag van vat wag jam map pat tap cap nap lap fan man ran can tan pan gas wax tax zap ' +
      'big bit bib win wig hit him hid lid lit kid kit tin fin pin pig pit zip six mix fix jig in an and ' +
      'quit quiz hand sand band land bend send mend lend ' +
      'went end until past spend blob bent ' +
      'drink mom pond pup rag snug soft swam wind plank hundred|h-u-n-d-r-e-d',
    sentences: [
      'a cat sat.', 'a big dog ran.', 'i am sad.', 'dad had a hat.',
      'a cat and a dog.', 'i can hop.', 'a bug bit a cat.', 'i am hot.',
      'a man ran up.', 'a pig and a hen.', 'dad got a big jug.',
      'i can sit on a mat.', 'a red hat and a tan cap.', 'a fat cat sat on a bed.',
      'i can hug a cat.', 'a nut in a cup.', 'a man and a van.',
      'i can get a mop.', 'a hen sat on a log.', 'a pup and a pig and a hen.'
    ],
    stories: [{
      title: 'the cat on the mat',
      lines: ['a cat sat on a mat.', 'a bug sat on the cat.', 'the cat got mad.', 'the bug ran and ran.', 'the cat sat on the mat.']
    }, {
      title: 'dad and the big dog',
      lines: ['dad had a big dog.', 'the dog ran in the mud.', 'dad got a rag.', 'the dog ran up a log.', 'dad ran and ran.', 'the dog is in the tub.']
    }]
  });

  /* ================================================================== */
  L({
    n: 3, title: 'Double Letters', world: 'woodland',
    goal: 'ff, ll, ss, zz — and the day s decides to say "zzz".',
    teach: 'Nothing new to say out loud here, so this level is a breather. Use it to get her reading <b>fluently</b>: go back through Level 2 words until she reads them without sounding out. Speed matters — a child who sounds out every word has no attention left for meaning.',
    tricky: ['his', 'has', 'as'],
    concepts: [{
      id: 'fluency', title: 'Reading it again', icon: 'rewind',
      how: 'After she reads a word or sentence correctly, say "again, a bit faster" and have her read it two more times.',
      watch: 'This feels pointless and it is the highest-value thing in the whole app. Sounding out is not reading; recognising instantly is.'
    }],
    words: 'off puff cuff stiff cliff fell bell hill will fill tell sell doll ' +
      'miss kiss less mess pass grass class boss loss buzz fizz jazz fuzz ' +
      'dogs|d-o-g-s@s_z legs|l-e-g-s@s_z bugs|b-u-g-s@s_z pigs|p-i-g-s@s_z hens|h-e-n-s@s_z hugs|h-u-g-s@s_z digs|d-i-g-s@s_z ' +
      'cats mats hats cups nuts pots bats ' +
      'still cross roll ' +
      'all|all ball|b-all call|c-all fall|f-all hall|h-all tall|t-all wall|w-all small|s-m-all stall|s-t-all',
    sentences: [
      'his dog is big.', 'the cat is on the bed.', 'a bell fell off.',
      'dad has a red cup.', 'the dog digs in the mud.', 'his hat is tan.',
      'i miss his big dog.', 'a bug is in the grass.', 'the pigs run up the hill.',
      'his pup is in a mess.', 'i can pass the ball.', 'the hens sit on the log.',
      'dad will fill the tub.', 'a bug can buzz.', 'the ball fell in the mud.'
    ],
    stories: [{
      title: 'the bell on the hill',
      lines: ['a bell sat on a hill.', 'the wind hit the bell.', 'the bell fell off the hill.', 'it fell in the grass.', 'dad got the bell.', 'the bell is on the hill.']
    }]
  });

  /* ================================================================== */
  L({
    n: 4, title: 'Two Letters, One Sound', world: 'woodland',
    goal: 'sh, ch, th, wh, ck, ng — and the first properly useful sentences.',
    teach: 'Digraphs are the first time two letters team up, and children take to it quickly if you are consistent: always point at <b>both</b> letters at once and never let her sound them separately. This level unlocks <b>the</b>, <b>this</b>, <b>that</b>, <b>with</b> — suddenly real sentences are possible.',
    tricky: ['to', 'was', 'of', 'said', 'do', 'my', 'wash'],
    words: 'ship shop shed shut shell fish dish wish cash dash mash rush hush shin shot ' +
      'chip chop chin chat chest much such rich lunch bench chug ' +
      'this that them then with|w-i-th thin|th2-i-n thick|th2-i-ck path|p-a-th2 bath|b-a-th2 moth|m-o-th2 math|m-a-th2 cloth|c-l-o-th2 ' +
      'when which whip whiz ' +
      'duck luck truck stuck sock rock lock dock clock block shock kick sick lick pick trick brick stick chick neck peck check speck back pack sack track snack black quack ' +
      'sing ring king wing long song bang hang rang bring thing|th2-i-ng sung hung lung ' +
      'bunch punch munch ranch branch than|th-a-n splash crack',
    sentences: [
      'the fish is in the dish.', 'this is my sock.', 'that duck is big.',
      'the cat sat with the dog.', 'i wish i had a truck.', 'the king is on the ship.',
      'dad said the shop is shut.', 'i can pick up the stick.', 'the chick is in the shed.',
      'this bug is thin.', 'the clock is black.', 'that is a big fish.',
      'i can sing a song.', 'the duck is in the bath.', 'dad will fix the lock.',
      'the dog ran with a stick.', 'i had lunch with dad.', 'the moth is on the cloth.'
    ],
    stories: [{
      title: 'the fish and the duck',
      lines: ['a fish sat in a pond.', 'a duck sat on the pond.', 'the duck said, "i wish i had a fish."', 'the fish said, "i wish i had a wish!"', 'the fish went in the pond.', 'the duck had lunch in the shed.']
    }, {
      title: 'the truck on the hill',
      lines: ['dad had a big red truck.', 'the truck went up the hill.', 'the truck got stuck in the mud.', 'dad and i did tug and tug.', 'the truck went bang!', 'then the truck went to the shed.']
    }]
  });

  /* ================================================================== */
  L({
    n: 5, title: 'Sounds in a Row', world: 'river',
    goal: 'No new sounds — four and five sounds in one word. stop, frog, mask, stump.',
    teach: 'No new letters this whole level. The difficulty is purely memory: she has to hold four sounds in her head while she blends them. This is where children look like they have gone backwards. They have not — the task got harder. Slow the slider down, do fewer words, stay warm.',
    concepts: [{
      id: 'blends', title: 'Two sounds squashed together', icon: 'stack',
      how: 'For <b>stop</b>, cover the "op" with your thumb and get "st" first. Then uncover and slide the whole word.',
      watch: 'She will drop the second sound — "sop" for "stop", "sip" for "slip". Do not say "no". Say "listen: sssslllip. Say it with me," then let her do it alone.'
    }],
    words: 'stop drop frog spot slot plot grand plant flat flag glad slam clap trap grab crab snap spin swim twin drip slip trip grin skin skid ' +
      'print mint hint lift gift drift melt belt felt help held kept left best nest rest test vest west pest desk next ' +
      'step stem sled slept jump bump lump stump skunk trunk plum plug drum ' +
      'must just dust rust dusk husk cost lost last task mask milk silk ' +
      'brush crush flash crash trash fresh shelf split sprint strap strong scrub stand',
    sentences: [
      'the frog is on the plant.', 'stop at the big step.', 'the skunk ran to the trunk.',
      'i must get my mask.', 'dad will scrub the pot.', 'the sled went fast.',
      'i can swim and jump.', 'the crab is in the sand.', 'that plum is fresh.',
      'the nest is on the shelf.', 'i had a drink of milk.', 'the frog went splash.',
      'help! the trash fell!', 'the twin pups slept in the sun.', 'i can grab the stick.'
    ],
    stories: [{
      title: 'the frog and the pond',
      lines: ['a frog sat on a flat rock.', 'splash! the frog went in the pond.', 'a fish swam past.', 'the frog did jump and jump.', 'then the frog went to rest.', 'the frog slept on the flat rock.']
    }, {
      title: 'the best nest',
      lines: ['a hen must get a nest.', 'the hen got a stick and a bit of grass.', 'the wind went rush and the nest fell.', 'the hen did not stop.', 'the hen got a fresh stick.', 'the nest is on a branch.', 'it is the best nest!']
    }]
  });

  /* ================================================================== */
  L({
    n: 6, title: 'The Sneaky e', world: 'river',
    goal: 'Silent e, and five long vowels. cake, kite, home, cute.',
    teach: 'The first big "aha" of English. One script, used every single time: point at the e, say "this e is silent — and it reaches back and makes the a say its <b>name</b>." Then read the word without the e (<b>cap</b>), add the e, read it again (<b>cape</b>). Do that pair trick with ten words and she will own it.',
    tricky: ['go', 'no', 'so', 'he', 'me', 'we', 'be', 'she', 'have', 'come', 'some', 'one', 'give', 'live', 'gone'],
    concepts: [{
      id: 'vce-pairs', title: 'The e changes everything', icon: 'swap',
      how: 'Write the pair: <b>cap → cape</b>, <b>hop → hope</b>, <b>Tim → time</b>, <b>cub → cube</b>. Read the short one, add the e, read the long one.',
      watch: 'If she reads <b>cape</b> as "cap", do not say wrong. Cover the e, let her read "cap", then uncover it: "and now the e makes it say its name."'
    }],
    words: 'cake make take bake lake wake name game came same made fade late gate date plate skate ' +
      'shape tape cape grape snake plane brave save wave cave gave shave ' +
      'kite bike like time five dive drive hide ride side wide line mine nine pine shine smile white bite quite ' +
      'home bone stone hole mole pole note rope hope joke smoke broke stove drove woke ' +
      'ate move spade fine mile those|th-o@o_e-s@s_z-e@silent ' +
      'nose|n-o@o_e-s@s_z-e@silent rose|r-o@o_e-s@s_z-e@silent hose|h-o@o_e-s@s_z-e@silent ' +
      'these|th-e@e_e-s@s_z-e@silent cute mule tube cube rule',
    sentences: [
      'I can bake a cake.', 'the kite went up and up.',
      'he came home.', 'she made a big cake.', 'the snake is on the stone.',
      'we can ride a bike.', 'I like this game.', 'the rose is red.',
      'he gave me a grape.', 'the plane went past.', 'we have five cups.',
      'take the plate to dad.', 'she woke up late.', 'I hope we can go.',
      'the mole made a hole.', 'this rule is no fun.'
    ],
    stories: [{
      title: 'the snake and the lake',
      lines: ['a snake came to a lake.', 'he had to get a drink.', 'a big fish swam up.',
        '"go home," said the fish. "this lake is mine."', 'the snake did not like that.',
        '"I will take a drink," he said. "and then I will go home."',
        'so the snake had a drink.', 'and then he went home.']
    }, {
      title: 'the cake on the plate',
      lines: ['mom made a cake.', 'she set it on a plate.', 'the cake was on the plate at nine.',
        'at five, the cake was not on the plate!', 'the dog sat next to the plate.',
        'he had cake on his nose.', 'mom had to bake a cake.', 'and the dog did not get some.']
    }]
  });

  /* ================================================================== */
  L({
    n: 7, title: 'Longer Words', world: 'forest',
    goal: '-ed, -ing, -es, and words with two parts. rabbit, sunset, jumping.',
    teach: 'Two new tools, and they work together. First: a word ending is a <b>chunk</b>, never letters — cover it with your thumb, read the base word, then uncover it. Second: a long word is two short words — put your thumb between <b>rab</b> and <b>bit</b>. Children who learn to chunk stop being afraid of long words, and that fear is what stalls most readers.',
    tricky: ['they', 'are', 'you', 'your', 'what', 'want', 'who', 'there', 'does', 'from', 'were', 'something'],
    concepts: [{
      id: 'caps', title: 'Big letters', icon: 'Aa',
      how: 'Show her <b>A a</b>, <b>B b</b>, <b>M m</b> together: "same sound, just a big one. Big letters start a sentence and start a name."',
      watch: 'Do not drill all 26. Teach the ones she meets. She will absorb the rest.'
    }, {
      id: 'chunk', title: 'Cover the ending', icon: 'thumb',
      how: 'For <b>jumping</b>: thumb over <b>ing</b>, read "jump", slide the thumb away, "jumping".',
      watch: 'Never let her sound out e-d or i-n-g as letters. They are one piece.'
    }, {
      id: 'syllables', title: 'Two short words',  icon: 'split',
      how: 'For <b>sunset</b>, cover <b>set</b> and read "sun", then cover <b>sun</b> and read "set", then run them together.',
      watch: 'Nearly every long word in English is just short words holding hands.'
    }],
    words: 'jumped asked mixed kicked packed picked locked helped missed wished rushed brushed ' +
      'filled hugged yelled spilled smelled landed wanted lasted rested melted ended lifted ' +
      'jumping resting helping standing picking kicking singing bringing sinking ' +
      'boxes wishes dishes buses foxes benches lunches ' +
      'sunset catnip napkin mitten kitten rabbit puppet basket picnic tennis muffin pumpkin ' +
      'cannot upset zigzag hotdog bathtub sandbox cobweb dentist insect index magnet helmet velvet tablet contest',
    sentences: [
      'The rabbit jumped up.', 'I helped Dad with the dishes.',
      'They are standing in the grass.', 'The kitten is in the basket.',
      'We had a picnic at sunset.', 'What is in the box?',
      'She packed six napkins.', 'The insect landed on my hand.',
      'He wished to get a red bike.', 'You can have the muffin.',
      'I am singing in the bathtub.', 'The puppet is in the sandbox.',
      'Dad lifted the big pumpkin.', 'There are six foxes in the shed.',
      'The rabbit rushed to the shed.', 'Who wants a hotdog?'
    ],
    stories: [{
      title: 'The Rabbit and the Pumpkin',
      lines: ['A rabbit ran up to a pumpkin.', 'The pumpkin was big and fat.',
        '"I want that pumpkin," said the rabbit.', 'He did tug and tug.',
        'The pumpkin did not move.', 'So the rabbit got his six kids.',
        'They did tug and tug and tug.', 'The pumpkin rolled off the hill!',
        'It landed with a bang.', 'And the rabbits had lunch and lunch and lunch.']
    }, {
      title: 'The Kitten in the Basket',
      lines: ['Mom had a basket of socks.', 'A kitten jumped in the basket.',
        'She rested on the socks.', 'Then she went to rest.',
        'Mom picked up the basket.', '"My socks are singing!" said Mom.',
        'The kitten yelled, "Help!"', 'Mom was glad.',
        'And the kitten kept the basket.']
    }]
  });

  /* ================================================================== */
  L({
    n: 8, title: 'Word Endings', world: 'forest',
    goal: 'tch, dge, -le, y saying "eye" and "ee", and cold / find / most.',
    teach: 'A clean-up level. The patterns here are all about the <b>ends</b> of words, plus the small family where a vowel says its name with no silent e to explain it (<b>cold</b>, <b>find</b>, <b>most</b>). Teach that family as a group of five rimes and let her collect them like stickers.',
    tricky: ['because', 'could', 'would', 'should', 'other', 'mother', 'father', 'brother', 'here', 'both'],
    words: 'catch match patch hatch fetch witch ditch pitch kitchen ' +
      'bridge badge edge judge fudge dodge hedge ledge ' +
      'table little apple bottle candle handle puddle jungle simple middle cattle saddle ' +
      'my by fly try cry dry sky shy why spy sly ' +
      'happy funny puppy sunny silly windy lucky candy penny empty twenty plenty ' +
      'wild|w-ild child|ch-ild mild|m-ild cold|c-old@ild old|old@ild gold|g-old@ild hold|h-old@ild ' +
      'told|t-old@ild sold|s-old@ild bold|b-old@ild find|f-ind@ild kind|k-ind@ild mind|m-ind@ild ' +
      'most|m-ost@ild post|p-ost@ild host|h-ost@ild colt|c-olt@ild bolt|b-olt@ild jolt|j-olt@ild',
    sentences: [
      'My puppy is funny.', 'Try to catch the ball.', 'The candle is on the table.',
      'It is cold, so I will hold your hand.', 'Can you find my little apple?',
      'Why is the sky so black?', 'The witch sat on the bridge.',
      'Mother told me to be kind.', 'I did not mind the puddle.',
      'Most of the candy is gone.', 'The wild colt ran past the hedge.',
      'That silly puppy is in the kitchen.', 'I would like a bottle of milk.',
      'My brother is twenty.', 'The old judge had fudge at lunch.'
    ],
    stories: [{
      title: 'The Puppy and the Puddle',
      lines: ['My puppy is called Patch.', 'Patch is funny and silly.',
        'It was windy and cold and wet.', 'There was a big puddle by the hedge.',
        '"Do not go in that puddle," I told him.', 'Patch did not mind me.',
        'He jumped in with a splash!', 'Then he ran in the kitchen.',
        'Mother was not happy.', 'But Patch was the best puppy in the land.']
    }, {
      title: 'The Bridge in the Jungle',
      lines: ['An old bridge sat in the jungle.', 'It was simple: six planks and a rope.',
        'A little bug wanted to cross.', 'But the bridge was wet and wild in the wind.',
        '"I will be bold," said the bug.', 'She went step by step by step.',
        'In the middle, the bridge went crack.', 'The bug held on and did not let go.',
        'Then she was on the other side.', 'And she told the bugs in the jungle.']
    }]
  });

  /* ================================================================== */
  L({
    n: 9, title: 'Bossy r', world: 'mountain',
    goal: 'ar, or, er, ir, ur. car, fork, her, bird, turn.',
    teach: 'When r follows a vowel it takes over, and the vowel gives up its own sound. Say that out loud: "the r is bossy." The gift of this level is that <b>er</b>, <b>ir</b> and <b>ur</b> all say the same thing — tell her so plainly, it is three spellings for one sound and she only has to learn one.',
    tricky: ['their', 'where', 'people', 'water', 'very', 'many', 'any', 'every', 'work', 'warm', 'walk'],
    words: 'car far jar star bar barn yarn farm arm art part dark park shark sharp card hard yard ' +
      'start smart chart garden market harvest ' +
      'for fork corn horn born torn short sport storm forest north|n-or-th@th2 ' +
      'her fern herd winter summer letter better sister under number dinner hammer ladder ' +
      'bird girl shirt first third dirt swirl birth|b-ir-th@th2 ' +
      'turn hurt burn curl church surf burst purse nurse fur ' +
      'more|m-or-e@silent sort|s-or-t morning|m-or-n-ing person|p-er-s-o-n master|m-a-s-t-er ' +
      'never|n-e-v-er river|r-i-v-er after|a-f-t-er',
    sentences: [
      'The car is parked in the dark.', 'Her bird sat on the fork.',
      'We went to the farm in the summer.', 'The girl ran first.',
      'My sister is under the ladder.', 'There is corn in the garden.',
      'The storm hurt the old barn.', 'I got a letter from my brother.',
      'Where is the third card?', 'The nurse was very kind.',
      'Many people were at the market.', 'Turn left at the church.',
      'The shark swam in the dark water.', 'It is hard to start a car in a storm.'
    ],
    stories: [{
      title: 'The Bird in the Barn',
      lines: ['A little bird lived in an old barn.', 'Every winter the barn was dark and cold.',
        'The bird did not like winter.', 'So she went to the garden for yarn.',
        'She got red yarn, and black yarn, and some soft fur.',
        'She made her nest in the barn.', 'That winter a hard storm hit the farm.',
        'The wind went past the barn with a hiss.', 'But the bird was snug in her nest.',
        'And in the summer, she had six little birds.']
    }, {
      title: 'Market Morning',
      lines: ['Every morning we go to the market.', 'My sister wants corn.',
        'My brother wants a jar of jam.', 'I want a short stick of candy.',
        'Dad wants to park the car, but the car park is hard to get in.',
        'So we park far off, by the church.', 'We go past the garden and the farm.',
        'At the market I get my candy.', 'And a letter for Mother, from her sister.',
        'It is the best part of the summer.']
    }]
  });

  /* ================================================================== */
  L({
    n: 10, title: 'Vowel Teams', world: 'mountain',
    goal: 'ee, ea, ai, ay, oa, ow, igh. see, team, rain, play, boat, snow, night.',
    teach: 'Two vowels walking together. The old rhyme ("when two vowels go walking, the first one does the talking") is right about half the time, which makes it a bad rule and a useful hint. Better: teach each team as its own chunk, and teach her to <b>flex</b> — try one sound, and if the word is not a word she knows, try the other.',
    tricky: ['been', 'again', 'eye', 'great', 'break', 'head', 'bread', 'ready', 'air', 'own', 'hear', 'today'],
    concepts: [{
      id: 'flex', title: 'Try it the other way', icon: 'flex',
      how: 'When she reads a word and it is not a real word, say: "that is not a word you know — try the other sound."',
      watch: 'This single habit is what separates a child who decodes from a child who reads. Praise the <b>flex</b>, not just the right answer.'
    }],
    words: 'see bee tree three|th@th2-r-ee free green sheep sheet feet feel deep keep need seed feed ' +
      'week meet sweet sleep street queen cheek teeth|t-ee-th@th2 ' +
      'eat team read meat beach each seat heat leaf clean dream cream steam speak beak peach teach reach ' +
      'rain paint sail tail nail train brain chain wait main plain ' +
      'play day stay way say may tray gray clay away|a-w-ay ' +
      'boat road soap coat goat toast float coach throat|th@th2-r-oa-t ' +
      'snow slow grow show blow low row yellow window pillow ' +
      'light night right high might sight bright fight tight ' +
      'agree|a-g-r-ee please|p-l-ea-s@s_z-e@silent sweep|s-w-ee-p sea crow beep asleep story|s-t-or-y@y_e',
    sentences: [
      'I can see three green trees.', 'We play in the snow all day.',
      'The sheep went to sleep in the rain.', 'Keep the boat on the water.',
      'My feet are clean.', 'The train went up the street at night.',
      'Can I eat the last peach?', 'She read a story by the bright light.',
      'The goat ate my yellow coat!', 'It might rain again today.',
      'I had a dream of a queen.', 'Stay on the road and go slow.',
      'The little bird sat on the window.', 'We need three sheets and a pillow.'
    ],
    stories: [{
      title: 'The Sheep on the Road',
      lines: ['One day a sheep went for a walk.', 'She went past the green hill and on to the road.',
        'A truck came up the road. Beep! Beep!', '"You cannot sleep on the road," said the man.',
        '"I am not asleep," said the sheep. "I am reading."',
        'And it was right. She had a story of the sea.',
        'The man read the story with her, right there on the road.',
        'Then he gave her a ride home in his truck.',
        'Each week the sheep waits by the road.', 'And each week the man reads to the sheep.']
    }, {
      title: 'The Boat and the Storm',
      lines: ['Dad and I had a little green boat.', 'We went at night to see the light on the water.',
        'The sea was clean and still.', 'Then the rain came.',
        'The rain came hard and the boat went up and up.',
        '"Keep low," said Dad. "And hold on tight."',
        'I held on so tight my hands hurt.', 'The light on the beach showed us the way back.',
        'We got home wet and cold and very happy.',
        'And in the day, we went again.']
    }]
  });

  /* ================================================================== */
  L({
    n: 11, title: 'The oo Family', world: 'coast',
    goal: 'oo (moon and book), ew, ue, ui, au, aw, augh.',
    teach: 'Six spellings, two sounds, and one of them has a twin. Lean hard on flexing here: <b>oo</b> is the first spelling she meets that genuinely has two jobs, and the strategy "try one, then the other, keep the one that is a word" will carry her through the rest of English.',
    tricky: ['two', 'four', 'once', 'only', 'put', 'push', 'full', 'pull', 'shoes'],
    words: 'moon food soon room zoo pool spoon broom noon roof cool tool ' +
      'tooth|t-oo-th@th2 smooth|s-m-oo-th book good look took cook foot wood stood hook shook brook ' +
      'new few flew chew grew drew blew crew ' +
      'blue glue true clue fruit suit ' +
      'haul launch fault|f-au-l-t vault|v-au-l-t salt|s-all@all-t ' +
      'saw draw yawn lawn claw crawl straw dawn hawk ' +
      'caught|c-augh-t taught|t-augh-t too hoot stool loose|l-oo-s@s_z-e@silent',
    sentences: [
      'The moon is cool and bright.', 'I took a good book to my room.',
      'Can you draw a blue hawk?', 'We saw a few new boats.',
      'Put your foot on the stool.', 'The crew flew to the zoo.',
      'My tooth is loose!', 'She caught the ball with one hand.',
      'There is fruit and food in the room.', 'The straw broom is by the pool.',
      'He taught me to draw a moon.', 'Two spoons and four forks, please.',
      'The brook ran past the wood.', 'I only had a little salt.'
    ],
    stories: [{
      title: 'The Moon and the Pool',
      lines: ['There was a little pool in the wood.', 'Every night the moon came and sat in the pool.',
        'A frog saw the moon in the water.', '"Look!" he said. "A new light!"',
        'He took a big jump and went in with a splash.', 'But the moon was gone.',
        'The frog stood in the cool water and saw only his own foot.',
        'Then the water went smooth and still.', 'And the moon came back.',
        '"You cannot catch the moon," said a bird in the tree.',
        '"I see," said the frog. "But it is good to look."']
    }, {
      title: 'The Hawk Who Could Not Draw',
      lines: ['A hawk wanted to draw.', 'She got a straw and some blue food paint.',
        'But a hawk has claws, and claws cannot hold a straw.',
        'She drew a moon. It was a blob.', 'She drew a tree. It was a blob too.',
        '"I am no good at this," said the hawk.',
        'A crow flew to the tree and had a look.', '"Those are not blobs," said the crow. "That is the moon in a pool."',
        'The hawk had a long look at her drawing.', 'And then she drew twenty more.']
    }]
  });

  /* ================================================================== */
  L({
    n: 12, title: 'Noisy Vowels', world: 'coast',
    goal: 'oi, oy, ou, ow. coin, boy, cloud, cow.',
    teach: 'These two are the sounds you make when you drop something (<b>ow!</b>) and when you are pleased (<b>oy!</b>). Act them out — they are the easiest sounds in English to remember because they are the sounds people actually make. Then put <b>snow</b> and <b>cow</b> side by side and flex between them.',
    tricky: ['about', 'our', 'young', 'enough', 'country', 'touch'],
    words: 'coin boil join point soil spoil oil noise|n-oi-s@s_z-e@silent ' +
      'boy toy joy enjoy royal ' +
      'out cloud found round sound ground shout house count proud loud couch ' +
      'mouth|m-ou-th@th2 south|s-ou-th@th2 ' +
      'cow|c-ow@ow2 down|d-ow@ow2-n now|n-ow@ow2 how|h-ow@ow2 town|t-ow@ow2-n ' +
      'brown|b-r-ow@ow2-n crown|c-r-ow@ow2-n clown|c-l-ow@ow2-n growl|g-r-ow@ow2-l ' +
      'owl|ow@ow2-l flower|f-l-ow@ow2-er power|p-ow@ow2-er shower|sh-ow@ow2-er ' +
      'mouse|m-ou-s-e@silent',
    sentences: [
      'The brown cow is down by the house.', 'A boy found a coin in the soil.',
      'The owl made a loud sound.', 'How now, brown cow?',
      'We went to town in the rain shower.', 'I count ten flowers in the ground.',
      'The clown had a crown and a round red mouth.',
      'Do not shout in the house.', 'The cloud is big and gray.',
      'My toy boat is on the couch.', 'She was proud of her new crown.',
      'Our town is about three miles south.', 'The oil did spoil the soil.'
    ],
    stories: [{
      title: 'The Owl and the Clown',
      lines: ['An owl lived in a tree just out of town.', 'Every night she went "hoot" at the moon.',
        'One night a clown came down the road.', 'He had a crown, a round red mouth, and very loud shoes.',
        '"Why do you shout at the moon?" said the clown.',
        '"I am not shouting," said the owl. "I am singing."',
        '"Then I will sing too," said the clown.',
        'And he did, in a sound like a cow in a storm.',
        'The owl put her head under her wing.',
        'But she let him stay, because he had come such a long way.',
        'And now, every night, the town can hear them both.']
    }, {
      title: 'The Coin in the Ground',
      lines: ['A boy dug in the soil by his house.',
        'His spade hit something hard.', 'It was round and brown and dirty.',
        'He took it to the water and gave it a wash.', 'It was a coin!',
        'On one side was a crown. On the other side was an owl.',
        '"This is old," said his dad. "It is as old as our town."',
        'The boy did not spend it.', 'He keeps it in a box on his shelf.',
        'And when he is down, he takes it out and holds it, and feels proud.']
    }]
  });

  /* ================================================================== */
  L({
    n: 13, title: 'Sleeping Letters', world: 'night',
    goal: 'kn, wr, mb, gn, ph — and the day c and g go soft.',
    teach: 'Two different ideas. The silent letters are simple: tell her the letter is asleep and move on, there is no rule worth learning. Soft c and g are better: "c before e, i or y says sss" is nearly always true, and it is her first taste of a <b>rule</b> that pays off.',
    tricky: ['friend', 'door', 'floor', 'answer', 'island'],
    words: 'knee know knock knife knight knot knit ' +
      'wrist write wrong wrap wreck ' +
      'lamb thumb climb crumb ' +
      'sign gnaw ' +
      'phone graph photo dolphin ' +
      'city|c@c_s-i-t-y@y_e ice|i@i_e-c@c_s-e@silent face|f-a@a_e-c@c_s-e@silent ' +
      'race|r-a@a_e-c@c_s-e@silent place|p-l-a@a_e-c@c_s-e@silent space|s-p-a@a_e-c@c_s-e@silent ' +
      'nice|n-i@i_e-c@c_s-e@silent mice|m-i@i_e-c@c_s-e@silent rice|r-i@i_e-c@c_s-e@silent ' +
      'dance|d-a-n-c@c_s-e@silent prince|p-r-i-n-c@c_s-e@silent pencil|p-e-n-c@c_s-i-l circle|c@c_s-ir-c-le ' +
      'gem|g@g_j-e-m giant|g@g_j-i-a-n-t page|p-a@a_e-g@g_j-e@silent cage|c-a@a_e-g@g_j-e@silent ' +
      'large|l-ar-g@g_j-e@silent change|ch-a@a_e-n-g@g_j-e@silent orange|o-r-a-n-g@g_j-e@silent ' +
      'magic|m-a@a_e-g@g_j-i-c wrote',
    sentences: [
      'I know how to write my name.', 'The knight had a knife and a lamb.',
      'My friend has a nice photo of a dolphin.', 'Do not knock on that door.',
      'There is ice on the floor.', 'The mice ran in a large circle.',
      'He wrote the wrong page.', 'She can climb with one thumb.',
      'The giant sat down in the city.', 'I will change my socks.',
      'A prince gave her an orange.', 'The dolphin did a nice jump in the air.',
      'My knee hurts, so I will not dance.', 'Can you write with a pencil?'
    ],
    stories: [{
      title: 'The Knight and the Giant',
      lines: ['A knight came to a city with a wrong name.',
        'The sign said: THE CITY OF NICE MICE.',
        'But there were no mice. There was a giant.',
        'The giant sat on the city wall and gnawed on an orange.',
        '"Where are the mice?" said the knight.',
        '"I do not know," said the giant. "I only got here this week."',
        'The knight put down his knife. The giant put down his orange.',
        'And then, from under the door of a little house, came a mouse.',
        'And then one more. And then a hundred.',
        '"They were hiding from you," said the knight.',
        '"From me?" said the giant, and a large drop ran down his face.',
        'So the knight wrote a new sign: THE CITY OF NICE MICE AND ONE NICE GIANT.']
    }]
  });

  /* ================================================================== */
  L({
    n: 14, title: 'Word Builders', world: 'night',
    goal: 'un-, re-, dis-, mis-, -er, -est, -ly, -ful — and how to break a long word.',
    teach: 'Now the long words fall over. The strategy is always the same and she should be able to say it herself: <b>take off the front, take off the end, read what is left, put it back together.</b> Do it out loud with your thumbs over each piece. A child who owns this can read words she has never met, which is the whole point.',
    tricky: ['laugh', 'busy', 'half', 'minute', 'build'],
    concepts: [{
      id: 'peel', title: 'Peel the word',
      icon: 'peel',
      how: 'For <b>unhappiness</b>: thumb over <b>un</b>, thumb over <b>ness</b>, read <b>happy</b>, then put the pieces back one at a time.',
      watch: 'Say the strategy out loud every time until she says it before you do.'
    }],
    words: 'undo|un-d-o unhappy|un-h-a-p-p-y@y_e unlock|un-l-o-ck unkind|un-k-ind@ild ' +
      'unpack|un-p-a-ck unfit|un-f-i-t ' +
      'redo|re-d-o retell|re-t-e-ll reread|re-r-ea-d return|re-t-ur-n refill|re-f-i-ll repay|re-p-ay ' +
      'repaint|re-p-ai-n-t ' +
      'dislike|dis-l-i@i_e-k-e@silent disagree|dis-a-g-r-ee distrust|dis-t-r-u-s-t ' +
      'mistake|mis-t-a@a_e-k-e@silent misplace|mis-p-l-a@a_e-c@c_s-e@silent mistrust|mis-t-r-u-s-t ' +
      'faster bigger farmer teacher painter singer winner harder softer ' +
      'fastest biggest longest kindest|k-ind@ild-e-s-t hardest ' +
      'slowly quickly badly sadly gladly softly kindly ' +
      'helpful playful restful thankful|th@th2-a-n-k-ful ' +
      'hopeful|h-o@o_e-p-e@silent-ful',
    sentences: [
      'My teacher is the kindest person I know.',
      'I will unlock the door slowly.',
      'That was a mistake, so I will redo it.',
      'The farmer has the biggest pumpkin in the county.',
      'She ran faster than her brother.',
      'Do not misplace your helmet.',
      'He was unhappy, but then he was hopeful.',
      'The painter worked quickly and badly.',
      'I disagree with you, and that is fine.',
      'Please return my book when you have read it.',
      'The winner was the slowest runner of all.',
      'Unpack your bag and put it away.'
    ],
    stories: [{
      title: 'The Painter Who Was Unhappy',
      lines: ['There was a painter who was never happy with her work.',
        'She painted a boat. "The boat is bent," she said, and she painted it again.',
        'She repainted it six times.', 'Her teacher came to look.',
        '"Why do you keep redoing it?" she asked.',
        '"Because it is not the best," said the painter.',
        '"It will never be the best," said her teacher. "It only has to be yours."',
        'The painter did not agree. Not that day.',
        'But she did stop repainting the boat.',
        'And when she hung it on the wall, it was bent, and she was glad.']
    }]
  });

  /* ================================================================== */
  L({
    n: 15, title: 'The Last Chunks', world: 'night',
    goal: '-tion, -sion, -ture, eigh, ei, ough. The words that look impossible.',
    teach: 'The finish line. These are shapes, not rules — teach them as whole chunks and say so: "English is being silly here, so we just learn the picture." Then the only thing left is mileage: real books, every day, out loud, for the rest of her childhood.',
    tricky: ['ocean', 'special', 'thought', 'also', 'sure'],
    words: 'action fiction ' +
      'station|s-t-a@a_e-tion nation|n-a@a_e-tion motion|m-o@o_e-tion lotion|l-o@o_e-tion ' +
      'vision|v-i@i_e-sion division|d-i@i_e-v-i@i_e-sion ' +
      'picture capture mixture ' +
      'nature|n-a@a_e-ture future|f-u@u_e-ture ' +
      'eight|eigh-t weigh|w-eigh sleigh|s-l-eigh eighty|eigh-t-y@y_e ' +
      'ceiling|c@c_s-ei-l-ing receive|re-c@c_s-ei-v-e@silent ' +
      'though|th-ough through|th@th2-r-ough rough|r-ough tough|t-ough cough|c-ough enough|e-n-ough',
    sentences: [
      'The train left the station at eight.',
      'I took a picture of the ocean.',
      'It was tough, though I did it.',
      'Nature has a sort of magic in it.',
      'We went through the garden to the station.',
      'There is a light on the ceiling.',
      'She did the division in her head.',
      'Eighty people were at the station.',
      'That is enough action for one day.',
      'The road was rough, so we went slowly.'
    ],
    stories: [{
      title: 'The Station at the End of the Line',
      lines: ['At the end of the line there is a station with no name.',
        'The train stops there once a day, at eight in the morning.',
        'No one gets on. No one gets off.',
        'But the station master sweeps the floor, and waters the flowers, and waits.',
        'One day a girl got off the train.', 'She had a bag and a book and no coat.',
        '"Is this the end of the line?" she asked.',
        '"It is," said the station master. "Though it is also the start of it, if you come the other way."',
        'The girl thought about that for a long minute.',
        'Then she sat down on the bench and read her book until the light went.',
        'And in the morning, she helped him sweep the floor.']
    }]
  });

  /* ================================================================== *
   * Tricky (irregular) words: what to tell the child, word by word.
   * Every one of these is shown with a "tricky" badge so she learns that
   * the code is not broken, it is just being suspended for this one word.
   * ================================================================== */
  var TRICKY_NOTES = {
    a: 'In a sentence we say it quickly: "uh".',
    I: 'The one capital she needs early. It says its name.',
    is: 'The s says "zzz" here.', as: 'The s says "zzz" here.', his: 'Another s saying "zzz".', has: 'Another s saying "zzz".',
    the: 'Say "thuh". Learn it by sight — it is the most common word in English and worth the shortcut.',
    to: 'The o says "oo".', do: 'The o says "oo".',
    was: 'Nothing about it is regular. Learn the shape.',
    of: 'The f says "vvv".', said: 'Learn it by sight: "sed".',
    my: 'The y says "eye". She will meet that properly in Level 8.',
    go: 'The o says its name.', no: 'The o says its name.', so: 'The o says its name.',
    he: 'The e says its name.', me: 'The e says its name.', we: 'The e says its name.', be: 'The e says its name.',
    she: 'The e says its name.',
    have: 'The silent e is there, but the a stays short. Odd one out.',
    come: 'The o says "uuu".', some: 'The o says "uuu".', one: 'Say "wun". Completely irregular.',
    give: 'The i stays short.', live: 'The i stays short (as in "live here").',
    they: 'The ey says "ay".', are: 'Say "ar".', you: 'Learn the shape.', your: 'Say "yor".',
    what: 'Say "wot".', want: 'Say "wont".', who: 'Say "hoo".', there: 'Say "thair".',
    does: 'Say "duz".', from: 'The o says "uuu".',
    because: 'Four chunks: be-cause. Learn it by sight.',
    could: 'Say "cood".', would: 'Say "wood".', should: 'Say "shood".',
    other: 'The o says "uuu".', mother: 'The o says "uuu".', father: 'The a says "ah".',
    brother: 'The o says "uuu".',
    their: 'Say "thair". Same sound as there, different word.',
    where: 'Say "wair".', people: 'Say "pee-pul".', water: 'Say "wor-ter".',
    very: 'Regular, really — just quick.', many: 'Say "men-ee".', any: 'Say "en-ee".',
    every: 'Say "ev-ree".',
    been: 'Say "bin".', again: 'Say "a-gen".', eye: 'Say "eye". Three letters, one sound.',
    great: 'The ea says "ay".', break: 'The ea says "ay".',
    head: 'The ea says "eh".', bread: 'The ea says "eh".', ready: 'The ea says "eh".',
    two: 'Say "too". The w is asleep.', four: 'Say "for".', once: 'Say "wunce".',
    only: 'The o says its name.', put: 'The u says "oo" (as in book).',
    push: 'The u says "oo" (as in book).', full: 'The u says "oo" (as in book).',
    pull: 'The u says "oo" (as in book).',
    about: 'The first a is a lazy "uh".', our: 'Say "ow-er".', young: 'Say "yung".',
    enough: 'Say "ee-nuff".', country: 'Say "cun-tree".', touch: 'Say "tuch".',
    friend: 'Say "frend". The i is asleep.', door: 'Say "dor".', floor: 'Say "flor".',
    sure: 'Say "shore".', answer: 'The w is asleep.', island: 'The s is asleep.',
    wash: 'Say "wosh". The a goes odd after w.',
    gone: 'Say "gon". The silent e does not do its job here.',
    were: 'Say "wur".', something: 'Two words holding hands: some + thing.',
    here: 'Say "heer".', both: 'The o says its name.',
    work: 'Say "wurk". The o goes odd after w.',
    warm: 'Say "worm". The a goes odd after w.',
    walk: 'Say "wawk". The l is asleep.',
    laugh: 'Say "laff".', busy: 'Say "bizzy".', half: 'Say "haff". The l is asleep.',
    minute: 'Say "min-it".', build: 'Say "bild". The u is asleep.',
    air: 'Say "air". The ai team is doing something odd next to the r.',
    own: 'The o says its name.', hear: 'Say "heer".',
    today: 'The first o is a lazy "tuh".', shoes: 'Say "shooz".',
    also: 'Say "awl-so".',
    ocean: 'Say "oh-shun".', special: 'Say "spesh-ul".', thought: 'Say "thort".'
  };

  /* ================================================================== *
   * What a parent should expect, and when. Shown on the progress map.
   * Session counts assume one 10-15 minute session a day, and they are
   * ranges because children are not machines.
   * ================================================================== */
  var MILESTONES = [
    { level: 1,  sessions: [10, 30],   label: 'Blends her first word',
      detail: 'Sliding three sounds together without a pause. This is the single hardest step in learning to read, and the one worth being patient about.' },
    { level: 2,  sessions: [25, 60],   label: 'Reads her first sentence',
      detail: '"a cat sat on a mat." All 26 letter sounds, and short sentences she can read unaided.' },
    { level: 4,  sessions: [50, 95],   label: 'Reads her first little story',
      detail: 'Digraphs open up real text. Six-line stories with "the", "this", "that", "with".' },
    { level: 6,  sessions: [75, 140],  label: 'Reads simple books on her own',
      detail: 'Silent e roughly doubles the words she can decode. This is where most children start picking up books unprompted.' },
    { level: 8,  sessions: [115, 190], label: 'Not scared of long words',
      detail: 'Chunking and syllable-splitting. She can have a go at a word she has never seen.' },
    { level: 10, sessions: [150, 250], label: 'Reads most picture books',
      detail: 'Vowel teams. At this point the gap is vocabulary and stamina, not decoding.' },
    { level: 13, sessions: [230, 360], label: 'Decodes like a 2nd grader',
      detail: 'Essentially every regular spelling pattern in English. What is left is mileage: real books, out loud, every day.' },
    { level: 15, sessions: [285, 420], label: 'Finished the code',
      detail: 'Nothing left to teach but fluency and vocabulary, which come from reading, not from lessons.' }
  ];

  /* ---- index and helpers -------------------------------------------- */
  var ph = RC.phonemes;

  function buildWord(token, level) {
    var parts = token.split('|');
    var w = parts[0], seg = parts[1] || null;
    var units = ph.split(w, seg);
    var ids = ph.ids(units);
    var first = units[0] && units[0].g;
    return {
      word: w, seg: seg, units: units, ids: ids, level: level,
      syllables: ids.filter(function (id) { var g = ph.get(id); return g && g.vowel; }).length || 1,
      startsContinuous: !!(first && first.continuous),
      sounds: ids.length,
      tier: ids.length <= 3 ? (first && first.continuous ? 1 : 2) : 3
    };
  }

  var allWords = [], wordIndex = {}, allTricky = [];
  LEVELS.forEach(function (lv) {
    lv.graphemes = ph.forLevel(lv.n);
    lv.concepts = lv.concepts || [];
    lv.tricky = lv.tricky || [];
    lv.sentences = lv.sentences || [];
    lv.stories = lv.stories || [];
    lv.wordList = (lv.words || '').split(/\s+/).filter(Boolean).map(function (t) {
      var w = buildWord(t, lv.n);
      allWords.push(w); wordIndex[w.word] = w;
      return w;
    });
    lv.tricky.forEach(function (t) {
      allTricky.push({ word: t, level: lv.n, note: TRICKY_NOTES[t] || '', tricky: true });
    });
  });

  var trickyIndex = allTricky.reduce(function (m, t) { m[t.word.toLowerCase()] = t; return m; }, {});

  /* A child who can read "paint" and has been taught -ed can read "painted".
   * So rather than listing every inflected form, we work out whether a word
   * is a known base plus a regular ending, and when that ending was taught.
   * Doubling (hug -> hugged), drop-e (hope -> hoped) and y->i (happy ->
   * happier) are Level 14, because that is where the spelling changes are
   * taught; the plain additions are Level 3 (-s) and Level 7 (-ed, -ing). */
  var ENDINGS = [
    { suf: 'ies',  stems: function (w) { return [w.slice(0, -3) + 'y']; },                       level: 14 },
    { suf: 'es',   stems: function (w) { return [w.slice(0, -2), w.slice(0, -1)]; },             level: 7 },
    { suf: 's',    stems: function (w) { return [w.slice(0, -1)]; },                             level: 3 },
    { suf: 'ied',  stems: function (w) { return [w.slice(0, -3) + 'y']; },                       level: 14 },
    { suf: 'ed',   stems: function (w) { return [w.slice(0, -2), w.slice(0, -1)]; },             level: 7 },
    { suf: 'ed',   stems: function (w) { return [dedouble(w.slice(0, -2))]; },                   level: 14 },
    { suf: 'ing',  stems: function (w) { return [w.slice(0, -3), w.slice(0, -3) + 'e']; },       level: 7 },
    { suf: 'ing',  stems: function (w) { return [dedouble(w.slice(0, -3))]; },                   level: 14 },
    { suf: 'er',   stems: function (w) { return [w.slice(0, -2), w.slice(0, -1), dedouble(w.slice(0, -2))]; }, level: 14 },
    { suf: 'est',  stems: function (w) { return [w.slice(0, -3), w.slice(0, -2), dedouble(w.slice(0, -3))]; }, level: 14 },
    { suf: 'ly',   stems: function (w) { return [w.slice(0, -2)]; },                             level: 14 },
    { suf: 'y',    stems: function (w) { return [w.slice(0, -1), dedouble(w.slice(0, -1))]; },   level: 8 },
    { suf: 'ful',  stems: function (w) { return [w.slice(0, -3), w.slice(0, -3) + 'e']; },       level: 14 },
    { suf: 'ness', stems: function (w) { return [w.slice(0, -4)]; },                             level: 14 }
  ];
  /* "hugg" -> "hug", but only when the last two letters really are a double */
  function dedouble(stem) {
    var n = stem.length;
    return (n >= 3 && stem[n - 1] === stem[n - 2]) ? stem.slice(0, -1) : '';
  }

  /** The level at which `word` first becomes readable. 99 = never. */
  function availableAt(word) {
    var bare = String(word).toLowerCase().replace(/[^a-z']/g, '');
    if (!bare) return 99;
    var best = 99;
    if (wordIndex[bare]) best = Math.min(best, wordIndex[bare].level);
    if (trickyIndex[bare]) best = Math.min(best, trickyIndex[bare].level);
    for (var i = 0; i < ENDINGS.length; i++) {
      var e = ENDINGS[i];
      if (bare.slice(-e.suf.length) !== e.suf) continue;
      var stems = e.stems(bare);
      for (var j = 0; j < stems.length; j++) {
        var st = stems[j];
        if (!st || st.length < 2) continue;
        var b = wordIndex[st] || trickyIndex[st];
        if (b) best = Math.min(best, Math.max(b.level, e.level));
      }
    }
    return best;
  }

  RC.levels = {
    all: LEVELS,
    get: function (n) { return LEVELS[n - 1]; },
    words: allWords,
    wordIndex: wordIndex,
    tricky: allTricky,
    trickyIndex: trickyIndex,
    milestones: MILESTONES,
    trickyNotes: TRICKY_NOTES,
    availableAt: availableAt,
    /** Everything readable at or below a level. */
    wordsUpTo: function (n) { return allWords.filter(function (w) { return w.level <= n; }); },
    trickyUpTo: function (n) { return allTricky.filter(function (t) { return t.level <= n; }); },
    /** Split a sentence into display tokens, flagging tricky words. */
    tokenize: function (text) {
      return text.split(/\s+/).map(function (raw) {
        var bare = raw.toLowerCase().replace(/[^a-z']/g, '');
        var t = trickyIndex[bare];
        return { raw: raw, bare: bare, tricky: !!t, note: t ? t.note : '' };
      });
    }
  };
})(window.RC = window.RC || {});
