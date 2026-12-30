# ДВОР • The Courtyard

A single-player browser game set in Orsha. At ten, Sasha has eleven minutes to get home. Two older boys have strung a rope across the courtyard. At thirty-six, Sasha owns the land beneath it.

![Cheryomushki in the game](tests/cover.jpg)

## Play

[Play Orsha online](https://free-scrum-help.github.io/Dvor/?v=orsha1). Orsha uses a separate save slot.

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

## Current build

The campaign has 100 short chapters across ten acts and 100 optional errands. Choices affect recruitment, money, trust, influence and three possible endings. There are 66 named interiors across eleven neighbourhoods, 67 bus and rail points and 165 local walking routes. The map supports travel between neighbourhoods. Timed runs must be completed on foot. Accepted requests can be resumed from the journal. The final chapter of each act starts with a street encounter.

This is an independent playable development build. The opening has bespoke staging. Most other chapters use recurring desk interactions and decision puzzles, and errands reuse activity types. The city uses procedural facades, flat ground, approximate building heights and six interior layouts. The characters are stylised skinned models. There is no vehicle driving, recorded dialogue or simulated transit. Desktop is the tested platform. The writing is in English with local-language signage.

## Develop

Run `python3 build.py` after editing the source. Commit both generated HTML files. Python 3.12 is sufficient for the web and standalone builds. The base geographical database, generated routes and models are included.

- `src/orsha.js` stages the arch, characters, dialogue, lighting and two opening paths.
- `src/city.js` builds the neighbourhood meshes and collision tests. `src/places.js` supplies entrances, furniture, pedestrians and props.
- `src/game.js`, `src/beta.js`, `src/motion.js` and `src/ui.js` handle jobs, decisions, routes, saves, controls and menus.
- `src/story.py` and `assets/clues.txt` regenerate `assets/story.json`. Run from the project root before rebuilding the HTML.
- `src/cast.js` creates the runtime characters. Run `node src/export.cjs assets/GLTFExporter.js` to export the 16 skinned glTF characters with walk clips.
- For a fresh geographical import, run `python src/extract.py belarus-261228.osm.pbf` from the project root with osmium, Shapely 2 and pyproj installed. This extracts Orsha (relation 178128). Run `python src/world.py` and then `python src/routes.py` with NumPy, Pillow, SciPy and scikit-image. Recheck the hand-picked hubs when changing the snapshot.
- `src/detail.js` adds materials, trees, street details and ambient traffic. See [material credits](assets/materials/CREDITS.md).
- See [test instructions](tests/README.md) for the two browser checks.

## Credits

Geodata © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Source [Geofabrik Belarus, 28 December 2026](https://download.geofabrik.de/europe/belarus/belarus-261228.osm.pbf). The transformed database is in assets/world.json.gz, assets/places.json and assets/routes.json. Coordinates use UTM 36N offsets, X east and Z south, relative to 30.42° E, 54.51° N. The people, land ownership, business names and mission locations are fictional. Three.js r128 and Earcut 2.2.4 licences are included in assets.
