import * as T from "three";

const canvas = document.querySelector("canvas");

const hint = document.querySelector("#hint");
const replay = document.querySelector("#replay");
const followView = new URLSearchParams(location.search).get("camera") === "follow";
const scene = new T.Scene();
scene.background = new T.Color(0xbee4ec);
scene.fog = new T.FogExp2(0xd1e5dc, .016);
const camera = new T.PerspectiveCamera(52, 1, .06, 110);
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const ambient = new T.HemisphereLight(0xfff3db, 0xd6bd97, 2.15);
scene.add(ambient);
const sun = new T.DirectionalLight(0xffe4b4, 2.35);
sun.position.set(-9, 15, 8);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left:-18, right:18, top:18, bottom:-18 });
const shadowSize=innerWidth<680?1024:2048;
sun.shadow.mapSize.set(shadowSize,shadowSize);
sun.shadow.normalBias = .025;
scene.add(sun);

const cube = new T.BoxGeometry();
const staticBoxes = [];
const materials = new Map();
function block(parent, x, y, z, w, h, d, color) {
  const transform = new T.Object3D();
  transform.position.set(x,y,z);
  transform.scale.set(w,h,d);
  if (!parent) {
    transform.updateMatrix();
    staticBoxes.push([transform.matrix, color]);
    return;
  }
  if (!materials.has(color)) materials.set(color, new T.MeshLambertMaterial({ color }));
  const box = new T.Mesh(cube, materials.get(color));
  box.position.copy(transform.position);
  box.scale.copy(transform.scale);
  box.castShadow = box.receiveShadow = true;
  parent.add(box);
  return box;
}
const tile = (...args) => block(null,...args);
tile(0,-.18,0,120,.32,120,0xc8b599);
for(let x=-12;x<=12;x++) for(let z=-15;z<=13;z++) {
  const tones=[0xe6cba5,0xe9ccab,0xdec3a1,0xe3c6a5];
  tile(x*1.28+(z%2)*.64,-.025,z*.92,1.27,.055,.91,tones[Math.abs(x*17+z*7)%4]);
}

function tree(x,z,size) {
  tile(x,.22,z,2.3,.44,2.3,0xc27e62);
  tile(x,.48,z,2.12,.1,2.12,0x829256);
  tile(x,1.4,z,.42,2,.42,0x805941);
  tile(x,2.9,z,2.6*size,1.5*size,2.2*size,0x689467);
  tile(x-.24,3.75,z-.12,1.9*size,.9*size,1.8*size,0x8ca965);
  tile(x+.8,2.85,z+.54,1.2*size,.98*size,1.2*size,0x789f68);
}
[[-10,-4,1],[12,-5,1.25],[-15,3,1.2],[16,4,1.1],[-14,-12,1.4]].forEach(args=>tree(...args));

