# Verification

Use Python 3.12 with Playwright. Run from the repository root after rebuilding.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
python tests/smoke.py
```

Set DVOR_CHROME to a local Chromium executable if needed. Tests use ephemeral browser contexts. The smoke test writes tests/encounter.png.

The web check probes walking segments, entrances, central room aisles, exit prompts, transport arrivals, and save restoration, and picking chapter 1 up again after a reload. It directly positions the player in most scenes and uses known answers to exercise story and errand transitions. It does not walk every mission or cover every choice combination. The standalone check walks up to Kirill and pays him with the keyboard.

## Chapter 1

`python tests/chapter1.py` plays it every way there is, with the same keys and buttons you'd use: paying, the buttons by the door, the ball, the hole in the fence, the long way round, being caught, Viktor stepping in, and being late. Give it a folder and it saves pictures.

## Act 1

`python tests/act1.py` plays chapters 2 to 10 with the same keys and buttons, once with each set of answers, and checks that every line has a voice. Then it comes back to every part of every chapter, and tries getting it wrong: losing the match, going off on the map, knocking badly, losing Kirill. Give it a folder and it saves pictures, and then `4,9` for only those chapters.

## Act 2 and the people in the yard

`python tests/act2.py` does the same for chapters 11 to 20 and everybody who could do with a hand. It plays the football as well, so how the matches come out is different every time, and it hides from the torch. It also walks off in the middle of every part, rooms and matches included, and checks nothing's left behind. Give it a folder or `-`, and then `11,20` for only those chapters, or `0` for only the people in the yard.

## Act 3 and the market

`python tests/act3.py` does the same for chapters 21 to 30 and the four people at the market. It gets every puzzle wrong once before it gets it right, sets the clock both ways, walks up to the hen without running, and checks that the market's back the way it was when you go back to an old chapter. Give it a folder or `-`, and then `21,30` for only those chapters, or `0` for only the market.

## Act 5 and two more people

`python tests/act5.py` does the same for chapters 41 to 50. It pushes the snow off the ice, plays the hockey and loses a game on purpose, finds the boy in the dark by listening and nothing else, draws a signature with the mouse, gets every puzzle wrong once, and walks off halfway through the snow and the match. Give it a folder or `-`, and then `41,50` for only those chapters, or `0` for only the people in the yard.

`python tests/later.py 6` does the same for chapters 51 to 60, and `7`, `8`, `9` and `10` do the other acts. `tests/puzzles.js` knows the answer to every puzzle in them, and a wrong answer to each. Act 10 is played to all four endings. It needs a voice file for every line, and it says which ones are missing. Give it a folder or `-`, and then `81,90` for only those chapters, or `0` for only the people in the yard. An act takes about half an hour.

## What follows from what

`python tests/story.py` plays the chapters an outside reader found holes in, with the decisions that made the holes. It checks who says what, that nobody quotes something you never said, and what the notebook makes of it. Then it reads the whole notebook for two hundred different lives.

## Act 4 and three more people

`python tests/act4.py` does the same for chapters 31 to 40. It gets every puzzle wrong once, gets caught on the way to the bus on purpose, checks you're yourself again after the part where you're Kirill, and checks what Escape does in a puzzle. Give it a folder or `-`, and then `31,40` for only those chapters, or `0` for only the people in the yard.

`tests/release.py` and `tests/check.py` start from whichever chapter comes after the acts that are scenes.

## Beta 0.2.0 release checks

```sh
python tests/release.py
```

The standalone release check does a whole favour with the keyboard, reloads, verifies a walkable cross-city route, exercises football physics, buys and drives a hatchback, exits safely, purchases business upgrades and confirms both adult sandbox and campaign saves. For the full campaign coverage, `tests/check.py` exercises any chapter that isn't a scene yet, and that every favour has somebody to ask, somewhere to stand and words to say. It uses test positioning and known solutions to cover all transitions without manually playing every route or every possible choice combination.

## Beta 0.3.1 movement regression checks

Run `node tests/gait.cjs` to check the skinned model's planted foot height and world-space stance stability for the child, adult and caretaker. Run `python tests/touch.py` to exercise the actual keyboard and emulated phone touch controls, walking/running transitions and stationary state. The browser test now inspects the visible CPU-deformed mesh vertex buffers and checks NPC skinning, rather than only testing the invisible skeleton. Mobile tests use Chromium touch emulation.

The gait regression now tests the actual CPU-deformed mesh throughout complete human-motion cycles and the heel/toe rolling contact reference. Keyboard and mobile touch tests cover acceleration, running, stopping and the rendered mesh.

## Beta 0.3.2 building regression

Run `python tests/facades.py` to audit every mapped building footprint, including slopes, and actual generated window-bearing wall vertices at several locations. It also checks the foundation mesh and foliage/terrain materials.

## Streets

Run `python tests/streets.py` to hold the height feet use up against the ground that's drawn, at 5,000 spots round each of nine places, two of them railway, and to check that no grass grows out of a pavement, no lamp post stands in a path or on a track, no car is parked across a crossing and no wagon stands inside another.

Run `python tests/town.py` after changing anything about what stands in the streets. It puts up every bench, tree and fence in the city at once, and checks that none of them is in a road or a path, in front of a door, on a track, or on the way the game guides you along.

## When things go wrong

Run `python tests/trouble.py` to check what's said when there's no 3D graphics, the browser's old or the connection's gone, that a bad frame or a mistake in a scene doesn't stop the game, that the keys work with a Russian keyboard, and that a save with something odd in it still loads.

Run `python tests/favours.py` to do every favour from act 4 onwards twice, once getting it wrong first, and to walk off in the middle of each. Name some to do just those: `python tests/favours.py race,sofa`. `tests/favours.js` knows how.

Run `python tests/rough.py` to mess about in every chapter and every side quest: skipping, double-clicking, wandering off, opening the map in the middle of things and loading the game again. It checks that everything put into a save comes out of it. Give it a number for different dice, then the first and last chapter, and `phone` for a phone's screen: `python tests/rough.py 7 20 30 phone`. Chapter 0 is the side quests. About five minutes for the lot.
