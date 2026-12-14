# What if Germany won WW2? (English Short, script v2: comedy rewrite)

v1 (`whatif_germany_ww2_en.md`) was rejected by the creator as a list of points with no sarcasm, fun or
story. v2 is told as one story by a sarcastic narrator who roasts the man in charge. The facts are the same
and checked. No line or joke is taken from the reference (`docs/refs/whatif_germany_ww2_analysis.md`): our
own gags (the save file, "Genius." with gold stars, the facepalming generals, Napoleon in an ice block,
Stalin's grain train, the scientists' boat, the Mongols).

- 239 spoken words. That's about 87 s at 165 wpm (the reference's pace: it ran 248 words in 89.5 s) or 96 s
  at 150 wpm, plus a 1 s silence. If the VO comes out slow, cut "Next door, Stalin, still building tanks"
  first
- Rules kept: no Nazi symbols (plain grey uniforms, no armband, eagle, runes or swastika; flags are plain
  grey), no Holocaust joke (one serious line, comedy stops for it), every named person is an AI illustration
  and labelled, SFX only and no music

## How it's built for animation

Almost everything happens on ONE set: a war-room table with a big toy map of Europe, toy tanks, boats and
trains. That's our strength (maps) and keeps the build to one set plus pop-in characters.

Running gags, so every beat lands on a picture:
1. **"Genius."** After each blunder the narrator says it flat, and a gold star sticker slaps onto Hitler's
   forehead (sticker SFX). Stars pile up: 1, 2, 3, and a 4th after he has already "won".
2. **The generals.** Three generals stand behind him. One more facepalms each blunder; at the bomb all three,
   plus Göring.
3. **The save file.** A retro game box: LOAD SAVE 1940, then RELOAD for the flip, and the ending plays like
   a game restarting into the loop.

Cast: Hitler (comic, pompous, small), three generals, Göring (round, nervous), Churchill (cigar, scowl),
Napoleon (cameo, frozen in ice), Stalin (cameo on a train), Uncle Sam (factory), a small crowd of scientists,
Genghis Khan (cameo).

## Hooks (scored with `hookscore.py`)

```
A  What if Germany won World War 2? You fix 3 blunders, it wins, and then you watch the winner fall apart.
   SPECIFICITY 96 · ADDRESS 66 · STAKES 36 · CURIOSITY 41 · BREVITY 100 · VERDICT 55 WORKABLE
   formula: The Question · weakest: STAKES

B  What if Germany won World War 2? You'd have to fix 3 blunders so dumb his own generals facepalmed. Then it gets worse.
   SPECIFICITY 91 · ADDRESS 46 · STAKES 36 · CURIOSITY 41 · BREVITY 100 · VERDICT 52 WEAK
   formula: The Question · weakest: STAKES
```

A scores higher and is the one in the script. B is funnier and opens the facepalm gag in the first second;
if the creator prefers it, it swaps in with no other change.

## Script, beat by beat

Times at 165 wpm.

**0:00 to 0:08 · Hook**
> What if Germany won World War 2? You fix 3 blunders, it wins, and then you watch the winner fall apart.

[ON SCREEN: frame 0 is the payoff picture, already moving: Hitler standing ON the toy map of Europe, now
painted all grey, planting a plain grey flag and cheering. On "3 blunders", three red X's stamp onto the
map. On "fall apart", the table cracks under his boots and he wobbles.]

**0:08 to 0:10 · The turn**
> So let's load Hitler's save. 1940.

[ON SCREEN: a retro game box pops up: LOAD SAVE: 1940 [YES]. Click SFX, the picture rewinds VHS-style to
the war room: Hitler at the table, three generals behind him.]

**0:10 to 0:23 · Blunder 1, Dunkirk**
> May. His tanks have the British army cornered at Dunkirk, and he says: stop. Göring promised his planes
> would finish them. They did not. Britain sent fishing boats and yachts, and got 338,000 soldiers out.
> Genius.

[ON SCREEN: toy tanks roll up to the beach where tiny British soldiers huddle. Hitler slaps a STOP sign on
the table, tanks screech (brake squeal). Göring salutes, chest out: "Relax." Toy planes buzz in, circle and
miss everything. A parade of fishing boats, rowing boats and a man in a captain's hat on a yacht ferries the
soldiers away, a counter rolling to 338,000. "Genius.": gold star 1 slaps onto Hitler's forehead; general 1
facepalms.]

**0:23 to 0:38 · Blunder 2, Russia in June**
> June 1941. He invades the Soviet Union. You know who else invaded Russia in June? Napoleon. How'd that
> go? By December: Moscow, snow, summer uniforms. And Stalin had been shipping him grain and oil right up to
> the invasion. Genius.