function shop(x,z,w,h,wall,awning) {
  tile(x,h/2,z,w,h,3,wall);
  tile(x,h,z,w+.32,.21,3.28,0xf5d8ac);
  const face=z+1.53;
  const bays=Math.round(w/1.55);
  for(let i=0;i<bays;i++) {
    const cx=x-w/2+(i+.5)*w/bays;
    for(let y=3.7;y<h-.2;y+=1.8) {
      tile(cx,y,face,.89,1.13,.09,0x516d74);
      tile(cx-.08,y+.05,face+.06,.61,.84,.06,0x98b5b1);
      tile(cx,y-.61,face,.99,.13,.22,0xf2d6ab);
    }
    tile(cx,1.15,face,1.25,1.95,.13,0x4f6967);
    tile(cx,1.29,face+.08,1.08,1.2,.04,0x96b8b1);
  }
  for(let i=0;i<bays*3;i++){
    const width=w/(bays*3);
    tile(x-w/2+(i+.5)*width,2.45,face+.36,width,.22,.85,i%2?0xffe6b6:awning);
  }
}
shop(-8,-15,6.7,6.9,0xd59274,0xc96848);
shop(-1.8,-16,5.6,5.15,0xe5b965,0x799680);
shop(4.7,-15,7.1,7.7,0xaabbbb,0x587e82);
shop(11,-14,5.4,5.6,0xe4a891,0xc67757);
// turn the side streets toward the square for the traveling camera.
if(followView){
  for(const [x,z,angle,wall,awning] of [
    [-20,-6,Math.PI/2,0xd89e76,0x697c81],[-20,1,Math.PI/2,0x9eafa8,0xa66849],
    [21,-6,-Math.PI/2,0xd2aa7d,0x697e73],[21,2,-Math.PI/2,0xa9b5af,0xac7653],
    [6,21,Math.PI,0xddab83,0x788c70],[-2,21,Math.PI,0xb0bec4,0x72918d],
  ]){
    const first=staticBoxes.length;
    shop(0,0,7,5.15,wall,awning);
    const street=new T.Matrix4().makeRotationY(angle).setPosition(x,0,z);
    for(const [matrix] of staticBoxes.slice(first))matrix.premultiply(street);
  }
}
for(let i=0;i<17;i++){
  const h=4+((i*13)%9);
  tile((i-8)*3.5,h/2,-22-(i%3)*3,3.35,h,4,[0xa5bbbe,0xb2c0bd,0xc4b7ab][i%3]);
}
for(const x of [-3.9,4.5]){
  tile(x,.54,-5,2.1,.17,.65,0xb67a48);
  tile(x,1,-5.28,2.1,.37,.12,0xb67a48);
  for(const dx of [-.77,.77]) tile(x+dx,.28,-5,.14,.56,.5,0x485453);
}
const lanterns=[];
for(const [x,z] of [[-6.8,-6.2],[.8,-7.9],[7.4,-5.9],[-12.5,-1.5]]){
  tile(x,1.74,z,.10,3.48,.10,0x41494c);
  tile(x,3.54,z,.48,.12,.45,0x49504e);
  tile(x,3.27,z,.34,.43,.31,0xffdfaa);
  tile(x,3.02,z,.4,.09,.37,0x49504e);
  lanterns.push([x,z]);
}
const city = new T.InstancedMesh(cube,new T.MeshLambertMaterial(),staticBoxes.length);
staticBoxes.forEach(([matrix,color],i)=>{ city.setMatrixAt(i,matrix); city.setColorAt(i,new T.Color(color)); });
city.castShadow = city.receiveShadow = true;
scene.add(city);

