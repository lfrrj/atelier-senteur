/* Flacon 3D de la page d'accueil (image d'illustration, forme originale).
   Si la 3D n'est pas disponible, l'image flacon-repli.webp reste affichée. */
import * as T from './three-0.170.0.min.js';

/* ---- À personnaliser : nom sur l'étiquette et couleurs ---- */
const NOM=['Atelier','Senteurs'],SOUS='EXTRAIT DE PARFUM';
const TEINTE={a:'#f98a62',b:'#b5143f'}; // haut et bas du liquide

const hero=document.querySelector('header'),zone=document.getElementById('flacon'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<700;
let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){R=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'})}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
hero.prepend(R.domElement);const cv=R.domElement;cv.id='flacon3d';cv.setAttribute('aria-label','Flacon de parfum en 3D, image d\'illustration');cv.setAttribute('role','img');
const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);

/* Éclairage de studio : panneaux lumineux qui se reflètent dans le verre et l'or */
{const E=new T.Scene();E.background=new T.Color('#160709');
 const p=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
 p(.9,8,-5,1,3.5,'#fff3ee',2.6);p(.35,8,-3.2,1,5,'#fff1e6',8);p(2,7,5.5,1,2,'#ffd2bd',5);p(6,1.6,0,7,1.5,'#fff',7);
 p(.5,7,3.4,0,-6,'#ffcfa8',2);p(.5,7,-3.4,0,-6,'#ffcfa8',2);p(10,1.2,0,-5,2,'#8a2e46',2.5);p(3,3,0,2,-7,'#ff9a86',1.5);p(7,5,0,1.5,8,'#ffd9bf',.8);p(7,2.5,0,6,-3,'#ffe6d0',4);p(2.5,1.2,-1.5,3.5,6,'#fff',4);
 const g=new T.PMREMGenerator(R);S.environment=g.fromScene(E,.012).texture;g.dispose()}
const key=new T.DirectionalLight('#fff3ea',1.4);key.position.set(-3,5,4);S.add(key);
const rim=new T.DirectionalLight('#ffc4a0',1.2);rim.position.set(4,2,-3);S.add(rim);

const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

/* Normales lissées (le verre et l'or reflètent sans facettes) */
function lisse(g,plat=1e9){const P=g.attributes.position,n=P.count,N=new Float32Array(n*3),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),k=i=>Math.round(P.getX(i)*1e4)+'|'+Math.round(P.getY(i)*1e4)+'|'+Math.round(P.getZ(i)*1e4);
 const acc=new Map();for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);const f=c.clone().sub(b).cross(a.clone().sub(b));if(Math.min(a.y,b.y,c.y)>=plat)continue;
  for(let j=0;j<3;j++){const K=k(i+j);let v=acc.get(K);if(!v)acc.set(K,v=new T.Vector3());v.add(f)}}
 for(let i=0;i<n;i++){const j=i-i%3,v=Math.min(P.getY(j),P.getY(j+1),P.getY(j+2))>=plat?a.set(0,1,0):b.copy(acc.get(k(i))).normalize();N.set([v.x,v.y,v.z],i*3)}
 g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
/* Pavé aux arêtes arrondies : largeur, hauteur, profondeur, rayon des coins, biseau */
function pave(w,h,d,r,b,seg=10){const s=new T.Shape(),x=w/2-b,y0=b,y1=h-b;r=Math.min(r,x,(y1-y0)/2);
 s.moveTo(-x+r,y0);s.lineTo(x-r,y0);s.quadraticCurveTo(x,y0,x,y0+r);s.lineTo(x,y1-r);s.quadraticCurveTo(x,y1,x-r,y1);s.lineTo(-x+r,y1);s.quadraticCurveTo(-x,y1,-x,y1-r);s.lineTo(-x,y0+r);s.quadraticCurveTo(-x,y0,-x+r,y0);
 const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:seg,curveSegments:20});g.translate(0,0,-(d-2*b)/2);return lisse(g.index?g.toNonIndexed():g)}

/* Lumière ajoutée sans assombrir le fond de la page */
const LUM={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};

