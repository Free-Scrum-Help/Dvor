# Verification

Use Python 3.12 with Playwright. Run from the repository root after rebuilding.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
python tests/smoke.py
```

Set DVOR_CHROME to a local Chromium executable if needed. Tests use ephemeral browser contexts. The smoke test writes tests/encounter.png.

The web check probes walking segments, entrances, central room aisles, exit prompts, transport arrivals, both opening branches and save restoration. It directly positions the player in most scenes and uses known answers to exercise story and errand transitions. It does not walk every mission or cover every choice combination. The standalone check uses keyboard movement and dialogue controls in the actual opening.