[ON SCREEN: calendar page tears to 22 JUNE. Hitler sweeps a big arrow east with a crayon. On "Napoleon", the
camera pans to a block of ice on the map with Napoleon frozen inside, giving a tiny thumbs-down. Snow dumps
on the map; a toy soldier in shorts and a T-shirt shivers outside Moscow. Then the camera finds a little
train from Stalin still chugging INTO Germany loaded with grain sacks and oil barrels, Stalin waving from
the engine. "Genius.": star 2, general 2 facepalms.]

**0:38 to 0:50 · Blunder 3, war on America**
> Then Japan bombs Pearl Harbor, and he declares war on America too. Nobody made him. The treaty only covered
> Japan getting attacked. So he picks a fight with the biggest factory on Earth. Genius.

[ON SCREEN: a small explosion far off in the Pacific corner of the map. Hitler, not wanting to be left out,
grabs a megaphone toward America. On "the treaty", a contract unrolls with one line highlighted. Pull out
across the ocean to a gigantic factory with Uncle Sam at the gate, rolling up his sleeves as tanks and
planes pour out of it nonstop. "Genius.": star 3, general 3 facepalms.]

**0:50 to 0:59 · The flip**
> Reload. The tanks keep rolling. Churchill refuses to quit, because he's Churchill, but it's our what-if,
> so Britain signs. No Russia. No America. Germany wins.

[ON SCREEN: the game box: RELOAD. Everything rewinds. Tanks roll on to the beach. Churchill, arms crossed,
cigar clenched, shakes his head; a giant hand (the narrator's) holds a pen to him; he signs, furious. On "No
Russia", the arrow east erases; on "No America", the megaphone is snatched away. "Germany wins": confetti,
the map turns grey, Hitler dances on the table.]

**0:59 to 1:05 · The serious line**
> One thing we're not joking about: in this world, the Holocaust doesn't stop.

[ON SCREEN: the confetti freezes mid-air and everything drains to dark. No characters, no SFX, plain white
caption only. One second of silence.]

**1:05 to 1:16 · Midpoint re-hook: now he has to keep it**
> Now he has to keep it. Every country he took fights back. Next door, Stalin, still building tanks. And
> America builds the atomic bomb, with scientists who fled his Europe. Genius.

[ON SCREEN: back in the war room, colour returns. Hitler tries to hold the whole grey map down with his
arms; little fires and fists pop up from every country under his hands, like whack-a-mole. Over the border,
Stalin's train now runs the other way, stacked with tanks. A boat crosses the Atlantic full of scientists
with chalkboards; on the far side, a desert flash. "Genius.": star 4, and all three generals plus Göring
facepalm at once.]

**1:16 to 1:23 · Precedent, the Mongols**
> The Mongols tried this. Biggest land empire ever. Within forty years of Genghis Khan's death, it broke into
> four.

[ON SCREEN: the map rolls east into Asia; Genghis Khan rides across an enormous one-colour empire. On "broke
into four", the empire snaps into four coloured pieces like a chocolate bar (snap SFX), each piece sliding
away.]

**1:23 to 1:28 · Close, into the loop**
> So it cracks, Germany shrinks back to one country, and somebody, somewhere, starts wondering...

[ON SCREEN: back to Europe; the grey map cracks along the old borders and the pieces fall away until only
Germany is left. The game box: GAME OVER. CONTINUE? [YES]. Click, and it cuts straight to frame 0, so the
loop reads "...starts wondering / What if Germany won World War 2?"]

## Facts behind the jokes, for checking before the VO

- Dunkirk: the halt order of 24 May 1940 (Hitler approved Rundstedt's halt). Göring assured Hitler the
  Luftwaffe could destroy the trapped forces. Operation Dynamo (26 May to 4 June 1940) got about 338,000
  Allied soldiers out, helped by civilian "little ships" such as fishing boats and pleasure craft
- Barbarossa began 22 June 1941. Napoleon crossed into Russia on 24 June 1812. The German army lacked winter
  clothing at Moscow in December 1941
- Under the German-Soviet commercial agreement (February 1940), Soviet grain and oil deliveries ran right up
  to the invasion
- Pearl Harbor: 7 December 1941. Germany declared war on the US on 11 December 1941. The Tripartite Pact only
  bound Germany to help if Japan was attacked, and Japan attacked first
- Many Manhattan Project scientists had fled Nazi-ruled or fascist Europe (Szilárd, Teller, Bethe, Fermi).
  First atomic test: 16 July 1945
- Genghis Khan died in 1227; by the early 1260s the empire had split into four khanates
- "Britain signs" and everything after the reload is the what-if. The script says so out loud ("it's our
  what-if")

## SEO (unchanged from v1)

Title: **What If Germany Won WW2?** (title checker 100/100). Backups: "Germany Wins WW2. Then What?" and
"The 3 Mistakes That Lost Germany WW2". The script now says "Hitler" once, so "what if Hitler won ww2"
matches the VO as well as the tags. The description, tags, hashtags and pinned comment are in
`whatif_germany_ww2_en.md`.
