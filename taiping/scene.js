// 草屯太平路二段店面＋套房 3D 互動地圖：路網與門牌位置取自 OpenStreetMap，面寬 4.5 米、深度 29 米依格局圖；周邊建物高度與車流為示意
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const REC=await (await fetch('./map.json')).json();
const MAP={roads:REC.filter(q=>q.t==='road'),b:REC.filter(q=>q.t==='building')};
let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
const ren=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
ren.outputColorSpace=T.LinearSRGBColorSpace;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,2,12000);
const U={t:{value:0},F:{value:1},Y:{value:0}};
const FOG='uniform float F,Y;vec3 fog(vec3 c,float d){float f=smoothstep(330.*F,1050.*F,d);return mix(c,mix(vec3(.012,.027,.08),vec3(.76,.86,.95),Y),f);}';
// ground
const gm=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:FOG+'varying vec3 w;void main(){float r=length(w.xz-vec2(-10.,20.));vec3 c=mix(vec3(.03,.055,.13),vec3(.012,.025,.07),smoothstep(0.,320.,r));vec2 g=abs(fract(w.xz/20.)-.5);float l=smoothstep(.49,.5,max(g.x,g.y));c+=l*vec3(.008,.02,.045)*smoothstep(400.,60.,r);c=mix(c,mix(vec3(.74,.78,.70),vec3(.62,.70,.60),smoothstep(40.,320.,r))+l*.02,Y);gl_FragColor=vec4(fog(c,distance(w,cameraPosition)),1.);}'});
const gg=new T.PlaneGeometry(14000,14000);gg.rotateX(-Math.PI/2);sc.add(new T.Mesh(gg,gm));
// roads
const roads=MAP.roads.map(r=>({...r}));
const lane=null;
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
const LOT=[[[-28.49,50.63],[-27.91,46.17],[-56.68,42.46],[-57.26,46.92]]];
const HX=-42.6,HZ=46.5;const inLot=(x,z,pad=0)=>LOT.some(q=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c})||(pad&&Math.hypot(x-HX,z-HZ)<pad);
const main=[{x:HX,z:HZ,w:29,d:4.5,h:14,r:-.129,m:1}];
// 同排連棟街屋（太平路二段西側，示意）：沿路方向 u、往後方向 v
const UX=-.128,UZ=.992,VX=-.992,VZ=-.128,FX=-28.2,FZ=48.4;
const ROWQ=[[-15.5,-3],[38.5,-3],[38.5,33],[-15.5,33]].map(([a,b])=>[FX+a*UX+b*VX,FZ+a*UZ+b*VZ]);
const inRow=(x,z)=>{let c=false;for(let i=0,j=3;i<4;j=i++){const a=ROWQ[i],b=ROWQ[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
for(const k of[-2,-1,1,2,3,4,5,6,7]){const dp=k===-2?22:24+R()*5;B.push({x:FX+k*4.6*UX+dp/2*VX,z:FZ+k*4.6*UZ+dp/2*VZ,w:dp,d:4.4,h:Math.abs(k)===1?7+R()*.6:[7,10.5,14][R()*3|0]+R()*.8,r:-.129,m:0})}
main.forEach(b=>B.push(b));
const hit=(x,z,r)=>{for(const b of B){const R0=b.m?5:Math.min(b.w,b.d)*.5+2;if(Math.hypot(b.x-x,b.z-z)<R0+r*.55)return true}return inLot(x,z,0)||inRow(x,z)};
for(const b of MAP.b){const xs=b.p.map(p=>p[0]),zs=b.p.map(p=>p[1]);const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;if(Math.hypot(x,z)>750||inLot(x,z,0)||inRow(x,z))continue;const e=Math.hypot(b.p[1][0]-b.p[0][0],b.p[1][1]-b.p[0][1]),f=b.p[2]?Math.hypot(b.p[2][0]-b.p[1][0],b.p[2][1]-b.p[1][1]):e;if(e<4||f<4||e>90||f>90)continue;B.push({x,z,w:e,d:f,h:(b.l||3)*3.6+2,r:-Math.atan2(b.p[1][1]-b.p[0][1],b.p[1][0]-b.p[0][0]),m:0})}

// 1 樓店面發光帶
{const g=new T.BoxGeometry(29.6,3.5,5.1),m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffb04a,transparent:true,opacity:.42,depthWrite:false}));m.position.set(HX,1.75,HZ);m.rotation.y=-.129;sc.add(m);
 const e=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:0xffd27a}));e.position.copy(m.position);e.rotation.y=-.129;sc.add(e);}