function joint(parent,x,y,z) {
  const group = new T.Group();
  group.position.set(x,y,z);
  parent.add(group);
  return group;
}
// shared pixel faces run from a pinched frown through neutral to a toothy grin.
const facePlane=new T.PlaneGeometry(.49,.32);
const expressions=Array.from({length:11},(_,i)=>{
  const mood=(i-5)/5, sad=Math.max(0,-mood), happy=Math.max(0,mood);
  const c=document.createElement('canvas');c.width=48;c.height=32;
  const pen=c.getContext('2d');
  function stroke(points,width,color){
    pen.beginPath();pen.lineWidth=width;pen.strokeStyle=color;
    points.forEach(([x,y],j)=>j?pen.lineTo(x,y):pen.moveTo(x,y));
    pen.stroke();
  }
  for(const side of [-1,1]){
    const x=24+side*12;
    stroke([[x-side*5,6-4*sad-2*happy],[x+side*5,6+3*sad-happy]],2.7,'#493830');
    if(happy>.55)stroke([[x-3,15],[x,12],[x+3,15]],2.8,'#342825');
    else {pen.fillStyle='#342825';pen.fillRect(x-2,11+sad*2,4,5-happy*3)}
    if(happy>.3){pen.fillStyle='rgba(231,120,95,.72)';pen.fillRect(x-3,18,6,2)}
  }
  const half=6+6*happy+2*sad, corner=24+4*sad-4*happy;
  stroke([[24-half,corner],[20,24-3*sad+3*happy],[28,24-3*sad+3*happy],[24+half,corner]],3,'#623b35');
  if(happy>.55){
    pen.beginPath();pen.moveTo(24-half,corner);pen.lineTo(24+half,corner);
    pen.lineTo(29,29);pen.lineTo(20,29);pen.closePath();pen.fillStyle='#603b34';pen.fill();
    pen.fillStyle='#fff2da';pen.fillRect(26-half,corner,2*half-4,3);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
});
function person(x,z,angle,skin,hair,shirt,pants,style,scale=1) {
  const root=joint(scene,x,0,z);
  root.scale.setScalar(scale);
  root.rotation.y=angle;
  const body=joint(root,0,0,0);
  const waist=joint(body,0,.83,0);
  const torso=joint(waist,0,-.83,0);
  const draw=(...args)=>block(torso,...args);
  const legs=[];
  for(const side of [-1,1]){
    const leg=joint(body,side*.164,.85,0);
    block(leg,0,-.38,0,.30,.77,.34,pants);
    block(leg,0,-.755,.036,.32,.18,.46,0x454039);
    block(leg,0,-.82,.044,.325,.055,.46,0xe8d8b8);
    legs.push(leg);
  }
  draw(0,1.13,0,.70,.66,.41,shirt);
  const head=joint(torso,0,1.52,0);
  const face=(...args)=>block(head,...args);
  face(0,.18,0,.52,.49,.46,skin);
  face(0,.43,-.012,.55,.17,.48,hair);
  face(-.22,.25,-.05,.1,.26,.42,hair);
  face(0,.22,-.205,.52,.31,.1,hair);
  const expression=new T.Mesh(facePlane,expressions[5]);
  expression.position.set(0,.183,.235);head.add(expression);
  if(style===0){
    face(0,.51,0,.58,.16,.5,0xd48423);
    face(0,.435,.003,.60,.08,.52,0xf1ab3a);
    draw(0,1.31,.21,.68,.09,.018,0xffdd9b);
  } else if(style===1){
    face(.14,.57,-.12,.32,.25,.32,hair);
    draw(0,1.06,.217,.46,.43,.035,pants);
    for(const s of [-1,1]) draw(s*.18,1.38,.209,.078,.2,.036,pants);
  } else if(style===2){
    face(0,.49,.015,.57,.12,.49,0x538d89);
    face(0,.439,.23,.52,.06,.18,0x538d89);
    draw(-.16,1.26,.212,.15,.12,.022,0xffe4a4);
  } else if(style===3){
    for(const s of [-1,1]) face(s*.236,.16,-.09,.14,.43,.32,hair);
    draw(0,1.39,.219,.68,.12,.035,0xc8633d);
  } else {
    for(const s of [-1,1]) face(s*.15,.485,.01,.26,.2,.45,hair);
    draw(0,1.19,.214,.7,.075,.026,0xe7bf78);
  }
  const arms=[], elbows=[];
  for(const side of [-1,1]){
    const arm=joint(torso,side*.429,1.39,0);
    block(arm,0,-.14,0,.21,.34,.33,shirt);
    const elbow=joint(arm,0,-.3,0);
    block(elbow,0,-.119,.01,.18,.27,.26,skin);
    elbows.push(elbow);
    arms.push(arm);
  }
  return {root,body,waist,expression,head,arms,elbows,legs,angle,x,z};
}

const palette=[
  [0xac7050,0x442e27,0xc35e3f,0x464e60],
  [0xd09c72,0x47312c,0xe8b55c,0x517b73],
  [0x895c47,0x41322c,0x658fa4,0x55556a],
  [0xdeaa82,0x714932,0x8e9b66,0x816451],
  [0xc9926c,0x523c32,0xaa8194,0x596778],
];
const layout=[
  [0,2,0],[-4.8,1.2,1],[2,-.4,2],[-8,-2.8,4],
  [5.6,1,3],[-10,.4,2],[9.4,-1.1,4],[11.2,-1.65,1],
  [-10,-8,1],[-3.2,-9,3],[3,-6.7,2],[10.5,-9,4]
];
const people=layout.map(([x,z,style],i)=>{
  const angle=i===6?.68:i===7?-.78:i%2?-.42:.35;
  const actor=person(x,z,angle,...palette[style],style,.96+(i%3)*.045);
  actor.phone=joint(actor.body,0,0,0);
  block(actor.phone,0,0,0,.235,.34,.048,0x778996);
  block(actor.phone,-.068,.117,-.028,.042,.042,.012,0x35434d);
  block(actor.phone,0,0,.025,.218,.324,.012,0x293541);
  const screen=block(actor.phone,0,0,.034,.19,.282,.008,0xd0edff);
  screen.material=new T.MeshBasicMaterial({color:0xbcddff});
  return actor;
});
// elbows stay low while the forearms converge on opposite sides of the handset.
const down=new T.Vector3(0,-1,0);
const readingGrip=[-1,1].map(side=>{
  const upper=new T.Quaternion().setFromUnitVectors(down,new T.Vector3(-side*.10,-.232,.158).normalize());
  const forearm=new T.Quaternion().setFromUnitVectors(down,new T.Vector3(-side*.182,.105,.174).normalize());
  return {upper,elbow:upper.clone().invert().multiply(forearm)};
});
const wrist=new T.Vector3();
function holdPhone(actor,amount){
  actor.phone.visible=amount>.06;
  if(!actor.phone.visible)return;
  readingGrip.forEach(({upper,elbow},i)=>{
    actor.arms[i].quaternion.slerp(upper,amount);
    actor.elbows[i].quaternion.slerp(elbow,amount);
  });
  actor.elbows[1].localToWorld(wrist.set(0,-.245,0));
  actor.body.worldToLocal(wrist);
  actor.phone.position.copy(wrist);
  actor.phone.position.x-=.115*amount;
  actor.phone.position.y+=.055*amount;
  actor.phone.rotation.set(-.78*amount,Math.PI,0,'YXZ');
  actor.phone.scale.setScalar(ease(amount,.06,.55));
}
const hero=people[0];
function flower(arm){
  const g=joint(arm,0,0,0);
  g.scale.setScalar(1.3);
  block(g,0,.17,0,.035,.34,.04,0x468158);
  for(const [x,y] of [[0,.45],[-.09,.37],[.09,.37],[0,.29]])
    block(g,x,y,0,.12,.12,.075,0xfc89a7);
  block(g,0,.37,.045,.105,.105,.06,0xffc954);
  return g;
}
const gift=flower(scene);
const handPosition=new T.Vector3();
const otherHand=new T.Vector3();
const photo=joint(hero.elbows[1],0,-.20,.08);
block(photo,0,0,0,.32,.21,.14,0x354150);
block(photo,0,.02,.095,.13,.13,.09,0x72b4d0);

function label(text,ink,paper){
  const c=document.createElement('canvas');
  c.width=320;c.height=128;
  const ctx=c.getContext('2d');
  ctx.fillStyle=paper;ctx.fillRect(5,4,310,104);
  ctx.beginPath();ctx.moveTo(125,106);ctx.lineTo(141,126);ctx.lineTo(158,106);ctx.fill();
  ctx.font='bold 66px sans-serif';ctx.textAlign='center';ctx.fillStyle=ink;
  ctx.fillText(text,160,80);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  sprite.scale.set(.93,.38,1);scene.add(sprite);return sprite;
}
const social=[label('♥ ♥','#d7564a','#fff5dc'),label('hey!','#364638','#fff5dc'),label('haha','#364638','#fff5dc')];
const plus=label('+1%','#815214','#ffe298'), spot=label('you?','#aa492e','#fff2cc');
const cloud=joint(scene,0,0,0);
block(cloud,0,0,0,.48,.15,.16,0x8294ad);
block(cloud,-.05,.08,0,.24,.13,.13,0x8294ad);
for(const x of [-.16,0,.16]) block(cloud,x,-.19,0,.028,.1,.03,0x9ed4ff);
const ringMaterial=new T.MeshBasicMaterial({color:0xffaf55,transparent:true,depthWrite:false});
const ripples=Array.from({length:3},()=>{
  const ring=new T.Mesh(new T.RingGeometry(.973,1,80),ringMaterial.clone());
  ring.rotation.x=-Math.PI/2;scene.add(ring);return ring;
});
const marker=new T.Mesh(new T.RingGeometry(.42,.49,48),new T.MeshBasicMaterial({color:0xf68842}));
marker.rotation.x=-Math.PI/2;marker.position.set(0,.017,3.65);scene.add(marker);
const flash=new T.Sprite(new T.SpriteMaterial({color:0xfff7dd}));
scene.add(flash);
const stars=new T.BufferGeometry();
const points=Array.from({length:85},(_,i)=>[Math.sin(i*31.4+.5)*48,6+((i*19)%28),-37-(i%8)]).flat();
stars.setAttribute('position',new T.Float32BufferAttribute(points,3));
const starField=new T.Points(stars,new T.PointsMaterial({size:.095,color:0xffeed0,fog:false,transparent:true}));
scene.add(starField);

const lamps=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffdda1}),lanterns.length);
lanterns.forEach(([x,z],i)=>{
  const transform=new T.Object3D();
  transform.position.set(x,3.27,z);transform.scale.set(.35,.43,.32);transform.updateMatrix();
  lamps.setMatrixAt(i,transform.matrix);
});
scene.add(lamps);

