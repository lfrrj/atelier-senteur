/* Flacon 3D de la page d'accueil (image d'illustration, forme originale).
   Si la 3D n'est pas disponible, le dessin d'origine reste affiché. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

/* ---- À personnaliser : nom sur l'étiquette et couleurs ---- */
const NOM=['Atelier','Senteurs'];
const TEINTE={a:'#ffc08a',b:'#e0502f'}; // haut et bas du liquide

const hero=document.querySelector('header'),zone=document.getElementById('flacon'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<700;
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
hero.prepend(R.domElement);const cv=R.domElement;cv.id='flacon3d';cv.setAttribute('aria-label','Flacon de parfum en 3D, image d\'illustration');cv.setAttribute('role','img');
const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);

/* Éclairage de studio : panneaux lumineux qui se reflètent dans le verre */
{const E=new T.Scene();E.background=new T.Color('#1a0a10');
 const p=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
 p(1.6,7,-6,1,2.5,'#fff',9);p(.5,7,-4,1,5,'#ffe9dc',7);p(2.4,6,6,1,1,'#ffc9b0',6);p(5,2,0,7,1,'#fff',8);p(.7,6,3.6,0,-6,'#ffd9b8',10);p(.7,6,-3.6,0,-6,'#ffd9b8',10);p(8,1,0,-5,3,'#7a2c40',2);
 const g=new T.PMREMGenerator(R);S.environment=g.fromScene(E,.015).texture;g.dispose()}
const key=new T.DirectionalLight('#fff0e4',1.6);key.position.set(-3,5,4);S.add(key);

const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

/* Flacon */
const F=new T.Group();S.add(F);
const gold=new T.MeshPhysicalMaterial({color:'#e9b27c',metalness:1,roughness:.17,clearcoat:.6});
const glass=new T.MeshPhysicalMaterial({color:'#fff',roughness:.02,transmission:1,thickness:.5,ior:1.46,envMapIntensity:1.25,specularIntensity:1,attenuationColor:new T.Color('#ffe4d8'),attenuationDistance:5});
const add=(g,m,y=0,p=F)=>{const o=new T.Mesh(g,m);o.position.y=y;p.add(o);return o};
/* Verre taillé : 8 pans, facettes nettes */
const taille=(a,z)=>{const g=new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),8,Math.PI/8).toNonIndexed();g.scale(1,1,z);g.computeVertexNormals();return g};
add(taille([[0,-1.05],[.6,-1.05],[.84,-.86],[1.08,-.48],[1.08,.3],[.8,.72],[.44,1.05],[0,1.05]],.74),glass);
const juG=taille([[0,-.68],[.56,-.68],[.88,-.3],[.88,.38],[.8,.52],[0,.52]],.7),juM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,envMapIntensity:.55,clearcoat:1,emissive:'#fff',emissiveIntensity:.42});
juM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor*(.55+.9*pow(clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),1.5));')};
juG.setAttribute('color',new T.BufferAttribute(new Float32Array(juG.attributes.position.count*3),3));
const juice=add(juG,juM,-.16);
add(new T.CylinderGeometry(.022,.022,.5,12),new T.MeshStandardMaterial({color:'#ffe9dd',roughness:.3}),.74);
const lathe=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),72);
add(lathe([[0,0],[.4,0],[.43,.02],[.43,.1],[.4,.13],[.27,.13],[.27,.2],[0,.2]]),gold,1.04);
const pump=new T.Group();pump.position.y=1.24;F.add(pump);
add(lathe([[0,0],[.1,0],[.1,.1],[.17,.1],[.2,.13],[.2,.3],[.17,.34],[0,.34]]),gold,0,pump);
const noz=add(new T.CylinderGeometry(.035,.045,.05,20),new T.MeshStandardMaterial({color:'#2a0d14',roughness:.4}),.22,pump);noz.rotation.z=Math.PI/2;noz.position.x=-.205;
const cap=new T.Group();F.add(cap);
add(taille([[.33,0],[.37,.03],[.46,.34],[.46,.44],[.3,.72],[0,.72]],1),new T.MeshPhysicalMaterial({color:'#f0b985',metalness:1,roughness:.34,envMapIntensity:1.5,emissive:'#6b3513',emissiveIntensity:.5,side:2}),0,cap);
gold.side=2;
const lab=add(new T.PlaneGeometry(.84,.52),new T.MeshBasicMaterial({transparent:true,toneMapped:false}),-.14);lab.position.z=.745;
const drawLab=()=>{lab.material.map?.dispose();lab.material.map=canv(1024,635,(x,w,h)=>{x.fillStyle=x.strokeStyle='#3a0c20';x.textAlign='center';x.font='178px Italiana,Didot,serif';x.fillText(NOM[0],w/2,265);x.fillText(NOM[1],w/2,440);x.lineWidth=5;x.beginPath();x.moveTo(w/2-70,535);x.lineTo(w/2+70,535);x.stroke()});lab.material.needsUpdate=true};
drawLab();document.fonts?.load('178px Italiana').then(drawLab).catch(()=>{});

