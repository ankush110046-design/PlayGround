import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const scene=new THREE.Scene();scene.background=new THREE.Color(0x88adb8);scene.fog=new THREE.FogExp2(0x91aaa3,.004);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,1000);camera.position.set(0,10,18);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;document.body.prepend(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;renderer.outputColorSpace=THREE.SRGBColorSpace;

// Procedural PBR texture channels give surfaces albedo, roughness and tangent-space relief.
function makePbr(base,rough=210,repeat=12,scale=128){const c=document.createElement('canvas'),n=document.createElement('canvas'),r=document.createElement('canvas');c.width=c.height=n.width=n.height=r.width=r.height=scale;const cx=c.getContext('2d'),nx=n.getContext('2d'),rx=r.getContext('2d');cx.fillStyle=base;cx.fillRect(0,0,scale,scale);nx.fillStyle='#8080ff';nx.fillRect(0,0,scale,scale);rx.fillStyle=`rgb(${rough},${rough},${rough})`;rx.fillRect(0,0,scale,scale);for(let i=0;i<1100;i++){const x=Math.random()*scale,y=Math.random()*scale,s=1+Math.random()*3,v=Math.floor(20+Math.random()*55),shade=rough+(Math.random()*50-25);cx.fillStyle=`rgba(${160+v},${145+v},${120+v},${Math.random()*.08})`;cx.fillRect(x,y,s,s);nx.fillStyle=Math.random()>.5?'rgba(128,170,255,.38)':'rgba(170,128,255,.38)';nx.fillRect(x,y,1,1);rx.fillStyle=`rgb(${shade},${shade},${shade})`;rx.fillRect(x,y,1,1)}const tex=(canvas,linear=false)=>{const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);if(!linear)t.colorSpace=THREE.SRGBColorSpace;return t};return{map:tex(c),normalMap:tex(n,true),roughnessMap:tex(r,true)}}
const grassPbr=makePbr('#718a58',220,12);const rockPbr=makePbr('#7d7d6e',190,8);const barkPbr=makePbr('#4d3b27',235,6);const fabricPbr=makePbr('#b77e53',180,8);

const hemi=new THREE.HemisphereLight(0xcce1df,0x4e6338,1.55);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffdfaa,2.8);sun.position.set(-35,55,-20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);

// Ground
const ground=new THREE.Mesh(new THREE.CircleGeometry(150,96),new THREE.MeshStandardMaterial({color:0xffffff,...grassPbr,roughness:.88,metalness:.02}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

// Mountains
function mountain(x,z,r,h,c){const g=new THREE.ConeGeometry(r,h,7);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}));m.position.set(x,h*.45,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);const snow=new THREE.Mesh(new THREE.ConeGeometry(r*.38,h*.28,7),new THREE.MeshStandardMaterial({color:0xe7eee5,roughness:.85,flatShading:true}));snow.position.set(x,h*.73,z);scene.add(snow)}
mountain(-65,-95,32,55,0x697f7a);mountain(-20,-110,38,68,0x71817c);mountain(35,-105,30,52,0x7a8981);mountain(78,-90,28,48,0x697c78);mountain(-105,-70,24,42,0x7f8d80);

// River
const riverShape=new THREE.Shape();riverShape.moveTo(-8,-150);riverShape.bezierCurveTo(-16,-100,-28,-55,-18,-10);riverShape.bezierCurveTo(-8,30,12,55,26,150);riverShape.lineTo(42,150);riverShape.bezierCurveTo(28,50,8,28,-2,-10);riverShape.bezierCurveTo(-12,-48,-2,-100,8,-150);riverShape.closePath();
const river=new THREE.Mesh(new THREE.ShapeGeometry(riverShape,24),new THREE.MeshPhysicalMaterial({color:0x63aaa5,roughness:.14,metalness:.18,transparent:true,opacity:.88,clearcoat:1,clearcoatRoughness:.08,transmission:.12,ior:1.33,thickness:.8}));river.rotation.x=-Math.PI/2;river.position.y=.035;river.receiveShadow=true;scene.add(river);

// Trail
const trailPts=[new THREE.Vector2(-3,72),new THREE.Vector2(-10,42),new THREE.Vector2(-18,18),new THREE.Vector2(-8,-8),new THREE.Vector2(-18,-34),new THREE.Vector2(-28,-58)];
for(let i=0;i<trailPts.length-1;i++){const a=trailPts[i],b=trailPts[i+1],dx=b.x-a.x,dz=b.y-a.y,len=Math.hypot(dx,dz);const segment=new THREE.Mesh(new THREE.PlaneGeometry(5.2,len),new THREE.MeshStandardMaterial({color:0xb7a977,roughness:1}));segment.position.set((a.x+b.x)/2,.012,(a.y+b.y)/2);segment.rotation.x=-Math.PI/2;segment.rotation.z=-Math.atan2(dx,dz);segment.receiveShadow=true;scene.add(segment)}

