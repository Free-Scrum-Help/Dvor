# ДВОР • The Courtyard

**Playable beta 0.2.1** · Single-player 3D browser game set in Orsha. At ten, Sasha has eleven minutes to get home. Two older boys have strung a rope across the courtyard. At thirty-six, Sasha owns the land beneath it.

![Cheryomushki in the game](tests/cover.jpg)

## Play

[Play Orsha online](https://free-scrum-help.github.io/Dvor/?v=beta2walk). Orsha uses a separate save slot.

Download [Dvor.html](https://github.com/Free-Scrum-Help/Dvor/blob/main/Dvor.html) from the repository’s file list using **Download raw file** and open it locally in a recent Chrome or Edge browser with WebGL enabled. The file is self-contained. Alternatively clone the project and run the web build from the repository root.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The web build loads local files and needs no package installation. Keep using the same browser and location for saves. Use the question mark menu to export, import or restore a checkpoint.

## Start in Cheryomushki

Walk towards the rope with W. Press E to speak to Kirill. Find Anya and ring the intercom or ask for Viktor. Follow the gold markers home. At the striped entrance press E, then approach the desk inside and press E again. The chosen friend joins your circle. The opening is fictional and the map is for gameplay only.

|Control|Action|
|---|---|
|WASD / arrows · Shift|Walk or run|
|Drag · Q / C|Turn the camera|
|E|Talk, enter, exit, collect or use a desk|
|J · M|Journal and side quests · City map|
|F|Return to the objective area|
|R|Switch between story and free roam|
|City life|Start timed deliveries, find postcards and buy collection points after age 19|
|? · Esc|Settings, graphics, lighting and saves · Close menu|

## Playable beta 0.2.1

The story follows Sasha from age 10 to 36. There are 100 narrative chapters across ten acts and 100 separately written neighbourhood requests, with individual clues. Chapters have physical item stations, carry tasks, repair interactions, outdoor act finales and decisions with financial, trust and influence consequences. The ending changes with those choices. The company opens at age 19 and grows through six business tiers; players can acquire collection points, hire staff and buy equipment.

- Free roam around the OpenStreetMap-derived Orsha city map with 66 enterable fictional locations, seven football courts, 67 transport stops, six named real landmarks and a pedestrian route graph across the city.
- Buy and drive a hatchback from age 19. Accelerate with W, steer with A/D, brake/reverse with S, and press E when stopped to exit. Vehicles stay on mapped roads. Ambient traffic is independent.
- Play the football training challenge, complete timed deliveries, collect postcards or complete side jobs in free roam.
- Adult free roam is a separate sandbox with 4,500 BYN and a hatchback. It is accessible from the title screen or Help. It does not advance or overwrite the story.
- Save and restore story choices, partially completed room tasks, room position, money, assets, jobs, and company progress. The prior Orsha save schema is supported.
- New photographic-style facade atlas, gabled roofs on suitable small footprints, better sky and lighting, water texture, detailed interior furniture and spatial game sound effects.

The build runs on desktop Chrome or Edge with WebGL enabled. Game interiors, recreation courts, named businesses, ownership and missions are fictional. The depiction uses real building footprints and approximate heights with procedural and AI-generated architecture materials. Visuals are stylised and the 200 tasks share several gameplay systems. There is no recorded dialogue, multiplayer or scheduled public transport simulation. The adult sandbox is intended for free exploration, and some transit remains fast travel.

On desktop, hold Shift to run. On mobile, tap **Run** on the directional pad to toggle running. Walking and running use distance-matched, grounded foot placement. Both clips are included in the exported GLB character models.

## Develop

Run `python3 build.py` after editing the source. Commit both generated HTML files. Python 3.12 is sufficient for the web and standalone builds. The base geographical database, generated routes and models are included.

- `src/orsha.js` stages the arch, characters, dialogue, lighting and two opening paths.
- `src/city.js` builds the neighbourhood meshes and collision tests. `src/places.js` supplies entrances, furniture, pedestrians and props.
- `src/game.js`, `src/beta.js`, `src/motion.js` and `src/ui.js` handle jobs, decisions, routes, saves, controls and menus.
- `src/story.py`, `assets/clues.txt` and `assets/side-clues.txt` regenerate `assets/story.json`. Run from the project root before rebuilding the HTML.
- `src/cast.js` creates the runtime characters. Run `node src/export.cjs assets/GLTFExporter.js` to export the 16 skinned glTF characters with walk clips.
- For a fresh geographical import, run `python src/extract.py belarus-261228.osm.pbf` from the project root with osmium, Shapely 2 and pyproj installed. This extracts Orsha (relation 178128). Run `python src/world.py`, `python src/features.py` and then `python src/routes.py` with NumPy, Pillow, SciPy and scikit-image. Recheck the hand-picked hubs when changing the snapshot.
- `src/detail.js` adds materials, trees, street details and ambient traffic. See [material credits](assets/materials/CREDITS.md).
- `src/activities.js`, `src/drive.js`, `src/navigation.js`, `src/sport.js` and `src/sfx.js` implement physical tasks, enterprise progression, vehicles, city routing, football, and original sound effects.
- See [test instructions](tests/README.md) for the browser checks.

## Gameplay captures

![Driving a hatchback](tests/driving.jpg)

![Football training](tests/football.jpg)

![Collecting a mission item](tests/carry.jpg)

## Credits

Geodata © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Source [Geofabrik Belarus, 28 December 2026](https://download.geofabrik.de/europe/belarus/belarus-261228.osm.pbf). The transformed database is in assets/world.json.gz, assets/places.json and assets/routes.json. Coordinates use UTM 36N offsets, X east and Z south, relative to 30.42° E, 54.51° N. The people, land ownership, business names and mission locations are fictional. Three.js r128 and Earcut 2.2.4 licences are included in assets.
