// 英倫天琴 3D 互動地圖：路網取自 OpenStreetMap，建物與車流為示意
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const REC=await (await fetch('./map.json')).json();
const MAP={roads:REC.filter(q=>q.t==='road'),b:REC.filter(q=>q.t==='building')};
let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
const ren=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
ren.outputColorSpace=T.LinearSRGBColorSpace;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,2,3600);
const U={t:{value:0},F:{value:1},Y:{value:0}};
const FOG='uniform float F,Y;vec3 fog(vec3 c,float d){float f=smoothstep(330.*F,1050.*F,d);return mix(c,mix(vec3(.012,.027,.08),vec3(.76,.86,.95),Y),f);}';
// ground
const gm=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:FOG+'varying vec3 w;void main(){float r=length(w.xz-vec2(-10.,20.));vec3 c=mix(vec3(.03,.055,.13),vec3(.012,.025,.07),smoothstep(0.,320.,r));vec2 g=abs(fract(w.xz/20.)-.5);float l=smoothstep(.49,.5,max(g.x,g.y));c+=l*vec3(.008,.02,.045)*smoothstep(400.,60.,r);c=mix(c,mix(vec3(.74,.78,.70),vec3(.62,.70,.60),smoothstep(40.,320.,r))+l*.02,Y);gl_FragColor=vec4(fog(c,distance(w,cameraPosition)),1.);}'});
const gg=new T.PlaneGeometry(5000,5000);gg.rotateX(-Math.PI/2);sc.add(new T.Mesh(gg,gm));
// roads
const roads=MAP.roads.map(r=>({...r}));
const lane={k:'lane',n:'',p:[[10,51],[-3,49],[-7,40],[-13,18],[-21,-14]]};roads.push(lane);
const hw={motorway:12,motorway_link:5,primary:11,secondary:9,tertiary:7,unclassified:4.5,residential:4,service:3,lane:3.5};
const br={motorway:.8,primary:1,secondary:.8,tertiary:1.15,unclassified:.6,residential:.55,service:.38,lane:.9};
const segs=[];
{const pos=[],uv=[],b=[],idx=[];
for(const r of roads){const w=hw[r.k]||3,p=r.p;let d=0;const base0=pos.length/3;
 for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+1)];let dx=c[0]-a[0],dz=c[1]-a[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
  if(i){d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);segs.push([p[i-1],p[i],w,r])}
  const y=.1+(br[r.k]||.3)*.3;
  for(const q of[-1,1]){pos.push(p[i][0]-dz*w*q*1.5,y,p[i][1]+dx*w*q*1.5);uv.push(q*1.5,d);b.push(br[r.k]||.4)}
  if(i){const n=pos.length/3-4;idx.push(n,n+1,n+2,n+1,n+3,n+2)}}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('q',new T.Float32BufferAttribute(uv,2));g.setAttribute('b',new T.Float32BufferAttribute(b,1));g.setIndex(idx);
