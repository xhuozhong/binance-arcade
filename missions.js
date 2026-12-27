// Stages 2–4. Stations are solid until their particular challenge is solved.
// All timers use simulation time, including the oscillator and the scanner.
;(()=>{
'use strict'
const {min,max,floor,sin,cos,round,abs}=Math
const dark='#0b112a',cream='#fff9dd',aqua='#62ffe1',blue='#539aff',red='#ff485b',gold='#ffc82e',rust='#ad4228'
const calls=[
 ['账户异常！报一下验证码。','真客服也不给！','小雨'],
 ['我是客服，开个屏幕共享。','拒绝共享，挂断！','阿哲'],
 ['帮你追回资产，先交保证金。','先交钱？举报！','点点']
]
const locks=['旧论坛','旧网店','旧游戏']
function init(w,lv){
 if(lv<1||lv>3)return
 w.stations=w.platforms.filter(a=>/[KRD]/.test(a.bits)).map(a=>({x:Math.round(a.x+a.w*(lv===1?.58:lv===2?.62:.66)),y:a.y,id:a.id}))
 w.mission={lv,n:0,phase:'approach',t:0,turn:0,hidden:false,misses:0}
}
function reset(w){
 const m=w.mission
 if(m)Object.assign(m,{phase:'approach',t:0,turn:0,hidden:false})
}
function meter(m){
 const center=[.49,.67,.36][m.n],half=[.195,.158,.14][m.n]
 const v=max(0,m.t-.36)/[1.82,1.67,1.54][m.n]
 const needle=1-abs(1-(v%2))
 return {center,half,needle,hit:abs(center-needle)<=half}
}
function enter(m,phase){m.phase=phase;m.t=0}
function solve(w,m,a,fx){
 enter(m,'won')
 m.n++;m.turn=1
 fx.burst(a.x,a.y-67,aqua,18,116)
 fx.sound('coin',.58)
 w.bank+=3
 if(m.lv===1)fx.popup(a.x-96,a.y-99,'开锁 +3',aqua)
}
function fail(w,m,fx){
 enter(m,'retry');m.misses++;m.hidden=false
 fx.hurt(-1)
}
// The jump button acts as the receiver's hang-up button only once a call connects.
function input(w,p,push,fx){
 const m=w.mission
 if(!m||m.lv!==2||m.phase!=='call')return false
 if(push>0&&m.t>.18){
  if(meter(m).hit)solve(w,m,w.stations[m.n],fx)
  else fail(w,m,fx)
 }
 return true
}
function step(w,p,dt,dir,fx){
 const m=w.mission
 if(!m)return
 m.t+=dt;m.turn=max(0,m.turn-dt*1.85)
 const a=w.stations[m.n]
 if(m.phase==='won'){
  if(m.t>(m.lv===2?1.22:.87))enter(m,'approach')
  return
 }
 if(!a)return
 const stop=a.x-[0,24,86,36][m.lv]
 if(p.x>stop){p.x=stop;p.vx=min(p.vx,0)}
 if(m.lv===1){
  if(p.x>=stop-42&&p.y<=a.y-[40,53,64][m.n]&&p.y>a.y-174&&!p.platform)solve(w,m,a,fx)
  return
 }
 if(m.phase==='retry'){
  if(m.t>1.43)enter(m,'approach')
  return
 }
 const onPad=p.platform?.id===a.id&&p.x>=stop-(m.lv===2?10:108)
 if(m.phase==='approach'&&onPad){
  enter(m,m.lv===2?'call':'warn')
  p.face=1
 }
 if(m.lv===2&&m.phase==='call'){p.x=stop;p.face=1;p.vx=0;return}
 if(m.lv!==3)return
 m.hidden=onPad&&dir===0&&abs(p.vx)<4
 if(m.phase==='warn'&&m.t>[1.46,1.24,1.12][m.n])enter(m,'scan')
 if(m.phase==='scan'){
  if(!m.hidden&&m.t>.10)fail(w,m,fx)
  else if(m.t>.78){solve(w,m,a,fx);m.hidden=false}
 }
}
function lock(c,a,x,i,m,t,ui){
 const {box,rect,glint,text,poly}=ui,y=a.y,open=i<m.n
 const up=1-min(1,m.turn*2),dy=[0,13,24][i]
 const j=y-90-dy,clr=open?aqua:gold
 // Copper post and counterweighted striped mail shutter.
 rect(x-15,y-6,41,6,dark);rect(x-12,y-5,35,3,'#c8613f')
 box(x+3,j-26,14,y-j+23,dark,2);rect(x+6,j-21,8,y-j+16,rust);rect(x+6,j-18,3,y-j+13,'#ff9364')
 const ratio=open?(i===m.n-1?up:1):0,h=(y-j-8)*(1-ratio)
 for(let d=0;d<h;d+=13){
  box(x-7,j+6+d,15,15,dark,2);rect(x-5,j+7+d,11,12,'#bf2940')
  for(let k=0;k<4;k++)rect(x-5+2*k,j+15+d-k*2,5,4,cream)
 }
 const Y=j-7-round(Math.abs(sin(t*3))*2)
 box(x-21,Y-12,48,32,dark,5);box(x-19,Y-10,44,28,'#94203b',4);rect(x-18,Y-9,41,4,'#ff7356')
 box(x-13,Y-21-(open?6:0),23,22,dark,5);box(x-10,Y-18-(open?6:0),17,19,'#def6ff',3)
 box(x-6,Y-14-(open?6:0),9,12,dark,2)
 if(open)rect(x+1,Y-12,11,8,dark)
 box(x-17,Y-5,33,24,dark,3);box(x-15,Y-3,29,19,open?'#158375':'#cc6c08',2)
 box(x-15,Y-3,28,15,clr,2);rect(x-12,Y-2,23,2,cream)
 box(x-5,Y+1,8,7,dark,2);rect(x-3,Y+7,4,4,dark)
 if(!open)glint(x+13,Y-4,1.3+sin(6*t)*.5)
 if(!open){box(x-35,Y-48,69,20,dark,3);text(locks[i],x,Y-38,12,cream)}
 if(!open){
  const b=y-34+sin(t*6)*3
  for(let k=0;k<2;k++){
   poly([[x-53,b+k*10],[x-43,b-8+k*10],[x-33,b+k*10],[x-33,b+5+k*10],[x-43,b-3+k*10],[x-53,b+5+k*10]],gold)
  }
 }
}
function portrait(c,x,y,i,ui){
 const {box,rect}=ui,skin=['#ffb986','#dc905c','#ffcc94'][i],hair=['#8f3a46','#332b4a','#a44f20'][i]
 box(x-15,y+7,31,17,dark,6);box(x-12,y+8,25,12,[red,blue,'#9b76ff'][i],5)
 box(x-18,y-20,37,34,dark,7);box(x-16,y-18,33,30,hair,6)
 if(i===0)for(const e of [-1,1]){box(x+15*e-6,y-17,12,15,dark,4);box(x+15*e-4,y-15,8,10,hair,2)}
 box(x-13,y-9,26,21,skin,4)
 for(let j=-1;j<=1;j+=2){rect(x-3+j*6,y-4,4,6,dark);rect(x-2+j*6,y-4,2,2,cream);rect(x-2+j*9,y+3,4,2,'#f6876b')}
 rect(x-3,y+6,6,2,dark)
 if(i===1){rect(x-14,y-6,28,2,dark);for(const k of [-11,2]){rect(x+k,y+1,10,2,dark);rect(x+k,y-5,2,7,dark);rect(x+k+9,y-5,2,7,dark)}}
 if(i===2){box(x-17,y-22,35,12,dark,4);box(x-14,y-20,30,8,'#ff9735',2);rect(x-20,y-13,27,4,gold)}
}
function terminal(c,x,y,i,m,t,ui){
 const {box,rect,pane,text,glint}=ui,ok=i<m.n,color=ok?aqua:red
 box(x+18,y-13,65,14,dark,4);box(x+25,y-20,51,15,'#485383',3)
 pane(x+14,y-98,72,84,'#a5b4e0',dark,8)
 box(x+20,y-91,60,63,ok?'#14677b':'#32457c',6)
 portrait(c,x+50,y-65,i,ui)
 rect(x+28,y-24,11,4,color);rect(x+42,y-24,7,4,ok?aqua:blue)
 if(!ok){
  for(let j=0;j<3;j++){const s=3+abs(sin(t*7+j))*10;rect(x+57+j*6,y-22-s/2,4,s,red)}
  glint(x+82,y-92,1+sin(t*7)*.5,red)
 }
 box(x+12,y-112,76,18,dark,3);text(ok?'已挂断':'用户 · '+calls[i][2],x+50,y-103,12,ok?aqua:cream)
}
function scanner(c,x,y,i,m,t,ui){
 const {box,rect,text,pane,poly}=ui,active=i===m.n,ok=i<m.n
 const scan=active&&m.phase==='scan',warn=active&&m.phase==='warn'
 const col=ok?aqua:warn?gold:red
 box(x-150,y-2,164,8,dark,2)
 for(let k=0;k<9;k++)rect(x-147+k*18,y,14,4,col)
 box(x+2,y-126,13,126,dark,3);rect(x+5,y-121,6,118,'#6377a0')
 for(let k=0;k<8;k++)rect(x+5,y-11-k*12,5,3,'#bdd6ff')
 box(x-58,y-131,78,17,dark,4);rect(x-54,y-127,70,7,'#8ab5ed')
 box(x-59,y-123,32,21,dark,4);box(x-55,y-121,24,14,'#365383',3)
 box(x-52,y-119,16,9,col,2);rect(x-49,y-118,8,2,cream)
 if(!ok){
  let q=scan?m.t/.78:(sin(t*3)+1)/2,X=x-144+141*q
  c.save();c.globalAlpha=scan?.42:.16
  poly([[x-48,y-104],[x-38,y-104],[X+23,y],[X-23,y]],col)
  c.restore()
  for(let k=0;k<9;k++)rect(x-45+(X-x+45)*k/9,y-103+11*k,3,6,col)
  if(scan)rect(X-1,y-92,3,92,col)
  for(let j=0;j<8;j++)rect(x-4,y-10-j*12,5,8,col)
 }
 if(!ok){pane(x-86,y-156,114,25,col,dark,4);text(warn?'黄灯 · 松手':scan?'红灯 · 别动':'设备扫描',x-29,y-144,13,col)}
}
function draw(c,w,cam,t,ui){
 const m=w.mission
 if(!m)return
 for(const [i,a] of w.stations.entries()){
  const x=a.x-cam
  if(x<-160||x>815)continue
  if(m.lv===1)lock(c,a,x,i,m,t,ui)
  if(m.lv===2)terminal(c,x,a.y,i,m,t,ui)
  if(m.lv===3)scanner(c,x,a.y,i,m,t,ui)
 }
}
function hud(c,w,cam,t,ui){
 const m=w.mission
 if(!m||w.miss)return
 const {text,pane,box,rect,poly,bubble}=ui
 const n=m.phase==='won'?m.n-1:m.n,a=w.stations[n]
 const x=a?a.x-cam:0
 const hint=['','旧锁','挂断','潜行'][m.lv]
 box(12,72,109,21,dark,3);text(hint+'  '+m.n+'/3',44,82,12,cream)
 for(let k=0;k<3;k++)box(79+k*12,78,9,9,k<m.n?aqua:'#3f5279',2)
 if(!a||x<-90||x>515)return
 if(m.lv===1){
  if(m.phase!=='won'&&a.x-w.hero.x<160&&w.hero.platform)bubble(x-81,a.y-67,n===2?'跳高点！':'跳起碰锁！')
  return
 }
 if(m.lv===2){
  const connected=m.phase==='call',won=m.phase==='won'
  if(!connected&&!won&&m.phase!=='retry')return
  const label=won?calls[n][1]+'   +3':m.phase==='retry'?'差一点！等指针移到绿区。':calls[n][0]
  const col=won?aqua:red
  pane(142,61,355,44,col,dark,5)
  box(150,69,68,27,won?'#0d635a':'#99243b',4)
  text(won?calls[n][2]:'假客服',184,82,14,cream)
  text(label,353,82,15,cream,'center',0,undefined,900,246)
  if(connected){
   const {needle,half,center,hit}=meter(m)
   const X=150,Y=115,W=185
   pane(X-6,Y-8,350,38,'#94a9cf',dark,4)
   box(X,Y+2,W,15,'#7a354f',3)
   rect(X+(center-half)*W,Y+1,2*half*W,17,'#13bc86')
   rect(X+(center-half)*W,Y+1,2*half*W,3,aqua)
   const p=X+needle*W
   rect(p-2,Y-1,5,21,cream);poly([[p-6,Y-3],[p+7,Y-3],[p,Y+4]],gold)
   text(hit?'按跳跃！挂断':'到绿区按跳跃',416,Y+10,14,hit?aqua:cream)
  }
  for(let j=0;j<12;j++){
   const u=j/12
   rect(x-58+u*114,a.y-35-12*sin(u*3.14)+sin(t*16+j)*3,5,3,won?aqua:red)
  }
 }else{
  if(m.phase==='warn'||m.phase==='scan'||m.phase==='retry'||m.phase==='won'){
   const won=m.phase==='won',retry=m.phase==='retry'
   const s=won?'通过 +3！绿灯，快跑！':retry?'手机怎么还长腿了？！':m.phase==='scan'?'别动，正在扫描…':'松开方向键，收起手脚！'
   const k=won?aqua:retry?red:m.phase==='scan'?red:gold
   pane(181,60,278,31,k,dark,5);text(s,320,75,15,k)
  }
 }
}
window.missions={init,reset,input,step,draw,hud,meter}
})()
