/* Flacon 3D de la page d'accueil (image d'illustration, forme originale).
   Si la 3D n'est pas disponible, l'image flacon-repli.webp reste affichée. */
import * as T from './three-0.170.0.min.js';

/* ---- À personnaliser : nom sur l'étiquette et couleurs ---- */
const NOM=['Atelier','Senteurs'],SOUS='EXTRAIT DE PARFUM';
const TEINTE={a:'#ff9a66',b:'#d11a4a'}; // haut et bas du liquide

let hero=document.querySelector('header'),zone=document.getElementById('flacon'),lieu='accueil';const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<700;
let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){R=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'})}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
hero.prepend(R.domElement);const cv=R.domElement;cv.id='flacon3d';cv.setAttribute('aria-label','Flacon de parfum en 3D, image d\'illustration');cv.setAttribute('role','img');
const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);

const STUDIO=new T.WebGLCubeRenderTarget(small?256:512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
/* Éclairage de studio : panneaux lumineux qui se reflètent dans le verre et l'or */
{const E=new T.Scene();E.background=new T.Color('#160709');
 const p=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
 p(.9,8,-5,1,3.5,'#fff3ee',2.6);p(.35,8,-3.2,1,5,'#fff1e6',8);p(2,7,5.5,1,2,'#ffd2bd',5);p(6,1.6,0,7,1.5,'#fff',7);
 p(.5,7,3.4,0,-6,'#ffcfa8',2);p(.5,7,-3.4,0,-6,'#ffcfa8',2);p(10,1.2,0,-5,2,'#8a2e46',2.5);p(3,3,0,2,-7,'#ff9a86',1.5);p(7,5,0,1.5,8,'#ffd9bf',.8);p(7,2.5,0,6,-3,'#ffe6d0',4);p(2.5,1.2,-1.5,3.5,6,'#fff',4);
 const g=new T.PMREMGenerator(R);S.environment=g.fromScene(E,.012).texture;g.dispose();
 const cc=new T.CubeCamera(.1,30,STUDIO);cc.update(R,E)}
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
const gold=new T.MeshPhysicalMaterial({color:'#f2c891',metalness:1,roughness:.13,clearcoat:.7,clearcoatRoughness:.08,envMapIntensity:1.35,emissive:'#7a4216',emissiveIntensity:.18});
const BW=1.86,BH=1.84,BD=1.1,BB=.17,BY=-1.05;
const LV=1.42; // hauteur du parfum dans le flacon
/* Verre et parfum : chaque rayon de lumière est suivi à travers le flacon (réfraction, reflets internes, couleur selon l'épaisseur) */
const V={cam:{value:new T.Vector3()},mo:{value:new T.Matrix4()},vp:{value:new T.Matrix4()},env:{value:STUDIO.texture},pente:{value:new T.Vector2()},ech:{value:small?2:4},ct:{value:new T.Vector4(.75,.4,1.2,.9)},
 h1:{value:new T.Color('#7a2443')},h2:{value:new T.Color('#3b0d1f')},h3:{value:new T.Color('#250612')},ca:{value:new T.Color(TEINTE.a)},cb:{value:new T.Color(TEINTE.b)}};
const verre=new T.ShaderMaterial({uniforms:V,toneMapped:false,vertexShader:`varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 precision highp float;varying vec3 q;uniform vec3 cam,h1,h2,h3,ca,cb;uniform mat4 mo,vp;uniform samplerCube env;uniform vec2 pente;uniform int ech;uniform vec4 ct;
 const float W=${BW/2},H=${BH/2},D=${BD/2},B=.17,NV=1.5,NL=1.37;
 float rr(vec2 p,vec2 h,float r){vec2 k=abs(p)-h+r;return length(max(k,0.))+min(max(k.x,k.y),0.)-r;}
 float ex(vec3 p,vec2 h,float r,float z,float b){vec2 w=vec2(rr(p.xy,h,r),abs(p.z)-z);return length(max(w,0.))+min(max(w.x,w.y),0.)-b;}
 float so(vec3 p){return ex(p-vec3(0.,H,0.),vec2(W-B,H-B),.34,D-B,B);}
 float sc(vec3 p){return ex(p-vec3(0.,H+.08,0.),vec2(.65,.56),.2,.27,.14);}
 vec3 no(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*so(p+e.xyy)+e.yyx*so(p+e.yyx)+e.yxy*so(p+e.yxy)+e.xxx*so(p+e.xxx));}
 vec3 nc(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*sc(p+e.xyy)+e.yyx*sc(p+e.yyx)+e.yxy*sc(p+e.yxy)+e.xxx*sc(p+e.xxx));}
 vec3 studio(vec3 d,float l){return min(textureCube(env,mat3(mo)*d,l).rgb,vec3(9.));}
 float haut(vec3 p){return p.y-${LV}-dot(p.xz,pente);}
 // ce que voit un rayon qui sort du flacon : bague dorée, sol, fond de la page, panneaux du studio
 vec3 dehors(vec3 p,vec3 d){
  if(p.y>2.*H-.03&&length(p.xz)<.36)return vec3(.95,.6,.3)*(.12+.75*pow(max(0.,1.-length(p.xz)/.36),.5)*.5+studio(reflect(d,vec3(0.,1.,0.)),2.)*.45);
  vec3 a=(mo*vec4(p,1.)).xyz,w=mat3(mo)*d;
  vec3 st=vec3(studio(d+.018*d.zxy,1.).r,studio(d,1.).g,studio(d-.018*d.zxy,1.).b);
  vec4 c=vp*vec4(a+w*2.2,1.);vec2 u=clamp(c.xy/c.w*.5+.5,-.3,1.3);u.y=1.-u.y;
  float g=length((u-ct.xy)/ct.zw);vec3 f=g<.55?mix(h1,h2,g/.55):mix(h2,h3,min(1.,(g-.55)/.45));
  // grand voile lumineux placé derrière le flacon, comme en photo de produit
  vec2 v=a.xy+w.xy/max(.25,-w.z)*1.4-vec2(.1,.1);float vo=exp(-dot(v,v)*.62)*smoothstep(.0,.5,-w.z);
  f+=vec3(1.,.8,.68)*vo*(p.y<${LV}&&p.y>.3?1.05:.16);
  if(w.y<-.05){vec3 s=a+w*((-1.34-a.y)/w.y);f=mix(f,cb*.35*exp(-dot(s.xz,s.xz)*.35),smoothstep(-.05,-.4,w.y));}
  return f+max(st-.22,0.)*.5+st*.06;}
 vec3 filtre(vec3 c){return 1.03-c/max(max(c.r,c.g),max(c.b,.01));}
 vec3 teinte(float y){return mix(cb,ca,smoothstep(.1,1.5,y));}
 vec3 rayon(vec3 q){
  vec3 v=normalize(q-cam),n=no(q),p=q,d=refract(v,n,1./NV),T=vec3(1.),L=vec3(0.);
  float F=.04+.96*pow(1.-clamp(dot(-v,n),0.,1.),5.);int m=0;bool fini=false; // m : 0 verre, 1 parfum, 2 air
  for(int i=0;i<8;i++){
   float t=.006;
   if(m==0){bool c=false;
    for(int j=0;j<20;j++){vec3 x=p+d*t;float a=sc(x),b=-so(x);if(a<.0015){c=true;break;}if(b<.0008&&t>.02)break;t+=max(.0015,min(a,max(b,.004)));}
    p+=d*t;T*=exp(-vec3(.05,.12,.09)*t);
    if(c){vec3 k=nc(p);float s=haut(p);
     L+=T*vec3(1.,.72,.5)*.35*smoothstep(.022,.0,abs(s));
     if(s<0.){d=refract(d,k,NV/NL);p-=k*.004;m=1;}
     else{vec3 e=refract(d,k,NV);if(dot(e,e)<.1){d=reflect(d,k);p+=k*.004;}else{d=e;p-=k*.004;m=2;}}
    }else{vec3 k=no(p),e=refract(d,-k,NV);
     if(dot(e,e)<.1){d=reflect(d,-k);p-=k*.004;T*=.94;}
     else{L+=T*dehors(p,e);fini=true;break;}}
   }else{
    for(int j=0;j<16;j++){float a=-sc(p+d*t);if(a<.0015)break;t+=max(.002,a);}
    // surface du parfum
    float s=haut(p),vs=d.y-dot(d.xz,pente),ts=-s/vs;bool surf=ts>.001&&ts<t;if(surf)t=ts;
    // tube plongeur
    float A=dot(d.xz,d.xz),Bb=dot(p.xz,d.xz),C=dot(p.xz,p.xz)-.00068,De=Bb*Bb-A*C;
    if(De>0.&&A>1e-5){float tt=(-Bb-sqrt(De))/A;if(tt>0.&&tt<t&&(p+d*tt).y>.36){vec3 x=p+d*tt,k=normalize(vec3(x.x,0.,x.z));float lu=.25+.75*pow(abs(dot(k,d)),.6);
      if(m==1){vec3 z=exp(-filtre(teinte(x.y))*tt*2.);T*=z;}
      L+=T*vec3(1.,.9,.84)*(m==1?.13:.26)*lu;T*=m==1?.72:.55;}}
    if(m==1){vec3 c=teinte(p.y+d.y*t*.5),z=exp(-filtre(c)*t*mix(2.7,2.5,smoothstep(.1,1.5,p.y)));L+=T*(1.-exp(-t*1.6))*c*mix(.44,.26,smoothstep(.2,1.4,p.y));T*=z;}
    p+=d*t;
    if(surf){vec3 k=normalize(vec3(-pente.x,1.,-pente.y));
     if(m==1){vec3 e=refract(d,-k,NL);if(dot(e,e)<.1){d=reflect(d,-k);p-=k*.004;}else{d=e;p+=k*.004;m=2;}}
     else{float f=.03+.97*pow(1.-clamp(-dot(d,k),0.,1.),5.);L+=T*f*studio(reflect(d,k),1.)*.6+T*teinte(1.4)*.1;T*=1.-f;d=refract(d,k,1./NL);p-=k*.004;m=1;}
    }else{vec3 k=nc(p);vec3 e=refract(d,-k,m==1?NL/NV:1./NV);d=dot(e,e)<.1?reflect(d,-k):e;p+=k*.004;m=0;}
   }}
  if(!fini)L+=T*dehors(p,d)*.6;
  vec3 c=L*(1.-F)+studio(reflect(v,n),.5)*F*1.9;
  c=mix(c,1.-exp(-(c-.55)/.45)*.45,step(.55,c)); // hautes lumières adoucies
  return pow(clamp(c,0.,1.),vec3(1./2.2));}
 // plusieurs rayons par pixel : contours lisses
 void main(){vec3 a=dFdx(q),b=dFdy(q),c=rayon(q+a*.125+b*.375);
  if(ech>1){c+=rayon(q-a*.125-b*.375);if(ech>2){c+=rayon(q+a*.375-b*.125)+rayon(q-a*.375+b*.125);c*=.25;}else c*=.5;}
  gl_FragColor=vec4(c,1.);}`});
const body=pave(BW,BH,BD,.34,BB,12),corps=add(body,verre,BY,F,1);
/* Col, tube plongeur, bague et pompe */
const TOP=BY+BH;
add(new T.CylinderGeometry(.2,.22,.1,40),gold,TOP+.02);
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
let ETIQ=null; // texte du parfum affiché, sinon le nom de la maison
const drawLab=()=>{const t=canv(1024,764,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';
  x.lineWidth=4;x.strokeRect(14,14,w-28,h-28);x.lineWidth=2;x.strokeRect(30,30,w-60,h-60);
  x.font='italic 600 150px "Cormorant Garamond",Didot,Georgia,serif';if(ETIQ){x.font=`600 ${ETIQ[0].length>6?170:230}px "Cormorant Garamond",Didot,Georgia,serif`;x.fillText(ETIQ[0],w/2,410)}else{x.fillText(NOM[0],w/2,300);x.fillText(NOM[1],w/2,460)}
  x.lineWidth=3;x.beginPath();x.moveTo(w/2-90,540);x.lineTo(w/2+90,540);x.stroke();
  x.font='500 46px Jost,Arial,sans-serif';x.letterSpacing='14px';x.fillText(ETIQ?ETIQ[1]:SOUS,w/2+7,630)});
 t.colorSpace=T.NoColorSpace;lab.material.alphaMap?.dispose();lab.material.alphaMap=t;lab.material.needsUpdate=true};
