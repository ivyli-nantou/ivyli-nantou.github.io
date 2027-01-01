# 自製背景音樂：輕快木吉他撥弦感＋鋪底＋輕鼓，無版權問題
import numpy as np,soundfile as sf,sys
SR=48000;D=float(sys.argv[1]);N=int(D*SR);o=np.zeros((N+SR*4,2));rng=np.random.default_rng(3);bpm=104;b=60/bpm
f=lambda m:440*2**((m-69)/12)
def put(x,t,g,p=0.):
    i=int(t*SR)
    if i<N:o[i:i+len(x),0]+=x*g*(1-p)**.5;o[i:i+len(x),1]+=x*g*(1+p)**.5
def pluck(m,d=1.6):
    n=int(SR/f(m));y=np.zeros(int(d*SR));buf=rng.uniform(-1,1,n);buf=np.convolve(np.r_[buf,buf[:6]],np.ones(6)/6)[:n]
    for k in range(0,len(y),n):
        e=min(n,len(y)-k);y[k:k+e]=buf[:e];buf=.996*.5*(buf+np.roll(buf,1))
    return y*np.exp(-np.arange(len(y))/SR*1.6)
C={}
def P(m):
    if m not in C:C[m]=pluck(m)
    return C[m]
def pad(ms,d):
    t=np.arange(int(d*SR))/SR;e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.7);return sum(np.sin(2*np.pi*f(m)*t*(1+q))+.3*np.sin(4*np.pi*f(m)*t) for m in ms for q in(-.0015,.0015))*e/8
CH=[[48,64,67,71],[45,64,67,72],[41,60,65,69],[43,62,67,71]];bar=4*b
for k in range(int(D/bar)+1):
    c=CH[k%4];t=k*bar;put(pad([c[1]-12+12*0,c[2],c[3]],bar+.6),t,.10)
    for i,j in enumerate([0,2,1,3,2,1,3,2]):
        m=c[j] if j else c[0];put(P(m),t+i*b/2+rng.normal(0,.004),.26 if i%4==0 else .17,[-.35,.35][i%2])
    if k>=2:
        for i in(0,2):
            tt=np.arange(int(.25*SR))/SR;put(np.sin(2*np.pi*(48*tt+28*(1-np.exp(-tt*28))/28*1.6))*np.exp(-tt*16),t+i*b,.34)
        for i in range(8):tt=np.arange(int(.05*SR));put(np.diff(rng.normal(0,1,len(tt)+1))*np.exp(-tt/SR*90),t+i*b/2,.022 if i%2 else .012,.3)
        for i in(1,3):tt=np.arange(int(.12*SR));put(np.diff(rng.normal(0,1,len(tt)+1))*np.exp(-tt/SR*38),t+i*b,.05,-.1)
    if k>=2 and k%2==1:
        for i,m in enumerate([76,79,83 if k%4==3 else 81]):put(P(m),t+(1+i*.75)*b,.15,.2)
o=o[:N];fd=int(2.2*SR);o[-fd:]*=np.linspace(1,0,fd)[:,None]**1.5;o[:2000]*=np.linspace(0,1,2000)[:,None];sf.write('music.wav',o/np.abs(o).max()*.7,SR)