sc.add(new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:'attribute vec2 q;attribute float b;varying vec2 v;varying float vb;varying vec3 w;void main(){v=q;vb=b;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float t,F,Y;varying vec2 v;varying float vb;varying vec3 w;void main(){float a=abs(v.x);float road=1.-smoothstep(.95,1.05,a);float d=distance(w,cameraPosition);float px=d*.0008;
float core=exp(-pow(a/(.05+px*.12),2.));float glow=exp(-a*a*5.);float pulse=smoothstep(.93,1.,fract(v.y/90.-t*.22));
vec3 c=vec3(.03,.11,.27)*road*(.5+vb*.7)+vec3(.05,.28,.55)*glow*vb*.55+vec3(.35,.9,1.)*core*vb*.95+vec3(.6,1.,1.)*pulse*glow*vb*.7;
c=mix(c,vec3(.17,.16,.18)*road*(.5+min(vb,1.)*.5),Y);c*=1.-smoothstep(380.*F,1100.*F,d);gl_FragColor=vec4(c,1.);}`})));}
const dseg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];let u=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1);u=Math.max(0,Math.min(1,u));return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz)};
// buildings
const B=[];const TL=-.27;
const main=[[-37,0],[-29,27],[-21,54],[4,-4],[11,27]].map(p=>({x:p[0],z:p[1],w:15,d:22,h:29,r:-TL,m:1}));
main.forEach(b=>B.push(b));
const hit=(x,z,r)=>{for(const b of B){const R0=b.m?18:Math.min(b.w,b.d)*.5+2;if(Math.hypot(b.x-x,b.z-z)<R0+r*.55)return true}return Math.hypot(x+12,z-24)<38};
for(const b of MAP.b){const xs=b.p.map(p=>p[0]),zs=b.p.map(p=>p[1]);const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;if(Math.hypot(x,z)>750)continue;const e=Math.hypot(b.p[1][0]-b.p[0][0],b.p[1][1]-b.p[0][1]),f=b.p[2]?Math.hypot(b.p[2][0]-b.p[1][0],b.p[2][1]-b.p[1][1]):e;if(e<4||f<4||e>90||f>90)continue;B.push({x,z,w:e,d:f,h:(b.l||3)*3.6+2,r:-Math.atan2(b.p[1][1]-b.p[0][1],b.p[1][0]-b.p[0][0]),m:0})}
const shops=[];
for(const[a,b,w,r]of segs){if(r.k==='motorway'||r.k==='motorway_link'||r===lane)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
 for(const sd of[-1,1]){let u=2;while(u<L-2){const big=r.k==='tertiary'||r.k==='primary';const bw=big?6+R()*5:5+R()*1.6,dp=10+R()*4;const cx=a[0]+ux*(u+bw/2),cz=a[1]+uz*(u+bw/2);const off=w+1.5+dp/2;const x=cx-uz*sd*off,z=cz+ux*sd*off;u+=bw+.25;
  if(Math.hypot(x,z)>620)continue;const west=x<-75&&z<330;const den=west?.06:.9;if(R()>den)continue;
  let ok=true;for(const q of segs){if(q[0]===a)continue;if(dseg(x,z,q[0],q[1])<q[2]+dp*.42){ok=false;break}}
  if(!ok||hit(x,z,bw))continue;
  const h=big?(R()<.12?24+R()*12:11+R()*8):9+R()*5.5;B.push({x,z,w:bw,d:dp,h,r:-Math.atan2(uz,ux),m:0});
  if(big&&Math.hypot(x,z)<420&&R()<.75){const e=w+1.2;shops.push([cx-uz*sd*e,cz+ux*sd*e,bw*.86,-Math.atan2(uz,ux)])}}}}
{const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);const n=B.length;const m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,
vertexShader:'attribute vec3 sz;attribute vec2 k;varying vec3 l,w;flat varying vec3 n,vs;flat varying vec2 vk;void main(){l=position*sz;vs=sz;vk=k;n=normal;vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:FOG+`uniform float t;varying vec3 l,w;flat varying vec3 n,vs;flat varying vec2 vk;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float d=distance(w,cameraPosition);bool top=n.y>.5;float side=abs(n.x)>.5?1.:0.;vec2 p=top?vec2(l.x+vs.x*.5,l.z+vs.z*.5):vec2(side>.5?l.z+vs.z*.5:l.x+vs.x*.5,l.y);vec2 S=top?vs.xz:vec2(side>.5?vs.z:vs.x,vs.y);
vec3 c;float M=vk.y,wn=0.;vec3 base=mix(vec3(.022,.05,.14),vec3(.06,.075,.14),M);c=base*(top?1.35:(side>.5?.75:1.05));
if(!top){vec2 cs=mix(vec2(1.9,3.1),vec2(1.85,vs.y/7.),M);vec2 q=p/cs,id=floor(q),f=fract(q);wn=1.;float r=h(id+floor(vk.x*97.)+side*11.+floor(n.x*3.+n.z*7.+.5));
 float on=step(mix(.66,.36,M),r);float win=smoothstep(.16,.22,f.x)*smoothstep(.84,.78,f.x)*smoothstep(.24,.3,f.y)*smoothstep(.8,.74,f.y);
 wn=win;float fl=.8+.2*sin(t*1.3+r*60.);vec3 wc=mix(mix(vec3(.3,.55,.95),vec3(.75,.85,1.),h(id+3.)),mix(vec3(1.,.66,.3),vec3(1.,.85,.55),h(id+5.)),max(M,step(.8,h(id+9.))));
 float far=smoothstep(600.,1100.,d);c+=mix(wc*win*on*fl*mix(.5,.95,M),mix(vec3(.05,.09,.18),vec3(.55,.38,.18),M),far);c+=win*(1.-on)*vec3(.02,.04,.08);
 if(M>.5){float fy=smoothstep(.06,.0,abs(f.y-.02));c+=fy*vec3(.16,.17,.2);
  float tf=smoothstep(vs.y*6./7.-.1,vs.y*6./7.+.1,p.y);c+=tf*vec3(.42,.27,.08)*(.75+.35*sin(t*2.2));}
 c+=vec3(.05,.14,.28)*exp(-p.y*.45)*(1.-M);}
