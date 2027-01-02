"""Records the lines in src/lines.js. It borrows the recorder from Krysha (https://github.com/Free-Scrum-Help/Krysha, tools/voice), so read the README there
for what to install. The people are below: everybody starts as an invented mixture of voices, and children are made smaller.
   python tools/voices.py <krysha/tools/voice> <kokoro folder>,<vctk folder> <pocket folder> <recogniser folder> <speaker model>.onnx [k1,k2]
Without the last bit it records whatever isn't in voice/ yet. PIECES=1 AGAIN=1 in front has another go, a sentence at a time."""
import json,os,re,subprocess,sys
kr,st,po,asr,spk=sys.argv[1:6];only=set(sys.argv[6].split(',')) if len(sys.argv)>6 else None
sys.path.insert(0,kr)
import british;from british import P
CAST={'Sasha':P('alice',1.24,f=1,fast=1.04),'Anya':P('p233',1.25,f=1,fast=1.06),'Kirill':P('p273',1.14,fast=1.06),'Pasha 31':P('p226',.99,fast=1.0),'Pasha':P('p226',1.2,fast=1.04),'Anya’s gran':P('emma',.9,f=1,fast=.96,old=1),
 'Viktor':P('p256+p226',.9,fast=.95,old=1,rough=.07),'Mum':P('isabella',1.03,f=1,fast=1.04),'A neighbour':P('p258',.94,rough=.08),
 'Misha':P('p231',1.24,f=1,fast=1.08),'Mytnik':P('fable',.9,fast=.94),'Sasha at 36':P('george',.98,fast=.97),'A girl':P('p257',1.32,f=1,fast=1.02),'A little boy':P('emma',1.34,f=1,fast=1.06),'Driver':P('p274',.94),
 'Grandma':P('alice',.86,f=1,fast=.97,old=1),'A man':P('p243+p259',.93),'Another man':P('p259',1.0),'A lookout':P('p226+p274',.96),'Zoya':P('p268',.97,f=1,fast=1.02),'The caretaker':P('p276',.94,f=1),
 'Oleg':P('p243+p274',.95,fast=1.02),'Nina':P('p268+p276',1.02,f=1,fast=1.03),'Lera’s mum':P('p276+p257',.96,f=1),'An old man':P('p256+p258',.84,fast=.93,old=1,rough=.1),'Andrei':P('p243+p273',.97),'A policeman':P('p259+p273',.92),
 'The foreman':P('p270+p256',.89,fast=1.0,old=1,rough=.06),'A welder':P('p259+p270',.95,fast=1.02),'Another welder':P('p274+p258',.93),'A woman':P('p276+p268',.95,f=1,fast=.98),
 'The coach':P('p226+p258',.92,fast=1.02),'Vanya':P('emma',1.27,f=1,fast=1.06),'A Moscow woman':P('p276+p233',1.0,f=1,fast=1.02),'The photographer':P('p274+p259',1.02,fast=1.03),'The scout':P('p256+p270',.94,fast=.98),'A caretaker man':P('p258+p243',.93),'A musician':P('p259+p226',.97,fast=.96),
 'Dad':P('daniel',.93,fast=.97),'A man from the bank':P('p259+p273',1.0,fast=1.02),'Tolik':P('p226+p273',1.03,fast=1.03),'The packer':P('p270+p258',.90,old=1,rough=.05),'The cleaner':P('p268+p233',.93,f=1),'The night watchman':P('p274+p258',.95),'The driver':P('p259',.98,fast=1.04),
 'A small boy':P('emma',1.32,f=1,fast=1.05),'A domino player':P('p270+p258',.87,fast=.96,old=1,rough=.09),'Another player':P('p256+p273',.83,fast=.94,old=1,rough=.1),'Yana':P('p268+p257',1.03,f=1,fast=1.02),'Vanya 15':P('p274+p231',1.12,fast=1.05),
 'Gleb':P('fable',.89,fast=.92),'Old Klava':P('lily',.86,f=1,fast=.95,old=1),'The lawyer':P('p233+p276',.97,f=1,fast=1.03),'The accountant':P('p276+p268',1.0,f=1,fast=1.03),'The official':P('p270+p259',.94),
 # The same people a few years older
 'Sasha 13':P('alice',1.17,f=1,fast=1.04),'Anya 13':P('p233',1.19,f=1,fast=1.05),'Misha 13':P('p231',1.17,f=1,fast=1.07),'Lera 13':P('p268+p233',1.17,f=1,fast=1.07),'Kirill 17':P('p273',1.03,fast=1.03),
 'Sasha 15':P('george',1.10,fast=1.03),'Anya 15':P('p233',1.12,f=1,fast=1.04),'Misha 15':P('p274+p226',1.09,fast=1.06),'Lera 15':P('p268+p233',1.10,f=1,fast=1.06),'Kirill 19':P('p273',.98,fast=1.02),'Dasha 12':P('p257',1.24,f=1,fast=1.03),'Sasha 17':P('george',1.06,fast=1.02),'Anya 17':P('p233',1.08,f=1,fast=1.03),'Misha 17':P('p274+p226',1.05,fast=1.05),'Lera 17':P('p268+p233',1.06,f=1,fast=1.05),'Kirill 21':P('p273',.96,fast=1.01),'Dasha 14':P('p257',1.18,f=1,fast=1.03),
 'Sasha 19':P('george',1.03,fast=1.01),'Anya 19':P('p233',1.05,f=1,fast=1.02),'Misha 19':P('p274+p226',1.02,fast=1.04),'Lera 19':P('p268+p233',1.03,f=1,fast=1.04),'Kirill 23':P('p273',.95),'Dasha 16':P('p257',1.12,f=1,fast=1.03),
 'Sasha 21':P('george',1.01),'Sasha 25':P('george',.995,fast=.99),'Anya 21':P('p233',1.02,f=1,fast=1.01),'Misha 21':P('p274+p226',1.0,fast=1.03),'Lera 21':P('p268+p233',1.0,f=1,fast=1.03)}