// parts sharing a joint move together and can share a draw call.
const jointMaterial=new T.MeshLambertMaterial();
for(const actor of people){
  const joints=[];
  actor.root.traverse(object=>{if(object.isGroup)joints.push(object)});
  for(const node of joints){
    const parts=node.children.filter(child=>child.isMesh && child.material.isMeshLambertMaterial);
    if(parts.length<2)continue;
    const batch=new T.InstancedMesh(cube,jointMaterial,parts.length);
    parts.forEach((part,i)=>{
      part.updateMatrix();batch.setMatrixAt(i,part.matrix);batch.setColorAt(i,part.material.color);node.remove(part);
    });
    batch.castShadow=batch.receiveShadow=true;node.add(batch);
  }
}

const dares=[
  ['warm-up','high-five a stranger'],['warm-up','compliment someone'],
  ['medium','give someone flowers from outside'],['medium','ask if you can take a picture of someone']
];
const beats=[...document.querySelectorAll('.beat')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mix=T.MathUtils.lerp;
const ease=(p,a,b)=>T.MathUtils.smoothstep(p,a,b);
const pulse=(p,a,b,c,d)=>ease(p,a,b)*(1-ease(p,c,d));
const stops=[
  [.185,.218,-3.0,1.65], [.4,.4186,.16,.20],
  [.462,.4806,4.43,1.12], [.524,.5426,7.12,-.25]
];
const targets=[1,2,4,6];
const awaken=[.17,.648,.419,.662,.481,.674,.55,.55, .724,.709,.694,.679];
const circleOrder=[0,4,6,7,11,10,2,9,8,3,5,1];
const seats=people.map((_,i)=>{
  const a=.42+circleOrder.indexOf(i)*(Math.PI*2-.84)/(people.length-1);
  return [5.65*Math.sin(a),-.65+4.3*Math.cos(a)];
});
const paths=[[0,6],[6,7],[0,4],[4,2],[2,1],[1,3],[3,5],[5,8],[3,9],[2,10],[7,11]];
const threads=paths.map(()=>{const mesh=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffa541}));scene.add(mesh);return mesh});
const up=new T.Vector3(0,1,0), start=new T.Vector3(), end=new T.Vector3();
const nightSky=new T.Color(0x222744), dawnSky=new T.Color(0xf0aa92), daySky=new T.Color(0xbee4ec);
const nightFill=new T.Color(0xa8bafc), dayFill=new T.Color(0xfff3db);
function floatOver(sprite,actor,height,visible) {
  sprite.visible=visible;
  sprite.position.copy(actor.root.position);sprite.position.y=height;
}

