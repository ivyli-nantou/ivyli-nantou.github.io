import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cv,tex} from './world.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
// 依格局圖：1px≈0.0092m；原點在室內中央
const K=.0092,CX=764,CZ=600,X=p=>(p-CX)*K,Z=p=>(p-CZ)*K;
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
export const room=ren=>{const sc=new T.Scene();sc.background=new T.Color(0xe9dfd2);sc.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.42;
const add=(g,m,x,y,z,ry=0,p=sc)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;p.add(q);return q};
const bx=(w,h,d,m,x,y,z,ry,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,ry,p),rb=(w,h,d,r,m,x,y,z,ry,p)=>add(new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z,ry,p);
const wood=(a,b,s=1,c='#c9a886')=>tex(cv(1024,1024,g=>{for(let r=0;r<8;r++)for(let i=-1;i<3;i++){const x=i*512+(r%2)*230,l=Math.random();g.fillStyle=l<.33?a:l<.66?b:c;g.fillRect(x,r*128,510,126);g.globalAlpha=.10;g.strokeStyle='#5a3a20';for(let k=0;k<16;k++){g.beginPath();const y=r*128+k*8+Math.random()*4;g.moveTo(x,y);g.bezierCurveTo(x+150,y+Math.random()*8-4,x+350,y+Math.random()*8-4,x+510,y);g.stroke()}g.globalAlpha=1}}),s,s);
const FLOOR=M(0xffffff,{map:wood('#cfae8c','#d6b797',4),roughness:.5}),TILE=M(0xffffff,{roughness:.35,map:tex(cv(256,256,g=>{g.fillStyle='#d9d8d4';g.fillRect(0,0,256,256);g.strokeStyle='#bcbab4';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,0,128,128);g.strokeRect(0,128,128,128);g.strokeRect(128,128,128,128)}),3,3)});
const WALL=M(0xfaf6ee,{roughness:.9}),CAP=M(0x6c6f76),OAK=M(0xffffff,{map:wood('#b27a48','#b67f4c',1,'#ae7644'),roughness:.55}),LEA=M(0xb0602a,{roughness:.45}),GW=M(0xffffff,{roughness:.6,map:tex(cv(256,256,g=>{g.fillStyle='#c8c2b8';g.fillRect(0,0,256,256);for(let i=0;i<90;i++){g.fillStyle=`rgba(${120+Math.random()*60|0},110,100,.16)`;g.fillRect(Math.random()*256,0,1+Math.random()*4,256)}}))}),WH=M(0xffffff,{roughness:.4}),BLK=M(0x26282c,{roughness:.5}),DOOR=M(0x3b2a24,{roughness:.5}),SAGE=M(0xa9b8a2,{roughness:.95}),GREY=M(0x8b93a0,{roughness:.95}),MET=M(0xc9ced3,{metalness:.9,roughness:.25}),LEAF=M(0x4f8a3f),GLASS=new T.MeshPhysicalMaterial({color:0xa9c6dc,transparent:true,opacity:.28,roughness:.05,side:T.DoubleSide}),BG=new T.MeshPhysicalMaterial({color:0x4b688e,transparent:true,opacity:.6,roughness:.06,side:T.DoubleSide});
const H=2.15,TH=.13;
const rect=(x0,z0,x1,z1,m,y=0)=>{const g=new T.BoxGeometry(X(x1)-X(x0),.12,Z(z1)-Z(z0));return add(g,m,(X(x0)+X(x1))/2,y-.06,(Z(z0)+Z(z1))/2)};
rect(256,453,1234,955,FLOOR);rect(493,273,762,620,FLOOR,.001);rect(998,276,1271,614,FLOOR,.001);rect(762,208,998,514,TILE,.002);rect(256,208,493,453,TILE,.002);
// 前陽台弧形
const arc=[[1234,614],[1271,566],[1340,630],[1374,715],[1392,830],[1406,955],[1234,955]];{const cu=new T.SplineCurve([[1271,566],[1335,625],[1368,700],[1390,830],[1406,955]].map(p=>new T.Vector2(X(p[0]),Z(p[1])))).getPoints(40);const s=new T.Shape([new T.Vector2(X(1234),-Z(955)),new T.Vector2(X(1234),-Z(590)),...cu.map(p=>new T.Vector2(p.x,-p.y))]);const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false});g.rotateX(-Math.PI/2);add(g,TILE,0,-.14,0);const pos=[],ix=[];cu.forEach((p,i)=>{pos.push(p.x,.28,p.y,p.x,1.15,p.y);if(i){const n=i*2-2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}});const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(ix);q.computeVertexNormals();add(q,BG,0,0,0);const c3=new T.CatmullRomCurve3(cu.map(p=>new T.Vector3(p.x,0,p.y)));const k=new T.Mesh(new T.ExtrudeGeometry(new T.Shape([[-.06,0],[.06,0],[.06,.3],[-.06,.3]].map(p=>new T.Vector2(p[1],p[0]))),{steps:60,extrudePath:c3,bevelEnabled:false}),WH);const t=new T.TubeGeometry(c3,60,.03,8);add(t,MET,0,1.17,0);add(new T.TubeGeometry(c3,60,.09,8),WH,0,.14,0);}
// 牆（px 線段，含開口）
const wall=(x0,z0,x1,z1,h=H,y=0)=>{const ax=X(x0),az=Z(z0),bxx=X(x1),bz=Z(z1),L=Math.hypot(bxx-ax,bz-az)+TH,ry=-Math.atan2(bz-az,bxx-ax);bx(L,h,TH,WALL,(ax+bxx)/2,y+h/2,(az+bz)/2,ry);if(y+h>=H-.01)bx(L,.03,TH+.01,CAP,(ax+bxx)/2,H+.015,(az+bz)/2,ry)};
const win=(x0,z0,x1,z1,a=.9,b=1.95)=>{wall(x0,z0,x1,z1,a);wall(x0,z0,x1,z1,H-b,b);const ax=X(x0),az=Z(z0),cx=X(x1),cz=Z(z1),L=Math.hypot(cx-ax,cz-az),ry=-Math.atan2(cz-az,cx-ax);bx(L,b-a,.02,GLASS,(ax+cx)/2,(a+b)/2,(az+cz)/2,ry);for(const t of[0,.5,1])bx(.05,b-a,.08,MET,ax+(cx-ax)*t,(a+b)/2,az+(cz-az)*t,ry)};
const door=(x,z,ry,w=.8,m=DOOR)=>{const p=new T.Group();p.position.set(X(x),0,Z(z));p.rotation.y=ry;sc.add(p);bx(w,2.02,.05,m,w/2,1.01,0,0,p);bx(.1,.03,.12,MET,w-.1,1,0,0,p)};
wall(256,453,256,955);wall(256,955,322,955);wall(384,955,1234,955);wall(1234,955,1406,955);
wall(256,453,412,453);wall(470,453,493,453);wall(256,208,256,453,1.1);wall(256,208,493,208,1.1);wall(493,208,493,273,1.1);
wall(493,273,540,273);win(540,273,715,273);wall(715,273,762,273);wall(493,273,493,618);wall(493,618,762,618);wall(762,273,762,540);wall(762,590,762,618);
wall(762,208,762,273);wall(762,208,820,208);win(820,208,930,208,1.2,1.9);wall(930,208,998,208);wall(998,208,998,535);wall(845,514,998,514);wall(762,514,785,514);
wall(998,276,1060,276);win(1060,276,1220,276);wall(1220,276,1271,276);wall(1271,276,1271,350);win(1271,350,1271,500);wall(1271,500,1271,614);wall(998,590,998,614);wall(998,614,1271,614);
wall(256,793,300,793,.0001);
// 落地窗
{const x=X(1234),a=Z(614),b=Z(955);bx(.1,.25,b-a,WALL,x,2.02,(a+b)/2);bx(.11,.03,b-a,CAP,x,H+.015,(a+b)/2);for(let i=0;i<=4;i++)bx(.07,1.9,.06,MET,x,.95,a+(b-a)*i/4);bx(.02,1.85,b-a,GLASS,x,.93,(a+b)/2);for(const z of[a+.18,b-.18])for(let k=0;k<5;k++)add(new T.CylinderGeometry(.045,.05,1.85,8),GREY,x-.16,.95,z+(k-2)*.07)}
door(322,955,1.25,.6);door(788,514,1.35,.6);door(762,590,Math.PI-.35+.0,.55);door(998,590,.35,.55);door(470,453,1.9+.0,.55);
// 客廳：L 型皮沙發（靠臥室側）、原木茶几、電視櫃
{const g=new T.Group();g.position.set(X(1075),0,Z(672));sc.add(g);const c=(w,h,d,x,y,z)=>rb(w,h,d,.07,LEA,x,y,z,0,g);c(2.5,.3,.85,0,.26,.05);for(const x of[-.83,0,.83])c(.8,.16,.74,x,.47,.08),c(.8,.42,.2,x,.68,-.28);c(.18,.55,.85,1.22,.4,.05);c(.85,.3,.75,-.85,.26,.7);c(.8,.16,.7,-.85,.47,.68);for(const[x,z]of[[-1.1,-.3],[1.2,-.3],[1.2,.4],[-1.1,1]])bx(.05,.12,.05,BLK,x,.06,z,0,g)}
{const t=add(new T.CylinderGeometry(.5,.5,.05,48),OAK,X(1085),.42,Z(805));t.scale.set(1.25,1,.55);for(const[x,z]of[[-.4,-.14],[.4,-.14],[-.4,.14],[.4,.14]])add(new T.CylinderGeometry(.025,.02,.4,8),OAK,X(1085)+x,.2,Z(805)+z);rb(.34,.05,.26,.02,OAK,X(975),.4,Z(812));for(const q of[-.12,.12])bx(.04,.38,.22,OAK,X(975)+q,.19,Z(812));add(new T.CylinderGeometry(.11,.12,.05,20),DOOR,X(1085),.47,Z(805));add(new T.SphereGeometry(.06,16,12),WH,X(1100),.5,Z(800))}
rb(2,.06,.42,.015,OAK,X(1095),.6,Z(925));bx(1.95,.5,.4,WH,X(1095),.32,Z(925));for(let i=0;i<3;i++){bx(.6,.17,.01,WH,X(1095)-.64+i*.64,.2,Z(925)-.206);bx(.6,.14,.02,BLK,X(1095)-.64+i*.64,.46,Z(925)-.2)}
for(let i=0;i<7;i++){const x=X(1095)-.8+i*.25;add(new T.CylinderGeometry(.06,.05,.1,12),i%2?BLK:WH,x,.68,Z(925));add(new T.IcosahedronGeometry(.08+(i%3)*.03,1),LEAF,x,.79,Z(925))}
// 收納高櫃、餐邊櫃
bx(1.5,2.05,.42,GW,X(880),1.03,Z(928));for(let i=1;i<4;i++)bx(.008,2,.01,BLK,X(880)-.75+i*.375,1.03,Z(928)-.214);for(const q of[-.06,.06,-.43,.43])bx(.02,.14,.02,BLK,X(880)+q-.0,1.05,Z(928)-.22);
bx(.95,.85,.42,GW,X(735),.43,Z(928));bx(.95,.5,.34,GW,X(735),1.8,Z(931));bx(.97,.03,.44,OAK,X(735),.87,Z(928));
bx(1.1,.85,.42,WH,X(610),.43,Z(928));bx(1.14,.04,.45,OAK,X(610),.88,Z(928));bx(.3,.25,.25,BLK,X(735),1.0,Z(925));
// 餐桌
{const x=X(625),z=Z(672);rb(1.75,.06,.75,.015,OAK,x,.74,z+.05);for(const a of[-.8,.8])for(const b of[-.28,.38])bx(.07,.72,.07,OAK,x+a,.36,z+b);const ch=(cx,cz,r)=>{const g=new T.Group();g.position.set(cx,0,cz);g.rotation.y=r;sc.add(g);rb(.42,.05,.42,.02,OAK,0,.45,0,0,g);for(const a of[-.18,.18])for(const b of[-.18,.18])bx(.04,b<0?.9:.45,.04,OAK,a,b<0?.45:.22,b,0,g);for(const y of[.65,.8])bx(.38,.07,.03,OAK,0,y,-.18,0,g)};ch(x-.45,z+.68,Math.PI);ch(x+.45,z+.68,Math.PI);ch(x+1.15,z+.05,-Math.PI/2);for(let i=0;i<4;i++)add(new T.CylinderGeometry(.035,.035,.16,12),[BLK,OAK,WH,LEAF][i],x-.6+i*.14,.85,z-.18)}
// 廚房 L 型
{const a=Z(470),b=Z(775);bx(.58,.84,b-a,GW,X(256)+.38,.42,(a+b)/2);bx(.62,.04,b-a+.02,WH,X(256)+.39,.86,(a+b)/2);bx(.36,.65,b-a,WH,X(256)+.26,1.78,(a+b)/2);bx(.42,.02,.5,BLK,X(256)+.38,.89,(a+b)/2+.55);for(const q of[-.12,.12])add(new T.CylinderGeometry(.09,.08,.12,20),MET,X(256)+.38,.95,(a+b)/2+.55+q);bx(.38,.03,.6,MET,X(256)+.38,.885,(a+b)/2-.5);add(new T.TorusGeometry(.09,.012,8,20,Math.PI),MET,X(256)+.2,1.0,(a+b)/2-.5);bx(.36,.2,.7,BLK,X(256)+.28,1.5,(a+b)/2+.55)}
bx(.65,1.75,.62,M(0xd6dade,{metalness:.5,roughness:.3}),X(450),.88,Z(740));
// 鞋櫃層架
bx(.34,1.8,.75,WH,X(280)+.05,.9,Z(858));for(let i=0;i<5;i++)bx(.3,.1,.6,BLK,X(280)+.07,.28+i*.34,Z(858));bx(.7,.02,.45,BLK,X(352),.012,Z(918));
// 臥室
const bed=(x,z,r)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r;sc.add(g);rb(1.5,.42,1.95,.03,WH,0,.22,0,0,g);rb(1.46,.2,1.9,.08,SAGE,0,.5,.02,0,g);rb(1.52,.95,.14,.03,WH,0,.48,-1.0,0,g);for(const q of[-.36,.36])rb(.6,.13,.38,.06,M(0xc2cdbb,{roughness:.95}),q,.65,-.68,0,g);for(const q of[-.45,.45])bx(.01,.2,.7,M(0xe3e3e0),.755,.2,q,0,g)};
bed(X(590)-.04,Z(440)-.35,0);bed(X(1165),Z(440)-.32,0);
bx(.45,2.05,1.1,GW,X(735)-.0,1.03,Z(360)+.1);bx(.4,.9,.9,GREY,X(1022)+.05,.45,Z(350));
for(const[x,z,r]of[[540,285,0],[715,285,0],[1262,350,1],[1262,500,1]])for(let k=0;k<4;k++)add(new T.CylinderGeometry(.04,.045,1.3,8),r?GREY:M(0x3a404c,{roughness:.95}),X(x)+(r?0:(k-1.5)*.07),1.35,Z(z)+(r?(k-1.5)*.07:0));
// 衛浴
{const g=rb(.38,.4,.55,.12,WH,X(962),.2,Z(430),Math.PI/2);rb(.2,.75,.42,.05,WH,X(985),.38,Z(430));const b=add(new T.SphereGeometry(.25,24,12,0,7,Math.PI/2,Math.PI/2),WH,X(960),.86,Z(480));add(new T.CylinderGeometry(.08,.1,.65,14),WH,X(968),.33,Z(480));bx(X(998)-X(762)-.1,1.9,.02,GLASS,X(880),.95,Z(320));bx(.02,1.9,.02,MET,X(880),.95,Z(320));bx(.5,.02,.35,WH,X(880),.02,Z(360));add(new T.CylinderGeometry(.14,.16,.28,18),WH,X(820),.14,Z(262))}
// 工作陽台洗衣機、前陽台盆栽
rb(.6,.9,.6,.04,WH,X(310),.45,Z(262));add(new T.CylinderGeometry(.2,.2,.02,28),BLK,X(310),.5,Z(262)+.31).rotation.x=Math.PI/2;
for(let i=0;i<7;i++){const a=[[1290,640],[1318,668],[1336,710],[1350,765],[1358,820],[1366,870],[1372,915]][i];add(new T.CylinderGeometry(.09,.07,.16,14),i%2?M(0x8c3b2c):BLK,X(a[0]),.08,Z(a[1]));const l=new T.IcosahedronGeometry(.14+.04*(i%3),2);add(l,LEAF,X(a[0]),.28,Z(a[1])).scale.y=1.3}
// 光
const sun=new T.DirectionalLight(0xffe2bd,2.6);sun.position.set(9,8.5,5);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const c=sun.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;c.near=1;c.far=25;sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;sun.shadow.radius=5;sc.add(sun,new T.HemisphereLight(0xfff6ea,0xcdb9a0,.55));
add(new T.PlaneGeometry(200,200).rotateX(-Math.PI/2),M(0xe9dfd2,{roughness:1}),0,-.16,0).castShadow=false;
sc.fog=new T.Fog(0xe9dfd2,16,40);
return{sc,P:{live:[X(1085),0,Z(800)],dine:[X(640),0,Z(690)],kit:[X(360),0,Z(620)],bedA:[X(620),0,Z(430)],bedB:[X(1140),0,Z(430)],bath:[X(880),0,Z(360)],bal:[X(1325),0,Z(810)],wb:[X(375),0,Z(320)]}}};
