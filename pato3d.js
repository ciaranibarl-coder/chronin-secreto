/* Chronín en 3D: patito de vinilo con lentes de sol y gorro de navidad, bailando.
   Proporciones tomadas de assets/chronin-pato.png. */
(function(){
const host=document.getElementById('rig'),stage=document.getElementById('stage');
function respaldo(){host.textContent='';const im=new Image();im.alt='';im.src='assets/chronin-pato.png';
  Object.assign(im.style,{left:'8%',top:'2%',width:'84%',borderRadius:'24px'});host.append(im)}
if(!window.THREE){respaldo();return}
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){respaldo();return}
const T=THREE;
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputEncoding=T.sRGBEncoding;
renderer.domElement.style.cssText='width:100%;height:100%;display:block';
host.append(renderer.domElement);
document.querySelector('#stage .sombra').style.display='none';

const scene=new T.Scene();
const cam=new T.PerspectiveCamera(28,1,0.1,100);
cam.position.set(0,2.6,13.8);cam.lookAt(0,2.55,0);

const C=h=>new T.Color(h).convertSRGBToLinear();
const vinilo=h=>new T.MeshPhysicalMaterial({color:C(h),roughness:.42,clearcoat:.35,clearcoatRoughness:.5});
const amarillo=vinilo('#ffd21a'),naranjo=vinilo('#ff7f1e');
const rojo=new T.MeshStandardMaterial({color:C('#e0122b'),roughness:.95});
const blanco=new T.MeshStandardMaterial({color:C('#f6f3ee'),roughness:1});
const negro=new T.MeshPhysicalMaterial({color:C('#111111'),roughness:.12,clearcoat:1,clearcoatRoughness:.05});
const montura=new T.MeshPhysicalMaterial({color:C('#1a1a1a'),roughness:.35,clearcoat:.6});
const boca=new T.MeshStandardMaterial({color:C('#b3262c'),roughness:.7});
const lengua=new T.MeshStandardMaterial({color:C('#ff6f6f'),roughness:.6});

scene.add(new T.HemisphereLight(C('#ffffff'),C('#e8b46a'),.75));
const key=new T.DirectionalLight(0xffffff,.95);key.position.set(3.5,6,7);scene.add(key);
const fill=new T.DirectionalLight(0xfff1dc,.35);fill.position.set(-5,2,4);scene.add(fill);
const rim=new T.DirectionalLight(0xffffff,.55);rim.position.set(-1,4,-6);scene.add(rim);

const S=(r=1,w=48,h=32)=>new T.SphereGeometry(r,w,h);
function mesh(g,m,p,s,r){const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);return o}

// sombra suave
const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');
const gr=cx.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(1,'rgba(0,0,0,0)');
cx.fillStyle=gr;cx.fillRect(0,0,128,128);
const sombra=mesh(new T.PlaneGeometry(3.6,1.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}),[0,0.005,0.1],null,[-Math.PI/2,0,0]);
scene.add(sombra);

const todo=new T.Group();scene.add(todo);

// patas: pies en el suelo y canillas que se estiran hasta la cadera
function pie(lado){
  const g=new T.Group();
  g.add(mesh(S(),naranjo,[0,.1,-.05],[.3,.13,.28]));
  for(const a of [-.55,0,.55]){const d=mesh(S(),naranjo,[Math.sin(a)*.32,.09,.2+Math.cos(a)*.22],[.17,.1,.3],[0,a,0]);g.add(d)}
  g.position.set(lado*.46,0,.2);g.rotation.y=lado*.22;todo.add(g);return g}
const pies=[pie(-1),pie(1)];
const canillas=[0,1].map(()=>{const m=mesh(new T.CylinderGeometry(.13,.15,1,20),naranjo);todo.add(m);return m});

const torso=new T.Group();todo.add(torso);
const BASE=.42;
// cuerpo en forma de pera
const perfil=[[0,.05],[.55,.08],[.95,.3],[1.17,.65],[1.2,.95],[1.1,1.3],[.85,1.62],[.5,1.82],[0,1.88]].map(([r,y])=>new T.Vector2(r,y));
const cuerpo=mesh(new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(40),64),amarillo,null,[1,1,.94]);
cuerpo.geometry.computeVertexNormals();torso.add(cuerpo);
// colita levantada
torso.add(mesh(S(),amarillo,[0,1.35,-1.0],[.34,.26,.5],[-.7,0,0]));
// alas
const alas=[-1,1].map(l=>{const p=new T.Group();p.position.set(l*1.0,1.45,.15);
  p.add(mesh(S(),amarillo,[l*.12,-.42,0],[.27,.58,.5],[0,0,l*.28]));torso.add(p);return p});
// cadera (para las canillas)
const caderas=[-1,1].map(l=>{const o=new T.Object3D();o.position.set(l*.46,.22,.15);torso.add(o);return o});