// Trees
function pine(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.32*s,2.2*s,7),new THREE.MeshStandardMaterial({color:0x7a6040,...barkPbr,roughness:.82,metalness:.01}));trunk.position.y=1.1*s;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry((1.7-i*.32)*s,(3-i*.45)*s,8),new THREE.MeshStandardMaterial({color:i===0?0x385742:0x2d4b35,roughness:.9,flatShading:true}));cone.position.y=(2.2+i*1.25)*s;cone.castShadow=true;g.add(cone)}g.position.set(x,0,z);scene.add(g)}
for(let i=0;i<65;i++){const a=i*2.399,r=18+((i*47)%105);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x-30)<12||Math.abs(z)<8||(x>-35&&x<8&&z>-8&&z<48))continue;pine(x,z,.65+((i*3)%7)/12)}

// Rocks
for(let i=0;i<30;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.5+(i%4)*.22,0),new THREE.MeshStandardMaterial({color:0xffffff,...rockPbr,roughness:.76,metalness:.08,flatShading:true}));r.position.set(((i*37)%100)-50,.25,((i*61)%120)-60);r.scale.y=.55;r.rotation.set(i,i*.3,0);r.castShadow=true;r.receiveShadow=true;scene.add(r)}

// Camp
function tent(x,z,c){const g=new THREE.Group();const shape=new THREE.BufferGeometry();shape.setAttribute('position',new THREE.Float32BufferAttribute([-2,0,1.5,2,0,1.5,0,3,0,-2,0,-1.5,2,0,-1.5,0,3,0],3));shape.setIndex([0,2,1,3,5,4,0,3,4,0,4,1,1,4,5,1,5,2]);shape.computeVertexNormals();const shell=new THREE.Mesh(shape,new THREE.MeshPhysicalMaterial({color:c,...fabricPbr,roughness:.68,metalness:0,clearcoat:.12,clearcoatRoughness:.7,side:THREE.DoubleSide,flatShading:true}));shell.castShadow=true;g.add(shell);const entrance=new THREE.Mesh(new THREE.PlaneGeometry(1.15,2),new THREE.MeshStandardMaterial({color:0x32291f,side:THREE.DoubleSide}));entrance.position.set(0,1,.05);entrance.rotation.y=Math.PI/2;g.add(entrance);g.position.set(x,0,z);scene.add(g)}
tent(-12,18,0xd09562);tent(-18,21,0x78908a);

// Campfire
const campPos=new THREE.Vector3(-14,0,12);const fireGroup=new THREE.Group();for(let i=0;i<8;i++){const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.38,0),new THREE.MeshStandardMaterial({color:0x6e6b62,roughness:1}));stone.position.set(Math.cos(i*Math.PI/4)*1.5,.25,Math.sin(i*Math.PI/4)*1.5);stone.castShadow=true;fireGroup.add(stone)}for(let i=0;i<5;i++){const flame=new THREE.Mesh(new THREE.ConeGeometry(.32,.9+(i%2)*.25,7),new THREE.MeshBasicMaterial({color:i%2?0xffa62b:0xff6d22}));flame.position.set((i-2)*.18,.8,((i*11)%5)*.08);flame.name='flame';fireGroup.add(flame)}fireGroup.position.copy(campPos);scene.add(fireGroup);

// Viewpoint stones
const summit=new THREE.Vector3(-28,0,-58);for(let i=0;i<12;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(2+i%3*.25,0),new THREE.MeshStandardMaterial({color:0x777b70,roughness:.95,flatShading:true}));rock.position.set(-28+(i%5)*3,.8,-58+(Math.floor(i/5))*3);rock.scale.y=.7;rock.castShadow=true;scene.add(rock)}

// River fishing bank
const riverPos=new THREE.Vector3(-18,0,-20);
const dock=new THREE.Group();for(let i=0;i<5;i++){const plank=new THREE.Mesh(new THREE.BoxGeometry(1.2,.12,4),new THREE.MeshStandardMaterial({color:0x68523a,roughness:.9}));plank.position.set(i*1.3,.1,0);plank.castShadow=true;dock.add(plank)}dock.position.set(-12,.05,-16);dock.rotation.y=.5;scene.add(dock);

// Character builder
function character(name,shirt){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.15,5,10),new THREE.MeshPhysicalMaterial({color:shirt,...fabricPbr,roughness:.64,metalness:.02,clearcoat:.08,clearcoatRoughness:.75}));body.position.y=1.42;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.43,18,12),new THREE.MeshPhysicalMaterial({color:0xc99267,roughness:.58,metalness:0,clearcoat:.08,clearcoatRoughness:.55}));head.position.y=2.65;head.castShadow=true;g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.45,16,8,0,Math.PI*2,0,Math.PI*.48),new THREE.MeshStandardMaterial({color:0x33291f,roughness:.9}));hair.position.y=2.82;g.add(hair);for(const x of [-.55,.55]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.75,4,8),new THREE.MeshStandardMaterial({color:0x3d493e,roughness:.8}));leg.position.set(x,.62,0);leg.castShadow=true;leg.name='leg';g.add(leg)}return g}
const player=character('you',0xe37a51);player.position.set(-8,0,25);scene.add(player);
const maya=character('maya',0xe1b45f);maya.position.set(-16,0,14);maya.rotation.y=.4;scene.add(maya);
const arin=character('arin',0x67a1a4);arin.position.set(-20,0,17);arin.rotation.y=-.5;scene.add(arin);