/* Lueur colorée au sol */
const soft=canv(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff80');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});
const flat=(w,h,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,...m}));o.rotation.x=-Math.PI/2;o.position.y=y;S.add(o);return o};
const glow=flat(6,3.6,{blending:T.AdditiveBlending,opacity:.5},-1.34),shade=flat(2.7,1.5,{color:'#000',opacity:.6},-1.33);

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
{const a=new T.Color(TEINTE.a),b=new T.Color(TEINTE.b),k=new T.Color(),P=juG.attributes.position,C=juG.attributes.color;
 for(let j=0;j<P.count;j++){k.copy(b).lerp(a,Math.pow(Math.min(1,Math.max(0,(P.getY(j)+.68)/1.36)),1.3));C.setXYZ(j,k.r,k.g,k.b)}
 glow.material.color.set(TEINTE.b);U.col.value.set(TEINTE.a)}

/* Mise en page */
/* Le canevas couvre tout l'en-tête ; le flacon est centré sur la zone #flacon */
function size(){const h=hero.getBoundingClientRect(),z=zone.getBoundingClientRect(),W=Math.round(h.width),H=Math.round(h.height);if(!W||!H||!z.height)return;
 const t=2*Math.tan(cam.fov*Math.PI/360),d=3.75*H/z.height/t;
 R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));R.setSize(W,H,false);cam.aspect=W/H;
 cam.position.set(0,.5+d*.05,d);cam.lookAt(0,.5,0);
 cam.setViewOffset(W,H,-(z.left+z.width/2-h.left-W/2),-(z.top+z.height/2-h.top-H/2),W,H);
 U.px.value=H*R.getPixelRatio()/t;if(calm)frame(0)}

/* Scénario : bouchon levé, deux pressions, bouchon reposé */
let T0=0,start=1.2,fired=false,yaw=.42,vel=0,drag=null,tiltX=0,mx=0,my=0;
const ez=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},bump=(c,x)=>Math.exp(-(((x-c)/.13)**2));
function spray(){const s=T0-start;if(s>=0&&s<4.6){if(s>1.9){start=T0-.95;fired=false}}else{start=T0;fired=false}if(calm)frame(0)}
function frame(dt){T0+=dt;let s=T0-start;if(s>9){start=T0;fired=false;s=0}
 if(calm)s=-1;
 const up=ez(0,.9,s)-ez(3.6,4.7,s);
 cap.position.set(up*.5,1.18+up*.66+Math.sin(T0*1.6)*.03*up,0);cap.rotation.z=-up*.32;
 pump.position.y=1.24-.09*Math.min(1,bump(1.1,s)+bump(1.6,s));
 if(!drag){yaw+=vel;vel*=Math.pow(.04,dt);const rest=Math.round(yaw/6.2832)*6.2832+Math.sin(T0*.45)*.42;yaw+=(rest-yaw)*Math.min(1,dt*.9)}
 tiltX+=(my*.1-tiltX)*Math.min(1,dt*3);F.rotation.set(tiltX,yaw,0);F.position.y=-.25+Math.sin(T0*.9)*.035;
 if(!fired&&s>=1.02){fired=true;mist.position.set(-.23,1.46,0).applyEuler(F.rotation).add(F.position);mist.rotation.y=yaw;U.t.value=0}
 else U.t.value+=dt;
 mist.visible=U.t.value<7;glow.material.opacity=.42+.1*Math.sin(T0*.9);
 for(let i=0;i<D;i++){const d=ds[i];dp[i*3]=d[0]+Math.sin(T0*.2+d[3])*.35;dp[i*3+1]=((d[1]+2+T0*.05)%5)-2;dp[i*3+2]=d[2]}dg.attributes.position.needsUpdate=true;
 R.render(S,cam)}

/* Souris et doigt */
let moved=0;
cv.addEventListener('pointerdown',e=>{drag=e.clientX;moved=0;vel=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{my=e.clientY/innerHeight*2-1;if(drag===null)return;const d=(e.clientX-drag)*.009;moved+=Math.abs(d);yaw+=d;vel=d*.6;drag=e.clientX;if(calm)frame(0)});
const end=()=>{if(drag!==null&&moved<.04)spray();drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',()=>drag=null);

document.documentElement.classList.add('flacon-ok');size();const ro=new ResizeObserver(size);ro.observe(hero);ro.observe(zone);
/* L'animation s'arrête quand elle n'est plus à l'écran */
let seen=true,last=0;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(hero);
if(calm)frame(0);else if(!window.__test)requestAnimationFrame(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(seen)frame(dt);requestAnimationFrame(loop)});
if(window.__test)window.__frame=frame;