# Who's speaking, by chapter: children don't sound the same for ten years
def aged(k,who):
 m=re.match(r'c(\d+)_',k);n=int(m[1]) if m else 30 if k.startswith('nz') else 41 if k.startswith('nw') else 51 if k.startswith('nu') else 61 if k.startswith('nv') else 71 if k.startswith('nt') else 81 if k.startswith('ns') else 91 if k.startswith('nr') else 35 if re.match('q_(race|sofa|domino)_',k) else 41 if k.startswith('q_dance') else 51 if re.match('q_(fish|board)_',k) else 61 if re.match('q_(goal|photo)_',k) else 71 if re.match('q_(phone|bulb)_',k) else 81 if k.startswith('q_drive') else 91 if re.match('q_(friday|taste|marks|table)_',k) else 51 if k.startswith('q_clock') else 61 if k.startswith('q_post') else 81 if k.startswith('q_candles') else 25 if re.match('q_(socks|scales|hen|lost)_',k) else 35 if re.match('q_(radio|moped|skates)_',k) else 0
 older={21:{'Sasha':' 13','Anya':' 13','Misha':' 13','Lera':' 13','Kirill':' 17'},31:{'Sasha':' 15','Anya':' 15','Misha':' 15','Lera':' 15','Kirill':' 19','Dasha':' 12'},41:{'Sasha':' 17','Anya':' 17','Misha':' 17','Lera':' 17','Kirill':' 21','Dasha':' 14'},51:{'Sasha':' 19','Anya':' 19','Misha':' 19','Lera':' 19','Kirill':' 23','Dasha':' 16'},**{n:{'Sasha':' 21' if n<71 else ' 25' if n<81 else ' at 36','Pasha':' 31' if n>71 else '','Anya':' 21','Misha':' 21','Lera':' 21','Kirill':' 23','Dasha':' 16','Vanya':' 15'} for n in (61,71,81,91)}}
 return who+older.get((n-1)//10*10+1,{}).get(who,'')
british.V.update({'dvor '+k:v for k,v in CAST.items()})
import speak_en as S
S.SAY+=[(r'\bAnya','Ahnya'),(r'\bMytnik','Mitnick')]
js=re.sub(r'(?m)^\s*//.*\n','',open('src/lines.js').read());lines=json.loads(re.sub(r'(?m)^ (\w+):',r'"\1":',js[js.index('{'):js.index('\n}')+2]))
S.learn([dict(en=l[1]) for l in lines.values()]);C=S.Cast(st,po,asr,spk,os.getenv('TAKES','/tmp/dvor-voices'),'uk')
for k,(name,t,*other) in lines.items():
 who=aged(k,(other or [name])[0])
 if (k not in only) if only else os.path.exists(f'voice/{k}.mp3'):continue
 x,q=S.record(C,'dvor '+who,t);S.save(x,f'voice/{k}');print(k,who,round(q['bad'],2),q.get('heard',''),flush=True)