// Sun disc
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(6,24,12),new THREE.MeshBasicMaterial({color:0xffdda0}));sunDisc.position.set(55,42,-75);scene.add(sunDisc);

// Interactions
const tasks={fish:false,cook:false,climb:false,camp:false};const spots={fish:{p:riverPos,r:8,label:'Cast fishing line'},cook:{p:new THREE.Vector3(-14,0,17),r:7,label:'Cook dinner'},climb:{p:summit,r:9,label:'Take in the view'},camp:{p:campPos,r:7,label:'Sit by the fire'}};
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function done(id){document.getElementById(id).classList.add('done')}
function near(){let best=null,d=Infinity;for(const[k,s]of Object.entries(spots)){const n=player.position.distanceTo(s.p);if(n<s.r&&n<d){d=n;best=k}}return best}
function interact(){const n=near();if(!n)return;if(n==='fish'){tasks.fish=true;done('q-fish');toast('Rainbow trout caught! Maya gives you a proud smile.')}if(n==='cook'){if(tasks.fish){tasks.cook=true;done('q-cook');document.getElementById('hunger').textContent='100';toast('A warm trout dinner with mountain herbs.')}else toast('Catch a fish at the river first!')}if(n==='climb'){tasks.climb=true;done('q-climb');toast('The whole valley glows beneath you.')}if(n==='camp'){tasks.camp=true;done('q-camp');toast('The sun sinks. Campfire stories begin.')}}
document.getElementById('act').onclick=interact;

// Controls
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let stick={x:0,y:0},active=false,run=false;const joy=document.getElementById('joy'),knob=document.getElementById('knob');
function stickMove(e){const r=joy.getBoundingClientRect(),p=e.touches?e.touches[0]:e;let x=p.clientX-r.left-r.width/2,y=p.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=r.width*.34;if(l>m){x=x/l*m;y=y/l*m}knob.style.transform=`translate(${x}px,${y}px)`;stick.x=x/m;stick.y=y/m}joy.addEventListener('pointerdown',e=>{active=true;joy.setPointerCapture(e.pointerId);stickMove(e)});joy.addEventListener('pointermove',e=>{if(active)stickMove(e)});joy.addEventListener('pointerup',()=>{active=false;stick.x=stick.y=0;knob.style.transform=''});
const runBtn=document.getElementById('run');runBtn.onpointerdown=()=>run=true;runBtn.onpointerup=()=>run=false;runBtn.onpointerleave=()=>run=false;

camera.lookAt(player.position);
let lastFrame=performance.now(),walk=0;
function animate(){requestAnimationFrame(animate);const now=performance.now();const dt=Math.min((now-lastFrame)/1000,.033);lastFrame=now;
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x;let dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+stick.y;let l=Math.hypot(dx,dz);
if(l>.08){dx/=l;dz/=l;const speed=(run?8:4.5)*dt;player.position.x+=dx*speed;player.position.z+=dz*speed;player.position.x=THREE.MathUtils.clamp(player.position.x,-90,90);player.position.z=THREE.MathUtils.clamp(player.position.z,-78,80);player.rotation.y=Math.atan2(dx,dz);walk+=dt*(run?12:8);player.children.forEach(c=>{if(c.name==='leg')c.rotation.x=Math.sin(walk)*.35})}else player.children.forEach(c=>{if(c.name==='leg')c.rotation.x*=.8});
maya.position.x=-16+Math.sin(performance.now()/1400)*.35;arin.position.z=17+Math.cos(performance.now()/1600)*.3;
for(const c of maya.children)if(c.name==='leg')c.rotation.x=Math.sin(performance.now()/350)*.08;for(const c of arin.children)if(c.name==='leg')c.rotation.x=-Math.sin(performance.now()/380)*.08;
fireGroup.children.forEach((f,i)=>{if(f.name==='flame'){f.rotation.y=performance.now()/500+i;f.scale.y=.75+Math.sin(performance.now()/120+i)*.25}});
const target=player.position.clone();const desired=target.clone().add(new THREE.Vector3(8,16,24));camera.position.lerp(desired,.07);camera.lookAt(target.x,target.y+1.8,target.z);
const n=near(),prompt=document.getElementById('prompt');if(n){prompt.textContent='E  ·  '+spots[n].label;prompt.classList.add('show')}else prompt.classList.remove('show');
renderer.render(scene,camera)}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
setTimeout(()=>document.getElementById('loading').classList.add('done'),500);toast('Breathe in. The weekend is yours.');animate();