import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9bc8dc');
scene.fog = new THREE.Fog('#a9d0dd', 45, 120);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, .1, 300);
camera.position.set(0, 38, 62);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const controls = new OrbitControls(camera,canvas);
controls.enableDamping = true; controls.minDistance=13; controls.maxDistance=105; controls.maxPolarAngle=Math.PI*.48;
controls.target.set(0,0,0);
scene.add(new THREE.HemisphereLight(0xd9f2ff,0x38505a,2.1));
const sun = new THREE.DirectionalLight(0xffedcf,3.1); sun.position.set(-25,40,20); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(240,180,80,60),new THREE.MeshStandardMaterial({color:'#267b91',roughness:.34,metalness:.12}));
sea.rotation.x=-Math.PI/2; sea.position.y=-1.25; scene.add(sea);
const water2 = new THREE.Mesh(new THREE.PlaneGeometry(240,180),new THREE.MeshStandardMaterial({color:'#3a9db0',transparent:true,opacity:.13,roughness:.2}));
water2.rotation.x=-Math.PI/2;water2.position.y=-1.18;scene.add(water2);

const islandGroups=[];
const palettes=[
  {land:'#5e9b65',edge:'#3d6d50',tree:'#245a3b',roof:'#a75e43',wall:'#e3d8b9',accent:'#7bc99a'},
  {land:'#668e9b',edge:'#3d647b',tree:'#3d8b8c',roof:'#4e9fc1',wall:'#c4e6ed',accent:'#6fc9ff'},
  {land:'#66534b',edge:'#463b3b',tree:'#3f5146',roof:'#473b43',wall:'#9c7770',accent:'#f0784f'}
];
const islandNames=['Verdant Haven','Aether Reach','Ember Crown'];
const leaders=['ChatGPT','Gemini','Claude'];
function makeIsland(index,x,z){
  const p=palettes[index], group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const radius=13.5;
  const shape=new THREE.Shape();shape.absarc(0,0,radius,0,Math.PI*2,false);
  const land=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius*.9,2.8,64,4),new THREE.MeshStandardMaterial({color:p.edge,roughness:1}));
  land.position.y=-.1;land.castShadow=true;land.receiveShadow=true;group.add(land);
  const top=new THREE.Mesh(new THREE.CircleGeometry(radius*.98,64),new THREE.MeshStandardMaterial({color:p.land,roughness:1}));top.rotation.x=-Math.PI/2;top.position.y=1.34;top.receiveShadow=true;group.add(top);
  // rolling terrain mounds
  for(let i=0;i<10;i++){const a=i*2.4,r=4+(i%3)*2;const mound=new THREE.Mesh(new THREE.SphereGeometry(2.4+(i%3)*.45,18,12),new THREE.MeshStandardMaterial({color:i%2?p.land:p.accent,roughness:1}));mound.scale.y=.38;mound.position.set(Math.cos(a)*r,1.35,Math.sin(a)*r);group.add(mound);}
  // paths
  for(let j=0;j<3;j++){const path=new THREE.Mesh(new THREE.TorusGeometry(5+j*2,.12,5,80,Math.PI*1.35),new THREE.MeshStandardMaterial({color:'#c9b990'}));path.rotation.x=Math.PI/2;path.position.set(0,1.42,0);path.rotation.z=j*2.1;group.add(path);}
  // buildings with varied roofs
  for(let i=0;i<13;i++){const a=i*2.399,r=3.2+(i%4)*1.9;const h=.9+(i%4)*.25;
    const house=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(1.05,h,.95),new THREE.MeshStandardMaterial({color:p.wall,roughness:.85}));body.position.y=h/2;body.castShadow=true;house.add(body);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(.85,.65,4),new THREE.MeshStandardMaterial({color:p.roof,roughness:.8}));roof.position.y=h+.27;roof.rotation.y=Math.PI/4;roof.castShadow=true;house.add(roof);
    house.position.set(Math.cos(a)*r,1.4,Math.sin(a)*r);house.rotation.y=-a;group.add(house);
  }
  // trees
  for(let i=0;i<45;i++){const a=i*2.399,r=7.5+(i%5)*.9;const tree=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,.9,7),new THREE.MeshStandardMaterial({color:'#76513b'}));trunk.position.y=.45;tree.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(.55+(i%3)*.12,9,8),new THREE.MeshStandardMaterial({color:p.tree,roughness:1}));crown.position.y=1.25;tree.add(crown);tree.position.set(Math.cos(a)*r,1.4,Math.sin(a)*r);group.add(tree);}
  // signature monument
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(1.2,.95,4.8,8),new THREE.MeshStandardMaterial({color:p.wall,roughness:.6}));tower.position.set(0,3.7,0);tower.castShadow=true;group.add(tower);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(1.35,1.5,8),new THREE.MeshStandardMaterial({color:p.accent,metalness:.2,roughness:.5}));cap.position.set(0,6.75,0);group.add(cap);
  // surrounding rocks
  for(let i=0;i<18;i++){const a=i*.349;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+(i%3)*.15,0),new THREE.MeshStandardMaterial({color:'#8da5a4',roughness:1}));rock.position.set(Math.cos(a)*15,-.2,Math.sin(a)*15);group.add(rock);}
  islandGroups.push(group);return group;
}
makeIsland(0,-30,-5);makeIsland(1,30,-5);makeIsland(2,0,31);
const cloudMat=new THREE.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.8});
for(let i=0;i<12;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(2+i%3,12,8),cloudMat);c.scale.set(1.8,.35,1);c.position.set((Math.random()-.5)*110,24+(i%3)*2,(Math.random()-.5)*95);scene.add(c);}
const raycaster=new THREE.Raycaster();let selected=0,paused=false,day=1,serverUrl='http://localhost:8787',loopTimer=null;
const states=[
 {population:12,food:80,wood:45,tech:1,decision:'The leader is surveying the green valleys and planning a first settlement.'},
 {population:10,food:70,wood:30,tech:2,decision:'The leader is studying the coastline and planning an advanced research district.'},
 {population:11,food:55,wood:50,tech:1,decision:'The leader is exploring the volcanic highlands for useful resources.'}
];
const ui=id=>document.getElementById(id);
function updatePanel(){const s=states[selected];ui('islandName').textContent=islandNames[selected];ui('leaderName').textContent=leaders[selected]+' · Founder';ui('popValue').textContent=s.population;ui('foodValue').textContent=s.food;ui('woodValue').textContent=s.wood;ui('techValue').textContent=s.tech;ui('decisionText').textContent=s.decision;document.querySelectorAll('.island-tab').forEach((b,i)=>b.classList.toggle('active',i===selected));ui('population').textContent=states.reduce((a,b)=>a+b.population,0);}
function log(name,msg){const el=document.createElement('div');el.className='log-entry';const cls=name.toLowerCase();const safe=document.createElement('span');safe.textContent=msg;const b=document.createElement('b');b.className=cls;b.textContent=name.toUpperCase();const t=document.createElement('time');t.textContent='DAY '+day;el.append(b,safe,t);ui('activityLog').prepend(el);while(ui('activityLog').children.length>35)ui('activityLog').lastChild.remove();}
function focusIsland(i){selected=i;const pos=islandGroups[i].position;controls.target.set(pos.x,0,pos.z);camera.position.set(pos.x+13,22,pos.z+23);updatePanel();}
document.querySelectorAll('.island-tab').forEach(b=>b.addEventListener('click',()=>focusIsland(Number(b.dataset.island))));
ui('focusBtn').onclick=()=>focusIsland(selected);
ui('zoomIn').onclick=()=>{camera.position.lerp(controls.target,.12);camera.position.multiplyScalar(.88);};
ui('zoomOut').onclick=()=>{camera.position.sub(controls.target).multiplyScalar(1.14).add(controls.target);};
ui('resetCamera').onclick=()=>{controls.target.set(0,0,0);camera.position.set(0,38,62);};
ui('pauseBtn').onclick=()=>{paused=!paused;ui('pauseBtn').textContent=paused?'▶':'Ⅱ';ui('pauseBtn').title=paused?'Resume':'Pause';};
ui('clearLog').onclick=()=>ui('activityLog').replaceChildren();