drawLab();Promise.all(['italic 600 150px "Cormorant Garamond"','500 46px Jost'].map(f=>document.fonts.load(f))).then(()=>{drawLab();if(calm)frame(0)}).catch(()=>{});

/* Halo derrière le flacon et lueur au sol */
const soft=canv(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff80');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});
const flat=(w,h,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,...m}));o.rotation.x=-Math.PI/2;o.position.y=y;S.add(o);return o};
const caus=canv(256,256,x=>{x.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const a=i*2.4,k=30+i%7*9;x.strokeStyle=`rgba(255,255,255,${.05+.05*(i%3)})`;x.lineWidth=2+i%4*2;x.filter='blur(2px)';x.beginPath();x.ellipse(128+Math.cos(a)*22,128+Math.sin(a*1.7)*16,k,k*(.35+.1*(i%4)),a*.25,.3+i%5*.4,2.3+i%6*.35);x.stroke()}x.filter='none';x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(128,128,10,128,128,122);g.addColorStop(0,'#fff');g.addColorStop(.6,'#ffffffb0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,256,256)});
const glow=flat(6.5,3.6,{blending:T.AdditiveBlending,opacity:.5},-1.34),shade=flat(2.9,1.6,{color:'#000',opacity:.65},-1.33),lueur=flat(4.4,2.6,{map:caus,color:TEINTE.a,blending:T.AdditiveBlending,opacity:.55},-1.325);lueur.position.x=.55;lueur.position.z=.35;
const halo=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,...LUM,opacity:.16}));halo.position.set(0,.2,-2.2);S.add(halo);

