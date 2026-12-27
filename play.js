;(()=>{
'use strict'
const $=id=>document.getElementById(id),C=$('game'),c=C.getContext('2d',{alpha:false}),view=$('view')
const {abs,min,max,round:r,floor:F,ceil,sin,cos,PI,sqrt,hypot}=Math
const W=640,H=360,S=window.stages,TAU=2*PI,clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,v)=>a+(b-a)*v
const txtfont='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
const mono='"DejaVu Sans Mono",Consolas,monospace'
const ink='#0c1229',navy='#172442',cream='#fffbea',gold='#ffcf34',lemon='#ffec83',ice='#88dfff',aqua='#64ffe3',coral='#ff6460',muted='#bfcee8'
const img=new Image();img.src=assets.atlas
const ranges=[[1,1,681,380],[685,1,681,380],[1,384,681,380],[685,384,681,380],[1,768,681,381],[685,768,681,381]]
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(r(x),r(y),r(w),r(h))}
function poly(pts,col){c.beginPath();for(const [x,y] of pts)c.lineTo(r(x),r(y));c.closePath();c.fillStyle=col;c.fill()}
function box(x,y,w,h,col,k=4){x=r(x);y=r(y);w=r(w);h=r(h);k=clamp(k,0,F(min(w,h)/2));rect(x+k,y,w-2*k,h,col);rect(x,y+k,w,h-2*k,col);if(k>=4){const q=F(k*.4);rect(x+q,y+k-q*1.5,w-2*q,h-2*k+3*q,col)}}
function pane(x,y,w,h,edge='#546e9a',col=navy,k=6){
 box(x,y+3,w,h,ink,k);box(x,y,w,h,ink,k);box(x+1.5,y+1.5,w-3,h-3,edge,k-1);box(x+3,y+3,w-6,h-6,col,k-2)
}
function text(str,x,y,size=14,col=cream,align='center',outline=0,font=txtfont,weight=900,maxw=700){
 c.save();c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
 const m=c.measureText(str),base=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(str,r(x),r(y+base),maxw)}
 c.fillStyle=col;c.fillText(str,r(x),r(y+base),maxw);c.restore()
}
function lengthOf(s,size){c.font='900 '+size+'px '+txtfont;return c.measureText(s).width}
function number(s,x,y,n,col=cream,align='center',outline=0){text(String(s),x,y,n,col,align,outline,mono)}
function glint(x,y,s=1,color=cream){rect(x-s/2,y-3*s,s,s*6,color);rect(x-3*s,y-s/2,s*6,s,color);rect(x-1.5*s,y-1.5*s,s*3,s*3,'#fffde8')}
function stamp(x,y,s,lit=true){
 const points=[];for(let i=0;i<10;i++)points.push([x+sin(PI*i/5)*s*(i%2?.52:1),y-cos(PI*i/5)*s*(i%2?.52:1)])
 poly(points.map(([a,b])=>[a,b+2]),'#542739');poly(points,lit?'#fd9a08':'#536590');poly(points.map(([a,b])=>[x+.74*(a-x),y-1+.74*(b-y)]),lit?lemon:'#233653')
}
window.binance=function(ctx,x,y,s,color='#f8c318'){
 ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);ctx.fillStyle=color
 function p(points){ctx.beginPath();for(let [u,v] of points)ctx.lineTo(u,v);ctx.closePath();ctx.fill()}
 for(let i=0;i<2;i++){p([[0,-50],[29.8,-20.2],[18.6,-9],[0,-27.6],[-18.6,-9],[-29.8,-20.2]]);ctx.rotate(PI)}
 for(let a of [-38.8,0,38.8])p([[a-11.2,0],[a,-11.2],[a+11.2,0],[a,11.2]])
 ctx.restore()
}
function logo(x,y){box(x,y+2,121,29,ink,5);box(x,y,121,29,ink,5);box(x+1,y+1,119,27,'#3e567a',4);box(x+2,y+2,117,25,'#0e1829',3);binance(c,x+17,y+14,20,'#ffc62b');text('BINANCE',x+74,y+14,17,gold,'center',0,'Arial, sans-serif',900)}
function coin(x,y,s,rot=1,big=false){
 c.save();c.translate(r(x),r(y));c.scale(s,s);const w=roundWidth(rot);function roundWidth(d){return max(2,r(abs(cos(d))*6))}
 box(-w-2,-8,w*2+4,17,'#73371e',3);box(-w-1,-7,w*2+2,15,'#ffab09',3);box(-w,-7,w*2,13,'#ffed4d',3)
 if(w>=4){box(-w+1,-5,2*w-2,10,'#e58108',2);box(-w+2,-4,2*w-4,9,'#ffc51b',2);rect(-1,-3,2,6,'#fff399')}
 rect(1-w,-6,Math.min(w,3),2,'#fffed7');rect(-w,-4,2,3,'#fffad9');c.restore()
}
function shield(x,y,s,lit=true){
 c.save();c.translate(r(x),r(y));c.scale(s,s)
 for(let [d,k] of [[1,ink],[.88,lit?'#ffb319':'#6c7a98'],[.72,lit?'#152445':'#223052']])poly([[-11*d,-8*d],[0,-12*d],[11*d,-8*d],[10*d,4*d],[6*d,9*d],[0,13*d],[-6*d,9*d],[-10*d,4*d]],k)
 if(lit)binance(c,0,0,12,gold)
 c.restore()
}
function flag(x,y,s,t,active=true){
 c.save();c.translate(r(x),r(y));c.scale(s,s)
 rect(-2,-66,5,66,'#39273a');rect(-1,-66,2,66,'#f2ae38')
 const b=r(sin(4*t)*2)
 for(let k=0;k<41;k++){
  const a=k*.15-4*t,h=r(k*.05*sin(a))
  rect(2+k,-64+h,1,29,ink);rect(2+k,-63+h,1,27,active?'#ffc025':'#a0b8da');rect(2+k,-61+h,1,23,active?(sin(a)<0?'#112443':'#1a315a'):'#405477')
 }
 binance(c,22,-49+b*.25,19,active?gold:'#afc5d9')
 box(-4,-71,9,9,ink,2);box(-3,-70,7,7,gold,2);rect(-2,-69,3,2,cream)
 rect(-4,-4,10,4,ink);rect(-3,-4,8,2,'#ffad23')
 c.restore()
}
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,rotated=false
function fit(){
 const w=innerWidth,h=innerHeight;rotated=w<h
 let scale=min(max(w,h)/W,min(w,h)/H)
 Object.assign(view.style,{width:(W*scale)+'px',height:(H*scale)+'px',transform:'translate(-50%,-50%)'+(rotated?' rotate(90deg)':'')})
}
window.addEventListener('resize',fit);fit()
const storageKey='binance-arcade-local-2'
let save={best:[],mute:false}
try{const a=JSON.parse(localStorage.getItem(storageKey));if(a&&Array.isArray(a.best))save={best:a.best.slice(0,6),mute:!!a.mute}}catch{}
const updateSave=()=>{try{localStorage.setItem(storageKey,JSON.stringify(save))}catch{}}
const unlocked=()=>{let i=0;while(i<6&&save.best[i])i++;return i}
let audio=null,master=null,theme=null,decoded={},missSound=null
function unlock(){
 if(!window.AudioContext&&!window.webkitAudioContext)return
 try{
 if(!audio){
  audio=new(window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination);master.gain.value=save.mute?0:.83
  for(const k of ['jump','coin','fail','bgm']){
   const bytes=Uint8Array.from(atob(assets[k].split(',')[1]),ch=>ch.charCodeAt(0))
   audio.decodeAudioData(bytes.buffer).then(a=>{decoded[k]=a;if(k==='bgm'||k==='fail')song()}).catch(()=>{})
  }
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function sound(k,vol=1){
 const clip=k==='knock'?'fail':k
 if(!audio||save.mute||!decoded[clip])return
 const node=audio.createBufferSource(),g=audio.createGain();node.buffer=decoded[clip];g.gain.value=vol;g.connect(master);node.connect(g)
 const [s,l]=({jump:[.23,.57],knock:[.28,.49],fail:[.29,2.66],coin:[.026,.65]})[k]
 if(k==='knock'){
  g.gain.setValueAtTime(vol,audio.currentTime+.30)
  g.gain.linearRampToValueAtTime(0,audio.currentTime+l)
 }
 const offset=k==='fail'?(world?.miss?.t||0):0
 node.start(0,s+offset,l-offset);return node
}
function song(){
 const falling=mode==='play'&&!!world?.miss
 if(missSound&&(!falling||save.mute)){try{missSound.stop()}catch{}missSound=null}
 if(falling&&!missSound&&!save.mute)missSound=sound('fail',.85)
 const want=mode==='play'&&!falling||mode==='quiz'||(mode==='act'&&!impacted)
 if(!want||save.mute||!decoded.bgm){
  if(theme){try{theme.src.stop()}catch{}theme=null}return
 }
 if(!theme){
  let src=audio.createBufferSource(),g=audio.createGain()
  src.buffer=decoded.bgm;src.loop=true;src.loopStart=.16;src.loopEnd=min(59.97,src.buffer.duration)
  src.connect(g);g.connect(master);src.start(0,.16+((world?.elapsed||0)%59.7));theme={src,g}
 }
 theme.g.gain.setTargetAtTime(mode==='quiz'?.15:.51,audio.currentTime,.04)
}
function mute(){unlock();save.mute=!save.mute;updateSave();if(master)master.gain.value=save.mute?0:.83;song()}
async function expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(view.webkitRequestFullscreen)view.webkitRequestFullscreen();else notify('请在浏览器横屏打开',2)}catch{notify('当前窗口暂不支持全屏',1.5)}fit()}
let world=null,lv=0,mode='home',time=0,age=0,prevTime=0,lag=0,shake=0,impacted=false,feedback='',bad=-1,wrongTimer=0,backMenu='home',picked=0,slot=0,focus=-1,nav='',toast='',toastEnd=0
let controls=[],lastTab='',mouse={x:-99,y:-99},mouseFocus=false,keys=new Set(),fingers=new Map(),push=0,pointerNext=0
const isdown=a=>Array.from(fingers.values()).includes(a)
const heldJump=()=>keys.has('Space')||keys.has('KeyW')||keys.has('ArrowUp')||isdown('jump')
const axis=()=>Number(keys.has('KeyD')||keys.has('ArrowRight')||isdown('right'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')||isdown('left'))
const oneof=(...m)=>m.includes(mode)
function notify(s,d=1.25){toast=s;toastEnd=time+d}
function state(name){
 mode=name;age=0;focus=-1;mouseFocus=false;controls=[];lastTab='';fingers.clear();push=0;toastEnd=0
 if(mode!=='play')keys.clear()
 $('live').textContent=({home:'币安大盗，一币难求',map:'选择关卡',pause:'游戏暂停',help:'玩法说明',play:S[lv].title,quiz:S[lv].question,act:'回答正确，防守成功',result:(lv===5&&!world?.practice?'六关全胜':'防守成功')+'，阿偷还剩 '+(5-lv)+' 条命',end:'六关全胜'})[mode]||''
 song()
}
let demo=null
function startDemo(){
 if(mode!=='pause')return
 demo={original:world,idx:0,shake,hold:0}
 begin(lv)
}
function stopDemo(){
 if(!demo)return
 world=demo.original;shake=demo.shake;demo=null;state('pause')
}
function playDemo(dt){
 if(demo.hold>0){
  demo.hold-=dt
  if(demo.hold<=0)stopDemo()
  return
 }
 if(demo.idx%18===0){
  let key=starRoutes[lv][demo.idx/18]
  if(!key){stopDemo();return}
  if(key==='s')keys.delete('ArrowRight');else keys.add('ArrowRight')
  if(key==='j'){keys.add('Space');push=.143}
  if(key==='r'||key==='s')keys.delete('Space')
 }
 demo.idx++
 runGame(dt)
}
function pause(){if(demo)stopDemo();else if(mode==='play')state('pause');else if(mode==='pause')state('play')}
function openMap(){picked=Math.min(5,unlocked());state('map')}
function help(){backMenu=mode;state('help')}
function home(){state('home')}
function begin(i=0){
 lv=i;const L=S[i],w=world={practice:i>unlocked(),hero:null,miss:null,iris:0,elapsed:0,cam:0,bank:0,stars:0,resets:0,checkpoint:0,blocks:[],coins:[],mobs:[],sparks:[],platforms:[],trims:[],stomps:0,mistakes:0,chain:0}
 let xx=0
 L.road.forEach(([width,y,space,bits],k)=>{
  xx+=space
  let moving=/[HV]/.test(bits),kind=moving?'moving':bits.includes('T')?'float':'ground'
  const a={id:k,base:xx,top:y,x:xx,y,w:width,h:kind==='ground'?(lv===0?330:374)-y:20,kind,bits,oldX:xx,oldY:y,dt:0,gone:false,hot:0}
  w.platforms.push(a)
  const mid=xx+width*.5
  function trim(x,what){w.trims.push({x,y,what,k})}
  if(bits.includes('Z')){w.end=xx+width-106;w.goalY=y;w.width=xx+width;trim(xx+48,'arrow');if(lv!==4)trim(xx+width-18,'lamp');return}
  if(!k){trim(xx+13,'pines');trim(xx+214,'arrow');trim(xx+width-31,'fence')}
  else if(bits.includes('C')){trim(xx+width-35,'arrow')}
  else if(width>=150&&!moving&&!/[LPKRD]/.test(bits)){
   if(lv!==2&&k%3===0)trim(xx+25,'pines');else if(k%2===0)trim(xx+width-17,'lamp');else trim(xx+28,'fence')
  }
  if(bits.includes('!'))w.blocks.push({x:mid+(!k?34:0),y:y-92,used:false,boing:0})
  if(bits.includes('M')||bits.includes('F')||bits.includes('S')){
   const type=bits.includes('F')?'fly':bits.includes('S')?'spike':'mob'
   w.mobs.push({a,type,x:mid,y:y-13,half:width*.5-28,id:k,dead:false})
  }
  if(bits.includes('~'))w.mobs.push({a,type:'fish',id:k,x:xx-space/2,y:344,dead:false})
  if(k>0){
   let b=w.platforms[k-1]
   for(let j=0;j<3;j++){let u=(j+1)/4;w.coins.push({x:xx-space-19+u*(space+38),y:lerp(b.top,y,u)-27-38*sin(PI*u),take:false})}
  }else for(let j=0;j<3;j++)w.coins.push({x:114+j*23,y:y-24,take:false})
  if(L.stars.includes(k)){
   w.coins.push({x:mid,y:y-99,rare:true,take:false})
   if(width>105)w.platformsExtra=(w.platformsExtra||[]).concat({x:mid-37,y:y-65,w:74,h:18,kind:'float',bits:'',id:k+90,base:mid-37,top:y-65})
  }else if(!moving&&!/[ZMC!LSFPT]/.test(bits)&&k)w.coins.push({x:mid,y:y-25,take:false})
  xx+=width
 })
 w.floors=w.platforms.concat(w.platformsExtra||[])
 missions.init(w,lv)
 spawn(0)
 w.hint=2.5;w.cam=0;shake=0;impacted=false;state('play')
}
function spawn(i){
 const w=world,a=w.platforms[i];w.hero={x:a.x+(i?44:74),y:a.y,vx:0,vy:0,face:1,platform:a,air:1,grace:.1,immune:i?1.4:.6,land:0,hit:0,steps:0,barrier:false,airTime:0}
 w.cam=clamp(w.hero.x-175,0,w.width-W)
 missions.reset(w)
 if(lv===5)rush.reset(w)
 if(lv===4)w.boss=null
}
function burst(x,y,color=gold,count=9,v=89){
 for(let i=0;i<count;i++){let a=i*TAU/count+time,u=(.48+.52*Math.random())*v
 world.sparks.push({x,y,vx:u*cos(a),vy:u*sin(a)-v*.45,col:i%3===1?cream:color,l:.32+Math.random()*.24})}
}
function popup(x,y,s,col=lemon){world.sparks.push({x,y,vx:0,vy:-32,col,l:.85,txt:s})}
function respawn(){
 const w=world
 const cost=min(w.bank,2)
 w.resets++;w.bank-=cost;w.chain=0
 spawn(w.checkpoint);w.hero.immune=1.7;w.sparks=[];burst(w.hero.x,w.hero.y-12,ice)
 notify('回到旗帜'+(cost?'  ·  金币 −'+cost:''),1.3)
}
function beginFall(w,p){
 // Keep the rebound over the gap even if the runner slipped under a ledge.
 // Pick a visible target in screen space, including gaps next to moving platforms.
 let landing=p.x,distance=Infinity
 for(let k=1;k<w.platforms.length;k++){
  const a=w.platforms[k-1],b=w.platforms[k],mid=(a.x+a.w+b.x)/2
  if(abs(p.x-mid)<distance){distance=abs(p.x-mid);landing=mid}
 }
 const target=clamp(clamp(landing,p.x-62,p.x+62),w.cam+79,w.cam+W-79)
 w.miss={x:p.x,landing:target,t:0,stage:lv}
 w.sparks=[];p.barrier=false;p.y=fallFx.surface;p.vx=0;p.vy=0;p.immune=0;p.platform=null
 shake=.13;push=0;toastEnd=0
 $('live').textContent=fallFx.captions[lv]+'，返回最近的旗帜'
 song()
}
function hurt(sign){
 const p=world.hero;if(p.immune>0||p.hit>0)return
 p.immune=1.35;shake=.20;burst(p.x,p.y-12,coral);world.chain=0
 if(p.barrier){p.barrier=false;popup(p.x,p.y-40,'护盾抵挡',aqua);return}
 sound('knock',.33)
 const cost=min(world.bank,3)
 world.bank-=cost;world.resets++;p.hit=.29;p.vx=sign*89;p.vy=-200;p.platform=null;p.grace=0;p.air=1
 popup(p.x,p.y-46,cost?'−'+cost:'哎呀！',coral)
}
function getCoin(x,y,rare=false,n=1){
 let w=world;if(rare){w.stars++;popup(x,y-16,'徽章 '+w.stars+'/3',aqua)}else w.bank+=n
 burst(x,y,rare?aqua:gold,rare?17:7)
 if(time>pointerNext||rare){sound('coin',rare?.67:.39);pointerNext=time+.059}
}
function updateMobs(w,dt){
 for(let o of w.mobs){
  if(o.dead)continue
  const a=o.a,m=a.x+a.w/2,t=w.elapsed
  if(o.type==='spike'){o.x=m;o.y=a.y-9}
  if(o.type==='mob'){o.x=m+sin(t*1.75+o.id)*o.half;o.y=a.y-12}
  if(o.type==='fly'){o.x=m+sin(t*1.67+o.id)*o.half;o.y=a.y-70+sin(t*3+o.id)*14}
  if(o.type==='fish')o.y=353-150*max(0,sin(t*2+o.id))
 }
}
function updateFloor(w,dt){
 for(let a of w.floors){
  a.oldX=a.x;a.oldY=a.y
  const u=w.elapsed+a.id*.9
  if(a.bits.includes('H'))a.x=a.base+sin(u*1.78)*38
  if(a.bits.includes('V'))a.y=a.top+sin(u*1.95)*35
  if(a.bits.includes('T')&&a.dt>0){a.dt+=dt;a.gone=a.dt>.68;if(a.dt>=2.28){a.dt=0;a.gone=false}}
  let f=(u%2.48)
  a.warn=f>.91&&f<1.56
  a.hot=f<1.56?0:f<1.71?(f-1.56)/.15:f<2.10?1:clamp(1-(f-2.10)/.30,0,1)
 }
}
const fx={hurt,burst,popup,sound,notify}
const ui={text,box,rect,poly,pane,number,glint,bubble,shield,coin,flag}
function runGame(dt){
 const w=world,p=w.hero
 if(w.miss){
  w.miss.t+=dt;push=0;shake=max(0,shake-dt)
  if(w.miss.t>=fallFx.duration){
   w.miss=null;w.iris=.28;respawn();song()
  }
  return
 }
 w.iris=max(0,(w.iris||0)-dt)
 w.elapsed+=dt
 shake=Math.max(shake-dt,0);p.immune=max(0,p.immune-dt);p.hit=max(0,p.hit-dt);p.land=max(0,p.land-dt)
 updateFloor(w,dt);updateMobs(w,dt)
 if(p.platform){let a=p.platform;p.x+=a.x-a.oldX;p.y+=a.y-a.oldY;if(a.gone)p.platform=null}
 if(p.platform)p.grace=.096;else p.grace=max(0,p.grace-dt)
 let move=axis()
 if(missions.input(w,p,push,fx)){move=0;push=0}
 if(['paint','scan','reject'].includes(w.boss?.phase)){move=0;push=0}
 const speed=lv===5?rush.speed(w,p,dt,move,push):move*192
 if(p.hit<=0){
  if(move&&lv!==5)p.face=move
  let accel=move?((move*p.vx<0?1750:1240)):(lv===3&&p.platform?395:p.platform?1410:825)
  p.vx+=clamp(speed-p.vx,-accel*dt,accel*dt)
 }
 if(push>0&&p.hit<=0&&(p.grace>0||p.air>0)){
  const dbl=p.grace<=0
  if(dbl){p.air--;burst(p.x,p.y-3,ice,10,72)}
  p.vy=dbl?-350:-410;p.platform=null;p.grace=0;p.airTime=0;p.land=0;push=0
  sound('jump',dbl?.33:.42)
 }
 push-=dt
 p.airTime+=dt
 let prev=p.y
 p.x=clamp(p.x+p.vx*dt,13,w.end-46);p.steps+=abs(p.vx)*dt
 p.vy=min(535,p.vy+((p.vy<0&&p.airTime>.085&&!heldJump())?1570:942)*dt)
 p.y+=p.vy*dt
 if(p.y<49){p.vy=max(0,p.vy);p.y=49}
 let ground=null
 for(const a of w.floors){
  if(a.gone||p.x+9<a.x||p.x-9>a.x+a.w||(lv===5&&!rush.safe(w,a,p.x)))continue
  if(prev<=a.y+1.3&&p.y>=a.y-.02&&p.vy>=0&&(!ground||ground.y>a.y))ground=a
 }
 if(ground){
  if(!p.platform&&p.vy>135){p.land=.078;burst(p.x,p.y,cream,4,42)}
  p.platform=ground;p.vy=0;p.y=ground.y;p.air=1;w.chain=0
  if(ground.bits.includes('T')&&!ground.dt)ground.dt=.01
  if(ground.bits.includes('B')&&abs(p.x-ground.x-ground.w*.5)<19){
   p.vy=-495;p.platform=null;p.grace=0;p.airTime=-.5;burst(p.x,p.y,aqua);sound('jump',.46);ground.boing=w.elapsed
  }
 }else p.platform=null
 for(let a of w.platforms){
  if(a.bits.includes('C')&&a.id>w.checkpoint&&p.x>a.x+16&&p.y<=a.y+1){
   w.checkpoint=a.id;burst(a.x+28,a.y-40,lemon,16);notify('已到检查点',1.15);sound('coin',.34)
  }
  if(abs(a.x+a.w/2-p.x)>22)continue
  if(a.bits.includes('P')&&a.hot>0&&p.y-28<a.y-(a.y-86)*(1-a.hot)&&p.y>a.y-(a.y-86)*(1-a.hot)-31)hurt(p.x<a.x+a.w/2?-1:1)
  if(a.bits.includes('L')&&p.y<=a.y+18&&p.y>=a.y-14-49*a.hot)hurt(p.x<a.x+a.w/2?-1:1)
 }
 for(let b of w.blocks){
  b.boing=max(0,b.boing-dt)
  if(!b.used&&abs(p.x-b.x)<20&&p.vy<0&&prev-30>=b.y+9&&p.y-30<=b.y+12){
   b.used=true;b.boing=.26;p.vy=48;p.y=b.y+43;p.barrier=true;getCoin(b.x,b.y,false,5);popup(b.x,b.y-22,'护盾  +5',aqua)
  }
 }
 for(let a of w.coins){
  if(!a.take&&abs(p.x-a.x)<19&&abs(p.y-17-a.y)<26){a.take=true;getCoin(a.x,a.y,a.rare)}
 }
 for(let o of w.mobs){
  if(o.dead||abs(p.x-o.x)>23||p.y<o.y-12||p.y-29>o.y+10)continue
  if(o.type!=='spike'&&p.vy>30&&prev<=o.y+1){
   o.dead=true;p.vy=-314;p.airTime=0;p.air=1;p.platform=null;w.chain++;w.stomps++
   getCoin(o.x,o.y,false,2*w.chain);popup(o.x,o.y-22,'+'+(2*w.chain))
  }else hurt(p.x<o.x?-1:1)
 }
 if(p.y>=fallFx.surface&&p.vy>0){beginFall(w,p);return}
 missions.step(w,p,dt,move,fx)
 if(lv===4)arena.step(w,p,dt,fx)
 const goal=w.boss&&!w.boss.done?w.width-W:clamp(p.x-184,0,w.width-W)
 w.cam=clamp(lerp(w.cam,goal,1-Math.exp(-dt*9)),0,w.width-W)
 if(p.x>=w.end-50&&p.platform&&p.y===w.goalY&&(!w.mission||w.mission.n===3)&&(lv!==4||w.boss?.done)){
  p.x=w.end-50;p.vx=0;p.face=1;bad=-1;wrongTimer=0
  if(demo){demo.hold=1.35;keys.clear();return}
  state('quiz')
 }
}
function answer(n){
 if(mode!=='quiz'||age<.15||wrongTimer>0)return
 if(n!==S[lv].ok){bad=n;wrongTimer=.48;world.mistakes++;$('live').textContent='再选一次。'+S[lv].nudge;return}
 bad=-1;impacted=false;state('act');sound('coin',.62)
}
function commit(){
 if(world.practice){state('result');sound('coin',.74);return}
 const w=world,L=S[lv]
 const grade=1+Number(w.stars===3)+Number(w.resets===0&&w.mistakes===0),old=save.best[lv]||{}
 save.best[lv]={stars:max(old.stars||0,w.stars),grade:max(old.grade||0,grade),time:min(old.time||1e6,w.elapsed),bank:max(old.bank||0,w.bank),flawless:!!old.flawless||(!w.mistakes&&!w.resets)}
 updateSave();state('result');sound('coin',.74)
}
function advance(){if(world.practice)openMap();else if(lv===5)state('end');else begin(lv+1)}
function tick(dt){
 time+=dt;age+=dt
 if(mode==='play'){if(demo)playDemo(dt);else runGame(dt)}
 else if(mode==='quiz')wrongTimer=Math.max(0,wrongTimer-dt)
 else if(mode==='act'){
  const hit=[.61,.34,.37,.38,.31,.40][lv]*1.64
  if(!impacted&&age>=hit){impacted=true;song();sound('knock',.34);shake=.19;burst(world.end-50,world.goalY-17,coral,22)}
  shake=max(0,shake-dt)
  if(age>hit+.69)commit()
 }
 if(world&&oneof('play','act')){
  world.sparks=world.sparks.filter(a=>{a.l-=dt;a.x+=dt*a.vx;a.y+=dt*a.vy;if(!a.txt)a.vy+=dt*280;return a.l>0})
 }
}
// Scene drawing. World objects never share screen coordinates with the menu input layer.
function sky(i,cam,dim=0,absolute=false){
 if(!img.naturalWidth){rect(0,0,W,H,navy);return}
 const [sx,sy,sw,sh]=ranges[i],mw=absolute?W:708,mh=absolute?H:399
 let start=absolute?0:-r((cam*.119)%(2*mw))
 for(let j=0;j<3;j++){
  const x=start+j*mw;if(x>W||x+mw<0)continue
  c.save();c.translate(x+(j%2?mw:0),0);if(j%2)c.scale(-1,1)
  c.drawImage(img,sx,sy,sw,sh,0,absolute?0:-27,mw,mh);c.restore()
 }
 if(i===0){
  for(let a=0;a<74;a++){
   let x=(a*241+F(a/4)*68-(cam*.35)%700+700+sin(time*.8+a)*4)%700-20,y=279+(a*23)%82
   c.globalAlpha=.4+.32*sin(a*4+time*2.5);rect(x,y,a%3===1?12:5,1,'#a0f5fa')
   if(a%9===0&&cos(a*2+time*3)>.2)glint(x,y,1)
  }c.globalAlpha=1
 }
 if(!absolute)rect(0,0,W,H,['#e9f4ff18','#e5e8ff30','#10163733','#b1e1fe26','#42154f21','#12164125'][i])
 if(dim>0){c.globalAlpha=dim;rect(0,0,W,H,'#08132d');c.globalAlpha=1}
}
function weather(i,cam,count){
 const ember=i===2||i===4
 for(let j=0;j<count;j++){
  let v=1+(j%3)*.46,x=((j*719.1+2500+time*7*v-(cam*.24*v)%683+6*sin(j+time*.8))%683)-19
  let y=(j*71.7+time*14*v)%373-6;if(ember)y=360-y
  c.globalAlpha=.37+.31*sin(j+time*2);rect(x,y,v,v,ember?'#ffd56b':cream)
 }c.globalAlpha=1
}
function prize(x,y,used,t){
 let h=used?'#6377a4':'#ffae09'
 box(x-14,y-14,28,29,ink,3);box(x-12,y-12,24,25,used?'#9cb2d3':lemon,2);rect(x-12,y+8,24,4,used?'#354773':'#c96007')
 rect(x-10,y-9,20,18,h)
 for(let j of [-1,1])for(let k of [-1,1])rect(x+9*j-1,y+9*k-1,2,2,ink)
 if(used)rect(x-6,y-1,12,3,'#384968')
 else{binance(c,x,y,14,'#411c0b');if(sin(t*4)>.55)glint(x+10,y-11,1)}
}
function machine(a,x,t){
 const u=x+a.w/2,y=a.y
 if(a.bits.includes('P')){
  const z=86+(y-86)*a.hot
  rect(u-12,0,24,z-13,ink);rect(u-9,0,18,z-13,'#848fa7');rect(u-6,0,5,z-13,'#f1f1ed')
  box(u-23,z-31,46,31,ink,4);rect(u-20,z-28,40,24,'#dd7211');rect(u-18,z-22,36,16,'#ffd236')
  for(let i=-16;i<=16;i+=10)poly([[u+i,z-21],[u+i+5,z-21],[u+i,z-8],[u+i-5,z-8]],ink)
  for(let i=-9;i<=9;i+=9)rect(u+i-2,z-27,4,4,a.warn||a.hot>.2?'#ff132e':'#28f9cb')
  if(a.warn)text('!',u,y-36,19,coral,'center',3,mono)
 }
 if(a.bits.includes('L')){
  rect(u-11,y-17,22,17,ink);rect(u-9,y-15,18,14,'#a04f42');rect(u-13,y-20,26,8,ink);rect(u-11,y-19,22,5,'#f3b990')
  if(a.warn)for(let i=0;i<3;i++)rect(u-8+i*7,y-26-(i*17+t*40)%12,3,4,'#ff4044')
  if(a.hot>.04)for(let i=-1;i<=1;i++){
   let v=(44-abs(i)*12+sin(t*25+i)*5)*a.hot
   for(let k=0;k<3;k++){let dx=u+i*6,l=y-18,h=v*(1-.24*k),d=8-k*2;poly([[dx-d,l],[dx-d,l-h*.5],[dx-2,l-h*.68],[dx+2,l-h],[dx+d,l-h*.28],[dx+d,l]],['#d4332d','#ff9616','#ffff82'][k])}
  }
 }
 if(a.bits.includes('B')){
  let j=(a.boing&&t-a.boing<.22)?5:0
  box(u-15,y-10-j,30,12+j,ink,2);rect(u-12,y-8-j,24,7+j,'#0f7180');rect(u-12,y-10-j,24,3,aqua)
  for(let k=0;k<2;k++)poly([[u-7,y-9-j-k*5],[u,y-15-j-k*5],[u+7,y-9-j-k*5]],cream)
 }
 if(a.bits.includes('C'))flag(x+23,y,1,t,world.checkpoint>=a.id)
}
function drawScene(){
 const w=world,t=w.elapsed,p=w.hero,cam=r(w.cam),hit=mode==='act'
 const ph=hit?clamp(age/1.64,0,1):-1,impact=[.61,.34,.37,.38,.31,.40][lv],recoil=ph-impact
 c.save()
 if(shake>0)c.translate(r(sin(time*141)*3*shake/.2),r(sin(time*100)*2*shake/.2))
 sky(lv,cam)
 for(let a of w.trims){if(lv===5&&a.k<w.platforms.length-1)continue;if(a.x-cam<-60||a.x-cam>707)continue;drawTrim(c,lv,a.x-cam,a.y,a.what,t,a.k)}
 if(lv!==5||w.rush.front<46)flag(46-cam,w.platforms[0].y,.88,time)
 for(const a of w.floors){
  let x=r(a.x)-cam,y=r(a.y)
  if(x+a.w<-48||x>700)continue
  if(lv===5){
   if(a.id<90){rush.draw(c,w,a,cam,t,ui);continue}
   if(!rush.safe(w,a,a.x+a.w/2))continue
  }
  if(a.kind==='moving'){
   c.globalAlpha=.55
   for(let z=-4;z<=4;z++){rect(a.base+a.w/2+(a.bits==='H'?z*10:0)-cam,a.top+(a.bits==='V'?z*9:0),3,3,cream)}
   c.globalAlpha=1
  }
  if(a.bits.includes('T')&&a.dt>0)c.globalAlpha=a.gone?.15:(sin(t*44)>.1?.45:1)
  drawTile(c,lv,x,y,a.w,a.h,a.kind,t,a.id);c.globalAlpha=1
  if(a.bits.includes('T')){for(let i=0;i<4;i++)rect(x+8+10*i,y+7,7,3,a.dt<.17*(4-i)?'#86f7ff':'#34456a')}
  machine(a,x,t)
 }
 if(lv===0){for(let x=0;x<665;x+=18){c.globalAlpha=.32+.2*sin(x+t*3);rect(x,330+sin(x+t*4)*1.3,13,2,'#b3f3ff')}c.globalAlpha=1}
 for(const b of w.blocks)if(abs(b.x-cam-320)<354)prize(b.x-cam,b.y-(b.boing>0?8*sin(b.boing/.26*PI):0),b.used,time)
 for(const a of w.coins){
  if(a.take||(lv===5&&a.x<w.rush.front-12)||a.x-cam<-30||a.x-cam>680)continue
  let x=a.x-cam,y=a.y+r(2*sin(time*4+a.x*.095))
  if(a.rare){
   for(let j=0;j<4;j++)glint(x+cos(time*2+1.57*j)*19,y+sin(time*2+1.57*j)*17,.8,aqua)
   shield(x,y,1.25)
  }else coin(x,y,1,time*3.9+a.x*.009)
 }
 for(const o of w.mobs)if(!o.dead&&abs(o.x-cam-320)<353)drawObstacle(c,lv,o.x-cam,o.y,t,o.type)
 const gx=w.end-cam,gy=w.goalY
 missions.draw(c,w,cam,t,ui)
 if(lv===4&&!hit&&mode!=='quiz')arena.draw(c,w,cam,t,ui)
 else if(gx<750&&!hit)drawGate(c,lv,gx,gy,time,-1)
 if(w.miss){
  c.save()
  c.globalAlpha=.26*clamp(w.miss.t/.09,0,1)
  rect(0,0,W,H,ink)
  c.restore()
 }
 let px=r(p.x)-cam,py=r(p.y),pose='idle'
 if(hit&&recoil>=0){
  pose=recoil>.32?'out':'hit'
  const u=clamp(recoil/.34,0,1)
  px-=r(93*u);py-=r(4*56*u*(1-u))
  if(lv===2&&recoil<.21){px+=r(93*u);py+=r(4*56*u*(1-u))}
 }else if(p.hit>0)pose='hit'
 else if(!p.platform)pose=p.vy<0?'jump':'fall'
 else if(p.land>0)pose='land'
 else if(abs(p.vx)>4)pose=lv!==5&&axis()*p.vx<0?'skid':'run'
 if(p.platform)box(px-13,p.y-2,26,4,'#15204488',2)
 if(p.barrier){c.strokeStyle=aqua;c.lineWidth=2;c.beginPath();c.arc(px,py-18,25+sin(t*5),0,TAU);c.stroke()}
 if(p.immune>0&&p.hit<=0&&w.resets>0&&F(t*13)%2===1)c.globalAlpha=.5
 c.save()
 if(hit&&recoil>=0&&lv===2&&recoil<.21){c.translate(0,py*.71);c.scale(1,.29)}
 if(w.miss)fallFx.draw(c,w.miss,cam,p.face,min(2,w.bank),coin)
 else {
  const m=w.mission
  const style={turn:m?.turn||0,call:m?.phase==='call',hidden:!!m?.hidden,paint:w.boss?.paint||0}
  drawDressed(c,hit&&recoil>=0?0:lv,px,py,1,pose,pose==='run'?F(p.steps/7.7):F(time*24),p.face,style)
 }
 c.restore();c.globalAlpha=1
 if(p.hit>0&&!w.miss&&mode==='play')fallFx.stun(c,px,py,p.hit)
 if(hit)drawGate(c,lv,gx,gy,time,ph)
 for(let a of w.sparks){
  c.globalAlpha=min(a.l*5,1)
  if(a.txt)text(a.txt,a.x-cam,a.y,14,a.col,'center',3)
  else rect(a.x-cam,a.y,3,3,a.col)
 }c.globalAlpha=1;weather(lv,cam,54)
 if(w.miss&&w.miss.t>.23&&w.miss.t<1.99&&mode==='play'){
  bubble(clamp(w.miss.landing-cam,86,554),103,fallFx.captions[lv])
 }
 if(w.elapsed<3.45&&w.hero.x<176&&w.hero.platform&&mode==='play'&&!demo)bubble(w.hero.x-cam+23,w.hero.y-(lv===1?84:67),w.resets?'刚才那段，能剪掉吗？':S[lv].line)
 if(lv!==4&&!hit&&!w.miss&&gx<515&&mode==='play')bubble(gx-14,gy-125,S[lv].trap)
 if(hit){
  pane(186,58,268,38,aqua,'#073e3b',6)
  check(210,77,aqua)
  text('回答正确，防守成功！',332,77,19,cream)
  bubble(gx-61,gy-112,S[lv].quip)
 }
 c.restore()
 if(w.miss&&w.miss.t>2.10){
  fallFx.iris(c,w.miss.landing-cam,fallFx.surface,1-(w.miss.t-2.1)/.39)
 }else if(w.iris>0)fallFx.iris(c,px,py-19,1-w.iris/.28)
}
function check(x,y,color){
 for(let i=0;i<5;i++)rect(x-8+i*1.5,y-2+i*1.5,4,4,color)
 for(let i=0;i<8;i++)rect(x-2+i*1.5,y+4-i*1.5,4,4,color)
}
function bubble(x,y,str){
 let wd=min(280,lengthOf(str,13)+19),X=clamp(x-wd/2,9,630-wd)
 pane(X,y-27,wd,26,'#fff3dc',ink,4);poly([[x-7,y-1],[x-2,y+6],[x+1,y-1]],ink);text(str,X+wd/2,y-14,13,cream,'center',0,txtfont,900,wd-11)
}
function normalHUD(){
 const w=world
 logo(11,10)
 box(13,44,110,23,ink,4);drawThief(c,26,64,.52,'idle',0);text('阿偷',56,55,13,cream);number('× '+(6-lv),96,55,15,cream)
 pane(144,10,82,28,'#597aba',ink,4);coin(157,24,.91,.25);number(String(w.bank).padStart(3,'0'),194,24,16,lemon)
 const L=S[lv]
 pane(240,9,158,30,'#708bb7',ink,5);box(244,13,38,22,gold,3);number('0'+(lv+1),263,24,15,ink)
 text(L.title,339,24,15,cream)
 const fraction=clamp((w.hero.x-70)/(w.end-120),0,1)
 box(241,44,156,6,ink,2);rect(243,46,152*fraction,2,gold);rect(241+152*fraction,44,4,6,'#fff7d4')
 for(let i=0;i<3;i++)shield(420+i*23,24,.89,i<w.stars)
 pane(485,10,65,28,'#536992',ink,4);number(clock(w.elapsed),517,24,15)
 if(mode==='play'){
  missions.hud(c,w,r(w.cam),w.elapsed,ui)
  if(lv===5)rush.hud(c,w,ui)
  if(w.practice&&!demo){box(128,44,61,17,ink,3);text('自由试玩',158,52,11,lemon)}
  iconButton(560,8,'sound',mute)
  iconButton(598,8,'pause',pause)
  if(demo){
   box(11,306,141,34,ink,5)
   text(demo.hold?'示范完成':'满星路线示范',81,323,15,lemon)
   const jt=demo.idx>0?Math.floor((demo.idx-1)/18):-1
   const step=starRoutes[lv][jt]
   let action=demo.hold?'返回原进度':step==='s'?'松开方向键':step==='j'?(w.hero.air?'跳跃':'二段跳'):step==='u'?'按住跳跃':'向右跑'
   if(w.mission?.phase==='call')action=step==='j'?'按跳跃挂断':'等指针进绿区'
   if(w.mission?.phase==='scan')action='松开方向键'
   if(w.boss&&!w.boss.done&&['paint','scan','reject'].includes(w.boss.phase))action='注意机甲扫描'
   ribbonText(action,325)
   btn('stop','结束示范',518,305,109,34,stopDemo,true,14)
   return
  }
  if(touch){
   pad(15,292,'left');pad(79,292,'right');pad(565,288,'jump')
  }
  if(!w.miss&&w.elapsed<4.8&&w.hero.x<(lv?335:206)){
   const label=lv===0?(touch?'按住方向移动，连按两次跳跃':'← → 移动    空格跳跃    再按可二段跳'):S[lv].hazard
   ribbonText(label,325)
  }
 }
}
function clock(t){let s=F(t);return String(F(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function ribbonText(s,y){
 let w=min(386,lengthOf(s,13)+29);box(320-w/2,y-14,w,28,'#0b142bee',5)
 text(s,320,y,13,cream,'center',0,txtfont,800,w-12)
}
function hitArea(id,label,x,y,w,h,fn,shortcut){
 let opt={id,label,x,y,w,h,fn,shortcut}
 controls.push(opt)
 return mouseFocus?inside(opt,mouse):focus===controls.length-1
}
function inside(o,q){return q.x>=o.x&&q.y>=o.y&&q.x<o.x+o.w&&q.y<o.y+o.h}
function triangle(x,y,size=5,col=ink,dir=1){poly([[x-size*dir,y-size],[x+size*dir,y],[x-size*dir,y+size]],col)}
function btn(id,label,x,y,w,h,fn,main=false,sz=16,icon=''){
 let hot=hitArea(id,label,x,y,w,h+4,fn),primary=main||hot
 let dy=hot?-2:0;y+=dy
 box(x,y+5,w,h,ink,6);box(x,y,w,h,ink,6)
 box(x+2,y+2,w-4,h-4,primary?'#bc601d':'#365283',5)
 box(x+2,y+2,w-4,h-8,primary?(hot?'#ffdf57':gold):'#172746',5)
 rect(x+6,y+3,w-12,2,primary?'#fff3ae':'#668ec5')
 let mx=x+w/2
 if(icon==='go'){triangle(x+23,y+h/2-1,6,ink);mx+=7}
 if(hot&&icon!=='go'){rect(x+8,y+h/2-2,4,4,ink)}
 text(label,mx,y+h*.5-1,sz,primary?ink:cream,'center',0,txtfont,900,w-(icon?43:22))
}
function iconButton(x,y,k,fn){
 let title=({sound:save.mute?'打开声音':'静音',pause:'暂停',full:'切换全屏',back:'返回',help:'玩法说明'})[k]
 let hot=hitArea(k,title,x-2,y-2,37,36,fn)
 pane(x,y,32,30,hot?lemon:'#617eb0',hot?'#334a78':ink,5)
 let a=x+16,b=y+15,u=hot?lemon:cream
 if(k==='sound'){
  poly([[a-10,b-3],[a-6,b-3],[a,b-8],[a,b+8],[a-6,b+3],[a-10,b+3]],u)
  if(save.mute){for(let j=0;j<6;j++){rect(a+3+j,b-3+j,2,2,coral);rect(a+3+j,b+2-j,2,2,coral)}}
  else for(let r of [4,8]){c.beginPath();c.strokeStyle=u;c.lineWidth=1.7;c.arc(a,b,r,-1,1);c.stroke()}
 }
 if(k==='pause'){rect(a-6,b-7,4,14,u);rect(a+2,b-7,4,14,u)}
 if(k==='full')for(let j of [-1,1])for(let l of [-1,1]){rect(a+7*j-(j>0?5:0),b+7*l-1,6,2,u);rect(a+7*j-1,b+7*l-(l>0?5:0),2,6,u)}
 if(k==='back'){triangle(a-4,b,6,u,-1);rect(a,b-2,9,4,u)}
 if(k==='help')text('?',a,b,19,u,'center',0,mono)
}
function pad(x,y,id){
 const pressed=isdown(id)||id==='jump'&&heldJump(),jump=id==='jump',s=jump?59:54
 hitArea(id,{left:'左移',right:'右移',jump:'跳跃'}[id],x-5,y-5,s+10,s+12,()=>{})
 c.save();c.globalAlpha=pressed?1:.78
 pane(x,y+(pressed?3:0),s,s,pressed?aqua:cream,jump?(pressed?aqua:gold):navy,10)
 let a=x+s/2,b=y+s/2+(pressed?3:0)
 if(!jump)triangle(a,b,11,cream,id==='left'?-1:1)
 else{poly([[a-13,b+1],[a,b-13],[a+13,b+1],[a+5,b+1],[a+5,b+11],[a-5,b+11],[a-5,b+1]],ink)}
 c.restore()
}
let poster=null
function titleArt(){
 if(!poster){
  poster=document.createElement('canvas');poster.width=860;poster.height=248
  const d=poster.getContext('2d');d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';d.font='900 166px '+txtfont
  function layer(y,stroke,w,color){
   Array.from('币安大盗').forEach((z,j)=>{
    d.save();d.translate(161+j*179,y+((j===0||j===3)?6:-3));d.rotate((j-1.5)*.041)
    d.lineWidth=w;d.strokeStyle=stroke;d.strokeText(z,0,-12);d.fillStyle=color;d.fillText(z,0,-12);d.restore()
   })
  }
  const g=d.createLinearGradient(0,47,0,192)
  g.addColorStop(0,'#fff7c9');g.addColorStop(.2,'#ffe77d');g.addColorStop(.51,'#ffd13f');g.addColorStop(.52,'#ffbb13');g.addColorStop(1,'#ff9308')
  layer(133,'#fff9cc',32,ink);layer(126,'#fff9cc',32,ink)
  layer(134,ink,25,ink);layer(117,ink,25,ink);layer(125,'#89362a',10,'#914230');layer(114,'#fffab7',6,'#fff3b5')
  layer(117,g,1,g)
 }
 c.drawImage(poster,105,25,430,124)
 const y=141
 for(let d of [-1,1]){
  poly([[320+d*77,y-12],[320+d*121,y-12],[320+d*111,y+3],[320+d*122,y+20],[320+d*71,y+20]],ink)
  poly([[320+d*79,y-9],[320+d*115,y-9],[320+d*106,y+3],[320+d*115,y+16],[320+d*73,y+16]],'#ad2842')
 }
 box(225,y-19,190,40,ink,4);box(228,y-16,184,34,'#eb3f3c',2)
 rect(230,y-15,180,2,'#ff9961');rect(230,y+13,180,4,'#ae2433')
 for(let j=0;j<4;j++)text('一币难求'[j],269+j*34,y,23,cream,'center',2.3)
 for(let d of [-1,1])glint(320+d*80,y+1,1.45,gold)
 for(let [j,k] of [[133,89],[347,40],[507,68],[174,135],[462,133]])glint(j,k,1.8+sin(3*time+j),lemon)
}
function homeScreen(){
 sky(0,0,0,true)
 for(let j=0;j<3;j++){
  const x=[-15,182,439][j],y=[272,251,265][j],w=[179,50,215][j]
  if(j===0){drawTrim(c,0,14,y,'pines',time,1);flag(42,y,1.12,time);drawTrim(c,0,122,y,'fence',time,4)}
  if(j===2){drawTrim(c,0,611,y,'pines',time,3);drawTrim(c,0,533,y,'fence',time,5);drawTrim(c,0,598,y,'arrow',time,5)}
  drawTile(c,0,x,y,w,338-y,'ground',time,j)
 }
 drawThief(c,114,272,2.13,'idle',F(time*24))
 drawObstacle(c,0,527,252+r(1.8*sin(time*3)),time,'mob')
 for(let j=0;j<3;j++)coin(156+25*j,206-14*sin(j*.84)+sin(time*3+j)*2,1.33,time*3+.44*j)
 prize(503,176+sin(time*3)*2,false,time)
 for(let j=0;j<3;j++)coin(449+28*j,225-17*sin(j*1.22)+2*sin(time*3+j),1.2,time*3+.44*j)
 weather(0,0,63)
 logo(12,11);iconButton(559,10,'sound',mute);iconButton(597,10,'full',expand)
 titleArt()
 const a=unlocked()
 btn('start',a===0?'开始闯关':a<6?'继续闯关':'再闯一次',237,190,166,42,()=>begin(a<6?a:0),true,21,'go')
 btn('map','选关试玩',237,244,78,31,openMap,false,14)
 btn('help','玩  法',325,244,78,31,help,false,14)
 if(a)ribbonText(a<6?'已解锁第 '+(a+1)+' 关  ·  '+S[a].title:'六关已通关  ·  选关挑战满星',318)
 else{
  const s=touch?'点击开始  ·  左手移动，右手二段跳':'方向键移动    空格跳跃    回车开始'
  box(199,306,242,27,'#071634db',5);text(s,320,319,12.5,cream)
 }
}
function menuBG(title){
 sky(mode==='map'?min(unlocked(),5):0,0,.49,true)
 weather(lv,0,50);logo(13,11);iconButton(557,10,'sound',mute);iconButton(594,10,'back',()=>mode==='map'?home():state(backMenu))
 text(title,320,34,26,cream,'center',5)
}
function mapScreen(){
 menuBG('选择关卡')
 const a=unlocked()
 for(let i=0;i<6;i++){
  let x=45+(i%3)*187,y=69+F(i/3)*121,ok=i<=a,st=save.best[i]
  const hot=hitArea('map-'+i,S[i].title,x,y,174,108,()=>begin(i))
  if(!ok)c.globalAlpha=.98
  pane(x,y,174,108,hot?gold:(ok?ice:'#4f5678'),ink)
  c.drawImage(img,...ranges[i],x+4,y+4,166,71)
  if(!ok)rect(x+4,y+4,166,71,'#08132a24')
  box(x+9,y+10,28,18,hot?lemon:ink,3);number('0'+(i+1),x+23,y+19,13,hot?ink:lemon)
  const mx=x+(i===1||i===2?132:137),my=y+67,frame=F(time*15)
  if(i===0)drawObstacle(c,0,mx,my-20+r(sin(time*3)*3),time,'fish')
  else if(i===4){c.save();c.translate(mx,my+2);c.scale(.72,.72);drawGate(c,4,0,0,time,-1);c.restore()}
  else if(i===5){
   for(let j=0;j<3;j++){
    const fy=my-3+((time*.91+j*.31)%1)**3*9
    box(mx-26+17*j,fy,17,7,ink,2);rect(mx-24+17*j,fy+1,13,4,gold)
   }
   drawThief(c,mx,my-5,1.1,'run',frame,1)
  }else drawDressed(c,i,mx,my,i===1?.92:1.08,'run',frame,1,{call:true})
  text(S[i].title,x+59,y+40,18,cream,'center',4)
  if(!ok){box(x+26,y+53,64,18,ink,4);text('自由试玩',x+58,y+62,12,aqua)}
  else if(st){
   box(x+19,y+53,78,19,ink,3)
   for(let j=0;j<3;j++)stamp(x+37+j*21,y+62,7,j<st.grade)
   box(x+46,y+10,43,16,ink,3);number(clock(st.time),x+68,y+18,10,cream)
  }else {box(x+33,y+54,50,17,gold,3);text('挑战',x+58,y+62,12,ink)}
  text(S[i].key,x+87,y+91,14,hot?gold:ok?cream:muted)
  c.globalAlpha=1
 }
 let stars=save.best.reduce((n,b)=>n+(b?.grade||0),0)
 if(a===6){
  box(116,314,257,30,ink,4);text('防守成功  6/6      最佳星数  '+stars+'/18',244,329,14,cream)
  btn('card','保存战绩图',393,312,125,32,scoreCard,true,14)
 }else ribbonText('进度 '+a+'/6   ·   最佳 '+stars+'/18   ·   自由试玩不计战绩',329)
}
function how(){
 menuBG('玩法说明')
 pane(60,62,520,223,ice,ink,8)
 const rows=[
 ['01','操控阿偷',touch?'按住左或右移动，右下角跳跃。空中可再跳一次。':'方向键或 A / D 移动，空格跳跃。空中再按一次可二段跳。'],
 ['02',backMenu==='pause'?S[lv].title:'关卡机关',backMenu==='pause'?S[lv].hazard:'跳起开锁、挂断假客服来电、站定装手机、躲机甲拳和逃离断桥。'],
 ['03','通过关卡','碰到旗帜自动存点。到终点后，替账户主人选出安全做法。'],
 ['04','六关全胜','每次拦截扣阿偷一条命。过关、集齐三枚徽章、无失误各得一星。']]
 rows.forEach(([n,l,s],i)=>{
  let y=89+i*51
  if(i)rect(81,y-21,476,1,'#35496e')
  number(n,98,y+2,17,lemon)
  text(l,126,y-2,15,cream,'left')
  text(s,126,y+17,12.5,muted,'left',0,txtfont,600,428)
 })
 btn('return',backMenu==='pause'?'返回暂停菜单':'开始闯关',237,300,166,36,()=>backMenu==='pause'?state('pause'):begin(unlocked()%6),true,16)
}
function paused(){
 rect(0,0,W,H,'#050e24b8')
 pane(174,44,292,270,ice,ink,8)
 text('游戏暂停',320,75,24,cream)
 text(S[lv].title+'   ·   '+clock(world.elapsed),320,103,13,muted)
 btn('resume','继续游戏',211,124,218,36,pause,true,17,'go')
 btn('retry','重玩本关',211,172,105,31,()=>begin(lv),false,14)
 btn('demo','满星示范',324,172,105,31,startDemo,false,14)
 btn('instruction','玩法说明',211,214,105,31,help,false,14)
 btn('audio',save.mute?'开启声音':'关闭声音',324,214,105,31,mute,false,14)
 btn('home','返回首页',211,256,105,31,home,false,14)
 btn('full','切换全屏',324,256,105,31,expand,false,14)
}
function question(){
 const l=S[lv],fail=bad>=0,base=65
 rect(0,0,W,H,'#08122b9e')
 pane(64,base,512,241,lemon,ink,9)
 box(220,base-14,200,31,gold,5)
 text('守卫挑战  ·  '+l.key,320,base+1,14,ink,'center',0,txtfont,900,184)
 text('阿偷说「'+l.trap+'」',320,base+43,14,lemon,'center',0,txtfont,900,460)
 text(l.question,320,base+75,18,cream,'center',0,txtfont,900,470)
 for(let k=0;k<2;k++){
  let y=base+100+k*48,x=90
  const hot=hitArea('answer'+k,l.choices[k],x,y,460,40,()=>answer(k))
  const col=bad===k?coral:hot?gold:'#5777a9'
  pane(x,y,460,39,col,bad===k?'#421f38':hot?'#373452':navy,5)
  box(x+7,y+6,29,27,col,3)
  number(['A','B'][k],x+21,y+19,16,hot?ink:cream)
  text(l.choices[k],x+48,y+19,15,cream,'left',0,txtfont,800,397)
 }
 text(fail?'再选一次 · '+l.nudge:'现在你是守卫，选对就能拦住阿偷',320,base+213,13,fail?'#ffac88':ice,'center',0,txtfont,700,460)
}
function resultScreen(){
 const grade=1+Number(world.stars===3)+Number(world.resets===0&&world.mistakes===0)
 drawSettlement(c,lv,age,world.practice)
 logo(12,11);pane(235,10,170,28,'#5672a3',ink,5);text('0'+(lv+1)+'  '+S[lv].key,320,24,14,cream)
 pane(514,10,113,29,aqua,'#073e3b',5);check(534,24,aqua);text('回答正确',580,24,15,aqua)
 for(let k=0;k<3;k++){
  const u=clamp((age-.08-k*.13)/.36,0,1),bump=k<grade?sin(u*PI):0
  stamp(320+(k-1)*52,k===1?128:134,(k===1?23:19)+bump*5,k<grade)
 }
 box(106,163,428,31,'#0a132dea',5);text(S[lv].tip,320,178,15,cream,'center',0,txtfont,900,407)
 pane(151,205,338,63,'#466086',ink,7)
 rect(309,216,1,41,'#374b71')
 text('阿偷剩余生命',399,224,13,muted)
 drawThiefLives(c,lv,age)
 text('用时',224,289,12,muted);number(clock(world.elapsed),270,289,14,cream)
 coin(363,289,.87,0);number(world.bank,390,289,14,gold)
 if(age>1.24)btn('next',world.practice?'返回选关':lv===5?'查看战绩':'下一关',251,306,138,35,advance,true,16,'go')
}
function ending(){
 sky(5,0,.44,true);weather(0,time*4,80)
 logo(11,10);iconButton(596,10,'sound',mute)
 const total=save.best.reduce((su,v)=>su+(v?.grade||0),0)
 text('玩家六连胜！',320,57,34,lemon,'center',6)
 const utter=age<2.5?'我都挂六回了，谁在六连胜？':'玩家是你？合着我才是小怪？！'
 pane(93,93,454,145,lemon,ink,8)
 drawThief(c,160,206,2.3,'sad',F(age*24))
 text('阿偷',232,126,18,coral,'left')
 text(utter,232,154,18,cream,'left',0,txtfont,900,291)
 number('0 U',233,204,23,gold,'left');text('战利品',293,205,13,muted,'left')
 for(let i=0;i<6;i++)shield(363+i*29,201,.97)
 text('最佳星数  '+total+'/18   ·   你最想给哪一关投一票？',320,261,15,cream,'center',3)
 btn('choose','选关挑战',109,287,130,35,openMap,false,16)
 btn('card','保存战绩图',251,287,138,35,scoreCard,true,16)
 btn('home','返回首页',401,287,130,35,home,false,16)
 text('#币安安全功能',320,343,12,lemon,'center',3)
}
function scoreCard(){
 if(unlocked()<6)return
 c.save()
 try{
  c.setTransform(2,0,0,2,0,0)
  sky(5,0,.36,true);weather(0,0,74)
  logo(16,14)
  text('币安大盗 · 一币难求',320,29,22,lemon,'center',4)
  text('#币安安全功能',622,29,14,cream,'right',3)
  const total=save.best.reduce((n,v)=>n+v.grade,0)
  pane(25,65,243,229,lemon,ink,7)
  text('玩家六连胜！',145,94,25,lemon)
  drawThief(c,105,210,2.51,'sad',0)
  number('× 0',196,169,32,coral)
  text('阿偷的战利品',119,235,15,cream)
  number('0 U',204,235,19,gold)
  box(44,257,205,22,'#273559',4)
  text('「合着我才是小怪？！」',146,268,13,ice)
  pane(282,65,333,229,ice,ink,7)
  text('六关最佳战绩',303,88,15,aqua,'left')
  stamp(520,87,10);number(total+' / 18',591,88,15,gold,'right')
  for(let i=0;i<6;i++){
   let y=121+i*29,b=save.best[i]
   rect(302,y-15,293,1,'#34436d')
   number('0'+(i+1),313,y,12,ice)
   text(S[i].key,333,y,14,cream,'left')
   for(let j=0;j<3;j++)stamp(463+j*19,y,8,j<b.grade)
   number(clock(b.time),591,y,14,cream,'right')
  }
  ribbonText('我守住了 6 关。换你来，能拿几颗星？',325)
  const a=document.createElement('a')
  a.download='Binance-Arcade-'+total+'-Stars.png';a.href=C.toDataURL('image/png');a.click()
 }catch{notify('当前浏览器无法保存，请截图保留成绩',2)}
 finally{c.restore();render()}
}
function render(){
 c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;c.globalAlpha=1;controls=[]
 rect(0,0,640,360,ink)
 if(mode==='home')homeScreen()
 else if(mode==='map')mapScreen()
 else if(mode==='help')how()
 else if(mode==='result')resultScreen()
 else if(mode==='end')ending()
 else{
  drawScene();normalHUD()
  if(mode==='pause')paused()
  if(mode==='quiz')question()
 }
 if(time<toastEnd)ribbonText(toast,mode==='play'?86:338)
 if(!mouseFocus&&focus>=0&&controls[focus]){
  let a=controls[focus];c.strokeStyle=lemon;c.lineWidth=1;c.strokeRect(a.x-2,a.y-2,a.w+4,a.h+5)
 }
 C.style.cursor=controls.some(o=>inside(o,mouse))?'pointer':'default'
 const key=mode+controls.map(o=>o.label).join('|')
 if(lastTab!==key){
  lastTab=key;const bar=$('controls');bar.textContent=''
  controls.forEach((o,k)=>{
   let b=document.createElement('button');b.textContent=o.label;b.tabIndex=-1
   b.addEventListener('click',()=>{unlock();if(controls[k]?.id===o.id)o.fn()})
   Object.assign(b.style,{left:o.x/6.4+'%',top:o.y/3.6+'%',width:o.w/6.4+'%',height:o.h/3.6+'%'})
   bar.append(b)
  })
 }
}
function coords(e){
 let b=C.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 return rotated?{x:y*640,y:(1-x)*360}:{x:x*640,y:y*360}
}
const btnAt=q=>controls.find(o=>inside(o,q))
function press(e){
 e.preventDefault();if(e.pointerType==='mouse'&&e.button!==0)return
 unlock();C.focus({preventScroll:true})
 if(e.pointerType==='touch')touch=true
 const pt=coords(e),b=btnAt(pt);mouse=pt;mouseFocus=e.pointerType==='mouse'
 try{C.setPointerCapture(e.pointerId)}catch{}
 if(!b)return
 if(['left','right','jump'].includes(b.id)){
  fingers.set(e.pointerId,b.id)
  if(b.id==='jump')push=.143
 }else b.fn()
}
C.addEventListener('pointerdown',press)
C.addEventListener('pointermove',e=>{
 const q=coords(e);mouse=q;mouseFocus=e.pointerType==='mouse'
 if(['left','right'].includes(fingers.get(e.pointerId))){
  const id=btnAt(q)?.id;if(id==='left'||id==='right')fingers.set(e.pointerId,id)
 }
})
for(const k of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(k,e=>fingers.delete(e.pointerId))
C.addEventListener('pointerleave',()=>{mouseFocus=false;mouse={x:-9,y:-9}})
C.addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('keydown',e=>{
 const k=e.code;if(e.metaKey||e.ctrlKey||e.altKey)return
 if(!/^(Arrow.*|Enter|Space|Key[WADPFMRB]|Escape|Tab|Digit[1-6])$/.test(k))return
 e.preventDefault();if(e.repeat)return;unlock()
 if(k==='KeyM'){mute();return}
 if(k==='KeyF'){expand();return}
 if(demo){
  if(['Escape','KeyP','Enter','Space'].includes(k))stopDemo()
  return
 }
 if(k==='Escape'||k==='KeyP'){
  if(oneof('pause','play'))pause()
  else if(mode==='help')state(backMenu)
  else if(oneof('map','end'))home()
  return
 }
 if(mode==='play'){
  keys.add(k)
  if(['Space','KeyW','ArrowUp'].includes(k))push=.143
  return
 }
 if(mode==='quiz'){
  if(k==='KeyA'||k==='Digit1'){answer(0);return}
  if(k==='KeyB'||k==='Digit2'){answer(1);return}
 }
 if(mode==='map'&&k.startsWith('Digit')){
  let i=+k.at(-1)-1;begin(i);return
 }
 if(k==='KeyR'&&mode==='pause'){begin(lv);return}
 if(k.startsWith('Arrow')||k==='Tab'){
  let d=k==='ArrowLeft'||k==='ArrowUp'||e.shiftKey?-1:1
  if(mode==='map'&&['ArrowDown','ArrowUp'].includes(k))d*=3
  mouseFocus=false;const l=controls.length;if(!l)return
  let first=controls.findIndex(o=>o.id===({home:'start',help:'return',map:'map-'+picked,pause:'resume',end:'choose',result:'next',quiz:'answer0'})[mode])
  if(mode==='map'&&k!=='Tab'){
   let id=focus>=0&&controls[focus]?.id.startsWith('map-')?+controls[focus].id.slice(-1):picked
   let n=clamp(id+d,0,5)
   focus=controls.findIndex(o=>o.id==='map-'+n)
  }else if(mode==='quiz'&&k!=='Tab')focus=d>0?1:0
  else focus=focus<0?max(0,first):(focus+d+l*3)%l
  return
 }
 if(k==='Enter'||k==='Space'){
  const action=focus>=0?controls[focus]:controls.find(o=>o.id===({home:'start',help:'return',map:'map-'+picked,pause:'resume',end:'choose',result:'next'})[mode])
  if(action)action.fn()
 }
})
addEventListener('keyup',e=>{if(!demo)keys.delete(e.code)})
function hidden(){keys.clear();fingers.clear();push=0;if(mode==='play')pause();if(document.hidden&&audio?.state==='running')audio.suspend().catch(()=>{})}
window.addEventListener('blur',hidden);document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden();else{prevTime=0;if(audio&&oneof('act','quiz','result'))audio.resume().catch(()=>{})}})
function run(ts){
 lag+=prevTime===0?0:min(.085,(ts-prevTime)/1000);prevTime=ts
 while(lag>=1/120){tick(1/120);lag-=1/120}
 render();requestAnimationFrame(run)
}
img.onload=()=>{render()}
render();requestAnimationFrame(run)
})()