const shops=[];
for(const[a,b,w,r]of segs){if(r.k==='motorway'||r.k==='motorway_link'||r===lane)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
 for(const sd of[-1,1]){let u=2;while(u<L-2){const big=r.k==='tertiary'||r.k==='primary';const bw=big?6+R()*5:5+R()*1.6,dp=10+R()*4;const cx=a[0]+ux*(u+bw/2),cz=a[1]+uz*(u+bw/2);const off=w+1.5+dp/2;const x=cx-uz*sd*off,z=cz+ux*sd*off;u+=bw+.25;
  if(Math.hypot(x,z)>620||inLot(x,z,0)||inRow(x,z))continue;const den=.85;if(R()>den)continue;
  let ok=true;for(const q of segs){if(q[0]===a)continue;if(dseg(x,z,q[0],q[1])<q[2]+dp*.42){ok=false;break}}
  if(!ok||hit(x,z,bw))continue;
  let h=big?(R()<.12?24+R()*12:11+R()*8):9+R()*5.5;h=Math.min(h,Math.hypot(x-HX,z-HZ)<300?14.5:18);B.push({x,z,w:bw,d:dp,h,r:-Math.atan2(uz,ux),m:0});
  if(big&&Math.hypot(x,z)<420&&R()<.75){const e=w+1.2;shops.push([cx-uz*sd*e,cz+ux*sd*e,bw*.86,-Math.atan2(uz,ux)])}}}}
{const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);const n=B.length;const m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,
vertexShader:'attribute vec3 sz;attribute vec2 k;varying vec3 l,w;flat varying vec3 n,vs;flat varying vec2 vk;void main(){l=position*sz;vs=sz;vk=k;n=normal;vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:FOG+`uniform float t;varying vec3 l,w;flat varying vec3 n,vs;flat varying vec2 vk;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float d=distance(w,cameraPosition);bool top=n.y>.5;float side=abs(n.x)>.5?1.:0.;vec2 p=top?vec2(l.x+vs.x*.5,l.z+vs.z*.5):vec2(side>.5?l.z+vs.z*.5:l.x+vs.x*.5,l.y);vec2 S=top?vs.xz:vec2(side>.5?vs.z:vs.x,vs.y);
vec3 c;float M=vk.y,wn=0.;vec3 base=mix(vec3(.022,.05,.14),vec3(.06,.075,.14),M);c=base*(top?1.35:(side>.5?.75:1.05));
if(!top){vec2 cs=mix(vec2(1.9,3.1),vec2(1.5,vs.y/4.),M);vec2 q=p/cs,id=floor(q),f=fract(q);wn=1.;float r=h(id+floor(vk.x*97.)+side*11.+floor(n.x*3.+n.z*7.+.5));
 float on=step(mix(.66,.36,M),r);float win=smoothstep(.16,.22,f.x)*smoothstep(.84,.78,f.x)*smoothstep(.24,.3,f.y)*smoothstep(.8,.74,f.y);
 wn=win;float fl=.8+.2*sin(t*1.3+r*60.);vec3 wc=mix(mix(vec3(.3,.55,.95),vec3(.75,.85,1.),h(id+3.)),mix(vec3(1.,.66,.3),vec3(1.,.85,.55),h(id+5.)),max(M,step(.8,h(id+9.))));
 float far=smoothstep(600.,1100.,d);c+=mix(wc*win*on*fl*mix(.5,.95,M),mix(vec3(.05,.09,.18),vec3(.55,.38,.18),M),far);c+=win*(1.-on)*vec3(.02,.04,.08);
 if(M>.5){float fy=smoothstep(.06,.0,abs(f.y-.02));c+=fy*vec3(.16,.17,.2);
  float tf=1.-smoothstep(vs.y/4.-.1,vs.y/4.+.1,p.y);c+=tf*vec3(.42,.27,.08)*(.75+.35*sin(t*2.2));}
 c+=vec3(.05,.14,.28)*exp(-p.y*.45)*(1.-M);}
