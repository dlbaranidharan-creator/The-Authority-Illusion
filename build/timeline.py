import json,wave,numpy as np
import os;A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
S=dict(e1=.35,e2=1.95,e3=3.55,w1=5.3,g1=8.6,w2=11.2,g2=12.45,n1=16.9,n2=24.7,n3=30.8,n4=37.1,n5=44.5,n6=51.5,q0=55.9,q1=58.0,q2=61.2,q3=63.1,g3=67.7,w3=70.3)
who={l['id']:l['who'] for l in json.load(open(A+'lines.json'))}
W=json.load(open(A+'voices/words.json'));D=json.load(open(A+'voices/dur.json'))
C={ # caption chunks: (index of first word in words.json, text)
'e1':[(0,"Trust me, I'm a doctor!")],'e2':[(0,"Trust me, I'm a professor!")],'e3':[(0,"Trust me, I'm the captain!")],
'w1':[(0,"A minute ago,"),(3,"he was a doctor.")],
'g1':[(0,"Three days, Wolf!"),(3,"And every wedding"),(6,"needs cigarettes.")],'w2':[(0,"Says who?")],
'g2':[(0,"Everybody!"),(1,"If doctors smoke them,"),(5,"they're good enough"),(8,"for my guests.")],
'n1':[(0,"1926."),(1,"A tobacco company"),(4,"sends free cartons"),(7,"to thousands of doctors,"),(11,"with a survey inside.")],
'n2':[(0,"Nobody asked"),(2,"what the doctors"),(5,"had been paid."),(8,"The cartons"),(10,"were the payment.")],
'n3':[(0,"1969."),(1,"A confidential memo."),(4,"Doubt is our product.")],
'n4':[(0,"It worked for decades."),(4,"Until August 17th,"),(7,"2006.")],
'n5':[(0,"It even works on experts."),(5,"In the early seventies,"),(9,"an actor gave them"),(13,"a lecture of"),(16,"pure nonsense.")],
'n6':[(0,"They had learned nothing."),(4,"They felt they had"),(8,"learned a lot.")],
'q0':[(0,"So, ask three questions.")],'q1':[(0,"Did he show you the proof,"),(6,"or just his title?")],'q2':[(0,"Who pays the expert?")],
'q3':[(0,"Take off the coat."),(4,"Is anything left?")],'g3':[(0,"The cruise salesman?")],
'w3':[(0,"Trust is earned"),(3,"with proof."),(5,"Everything else"),(7,"is a costume.")]}
L={};caps=[]
for k,s in S.items():
    w=wave.open(A+f'voices/{k}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(-1),'<i2').astype(float).reshape(-1,w.getnchannels()).mean(1)/32768
    n=sr//24;e=[float(np.sqrt((x[i:i+n]**2).mean())) for i in range(0,len(x)-n,n)];m=max(e)
    L[k]=dict(t=s,d=D[k],who=who[k],env=[round(min(1,v/m*1.25),2) for v in e])
    c=C[k]
    for i,(wi,txt) in enumerate(c):
        a=s+max(0,W[k][wi][1]-.05);b=s+(W[k][c[i+1][0]][1]-.05 if i+1<len(c) else D[k]+.2)
        caps.append([round(a,2),round(b,2),txt,who[k]])
for i in range(len(caps)-1):caps[i][1]=min(caps[i][1],caps[i+1][0])
ws={k:[max(0,q[1]) for q in W[k]] for k in W}
json.dump(dict(dur=78.0,fps=24,flips=[7.5,15.9,29.8,36.3,43.6,55.0,69.2],lines=L,caps=caps,words=ws),open(A+'build/timeline.json','w'))
f=lambda t:f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t%1*1000):03}"
open(A+'captions.srt','w').write('\n'.join(f"{i+1}\n{f(a)} --> {f(b)}\n{t}\n" for i,(a,b,t,_) in enumerate(caps)))