// cabeza
const cabeza=new T.Group();cabeza.position.set(0,2.62,.1);cabeza.scale.setScalar(1.16);torso.add(cabeza);
cabeza.add(mesh(S(1,64,48),amarillo,null,[1.1,.98,1]));
// pico abierto
const pico=new T.Group();pico.position.set(0,-.2,.86);cabeza.add(pico);
pico.add(mesh(S(),naranjo,[0,.04,.14],[.56,.19,.4],[.1,0,0]));
pico.add(mesh(S(),boca,[0,-.14,.14],[.38,.15,.26]));
const mandibula=new T.Group();mandibula.position.set(0,-.06,0);pico.add(mandibula);
mandibula.add(mesh(S(),naranjo,[0,-.12,.1],[.42,.13,.32]));
mandibula.add(mesh(S(),lengua,[0,-.04,.18],[.26,.07,.2]));
// lentes de sol redondos
const lentes=new T.Group();lentes.position.set(0,.2,.9);cabeza.add(lentes);
for(const l of [-1,1]){
  const o=new T.Group();o.position.set(l*.42,0,0);o.rotation.y=l*.32;lentes.add(o);
  o.add(mesh(new T.CylinderGeometry(.33,.33,.07,48),negro,null,null,[Math.PI/2,0,0]));
  o.add(mesh(new T.TorusGeometry(.34,.05,16,48),montura));
  const brazo=mesh(new T.BoxGeometry(.06,.07,.95),montura,[l*.55,.02,-.62],null,[0,l*-.35,0]);lentes.add(brazo);
}
lentes.add(mesh(new T.TorusGeometry(.11,.04,12,24,Math.PI),montura,[0,.02,.04]));
// gorro: borde blanco, tela roja doblada hacia la derecha y pompón
const gorro=new T.Group();gorro.position.set(.08,.62,-.04);gorro.rotation.set(-.2,0,-.22);cabeza.add(gorro);
gorro.add(mesh(new T.TorusGeometry(.86,.24,24,64),blanco,null,[1,1,.95],[Math.PI/2,0,0]));
gorro.add(mesh(S(.9,48,24,0,Math.PI*2,0,Math.PI/2),rojo,[0,.05,0],[.95,.6,.92]));
const segs=[];let padre=gorro,y0=.45;
const radios=[.78,.66,.53,.41,.31,.22,.15];
for(let i=0;i<radios.length-1;i++){
  const j=new T.Group();j.position.y=i===0?y0:.34;padre.add(j);
  j.add(mesh(new T.CylinderGeometry(radios[i+1],radios[i],.36,32),rojo,[0,.18,0]));
  j.add(mesh(S(radios[i+1],24,16),rojo,[0,.36,0]));
  segs.push(j);padre=j;
}
const pompon=mesh(S(.27,32,24),blanco,[0,.48,0]);padre.add(pompon);
const curva=[-.1,-.35,-.5,-.55,-.5,-.35];

function tam(){const w=stage.clientWidth||300;renderer.setSize(w,w,false);cam.aspect=1;cam.updateProjectionMatrix()}
tam();addEventListener('resize',tam);

const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
// globo de diálogo sobre el escenario
const globo=document.createElement('div');globo.className='globo';globo.setAttribute('aria-live','polite');stage.append(globo);
// trucos al tocarlo: cada toque hace el siguiente
const TRUCOS=[
  {id:'cuac',dur:1.1,txt:'¡Cuac!'},
  {id:'saludo',dur:1.6,txt:'¡Hola! Soy Chronín pascuero'},
  {id:'lentes',dur:1.8,txt:'Te estoy mirando...'},
  {id:'salto',dur:1.0,txt:'¡Ho, ho, cuac!'},
  {id:'gorro',dur:1.4,txt:'¿Te gusta mi gorro?'},
  {id:'vuelo',dur:1.8,txt:'¡Casi vuelo!'},
  {id:'carta',dur:1.6,txt:'¿Ya escribiste tu carta?'},
  {id:'mareo',dur:1.6,txt:'Uy, me mareé'},
  {id:'lentes',dur:1.8,txt:'Shhh, no le cuentes a nadie'}
];
let truco=null,nTruco=0,tGlobo=null;
function hacer(tr){
  truco={...tr,t0:performance.now()/1000};
  globo.textContent=tr.txt;globo.classList.add('ver');
  clearTimeout(tGlobo);tGlobo=setTimeout(()=>globo.classList.remove('ver'),Math.max(1600,tr.dur*1000+600));
  arranca();
}
stage.addEventListener('click',()=>{hacer(TRUCOS[nTruco++%TRUCOS.length])});
stage.tabIndex=0;stage.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stage.click()}});
addEventListener('chronin-festeja',()=>hacer({id:'salto',dur:1.0,txt:'¡Feliz Navidad!'}));
addEventListener('chronin-dice',e=>hacer({id:'lentes',dur:1.8,txt:e.detail||'Shhh'}));