/* Flacon */
const F=new T.Group();S.add(F);
const add=(g,m,y=0,p=F,o=0)=>{const x=new T.Mesh(g,m);x.position.y=y;x.renderOrder=o;p.add(x);return x};
const gold=new T.MeshPhysicalMaterial({color:'#efc08a',metalness:1,roughness:.16,clearcoat:.7,clearcoatRoughness:.08,envMapIntensity:1.35,emissive:'#7a4216',emissiveIntensity:.18});
/* Verre : reflets ajoutés à la lumière (il reste transparent sur le fond du site) + légère teinte */
const refl=(side,i)=>new T.MeshPhysicalMaterial({color:'#000',roughness:.03,metalness:0,ior:1.5,specularIntensity:1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:i,side,transparent:true,depthWrite:false,...LUM});
const tint=new T.MeshPhysicalMaterial({color:'#ffe9ef',roughness:.2,transparent:true,opacity:.05,depthWrite:false});
const BW=1.86,BH=1.84,BD=1.1,BB=.17,BY=-1.05;
const body=pave(BW,BH,BD,.34,BB,12);
add(body,refl(T.BackSide,.8),BY,F,2);add(body,tint,BY,F,3);add(body,refl(T.FrontSide,.85),BY,F,6);
/* Base épaisse : bloc de verre sous le liquide */
add(pave(BW-.2,.3,BD-.2,.24,.08,6),new T.MeshPhysicalMaterial({color:'#ffdfe7',roughness:.08,transparent:true,opacity:.22,depthWrite:false}),BY+.05,F,1);
/* Liquide */
const LB=BY+.3,LT=.4,juG=pave(BW-.13,LT-LB+.6,BD-.13,.3,.13,8);
/* surface du liquide bien plate, jusqu'aux parois */
{const P=juG.attributes.position,h=LT-LB;for(let i=0;i<P.count;i++)if(P.getY(i)>h)P.setY(i,h);lisse(juG,h-1e-5)}
juG.setAttribute('color',new T.BufferAttribute(new Float32Array(juG.attributes.position.count*3),3));
const juM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.06,envMapIntensity:.45,clearcoat:1,transparent:true,opacity:.86,emissive:'#fff',emissiveIntensity:.34});
juM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor*(.5+1.*pow(clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),1.4));')};
add(juG,juM,LB,F,1);
/* Col, tube plongeur, bague et pompe */
const TOP=BY+BH;
add(new T.CylinderGeometry(.2,.22,.16,40),refl(T.FrontSide,2),TOP+.06,F,6);
add(new T.CylinderGeometry(.016,.016,TOP-LB,10),new T.MeshStandardMaterial({color:'#fff3ec',roughness:.3,transparent:true,opacity:.6}),(TOP+LB)/2,F,2);
const lathe=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),72);
add(lathe([[0,0],[.3,0],[.33,.015],[.34,.05],[.34,.1],[.32,.13],[.13,.14],[.13,.18],[0,.18]]),gold,TOP+.04);
const pump=new T.Group();pump.position.y=TOP+.22;F.add(pump);
add(lathe([[0,0],[.08,0],[.08,.08],[.15,.08],[.18,.11],[.18,.27],[.15,.3],[0,.3]]),gold,0,pump);
const noz=add(new T.CylinderGeometry(.03,.04,.05,20),new T.MeshStandardMaterial({color:'#2a0d14',roughness:.4}),.19,pump);noz.rotation.z=Math.PI/2;noz.position.x=-.18;
/* Bouchon doré cannelé */
const cap=new T.Group();F.add(cap);const CY=TOP+.2;
{const pts=[[0,0],[.36,0],[.4,.015],[.415,.05],[.415,.1],[.395,.125]];for(let i=0;i<=24;i++)pts.push([.4,.14+i*.44/24]);pts.push([.415,.6],[.415,.64],[.4,.675],[.36,.695],[.2,.71],[0,.715]);
 const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),288,Math.PI),P=g.attributes.position;
 for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i),z=P.getZ(i),e=Math.min(1,Math.max(0,(y-.13)/.05))*Math.min(1,Math.max(0,(.59-y)/.05)),k=1-.05*e*(.5-.5*Math.cos(Math.atan2(z,x)*36));P.setX(i,x*k);P.setZ(i,z*k)}
 g.computeVertexNormals();add(g,gold,0,cap)}
