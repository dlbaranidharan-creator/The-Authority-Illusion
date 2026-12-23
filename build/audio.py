import numpy as np,json,wave,re
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=48000;T=json.load(open('timeline.json'));N=int(78*SR);rg=np.random.default_rng(5)
import os;A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def bp(x,lo,hi,o=2):
    return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def bus(): return np.zeros((N,2))
def add(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=N or i<0:return
    x=x[:N-i];a=(pan+1)*np.pi/4;b[i:i+len(x),0]+=x*g*np.cos(a)*1.2;b[i:i+len(x),1]+=x*g*np.sin(a)*1.2
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
from functools import lru_cache
@lru_cache(None)
def pizz(m,d=.9):
    f=hz(m);t=tt(d);x=sum(np.sin(2*np.pi*f*k*t*(1+.0003*k*k))*np.exp(-t*(5+3.2*k))/k**1.1 for k in range(1,9));return (x+lp(rg.normal(size=len(t)),2500)*np.exp(-t*90)*.5)*.3
@lru_cache(None)
def mbox(m,d=2.2):
    f=hz(m);t=tt(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*7)+.18*np.sin(2*np.pi*f*6.2*t)*np.exp(-t*14))*.22
@lru_cache(None)
def clar(m,d):
    f=hz(m);t=tt(d+.12);v=1+.004*np.sin(2*np.pi*5.1*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v)/SR
    x=sum(a*np.sin(p*k) for k,a in((1,1),(2,.06),(3,.42),(5,.2),(7,.09)));e=np.clip(t/.05,0,1)*np.clip((d+.12-t)/.12,0,1);return (x+.03*bp(rg.normal(size=len(t)),800,4000))*e*.16
@lru_cache(None)
def strg(m,d):
    t=tt(d+.6);x=0
    for c in(-6,-2,3,7):
        p=(hz(m)*2**(c/1200)*t+rg.random());x=x+2*(p%1)-1
    x=lp(x,min(1900,hz(m)*6))*np.clip(t/.35,0,1)*np.clip((d+.6-t)/.6,0,1);return x*.043
