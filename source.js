import * as T from 'three'
const $=s=>document.getElementById(s),V=T.Vector3,scene=new T.Scene,cam=new T.PerspectiveCamera(72,1,.08,750),ren=new T.WebGLRenderer({canvas:$('view'),antialias:false}),P=cam.position
const loader=new T.TextureLoader,assets=[]
function tex(name,u=1,v=1){let t=loader.load(name+'.webp',()=>{},undefined,()=>{$('info').textContent='Doku yüklenemedi. Dosyaları kontrol et.'});t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t}
let seed=84;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry,pipe=new T.CylinderGeometry(.5,.5,1,16),dummy=new T.Object3D,batches={},walls=[]
function add(x,y,z,w,h,d,c,m='plain',g=cube,rx=0,ry=0,rz=0){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();(batches[m+g.id]??={m,g,a:[]}).a.push([dummy.matrix.clone(),new T.Color(c)])}
function solid(x,y,z,w,h,d,c,m,g,rx){add(x,y,z,w,h,d,c,m,g,rx);walls.push([x,y,z,w/2,g&&rx?w/2:h/2,g&&rx?h/2:d/2])}
const metal=0x554640,rust=0x815446,dark=0x393839,white=0xffffff,half=Math.PI/2
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
let cfg={mode:1,map:0,nation:0,day:1,weather:0,quality:1,fps:1,mono:0,sound:1,size:25,opacity:58,en:0,xp:0,auto:1}
try{Object.assign(cfg,JSON.parse(localStorage.sahin2||'{}'))}catch{}
const save=()=>{try{localStorage.sahin2=JSON.stringify(cfg)}catch{}},L=(a,b)=>cfg.en?b:a,txt=(k,v)=>$(k).textContent=v,clamp=T.MathUtils.clamp
let options=false,started=false
function ui(){
document.documentElement.lang=L('tr','en')
for(let [k,a,b] of [['mission','Görev','Mission'],['free','Serbest','Free'],['settings','Ayarlar','Settings'],['lang','EN','TR'],['go','Uçuşa başla  →','Launch  →'],['home','Ana menü','Main menu'],['replay','Ağır çekim','Slow replay'],['resume','Devam et','Resume'],['download','Kaydı indir','Download clip']])txt(k,L(a,b))
txt('badge',L('SEVİYE ','LEVEL ')+(1+Math.floor(cfg.xp/500))+'   /   '+cfg.xp+' XP')
for(let k of ['mission','free','settings'])$(k).className=k===(options?'settings':cfg.mode?'free':'mission')?'active':''
$('fields').replaceChildren()
function field(k,label,values){let l=document.createElement('label');l.textContent=label;let s=document.createElement(typeof values==='string'?'select':'input');s.id=k
if(s.tagName==='SELECT'){values.split('|').forEach(v=>s.add(new Option(v)));s.selectedIndex=cfg[k]}else{[s.min,s.max]=values;s.type='range';s.value=cfg[k]}
s.oninput=()=>{cfg[k]=s.tagName==='SELECT'?s.selectedIndex:+s.value;save()};l.append(s);$('fields').append(l)}
let yn=L('Kapalı|Açık','Off|On')
if(options){
field('quality',L('Grafik','Graphics'),L('Düşük|Orta|Yüksek','Low|Medium|High'));field('fps','FPS','30|60');field('auto',L('Oto çözünürlük','Auto resolution'),yn);field('mono',L('Siyah beyaz','Monochrome'),yn);field('size',L('Çubuk boyutu','Stick size'),[18,34]);field('opacity',L('Opaklık','Opacity'),[10,100]);field('sound',L('Ses','Sound'),yn)
}else{
field('map',L('Bölge','Sector'),L('Çelik fabrikası|Yıkık şehir|Kar köyü|Orman|Çöl|Havaalanı','Steel mill|Ruined city|Snow village|Forest|Desert|Airfield'))
field('nation',L('Ülke / taraf','Country / side'),'Arven  ◆|Karsia  ▲')
field('day',L('Saat','Time'),L('Sabah|Öğle|Akşam|Gece','Dawn|Noon|Dusk|Night'))
field('weather',L('Hava','Weather'),L('Açık|Yağmur|Kar|Sis|Kum fırtınası','Clear|Rain|Snow|Fog|Sandstorm'))}
txt('info',options?L('Ayarlar cihazda saklanır.','Settings are saved locally.'):cfg.mode?L('Sınırsız uçuş • ◉ serbest kamera • REC video kaydı','Unlimited flights • ◉ free camera • REC recording'):L('180 saniyede üç işaretli aracı devre dışı bırak.','Disable three marked vehicles in 180 seconds.'))
txt('help',L('Sol çubuk / WASD · Yüksel, alçal ve dön. Sağ çubuk / oklar · İleri, geri ve yana uç. ◉ ile serbest kamerayı aç. Esc ile duraklat.','Left stick / WASD · Altitude and turn. Right stick / arrows · Move. ◉ toggles free camera. Esc pauses.'))
save()}
$('lang').onclick=()=>{cfg.en^=1;ui()};$('settings').onclick=()=>{options=!options;ui()};for(let k of ['free','mission'])$(k).onclick=()=>{cfg.mode=+(k==='free');options=false;ui()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{txt('info',L('Bu tarayıcıda tam ekran desteklenmiyor.','Fullscreen unavailable in this browser.'))}}
ui()
const ball=new T.SphereGeometry(.5,12,8),black=0x171b1d,olive=0x586044,blue=0x425668
function group(parent,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function piece(parent,x,y,z,w,h,d,c,g=cube,rx=0,ry=0,rz=0){let o=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);parent.add(o);return o}
const flatMat=new T.MeshLambertMaterial({vertexColors:true})
flatMat.onBeforeCompile=s=>{
s.vertexShader='varying vec3 loc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n loc=position;')
s.fragmentShader='varying vec3 loc;\nfloat grain(vec3 p){return fract(sin(dot(floor(p),vec3(127.1,311.7,74.7)))*4375.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float ga=grain(loc*17.)*.6+grain(loc*9.)*.4;
float pat=ga>.68?1.52:ga<.32?.53:1.;
diffuseColor.rgb*=mix(1.,pat,.57)*(.85+grain(loc*130.)*.3);`)
}
function bake(obj){let gs=[];for(let a of [...obj.children])if(a.isMesh){a.updateMatrix();let g=a.geometry.clone().applyMatrix4(a.matrix),c=a.material.color,n=g.attributes.position.count,arr=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(arr,i*3);g.setAttribute('color',new T.BufferAttribute(arr,3));gs.push(g);obj.remove(a);a.material.dispose()}let m=new T.Mesh(mergeGeometries(gs),flatMat);m.castShadow=m.receiveShadow=true;obj.add(m);return obj}
const hangar=new T.Scene,displayCam=new T.PerspectiveCamera(32,1,.01,20),modelRen=new T.WebGLRenderer({canvas:$('model'),alpha:true,antialias:true}),drone=group(hangar),rotors=[]
hangar.add(new T.HemisphereLight(0xe8fffa,0xbacfaa,2.6));let key=new T.DirectionalLight(0xfdf2cb,3);key.position.set(-3,5,4);hangar.add(key)
piece(drone,0,0,0,.145,.084,.32,black);piece(drone,0,.071,0,.115,.07,.24,olive)
for(let s of [-1,1]){
piece(drone,0,0,0,.038,.029,.56,0x363f43,cube,0,s*.83);piece(drone,0,.075,s*.068,.12,.082,.028,black)
piece(drone,s*.045,.122,-.145,.009,.2,.009,black,pipe,-.38,0,-.2*s)
for(let j of [-1,1]){let x=s*.204,z=j*.188;piece(drone,x,.015,z,.054,.066,.054,black,pipe);piece(drone,x,.04,z,.056,.009,.056,0xcc7134,pipe);let r=group(drone,x,.06,z);rotors.push(r);for(let k=0;k<3;k++){let a=k*2.094;piece(r,.068*Math.sin(a),0,.068*Math.cos(a),.033,.008,.14,0x535b56,ball,0,a)}bake(r)}}
piece(drone,0,0,.168,.09,.075,.04,0x424749);piece(drone,0,0,.203,.065,.05,.065,black,pipe,half);piece(drone,0,0,.23,.042,.016,.042,0x4b7489,pipe,half);bake(drone)
function menuLoop(t){if(started)return;let w=$('model').clientWidth,h=$('model').clientHeight;modelRen.setSize(w,h,false);displayCam.aspect=w/h;displayCam.updateProjectionMatrix();displayCam.position.set(.4,.44,1.06);displayCam.lookAt(0,0,0);drone.rotation.y=Math.sin(t*.0006)*.7;drone.position.y=.03*Math.sin(t*.002);rotors.forEach(r=>r.rotation.y=t*.002);modelRen.render(hangar,displayCam);requestAnimationFrame(menuLoop)}
requestAnimationFrame(menuLoop)
function soldier(parent,team,pilot=false){
let root=group(parent),body=group(root,0,1,0),c=team?blue:olive,vest=team?0x2f3944:0x3f4632,limbs=[]
piece(body,0,.27,0,.52,.59,.33,c,ball);piece(body,0,.26,0,.43,.47,.34,vest);piece(body,0,.27,-.21,.36,.47,.18,c);for(let side of [-1,1]){
piece(body,.16*side,.397,.175,.062,.242,.05,c,cube,0,0,-side*.15)
piece(body,.16*side,.415,.212,.064,.048,.02,black)
piece(body,.24*side,.045,0,.11,.16,.18,vest)
piece(body,.15*side,.035,.16,.116,.11,.116,black)
piece(body,side*.168,.84,-.014,.034,.056,.199,black)
}
piece(body,0,.485,.18,.16,.052,.014,black)
piece(body,0,.695,.13,.214,.069,.055,black,ball)
piece(body,0,.56,0,.22,.23,.22,black,pipe)
for(let i=-1;i<=1;i++)piece(body,i*.127,.18,.19,.112,.19,.084,c)
piece(body,0,.72,0,.298,.367,.309,black,ball);piece(body,0,.77,.118,.226,.092,.07,0xb48363);piece(body,0,.845,-.018,.376,.259,.38,c,ball);piece(body,0,.817,.074,.356,.044,.32,vest)
let goggles=group(body,0,.75,.17);piece(goggles,0,0,0,.319,.133,.117,black);piece(goggles,0,0,.063,.241,.086,.018,0x35434a);bake(goggles)
for(let s of [-1,1]){
piece(body,s*.159,.735,0,.07,.16,.12,vest,ball)
let arm=group(body,s*.285,.45,0),leg=group(root,s*.131,.94,0)
piece(arm,0,-.15,0,.185,.43,.2,c,ball);piece(arm,s*.089,-.12,0,.014,.077,.115,team?0x88ceff:0xffad52)
piece(arm,0,-.37,.111,.15,.354,.16,c,ball,-.85);piece(arm,0,-.48,.235,.129,.175,.145,black,ball)
piece(leg,0,-.18,0,.234,.55,.255,c,ball);piece(leg,0,-.42,.06,.194,.18,.182,vest);let shin=group(leg,0,-.42,0)
piece(shin,0,-.175,0,.19,.435,.213,c,ball);piece(shin,0,-.43,.054,.195,.172,.3,black);bake(shin);bake(leg);bake(arm);limbs.push({s,arm,leg,shin})}
bake(body)
return {root,pose(t,crouch=0,glasses=1){body.position.y=1+.012*Math.sin(t*3)-crouch*.35;body.rotation.x=crouch*.26;goggles.position.y=.75+.155*(1-glasses)
for(let {s,arm,leg,shin} of limbs){let stride=pilot?0:Math.sin(t)*s*(1-crouch);leg.position.y=.94-crouch*.31;leg.rotation.x=-crouch*.89+stride*.49;shin.rotation.x=crouch*1.74+Math.max(0,-stride)*.38;arm.rotation.x=pilot?-.7-1.32*Math.sin(Math.PI*glasses):-.45-stride*.42;arm.rotation.z=-s*.14}}}}
function vehicle(truck,team){let v=group(scene),c=team?blue:olive
piece(v,0,.98,0,3.2,1,6,c);for(let s of [-1,1]){
if(!truck)piece(v,1.57*s,.62,0,.68,1.14,6.4,black)
for(let i=0;i<6;i++){if(truck&&[2,3,4].includes(i))continue;piece(v,s*1.6,.59,-2.5+i,1.1,.68,1.1,black,pipe,0,0,half);piece(v,s*1.6,.59,-2.5+i,.75,.73,.75,c,pipe,0,0,half)}
piece(v,s*1.2,1.1,3,.4,.17,.1,0xffdb8a)}
if(truck){piece(v,0,2,-1,3,2,4,c);piece(v,0,2,2,2.9,1.4,1.98,c);piece(v,0,2.15,2.74,3,.72,.6,black)}
else{piece(v,0,1.77,-.23,3,1,3,c,pipe);piece(v,0,2.31,-.58,1,.25,1,black,pipe);piece(v,0,1.89,3,.25,5,.25,c,pipe,half);piece(v,0,1.89,5.42,.36,.62,.36,black,pipe,half)}
for(let s of [-1,1]){
piece(v,s*1.64,1.22,0,.78,.13,6.34,truck?black:c)
for(let i=0;i<6;i++){
if(truck&&[2,3,4].includes(i))continue;piece(v,s*1.99,.6,-2.5+i,.07,.29,.29,black,pipe,0,0,half)
if(!truck)piece(v,s*1.98,1.12,-2.5+i,.18,.45,.92,c)
}
if(truck){
piece(v,s*1.51,2.13,1.94,.05,.64,.88,0x273640)
piece(v,s*.71,2.18,3.05,.042,.75,.044,c)
piece(v,s*1.55,1.62,1.9,.04,.04,.32,black)
piece(v,s*1.67,2.28,2.45,.2,.36,.2,black)
for(let j=0;j<6;j++)piece(v,s*1.52,2,-2.84+j*.71,.11,2.1,.112,0x42483e)
}else{
piece(v,s*.93,2.14,-.46,.57,.32,.7,c)
piece(v,s*.86,2.98,-.6,.025,1.57,.025,black)
piece(v,s*1.15,1.54,1.94,.42,.12,1.68,c)
for(let j=0;j<25;j++)piece(v,s*1.62,.145,-2.91+j*.24,.74,.19,.155,0x323532)
}}
piece(v,0,.67,3,.99,.37,.16,black)
for(let i=0;i<4;i++)piece(v,0,.53+i*.09,3.1,.96,.033,.043,0x454847)
piece(v,0,1.28,3.02,.61,.22,.04,team?0x88ceff:0xffad52);return bake(v)}
let pilot,entities=[],trees=[],cloth=[],mist=[],debris=[],vehicles=[],wind={value:0},dust,light
const colors=[0xffe3b2,0xf4f7ff,0xffb487,0x667eb0]
const skytex=tex('sky',4);skytex.wrapS=T.MirroredRepeatWrapping
const sky=new T.Mesh(new T.CylinderGeometry(340,340,410,96,1,true),new T.MeshBasicMaterial({map:skytex,side:T.BackSide,fog:false}));scene.add(sky);scene.background=new T.Color(0xd3d8dd);scene.fog=new T.FogExp2(0xc3c8ce,.0046)
scene.add(new T.HemisphereLight(0xfffaff,0xc2b8ac,1.75));let sun=new T.DirectionalLight(0xfff4e2,1.65);sun.position.set(-60,120,45);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-115,right:115,top:115,bottom:-115,near:1,far:320});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.08;scene.add(sun);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true
const maps={wall:tex('0'),roof:tex('1',3,3),road:tex('2',1,17),road2:tex('2',16,1),grass:tex('3',60,60),steel:tex('1',1,2),city:tex('a0'),hut:tex('a1'),sand:tex('a2',55,55),wreck:tex('a3',48,48)}
const cone=new T.ConeGeometry(.5,1,9)
function world(){
const {map:n,weather:w,day,quality:q,nation}=cfg;seed+=n*813
sky.material.color.set(colors[day]);scene.background.set(colors[day]);scene.fog.color.set(w===4?0xbba178:colors[day]);scene.fog.density=[.0044,.008,.009,.019,.016][w]
sun.intensity=[1.8,1.9,1.54,.28][day];sun.color.set(colors[day]);sun.position.set(day===2?110:-80,day===1?140:68,40);scene.children.find(o=>o.isHemisphereLight).intensity=[1.2,1.63,.96,.35][day]
ren.shadowMap.enabled=q>0;sun.shadow.mapSize.setScalar(q===2?2048:1024);light=new T.PointLight(0xff9b51,0,30);scene.add(light)
add(0,-.21,0,820,.4,820,n===2?0xe2e5e8:0xbabcac,n===4?'sand':n===1?'wreck':n===2?'plain':'grass')
for(let x of [-56,0,56])add(x,0,0,n===5?32:16,.04,310,n===5?0x818383:0xbdbcbc,'road')
if(n!==3)for(let z of [-98,-42,14,70,126])add(0,.02,z,225,.04,14,0xbdbbb8,'road2')
if(n===0){
for(let x of [-84,-28,28,84])for(let z of [-70,-14,42,98]){
let h=8+Math.floor(rnd()*8),w=30,d=36;if(rnd()<.23){solid(x,h*.88,z,26,h*1.76,29,white,"city");continue}
solid(x,h/2,z,w,h,d,white,'wall');solid(x,h+.15,z,w+.7,.3,d+.7,0xded9d8,'roof')
for(let j=-1;j<=1;j+=2){
for(let i=-18;i<=18;i+=6)add(x+j*15.1,h/2,z+i,.38,h,.38,0x716f68)
for(let i=-15;i<=15;i+=5)add(x+i,h/2,z+j*18.1,.32,h,.38,0x84827e)
add(x+j*15.15,2.1,z, .4,4.2,5,metal,'roof')
add(x+j*15.6,4.45,z,1.6,.2,6,dark)
for(let i=-12;i<=12;i+=3)add(x+j*14.8,h+1,z+i,.06,1.4,.06,metal)
add(x+j*14.8,h+1.68,z,.07,.07,24,metal)
}
for(let j=-12;j<=12;j+=6){solid(x-5,h+1,z+j,3,1.8,2,0x766e63);add(x-5,h+2,z+j,3.3,.2,2.3,dark)}
}
for(let z of [-98,-42,14,70])for(let x of [-56,0,56]){
let y=8+rnd()*4
for(let s of [-1,1]){
solid(x+s*10,y/2,z,.55,y,1,metal)
for(let i=0;i<y;i++)add(x+s*10+.35,i,z,.2,.08,.85,dark)
}
solid(x,y,z,1.9,23,1.9,0xba9483,'steel',pipe,0)
let last=batches['steel'+pipe.id].a.at(-1);dummy.rotation.set(0,0,half);dummy.updateMatrix();last[0].copy(dummy.matrix);walls.pop();walls.push([x,y,z,11.5,1,1])
for(let i=-10;i<=10;i+=2)add(x+i,y,z,2,.14,2,metal,'plain',pipe,0,0,half)
add(x,y-1.2,z,23,.45,2,dark)
}
for(let i=0;i<8;i++){
let x=[-104,-94,-60,-51,20,32,76,97][i],z=-124-rnd()*14,h=32+rnd()*42
solid(x,h/2,z,6,h,6,0x998984,'steel',pipe)
for(let j=0;j<4;j++)add(x,h-j*6-2,z,6.1,3,6.1,j%2?0xb3aba4:rust,'plain',pipe)
for(let j=4;j<h;j+=8)add(x,j,z,6.6,.35,6.6,dark,'plain',pipe)
}
}else if(n===5){
for(let i=-14;i<15;i++){add(0,.05,i*10,.52,.02,5,white);for(let s of [-1,1])add(s*14,.05,i*10,.18,.02,10,white)}
for(let i=-2;i<3;i++)for(let s of [-1,1]){solid(35*s,6,i*54,30,12,38,0x939899,'roof');add(19.8*s,4.8,i*54,.5,9.6,24,0x494b50,'steel')}
solid(78,16,13,9,32,9,0xb7b6ad);solid(78,34,13,15,5,15,0x353f46);add(78,37,13,16,1,16,white)
}else{
for(let x of [-84,-28,28,84])for(let z of [-70,-14,42,98]){
if(n===3&&rnd()>.2)continue
let h=n===1?15+rnd()*26:n===4?5+rnd()*6:6,w=n===1?24:14
solid(x,h/2,z,w,h,w,white,n===1?'city':n===4?'wall':'hut')
if(n===2||n===3)for(let s of [-1,1])add(x+s*3.6,h+.95,z,8.6,.48,15.7,n===2?white:metal,'plain',cube,0,0,-s*.34)
if(n===1)for(let i=0;i<65;i++)add(x+rnd()*31-15,rnd()*1.3,z+13+rnd()*4,1+rnd()*3,1,1.7,0x95887b,'plain',cube,rnd(),rnd(),rnd())
}
}
for(let i=0;i<(n===3?790:n===2?310:80);i++){
let x=rnd()*300-150,z=rnd()*300-150,h=5+rnd()*14
if(n===4||n===5||Math.abs(x)<11||Math.abs(Math.abs(x)-56)<10||Math.abs(z-14)<8)continue
solid(x,h*.32,z,.56,h*.64,.56,metal,'plain',pipe)
for(let j=0;j<3;j++)add(x,h*(.5+j*.19),z,h*(.42-.07*j),h*.58,h*(.42-.07*j),n===2&&j===2?0xe3e7e6:[0x304632,0x475338,0x586644][j],'pine',cone)}
if(n===4)for(let i=0;i<100;i++)add((rnd()-.5)*400,0,(i%2?1:-1)*(155+rnd()*35),50,20+rnd()*38,47,0xc7aa83,'plain',ball)
for(let i=0;i<18;i++){let z=138-i*16;add(-8,4,z,.21,8,.21,metal);add(-8,7.86,z,2,.13,.13,metal);for(let s of [-1,1])for(let j=0;j<4;j++)add(-8+s*.8,7.9-Math.sin((j+.5)*.785)*.75,z-2-j*4,.043,.043,4.1,black,'plain',cube,(1.5-j)*.093)}
if(n!==4&&n!==5)for(let i=0;i<2200;i++){let x=rnd()*220-110,z=rnd()*280-140;if(Math.abs(x)<7)continue;add(x,.25,z,.13,rnd()+.2,.13,0x767848,'pine',cone,.3,rnd(),.28)}
for(let i=0;i<2;i++){
let z=i?-105:117,x=i?6:-6,team=nation^i
solid(x,2,z,3.6,4,5,0x626650,'roof');add(x,5,z,.1,10,.1,metal)
let flag=new T.Mesh(new T.PlaneGeometry(3,1.65,12,4),new T.MeshLambertMaterial({color:team?0x2963a2:0xdf6f22,side:T.DoubleSide}));flag.position.set(x+1.5,9,z);scene.add(flag);cloth.push(flag)
for(let j=0;j<3;j++){let f=z+(i?-1:1)*(8+j*6);for(let d of [-1,1])add(x+.96*d,.95,f,2.85,.18,4.8,0x62654f,'plain',cube,0,0,-d*.74)
add(x,.65,f,2.2,1.3,4.7,0x424638);walls.push([x,.7,f,1.9,.8,2.4])}
}
for(let {m,g,a} of Object.values(batches)){
let mat=new T.MeshLambertMaterial({map:maps[m]||null})
if(m==='pine')mat.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.035*(position.y+.5)*sin(wind*2.+instanceMatrix[3].z);')}
let mesh=new T.InstancedMesh(g,mat,a.length);a.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});mesh.castShadow=m!=='plain'&&!['road','road2','grass','sand','wreck'].includes(m);mesh.receiveShadow=true;scene.add(mesh)}
pilot=soldier(scene,nation,true);pilot.root.position.set(-.64,0,110.9);pilot.root.rotation.y=2.72;scene.add(drone);drone.position.set(0,.137,110);drone.rotation.y=Math.PI
for(let i=0;i<6;i++){let truck=i%2,v=vehicle(truck,i===5?nation:1-nation);v.position.set([0,2,-2,56,-56,4][i],0,[67,6,-70,-12,46,102][i]);vehicles.push(v);entities.push({v,kind:i===5?'ally':'vehicle',base:v.position.clone(),i})}
for(let i=0;i<12;i++){let s=soldier(scene,i<2?nation:1-nation),v=s.root;v.position.set(i%2?-4.6:4.6,0,103-i*17);entities.push({v,s,i,kind:i<2?'ally':'npc',base:v.position.clone()})}
for(let i=0;i<40;i++){let x=(i%2?1:-1)*(5.6+rnd()*1.3),z=94-i*5,v=group(scene),type=i%3
if(type===0){piece(v,0,.66,0,1,1.32,1,rust,pipe);for(let y of [.2,1])piece(v,0,y,0,1.04,.08,1.04,dark,pipe)}
else if(type===1){piece(v,0,.7,0,1.4,1.4,1.4,0x85654a);for(let x of [-.56,.56])piece(v,x,.7,0,.1,1.45,1.44,metal)}
else for(let j=0;j<4;j++)piece(v,0,.22+j*.45,0,2.7,.44,.65,0x93918b)
v.position.set(x,0,z);entities.push({v:bake(v),kind:'prop',base:v.position.clone(),i})}
effects()
}
const rt=new T.WebGLRenderTarget(1,1),post=new T.Scene,ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),shader=new T.ShaderMaterial({uniforms:{img:{value:rt.texture},t:{value:0},hit:{value:0},bw:{value:0},speed:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D img;uniform float t,hit,bw,speed;varying vec2 v;
float rand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.54);}
void main(){
vec2 q=v-.5;float r=dot(q,q);vec2 uv=.5+q*(.87+.31*r);
float line=rand(vec2(floor(v.y*380.),t));uv.x+=(line-.5)*(.001+hit*.04);
vec2 d=q*r*.009;vec3 c=vec3(texture2D(img,uv+d).r,texture2D(img,uv).g,texture2D(img,uv-d).b);
c=mix(c,(texture2D(img,uv+q*.024).rgb+texture2D(img,uv-q*.024).rgb)*.5,speed*r);c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.22+bw*.78);
c=pow(max(c,vec3(0.)),vec3(.455))*1.13-.038;
c*=1.-.86*smoothstep(.27,.53,r);
c+=(rand(v+t)-.5)*(.045+hit*.55)+.009*sin(v.y*1900.)+.015*(line-.5);
gl_FragColor=vec4(c,1.);}`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
let res=1;const ctx=$('props').getContext('2d')
function resize(){let w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,1.5,Math.sqrt([480000,950000,1850000][cfg.quality]*res/w/h));ren.setSize(w*k,h*k,false);rt.setSize(Math.floor(w*k),Math.floor(h*k));cam.aspect=w/h;cam.fov=w<h?95:70;cam.updateProjectionMatrix();ctx.canvas.width=w;ctx.canvas.height=h}
onresize=resize;resize()
function props(t){let w=innerWidth,h=innerHeight;ctx.clearRect(0,0,w,h)
for(let side of [1,-1]){ctx.save();ctx.translate(w*(side===1?.14:.86),h*.845);ctx.scale(side*Math.min(w/1350,h/740),Math.min(w/1350,h/740));ctx.filter='blur(2px)'
function rect(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
ctx.save();ctx.rotate(-.85);rect(-27,0,54,400,'#32313a');rect(-22,0,12,400,'#45444b');ctx.restore()
rect(-35,7,70,54,'#22212a');rect(-35,17,70,6,'#762e36');rect(-25,-1,50,12,'#373643');rect(-11,-13,22,16,'#aaaab3')
for(let i=0;i<15;i++){ctx.save();ctx.scale(1,.24);ctx.rotate(t*37+i*.16);rect(-226,-20,452,40,'rgba(200,201,214,.052)');ctx.restore()}ctx.restore()}}
let audio,gain,osc,muted=false
function audioStart(){if(!window.AudioContext)return;if(!audio){audio=new AudioContext;gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);osc=audio.createOscillator();osc.type='triangle';osc.connect(gain);osc.start()}audio.resume()}
function boom(){if(!audio||muted)return;let b=audio.createBuffer(1,22050,44100),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.exp(-i/3800);let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=b;f.frequency.value=520;s.connect(f).connect(audio.destination);s.start()}
const keys={},sticks=[{x:0,y:0},{x:0,y:0}]
function reset(){for(let k in keys)keys[k]=false;sticks.forEach(s=>{s.id=null;s.x=s.y=0;s.el.style.transform=''})}
;['left','right'].forEach((id,i)=>{let el=$(id),s=sticks[i];s.el=el.firstChild
function move(e){if(s.id!==e.pointerId)return;let b=el.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.width/2,r=b.width*.34,k=Math.max(r,Math.hypot(x,y));s.x=x/k;s.y=y/k;s.el.style.transform='translate('+s.x*r+'px,'+s.y*r+'px)'}
el.onpointerdown=e=>{s.id=e.pointerId;el.setPointerCapture(e.pointerId);move(e)};el.onpointermove=move;el.onlostpointercapture=e=>{if(s.id===e.pointerId){s.id=null;s.x=s.y=0;s.el.style.transform=''}}})
const axis=(a,b,x)=>T.MathUtils.clamp((keys[a]?1:0)-(keys[b]?1:0)+x,-1,1)
let echoLevel;let phase='intro',clock=0,age=0,elapsed=0,paused=false,done=false,tour=false,noise=0,bank=0,yaw=0,pitch=0,vel=new V,origin=new V,goal=new V,score=0,crashes=0,laps=0,hit=null,record=[],last=0,ambient,rec,chunks=[],replaying=false,rtime=0,back,frames=0,avg=0
function effects(){
let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,128,128)
let tex=new T.CanvasTexture(c)
for(let e of [...entities,{v:pilot.root,kind:'npc'}]){
let m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,color:0x090909,transparent:true,opacity:.78,depthWrite:false})),k=e.kind==='vehicle'?5:e.kind==='prop'?2:1.2
m.rotation.x=-half;m.position.y=.073;m.scale.set(k*1.5,k*2.2,1);e.v.add(m)
e.v.traverse(a=>a.castShadow=false)}
drone.traverse(a=>a.castShadow=false)
for(let i=0;i<42;i++){let s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,color:i<30?0x363637:0xd4c6aa,opacity:.37}));scene.add(s);mist.push(s)}
for(let i=0;i<34;i++){let m=piece(scene,0,0,0,.14,.16,.23,i%3?0x51443b:0xff8528);m.visible=false;debris.push(m)}
if(cfg.weather===1||cfg.weather===2||cfg.weather===4){let a=Array.from({length:3600},()=>rnd()*50-25),geom=new T.BufferGeometry;geom.setAttribute('position',new T.Float32BufferAttribute(a,3));dust=new T.Points(geom,new T.PointsMaterial({map:tex,color:cfg.weather===4?0xe7bf82:white,size:cfg.weather===2?.1:.055,opacity:.66,transparent:true}));scene.add(dust)}
if(cfg.weather===1||cfg.map===0)for(let i=0;i<28;i++){let m=new T.Mesh(new T.CircleGeometry(1,14),new T.ShaderMaterial({transparent:true,uniforms:{pano:{value:skytex},tone:{value:new T.Color(colors[cfg.day])}},vertexShader:'varying vec3 wp;varying vec2 tc;void main(){tc=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:`varying vec3 wp;varying vec2 tc;uniform sampler2D pano;uniform vec3 tone;void main(){vec3 d=reflect(normalize(wp-cameraPosition),vec3(0.,1.,0.));float f=sin(wp.z*21.+wp.x*10.)*.018;vec3 a=texture2D(pano,vec2(atan(d.x,d.z)*.637,.22+.66*d.y+f)).rgb;gl_FragColor=vec4(a*tone*.72,.67*(1.-smoothstep(.33,.49,length(tc-.5)+f*4.)));}`}));m.position.set(rnd()*12-6,.061,rnd()*228-114);m.rotation.x=-half;m.scale.set(.4+rnd(),1+rnd()*2,1);scene.add(m)}
}
function atm(dt,t){
wind.value=t;cloth.forEach(f=>{let p=f.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.1*(p.getX(i)+1.5)*Math.sin(t*4-p.getX(i)*4));p.needsUpdate=true})
mist.forEach((m,i)=>{let k=(i*.137+t*.063)%1,j=i%3;if(i<30){m.position.set([-65,80,28][j]+k*14,k*44+5,[-100,65,-40][j]);m.scale.setScalar(9+k*29);m.material.opacity=.56*(1-k)}else{m.visible=phase==='intro'&&age>6&&age<11;let l=age-6;m.position.set(Math.sin(i*8)*l,.2+l*.16,110+Math.cos(i*8)*l);m.scale.setScalar(l*1.7);m.material.opacity=.6-l*.12}})
if(dust){dust.position.copy(P);let p=dust.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,(p.getY(i)+75-dt*(cfg.weather===1?26:3))%50-25);p.setX(i,(p.getX(i)+25+dt*(cfg.weather===4?17:1))%50-25)}p.needsUpdate=true}
light.intensity=Math.max(0,light.intensity-dt*270)
if(Math.floor(t/11)!==Math.floor((t-dt)/11)){light.position.set(-65,9,-100);light.intensity=165;boom()}
for(let e of entities){
if(!replaying&&e.until&&clock>e.until){e.v.visible=true;e.until=0}
if(e.s){let a=t*(e.i%2?.55:.31)+e.i;e.v.position.z=e.base.z+7*Math.sin(a);e.v.rotation.y=Math.cos(a)>0?0:Math.PI;e.s.pose(a*14,clamp(Math.abs(Math.sin(a))*8-6.9,0,1))}
else if(e.i<5&&e.kind==='vehicle'){let a=t*.156+e.i;e.v.position.z=e.base.z+Math.sin(a)*12;e.v.rotation.y=Math.cos(a)>0?0:Math.PI}}
}
function sound(){
if(muted)return;audioStart();if(!audio)return
let b=audio.createBuffer(1,88200,44100),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()-.5
let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=b;s.loop=true;ambient=audio.createGain();ambient.gain.value=0;f.frequency.value=820;s.connect(f).connect(ambient).connect(audio.destination);s.start()
let echo=audio.createDelay(),vol=audio.createGain();echoLevel=vol;echo.delayTime.value=.19;vol.gain.value=.19;gain.connect(echo).connect(vol).connect(audio.destination)
}
function radio(start){
if(muted||!window.speechSynthesis)return
let msg=new SpeechSynthesisUtterance(start?L('Merkez, bağlantı kuruldu.','Control, signal acquired.'):L('Bağlantı kesildi.','Signal lost.'));msg.lang=L('tr-TR','en-US');msg.rate=1.12;msg.volume=.43;window.speechSynthesis.cancel();window.speechSynthesis.speak(msg)}
function launch(){noise=0;phase='intro';age=0;yaw=bank=pitch=0;vel.setScalar(0);tour=false;hit=null;drone.visible=true;drone.position.y=.135;reset();record=[];debris.forEach(m=>m.visible=false);ren.shadowMap.needsUpdate=true}
function fly(){phase='flight';age=0;drone.visible=false;P.set(0,3.7,110);pitch=-.1;noise=.23;radio(true);ren.shadowMap.needsUpdate=true}
function external(t){let k=clamp((t-2.3)/2.4,0,1);pilot.pose(t,.94,k);P.set(1.46-k*1.5,.69+k*.56,108.8+k*1.21);cam.lookAt(-.4-.22*k,.58+.6*k,110.5+.4*k)}
function intro(){if(age<5.2){external(age);if(age>4.9)noise=(age-4.9)*2.5}
else{pilot.pose(clock,.94);drone.visible=false;noise=clamp((5.8-age)*2,0,1);let k=clamp((age-7)/4,0,1);P.set(0,.19+3.51*k*k*(3-2*k),110);cam.rotation.set(-.1*k,0,.013*Math.sin(age*33)*k,'YXZ');if(age>11)fly()}
rotors.forEach(r=>r.rotation.y=clock*6)}
function crash(e){
phase='loss';age=0;hit=e;crashes++;noise=.65;boom();radio(false);light.position.copy(P);light.intensity=185;reset()
if(e&&e.kind!=='ally'){
e.v.visible=false;e.until=clock+(cfg.mode?24:9999)
if(e.kind==='vehicle'||e.kind==='prop'){let xp=e.kind==='vehicle'?100:15;cfg.xp+=xp;save();score+=xp}
if(!cfg.mode&&e.v===vehicles[laps])laps++
}
for(let m of debris){m.visible=true;m.position.copy(P);m.userData.v=new V(rnd()*13-6,2+rnd()*7,rnd()*13-6)}
$('flash').animate([{opacity:1,background:'#ffbf71'},{opacity:0}],350);ren.shadowMap.needsUpdate=true
}
function move(dt){
let pad=navigator.getGamepads?.()[0],axes=pad?.axes||[],joy=i=>Math.abs(axes[i])>.13?axes[i]:0
let a=axis('KeyD','KeyA',sticks[0].x+joy(0)),up=axis('KeyW','KeyS',-sticks[0].y-joy(1)),b=axis('ArrowRight','ArrowLeft',sticks[1].x+joy(2)),f=axis('ArrowUp','ArrowDown',-sticks[1].y-joy(3))
yaw-=a*dt*1.62;bank+=((-a*.32-b*.26)-bank)*dt*4;pitch+=(-.11-f*.105+up*.09-pitch)*dt*4
goal.set(b*13,up*10,-f*22).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw);vel.lerp(goal,1-Math.exp(-dt*4));P.addScaledVector(vel,dt);P.clamp(new V(-122,.37,-145),new V(122,74,140))
cam.rotation.set(pitch+.001*Math.cos(clock*62),yaw,bank+.002*Math.sin(clock*77),'YXZ')
if(tour)return
for(let e of entities){
if(!e.v.visible||e.kind==='ally'||(!cfg.mode&&e.kind==='vehicle'&&e.v!==vehicles[laps]))continue
let d=e.v.position,k=e.kind==='vehicle'?2:e.s?.52:.94
if(Math.abs(P.x-d.x)<k&&Math.abs(P.z-d.z)<k*1.5&&P.y<(k===2?2.65:1.85)){crash(e);return}}
for(let [x,y,z,w,h,d] of walls)if(Math.abs(P.x-x)<w+.18&&Math.abs(P.y-y)<h+.18&&Math.abs(P.z-z)<d+.18){crash(null);return}
}
function step(dt){
clock+=dt;age+=dt;noise=Math.max(0,noise-dt*1.45)
if(phase==='intro')intro()
else if(phase==='flight'){
elapsed+=dt
if(!cfg.mode&&elapsed>=180){finish();return}
for(let i=0,n=Math.ceil(dt/.018);i<n&&phase==='flight';i++)move(dt/n)
record.push([clock,P.clone(),cam.quaternion.clone()]);while(record.length&&clock-record[0][0]>10)record.shift()
}else{
if(age<1.15){P.y+=dt*2;P.z+=dt*3;for(let m of debris){let v=m.userData.v;v.y-=dt*15;m.position.addScaledVector(v,dt);m.rotation.x+=dt*6;if(m.position.y<.15){m.position.y=.15;v.y*=-.4}}}
else{external(3.8);noise=Math.max(0,1.7-age)}
if(age>4){if(laps===3)finish();else launch()}}
}
function pause(){
if(paused||!started)return
paused=true;reset();if(gain)gain.gain.value=0;if(ambient)ambient.gain.value=0
$('sheet').hidden=false;$('hud').hidden=true;txt('title',done?(laps===3?L('Görev tamam','Mission complete'):L('Süre doldu','Time up')):L('Duraklatıldı','Paused'))
txt('stats',(cfg.mode?L('Serbest','Free'):laps+'/3')+'  ·  '+Math.floor(elapsed)+' s  ·  '+crashes+L(' çarpışma',' impacts')+'  ·  +'+score+' XP')
$('resume').hidden=done;$('replay').hidden=record.length<2
}
function finish(){done=true;pause()}
function resume(){paused=false;$('sheet').hidden=true;$('hud').hidden=false;last=performance.now()}
$('pause').onclick=pause;$('resume').onclick=resume;$('home').onclick=()=>location.reload()
$('skip').onclick=()=>{if(replaying)endReplay();else if(phase==='intro')fly();else if(laps===3)finish();else launch()}
$('camera').onclick=()=>{if(cfg.mode){tour=!tour;reset();vel.setScalar(0);if(!tour&&walls.some(([x,y,z,w,h,d])=>Math.abs(P.x-x)<w&&Math.abs(P.z-z)<d&&Math.abs(P.y-y)<h))fly()}}
$('replay').onclick=()=>{back=[P.clone(),cam.quaternion.clone(),hit?.v.visible,debris.map(d=>d.visible)];if(hit)hit.v.visible=true;debris.forEach(d=>d.visible=false);replaying=true;rtime=record[0][0];resume()}
function endReplay(){replaying=false;if(hit)hit.v.visible=back[2];debris.forEach((d,i)=>d.visible=back[3][i]);P.copy(back[0]);cam.quaternion.copy(back[1]);pause()}
function replay(dt){rtime+=dt*.5;let i=record.findIndex(r=>r[0]>=rtime);if(i<0){endReplay();return}let b=record[i],a=record[Math.max(0,i-1)],k=(rtime-a[0])/(b[0]-a[0]||1);P.lerpVectors(a[1],b[1],k);cam.quaternion.slerpQuaternions(a[2],b[2],k)}
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat){if(replaying)endReplay();else if(paused&&!done)resume();else pause()}keys[e.code]=true};onkeyup=e=>keys[e.code]=false;onblur=()=>{if(replaying)endReplay();else pause()};document.onvisibilitychange=()=>{if(document.hidden)onblur()}
$('rec').onclick=()=>{try{
if(rec?.state==='recording'){rec.stop();txt('rec','REC');return}
chunks=[];rec=new MediaRecorder($('view').captureStream(30));rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{let a=$('download');a.hidden=false;a.href=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));a.download='Sahin.'+(rec.mimeType.includes('mp4')?'mp4':'webm');pause()};rec.start();txt('rec','■')
}catch{txt('rec','N/A')}}
function hud(){
let flight=phase==='flight'&&!replaying,fpv=replaying||flight||phase==='intro'&&age>=5.2
for(let k of ['cross','power','score','time','call'])$(k).hidden=!fpv||tour
for(let k of ['left','right'])$(k).hidden=!flight;$('tools').hidden=!flight&&phase!=='loss'||replaying;$('rec').hidden=!flight
$('camera').hidden=!cfg.mode||!flight;$('skip').hidden=flight;txt('skip',replaying?L('Tekrarı bitir','Exit replay'):L('Atla','Skip'))
txt('caption',replaying?'REPLAY  ×0.5':tour?L('Serbest kamera','Free camera'):phase==='loss'?L('SİNYAL KESİLDİ','SIGNAL LOST'):phase==='intro'&&age<5.2?(cfg.nation?'KARSIA ▲':'ARVEN ◆')+'  /  0'+(cfg.map+1):'')
let m=$('mark');m.hidden=cfg.mode||!flight||laps>=3
if(!m.hidden){let v=vehicles[laps].position.clone().add(new V(0,2.3,0)).project(cam),x=v.x,y=v.y
if(v.z>1){x=x>0?-2:2;y=0}
let r=Math.max(1,Math.abs(x)/.89,Math.abs(y)/.77);m.style.left=50+50*x/r+'%';m.style.top=50-50*y/r+'%';m.textContent=r>1?'➤':'◇';m.style.transform='translate(-50%,-50%) rotate('+(r>1?-Math.atan2(y,x*cam.aspect):0)+'rad)'}
txt('power','▰ '+(cfg.mode?'∞':Math.ceil(100-elapsed/1.8)+'%'));txt('score','▂▄▆ '+(cfg.mode?score+' XP':laps+'/3'));txt('time',[Math.floor(elapsed/60),Math.floor(elapsed%60)].map(n=>String(n).padStart(2,'0')).join(':'))
if(fpv&&!tour){props(clock);if(cfg.weather===1)for(let i=1;i<38;i++){ctx.beginPath();ctx.arc((Math.sin(i*9)*.5+.5)*innerWidth,(i*89+clock*13)%innerHeight,i%6+2,0,5);ctx.strokeStyle='#ffffff61';ctx.stroke()}}
else ctx.clearRect(0,0,innerWidth,innerHeight)}
function frame(ms){
requestAnimationFrame(frame);if(paused)return
let raw=(ms-last)/1000;if(raw<.96/(cfg.fps?60:30))return;last=ms;let dt=Math.min(.12,raw)
if(cfg.auto){avg+=raw;if(++frames>=45){let old=res;res=clamp(res*(avg/frames>.046?.8:avg/frames<.023?1.09:1),.43,1);if(old!==res)resize();avg=frames=0}}
if(replaying)replay(dt);else step(dt);if(paused)return
atm(dt,replaying?rtime:clock)
if(gain){if(echoLevel)echoLevel.gain.value=(cfg.map<2&&P.y<14)?.33:.04;gain.gain.value=phase==='flight'?.046:phase==='intro'?clamp((age-6)*.02,0,.046):0;osc.frequency.value=135+vel.length()*5+Math.sin(clock*25)*3;ambient.gain.value=.027+vel.length()*.003+noise*.33+(phase==='intro'?.045*(1+Math.sin(age*3)):0)}
sky.position.copy(P);sky.position.y+=126

ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);shader.uniforms.t.value=ms/1000;shader.uniforms.hit.value=noise;shader.uniforms.bw.value=cfg.mono;shader.uniforms.speed.value=vel.length()/19;ren.render(post,ortho);hud()}
$('go').onclick=()=>{if(started)return;started=true;modelRen.dispose();muted=!cfg.sound;sound();world();resize();$('menu').hidden=true;$('hud').hidden=false;$('hud').style.setProperty('--size',cfg.size+'vmin');$('hud').style.setProperty('--opacity',cfg.opacity/100);launch();last=performance.now();requestAnimationFrame(frame)}
T.DefaultLoadingManager.onLoad=()=>{$('go').disabled=false}