const up=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3();
const campana=f=>Math.sin(Math.min(1,Math.max(0,f))*Math.PI);
function pose(t,ahora){
  const bps=1.7,beat=t*Math.PI*bps;
  const s=Math.abs(Math.sin(beat)),lado=Math.sin(beat);
  torso.position.set(lado*.08,BASE+s*.16,0);
  torso.scale.set(1+(1-s)*.035,1-(1-s)*.05,1+(1-s)*.035);
  torso.rotation.set(0,0,lado*.11);
  todo.position.y=0;todo.rotation.set(0,Math.sin(t*.7)*.5,0);
  cabeza.rotation.set(-.04+Math.sin(beat*2)*.06,0,-Math.sin(beat-.6)*.13);
  mandibula.rotation.x=.32+Math.abs(Math.sin(beat*2))*.3;
  alas[0].rotation.z=-.15-Math.max(0,Math.sin(beat*2))*.75;
  alas[1].rotation.z=.15+Math.max(0,Math.sin(beat*2+Math.PI))*.75;
  pies[0].position.y=Math.max(0,lado)*.22;pies[0].rotation.x=-Math.max(0,lado)*.35;
  pies[1].position.y=Math.max(0,-lado)*.22;pies[1].rotation.x=-Math.max(0,-lado)*.35;
  lentes.position.set(0,.2,.9);gorro.position.set(.08,.62,-.04);gorro.rotation.set(-.2,0,-.22);
  segs.forEach((j,i)=>{j.rotation.z=curva[i]+Math.sin(beat-.8-i*.45)*.09;j.rotation.x=Math.sin(t*.7-i*.3)*.05});

  if(truco){
    const f=(ahora-truco.t0)/truco.dur,c=campana(f);
    if(f>=1)truco=null;
    else switch(truco.id){
      case 'cuac': // se para, mira al frente y grazna con el pico bien abierto
        todo.rotation.y*=1-c;torso.rotation.z*=1-c;
        mandibula.rotation.x=.3+c*.6*(.6+.4*Math.abs(Math.sin(f*Math.PI*6)));
        cabeza.rotation.x=-.04-c*.18;break;
      case 'saludo': // levanta el ala derecha y saluda
        todo.rotation.y*=1-c;
        alas[1].rotation.z=.15+c*2.2+Math.sin(f*Math.PI*8)*.35*c;
        cabeza.rotation.z=c*.18;break;
      case 'lentes': // se baja los lentes y mira por encima
        todo.rotation.y*=1-c;torso.rotation.z*=1-c;
        lentes.position.y=.2-c*.28;lentes.position.z=.9+c*.06;
        cabeza.rotation.x=-.04+c*.22;alas[0].rotation.z=-.15-c*1.4;break;
      case 'salto': // salta y da una vuelta completa
        todo.position.y=c*.55;todo.rotation.y+=Math.min(1,f)*Math.PI*2;break;
      case 'gorro': // el gorro salta y vuelve a su lugar
        gorro.position.y=.62+c*.5;gorro.rotation.z=-.22+Math.min(1,f)*Math.PI*2;
        alas[0].rotation.z=-.15-c*1.6;alas[1].rotation.z=.15+c*1.6;break;
      case 'vuelo': // aletea rápido y se eleva
        todo.position.y=c*.5;
        const a=Math.abs(Math.sin(f*Math.PI*14))*1.4*c;
        alas[0].rotation.z=-.15-a;alas[1].rotation.z=.15+a;
        pies[0].rotation.x=pies[1].rotation.x=c*.5;break;
      case 'carta': // se inclina hacia ti y te apunta con el ala
        todo.rotation.y*=1-c;torso.rotation.x=c*.25;
        alas[0].rotation.z=-.15-c*1.2;alas[0].rotation.y=-c*.9;
        cabeza.rotation.z=-c*.15;break;
      case 'mareo': // gira la cabeza en círculos y se tambalea
        cabeza.rotation.z=Math.sin(f*Math.PI*6)*.35*c;cabeza.rotation.x=Math.cos(f*Math.PI*6)*.25*c;
        torso.rotation.z=Math.sin(f*Math.PI*3)*.2*c;break;
    }
  }
  if(!truco||truco.id!=='carta')alas[0].rotation.y=0;
  sombra.scale.setScalar(Math.max(.4,1-todo.position.y*.3-s*.06));
  todo.updateMatrixWorld(true);
  canillas.forEach((m,i)=>{
    caderas[i].getWorldPosition(va);todo.worldToLocal(va);
    vb.copy(pies[i].position);vb.y+=.15;
    const largo=va.distanceTo(vb);
    m.position.copy(va).add(vb).multiplyScalar(.5);m.scale.set(1,largo,1);
    m.quaternion.setFromUnitVectors(up,va.clone().sub(vb).normalize());
  });
}
const t0=performance.now()/1000;let corriendo=false;
function cuadro(){
  const now=performance.now()/1000;
  pose(quieto?0:now-t0,now);
  renderer.render(scene,cam);
  if(!quieto||truco)requestAnimationFrame(cuadro);else corriendo=false;
}
function arranca(){if(!corriendo){corriendo=true;requestAnimationFrame(cuadro)}}
window.__chronin={pose:(t,id)=>{if(id){const tr=TRUCOS.find(x=>x.id===id);truco={...tr,t0:-t*tr.dur}}pose(1.3,0);renderer.render(scene,cam);truco=null}};
arranca();
})();
