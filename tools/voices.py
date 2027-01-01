"""Records the lines in src/lines.js. It borrows the recorder from Krysha (https://github.com/Free-Scrum-Help/Krysha, tools/voice), so read the README there
for what to install. The people are below: everybody starts as an invented mixture of voices, and children are made smaller.
   python tools/voices.py <krysha/tools/voice> <kokoro folder>,<vctk folder> <pocket folder> <recogniser folder> <speaker model>.onnx [k1,k2]
Without the last bit it records whatever isn't in voice/ yet. PIECES=1 AGAIN=1 in front has another go, a sentence at a time."""
import json,os,re,subprocess,sys
kr,st,po,asr,spk=sys.argv[1:6];only=set(sys.argv[6].split(',')) if len(sys.argv)>6 else None
sys.path.insert(0,kr)
import british;from british import P
CAST={'Sasha':P('alice',1.24,f=1,fast=1.04),'Anya':P('p233',1.25,f=1,fast=1.06),'Kirill':P('p273',1.14,fast=1.06),'Pasha':P('p226',1.2,fast=1.04),'Anya’s gran':P('emma',.9,f=1,fast=.96,old=1),
 'Viktor':P('p256+p226',.9,fast=.95,old=1,rough=.07),'Mum':P('isabella',1.03,f=1,fast=1.04),'A neighbour':P('p258',.94,rough=.08),
 'Misha':P('p231',1.24,f=1,fast=1.08),'Mytnik':P('fable',.9,fast=.94),'Sasha at 36':P('george',.98,fast=.97),'A girl':P('p257',1.32,f=1,fast=1.02),'A little boy':P('emma',1.34,f=1,fast=1.06),'Driver':P('p274',.94),
 'Grandma':P('alice',.86,f=1,fast=.97,old=1),'A man':P('p243+p259',.93),'Another man':P('p259',1.0),'A lookout':P('p226+p274',.96),'Zoya':P('p268',.97,f=1,fast=1.02),'The caretaker':P('p276',.94,f=1)}
british.V.update({'dvor '+k:v for k,v in CAST.items()})
import speak_en as S
S.SAY+=[(r'\bAnya','Ahnya'),(r'\bMytnik','Mitnick')]
js=re.sub(r'(?m)^\s*//.*\n','',open('src/lines.js').read());lines=json.loads(re.sub(r'(?m)^ (\w+):',r'"\1":',js[js.index('{'):js.index('\n}')+2]))
S.learn([dict(en=l[1]) for l in lines.values()]);C=S.Cast(st,po,asr,spk,os.getenv('TAKES','/tmp/dvor-voices'),'uk')
for k,(name,t,*other) in lines.items():
 who=(other or [name])[0]
 if (k not in only) if only else os.path.exists(f'voice/{k}.mp3'):continue
 x,q=S.record(C,'dvor '+who,t);S.save(x,f'voice/{k}');print(k,who,round(q['bad'],2),q.get('heard',''),flush=True)
