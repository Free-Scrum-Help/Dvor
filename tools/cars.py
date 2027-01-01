"""Brings the cars, the bus and the lorry over from Krysha, our other game: python3 tools/cars.py ../krysha

They were packed there by tools/models/autos.py. Here they only change their wrapping (gzip, like the people), and the pictures
are the half-size ones. Who made each car is in cars/CREDITS.md, which has to stay with them.
"""
import gzip, shutil, sys, zlib
from pathlib import Path
K = Path(sys.argv[1] if len(sys.argv) > 1 else '../krysha') / 'models'; OUT = Path(__file__).resolve().parent.parent / 'cars'; OUT.mkdir(exist_ok=True)
KINDS = 'kopeyka semyorka devyatka volga golf pajero treshka gazelle omega volvo850 bumer shestisoty van bus truck'.split()
for k in KINDS + ['wheel', 'bobik']:
    raw = zlib.decompress((K / f'z/a-{k}.z').read_bytes())
    if k != 'bobik': (OUT / f'{k}.z').write_bytes(gzip.compress(raw, 9, mtime=0)); [shutil.copy(p, OUT / p.name[2:]) for p in sorted((K / 'small').glob(f'a-{k}-*.webp'))]
    else: (OUT / 'jeep.z').write_bytes(gzip.compress(raw, 9, mtime=0))      # only for its wheels, which the van has too
print(sum(p.stat().st_size for p in OUT.iterdir()) // 1024, 'KB')
