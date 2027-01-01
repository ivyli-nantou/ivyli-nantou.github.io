import re,numpy as np,soundfile as sf
src=open('w/mix.py').read();src=src[:src.index('json.dump(dict(tl')];exec(src)   # 沿用同一份旁白時間
S0=13.55;n=int(t*SR);a=int(S0*SR);voc=sf.read('mk/voc.wav')[0][a:a+n];ins=sf.read('mk/ins.wav')[0][a:a+n]
v=np.zeros(n)
for s,y in V:
    i=int(s*SR);y=y[:n-i];v[i:i+len(y)]+=y
# 歌曲音量全程固定（使用者不要忽大忽小）：不隨旁白閃避，再把歌曲本身的起伏壓平
on=np.zeros(n)
for s,y in V:on[int(s*SR):int(s*SR)+len(y)]=1
def level(x,win,lo,hi):
    w=np.hanning(int(win*SR));w/=w.sum();from scipy.signal import fftconvolve as F
    e=np.sqrt(np.maximum(F((x**2).mean(1),w,'same'),1e-9));r=np.sqrt(np.mean(e[e>.25*e.max()]**2));return x*np.clip(r/e,lo,hi)[:,None]
vox=level(voc-ins,.8,.4,1.5);bed=level(ins,2.,.6,1.6)
m=bed+vox*.75;m=level(m,1.5,.6,1.6)
m*=10**(-30.5/20)/np.sqrt((m.mean(1)**2).mean())
f=int(1.2*SR);m[-f:]*=np.linspace(1,0,f)[:,None];m[:3000]*=np.linspace(0,1,3000)[:,None]
sf.write('mix2.wav',(v[:,None]+m)*.9,SR,subtype='FLOAT')
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);M=m.mean(1);print('narr',db(v[on>0]),'song',db(M))
print('song/s',[round(db(M[j*SR:(j+1)*SR]),1) for j in range(52)]);print('vox/s',[round(db(vox[j*SR:(j+1)*SR]),1) for j in range(52)])