vec2 e=min(p,S-p);float ed=min(e.x,e.y);float wd=max(.12,d*.0011);float ln=1.-smoothstep(wd*.5,wd,ed);c+=ln*mix(vec3(.06,.15,.3),vec3(.85,.72,.5),M)*(M>.5?.9:.75);
vec3 wall=mix(mix(vec3(.80,.79,.76),vec3(.72,.76,.80),fract(vk.x*7.)),vec3(.95,.95,.94),M);vec3 dc=wall*(top?1.:(side>.5?.72:.88));dc=mix(dc,vec3(.25,.35,.45),wn*.75*(1.-smoothstep(600.,1100.,d)));dc=mix(dc,vec3(.42,.46,.5),ln*.6);
c=mix(c,dc,Y);gl_FragColor=vec4(fog(c,d),1.);}`}),n);
const sz=new Float32Array(n*3),k=new Float32Array(n*2),o=new T.Object3D();B.forEach((b,i)=>{o.position.set(b.x,0,b.z);o.rotation.set(0,b.r,0);o.scale.set(b.w,b.h,b.d);o.updateMatrix();m.setMatrixAt(i,o.matrix);sz.set([b.w,b.h,b.d],i*3);k.set([R(),b.m],i*2)});
g.setAttribute('sz',new T.InstancedBufferAttribute(sz,3));g.setAttribute('k',new T.InstancedBufferAttribute(k,2));m.frustumCulled=false;sc.add(m);}
const NIGHT=[],FRAMES=[];
// roof frames + beams on the community
for(const b of main){const f=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(b.w+.5,b.h+.5,b.d+.5)),new T.LineBasicMaterial({color:0xe9d9b8,transparent:true,opacity:.75}));f.position.set(b.x,b.h/2,b.z);f.rotation.y=b.r;sc.add(f);FRAMES.push(f);
 const c=new T.Mesh(new T.CylinderGeometry(.35,.35,240,6,1,true),new T.MeshBasicMaterial({color:0x6a4c22,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));c.position.set(b.x,b.h+120,b.z);sc.add(c);NIGHT.push(c)}
// 土地範圍：地面發光＋邊界光牆
{const wallV=[],wallA=[],idx=[];const H=4;
 for(const q of LOT){const sh=new T.Shape(q.map(p=>new T.Vector2(p[0],-p[1])));const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffb04a,transparent:true,opacity:.28,depthWrite:false}));m.position.y=.5;sc.add(m);
  const ln=new T.LineLoop(new T.BufferGeometry().setFromPoints(q.map(p=>new T.Vector3(p[0],.7,p[1]))),new T.LineBasicMaterial({color:0xffd27a}));sc.add(ln);FRAMES.push(ln);
  for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],n=wallV.length/3;wallV.push(a[0],0,a[1],b[0],0,b[1],a[0],H,a[1],b[0],H,b[1]);wallA.push(1,1,0,0);idx.push(n,n+1,n+2,n+1,n+3,n+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wallV,3));g.setAttribute('a',new T.Float32BufferAttribute(wallA,1));g.setIndex(idx);
 sc.add(new T.Mesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t,Y;varying float v;void main(){float k=v*v*(.75+.25*sin(t*2.));gl_FragColor=vec4(mix(vec3(1.,.62,.2),vec3(.85,.45,.05),Y)*k*.8,1.);}'})));}
// ground glow
{const m=new T.Mesh(new T.PlaneGeometry(110,110).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u)*2.;gl_FragColor=vec4(vec3(.42,.26,.09)*pow(max(0.,1.-r),1.6),1.);}'}));m.position.set(HX,.3,HZ);sc.add(m);NIGHT.push(m)}
const inst=(g,arr,mat)=>{const m=new T.InstancedMesh(g,mat||new T.MeshBasicMaterial(),arr.length);m.frustumCulled=false;const o=new T.Object3D(),c=new T.Color();arr.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(0,a[6]||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(a[7]))});sc.add(m);return m};
const box=new T.BoxGeometry(1,1,1);
const SC=['#ffd23f','#7be04a','#ff5a4d','#f4f6ff','#35d6b5','#ff8f3c','#e8489a'];
inst(box,shops.flatMap(q=>[[q[0],1.5,q[1],q[2],2.8,.5,q[3],'#d9a868'],[q[0],3.9,q[1],q[2]*.9,1.5,.7,q[3],SC[R()*7|0]]]));
{const l=new T.DirectionalLight(0xffffff,2.6);l.position.set(.4,1,.5);sc.add(l,new T.AmbientLight(0x8fb4ff,1.1))}
let FIELD=null;const TREE=new T.MeshLambertMaterial({flatShading:true});
// 周邊農田（示意）
{const fd=[];const FC=['#3d7a3a','#4f8f3e','#6b9b45','#8aa34e','#5c7f3a','#a38b55'];let n=0,t=0;
 while(n<0&&t++<40000){const x=HX-2400+R()*4800,z=HZ-2400+R()*4800;if(Math.hypot(x-HX,z-HZ)>2400)continue;const far=Math.hypot(x-HX,z-HZ)>900?1.8:1,w=(18+R()*30)*far,d=(30+R()*50)*far,r=-.69+(R()<.5?0:Math.PI/2);
  if(inLot(x,z,32)||Math.hypot(x-HX,z-HZ)<120)continue;if(B.some(b=>Math.hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)*.6+12))continue;if(segs.some(q=>dseg(x,z,q[0],q[1])<q[2]+10))continue;
  fd.push([x,.12,z,w,.2,d,r,FC[R()*6|0]]);n++}
 const m=inst(new T.BoxGeometry(1,1,1),fd,new T.MeshLambertMaterial({transparent:true,opacity:.55}));FIELD=m}

// trees
const tr=[];

let tn=0,tt=0;while(tn<700&&tt++<30000){const x=-900+R()*1800,z=-900+R()*1800;if(Math.hypot(x-HX,z-HZ)>900||inLot(x,z)||Math.hypot(x-HX,z-HZ)<30)continue;if(B.some(b=>Math.abs(b.x-x)<b.w*.7+2&&Math.abs(b.z-z)<b.d*.7+2))continue;if(segs.some(q=>dseg(x,z,q[0],q[1])<q[2]+3))continue;const v=1.8+R()*2.8;tr.push([x,v*.9,z,v,v*1.1,v,0,['#0c3a3c','#0d4540','#0a3140'][R()*3|0]]);tn++}
inst(new T.IcosahedronGeometry(1,1),tr,TREE);
// traffic
const major=roads.filter(r=>['tertiary','primary','secondary','residential','unclassified'].includes(r.k)&&r.p.some(p=>Math.hypot(...p)<900)).map(r=>{let d=[0];for(let i=1;i<r.p.length;i++)d.push(d[i-1]+Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]));return{r,d,L:d[d.length-1]}}).filter(r=>r.L>35);
const cars=[];for(const q of major){const n=Math.max(1,Math.round(q.L/({residential:90,unclassified:120}[q.r.k]||45)));for(let i=0;i<n;i++)cars.push({q,o:R()*q.L,v:(6+R()*7)*(R()<.5?-1:1),c:['#fff1d6','#ffb07a','#9fe8ff','#ff8f6b','#ffffff'][R()*5|0]})}
const cm=inst(box,cars.map(c=>[0,0,0,1,1,1,0,c.c]));
const at=(q,u)=>{u=((u%q.L)+q.L)%q.L;let i=1;while(q.d[i]<u)i++;const a=q.r.p[i-1],b=q.r.p[i],f=(u-q.d[i-1])/(q.d[i]-q.d[i-1]||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
// POI arcs
const POI=[['太清宮',45,-68],['虎山親水公園',168,192],['全家便利商店',-32,334],['草屯派出所',-208,-229],['草屯鎮立圖書館',-229,-233],['楓康超市',-167,-284],['炎峰國小',153,-396],['全聯福利中心',-100,-445],['草屯國中',366,-644],['曾漢棋綜合醫院',257,-794]];
const arcs=POI.map(p=>{const a=new T.Vector3(HX,10,HZ),b=new T.Vector3(p[1],3,p[2]),m=a.clone().add(b).multiplyScalar(.5);m.y=30+a.distanceTo(b)*.16;const g=new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),50,2.6,6);const M=new T.Mesh(g,new T.MeshBasicMaterial({color:0x58d8f5,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));sc.add(M);
 const dot=new T.Mesh(new T.SphereGeometry(9,14,10),new T.MeshBasicMaterial({color:0x8cf0ff}));dot.position.copy(b);sc.add(dot);return{M,dot,n:g.index.count}});
const $=i=>document.getElementById(i);
const INFO={
 '太平路店面＋六套房':['p1'],
 '1 樓店面':['1 樓店面','臨 20 米太平路，面寬約 4.5 米、深度約 29 米。適合自營、辦公或出租。',null],
 '2–4 樓套房':['2–4 樓套房','樓上規劃 6 間套房，目前有出租中。租金以實際租約為準。',null],
 '後面巷道':['後面巷道','前後都有路，進出和使用更有彈性。',null],
 '太清宮':['太清宮','在東北側，直線約 140 公尺。','太清宮 草屯'],
 '虎山親水公園':['虎山親水公園','在東南側，直線約 250 公尺。','虎山親水公園'],
 '全家便利商店':['全家便利商店','直線約 290 公尺。','全家便利商店 草屯 太平路'],
 '草屯派出所':['草屯派出所','直線約 320 公尺。','草屯派出所'],
 '草屯鎮立圖書館':['草屯鎮立圖書館','直線約 340 公尺。','草屯鎮立圖書館'],
 '楓康超市':['楓康超市','超市，直線約 350 公尺。','楓康超市 草屯'],
 '炎峰國小':['炎峰國小','國民小學，直線約 480 公尺。','炎峰國小'],
 '全聯福利中心':['全聯福利中心','超市，直線約 500 公尺。','全聯福利中心 草屯 太平路'],
 '草屯國中':['草屯國中','國民中學，直線約 800 公尺。','草屯國中'],
 '曾漢棋綜合醫院':['曾漢棋綜合醫院','綜合醫院，直線約 890 公尺。','曾漢棋綜合醫院']};
const LB=[['g','太平路店面＋六套房',HX,26,HZ],['p','1 樓店面',-29,5,48],['p','2–4 樓套房',-50,13,45],['p','後面巷道',-61,3,60],['r','太平路（20 米）',-6,2,-40],['r','太平路（20 米）',-24,2,140],...POI.map(p=>['p',p[0],p[1],14,p[2]])];
const labels=LB.map(l=>{const tap=l[0]!=='r',e=document.createElement(tap?'button':'div');e.className='lb '+l[0];if(l[0]==='p')e.appendChild(document.createElement('i'));e.append(l[1]);if(tap)e.onclick=()=>l[0]==='g'?show('p1'):info(l[1]);$('labels').appendChild(e);return{e,k:l[0],n:l[1],v:new T.Vector3(l[2],l[3],l[4]),w:0,h:0}});

const oc=new OrbitControls(cam,$('c'));
oc.enableDamping=true;oc.dampingFactor=.07;oc.minDistance=25;oc.maxDistance=7500;oc.maxPolarAngle=1.42;oc.rotateSpeed=.7;oc.zoomSpeed=.9;oc.autoRotateSpeed=-.45;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;oc.autoRotate=!still;
// az, el, dist, target x y z
const VIEW={home:[110,28,120,HX,6,HZ],p1:[125,22,85,HX,6,HZ],p2:[105,30,115,HX,6,HZ],p3:[150,58,2400,0,0,-150],p4:[115,24,90,HX,6,HZ],p5:[110,28,115,HX,6,HZ]};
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
 oc.target.x=Math.max(-2500,Math.min(3000,oc.target.x));oc.target.z=Math.max(-3000,Math.min(3500,oc.target.z));oc.target.y=Math.max(0,Math.min(40,oc.target.y));oc.update();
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
size();{const f=wide()?.82:Math.max(1,.62/(W/H)*.9);place([110,40,600*f,HX,0,HZ])}go(VIEW.home,2600);frame();$('load').hidden=true;