vec2 e=min(p,S-p);float ed=min(e.x,e.y);float wd=max(.12,d*.0011);float ln=1.-smoothstep(wd*.5,wd,ed);c+=ln*mix(vec3(.06,.15,.3),vec3(.85,.72,.5),M)*(M>.5?.9:.75);
vec3 wall=mix(mix(vec3(.80,.79,.76),vec3(.72,.76,.80),fract(vk.x*7.)),vec3(.95,.95,.94),M);vec3 dc=wall*(top?1.:(side>.5?.72:.88));dc=mix(dc,vec3(.25,.35,.45),wn*.75*(1.-smoothstep(600.,1100.,d)));dc=mix(dc,vec3(.42,.46,.5),ln*.6);
c=mix(c,dc,Y);gl_FragColor=vec4(fog(c,d),1.);}`}),n);
const sz=new Float32Array(n*3),k=new Float32Array(n*2),o=new T.Object3D();B.forEach((b,i)=>{o.position.set(b.x,0,b.z);o.rotation.set(0,b.r,0);o.scale.set(b.w,b.h,b.d);o.updateMatrix();m.setMatrixAt(i,o.matrix);sz.set([b.w,b.h,b.d],i*3);k.set([R(),b.m],i*2)});
g.setAttribute('sz',new T.InstancedBufferAttribute(sz,3));g.setAttribute('k',new T.InstancedBufferAttribute(k,2));m.frustumCulled=false;sc.add(m);}
const NIGHT=[],FRAMES=[];
// roof frames + beams on the community
for(const b of main){const f=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(8,6,11)),new T.LineBasicMaterial({color:0xe9d9b8,transparent:true,opacity:.75}));f.position.set(b.x,b.h+3,b.z);f.rotation.y=b.r;sc.add(f);FRAMES.push(f);
 const c=new T.Mesh(new T.CylinderGeometry(.35,.35,240,6,1,true),new T.MeshBasicMaterial({color:0x6a4c22,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));c.position.set(b.x,b.h+120,b.z);sc.add(c);NIGHT.push(c)}
// ground glow
{const m=new T.Mesh(new T.PlaneGeometry(190,190).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u)*2.;gl_FragColor=vec4(vec3(.42,.26,.09)*pow(max(0.,1.-r),1.6),1.);}'}));m.position.set(-12,.3,24);sc.add(m);NIGHT.push(m)}
const inst=(g,arr,mat)=>{const m=new T.InstancedMesh(g,mat||new T.MeshBasicMaterial(),arr.length);m.frustumCulled=false;const o=new T.Object3D(),c=new T.Color();arr.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(0,a[6]||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(a[7]))});sc.add(m);return m};
const box=new T.BoxGeometry(1,1,1);
const SC=['#ffd23f','#7be04a','#ff5a4d','#f4f6ff','#35d6b5','#ff8f3c','#e8489a'];
inst(box,shops.flatMap(q=>[[q[0],1.5,q[1],q[2],2.8,.5,q[3],'#d9a868'],[q[0],3.9,q[1],q[2]*.9,1.5,.7,q[3],SC[R()*7|0]]]));
{const l=new T.DirectionalLight(0xffffff,2.6);l.position.set(.4,1,.5);sc.add(l,new T.AmbientLight(0x8fb4ff,1.1))}
const TREE=new T.MeshLambertMaterial({flatShading:true});
// trees
const tr=[];for(let i=0;i<9;i++)for(const q of[-1,1]){const u=i/8;const x=-5+(-16)*u+q*5.6,z=46-60*u;tr.push([x,2.1,z,1.5,2.1,1.5,0,'#1fae6b'])}
const park=[[212,-227.6]];for(let i=0;i<26;i++)tr.push([165+R()*46,2.5,-224+R()*10,2.6,3,2.6,0,'#199a62']);
let tn=0;while(tn<650){const x=-420+R()*380,z=-330+R()*640;if(Math.hypot(x+12,z-24)<52)continue;if(segs.some(q=>dseg(x,z,q[0],q[1])<q[2]+3))continue;const v=1.8+R()*2.8;tr.push([x,v*.9,z,v,v*1.1,v,0,['#0c3a3c','#0d4540','#0a3140'][R()*3|0]]);tn++}
inst(new T.IcosahedronGeometry(1,1),tr,TREE);
// traffic
const major=roads.filter(r=>['tertiary','primary','residential','lane'].includes(r.k)&&r.p.some(p=>Math.hypot(...p)<450)).map(r=>{let d=[0];for(let i=1;i<r.p.length;i++)d.push(d[i-1]+Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]));return{r,d,L:d[d.length-1]}}).filter(r=>r.L>35);
const cars=[];for(const q of major){const n=Math.max(1,Math.round(q.L/(q.r.k==='residential'?70:26)));for(let i=0;i<n;i++)cars.push({q,o:R()*q.L,v:(6+R()*7)*(R()<.5?-1:1),c:['#fff1d6','#ffb07a','#9fe8ff','#ff8f6b','#ffffff'][R()*5|0]})}
const cm=inst(box,cars.map(c=>[0,0,0,1,1,1,0,c.c]));
const at=(q,u)=>{u=((u%q.L)+q.L)%q.L;let i=1;while(q.d[i]<u)i++;const a=q.r.p[i-1],b=q.r.p[i],f=(u-q.d[i-1])/(q.d[i]-q.d[i-1]||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
// POI arcs
const POI=[['靈隱寺',151,-177],['南崗公園',212,-228],['全家便利商店',400,-49],['南投國中',277,330],['漳和國小',443,326],['7-ELEVEN',115,-539],['南投高中',803,560]];
const arcs=POI.map(p=>{const a=new T.Vector3(-12,34,24),b=new T.Vector3(p[1],3,p[2]),m=a.clone().add(b).multiplyScalar(.5);m.y=30+a.distanceTo(b)*.16;const g=new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),50,2.6,6);const M=new T.Mesh(g,new T.MeshBasicMaterial({color:0x58d8f5,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));sc.add(M);
 const dot=new T.Mesh(new T.SphereGeometry(9,14,10),new T.MeshBasicMaterial({color:0x8cf0ff}));dot.position.copy(b);sc.add(dot);return{M,dot,n:g.index.count}});
const $=i=>document.getElementById(i);
const INFO={
 '英倫天琴':['p1'],
 '社區入口':['社區入口','由文化路 707 巷 1 弄進入社區。入口位置為近似標示，實際動線以現場為準。',null],
 '靈隱寺':['靈隱寺','寺廟，在社區東北側，直線約 230 公尺。','靈隱寺 南投市'],
 '南崗公園':['南崗公園','公園，在社區東北側，直線約 310 公尺。','南崗公園 南投市'],
 '全家便利商店':['全家便利商店','離社區最近的全家，直線約 400 公尺。','全家便利商店 南投市 文化路'],
 '南投國中':['南投國中','國民中學，在社區東南側，直線約 430 公尺。','南投國中'],
 '漳和國小':['漳和國小','國民小學，在社區東南側，直線約 550 公尺。','漳和國小 南投市'],
 '7-ELEVEN':['7-ELEVEN','便利商店，在社區北側，直線約 550 公尺。','7-ELEVEN 南投市 南崗二路'],
 '南投高中':['南投高中','高級中學，在社區東南側，直線約 870 公尺。','南投高中'],
 '漳和里活動中心':['漳和里活動中心','里民活動中心，在社區東南側，直線約 210 公尺。','漳和里活動中心 南投市']};
const LB=[['g','英倫天琴',-12,48,20],['p','社區入口',10,5,51],['p','漳和里活動中心',121,12,190],['r','文化路',100,2,95],['r','文化路707巷',-95,2,133],['r','文化路769巷',150,2,-45],['r','文化路',250,2,-6],...POI.map(p=>['p',p[0],p[1],14,p[2]])];
const labels=LB.map(l=>{const tap=l[0]!=='r',e=document.createElement(tap?'button':'div');e.className='lb '+l[0];if(l[0]==='p')e.appendChild(document.createElement('i'));e.append(l[1]);if(tap)e.onclick=()=>l[0]==='g'?show('p1'):info(l[1]);$('labels').appendChild(e);return{e,k:l[0],n:l[1],v:new T.Vector3(l[2],l[3],l[4]),w:0,h:0}});

const oc=new OrbitControls(cam,$('c'));
oc.enableDamping=true;oc.dampingFactor=.07;oc.minDistance=110;oc.maxDistance=2400;oc.maxPolarAngle=1.42;oc.rotateSpeed=.7;oc.zoomSpeed=.9;oc.autoRotateSpeed=-.45;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;oc.autoRotate=!still;
// az, el, dist, target x y z
const VIEW={home:[24,30,370,-6,12,26],p1:[-14,27,300,-6,12,26],p2:[-48,30,310,-6,12,26],p3:[-84,50,2050,215,0,48],p4:[38,34,250,-8,18,24],p5:[14,27,330,-6,12,26]};
let W=1,H=1,cx=.5,cy=.5,open=null,fly=null,day=0,dayTo=0,arcT=-1,sel=-1;
const wide=()=>innerWidth>=900;
function size(){W=innerWidth;H=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();labels.forEach(l=>{l.w=l.e.offsetWidth;l.h=l.e.offsetHeight})}
addEventListener('resize',size);document.fonts.ready.then(size);
function go(v,ms=1500){const o=cam.position.clone().sub(oc.target),D=o.length();let az=Math.atan2(o.x,o.z)*180/Math.PI;const el=Math.asin(o.y/D)*180/Math.PI;let a=v[0];while(a-az>180)a-=360;while(a-az<-180)a+=360;
 const f=wide()?.82:Math.max(1,.62/(W/H)*.9);const to=[a,v[1],v[2]*f,v[3],v[4],v[5]];fly={a:[az,el,D,oc.target.x,oc.target.y,oc.target.z],b:to,t:performance.now(),ms:still?1:ms}}
function place(p){const a=p[0]*Math.PI/180,e=p[1]*Math.PI/180;oc.target.set(p[3],p[4],p[5]);cam.position.set(p[3]+Math.sin(a)*Math.cos(e)*p[2],p[4]+Math.sin(e)*p[2],p[5]+Math.cos(a)*Math.cos(e)*p[2])}
oc.addEventListener('start',()=>{fly=null;oc.autoRotate=false;$('hint').classList.add('off')});
function show(id){const same=open===id;close(true);if(same){go(VIEW.home);return}open=id;$(id).classList.add('on');$(id).scrollTop=0;document.body.classList.add('open');
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===id));if(VIEW[id])go(VIEW[id]);sel=-1;arcT=id==='p3'?performance.now()+700:-1}
function close(keep){if(open)$(open).classList.remove('on');open=null;arcT=-1;document.body.classList.remove('open');document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed','false'));if(!keep)go(VIEW.home)}
function info(n){const d=INFO[n],q=labels.find(l=>l.n===n);if(!d)return;show('p6');$('it').textContent=d[0];$('ix').textContent=d[1];$('ig').hidden=!d[2];if(d[2])$('ig').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d[2]);
 sel=POI.findIndex(p=>p[0]===n);if(sel>=0)arcT=performance.now()+300;const o=cam.position.clone().sub(oc.target);go([Math.atan2(o.x,o.z)*180/Math.PI,40,sel>=0?620:300,q.v.x,6,q.v.z])}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.p));
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>close());
document.querySelectorAll('[data-poi]').forEach(b=>b.onclick=()=>info(b.dataset.poi));
addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close()});
$('day').onclick=()=>{dayTo=dayTo?0:1;document.body.classList.toggle('day',!!dayTo);$('day').textContent=dayTo?'切換夜晚':'切換白天'};
$('home').onclick=()=>{close();oc.autoRotate=!still};
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText('0933-419819')}catch{ok=false}$('copy').textContent=ok?'已複製電話':'請長按號碼複製';setTimeout(()=>$('copy').textContent='複製電話',2200)};
const roll=$('roll'),step=d=>roll.scrollTo({left:(Math.round(roll.scrollLeft/roll.clientWidth)+d)*roll.clientWidth,behavior:still?'auto':'smooth'});
$('pv').onclick=()=>step(-1);$('nx').onclick=()=>step(1);roll.addEventListener('scroll',()=>{$('no').textContent=`${Math.round(roll.scrollLeft/roll.clientWidth)+1} / ${roll.children.length}`},{passive:true});
roll.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});

const ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(6*x-15)+10)};
const night=new T.Color(0x030714),sky=new T.Color(.76,.86,.95),col=new T.Color(),o3=new T.Object3D(),pv=new T.Vector3();
const nb=NIGHT.map(m=>m.material);
function frame(){requestAnimationFrame(frame);const now=performance.now(),t=now/1000;U.t.value=t%3600;
 day+=(dayTo-day)*(still?1:.07);if(Math.abs(dayTo-day)<.003)day=dayTo;U.Y.value=day;TREE.emissive.setRGB(.1*day,.24*day,.1*day);ren.setClearColor(col.copy(night).lerp(sky,day));NIGHT.forEach(m=>m.visible=day<.5);FRAMES.forEach(f=>{f.material.color.set(day>.5?0x7d8790:0xe9d9b8)});
 if(fly){const u=ez((now-fly.t)/fly.ms);place(fly.a.map((q,i)=>i===2?Math.exp(Math.log(q)*(1-u)+Math.log(fly.b[2])*u):q+(fly.b[i]-q)*u));if(u>=1)fly=null}
 oc.target.x=Math.max(-300,Math.min(900,oc.target.x));oc.target.z=Math.max(-600,Math.min(650,oc.target.z));oc.target.y=Math.max(0,Math.min(40,oc.target.y));oc.update();
 const D=cam.position.distanceTo(oc.target);U.F.value=Math.max(1,D/360);
 const tx=open&&wide()?(W-460)/2/W:.5,ty=open?(wide()?.55:.29):.54;cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;cam.setViewOffset(W,H,(.5-cx)*W,(.5-cy)*H,W,H);
 cars.forEach((c,i)=>{const a=at(c.q,c.o+c.v*(t%3600)),sg=c.v>0?1:-1,w=(hw[c.q.r.k]||3)*.45;o3.position.set(a[0]-Math.sin(a[2])*w*sg,1.1,a[1]+Math.cos(a[2])*w*sg);o3.rotation.y=-a[2];o3.scale.set(4,1.5,1.8);o3.updateMatrix();cm.setMatrixAt(i,o3.matrix)});cm.instanceMatrix.needsUpdate=true;
 arcs.forEach((a,i)=>{const u=arcT<0||sel>=0&&sel!==i?0:ez((now-arcT-(sel<0?i*180:0))/800);a.M.visible=u>0;a.M.geometry.setDrawRange(0,Math.floor(a.n*u/3)*3);a.dot.visible=u>=.98;const dk=day>.5;a.M.material.blending=dk?T.NormalBlending:T.AdditiveBlending;a.M.material.color.set(dk?0x0b6f94:0x58d8f5);a.dot.material.color.set(dk?0x0b6f94:0x8cf0ff)});
 ren.render(sc,cam);
 const top=wide()?20:(open?96:182),bot=open&&!wide()?H*.44:H-92,right=open&&wide()?W-460:W,used=[];
 for(const l of labels){pv.copy(l.v);if(l.k==='g')pv.y+=D*.03;pv.project(cam);const x=(pv.x*.5+.5)*W,y=(-pv.y*.5+.5)*H;
  let ok=pv.z<1&&x-l.w/2>6&&x+l.w/2<right-6&&y-l.h/2>top&&y+l.h/2<bot&&!(wide()&&x-l.w/2<400&&y-l.h/2<230);if(ok&&l.k==='r'&&D>900)ok=false;
  if(ok&&used.some(q=>Math.abs(q[0]-x)<(q[2]+l.w)/2+5&&Math.abs(q[1]-y)<(q[3]+l.h)/2+4))ok=false;
  l.e.classList.toggle('no',!ok);l.e.style.transform=`translate(${(x-l.w/2).toFixed(1)}px,${(y-l.h/2).toFixed(1)}px)`;if(ok)used.push([x,y,l.w,l.h])}}
size();{const f=wide()?.82:Math.max(1,.62/(W/H)*.9);place([44,33,720*f,20,0,20])}go(VIEW.home,2600);frame();$('load').hidden=true;