// sample the same walk a little earlier to give the boom weight. this stays
// deterministic when a reader scrolls backwards, jumps, or replays the story.
function walkPosition(p,point){
  point.set(hero.x,0,hero.z);
  let steps=0;
  if(followView){
    const arrival=ease(p,0,.134);
    point.x+=2.4*(1-arrival);point.z+=1.7*(1-arrival);
    steps=Math.sin(Math.PI*arrival);
  }
  for(const [start,finish,x,z] of stops){
    const t=ease(p,start,finish);
    point.x=mix(point.x,x,t);
    point.z=mix(point.z,z,t);
    steps+=Math.sin(Math.PI*t);
  }
  const stepBack=pulse(p,.54,.553,.574,.588);
  point.x-=.65*stepBack;
  point.z+=.36*stepBack;
  return steps;
}
const walkingPosition=new T.Vector3();
const trailing=new T.Vector3();
function setFollowCamera(p,portrait,walk){
  const here=hero.root.position;
  const earlier=p-(reduced.matches?0:.0028);
  walkPosition(earlier,trailing);
  const gathering=ease(earlier,.82,.89);
  trailing.x=mix(trailing.x,seats[0][0],gathering);
  trailing.z=mix(trailing.z,seats[0][1],gathering);
  // swing on the open side of the plaza as the character turns for the next rep.
  const turn=ease(p,.35,.418);
  const reveal=ease(p,.598,.695);
  const closing=ease(p,.80,.90);
  const plazaWide=reveal*(1-closing);
  const heading=mix(4.12,2.13,turn);
  // drift off the travel axis at a stop so the two faces and their hands separate.
  const glance=pulse(p,.205,.225,.34,.376)*-.45
    +pulse(p,.411,.428,.45,.462)*.46
    +pulse(p,.469,.488,.513,.524)*.46
    +ease(p,.524,.547)*.81;
  const boomAngle=mix(heading+glance,Math.PI-.15,reveal);
  const photo=pulse(p,.515,.55,.582,.62);
  const narrow=Math.min(1,camera.aspect);
  const boom=(portrait?4.65/narrow**.37:4.7)+1.1*photo+1.45*reveal+(portrait?13:6)*plazaWide;
  camera.position.set(mix(trailing.x,1.16,plazaWide)-Math.sin(boomAngle)*boom,
    2.45+.48*photo+1.35*reveal+2.4*plazaWide,
    trailing.z-Math.cos(boomAngle)*boom);
  const aim=mix(.8,2.0,photo);
  camera.fov=portrait?60:55;
  camera.lookAt(mix(here.x+Math.sin(heading)*aim,1.16,reveal),1.00+.17*reveal,
    mix(here.z+Math.cos(heading)*aim,.5,reveal));
  if(!reduced.matches)camera.fov+=1.8*walk;
  camera.updateProjectionMatrix();
}