/* Étiquette : lettres en or posées sur le verre */
const lab=add(new T.PlaneGeometry(1.1,.82),new T.MeshPhysicalMaterial({color:'#ffeccb',metalness:1,roughness:.22,envMapIntensity:1.4,emissive:'#ffe6bd',emissiveIntensity:1.1,transparent:true,depthWrite:false}),BY+BH*.47,F,5);lab.position.z=BD/2+.002;
const drawLab=()=>{const t=canv(1024,764,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';
  x.lineWidth=4;x.strokeRect(14,14,w-28,h-28);x.lineWidth=2;x.strokeRect(30,30,w-60,h-60);
  x.font='italic 600 150px "Cormorant Garamond",Didot,Georgia,serif';x.fillText(NOM[0],w/2,300);x.fillText(NOM[1],w/2,460);
  x.lineWidth=3;x.beginPath();x.moveTo(w/2-90,540);x.lineTo(w/2+90,540);x.stroke();
  x.font='500 46px Jost,Arial,sans-serif';x.letterSpacing='14px';x.fillText(SOUS,w/2+7,630)});
 t.colorSpace=T.NoColorSpace;lab.material.alphaMap?.dispose();lab.material.alphaMap=t;lab.material.needsUpdate=true};
drawLab();Promise.all(['italic 600 150px "Cormorant Garamond"','500 46px Jost'].map(f=>document.fonts.load(f))).then(()=>{drawLab();if(calm)frame(0)}).catch(()=>{});

/* Halo derrière le flacon et lueur au sol */
const soft=canv(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff80');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});
const flat=(w,h,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,...m}));o.rotation.x=-Math.PI/2;o.position.y=y;S.add(o);return o};
const glow=flat(6.5,3.6,{blending:T.AdditiveBlending,opacity:.5},-1.34),shade=flat(2.9,1.6,{color:'#000',opacity:.65},-1.33);
const halo=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,...LUM,opacity:.16}));halo.position.set(0,.2,-2.2);S.add(halo);

