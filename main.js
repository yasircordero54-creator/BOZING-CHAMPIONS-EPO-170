import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const screens = [...document.querySelectorAll('.screen')];
const show = (id) => { screens.forEach(s=>s.classList.toggle('active',s.id===id)); window.scrollTo(0,0); };
const defaultState = { username:'', unlocked:1, wins:0, fighter:'red', shorts:'classic', gloves:'match' };
let state = {...defaultState, ...JSON.parse(localStorage.getItem('boxingEpo170')||'{}')};
const save = () => { localStorage.setItem('boxingEpo170',JSON.stringify(state)); $('saveStatus').textContent='✓ Progreso guardado en este dispositivo.'; };
const fighterColors = {red:0xc92b35,blue:0x245cba,gold:0xc69a27,white:0xd8dce5};
const fighterNames = {red:'ROOKIE ROJO',blue:'ROOKIE AZUL',gold:'CAMPEÓN DORADO',white:'GUERRERO BLANCO'};
function setupScene(container, arena=false){
  const scene=new THREE.Scene(); scene.background=new THREE.Color(arena?0x11151d:0x171923);
  const camera=new THREE.PerspectiveCamera(35,container.clientWidth/Math.max(1,container.clientHeight),.1,100);
  camera.position.set(0,2.2,arena?9:7); camera.lookAt(0,1.4,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(container.clientWidth,container.clientHeight); container.innerHTML=''; container.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff,0x333344,2));
  const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(3,6,5);scene.add(light);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,12),new THREE.MeshStandardMaterial({color:arena?0x34343a:0x262833,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=0;scene.add(floor);
  if(arena){
    for(let y=1;y<=3;y++){const rail=new THREE.Mesh(new THREE.BoxGeometry(8,.07,.07),new THREE.MeshStandardMaterial({color:y===2?0xd52c37:0xe8e8e8}));rail.position.set(0,y,-1.5);scene.add(rail);}
    const postMat=new THREE.MeshStandardMaterial({color:0xdddddd});
    for(let x of [-4,4])for(let z of [-1.5,1.5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,3,.12),postMat);p.position.set(x,1.5,z);scene.add(p);}
  }
  const group=new THREE.Group();scene.add(group);
  const mat=(color,rough=.75)=>new THREE.MeshStandardMaterial({color,roughness:rough});
  const skin=mat(0xb87956), outfit=mat(fighterColors[state.fighter]||fighterColors.red), glove=mat(state.gloves==='black'?0x171717:state.gloves==='white'?0xf0f0f0:(fighterColors[state.fighter]||fighterColors.red));
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,6,12),skin);torso.position.y=1.65;group.add(torso);
  const shorts=new THREE.Mesh(new THREE.BoxGeometry(1.05,.48,.58),outfit);shorts.position.y=.88;group.add(shorts);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.34,20,16),skin);head.position.y=2.55;group.add(head);
  for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.62,4,8),skin);leg.position.set(x,.36,0);group.add(leg);}
  for(const x of [-.63,.63]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.62,4,8),skin);arm.position.set(x,1.78,0);arm.rotation.z=x<0?-.55:.55;group.add(arm);const g=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),glove);g.position.set(x*1.3,1.48,.08);group.add(g);}
  if(arena){group.position.x=-1.5;const rival=group.clone();rival.position.x=1.5;rival.rotation.y=Math.PI;rival.traverse(o=>{if(o.material)o.material=o.material.clone();});scene.add(rival);rival.traverse(o=>{if(o.material&&o.material.color)o.material.color.set(0x315da8);});}
  let raf;const animate=()=>{raf=requestAnimationFrame(animate);group.rotation.y=Math.sin(Date.now()*.001)*.08;renderer.render(scene,camera);};animate();
  const resize=()=>{if(!container.isConnected)return;camera.aspect=container.clientWidth/Math.max(1,container.clientHeight);camera.updateProjectionMatrix();renderer.setSize(container.clientWidth,container.clientHeight);};window.addEventListener('resize',resize);
  return {dispose(){cancelAnimationFrame(raf);window.removeEventListener('resize',resize);renderer.dispose();}};
}
let preview=null,arenaScene=null;
function renderPreview(){if(preview)preview.dispose();preview=setupScene($('fighterCanvas'));$('fighterName').textContent=fighterNames[state.fighter];}
function renderLevels(){
  $('levelSummary').textContent=`Has desbloqueado ${state.unlocked} de 100 niveles.`;
  const grid=$('levelGrid');grid.innerHTML='';
  for(let n=1;n<=100;n++){const b=document.createElement('button');b.className='level'+(n<=state.unlocked?' unlocked':'')+(n===state.unlocked?' current':'');b.textContent=n;b.disabled=n>state.unlocked;b.addEventListener('click',()=>startFight(n));grid.appendChild(b);}
}
function startFight(level){
  currentLevel=level;playerHP=100;opponentHP=100;$('fightLevel').textContent=level;$('fightMessage').textContent='¡Combate iniciado! Usa golpe y defensa.';updateHealth();
  if(arenaScene)arenaScene.dispose();arenaScene=setupScene($('arenaCanvas'),true);show('fightScreen');
}
let currentLevel=1,playerHP=100,opponentHP=100,guarding=false;
function updateHealth(){$('playerHealth').style.width=playerHP+'%';$('opponentHealth').style.width=opponentHP+'%';}
function finish(win){
  if(win){state.wins++;state.unlocked=Math.min(100,Math.max(state.unlocked,currentLevel+1));save();$('resultTitle').textContent='¡VICTORIA!';$('resultText').textContent=currentLevel===100?'¡Has completado los 100 niveles!':'Nivel completado. Has desbloqueado el siguiente combate.';}
  else{$('resultTitle').textContent='COMBATE TERMINADO';$('resultText').textContent='Puedes volver a intentarlo cuando quieras.';}
  $('nextLevel').textContent=win?'Continuar':'Volver a intentar';$('nextLevel').onclick=()=>win?show('menuScreen'):startFight(currentLevel);show('resultScreen');
}
$('localLogin').onclick=()=>{const name=$('username').value.trim();if(!name){alert('Escribe un nombre de usuario.');return;}state.username=name;save();show('characterScreen');renderPreview();};
$('googleLogin').onclick=()=>alert('El inicio de Google se habilitará cuando configuremos Firebase. Esta demo permite entrar con un apodo.');
$('fighterSelect').onchange=e=>{state.fighter=e.target.value;renderPreview();};
$('shortsSelect').onchange=e=>{state.shorts=e.target.value;};
$('glovesSelect').onchange=e=>{state.gloves=e.target.value;renderPreview();};
$('saveCharacter').onclick=()=>{save();alert('Personaje guardado.');};
$('toMenu').onclick=()=>{save();$('welcomeTitle').textContent='Hola, '+state.username+' 👊';show('menuScreen');};
$('playBtn').onclick=()=>startFight(state.unlocked);
$('levelsBtn').onclick=()=>{renderLevels();show('levelsScreen');};
$('onlineBtn').onclick=()=>show('onlineScreen');
$('profileBtn').onclick=()=>{ $('profileUser').textContent=state.username||'Invitado';$('profileLevel').textContent=state.unlocked+' / 100';$('profileWins').textContent=state.wins;$('profileFighter').textContent=fighterNames[state.fighter];show('profileScreen');};
document.querySelectorAll('.backMenu').forEach(b=>b.onclick=()=>show('menuScreen'));
$('punchBtn').onclick=()=>{if(!screens.find(s=>s.id==='fightScreen').classList.contains('active'))return;opponentHP=Math.max(0,opponentHP-18);if(!guarding)playerHP=Math.max(0,playerHP-8);updateHealth();if(opponentHP===0)finish(true);else if(playerHP===0)finish(false);else $('fightMessage').textContent='¡Buen golpe! El rival sigue en combate.';};
$('guardBtn').onpointerdown=()=>{guarding=true;$('fightMessage').textContent='Defensa activa: reduces el daño recibido.';};
$('guardBtn').onpointerup=()=>{guarding=false;};
$('guardBtn').onpointerleave=()=>{guarding=false;};
$('finishFight').onclick=()=>show('menuScreen');
$('resetProgress').onclick=()=>{if(confirm('¿Seguro que quieres borrar el progreso de este dispositivo?')){state={...defaultState};save();$('profileUser').textContent='Invitado';$('profileLevel').textContent='1 / 100';$('profileWins').textContent='0';}};
$('exitBtn').onclick=()=>{if(confirm('¿Quieres salir al inicio?'))show('loginScreen');};
$('createRoom').onclick=()=>alert('La creación de salas online se conectará en la siguiente fase con Firebase.');
$('joinRoom').onclick=()=>alert('Unirse a salas online se conectará en la siguiente fase con Firebase.');
if(state.username){$('username').value=state.username;$('welcomeTitle').textContent='Hola, '+state.username+' 👊';show('menuScreen');}else show('loginScreen');