let sessionActive=false;
async function startGame(){
 const keys={openai:ui('openaiKey').value.trim(),gemini:ui('geminiKey').value.trim(),claude:ui('claudeKey').value.trim()};
 serverUrl=ui('serverUrl').value.trim().replace(/\/$/,'');
 if(!keys.openai||!keys.gemini||!keys.claude){ui('setupError').textContent='Please enter all three API keys to start the AI simulation.';return;}
 if(!serverUrl){ui('setupError').textContent='Enter your always-on backend server URL.';return;}
 ui('startBtn').disabled=true;ui('startBtn').textContent='CONNECTING TO THE THREE MINDS…';
 try{
   const r=await fetch(serverUrl+'/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(keys)});
   const data=await r.json();if(!r.ok)throw new Error(data.error||'Backend connection failed');
   sessionActive=true;
 }catch(e){ui('setupError').textContent='Could not connect to backend: '+e.message+' Start/host the backend and check the URL.';ui('startBtn').disabled=false;ui('startBtn').innerHTML='CREATE THE THREE WORLDS <span>→</span>';return;}
 ui('setup').classList.add('hidden');ui('hud').classList.remove('hidden');
 log('ChatGPT','I am beginning with a small settlement and gathering food for the first night.');
 log('Gemini','I will map the land and plan a research-focused town.');
 log('Claude','I will explore the highlands and establish a resilient settlement.');
 await refreshWorld();pollWorld(); 
}
ui('startBtn').onclick=startGame;
async function refreshWorld(){
 if(!sessionActive)return;
 try{
  const [sr,lr]=await Promise.all([fetch(serverUrl+'/api/state'),fetch(serverUrl+'/api/logs')]);
  if(!sr.ok||!lr.ok)throw new Error('Server state unavailable');
  const world=await sr.json(),logs=await lr.json();
  day=world.day||1;ui('day').textContent=`DAY ${day} · ${world.clock||'08:00'} · ${world.phase||'DAY'}`;
  world.islands.forEach((s,i)=>{states[i]={population:s.population,food:s.food,wood:s.wood,tech:s.tech,decision:s.decision};});
  ui('population').textContent=states.reduce((a,b)=>a+b.population,0);updatePanel();
  if(logs.items){ui('activityLog').replaceChildren();logs.items.slice().reverse().forEach(item=>log(item.leader,item.message));}
  const isNight=world.phase==='NIGHT'||world.phase==='DUSK';
  const targetBg=new THREE.Color(isNight?'#101b36':world.phase==='DAWN'?'#c18a70':'#9bc8dc');
  scene.background.lerp(targetBg,.08);
  scene.fog.color.lerp(targetBg,.08);
  sun.intensity= isNight?.32:world.phase==='DAWN'||world.phase==='DUSK'?1.15:3.1;
  sun.color.set(isNight?'#7896d8':world.phase==='DAWN'||world.phase==='DUSK'?'#ffad78':'#ffedcf');
  scene.children.forEach(o=>{if(o.isMesh&&o.material&&o.material.emissive){o.material.emissive.set(isNight?'#17243d':'#000000');}});
 }catch(e){console.warn(e);}
}
function pollWorld(){setInterval(refreshWorld,12000);}
function clamp(n,min,max){n=Number(n);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):0;}
function animate(){requestAnimationFrame(animate);controls.update();sea.material.color.offsetHSL(0.00002,0,0);renderer.render(scene,camera);}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