/* Brume : chaque goutte est calculée par la carte graphique */
const U={t:{value:99},px:{value:1},col:{value:new T.Color()}};
const mk=(n,big)=>{const v=new Float32Array(n*3),r=new Float32Array(n*4),q=Math.random;
 for(let i=0;i<n;i++){const a=q()*6.283,s=Math.sqrt(q())*(big?.4:.42);v.set([-1,Math.cos(a)*s+.05,Math.sin(a)*s],i*3);r.set([q(),q(),q(),q()],i*4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('r',new T.BufferAttribute(r,4));
 const o=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float t,px;attribute vec4 r;varying float A;varying float W;
 void main(){float d=r.x*.3+step(.5,r.w)*.5,a=t-d,life=${big?'3.2+r.y*2.':'2.4+r.y*2.6'},k=clamp(a/life,0.,1.);
 float go=(1.-exp(-a*${big?'1.7':'2.1'}))*(${big?'1.1+r.z*1.7':'.8+r.z*2.4'});
 vec3 p=position*go;p.y+=${big?'a*.07':'-a*a*.035*r.y+a*.05'};
 p+=vec3(sin(a*1.1+r.y*20.),cos(a*.9+r.z*20.),sin(a*.8+r.x*20.))*.09*min(a,2.);
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;W=r.y;
 A=step(0.,a)*step(k,.999)*smoothstep(0.,.04,k)*pow(1.-k,1.5)*${big?'.017':'.6*(.45+.55*sin(a*7.+r.z*40.))'};
 gl_PointSize=px*${big?'(.3+go*.75)':'(.012+.022*r.w*r.w)'}/-m.z;}`,fragmentShader:`
 uniform vec3 col;varying float A;varying float W;void main(){float d=length(gl_PointCoord-.5)*2.;float s=${big?'pow(max(0.,1.-d),1.6)':'smoothstep(1.,.1,d)'};gl_FragColor=vec4(mix(col,vec3(1.,.83,.55),${big?'.45':'.8'}+W*.2),A*s);}`}));
 o.frustumCulled=false;return o};
const mist=new T.Group();mist.add(mk(small?120:220,true),mk(small?700:1600,false));S.add(mist);

/* Poussière dorée permanente */
const D=small?60:130,dp=new Float32Array(D*3),ds=[];for(let i=0;i<D;i++){ds.push([Math.random()*9-4.5,Math.random()*5-2,Math.random()*4-2.6,Math.random()*6.28]);}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
const dust=new T.Points(dg,new T.PointsMaterial({map:soft,color:'#ffd39a',size:.075,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));dust.frustumCulled=false;S.add(dust);

/* Couleurs */
{const a=new T.Color(TEINTE.a),b=new T.Color(TEINTE.b),k=new T.Color(),P=juG.attributes.position,C=juG.attributes.color,h=LT-LB;
 for(let j=0;j<P.count;j++){k.copy(b).lerp(a,Math.pow(Math.min(1,Math.max(0,P.getY(j)/h)),1));C.setXYZ(j,k.r,k.g,k.b)}
 glow.material.color.set(TEINTE.b);halo.material.color.set(TEINTE.a);U.col.value.set(TEINTE.a)}

/* Mise en page */
/* Le canevas couvre tout l'en-tête ; le flacon est centré sur la zone #flacon */
function size(){const h=hero.getBoundingClientRect(),z=zone.getBoundingClientRect(),W=Math.round(h.width),H=Math.round(h.height);if(!W||!H||!z.height)return;
 const t=2*Math.tan(cam.fov*Math.PI/360),d=3.75*H/z.height/t;
 R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));R.setSize(W,H,false);cam.aspect=W/H;
 cam.position.set(0,.5+d*.05,d);cam.lookAt(0,.5,0);
 cam.setViewOffset(W,H,-(z.left+z.width/2-h.left-W/2),-(z.top+z.height/2-h.top-H/2),W,H);
 U.px.value=H*R.getPixelRatio()/t;if(calm)frame(0)}

/* Scénario : bouchon levé, deux pressions, bouchon reposé */
let T0=0,start=1.2,fired=false,yaw=.42,vel=0,drag=null,tiltX=0,my=0;
const ez=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},bump=(c,x)=>Math.exp(-(((x-c)/.13)**2));
function spray(){const s=T0-start;if(s>=0&&s<4.6){if(s>1.9){start=T0-.95;fired=false}}else{start=T0;fired=false}if(calm)frame(0)}
function frame(dt){T0+=dt;let s=T0-start;if(s>9){start=T0;fired=false;s=0}
 if(calm)s=-1;
 const up=ez(0,.9,s)-ez(3.6,4.7,s);
 cap.position.set(up*.62,CY+up*.72+Math.sin(T0*1.6)*.03*up,0);cap.rotation.z=-up*.3;
 pump.position.y=TOP+.22-.08*Math.min(1,bump(1.1,s)+bump(1.6,s));
 if(!drag){yaw+=vel;vel*=Math.pow(.04,dt);const rest=Math.round(yaw/6.2832)*6.2832+Math.sin(T0*.45)*.42;yaw+=(rest-yaw)*Math.min(1,dt*.9)}
 tiltX+=(my*.1-tiltX)*Math.min(1,dt*3);F.rotation.set(tiltX,yaw,0);F.position.y=-.25+Math.sin(T0*.9)*.035;
 if(!fired&&s>=1.02){fired=true;mist.position.set(-.2,TOP+.41,0).applyEuler(F.rotation).add(F.position);mist.rotation.y=yaw;U.t.value=0}
 else U.t.value+=dt;
 mist.visible=U.t.value<7;glow.material.opacity=.42+.1*Math.sin(T0*.9);
 for(let i=0;i<D;i++){const d=ds[i];dp[i*3]=d[0]+Math.sin(T0*.2+d[3])*.35;dp[i*3+1]=((d[1]+2+T0*.05)%5)-2;dp[i*3+2]=d[2]}dg.attributes.position.needsUpdate=true;
 R.render(S,cam)}

/* Souris et doigt */
let moved=0;
cv.addEventListener('pointerdown',e=>{drag=e.clientX;moved=0;vel=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{my=e.clientY/innerHeight*2-1;if(drag===null)return;const d=(e.clientX-drag)*.009;moved+=Math.abs(d);yaw+=d;vel=d*.6;drag=e.clientX;if(calm)frame(0)});
const end=()=>{if(drag!==null&&moved<.04)spray();drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',()=>drag=null);

size();frame(0);document.documentElement.classList.add('flacon-ok');const ro=new ResizeObserver(size);ro.observe(hero);ro.observe(zone);
/* L'animation s'arrête quand elle n'est plus à l'écran */
let seen=true,last=0,fini=false;
/* Le téléphone peut couper la 3D (mémoire, mise en veille) : l'image revient, puis on relance */
cv.addEventListener('webglcontextlost',()=>{fini=true;ro.disconnect();cv.remove();document.documentElement.classList.remove('flacon-ok');window.__flacon?.('3D coupée par le téléphone')});
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(hero);
if(calm)frame(0);else if(!window.__test)requestAnimationFrame(function loop(n){if(fini)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(seen)frame(dt);requestAnimationFrame(loop)});
if(window.__test)window.__frame=frame;