function render(){
  const p=T.MathUtils.clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),0,1);
  const portrait=innerWidth<innerHeight;
  const daylight=ease(p,.38,.76), gather=ease(p,.82,.89);
  scene.background.copy(nightSky).lerp(dawnSky,ease(p,.37,.63)).lerp(daySky,ease(p,.63,.77));
  scene.fog.color.copy(scene.background);
  ambient.color.copy(nightFill).lerp(dayFill,daylight);
  ambient.intensity=mix(.78,2.15,daylight);
  sun.intensity=mix(.72,2.35,daylight);
  lamps.visible=daylight<.82;
  starField.material.opacity=1-ease(p,.39,.59);
  const rep=Math.min(3,Math.max(0,1+Math.floor((p-.4)/.062)));
  const walk=walkPosition(p,walkingPosition);
  const {x:hx,z:hz}=walkingPosition;
  let attentionX=people[1].x,attentionZ=people[1].z;
  for(let i=1;i<stops.length;i++){
    const turn=ease(p,stops[i][0],stops[i][0]+.009);
    attentionX=mix(attentionX,people[targets[i]].x,turn);
    attentionZ=mix(attentionZ,people[targets[i]].z,turn);
  }
  // the hand stays up after the stranger has already gone back to their phone.
  const greeting=pulse(p,.218,.235,.287,.312);
  const fixHat=pulse(p,.285,.307,.322,.34);
  const sting=pulse(p,.273,.306,.339,.378);
  const sink=pulse(p,.306,.326,.343,.377);
  const sharedSmile=ease(p,.433,.448);
  const groupJoy=ease(p,.61,.66);
  const firstYes=pulse(p,.434,.446,.449,.462);
  const reject=pulse(p,.213,.225,.249,.262);
  const compliment=pulse(p,.422,.428,.446,.455);
  const doubleTake=pulse(p,.424,.431,.435,.444);
  const bow=pulse(p,.445,.45,.452,.461);
  const carry=pulse(p,.459,.465,.501,.513);
  const pass=pulse(p,.484,.497,.506,.516);
  const sniff=pulse(p,.51,.518,.528,.54);
  const pose=pulse(p,.542,.55,.557,.565);
  const latePose=pulse(p,.556,.565,.573,.583);
  const photographerStep=pulse(p,.54,.553,.574,.588);
  const shutter=pulse(p,.546,.552,.566,.573);
  people.forEach((a,i)=>{
    const me=i===0, pair=i===6||i===7;
    const response=ease(p,awaken[i],awaken[i]+.012);
    const phone=pair?0:1-response;
    a.root.position.set(mix(me?hx:a.x,seats[i][0],gather),0,mix(me?hz:a.z,seats[i][1],gather));
    if(i===7)a.root.position.x-=.54*latePose;
    const facing=me?mix(followView?-2.16:a.angle,Math.atan2(attentionX-hx,Math.max(.32,attentionZ-hz)),ease(p,.17,.207)):
      mix(a.angle,i===1?1.05:-1.04,Math.max(response,i===1?reject:0));
    const anticipation=followView && me?pulse(p,.38,.40,.413,.422):0;
    const travelFacing=mix(facing,1.8,anticipation);
    const exchangeFacing=me?mix(travelFacing,Math.PI/2,pass):i===4?mix(facing,-Math.PI/2,pass):facing;
    const toCenter=Math.atan2(-seats[i][0],.8-seats[i][1]);
    a.root.rotation.y=exchangeFacing+Math.atan2(Math.sin(toCenter-exchangeFacing),Math.cos(toCenter-exchangeFacing))*gather;
    a.head.rotation.x=.76*phone*(i===1?1-reject:1)+(me?.43*sting:0);
    a.head.rotation.y=i===1?.24*Math.sin(p*850)*reject:0;
    if(i===2)a.head.rotation.y-=2.0*doubleTake;
    if(me)a.head.rotation.y+=.42*fixHat;
    a.head.rotation.z=me?-.23*fixHat:i===7?-.24*latePose:0;
    a.body.rotation.x=me?.31*bow+.25*photographerStep:i===4?.17*sniff:0;
    a.elbows[0].rotation.set(0,0,0);
    a.elbows[1].rotation.set(0,0,0);
    a.arms[0].rotation.set(0,0,0);
    const step=reduced.matches?0:Math.sin((me?hx*11:p*190)+i)*(me?walk:0)+Math.sin(p*210+i)*Math.sin(Math.PI*gather);
    a.legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*.42*step);
    a.body.position.y=.046*Math.abs(step);
    if(me){
      a.body.scale.y=1-.15*photographerStep;
      a.legs[0].rotation.z=-.26*photographerStep;a.legs[1].rotation.z=.26*photographerStep;
    }
    a.body.rotation.z=me?.13*photographerStep:i===7?-.29*latePose:i===6?.16*pose:0;
    const wave=(i===6?pose:i===7?latePose:0)+([0,2,4,6,11].includes(i)?ease(p,.94,.97):0);
    const right=a.arms[1];
    right.rotation.set(-.22*wave,0,0);
    right.rotation.z=wave*(2.45+.1*Math.sin(p*160+i));
    if(me){
      right.rotation.x-=greeting*2.8+shutter*1.75;
      right.position.y=1.39+.095*fixHat;
      right.rotation.x=mix(right.rotation.x,-Math.PI,fixHat);
      a.elbows[1].rotation.z=-.82*fixHat;
      right.rotation.z+=greeting*.17+compliment*.7-.16*fixHat;
      a.arms[0].rotation.x=-.66*carry-.95*pass-1.55*shutter;
    } else if(i===4){
      right.rotation.x-=1.55*pass+.73*ease(p,.505,.52)+.73*sniff;
      a.elbows[1].rotation.x=-1.15*sniff;
    } else if(i===2){
      a.arms[0].rotation.x=-1.1*doubleTake;
      a.arms[0].rotation.z=-.48*doubleTake;
    }
    const pleased=me?sharedSmile:response*ease(p,Math.max(.43,awaken[i]),Math.max(.43,awaken[i])+.025);
    const joy=pleased*(.73+.27*groupJoy);
    const sadness=me?sting:0;
    a.expression.material=expressions[Math.round(5+5*(joy-sadness))];
    a.waist.rotation.x=.56*sadness-.13*joy;
    a.waist.position.y=.83-.09*sadness;
    a.head.rotation.y+=me?.80*sting-.65*firstYes:i===2?.48*firstYes:0;
    a.head.rotation.x-=.19*joy;
    if(me){
      // once the cap adjustment is over, fold in and let the silence hang.
      a.waist.position.y-=.10*sink;
      a.arms[0].rotation.x-=.88*sink;
      a.arms[0].rotation.z+=.52*sink;
      a.elbows[0].rotation.z+=.84*sink;
      right.rotation.x-=.72*sink;
      right.rotation.z-=.30*sink;
      a.elbows[1].rotation.z-=.70*sink;
    }
    const answer=me||i===2?firstYes:0;
    const photoLaugh=pair?pulse(p,.568+i%2*.004,.576+i%2*.004,.583,.599):0;
    const cheerAt=.633+i*.008;
    const cheer=pulse(p,cheerAt,cheerAt+.014,cheerAt+.023,cheerAt+.044);
    a.arms[0].rotation.z-=1.65*answer+1.22*photoLaugh+1.82*cheer+.30*joy;
    a.elbows[0].rotation.x-=1.58*answer+.65*cheer;
    right.rotation.z+=.28*joy+.97*photoLaugh+1.25*cheer;
    a.waist.rotation.z=.13*(sadness+(i%2?1:-1)*(answer+photoLaugh+cheer));
    const lift=answer+photoLaugh+cheer;
    if(!reduced.matches) a.body.position.y+=.19*lift;
    if(followView && me && walk>0){
      const stride=step*walk;
      a.arms[0].rotation.x+=.30*stride;
      right.rotation.x-=.27*stride;
      a.waist.rotation.y=.065*stride;
    }else a.waist.rotation.y=0;
    holdPhone(a,phone);
  });
  // a single flower bridges the hands during the exchange, including in reverse.
  gift.visible=p>.459;
  if(gift.visible){
    hero.elbows[0].localToWorld(handPosition.set(0,-.23,.10));
    people[4].elbows[1].localToWorld(otherHand.set(0,-.23,.10));
    gift.position.copy(handPosition).lerp(otherHand,ease(p,.501,.506));
    gift.rotation.z=-.35*sniff;
  }
  photo.visible=shutter>.04;photo.rotation.x=-hero.arms[1].rotation.x;
  const spark=pulse(p,.557,.559,.561,.564);
  photo.getWorldPosition(flash.position);flash.position.z+=.16;flash.visible=spark>.02;flash.scale.setScalar(.36*spark);
  floatOver(cloud,hero,2.42,sting>.18 && p<.345);
  floatOver(plus,hero,2.46,p>.345&&p<.391);
  const chatting=p>.645&&p<.785;
  floatOver(social[0],chatting?people[6]:hero,2.38,chatting||compliment>.08);
  floatOver(social[1],people[5],2.35,p>.69&&p<.785);
  floatOver(social[2],people[3],2.48,p>.672&&p<.77);
  ripples.forEach((r,i)=>{
    const t=ease(p,.60+i*.028,.70+i*.028);r.visible=t>0&&t<1;
    r.position.set(hx,.014+i*.001,hz);r.scale.setScalar(.1+13*t);r.material.opacity=.78*(1-t);
  });
  threads.forEach((line,i)=>{
    const [from,to]=paths[i],at=i<7?[.622,.626,.63,.638,.652,.666,.678][i]:awaken[to];
    const t=ease(p,at-.012,at);
    line.visible=t>0&&p<.833;
    if(!line.visible)return;
    start.copy(people[from].root.position);start.y=.06;
    end.copy(people[to].root.position);end.y=.06;end.sub(start).multiplyScalar(t);
    line.position.copy(start).addScaledVector(end,.5);line.scale.set(.035,end.length(),.035);
    line.quaternion.setFromUnitVectors(up,end.normalize());
  });
  marker.visible=spot.visible=p>=.887;
  spot.position.set(0,.52,3.65);spot.scale.set(1.25,.5,1);

  const wide=pulse(p,.066,.14,.164,.20);
  const square=ease(p,.585,.66);
  const follow=ease(p,.165,.21);
  const photoWide=pulse(p,.527,.544,.585,.615);
  const actorX=mix(hx,(hx+attentionX)/2+.64*photoWide,follow);
  const cx=mix(actorX,0,square);
  const distance=mix(mix(portrait?8.7:6.9,portrait?17:12,wide)+photoWide*(portrait?3:1.4),mix(portrait?30:17,portrait?23:13.2,gather),square);
  const interaction=pulse(p,.17,.215,.58,.598);
  camera.zoom=1+interaction*(.12-(portrait?.04:0)*photoWide);
  camera.aspect=innerWidth/innerHeight;camera.fov=portrait?56:49;
  camera.updateProjectionMatrix();
  camera.position.set(cx+.16+photoWide*.72,mix(2.45,6.5,square)+1.4*wide,mix(hz+distance,distance,square));
  camera.lookAt(cx,mix(1.01,.68,square),mix(hz,-.6,square));
  if(followView)setFollowCamera(p,portrait,walk);
  camera.updateMatrixWorld();

  beats.forEach((beat,i)=>{
    const a=Number(beat.dataset.a),b=Number(beat.dataset.b);
    const opacity=(i===0?1:ease(p,a,a+.014))*(1-ease(p,b-.014,b));
    beat.style.display=opacity>0?'block':'none';
    beat.style.opacity=opacity;
  });
  document.querySelector('#strike').style.transform='rotate(-5deg) scaleX('+ease(p,.945,.975)+')';
  document.querySelector('#hud').hidden=p<.175||p>.604;
  document.querySelector('#rep').textContent='rep '+(rep+1);
  document.querySelector('#level').textContent=dares[rep][0];
  document.querySelector('#dare').textContent=dares[rep][1];
  document.querySelector('#result').textContent=rep===0&&p>.29?'left hanging. still counts.':'+1% outside your comfort zone';
  document.querySelectorAll('.meter i').forEach((el,i)=>el.classList.toggle('on',p>=[.35,.4496,.5116,.5736][i]));
  hint.hidden=p>=.995;replay.hidden=!hint.hidden;
  document.documentElement.style.setProperty('--progress',p);
  renderer.render(scene,camera);
}
let pending=false;
function schedule(){
  if(pending)return;
  pending=true;requestAnimationFrame(()=>{pending=false;render()});
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);schedule()}
addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});
reduced.addEventListener('change',schedule);
replay.onclick=()=>scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
resize();
