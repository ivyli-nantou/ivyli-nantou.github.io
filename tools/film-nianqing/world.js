import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
let s=11;export const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const tex=(c,rx=0,ry=0)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
const box=(w,h,d,x=0,y=0,z=0,ry=0)=>{const g=new T.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};
const mesh=(p,g,m,sh=1)=>{const q=new T.Mesh(Array.isArray(g)?mergeGeometries(g.map(a=>a.index?a.toNonIndexed():a)):g,m);q.castShadow=!!sh;q.receiveShadow=true;p.add(q);return q};
export const world=async()=>{
const sc=new T.Scene();const MAP=await(await fetch('map.json')).json();
const U={mix:{value:0},t:{value:0},sun:{value:new T.Vector3(0,1,0)}};
// ---------- 天空 ----------
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
fragmentShader:`uniform float mix,t;uniform vec3 sun;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return (h(i)*(1.-f.x)+h(i+vec2(1,0))*f.x)*(1.-f.y)+(h(i+vec2(0,1))*(1.-f.x)+h(i+vec2(1,1))*f.x)*f.y;}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 lp(vec3 a,vec3 b,float k){return a*(1.-k)+b*k;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);float sd=max(dot(v,sun),0.);
vec3 day=lp(vec3(.60,.76,.92),vec3(.10,.30,.68),pow(y,.55));
vec3 eve=lp(vec3(1.25,.46,.12),vec3(.20,.22,.46),pow(y,.5));eve=lp(vec3(.50,.36,.48)*lp(vec3(1.),vec3(.35,.45,.9),pow(y,.5)),eve,.35+.65*pow(max(dot(normalize(v.xz),normalize(sun.xz)),0.),1.5));
vec3 c=lp(day,eve,mix);c+=lp(vec3(1.,.95,.85)*.5,vec3(1.,.45,.1)*.8,mix)*pow(sd,lp(vec3(60.),vec3(9.),mix).x)*.7;c+=vec3(1.,.86,.6)*smoothstep(.99955,.9998,sd)*6.*mix;
if(v.y>.01){vec2 p=v.xz/(v.y+.13)*1.25+t*.012;float q=fb(p*1.1);float k=smoothstep(.47,.74,q+.12*n(p*6.))*smoothstep(.01,.13,v.y);float sh=fb(p*1.1+sun.xz*.16);vec3 cl=lp(lp(vec3(.80,.85,.92),vec3(1.05),clamp((q-sh)*3.+.6,0.,1.)),lp(vec3(.42,.28,.42),vec3(1.5,.58,.24),clamp((q-sh)*3.+.35+.6*pow(sd,3.),0.,1.)),mix);c=lp(c,cl,k*.88);}
c*=lp(vec3(1.),vec3(.80,.62,.52),mix).xyz;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(5000,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=-9;
sc.add(sky);
// ---------- 地面貼圖 ----------
const cls={motorway:22,motorway_link:7,trunk:10,primary:10,secondary:10,tertiary:10,unclassified:6,residential:5,service:4,footway:0,path:0,track:3};
const LANES=MAP.r.map(r=>({...r,w:/芬草路二段$/.test(r.n)?11:(cls[r.c]??4)})).filter(r=>r.w);
const creek=MAP.w.filter(w=>w.p.some(p=>Math.hypot(...p)<2500));
const inP=(x,z,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const ds=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];let u=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1);u=Math.max(0,Math.min(1,u));return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz)};
const SEG=[];LANES.forEach(r=>{for(let i=1;i<r.p.length;i++)SEG.push([r.p[i-1],r.p[i],r.w/2])});const CS=[];creek.forEach((w,k)=>{for(let i=1;i<w.p.length;i++)CS.push([w.p[i-1],w.p[i]])});
const near=(x,z,pad)=>SEG.some(q=>Math.abs(q[0][0]-x)<400&&ds(x,z,q[0],q[1])<q[2]+pad);const nearC=(x,z,pad)=>CS.some(q=>ds(x,z,q[0],q[1])<pad);
const SITE=[[-24,-24],[8,-21],[84,-8],[93,4],[82,38],[-4,42],[-30,26]];
const FL=[];for(let i=0;i<3400;i++){const q=i<2600?2600:330,x=-q+R()*2*q,z=-q+R()*2*q;FL.push([x,z,(q<500?14:30)+R()*(q<500?26:60),20+R()*40,-.35+(R()<.5?0:1.57),['#7f9a4a','#93a85a','#6d8c42','#b2a468','#8c7f58','#5f8340','#a9b56b'][R()*7|0]])}
const paint=(px,span)=>tex(cv(px,px,(g,W)=>{const k=W/span;g.fillStyle='#8d9a68';g.fillRect(0,0,W,W);g.setTransform(k,0,0,k,W/2,W/2);
 for(const f of FL){if(Math.hypot(f[0],f[1])<70)continue;g.save();g.translate(f[0],f[1]);g.rotate(f[4]);g.fillStyle=f[5];g.fillRect(-f[2]/2,-f[3]/2,f[2],f[3]);g.strokeStyle='#00000018';g.lineWidth=.5;if(span<2000)for(let y=-f[3]/2;y<f[3]/2;y+=1.6){g.beginPath();g.moveTo(-f[2]/2,y);g.lineTo(f[2]/2,y);g.stroke()}g.restore()}
 const ln=(p,w,c,d)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.lineWidth=w;g.strokeStyle=c;g.setLineDash(d||[]);g.lineJoin='round';g.lineCap=d?'butt':'round';g.stroke();g.setLineDash([])};
 creek.forEach(w=>{ln(w.p,26,'#a9a79d');ln(w.p,24,'#6f8f45');ln(w.p,9,'#8b9178');ln(w.p,6,'#7fa0a8')});
 LANES.forEach(r=>ln(r.p,r.w+1.6,'#b9b7b0'));LANES.forEach(r=>ln(r.p,r.w,'#64666a'));
 LANES.filter(r=>r.w>=10).forEach(r=>{if(r.w===11){ln(r.p,10,'#e9e6dd');ln(r.p,9.7,'#64666a');ln(r.p,.16,'#e8b93a')}else{ln(r.p,9,'#e9e6dd');ln(r.p,8.7,'#64666a');ln(r.p,.16,'#efeee8',[4,6])}});
 if(span<1500){g.beginPath();SITE.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle='#cbc6ba';g.fill();g.save();g.clip();g.strokeStyle='#00000012';g.lineWidth=.06;for(let i=-120;i<120;i+=1.2){g.beginPath();g.moveTo(-60,i);g.lineTo(140,i+40);g.stroke();g.beginPath();g.moveTo(i-20,-60);g.lineTo(i-45,70);g.stroke()}g.restore()}
 g.setTransform(1,0,0,1,0,0);const im=g.getImageData(0,0,W,W),a=im.data;for(let i=0;i<a.length;i+=4){const n=(R()-.5)*13;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(im,0,0)}));
for(const[px,span,y]of[[1024,16000,-.5],[4096,2600,-.12],[4096,420,0]]){const g=new T.PlaneGeometry(span,span);g.rotateX(-Math.PI/2);const t=span>9000?null:paint(px,span);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,color:t?0xffffff:0x8d9a68,roughness:.95}));m.position.y=y;m.receiveShadow=true;sc.add(m)}
// 八卦山台地（西側遠山）
{const g=new T.PlaneGeometry(13000,900,160,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=(p.getY(i)+450)/900;const h=Math.sin(u*.0011)*26+Math.sin(u*.0043+1)*12+Math.sin(u*.013)*5;p.setXYZ(i,u,Math.pow(Math.sin(Math.min(1,v*1.3)*Math.PI/2),1.3)*(215+h)-4,-v*900)}g.rotateY(Math.PI/2*1.06);g.translate(-4300,0,0);g.computeVertexNormals();mesh(sc,g,M(0x4f6b4c,{side:T.DoubleSide}),0)}
// ---------- 社區大樓 ----------
const tile=tex(cv(256,256,(g)=>{g.fillStyle='#f1eee7';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=32){const l=232+R()*14;g.fillStyle=`rgb(${l+3},${l},${l-7})`;g.fillRect(x+1,y+1,30,14)}}),1,1);
const uvw=(g,k=.5)=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const a=ay>ax&&ay>az?[p.getX(i),p.getZ(i)]:ax>az?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];u[i*2]=a[0]*k;u[i*2+1]=a[1]*k}g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
const WALL=M(0xffffff,{map:tile,roughness:.75}),SLAB=M(0xefebe2,{roughness:.7}),DARK=M(0x2a2e35,{roughness:.55,metalness:.25,side:T.DoubleSide}),LOUV=M(0xffffff,{roughness:.6,map:tex(cv(64,64,g=>{g.fillStyle='#2b3038';g.fillRect(0,0,64,64);g.fillStyle='#454c57';for(let y=0;y<64;y+=8)g.fillRect(0,y,64,3)}),1,1)}),GREY=M(0xaaa69f),FRAME=M(0x3b4048,{roughness:.5}),GLW=M(0x1b2430,{roughness:.08,metalness:.55,envMapIntensity:1.3});
const LIT=M(0xffe2ae,{emissive:0xffb35c,emissiveIntensity:0,roughness:.4});
const RAIL=new T.MeshPhysicalMaterial({color:0x5a7596,roughness:.06,metalness:.3,transparent:true,opacity:.8,side:T.DoubleSide,envMapIntensity:1.5,map:tex(cv(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#8aa';g.fillRect(0,0,3,128);g.fillStyle='#cdd6e2';g.fillRect(0,0,128,7)}))});RAIL.map.wrapS=T.RepeatWrapping;
const FH=3.2,F1=4.4,RF=F1+FH*7; // 9F 樓地板
const outline=(w,d,off,amp,nx,nz)=>{const P=[],hw=w/2+off,hd=d/2+off,r=4.2;const side=(ax,az,bx,bz,nX,nZ,L,n)=>{const N=Math.round(L/.45);for(let i=0;i<N;i++){const t=i/N;P.push([ax+(bx-ax)*t,az+(bz-az)*t,nX,nZ,amp*Math.cos(2*Math.PI*n*((r*.78+t*L)/(L+r*1.56)))])}};const arc=(cx,cz,a0,n)=>{for(let i=0;i<14;i++){const a=a0+i/14*Math.PI/2;P.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a),amp*Math.cos(2*Math.PI*n*Math.min(i,14-i)/14*r*.78/(w+r))])}};
 side(-hw+r,-hd,hw-r,-hd,0,-1,w+2*off-2*r,nx);arc(hw-r,-hd+r,-Math.PI/2,nx);side(hw,-hd+r,hw,hd-r,1,0,d+2*off-2*r,nz);arc(hw-r,hd-r,0,nx);side(hw-r,hd,-hw+r,hd,0,1,w+2*off-2*r,nx);arc(-hw+r,hd-r,Math.PI/2,nx);side(-hw,hd-r,-hw,-hd+r,-1,0,d+2*off-2*r,nz);arc(-hw+r,-hd+r,Math.PI,nx);
 return P.map(p=>[p[0]+p[2]*p[4],p[1]+p[3]*p[4]])};
const strip=(P,y0,y1,k=1/1.25)=>{const pos=[],uv=[],ix=[];let L=0;for(let i=0;i<=P.length;i++){const a=P[i%P.length];if(i){const b=P[i-1];L+=Math.hypot(a[0]-b[0],a[1]-b[1])}pos.push(a[0],y0,a[1],a[0],y1,a[1]);uv.push(L*k,0,L*k,1);if(i){const n=i*2-2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
const ext=(P,h)=>{const g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1]))),{depth:h,bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);return g};
let hi=null;
const tower=(cx,cz,w,d,ry,main)=>{const G=new T.Group();G.position.set(cx,0,cz);G.rotation.y=ry;sc.add(G);const nx=2,nz=d>30?3:2;
 const wall=[box(w,RF+FH,d,0,(RF+FH)/2,0)],fr=[],gl=[],lit=[],dk=[],lv=[],sl=[],gr=[];
 const P=outline(w,d,1.75,.72,nx,nz),Pg=outline(w,d,1.62,.72,nx,nz);
 const S=ext(P,.62),Gs=strip(Pg,0,1.12);const slab=new T.InstancedMesh(S,SLAB,8),rail=new T.InstancedMesh(Gs,RAIL,7),m4=new T.Matrix4();for(let i=0;i<8;i++){const y=F1+FH*i-.42;slab.setMatrixAt(i,m4.makeTranslation(0,y,0));if(i<7)rail.setMatrixAt(i,m4.makeTranslation(0,y+.6,0))}slab.castShadow=slab.receiveShadow=rail.castShadow=true;G.add(slab,rail);
 // 窗、白色立柱
 const face=(L,put,centre)=>{const n=Math.round(L/3.9),st=L/n;for(let i=0;i<=n;i++){const u=-L/2+i*st;if(centre&&Math.abs(u)<5.2)continue;wall.push(put(u,RF/2+F1/2,.55,.9,RF-F1,1.1))}
  for(let f=0;f<8;f++)for(let i=0;i<n;i++){const u=-L/2+(i+.5)*st;if(centre&&Math.abs(u)<4.6)continue;const y=F1+FH*f,big=i%3!==1,ww=big?2.5:1.3,hh=big?2.25:1.25,yy=y+.22+(big?hh/2:1.0+hh/2);fr.push(put(u,yy,.03,ww+.2,hh+.2,.14));const on=R()<.5;const pw=ww/2-.06;for(const q of[-1,1])(on?lit:gl).push(put(u+q*(pw/2+.03),yy,.07,pw,hh,.12))}};
 face(w,(u,y,o,a,b,c)=>box(a,b,c,u,y,-d/2-o),1);face(w,(u,y,o,a,b,c)=>box(a,b,c,u,y,d/2+o),1);face(d,(u,y,o,a,b,c)=>box(c,b,a,w/2+o,y,u),0);face(d,(u,y,o,a,b,c)=>box(c,b,a,-w/2-o,y,u),0);
 // 正面中央垂直量體＋深色格柵＋方盒陽台
 for(const q of[-1,1]){const z=q*(d/2);for(const e of[-1,1]){wall.push(box(1.1,RF+FH+1.6-F1*.0,3.2,e*4.9,(RF+FH+1.6)/2,z+q*1.2));lv.push(box(1.35,RF-1.2,.5,e*3.45,RF/2+1,z+q*2.1));dk.push(box(.16,RF,.5,e*2.7,RF/2+.6,z+q*2.25))}
  wall.push(box(5.4,RF,1.2,0,RF/2,z+q*.5),box(10.9,1.5,3.2,0,RF+FH+.9,z+q*1.2));
  for(let f=0;f<8;f++){const y=F1+FH*f;sl.push(box(4.2,.5,2.1,0,y-.1,z+q*2));fr.push(box(3.3,2.45,.12,0,y+1.5,z+q*1.12));const on=R()<.5;for(const e of[-1,1])(on?lit:gl).push(box(1.5,2.25,.1,e*.79,y+1.5,z+q*1.17));
   const a=box(4.1,1.1,.06,0,y+.7,z+q*3.0),b1=box(.06,1.1,1.7,-2.05,y+.7,z+q*2.15),b2=box(.06,1.1,1.7,2.05,y+.7,z+q*2.15);mesh(G,[a,b1,b2],RAIL)}}
 // 1F 基座
 wall.push(box(w+3.6,F1-.5,d+3.6,0,(F1-.5)/2,0));for(const q of[-1,1]){for(let u=-w/2+1;u<w/2;u+=3.4)gl.push(box(2.9,2.9,.12,u+1,1.75,q*(d/2+1.82)));for(let u=-d/2+1;u<d/2-1;u+=3.4)gl.push(box(.12,2.9,2.9,q*(w/2+1.82),1.75,u+1))}
 // 9F 退縮＋屋頂
 gr.push(box(w+.7,.9,d+.7,0,RF+FH+.1,0));const top=RF+FH+.5;
 wall.push(box(w*.62,3.3,d*.5,w*.02,top+1.6,d*.06),box(w*.3,6.2,d*.3,w*.14,top+3.1,d*.12),box(.9,8,d*.42,-w*.2,top+4,d*.03));gr.push(box(w*.64,.4,d*.52,w*.02,top+3.4,d*.06));
 const rz=-d/2+5.2,RR=7.6;{const a=new T.Shape();a.absarc(0,0,RR,0,Math.PI*2);const h=new T.Path();h.absarc(0,0,RR-.95,0,Math.PI*2,true);a.holes.push(h);const g=new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false,curveSegments:64});g.rotateX(-Math.PI/2);g.translate(0,top+4.6,rz);dk.push(g);for(let i=0;i<6;i++){const q=i/6*6.283+.5;dk.push(box(.4,4.8,.4,Math.cos(q)*(RR-.5),top+2.3,rz+Math.sin(q)*(RR-.5)))}
  const c=new T.CylinderGeometry(5.4,5.4,3.9,48,1,true);c.translate(0,top+2,rz);mesh(G,c,RAIL);const e=new T.CylinderGeometry(5.5,5.5,.35,48);e.translate(0,top+4,rz);gr.push(e)}
 mesh(G,uvw(mergeGeometries(wall.map(g=>g.toNonIndexed()))),WALL);mesh(G,fr,FRAME,0);mesh(G,gl,GLW,0);mesh(G,lit,LIT,0);mesh(G,dk,DARK);mesh(G,uvw(mergeGeometries(lv.map(g=>g.toNonIndexed())),.6),LOUV);mesh(G,sl,SLAB);mesh(G,gr,GREY);
 if(main){const Q=outline(w,d,2.05,.72,nx,nz);hi=new T.Group();const y=F1+FH*5-.45;const a=new T.Mesh(strip(Q,0,FH+.15),new T.MeshBasicMaterial({color:0xffa826,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false,toneMapped:false}));const em=new T.MeshBasicMaterial({color:0xffc24a,toneMapped:false});const ring=h=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(Q.filter((_,i)=>i%3===0).map(p=>new T.Vector3(p[0],h,p[1])),true),260,.16,6,true);return new T.Mesh(g,em)};hi.add(a,ring(0),ring(FH+.15));hi.position.y=y;hi.mat=a.material;G.add(hi)}
 return G};
const RY=-.262;tower(0,3,28,34,RY,1);tower(31,8,23,19.5,RY);tower(61,16,23,19.5,RY);
// ---------- 大門 ----------
{const G=new T.Group();G.position.set(88,0,-5.5);G.rotation.y=Math.atan2(.563,-.826);sc.add(G);
 const sign=tex(cv(1200,620,(g)=>{g.fillStyle='#34373d';g.fillRect(0,0,1200,620);g.strokeStyle='#272a2f';g.lineWidth=5;for(const x of[330,870]){g.beginPath();g.moveTo(x,0);g.lineTo(x,620);g.stroke()}g.textAlign='center';g.fillStyle='#f3f3f0';g.font='700 118px "Noto Sans TC"';g.letterSpacing='22px';g.fillText('年輕貴族',611,300);g.font='700 52px Arial';g.letterSpacing='5px';g.fillText('SUPER CITY',603,390)}));
 const DK=M(0x34373d,{roughness:.6}),CON=M(0xa9a8a5,{roughness:.9});
 mesh(G,box(9,4.6,.7,-3.5,2.3,0),DK);{const p=new T.Mesh(new T.PlaneGeometry(9,4.65),new T.MeshStandardMaterial({map:sign,roughness:.6}));p.position.set(-3.5,2.3,.37);G.add(p)}
 const sl=[];for(let i=0;i<46;i++)sl.push(box(.1,1.7,.12,-7.9+i*.196,.85,.5));mesh(G,sl,M(0x2b2e33));
 mesh(G,[box(20,.55,6,-7,5.5,-.5),box(.28,5.3,.28,-7,2.65,1.8),box(.28,5.3,.28,2.6,2.65,1.8),box(.28,5.3,.28,2.6,2.65,-2.5),box(8,2.4,.5,-12.2,1.2,0)],DK);
 const dr=[];for(let i=0;i<14;i++)dr.push(box(.07,3.9,.1,1.15+i*.11,1.95,-.3));mesh(G,dr,M(0x1e2024));
 const a=new T.Shape([[3,0],[19,0],[19,2.5],[5.6,4.1],[3,4.1]].map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(a,{depth:.5,bevelEnabled:false});g.translate(0,0,-3.6);mesh(G,g,CON);mesh(G,[box(.5,2.6,4,3.2,1.3,-1.6),box(7,3.4,.5,22,1.7,-3.4)],CON);
 mesh(G,box(.4,1.5,.4,12.3,.75,.3),M(0xe7a51c));const bw=[],br=[];for(let i=0;i<9;i++)(i%2?br:bw).push(box(.95,.13,.08,4.2+i*.95,1.25,.3));mesh(G,bw,M(0xffffff));mesh(G,br,M(0xd2302b));mesh(G,box(.5,2.2,.08,3.35,2.6,.5),M(0xc9201f))}
// ---------- 周邊建物 ----------
const TW=[[0,3,27],[31,8,17],[61,16,17]];const inS=(x,z)=>inP(x,z,SITE)||TW.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]);
const wtex=tex(cv(256,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#00000012';g.fillRect(0,246,256,10);g.fillStyle='#5d6873';g.fillRect(58,70,140,112);g.fillStyle='#8f9ca8';g.fillRect(64,76,61,100);g.fillRect(131,76,61,100);g.fillStyle='#d8d6d0';g.fillRect(50,184,156,9)}));wtex.wrapS=wtex.wrapT=T.RepeatWrapping;
{const wp=[],wu=[],wc=[],rp=[],rc=[],pl=[];const C=new T.Color(),WC=['#e9e2d2','#d9d4c8','#f0ece2','#cfc7b6','#c9c9c6','#e3d3b8','#bfb5a4','#d8bfae'],RC=['#9aa0a0','#7f9f9a','#8a8f94','#a75a45','#b9b5aa','#6f8790','#c6c2b6','#7c8fa3'],tanks=[];
 const add=(p,h,ind)=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}if(A>0)p=[...p].reverse();C.set(WC[R()*8|0]);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.max(1,Math.round(L/3.6)),v=Math.round(h/3.2);const q=[[a,0,0,0],[b,0,u,0],[b,h,u,v],[a,0,0,0],[b,h,u,v],[a,h,0,v]];for(const[e,y,s0,t0]of q){wp.push(e[0],y,e[1]);wu.push(ind?.02:s0,ind?.95:t0);wc.push(C.r,C.g,C.b)}}
  C.set(RC[R()*8|0]);const t=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[]);for(const f of t)for(const i of[...f]){rp.push(p[i][0],h,p[i][1]);rc.push(C.r,C.g,C.b)}
  const x=p.reduce((a,q)=>a+q[0],0)/p.length,z=p.reduce((a,q)=>a+q[1],0)/p.length;pl.push([x,z,Math.sqrt(Math.abs(A)/2)*.6]);if(!ind&&R()<.8&&Math.hypot(x,z)<700)tanks.push([x+R()*3,h,z+R()*3])};
 for(const p of MAP.b){const x=p.reduce((a,q)=>a+q[0],0)/p.length,z=p.reduce((a,q)=>a+q[1],0)/p.length;if(inS(x,z)||(x>-86&&x<-28&&z<2&&z>-64))continue;let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A)/2;if(A<45||p.length>10&&A<250)continue;add(p,A>600?7+R()*3:3.2*(2+(R()*2.4|0)),A>600)}
 // 路邊補上街屋（示意）
 for(const[a,b,w]of SEG){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(L<9||Math.hypot(mx,mz)>1500||w>5.6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(const q of[-1,1])for(let u=3;u<L-6;u+=6+R()*3){if(R()<(Math.hypot(mx,mz)<190?.72:.45))continue;const bw=5+R()*3,dp=9+R()*5,of=w+1.5+dp/2,x=a[0]+ux*(u+bw/2)-uz*q*of,z=a[1]+uz*(u+bw/2)+ux*q*of;if(inS(x,z)||Math.hypot(x-95,z+14)<34||Math.hypot(x+60,z+30)<44||Math.hypot(x,z)<46||nearC(x,z,20)||pl.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+bw*.75)||SEG.some(t=>t[0]!==a&&Math.abs(t[0][0]-x)<300&&ds(x,z,t[0],t[1])<t[2]+dp*.48))continue;const c=(i,j)=>[x+ux*i*bw/2-uz*j*dp/2,z+uz*i*bw/2+ux*j*dp/2];add([c(-1,-1),c(1,-1),c(1,1),c(-1,1)],3.2*(2+(R()*2.3|0)),0)}}
 const mk=(p,c,u,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();return mesh(sc,g,m)};
 mk(wp,wc,wu,new T.MeshStandardMaterial({vertexColors:true,map:wtex,roughness:.9,side:T.DoubleSide}));mk(rp,rc,null,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));
 const tg=new T.CylinderGeometry(.75,.75,1.7,14);tg.translate(0,1.6,0);const im=new T.InstancedMesh(tg,M(0xd4d8dc,{metalness:.8,roughness:.3}),tanks.length),m=new T.Matrix4();tanks.forEach((t,i)=>im.setMatrixAt(i,m.makeTranslation(...t)));im.castShadow=true;sc.add(im);sc.userData.pl=pl}
// 紅磚街屋（依現場照片，兩排）
{const brick=M(0xcf7d58,{roughness:.85}),wht=M(0xf0ece4),rf=M(0x6b7078,{roughness:.6}),drk=M(0x2b2a2c);for(const[cx,cz]of[[-68,-40],[-46,-23]]){const G=new T.Group();G.position.set(cx,0,cz);G.rotation.y=-Math.atan2(-98,73)+Math.PI;sc.add(G);const A=[],W=[],F=[],D=[];for(let i=-4;i<5;i++){const x=i*4.5;A.push(box(4.45,9.6,11,x,4.8,0));const t=new T.Shape([[-2.2,0],[2.2,0],[0,1.9]].map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(t,{depth:11,bevelEnabled:false});g.translate(x,9.6,-5.5);A.push(g);for(const q of[-1,1]){const r=box(3.1,.16,11.6,0,0,0);r.rotateZ(-q*.712);r.translate(x+q*1.13,10.62,0);F.push(r);for(const y of[1.6,4.8,8]){D.push(box(3,2.1,.1,x,y,q*5.52));W.push(box(3.2,.25,.5,x,y-1.1,q*5.7),box(3.2,.16,.2,x,y+1.15,q*5.6))}}}mesh(G,A,brick);mesh(G,F,rf);mesh(G,D,drk,0);mesh(G,W,wht)}}
// ---------- 樹 ----------
{const bl=[];for(const[x,y,z,r]of[[0,3.1,0,1.5],[.9,2.5,.4,1.1],[-.8,2.6,-.5,1.15],[.1,2.3,-1,1]]){const g=mergeVertices(new T.IcosahedronGeometry(r,3).deleteAttribute('uv').deleteAttribute('normal')),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.16*Math.sin(a*6+x*5)*Math.sin(b*7)*Math.sin(c*6+1)+(R()-.5)*.12;p.setXYZ(i,a*k,b*k,c*k)}g.translate(x,y,z);bl.push(g)}const tg=mergeGeometries(bl);tg.computeVertexNormals();{const p=tg.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=.45+.55*Math.min(1,Math.max(0,(p.getY(i)-1.2)/3.2));c.push(k,k,k)}tg.setAttribute('color',new T.Float32BufferAttribute(c,3))}
 const L=[];const put=(x,z,s0)=>L.push([x,z,s0]);
 for(let i=0;i<9;i++){put(16+R()*2,-14+i*4.6,.9+R()*.3);if(i<6)put(46+R()*2,-2+i*5,.85+R()*.3)}for(let i=0;i<14;i++)put(-22+i*7.5,-24+i*1.3+R()*2+(i>1?0:0),.9+R()*.5);for(let i=0;i<14;i++)put(-20+i*7.2,30+i*.9+R()*2,1+R()*.5);for(let i=0;i<6;i++)put(76+R()*6,2+i*5,.8+R()*.5);put(98,7,1);put(101,9,.9);
 let n=0;while(n<2600){const r=60+Math.pow(R(),1.5)*1900,a=R()*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r;if(inS(x,z)||Math.hypot(x-98,z+18)<26||near(x,z,2.5)||nearC(x,z,9)||sc.userData.pl.some(t=>Math.abs(t[0]-x)<30&&Math.hypot(t[0]-x,t[1]-z)<t[2]*1.1+2)||(x>-88&&x<-26&&z<4&&z>-68))continue;put(x,z,.7+R()*1.1);n++}
 const im=new T.InstancedMesh(tg,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),L.length),o=new T.Object3D(),c=new T.Color();L.forEach((t,i)=>{o.position.set(t[0],0,t[1]);o.rotation.y=R()*6;o.scale.setScalar(t[2]);o.scale.y*=.9+R()*.35;o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(['#5f8a3c','#4e7a38','#73994a','#3f6b35'][R()*4|0]))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im);
 const tk=new T.CylinderGeometry(.12,.17,1.9,6);tk.translate(0,.95,0);const ti=new T.InstancedMesh(tk,M(0x6b5744),L.length);L.forEach((t,i)=>{o.position.set(t[0],0,t[1]);o.scale.setScalar(t[2]);o.updateMatrix();ti.setMatrixAt(i,o.matrix)});ti.frustumCulled=false;sc.add(ti);
 // 灌木
 const sg=new T.IcosahedronGeometry(.7,3);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const k=1+.14*Math.sin(p.getX(i)*13)*Math.sin(p.getY(i)*12)*Math.sin(p.getZ(i)*13+1);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}sg.computeVertexNormals()};const S=[];for(let i=0;i<260;i++){const e=i%4;S.push(e===0?[19+R()*1.2,-14+R()*40]:e===1?[14+R()*1.2,-14+R()*42]:e===2?[-22+R()*100,-21+R()*2]:[75+R()*7,0+R()*28])}const si=new T.InstancedMesh(sg,M(0xffffff),S.length);S.forEach((t,i)=>{const z=e=>t[1]+(i%4===2?(t[0]+22)*.17:0);o.position.set(t[0],.35,z());o.scale.set(1,.8+R()*.4,1);o.updateMatrix();si.setMatrixAt(i,o.matrix);si.setColorAt(i,c.set(['#567d36','#6b9140','#47703a'][R()*3|0]))});si.castShadow=true;si.frustumCulled=false;sc.add(si)}
// ---------- 車流 ----------
const cars=[];{const q=LANES.filter(r=>r.w>=10&&r.p.some(p=>Math.hypot(...p)<900)).map(r=>{const d=[0];for(let i=1;i<r.p.length;i++)d.push(d[i-1]+Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]));return{r,d,L:d.at(-1)}}).filter(r=>r.L>30);for(const k of q)for(let i=0;i<Math.max(1,k.L/55);i++)cars.push({k,o:R()*k.L,v:(k.r.w===11?9:14)*(k.r.w===11&&R()<.5?-1:1),c:['#f4f4f2','#d9dcdf','#2c2f34','#8d1f22','#3b5b86','#c9ccd0'][R()*6|0]})}
const cb=mergeGeometries([new RoundedBoxGeometry(4.3,.75,1.75,2,.2).translate(0,.75,0),new RoundedBoxGeometry(2.3,.65,1.55,2,.2).translate(-.2,1.38,0)]);const ci=new T.InstancedMesh(cb,M(0xffffff,{roughness:.25,metalness:.3}),cars.length);{const c=new T.Color();cars.forEach((a,i)=>ci.setColorAt(i,c.set(a.c)))}ci.castShadow=true;ci.frustumCulled=false;sc.add(ci);
// ---------- 光 ----------
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const sh=sun.shadow.camera;sh.left=sh.bottom=-125;sh.right=sh.top=125;sh.near=10;sh.far=900;sun.shadow.bias=-.0004;sun.shadow.normalBias=.12;sc.add(sun,sun.target);const hemi=new T.HemisphereLight(0xffffff,0x888877,1);sc.add(hemi);sc.fog=new T.Fog(0xffffff,500,7000);
const o=new T.Object3D(),L3=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
const envS=new T.Scene();const es=new T.Mesh(sky.geometry,skyM);es.frustumCulled=false;envS.add(es);let pm=null,key='';
const set=(ren,{k=0,az=78,el=40,t=0,tx=20,tz=5,hl=0})=>{U.mix.value=k;U.t.value=t;const a=az*Math.PI/180,e=el*Math.PI/180,v=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));U.sun.value.copy(v);sun.position.set(tx,0,tz).addScaledVector(v,400);sun.target.position.set(tx,0,tz);sun.color.copy(L3('#fff3df','#ffb681',k));sun.intensity=3.1-1.0*k;hemi.color.copy(L3('#cfe2ff','#c9b6c8',k));hemi.groundColor.copy(L3('#a7a08a','#6a5148',k));hemi.intensity=.75-.2*k;sc.fog.color.copy(L3('#c3d5e6','#d99a78',k));LIT.emissiveIntensity=k*1.5;LIT.color.copy(L3('#39485a','#ffdca8',Math.min(1,k*1.3)));
 const K=[k,az,el].map(q=>q.toFixed(1)).join();if(K!==key){key=K;pm??=new T.PMREMGenerator(ren);const rt=pm.fromScene(envS,0,1,9000);sc.environment?.dispose?.();sc.environment=rt.texture}sc.environmentIntensity=.55-.1*k;
 cars.forEach((c,i)=>{const q=c.k,u=(((c.o+c.v*t)%q.L)+q.L)%q.L;let j=1;while(q.d[j]<u)j++;const A=q.r.p[j-1],B=q.r.p[j],f=(u-q.d[j-1])/(q.d[j]-q.d[j-1]||1),an=Math.atan2(B[1]-A[1],B[0]-A[0]),s0=(q.r.w===11?2.6:2.1)*Math.sign(c.v);o.position.set(A[0]+(B[0]-A[0])*f-Math.sin(an)*s0,0,A[1]+(B[1]-A[1])*f+Math.cos(an)*s0);o.rotation.set(0,-an+(c.v<0?Math.PI:0),0);o.updateMatrix();ci.setMatrixAt(i,o.matrix)});ci.instanceMatrix.needsUpdate=true;
 hi.visible=hl>0;hi.mat.opacity=.42*hl};
return{sc,set,MAP}};
