import base64,hashlib,json
from pathlib import Path
def read(f):return Path(f).read_text()
# So that nobody gets yesterday's half of the game with today's
def mark(f):return hashlib.sha1(Path(f).read_bytes()).hexdigest()[:8]
game='\n'.join(read('src/'+p+'.js') for p in ('cast','people','terrain','city','streets','grass','autos','rails','town','walls','detail','landmarks','station','places','game','lines','talk','rope','ui','beta','orsha','activities','drive','navigation','sport','sfx','scene','acting','actone','sets','match','market','acttwo','actthree','quests','yardlife','marketjobs','workshop','actfour','yardjobs','rink','actfive','icejobs','counter','actsix','depot','actseven','highrooms','acteight','actnine','actten','laterjobs','pictures','favours','lastfavours','motion'))
voices={p.stem:str(p) for p in sorted(Path('voice').glob('*.mp3'))}
said={k:'data:audio/mpeg;base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in voices.items()}
folk={p.stem:str(p) for p in sorted(Path('people').iterdir()) if p.suffix in ('.z','.webp')}
wheeled={p.stem:str(p) for p in sorted(Path('cars').iterdir()) if p.suffix in ('.z','.webp')}
driven={k:('data:image/webp' if v.endswith('.webp') else 'data:application/octet-stream')+';base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in wheeled.items()}
rolled={p.stem:str(p) for p in sorted(Path('rail').iterdir()) if p.suffix in ('.z','.webp')}
rolling={k:('data:image/webp' if v.endswith('.webp') else 'data:application/octet-stream')+';base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in rolled.items()}
furnished={p.stem+('' if p.suffix=='.z' or p.stem=='leaves' else 'Pic'):str(p) for p in sorted(Path('town').iterdir()) if p.suffix in ('.z','.webp')}
furnishing={k:('data:image/webp' if v.endswith('.webp') else 'data:application/octet-stream')+';base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in furnished.items()}
recipes=json.loads(read('people/cast.json'))
worn={k:('data:image/webp;base64,' if v.endswith('.webp') else 'data:application/octet-stream;base64,')+base64.b64encode(Path(v).read_bytes()).decode() for k,v in folk.items()}
walls={p.stem:str(p) for p in sorted(Path('assets/orsha').glob('*.webp'))}
hung={k:'data:image/webp;base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in walls.items()}
art={p.stem:str(p) for p in sorted(Path('assets/pictures').glob('*.webp'))}
painted={k:'data:image/webp;base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in art.items()}
ground={p.stem:str(p) for p in sorted(Path('assets/ground').glob('*.webp'))}
laid={k:'data:image/webp;base64,'+base64.b64encode(Path(v).read_bytes()).decode() for k,v in ground.items()}
# The leaves, bark and fallen leaves are only needed by the tools that cut them up
photos={p.stem:str(p) for p in sorted(Path('assets/materials').iterdir()) if p.suffix.lower() in ('.jpg','.png') and p.stem not in ('autumn_foliage','bark_brown_01','leaves_forest_ground')}
inline={k:('data:image/png;base64,' if v.endswith('.png') else 'data:image/jpeg;base64,')+base64.b64encode(Path(v).read_bytes()).decode() for k,v in photos.items()}
s=read('src/index.html').replace('const cityDetail=CITY_DETAIL_DATA','const voiceURLs='+json.dumps(said)+',peopleURLs='+json.dumps({**worn,'cast':recipes})+',artURLs='+json.dumps(painted)+',wallURLs='+json.dumps(hung)+',autoURLs='+json.dumps(driven)+',rollURLs='+json.dumps(rolling)+',townURLs='+json.dumps(furnishing)+',townData="'+base64.b64encode(Path('assets/town.z').read_bytes()).decode()+'",railData="'+base64.b64encode(Path('assets/rails.z').read_bytes()).decode()+'",groundURLs='+json.dumps(laid)+',streetData="'+base64.b64encode(Path('assets/streets.z').read_bytes()).decode()+'",photoURLs='+json.dumps(inline)+',cityDetail=CITY_DETAIL_DATA')
for k,v in [('THREE_LIB',read('assets/three.min.js')),('EARCUT_LIB',read('assets/earcut.min.js')),('CITY_DETAIL_DATA',read('assets/city-detail.json')),('PLACES_DATA',read('assets/places.json')),('STORY_DATA',read('assets/story.json')),('WORLD_DATA',base64.b64encode(Path('assets/world.json.gz').read_bytes()).decode()),('GAME_CODE',game.replace('routeTable',read('assets/routes.json')))]:
 s=s.replace(k,v)
Path('Dvor.html').write_text(s)
licences='\n'.join(read(f'assets/{n}-LICENSE.txt') for n in ('three','earcut'))+'\n'+read('people/CREDITS.md')+'\n'+read('cars/CREDITS.md')
Path('Dvor.html').write_text(s.replace('<html lang="en">','<html lang="en">\n<!--\n'+licences+'\nWorld database © OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright\n-->'))
# Web build loads scripts as separate files for quick iteration.
web=read('src/index.html').split('<script>THREE_LIB')[0]
for filename in ['assets/three.min.js','assets/earcut.min.js']:
 web+='<script src="'+filename+'"></script>\n'
web+='<script>const voiceURLs='+json.dumps(voices)+',peopleURLs='+json.dumps({**folk,'cast':recipes})+',artURLs='+json.dumps(art)+',wallURLs='+json.dumps(walls)+',autoURLs='+json.dumps(wheeled)+',rollURLs='+json.dumps(rolled)+',railData=null,townURLs='+json.dumps(furnished)+',townData=null,groundURLs='+json.dumps(ground)+',streetData=null,photoURLs='+json.dumps(photos)+',cityDetail='+read('assets/city-detail.json')+',P='+read('assets/places.json')+', {chap,extra}='+read('assets/story.json')+',rawData=null,routeTable='+read('assets/routes.json')+'</script>\n'
for js in ['cast','people','terrain','city','streets','grass','autos','rails','town','walls','detail','landmarks','station','places','game','lines','talk','rope','ui','beta','orsha','activities','drive','navigation','sport','sfx','scene','acting','actone','sets','match','market','acttwo','actthree','quests','yardlife','marketjobs','workshop','actfour','yardjobs','rink','actfive','icejobs','counter','actsix','depot','actseven','highrooms','acteight','actnine','actten','laterjobs','pictures','favours','lastfavours','motion']:
 web+=f'<script src="src/{js}.js?v={mark(f"src/{js}.js")}"></script>\n'
Path('index.html').write_text(web+'</html>')
