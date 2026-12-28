import * as T from 'three'
const $=s=>document.getElementById(s),V=T.Vector3,scene=new T.Scene,cam=new T.PerspectiveCamera(72,1,.08,750),ren=new T.WebGLRenderer({canvas:$('view'),antialias:false}),P=cam.position
const loader=new T.TextureLoader,assets=[]
function tex(name,u=1,v=1){let t=loader.load(name+'.webp',()=>{},undefined,()=>{$('info').textContent='Doku yüklenemedi. Dosyaları kontrol et.'});t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t}
const skytex=tex('sky',4);skytex.wrapS=T.MirroredRepeatWrapping
const sky=new T.Mesh(new T.CylinderGeometry(340,340,410,96,1,true),new T.MeshBasicMaterial({map:skytex,side:T.BackSide,fog:false}));scene.add(sky);scene.background=new T.Color(0xd3d8dd);scene.fog=new T.FogExp2(0xc3c8ce,.0046)
scene.add(new T.HemisphereLight(0xfffaff,0xc2b8ac,1.75));let sun=new T.DirectionalLight(0xfff4e2,1.65);sun.position.set(-60,120,45);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-115,right:115,top:115,bottom:-115,near:1,far:320});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.08;scene.add(sun);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true
let seed=84;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry,pipe=new T.CylinderGeometry(.5,.5,1,16),dummy=new T.Object3D,batches={},walls=[]
function add(x,y,z,w,h,d,c,m='plain',g=cube,rx=0,ry=0,rz=0){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();(batches[m+g.id]??={m,g,a:[]}).a.push([dummy.matrix.clone(),new T.Color(c)])}
function solid(x,y,z,w,h,d,c,m,g,rx){add(x,y,z,w,h,d,c,m,g,rx);walls.push([x,y,z,w/2,g&&rx?w/2:h/2,g&&rx?h/2:d/2])}
const metal=0x554640,rust=0x815446,dark=0x393839,white=0xffffff,half=Math.PI/2
add(0,-.21,0,820,.4,820,0xaaa99c,'grass')
for(let x of [-56,0,56])add(x,0,0,17,.04,285,0xbbbbbd,'road')
for(let z of [-98,-42,14,70,126])add(0,.02,z,225,.04,14,0xbdbbb8,'road2')
for(let x of [-84,-28,28,84])for(let z of [-70,-14,42,98]){
let h=8+Math.floor(rnd()*8),w=30,d=36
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
for(let i=0;i<210;i++){let x=(rnd()-.5)*242,z=(rnd()-.5)*268;if(Math.abs(x)<10||Math.abs(z-14)<8)continue;solid(x,1.3,z,2.6,2.6,6,[0x845047,0x686e65,0x455769][i%3],'roof')}
for(let i=0;i<3800;i++){let x=(rnd()-.5)*240,z=(rnd()-.5)*260;if(Math.abs(x%56)<8||Math.abs((z-14)%56)<7)continue;for(let k=0;k<3;k++)add(x,.3,z,.065,.5+rnd(),.06,[0x7f7952,0x595e42,0x9e9169][i%3],'plain',cube,rnd(),k*2,rnd()-.5)}
let maps={wall:tex('0'),roof:tex('1',3,3),road:tex('2',1,17),road2:tex('2',16,1),grass:tex('3',60,60),steel:tex('1',1,2)}
for(let {m,g,a} of Object.values(batches)){let mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:maps[m]||null}),a.length);a.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});mesh.castShadow=!['road','road2','grass'].includes(m);mesh.receiveShadow=true;scene.add(mesh)}
const rt=new T.WebGLRenderTarget(1,1),post=new T.Scene,ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),shader=new T.ShaderMaterial({uniforms:{img:{value:rt.texture},t:{value:0},hit:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D img;uniform float t,hit;varying vec2 v;
float rand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.54);}
void main(){
vec2 q=v-.5;float r=dot(q,q);vec2 uv=.5+q*(.87+.31*r);
float line=rand(vec2(floor(v.y*380.),t));uv.x+=(line-.5)*(.001+hit*.04);
vec2 d=q*r*.009;vec3 c=vec3(texture2D(img,uv+d).r,texture2D(img,uv).g,texture2D(img,uv-d).b);
c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.22);
c=pow(max(c,vec3(0.)),vec3(.455))*1.13-.038;
c*=1.-.86*smoothstep(.27,.53,r);
c+=(rand(v+t)-.5)*(.045+hit*.55)+.009*sin(v.y*1900.)+.015*(line-.5);
gl_FragColor=vec4(c,1.);}`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
const ctx=$('props').getContext('2d')
function resize(){let w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,1.5,Math.sqrt(1500000/w/h));ren.setSize(w*k,h*k,false);rt.setSize(Math.floor(w*k),Math.floor(h*k));cam.aspect=w/h;cam.fov=w<h?95:70;cam.updateProjectionMatrix();ctx.canvas.width=w;ctx.canvas.height=h}
onresize=resize;resize()
function props(t){let w=innerWidth,h=innerHeight;ctx.clearRect(0,0,w,h)
for(let side of [1,-1]){ctx.save();ctx.translate(w*(side===1?.14:.86),h*.845);ctx.scale(side*Math.min(w/1350,h/740),Math.min(w/1350,h/740));ctx.filter='blur(2px)'
function rect(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
ctx.save();ctx.rotate(-.85);rect(-27,0,54,400,'#32313a');rect(-22,0,12,400,'#45444b');ctx.restore()
rect(-35,7,70,54,'#22212a');rect(-35,17,70,6,'#762e36');rect(-25,-1,50,12,'#373643');rect(-11,-13,22,16,'#aaaab3')
for(let i=0;i<15;i++){ctx.save();ctx.scale(1,.24);ctx.rotate(t*37+i*.16);rect(-226,-20,452,40,'rgba(200,201,214,.052)');ctx.restore()}ctx.restore()}}
const bot=new T.Group;scene.add(bot)
function part(x,y,z,w,h,d,c){let a=new T.Mesh(cube,new T.MeshStandardMaterial({color:c,emissive:c===0xff5500?c:0}));a.position.set(x,y,z);a.scale.set(w,h,d);bot.add(a)}
part(0,0,0,3,1.65,2,dark);part(0,.88,0,2.5,.3,1.8,metal);part(0,0,1,2,.4,.12,0xff5500)
for(let i of [-1,1])for(let j of [-1,1]){part(i*1.6,0,j,1,.9,1,metal);part(i*1.6,.5,j,.8,.1,.8,0xff5500);part(i*1.6,-.68,j,.35,.7,.35,dark)}
let audio,gain,osc,muted=false
function audioStart(){if(!window.AudioContext)return;if(!audio){audio=new AudioContext;gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);osc=audio.createOscillator();osc.type='triangle';osc.connect(gain);osc.start()}audio.resume()}
function boom(){if(!audio||muted)return;let b=audio.createBuffer(1,22050,44100),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.exp(-i/3800);let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=b;f.frequency.value=520;s.connect(f).connect(audio.destination);s.start()}
$('sound').onclick=()=>{$('sound').textContent=(muted=!muted)?'Ses kapalı':'Ses açık'}
const keys={},sticks=[{x:0,y:0},{x:0,y:0}]
function reset(){for(let k in keys)keys[k]=false;sticks.forEach(s=>{s.id=null;s.x=s.y=0;s.el.style.transform=''})}
;['left','right'].forEach((id,i)=>{let el=$(id),s=sticks[i];s.el=el.firstChild
function move(e){if(s.id!==e.pointerId)return;let b=el.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.width/2,r=b.width*.34,k=Math.max(r,Math.hypot(x,y));s.x=x/k;s.y=y/k;s.el.style.transform='translate('+s.x*r+'px,'+s.y*r+'px)'}
el.onpointerdown=e=>{s.id=e.pointerId;el.setPointerCapture(e.pointerId);move(e)};el.onpointermove=move;el.onlostpointercapture=e=>{if(s.id===e.pointerId){s.id=null;s.x=s.y=0;s.el.style.transform=''}}})
let playing=false,paused=false,mission=true,count,elapsed,yaw,bank,pitch,wait,noise,loss,success,vel=new V,goal=new V,front=new V
function spawn(){P.set(-11,17,94);yaw=-.21;bank=-.18;pitch=-.24;vel.set(0,0,0);bot.visible=mission;bot.position.set(...[[0,5,48],[18,22,1],[-6,13,-72]][count]);reset()}
function show(title,msg){playing=false;reset();if(gain)gain.gain.value=0;$('menu').hidden=false;$('menu').className='paused';$('hud').hidden=true;$('title').textContent=title;$('info').textContent=msg;$('go').textContent=paused?'Devam et':'Göreve başla';$('free').textContent=paused?'Başa dön':'Serbest uçuş'}
function start(mode){audioStart();if(!paused){mission=mode;count=elapsed=wait=noise=loss=0;spawn()}playing=true;paused=false;$('menu').hidden=true;$('hud').hidden=false;$('mark').hidden=!mission;last=performance.now()}
function pause(){if(playing){paused=true;show('Duraklatıldı',mission?'Devre dışı bırakılan robotlar • '+count+'/3':'Serbest uçuş')}}
$('pause').onclick=pause;$('go').onclick=()=>start(true);$('free').onclick=()=>{if(paused){paused=false;show('ŞAHİN FPV','Turuncu işaretli üç robota sırayla çarp.')}else start(false)}
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat){if(playing)pause();else if(paused)start()}keys[e.code]=true};onkeyup=e=>keys[e.code]=false;onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()}
const axis=(a,b,x)=>T.MathUtils.clamp((keys[a]?1:0)-(keys[b]?1:0)+x,-1,1)
function crash(ok){success=ok;wait=.73;noise=1;boom();if(!ok&&mission)loss+=5;$('flash').animate([{opacity:.95,background:ok?'#ffb14d':'#fff'},{opacity:0}],390)}
function step(dt,t){
elapsed+=dt;noise=Math.max(0,noise-dt*1.6)
if(wait>0){wait-=dt;if(wait<=0){if(success&&++count===3){show('Görev tamam', '3/3 robot  •  '+elapsed.toFixed(1)+' saniye');return}spawn()}return}
if(mission&&elapsed+loss>=180){show('Batarya bitti',count+'/3 robot  •  Çarpışma başına 5 saniye kaybettin.');return}
let a=axis('KeyD','KeyA',sticks[0].x),up=axis('KeyW','KeyS',-sticks[0].y),b=axis('ArrowRight','ArrowLeft',sticks[1].x),f=axis('ArrowUp','ArrowDown',-sticks[1].y)
yaw-=a*dt*1.65;bank+=((-a*.32-b*.28)-bank)*dt*4;pitch+=(-.14-f*.115+up*.105-pitch)*dt*4
goal.set(b*13,up*10,-f*22).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw);vel.lerp(goal,1-Math.exp(-dt*4));P.addScaledVector(vel,dt);P.clamp(new V(-117,.65,-145),new V(117,74,140))
bot.position.y+=.3*dt*Math.cos(t);bot.rotation.y=t*.6
if(mission&&P.distanceTo(bot.position)<2.65){crash(true);return}
for(let [x,y,z,w,h,d] of walls)if(Math.abs(P.x-x)<w+.24&&Math.abs(P.y-y)<h+.24&&Math.abs(P.z-z)<d+.24){crash(false);break}
}
let last=0
function frame(ms){
requestAnimationFrame(frame);if(!playing)return;let dt=Math.min(.08,(ms-last)/1000),t=ms/1000;last=ms
for(let n=Math.ceil(dt/.016),i=0;i<n&&playing;i++)step(dt/n,t)
if(!playing)return
if(gain){gain.gain.value=muted||wait>0?0:.047;osc.frequency.value=135+vel.length()*5+Math.sin(t*25)*3}
cam.rotation.set(pitch+.001*Math.cos(t*62),yaw,bank+.002*Math.sin(t*77),'YXZ');sky.position.copy(P);sky.position.y+=131
ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);shader.uniforms.t.value=t;shader.uniforms.hit.value=noise;ren.render(post,ortho);props(t)
let m=$('mark'),v=bot.position.clone().project(cam),x=v.x,y=v.y
if(v.z>1){x=x>0?-2:2;y=0}
let r=Math.max(1,Math.abs(x)/.89,Math.abs(y)/.77);m.style.left=50+50*x/r+'%';m.style.top=50-50*y/r+'%';m.textContent=r>1?'➤':'◇';m.style.transform='translate(-50%,-50%) rotate('+(r>1?-Math.atan2(y,x*cam.aspect):0)+'rad)'
$('power').textContent='▰ '+(mission?Math.max(0,Math.ceil(100-(elapsed+loss)/1.8))+'%':'∞')
$('score').textContent='▂▄▆ '+(mission?count+'/3':'');$('time').textContent=[Math.floor(elapsed/60),Math.floor(elapsed%60)].map(n=>String(n).padStart(2,'0')).join(':')
}
T.DefaultLoadingManager.onLoad=()=>{$('go').disabled=$('free').disabled=false;$('go').textContent='Göreve başla';requestAnimationFrame(frame)}