/* Brume : chaque goutte est calculée par la carte graphique */
const U={t:{value:99},px:{value:1},col:{value:new T.Color()},f:{value:1},clair:{value:0}};
const mk=(n,big)=>{const v=new Float32Array(n*3),r=new Float32Array(n*4),q=Math.random;
 for(let i=0;i<n;i++){const a=q()*6.283,s=Math.sqrt(q())*(big?.4:.42);v.set([-1,Math.cos(a)*s+.05,Math.sin(a)*s],i*3);r.set([q(),q(),q(),q()],i*4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('r',new T.BufferAttribute(r,4));
 const o=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float t,px,f;attribute vec4 r;varying float A;varying float W;
 void main(){float d=r.x*.3+step(.5,r.w)*.5,a=t-d,life=${big?'3.2+r.y*2.':'2.4+r.y*2.6'},k=clamp(a/life,0.,1.);
 float go=(1.-exp(-a*${big?'1.7':'2.1'}))*(${big?'1.1+r.z*1.7':'.8+r.z*2.4'});
 vec3 p=position*go*(.75+.25*f);p.y+=${big?'a*.07':'-a*a*.035*r.y+a*.05'};
 p+=vec3(sin(a*1.1+r.y*20.),cos(a*.9+r.z*20.),sin(a*.8+r.x*20.))*.09*min(a,2.);
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;W=r.y;
 A=(.35+.65*f)*step(0.,a)*step(k,.999)*smoothstep(0.,.04,k)*pow(1.-k,1.5)*${big?'.017':'.6*(.45+.55*sin(a*7.+r.z*40.))'};
 gl_PointSize=px*(.6+.4*f)*${big?'(.3+go*.75)':'(.012+.022*r.w*r.w)'}/-m.z;}`,fragmentShader:`
 uniform vec3 col;uniform float clair;varying float A;varying float W;void main(){float d=length(gl_PointCoord-.5)*2.;float s=${big?'pow(max(0.,1.-d),1.6)':'smoothstep(1.,.1,d)'};gl_FragColor=vec4(mix(col,vec3(1.,.83,.55),${big?'.45':'.8'}+W*.2),A*s);if(clair>.5)gl_FragColor=vec4(mix(vec3(.80,.47,.12),vec3(.93,.66,.27),W),A*s*${big?'.55':'.9'});}`}));
 o.frustumCulled=false;return o};
const mist=new T.Group();mist.add(mk(small?120:220,true),mk(small?700:1600,false));S.add(mist);

/* Poussière dorée permanente */
const D=small?60:130,dp=new Float32Array(D*3),ds=[];for(let i=0;i<D;i++){ds.push([Math.random()*9-4.5,Math.random()*5-2,Math.random()*4-2.6,Math.random()*6.28]);}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
const dust=new T.Points(dg,new T.PointsMaterial({map:soft,color:'#ffd39a',size:.075,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));dust.frustumCulled=false;S.add(dust);

/* Couleurs du parfum : elles glissent vers la teinte demandée */
const but={a:new T.Color(TEINTE.a),b:new T.Color(TEINTE.b)},OR=new T.Color('#ffc45e');
function peint(k){V.ca.value.lerp(but.a,k);V.cb.value.lerp(but.b,k);glow.material.color.copy(V.cb.value);halo.material.color.copy(V.ca.value);lueur.material.color.copy(V.ca.value)}
U.col.value.copy(but.a);peint(1);

/* Mise en page */
/* Le canevas couvre tout l'en-tête ; le flacon est centré sur la zone #flacon */
let finesse=1;
function size(){const h=hero.getBoundingClientRect(),z=zone.getBoundingClientRect(),W=Math.round(h.width),H=Math.round(h.height);if(!W||!H||!z.height)return;
 const t=2*Math.tan(cam.fov*Math.PI/360),d=Math.max(3.75,2.75*z.height/z.width)*H/z.height/t;
 R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2)*finesse);R.setSize(W,H,false);cam.aspect=W/H;
 cam.position.set(0,.5+d*.05,d);cam.lookAt(0,.5,0);
 cam.setViewOffset(W,H,-(z.left+z.width/2-h.left-W/2),-(z.top+z.height/2-h.top-H/2),W,H);
 U.px.value=H*R.getPixelRatio()/t;if(calm)frame(0)}

/* Couleurs du fond de la page (elles changent avec la saison), vues à travers le verre */
function fond(f){if(f){['h1','h2','h3'].forEach((k,i)=>V[k].value.set(f.c[i]));V.ct.value.set(...f.ct);return}
 const c=getComputedStyle(document.querySelector('header'));for(const k of['h1','h2','h3']){const v=c.getPropertyValue('--'+k).trim();if(v)V[k].value.set(v)}V.ct.value.set(.75,.4,1.2,.9)}
fond();

/* Scénario : bouchon levé, deux pressions, bouchon reposé */
const PX=new T.Matrix4(),onde={x:0,z:0,vx:0,vz:0,y:0};
let T0=0,start=1.2,fired=false,touche=false,hist=0,histV=0,presse=-9,yaw=.42,vel=0,drag=null,tiltX=0,my=0;
const ez=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},bump=(c,x)=>Math.exp(-(((x-c)/.13)**2));
function spray(){const s=T0-start;if(s>=0&&s<4.6){if(s>1.9){start=T0-.95;fired=false}}else{start=T0;fired=false}touche=true;if(calm)frame(0)}
function souffle(fort){U.f.value=fort?2:1;U.col.value.copy(fort?OR:V.ca.value);mist.position.set(-.2,TOP+.41,0).applyEuler(F.rotation).add(F.position);mist.rotation.y=yaw;U.t.value=0;if(fort||lieu==='histoire')window.__pschitt?.()}
function frame(dt){T0+=dt;let s=T0-start;peint(calm?1:1-Math.exp(-dt*3.2));
 // sur l'accueil le bouchon se lève tout seul ; dans une fiche, seulement si on touche le flacon
 if(s>9){start=lieu==='accueil'?T0:Infinity;fired=false;touche=false;s=T0-start}
 if(calm)s=-1;
 const H=lieu==='histoire';if(H){s=T0-presse+1.1;histV+=(hist-histV)*Math.min(1,dt*7)}
 const up=H?ez(.13,.25,histV)-ez(.9,.99,histV):ez(0,.9,s)-ez(3.6,4.7,s);
 cap.position.set(up*.62,CY+up*.72+Math.sin(T0*1.6)*.03*up,0);cap.rotation.z=-up*.3;
 pump.position.y=TOP+.22-.08*Math.min(1,bump(1.1,s)+(H?0:bump(1.6,s)));
 if(!drag){yaw+=vel;vel*=Math.pow(.04,dt);const rest=H?histV*6.2832+Math.sin(T0*.45)*.12+.3:Math.round(yaw/6.2832)*6.2832+Math.sin(T0*.45)*.42;yaw+=(rest-yaw)*Math.min(1,dt*(H?6:.9))}
 tiltX+=(my*.1-tiltX)*Math.min(1,dt*3);F.rotation.set(tiltX,yaw,0);F.position.y=-.25+Math.sin(T0*.9)*.035;
 if(!H&&!fired&&s>=1.02&&s<3){fired=true;souffle(touche);touche=false}
 else U.t.value+=dt;
 mist.visible=U.t.value<7;glow.material.opacity=.42+.1*Math.sin(T0*.9);lueur.rotation.z=yaw*.35+Math.sin(T0*.5)*.06;lueur.material.opacity=.5+.12*Math.sin(T0*1.3);
 for(let i=0;i<D;i++){const d=ds[i];dp[i*3]=d[0]+Math.sin(T0*.2+d[3])*.35;dp[i*3+1]=((d[1]+2+T0*.05)%5)-2;dp[i*3+2]=d[2]}dg.attributes.position.needsUpdate=true;
 // le parfum penche et se balance quand on tourne le flacon
 if(dt>0){const w=Math.max(-6,Math.min(6,(yaw-onde.y)/dt));onde.y=yaw;const n=Math.ceil(dt/.012),h=dt/n;for(let i=0;i<n;i++){onde.vx+=(-70*onde.x-2.6*onde.vx+w*1.5)*h;onde.vz+=(-55*onde.z-2.2*onde.vz+Math.abs(w)*.5)*h;onde.x+=onde.vx*h;onde.z+=onde.vz*h}}
 V.pente.value.set(Math.max(-.22,Math.min(.22,onde.x+Math.sin(T0*1.7)*.006)),Math.max(-.2,Math.min(.2,onde.z+Math.cos(T0*1.3)*.006)));
 S.updateMatrixWorld();cam.updateMatrixWorld();V.mo.value.copy(corps.matrixWorld);V.cam.value.copy(cam.position).applyMatrix4(PX.copy(corps.matrixWorld).invert());V.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 R.render(S,cam)}

/* Souris et doigt */
let moved=0;
cv.addEventListener('pointerdown',e=>{drag=e.clientX;moved=0;vel=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{my=e.clientY/innerHeight*2-1;if(drag===null)return;const d=(e.clientX-drag)*.009;moved+=Math.abs(d);yaw+=d;vel=d*.6;drag=e.clientX;if(calm)frame(0)});
const end=()=>{if(drag!==null&&moved<.04){if(lieu==='histoire'){presse=T0;souffle(true)}else spray()}drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',()=>drag=null);

let refus='';R.debug.onShaderError=(g,p,v,f)=>{refus='verre refusé : '+(g.getShaderInfoLog(f)||g.getProgramInfoLog(p)||'').slice(0,80)};
size();frame(0);if(refus){cv.remove();R.dispose();throw Error(refus)}
document.documentElement.classList.add('flacon-ok');hero.classList.add('a3d');const ro=new ResizeObserver(size);ro.observe(hero);ro.observe(zone);
/* L'animation s'arrête quand elle n'est plus à l'écran */
let seen=true,last=0,fini=false;
/* Le téléphone peut couper la 3D (mémoire, mise en veille) : l'image revient, puis on relance */
cv.addEventListener('webglcontextlost',()=>{fini=true;ro.disconnect();cv.remove();document.documentElement.classList.remove('flacon-ok');hero.classList.remove('a3d');delete window.__f3d;window.__flacon?.('3D coupée par le téléphone')});
new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe(cv);
/* Le même flacon sert partout : accueil, histoire en trois temps, fiche d'un parfum.
   pose(lieu, bloc, zone, avant, fond) le déplace ; teinte() change la couleur ; etiquette() change le texte. */
window.__f3d={get lieu(){return lieu},
 pose(l,bloc,z,avant,f){if(hero!==bloc){hero.classList.remove('a3d');ro.disconnect()}hero=bloc;zone=z;lieu=l;bloc.insertBefore(cv,avant||bloc.firstChild);bloc.classList.add('a3d');ro.observe(bloc);ro.observe(z);
  U.t.value=99;drag=null;vel=0;presse=-9;fired=false;touche=false;start=l==='accueil'?T0+1:Infinity;if(l==='histoire')histV=hist;yaw=l==='histoire'?histV*6.2832+.3:.42;U.clair.value=f&&f.clair?1:0;mist.children.forEach(m=>m.material.blending=f&&f.clair?T.NormalBlending:T.AdditiveBlending);onde.y=yaw;fond(f);seen=true;size();frame(0)},
 teinte(a,b){but.a.set(a||TEINTE.a);but.b.set(b||TEINTE.b);if(calm)frame(0)},
 etiquette(e){ETIQ=e||null;drawLab()},
 avance(p){hist=p},souffle(){presse=T0;souffle(false)}};
window.dispatchEvent(new Event('flacon3d'));
if(calm)frame(0);
let nb=-30,duree=0;
if(!calm&&!window.__test)requestAnimationFrame(function loop(n){if(fini)return;if(seen&&!document.hidden&&n-last<400&&++nb>0){duree+=n-last;if(nb>=50){if(duree/nb>40){if(V.ech.value>1)V.ech.value/=2;else if(finesse>.6){finesse-=.2;size()}}nb=-10;duree=0}}const dt=Math.min(.05,(n-last)/1000);last=n;if(seen)frame(dt);requestAnimationFrame(loop)});
if(window.__test)window.__frame=frame;