M=bus()
# (start,end,bpm,style,chords) roots with triads, midi
C=lambda r,q='M':[r,r+(4 if q=='M' else 3),r+7]
def comic(a,b,bpm,ch,mel=None,vol=1,boxy=False):
    q=60/bpm;t=a;i=0
    while t<b-.1:
        c=ch[(i//4)%len(ch)];k=i%4
        if k in(0,2):add(M,pizz((c[0] if k==0 else c[0]-5)-12+0),t,.95*vol,-.15)
        else:
            for n in c:add(M,pizz(n+12,.5),t,.38*vol,.2)
        if boxy:
            add(M,mbox(c[(i)%3]+24),t,.5*vol,.35);add(M,mbox(c[(i+2)%3]+24),t+q/2,.33*vol,-.3)
        t+=q;i+=1
    if mel:
        t=a
        while t<b-.4:
            for n,l in mel:
                if t+l*q>b:return
                if n:add(M,clar(n,l*q*.9),t,.5*vol,.1)
                t+=l*q
Dm,Gm,A7,F,Bb,C_,=C(50,'m'),C(55,'m'),[57,61,67],C(53),C(58),C(48)
G=C(55);D=C(50);Em=C(52,'m')
comic(0,5.0,126,[Dm,A7],[(74,.5),(73,.5),(74,1),(69,1),(0,1),(77,.5),(76,.5),(77,1),(73,1),(0,1)])
comic(5.25,7.6,126,[Dm],None,.6)
comic(8.0,15.7,118,[F,C_,Bb,C_],[(72,1),(77,.5),(76,.5),(77,1),(0,1),(74,.5),(76,.5),(72,1),(0,2),(70,.5),(74,.5),(77,1),(76,.5),(74,.5),(72,1)],.95)
def dark(a,b,ch,bar,vol=1,tick=True):
    t=a;i=0
    while t<b-.2:
        c=ch[i%len(ch)];d=min(bar,b-t)
        for n in(c[0]-12,c[0],c[1],c[2]):add(M,strg(n,d),t,.8*vol,(n%5-2)*.18)
        if tick:
            for k in range(int(d/.5)):add(M,pizz(c[0]-12 if k%4 else c[0]-24+12,.5),t+k*.5,.33*vol,-.2)
        t+=bar;i+=1
dark(16.3,29.7,[Dm,Bb,Gm,A7],3.35,.9)
for i,n in enumerate([74,77,76,73,74,70,69]):add(M,mbox(n+0),17.0+i*1.7,.5,.3)
dark(30.1,36.2,[Dm,[49,56,58]],3.0,1.15,False)
for k in range(12):add(M,pizz(38,.8),30.3+k*.5,.55,0)
dark(36.8,41.9,[Gm,A7],2.55,1.0)
dark(42.6,43.5,[D],1.2,1.3,False)
comic(44.1,54.8,112,[C_,G,F,G],[(67,.5),(72,.5),(76,1),(75,.5),(76,.5),(0,1),(79,.5),(78,.5),(77,1),(74,1),(0,1),(71,1.5),(74,.5),(72,1),(0,1)],.8)
comic(55.5,65.6,104,[Dm,Gm,A7,Dm],None,.75,True)
# silence 65.7-67.2, tada-ish
add(M,pizz(50),67.5,.9);add(M,pizz(57),67.5,.6);add(M,pizz(49),68.75,.9)
def warm(a,b,ch,bar):
    t=a;i=0
    while t<b-.1:
        c=ch[i%len(ch)];d=min(bar,b-t)
        for n in(c[0]-12,c[0],c[1],c[2],c[1]+12):add(M,strg(n,d),t,.62,(n%5-2)*.2)
        for k in range(8):
            if t+k*bar/8<b:add(M,mbox([c[0],c[1],c[2],c[0]+12,c[2],c[1]+12,c[0]+12,c[2]][k]+24),t+k*bar/8,.42,.3*(-1)**k)
        t+=bar;i+=1
warm(69.9,77.3,[D,G,Em,A7],1.55)
for n in(50,57,62,66,74):add(M,mbox(n+12,2.2),76.1,.6)
# SFX
S=bus()
def nz(d):return rg.normal(size=int(d*SR))
def flutter(d=.35,f=2600):t=tt(d);return bp(nz(d),f*.4,min(f*2,15000))*np.sin(np.pi*t/d)**1.5*(.6+.4*np.sin(2*np.pi*34*t))*.5
def popp(f=190):t=tt(.16);return np.sin(2*np.pi*(f*t+f*.5*np.exp(-t*40)/-40))*np.exp(-t*32)*.5+bp(nz(.16),900,5000)*np.exp(-t*70)*.35
def slap():t=tt(.3);return np.sin(2*np.pi*(95*t-2.2*np.exp(-t*30)))*np.exp(-t*17)*.8+bp(nz(.3),500,6000)*np.exp(-t*38)*.8
def whoosh(d=.5):
    t=tt(d);x=nz(d);o=np.zeros_like(x);k=5
    for j in range(k):
        w=np.exp(-((t/d-(j+.5)/k)/.16)**2);o+=bp(x,300+j*320,900+j*900)*w
    return o*.45
def ding(m):t=tt(1.2);return (np.sin(2*np.pi*hz(m)*t)+.4*np.sin(2*np.pi*hz(m)*2.76*t)*np.exp(-t*6))*np.exp(-t*5)*.2
def knock():t=tt(.7);return (np.sin(2*np.pi*210*t)*np.exp(-t*22)+.7*np.sin(2*np.pi*455*t)*np.exp(-t*35)+.6*np.sin(2*np.pi*88*t)*np.exp(-t*12)+bp(nz(.7),700,5000)*np.exp(-t*80))*1.1
add(S,flutter(.3),0,.8,.4)
for h in(.18,1.78,3.38):add(S,whoosh(.35),max(0,h-.33),.8,.3);add(S,slap(),h,.95)
add(S,whoosh(.6),5.0,.35,.4)
W=T['words'];L=T['lines']
for f in T['flips']:
    add(S,flutter(.75,1900),f,1.3);add(S,whoosh(.7),f+.05,.55);add(S,slap(),f+.8,.4)
    for k in range(6):add(S,popp(150+k*22),f+.75+k*.075,.5,(k%3-1)*.5);
    add(S,flutter(.25,3500),f+.8,.6,-.4)
for i in range(10):add(S,popp(230+i*14),10.52+i*.075,.55,(i%4-1.5)*.35)
for i in range(5):add(S,flutter(.4,1500),18.7+i*.95,.7,.5);add(S,popp(140),19.15+i*.95,.6);add(S,flutter(.2,4200),19.4+i*.95,.5)
add(S,slap(),T['flips'][1]+1.4,.4,-.4);add(S,popp(120),25.5,.9);add(S,whoosh(.5),27.35,.4)
st=24.7+W['n2'][12]+.05;add(S,slap(),st,1.3);add(S,knock(),st,.4)
add(S,flutter(.6,2400),30.9+W['n3'][1],1.1)
for a,d in((30.8+W['n3'][4],.45),(31.25+W['n3'][4],.65)):t=tt(d);add(S,bp(nz(d),1800,5200)*np.sin(np.pi*t/d)*.3,a,.7)
add(S,slap(),37.4+W['n4'][5],.7);add(S,whoosh(.4),37+W['n4'][5],.5)
add(S,whoosh(.25),42.33,.5,.3);add(S,knock(),42.55,1.25);add(S,knock(),42.76,.35)
for i in range(3):add(S,popp(260+50*i),48.75+i*.5,.6,(i%2-.5));add(S,flutter(.3,3300),52.05+i*.09,.8)
r=np.random.default_rng(3)
for i in range(130):
    t0=53.5+r.random()*1.45;t=tt(.05);add(S,bp(r.normal(size=len(t)),900+r.random()*600,3500)*np.exp(-t*90),t0,.35*np.sin(np.pi*(t0-53.4)/1.65),r.random()*1.6-.8)
for i,q in enumerate((59.0,61.35,64.3)):add(S,whoosh(.35),q,.55);add(S,popp(120),q+.28,.8);add(S,ding(74+i*3),q+.3,.8)
add(S,popp(300),59.95,.5,-.3)
for i in range(3):add(S,ding(88+i*3),62.02+i*.07,.35,.3)
add(S,flutter(.35,2800),65.95,.9);add(S,flutter(.8,1300),66.28,1.4);add(S,slap(),67.2,.8);add(S,popp(330),67.25,.4,.5)
add(S,whoosh(.4),74.75,.6);add(S,popp(110),75.05,.9)
for i in range(26):add(S,ding(84+int(r.integers(0,8))*2),74.9+r.random()*1.6,.09,r.random()*1.6-.8)
# reverb
def rev(x,d,w):
    n=int(d*SR);t=np.arange(n)/SR;o=np.zeros_like(x)
    for c in(0,1):
        ir=lp(rg.normal(size=n),5000)*np.exp(-t*6.9/d);ir/=np.sqrt((ir**2).sum());o[:,c]=fftconvolve(x[:,c],ir)[:N]
    return x+o*w
M=rev(M,1.5,.35);S=rev(S,.6,.22)
V=np.zeros(N)
for k,l in L.items():
    w=wave.open(A+f'voices/{k}.wav');x=np.frombuffer(w.readframes(-1),'<i2').astype(float)/32768;x=resample_poly(x,2,1)
    act=np.abs(x)>.02;x*=.115/np.sqrt((x[act]**2).mean());x=sosfilt(butter(2,85,'high',fs=SR,output='sos'),x);i=int(l['t']*SR);V[i:i+len(x)]+=x
V=np.tanh(V*1.5)/1.5
V2=rev(np.stack([V,V],1),.35,.06)
e=lp((np.abs(V)>.01).astype(float),3);duck=1-.68*np.clip(e*1.3,0,1)
m=M/np.sqrt((M**2).mean())*.062;s=S/np.abs(S).max()*.55
tm=np.arange(N)/SR;g=np.interp(tm,[15.9,16.4,43.4,44,69.8,70.2,74.6,75],[1,.55,.55,1,1,.65,.65,1]);m=m*g[:,None]
mix=V2*1.0+m*duck[:,None]+s*(1-.35*np.clip(e,0,1))[:,None]
mix+=lp(rg.normal(size=(N)),500)[:,None]*.0015
f=int(.8*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
mix=np.tanh(mix/np.abs(mix).max()*1.3)*.85
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
b=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for k in('w1','n1','n3','q1','w3'):
    i=int(L[k]['t']*SR);j=i+int(L[k]['d']*SR);print(k,'voice-minus-bed dB',round(b(V2[i:j])-b((m*duck[:,None]+s*.7)[i:j]),1))
