import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.getElementById('forest3d');
const host=document.getElementById('forest');
if(!canvas||!host) throw new Error('Forest canvas missing');

const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.setSize(host.clientWidth,host.clientHeight,false);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;

const scene=new THREE.Scene();
scene.background=new THREE.Color('#b8d7c3');
scene.fog=new THREE.FogExp2('#c0d8c5',0.027);
const camera=new THREE.PerspectiveCamera(43,host.clientWidth/host.clientHeight,0.1,90);
let angle=0.15,zoom=10.8;
const target=new THREE.Vector3(0,1.6,0);
function updateCamera(){camera.position.set(Math.sin(angle)*zoom,4.5,Math.cos(angle)*zoom);camera.lookAt(target);}
updateCamera();

scene.add(new THREE.HemisphereLight('#d8f1ff','#466342',2.0));
const sun=new THREE.DirectionalLight('#fff1d0',3.0);
sun.position.set(-5,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat('#6c9959');
const ground=new THREE.Mesh(new THREE.CircleGeometry(18,64),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-0.15;ground.receiveShadow=true;scene.add(ground);
const island=new THREE.Mesh(new THREE.CylinderGeometry(12,13,1.1,48),mat('#70583b'));island.position.y=-.65;island.receiveShadow=true;scene.add(island);
const pathMat=mat('#c2a67b');
const path=new THREE.Mesh(new THREE.PlaneGeometry(3.4,21),pathMat);path.rotation.x=-Math.PI/2;path.position.set(0,.015,7);path.rotation.z=.15;scene.add(path);
const pathEdge=new THREE.Mesh(new THREE.PlaneGeometry(4.3,22),mat('#947c5a'));pathEdge.rotation.x=-Math.PI/2;pathEdge.rotation.z=.15;pathEdge.position.set(0,-.01,7);scene.add(pathEdge);

// Rolling green mounds
for(let i=0;i<9;i++){const mound=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat(['#789e61','#8eaf70','#658c54'][i%3]));mound.scale.set(2.8+Math.random()*2,0.5+Math.random()*.5,2.4+Math.random()*2);mound.position.set((Math.random()-.5)*19,-.08,(Math.random()-.5)*18);mound.receiveShadow=true;scene.add(mound);}

// Procedural tree mesh groups: trunks, layered canopy lobes
const treeGroup=new THREE.Group();scene.add(treeGroup);
function makeTree(type='pine',scale=1){
 const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,1.9,7),mat('#765039'));trunk.position.y=.95;trunk.castShadow=true;g.add(trunk);
 if(type==='pine'){
   for(let j=0;j<4;j++){const cone=new THREE.Mesh(new THREE.ConeGeometry(1.05-j*.17,1.45,8),mat(['#2e6642','#3b7c4a','#4a8953'][j%3]));cone.position.y=1.65+j*.64;cone.castShadow=true;g.add(cone);}
 }else{
   const palette=['#477c48','#568b4e','#689a58','#3e7144'];
   for(let j=0;j<6;j++){const blob=new THREE.Mesh(new THREE.IcosahedronGeometry(.85+Math.random()*.24,1),mat(palette[j%palette.length]));blob.position.set((Math.random()-.5)*1.25,2.4+Math.random()*1.25,(Math.random()-.5)*1.1);blob.castShadow=true;blob.receiveShadow=true;g.add(blob);}
 }
 g.scale.setScalar(scale);return g;
}
const placements=[];
function plant(type,x,z,size){const tree=makeTree(type,size);tree.position.set(x,0,z);tree.rotation.y=Math.random()*6.28;treeGroup.add(tree);placements.push(tree);}
for(let i=0;i<36;i++){const a=Math.random()*Math.PI*2,r=7+Math.random()*8;plant(i%3===0?'oak':'pine',Math.cos(a)*r,Math.sin(a)*r,.75+Math.random()*.65);}
plant('oak',-4.8,1,1.45);plant('pine',4.7,1.7,1.35);plant('oak',-3.4,-4.2,1.15);plant('pine',3.1,-5,1.1);
const hero=makeTree('oak',1.15);hero.position.set(0,-.02,-1.7);hero.userData.baseScale=hero.scale.x;scene.add(hero);

const rockMat=mat('#9c9d8b');
for(let i=0;i<25;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.22+Math.random()*.4,0),rockMat);rock.position.set((Math.random()-.5)*18,.12,(Math.random()-.5)*17);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.scale.y=.55;rock.castShadow=true;scene.add(rock);}
const flowers=new THREE.Group();scene.add(flowers);
for(let i=0;i<70;i++){const flower=new THREE.Mesh(new THREE.SphereGeometry(.055,5,4),mat(['#f2d89b','#f2d9e4','#fff4d0'][i%3]));flower.position.set((Math.random()-.5)*17,.16,(Math.random()-.5)*17);flowers.add(flower);}

let ownedCount=0;
function addRewardTree(index){const a=index*2.399;const r=2.2+((index*1.73)%4.4);const t=makeTree(index%3?'pine':'oak',.55+((index%4)*.12));t.position.set(Math.cos(a)*r,0,Math.sin(a)*r+1);t.userData.reward=true;treeGroup.add(t);t.scale.setScalar(.08);t.userData.targetScale=.55+((index%4)*.12);t.userData.start=performance.now();ownedCount++;animateGrowth(t);}
function animateGrowth(t){const from=performance.now();function grow(now){const p=Math.min(1,(now-from)/900);const s=t.userData.targetScale*(p*p*(3-2*p));t.scale.setScalar(s);if(p<1)requestAnimationFrame(grow);}requestAnimationFrame(grow);}
window.StreakForest3D={syncTrees(trees){const targetCount=Math.max(0,(trees||[]).length);while(ownedCount<targetCount)addRewardTree(ownedCount);},grow(){addRewardTree(ownedCount);},setLevel(level){/* later biome unlock hook */}};

let pointer=null,lastX=0;
canvas.addEventListener('pointerdown',e=>{pointer=e.pointerId;lastX=e.clientX;canvas.setPointerCapture(pointer);});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;angle+=(e.clientX-lastX)*.008;lastX=e.clientX;updateCamera();});
canvas.addEventListener('pointerup',e=>{if(pointer===e.pointerId)pointer=null;});
canvas.addEventListener('pointercancel',()=>pointer=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.006,7,15);updateCamera();},{passive:false});
let last=0;
function render(t){requestAnimationFrame(render);const dt=Math.min(.04,(t-last)/1000||0);last=t;hero.rotation.y+=dt*.12;renderer.render(scene,camera);}
requestAnimationFrame(render);
// Rehydrate previously purchased/planted trees after the 3D scene finishes loading.
try{const saved=JSON.parse(localStorage.getItem('streakForest.v1')||'{}');window.StreakForest3D.syncTrees(saved.ownedTrees||[]);}catch{}
const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));});
resize.observe(host);
