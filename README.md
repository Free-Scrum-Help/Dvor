# ДВОР • The Courtyard

**1.1.1, the whole story, and everybody in it** · Single-player 3D browser game set in Orsha. At thirty-six, Sasha owns every yard in the city but one. There's a washing line across the arch, and a little girl who wants a ruble. At ten, he was on the other side of it.

![Cheryomushki in the game](tests/cover.jpg)

## Play

[Play Orsha online](https://free-scrum-help.github.io/Dvor/?v=v4). Orsha uses a separate save slot.

Download [Dvor.html](https://github.com/Free-Scrum-Help/Dvor/blob/main/Dvor.html) from the repository’s file list using **Download raw file** and open it locally in a recent Chrome or Edge browser with WebGL enabled. The file is self-contained. Alternatively clone the project and run the web build from the repository root.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The web build loads local files and needs no package installation. Keep using the same browser and location for saves. Use the question mark menu to export, import or restore a checkpoint.

## Start in Cheryomushki

Mum leaves for work in eleven minutes, and you've got her keys. Get to her before the clock runs out. There are five ways past the boys at the arch, and they're yours to find. You can be caught, which puts the toll up and costs you a minute, and you can be late. Mum has something to say about whichever way you came. The opening is fictional and the map is for gameplay only.

|Control|Action|
|---|---|
|WASD / arrows · Shift|Walk or run. On a phone, the left thumb walks and runs when it's pushed all the way|
|Drag · Q / C|Turn the camera. On a phone, the right thumb|
|E|Talk, enter, exit, collect or use a desk|
|J · M|Journal and favours · City map|
|F|Return to the objective area|
|R|Switch between story and free roam|
|City life|Start timed deliveries, find postcards and buy collection points after age 19|
|? · Esc|Settings, graphics, lighting and saves · Close menu|

## Read by somebody else (1.1.1)

An outside reader went through all hundred chapters and wrote down everything that didn't follow ([the review](docs/story-review.md)). Most of it was right.

- **What you choose holds.** Turn your father's money down and you still end up owning the market's debts, but now it's the van you paid with. Get to number twelve in time and there's a shelf left. What you cross out of the contract stays crossed out, and what you don't comes back.
- **There's always something else.** When the fund's lawyer asks, you're the one who answers. You'll sign in the end, but you can get something for it first, and it has a price. Say no to them in the summer and they'll have bought what you owe by the autumn, the way you once did to the market.
- **Nobody quotes you saying something you never said**, and nobody's forgotten what you did the night before.
- **Loose ends are tied.** Who cut the net, who cut the wires, who fetched the whole yard, why it was always your arch, and how Dad came to own half.
- **The evidence proves it.** The train ticket, the copier and the date on the apology all say what you're asked to believe.
- The years, the wages and Oleg's scales add up.
- The trail goes round a kiosk that wasn't there when you set off.

![Six of the things that got mended](docs/review.jpg)

## People (1.1)

- **They look at you.** Eyes, heads, eyebrows and hands go with what's being said: they nod, shrug, count on their fingers, laugh, and look away when they'd rather not answer. They listen to each other as well. It's all from Microsoft Rocketbox's own motion capture.
- **There's somebody in the yard.** Two on the bench, a game of dominoes that's been going since 1971, washing, sweeping, children and pigeons. They've got something to say about what you've done, and it changes as the story does. You can sit down.
- **Fifteen new favours**, from act 4 to the end: race a bus, get a sofa round a corner, teach Viktor to waltz, go fishing with Kirill, scrape twenty years of notices off a board, stand in goal, photograph three real buildings in Orsha from where somebody else stood, find a phone by ear, tell your neighbours apart by their feet, drive Mum round by shops that aren't there any more, change a light bulb, season somebody's soup, find your own height on a door. And once it's all over, supper.
- **Rooms you could live in.** Wallpaper, lace, oilcloth, carpets, the yard out of the kitchen window, a river on the calendar, labels on everything in the shop, and a wall the children painted after they won the cup.
- The puck stays inside the boards when you skate along them with it.
- **The hundred old errands are gone.** They were from before there was a story. Nothing you've done is lost.

![Who's in the yard, and how they move](docs/people.jpg)

![The fifteen new favours](docs/favours.jpg)

![The new pictures, in their rooms](docs/rooms.jpg)

## Mended (1.0.1)

- **Saves don't get lost.** After the queue in chapter 26, or the welding in act 4, the game wrote down a number it then wouldn't accept, and started you again from chapter 1. Now an odd number in a save is put right, and if a save really won't load it's kept to one side.
- **A mistake doesn't black out the screen.** One bad frame used to stop the game for good. It carries on now, a scene that goes wrong starts that part again, and your game's saved either way.
- **It doesn't fill up.** Voices, faces, rooms and props all used to stay loaded from the first chapter to the last. Only what's needed stays now.
- **The keys work whatever alphabet the keyboard's set to**, and Ctrl+R is the browser's again.
- **If it can't start, it says why**: no 3D graphics, an old browser, or no connection.
- If the connection drops in the middle of the story, it carries on without voices and faces, and they come back when it does.

## The whole story (1.0)

A hundred chapters, from a ruble under an arch in 2000 to the same arch in 2026. Every line's spoken, in English. What you choose comes back: who opened the twelve doors, who comes to your party, who turns up at midnight with a ball, and which of the four endings you can have.

Acts 6 to 10 are new:

### Act 10, Right of way

![Act 10](docs/act-10.jpg)

Chapters 91 to 100. Dad's on the board, Orsha's under glass, and there's an old lady who won't go. `src/actten.js` is the chapters, the four endings and what happened to everybody afterwards.

### Act 9, Cold storage

![Act 9](docs/act-9.jpg)

Chapters 81 to 90. Somebody wants to pay for everything, and they've only sent a lawyer. `src/actnine.js` is the chapters: a stone you skim across the Dnieper, a vote in a hat, seven shops in one night, the smallest print on page nine, a promise in eight pieces, and three offers for a shop that isn't for sale.

### Act 8, The takeover

![Act 8](docs/act-8.jpg)

Chapters 71 to 80. Gleb's shops are empty, and he wants to have lunch. `src/acteight.js` is the chapters. `src/highrooms.js` is the boardroom, the restaurant, the cold store, Pasha's shop, the ballroom, the model of the city and the flat on the nineteenth floor.

### Act 7, Twelve keys

![Act 7](docs/act-7.jpg)

Chapters 61 to 70. Twelve branches, a loan in dollars, and one key too many. `src/actseven.js` is the chapters, and `src/depot.js` is number twelve, the rain, and the map of the town with your branches on it.

### Act 6, Left luggage

![Act 6](docs/act-6.jpg)

Chapters 51 to 60. A counter on platform one, a suitcase nobody's collected since 1996, and a man who never gets off the train. `src/actsix.js` is the chapters, and `src/counter.js` is the counter, the carriage and the platform. `src/laterjobs.js` is three more people who could do with a hand.

## Act 5, Borrowed ice (0.9)

![Act 5](docs/act-5.jpg)

Chapters 41 to 50. It's 2007, Sasha's seventeen and captain of a hockey team with no ice, and the new sponsor at the Ice Arena has got a name everybody knows.

- `src/rink.js` is the inside of the Ice Arena: ice you slide on, snow you push off it, skates, sticks, helmets, and a scoreboard that keeps the score. The building outside is the real one, where it really is.
- `src/actfive.js` is the chapters: skates from a box, a rivet that's come loose, a photograph that ends up in the paper, a boy who didn't come home, soup in the right order, a game against Vitebsk, supper laid for two, a contract you sign with your own hand, and the last schoolbag.
- `src/icejobs.js` is two more people who could do with a hand: a man with half a tune, and a photographer who's been paid to lose somebody.
- The hockey is the football from act 2 on ice (`src/match.js`), so everything slides and the puck comes back off the boards.

## Act 4, The workshop (0.8)

![Act 4](docs/act-4.jpg)

Chapters 31 to 40. It's 2005, Sasha's fifteen, and he's got a job at the repair works across the road. Kirill's at the next bench, and there's something wrong with his hands.

- `src/workshop.js` is four rooms: the works, its boiler room, Viktor's cupboard, and a garage you've been outside before.
- `src/actfour.js` is the chapters: filing a tooth for a gear wheel, packing a van, giving change to a night shift, welding, putting old repair slips in order, and crossing town with a trolley while two cars look for you. For part of one of them you're Kirill.
- `src/yardjobs.js` is three more people who could do with a hand: a radio, a moped and a pair of skates.
- The works is a real building, and it's where it really is. So are the crossing, the park, and the way to the bus stop.
- Escape in the middle of a puzzle puts the chapter down until you come back to it. It used to leave you standing there with nothing to do.

## Act 3, Market day (0.7)

![Act 3](docs/act-3.jpg)

Chapters 21 to 30. It's 2003, Sasha's thirteen, and Grandma's opened a kiosk on Mira Street. Every stall on the market keeps a blue bag for somebody, except hers.

- `src/market.js` is the market: twelve stalls and a kiosk on a real square in front of a real block. It's there from the start of the game, and it changes as the story does.
- `src/actthree.js` is the chapters: following a bag round a table, serving a queue that only says it once, mending an axle before twelve, matching torn tickets, a round of real doorsteps before dark, and a fire.
- `src/sets.js` has an old man's flat in it, five floors up, with a clock to wind and three photographs on the wall.
- `src/marketjobs.js` is four people at the market who could do with a hand. One of them's lost a hen. In free roam the traders are behind their stalls.

## Act 2, and people to help (0.6)

![Act 2](docs/act-2.jpg)

Chapters 11 to 20 are played, filmed and voiced like act 1. It's 2001, the yard has a football team, and somebody you don't know is paying for the bus. What you answered in act 1 comes back, and so does what you wear.

- `src/match.js` is football you can play: four a side and a keeper each, on the real pitches. Run into the ball to take it, and E shoots, passes, tackles or shouts for it.
- `src/sets.js` is rooms: Mum's kitchen, Grandma's, and the sports hall. Walls only show from the inside, so the camera can stand behind them.
- `src/acttwo.js` is the chapters: the matches, creeping past a man with a torch, clues round a cut net, and working out who's lying.
- `src/acting.js` is what people do with their hands and faces while they talk, and `src/yardlife.js` is who's in the yard when nobody needs it for a scene.
- `src/favours.js` and `src/lastfavours.js` are the favours from act 4 onwards, and the stairs they happen on.
- `src/pictures.js` hangs what's in `assets/pictures/` in the rooms and the yard. Where they came from is in `assets/pictures/CREDITS.md`.
- `src/quests.js` is seven people in the yard who could do with a hand. They wait with a mark over their heads while you're in free roam, and after each chapter you can look round the yard first. They take the place of seven of the old desk jobs.

## Act 1 is a story (0.5)

![Act 1](docs/act-1.jpg)

The opening in 2026 and the first ten chapters are played and filmed out in the yard, and everybody speaks, in English. Every time you get past the man at the gate there's another gate behind him. Your answers come back: who you let onto the pitch, what you did with a ruble you found, whether you signed your name.

- `src/actone.js` is the chapters, one part after another. `src/scene.js` is what they're made with: bringing people in, walking, following, things to do, black screens with words on, and the notebook. If you wander off, or close the game, you start again from the part you were on.
- `src/lines.js` is everything anybody says. The subtitles come from it, and so do the voices.
- The dots on the ground find their own way round hedges, walls and parked cars.
- The notebook in the journal has names and promises in it, and no numbers.

## Real people and Orsha's own buildings (0.4)

![Orsha in the game](docs/orsha.jpg)

- `src/people.js`: everybody has a scanned face and real clothes, and walks, runs, stands about and talks with recorded movement. Sasha is a boy, then a teenager, a young man, and from 28 the man in the suit. Eyes blink, mouths open, and feet land on kerbs and slopes. See [who made them](people/CREDITS.md).
- `src/walls.js` and `src/landmarks.js`: Mira Street's grey brick, the cream houses on Tekstilshchikov Avenue, Lenin Street's coloured render, wooden houses in between, and the college, churches, Real School, mill, arena and Lenin Square on their own plots. See [what each one is based on](docs/orsha-buildings.md).
- `src/streets.js` and `src/grass.js`: the ground has a shape. Kerbs stand 15 cm out of the road and round every corner, come down where a path crosses, and grass banks up behind them. Paths are slabs between edging stones, main streets have paving blocks, lanes between the wooden houses crumble into earth, the railway has sleepers and rails, and grass and fallen leaves grow round you as you walk. Which corner goes where is worked out from the map; where the map shows no pavement along a main street in town, one is added.

## Chapter 1 is a scene (0.4)

![Chapter 1](docs/chapter-1.jpg)

- `src/rope.js` is the whole chapter: the clock, the boys and what they notice, the ball, the buttons by the door, the hole in the fence, and home.
- `src/talk.js` lets anybody talk, anywhere: a camera on them, a voice, a mouth that moves, subtitles and answers. Other chapters can use it.
- Faces have eyes that blink and mouths that open. The yard has its concrete fence, a gate, a carpet frame and a sandpit.
- The pointer says how far it is along the route, not to the next dot.
- Grass slows the car instead of stopping it dead, walls and other cars stop it, and traffic carries on down the next road and brakes for you.
- A thumb stick on phones, and a button that says what it does.
- Voices are made by a computer: see [who they are](voice/CREDITS.md). `tools/voices.py` records them.

## Orsha-Central station (0.3.3)

Rebuilt the station on its exact mapped footprint, distinguishing the short western entrance and taller eastern headhouse. The island plaza, low platform edges, mapped planted beds, kiosks and original static passenger coaches replace the generic grass and building façades. See [station references](docs/orsha-central.md).

## Terrain-safe façades and streets (0.3.2)

- Sample the complete building footprint and triangulated ground; extend windowless plinths down to low ground and align the façade with the horizontal storeys.
- Original photographic-style house, garage, factory and shop surface textures; varied roofs and façade details, new foliage cards, terrain colours, contact shadows, lighting and kerbs.
- Preserve real mapped footprints, campaign routes and locomotion. Building appearances remain artistic approximations rather than a surveyed replica.

## Human locomotion update (0.3.1)

- Replaced the synthetic gait with distance-normalised, retargeted human motion capture for walking and jogging. Natural pelvis height and sway, shoulder counter-rotation, bent arms, heel strikes, foot rolls and relaxed idle breathing are preserved. Foot-contact IK adapts the clips to the player, adult and companions, including uneven terrain.
- Movement accelerates and settles, blends between walking and jogging, and follows input direction without resetting the gait phase.
- Replaced in 0.4 by the recordings that come with the new people.

## Orsha realism and character rendering update (0.3.0)

- Fixed the Three.js r128 material's disabled skinning flag. NPCs use the skinning shader; the player and companion use CPU-deformed visible vertex buffers on both mobile and desktop. Walking and running keep planted soles at the local ground surface.
- The city uses 16,692 mapped building footprints. Building use and documented heights are imported from OpenStreetMap; where tags are absent, height and type are inferred from the footprint. Detached homes, garages, factories, commercial/public buildings and apartment blocks now have separate facade materials.
- The complete mapped extent uses a smoothed Copernicus GLO-30 elevation grid in the same UTM frame as the roads and buildings. Streets, railways, character motion, traffic, entrances and world props follow terrain. The fictional opening courtyard and courts have level foundations for gameplay.
- Orsha Central, the Jesuit College, St Joseph's Church and the Ice Arena have bespoke original external models at their mapped footprints, informed by architectural reference images. Named street signs and rail sleepers/rails use mapped real routes. Landmark models and untagged facades remain approximations, not survey-grade digital twins. Existing quest venues are fictional and unchanged.
- Terrain data: Copernicus DEM GLO-30, source tile [N54 E030](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N54_00_E030_00_DEM/Copernicus_DSM_COG_10_N54_00_E030_00_DEM.tif). © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under the Copernicus DEM licence. Download the tile and run `python src/enrich.py <tile.tif>` after the OSM import. No reference photographs are shipped as landmark textures.
- References: [Orsha Central](https://trainfoto.ru/photo/76918/), [Jesuit College](https://depositphotos.com/stock-photos/%D0%BE%D1%80%D1%88%D0%B0.html), [St Joseph's Church](https://pikabu.ru/story/fotobrodilka_orsha_belarus_10470988), [Ice Arena](https://izocomplast.ru/kompaniya/nashi-obekti/36-ledovyj-dvorets-v-orshe).

## Playable beta 0.3.1

The story follows Sasha from age 10 to 36. There are 100 chapters across ten acts, and 34 favours for the people in between. Chapters have physical item stations, carry tasks, repair interactions and decisions that come back later. There are four endings, and one of them needs at least three people who still talk to you. The company opens at age 19 and grows through six business tiers; players can acquire collection points, hire staff and buy equipment.

- Free roam around the OpenStreetMap-derived Orsha city map with 66 enterable fictional locations, seven football courts, 67 transport stops, six named real landmarks and a pedestrian route graph across the city.
- Buy and drive a hatchback from age 19. Accelerate with W, steer with A/D, brake/reverse with S, and press E when stopped to exit. Grass is slow going, and walls and other cars stop you. Ambient traffic is independent.
- Play the football training challenge, complete timed deliveries, collect postcards or do somebody a favour in free roam.
- Adult free roam is a separate sandbox with 4,500 BYN and a hatchback. It is accessible from the title screen or Help. It does not advance or overwrite the story.
- Save and restore story choices, partially completed room tasks, room position, money, assets, jobs, and company progress. The prior Orsha save schema is supported.
- New photographic-style facade atlas, gabled roofs on suitable small footprints, better sky and lighting, water texture, detailed interior furniture and spatial game sound effects.

The build runs on desktop Chrome or Edge with WebGL enabled. Game interiors, recreation courts, named businesses, ownership and missions are fictional. The depiction uses real building footprints and approximate heights with procedural and AI-generated architecture materials. Visuals are stylised and the 200 tasks share several gameplay systems. The story's voiced, in English. There is no multiplayer or scheduled public transport simulation. The adult sandbox is intended for free exploration, and some transit remains fast travel.

On desktop, hold Shift to run. On mobile, push the stick all the way. Walking and running use distance-matched, grounded foot placement. 

## Develop

Run `python3 build.py` after editing the source. Commit both generated HTML files. Python 3.12 is sufficient for the web and standalone builds. The base geographical database, generated routes and models are included.

- `src/orsha.js` builds the arch and its lighting. `src/rope.js` is chapter 1, `src/actone.js` is the opening and chapters 2 to 10, and `src/talk.js` is how people talk.
- `src/city.js` builds the neighbourhood meshes and collision tests. `src/places.js` supplies entrances, furniture, pedestrians and props.
- `src/game.js`, `src/beta.js`, `src/motion.js` and `src/ui.js` handle jobs, decisions, routes, saves, controls and menus.
- `src/story.py` and `assets/clues.txt` regenerate `assets/story.json`. Run from the project root before rebuilding the HTML.
- `src/people.js` stands people up. `tools/people/bake.py` makes what's in `people/` from Microsoft Rocketbox avatars, and `tools/facades.py` paints the walls in `assets/orsha/`.
- `src/autos.js` is every car, bus and lorry, parked or moving; `src/rails.js` is the railway and its trains. `src/town.js` stands up everything else you see in the streets, yards and gardens.
- `tools/town.py` decides where all of that goes (two minutes) and writes `assets/town.z`. Run it after `tools/streets.py`, which leaves it the shapes of the streets. `tools/plants.py` grows the trees, bushes and hedges, and `tools/things.py` makes the benches, kiosks, fences and playgrounds. What they make is in `town/`.
- `tools/rails.py` lays the railway out from the map and writes `assets/rails.z`. Then `tools/streets.py` works out every kerb, pavement, path, crossing, lamp post and drain (five minutes, needs NumPy and Shapely) and writes `assets/streets.z`; it keeps them off the tracks, so run it second. Run both again after any change to `assets/world.json.gz` or to the doors in `assets/places.json`. `tools/ground.py` makes what's in `assets/ground/`.
- `tools/rolling.py` makes the carriages, engine and wagons in `rail/`. `tools/cars.py <folder with Krysha in it>` makes what's in `cars/` from Krysha's vehicles. Those cars are other people's work under CC BY 4.0: [their makers](cars/CREDITS.md) have to stay credited.
- For a fresh geographical import, run `python src/extract.py belarus-261228.osm.pbf` from the project root with osmium, Shapely 2 and pyproj installed. This extracts Orsha (relation 178128). Run `python src/world.py`, `python src/features.py` and then `python src/routes.py` with NumPy, Pillow, SciPy and scikit-image. Recheck the hand-picked hubs when changing the snapshot. Then run `python tools/rails.py` and `python tools/streets.py`.
- `src/detail.js` adds materials, trees, street details and ambient traffic. See [material credits](assets/materials/CREDITS.md).
- `src/activities.js`, `src/drive.js`, `src/navigation.js`, `src/sport.js` and `src/sfx.js` implement physical tasks, enterprise progression, vehicles, city routing, football, and original sound effects.
- See [test instructions](tests/README.md) for the browser checks.

## Gameplay captures

![Driving a hatchback](tests/driving.jpg)

![Football training](tests/football.jpg)

![Collecting a mission item](tests/carry.jpg)

## Credits

Geodata © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Source [Geofabrik Belarus, 28 December 2026](https://download.geofabrik.de/europe/belarus/belarus-261228.osm.pbf). The transformed database is in assets/world.json.gz, assets/places.json and assets/routes.json. Coordinates use UTM 36N offsets, X east and Z south, relative to 30.42° E, 54.51° N. The people, land ownership, business names and mission locations are fictional. Three.js r128 and Earcut 2.2.4 licences are included in assets.
