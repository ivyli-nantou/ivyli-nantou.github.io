import re,numpy as np,soundfile as sf
src=open('w/mix.py').read();src=src[:src.index('json.dump(dict(tl')];exec(src)   # 沿用同一份旁白時間
S0=13.55;n=int(t*SR);a=int(S0*SR);voc=sf.read('mk/voc.wav')[0][a:a+n];ins=sf.read('mk/ins.wav')[0][a:a+n]
v=np.zeros(n)
for s,y in V:
    i=int(s*SR);y=y[:n-i];v[i:i+len(y)]+=y
k=int(.30*SR);w=np.hanning(k);w/=w.sum();on=np.zeros(n)
for s,y in V:on[max(0,int((s-.05)*SR)):int((s+len(y)/SR+.03)*SR)]=1
on=np.clip(np.convolve(on,w,'same'),0,1)
vox=voc-ins;m=ins*(.50-.33*on)[:,None]+vox*(.55-.42*on)[:,None]
f=int(1.5*SR);m[-f:]*=np.linspace(1,0,f)[:,None]**1.3;m[:3000]*=np.linspace(0,1,3000)[:,None]
sf.write('mix2.wav',(v[:,None]+m)*.9,SR,subtype='FLOAT')
q=lambda x,c:20*np.log10(np.sqrt((x[c>.9]**2).mean()));print('narr',q(v,on),'song under',q(m.mean(1),on),'song gap',20*np.log10(np.sqrt((m.mean(1)[on<.1]**2).mean())))
