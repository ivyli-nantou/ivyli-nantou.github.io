import numpy as np,soundfile as sf,librosa,json,subprocess
SR=48000
P=[('n/00_s2','草屯年輕貴族，兩房加平面車位\n只要 888 萬！'),('n/01_s4','白色的大樓，配上波浪陽台\n遠遠就認得出來'),('n/02_s5','這間在 7 樓\n站在陽台，可以看得很遠'),('f/00_s1','到了傍晚，還可以在家看夕陽\n真的很舒服'),('m/00_s2','走進來，客廳旁邊就是吃飯的地方\n空間很好用'),('n/04_s4','兩間房間都有窗戶\n廚房後面還有工作陽台'),('v/06_s4','屋齡大概 8 年，屋況維持得很好\n整理一下就能住'),('m/01_s6','社區有水景長廊，還有健身房\n下班可以動一動'),('n/06_s5','離交流道很近\n開車上班、回家都很快'),('v/09_s1','喜歡這個景觀的朋友，趕快跟曉盈\n約時間，一起來看房！')]
t=0;tl=[];sub=[];V=[]
for i,(f,s) in enumerate(P):
    y=librosa.load(f'vo/{f}.wav',sr=SR)[0];_,(a,b)=librosa.effects.trim(y,top_db=38);a=max(0,a-int(.09*SR));b=min(len(y),b+int(.12*SR));y=y[a:b].copy();y[:480]*=np.linspace(0,1,480);y[-1900:]*=np.linspace(1,0,1900)
    r=np.sqrt(np.mean(y[np.abs(y)>.01]**2));y*=.13/r;y=np.pad(y,(0,max(0,int(4.0927*SR)-len(y)))) if f=='f/00_s1' else y;lead=.35 if i==0 else .18;tail=.3 if i<9 else 3.2
    d=len(y)/SR;V.append((t+lead,y));sub.append(dict(a=t+lead,b=t+lead+d+.12,t=s));tl.append(dict(a=round(t,3),b=round(t+lead+d+tail,3)));t=round(t+lead+d+tail,3)
n=int(np.ceil(t*30));t=n/30;tl[-1]['b']=t
json.dump(dict(tl=tl,sub=sub),open('web/tl.json','w'),ensure_ascii=False);print(t,n,[round(x['b']-x['a'],2) for x in tl])
subprocess.run(['python3','w/mus.py',str(t)],check=True);m,_=sf.read('music.wav');v=np.zeros(len(m))
for a,y in V:
    i=int(a*SR);y=y[:len(v)-i];v[i:i+len(y)]+=y
env=np.convolve((np.abs(v)>.004).astype(float),np.ones(SR//3)/(SR//3),'same');duck=.42-.24*np.clip(env*1.6,0,1)
sf.write('mix.wav',np.clip(v[:,None]+m*duck[:,None],-1.4,1.4)*.9,SR,subtype='FLOAT')
