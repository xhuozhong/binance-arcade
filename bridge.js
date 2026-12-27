// The old approval is a chain of golden links. Physics and art both use
// the same snapped section boundary. All state is local to the active run.
;(()=>{
'use strict'
const {min,max,floor,round,sin,cos}=Math
const LEAD=104
const count=a=>max(1,round(a.w/24))
const released=(a,n,front)=>min(n,max(0,floor((front-a.x)*n/a.w+.5)))

function reset(w){
 const flags=w.platforms.filter(a=>a.bits.includes('C')||a.bits.includes('Z'))
 const zones=[]
 for(let i=0;i<min(2,flags.length-1);i++){
  const x=flags[i].x
  if(flags[i+1].x-x>=965)zones.push({start:x+360,end:x+900})
 }
 const origin=w.hero.x-LEAD
 w.rush={running:false,origin,front:origin,gap:LEAD,boost:false,warning:false,surge:false,clear:false,zones}
}
function speed(w,p,dt,axis,push){
 const r=w.rush
 if(!r.running){
  if(axis<=0&&push<=0)return 0
  r.running=true
 }
 p.face=1
 r.boost=axis>0
 // Always give a fresh checkpoint spawn room to accelerate. The fracture
 // moves through gaps too, so waiting above the bridge can't stall it.
 const goal=w.platforms[w.platforms.length-1]
 r.clear=p.x>=goal.x && p.platform===goal
 r.warning=r.zones.some(z=>p.x>=z.start-255&&p.x<z.start)
 r.surge=r.zones.some(z=>p.x>=z.start&&p.x<z.end)
 const pace=r.surge?215:150+19*min(1,p.x/w.end)
 r.front=min(goal.x,max(p.x-LEAD,r.front+dt*pace))
 r.gap=p.x-r.front
 return r.boost?192:axis<0?85:174
}
function safe(w,a,x){
 if(a.bits.includes('Z')||!w.rush.running)return true
 if(a.id>=90)return w.rush.front<a.x+a.w/2
 const n=count(a),gone=released(a,n,w.rush.front)
 return gone<n && x+9>=a.x+round(gone*a.w/n)
}

const ink='#171635',white='#fffeed',gold='#ffb71c',ice='#8fefff',red='#ff5544'
const art=new Map()
// Short metal links with a snow cap, open centres and little icicles.
// Cache only the static art. Warnings and breaking motion are per-link.
function link(width,style){
 const key=width*4+style
 if(art.has(key))return art.get(key)
 const tile=document.createElement('canvas')
 tile.width=width;tile.height=32
 const g=tile.getContext('2d'),m=floor(width/2)
 const b=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const rim=(x,y,w,h,col)=>{b(x+2,y,w-4,h,col);b(x,y+2,w,h-4,col)}
 // The hollow lower link and its two side connectors.
 rim(2,8,width-4,13,ink);rim(3,9,width-6,11,'#ab4921')
 rim(4,10,width-8,9,gold);b(6,17,width-12,2,'#ffed70')
 g.clearRect(7,12,width-14,4)
 b(7,11,width-14,1,ink);b(7,16,width-14,1,'#713117')
 for(const x of [0,width-5]){
  b(x,12,5,6,ink);b(x,13,4,4,'#ce6416');b(x,13,4,2,'#ffe26a')
 }
 // Thick gold ribbon; the thinner snowy lip is on the collision plane.
 b(0,2,width,10,ink);b(1,3,width-2,8,'#a54c11')
 b(1,4,width-2,5,gold);b(1,4,width-2,2,'#fff67b')
 b(3,6,3,2,'#ffe55b');b(width-5,6,2,2,'#ffe55b')
 b(m-3,6,6,4,'#d97513');b(m-2,6,4,2,'#fff58a')
 b(0,0,width,3,'#cceaff');b(1,0,width-2,2,white)
 b(3+style*3,2,5,1,white);b(4+style*3,3,3,1,'#bdeaff')
 if(style!==1){
  const x=m+style*2-3
  b(x,20,5,4,'#3d7ed9');b(x+1,21,3,5+style,'#469fef')
  b(x+2,24,1,4+style,'#a0f6ff');b(x+1,20,2,5,ice)
  b(x+1,20,1,3,white)
 }
 art.set(key,tile)
 return tile
}
function shards(c,x,y,s,seed){
 // Deterministic blasts of snow, amber rivets, and chain fragments.
 for(let j=0;j<9;j++){
  const a=j*2.4+seed,d=66+(seed*13+j*19)%90
  const u=x+round(d*cos(a)*s),v=y+round((d*sin(a)-66)*s+480*s*s)
  const w=j%3+2
  c.fillStyle=[white,ice,gold,'#ff8650'][j%4];c.fillRect(u,v,w,w-1)
  if(j%3===2){c.fillStyle=white;c.fillRect(u+1,v,2,1)}
 }
}
function draw(c,w,a,cam,t,ui){
 const x=round(a.x-cam),y=round(a.y)
 if(a.bits.includes('Z')){
  drawTile(c,5,x,y,a.w,a.h,a.kind,t,a.id)
  return
 }
 const r=w.rush,n=count(a),gone=released(a,n,r.front)
 for(let i=0;i<n;i++){
  const left=round(i*a.w/n),width=round((i+1)*a.w/n)-left
  const mid=a.x+(i+.5)*a.w/n
  const u=x+left,m=u+floor(width/2),seed=i+11*a.id
  if(u+width<-44||u>662||mid<=r.origin||mid<r.front-112)continue
  const fall=i<gone,crack=r.running&&i===gone&&mid-r.front<29
  const flag=a.bits.includes('C')&&left<=23&&left+width>23
  const tex=link(width,seed%4)
  if(fall){
   const s=(r.front-mid)/172
   c.save()
   c.translate(m-round(41*s),y+round(9+42*s+561*s*s))
   c.rotate(s*(seed%2?-1:1)*(2.6+seed%4))
   c.drawImage(tex,u-m,-9)
   if(flag)ui.flag(x+23-m,-9,1,t,true)
   c.restore()
   shards(c,m,y+4,s,seed)
   if(s<.085)ui.glint(m,y+3,3,white)
  }else{
   if(flag)ui.flag(x+23,y,1,t,w.checkpoint>=a.id)
   c.drawImage(tex,u,y+(crack?round(sin(t*73)):0))
   if(crack){
    ui.rect(u,y+3,width,6,sin(t*40)>.2?red:'#ff8d1b')
    for(let j=0;j<4;j++)ui.rect(m+(j%2)*3-2,y+j*3,3,4,ink)
    ui.rect(u,y-1,width,2,'#fff1bd')
   }else if(sin(t*4+mid*.036)>.984)ui.glint(m,y+3,1.4,white)
  }
 }
}
function hud(c,w,ui){
 const r=w.rush
 if(w.miss||r.clear)return
 const danger=r.running&&(r.surge||r.gap<42)
 const color=danger?red:r.warning?gold:'#59f5dc'
 ui.box(11,72,135,22,'#0d1730ee',4)
 ui.text('塌桥距离',41,83,11,white)
 for(let j=0;j<9;j++){
  ui.rect(69+j*8,79,6,8,j*LEAD<r.gap*9?color:'#35486f')
  if(j*LEAD<r.gap*9)ui.rect(69+j*8,79,6,1,white)
 }
 if(r.warning||danger||!r.running&&w.checkpoint){
  ui.box(462,72,166,23,'#0d1730ee',4)
  const label=!r.running?'按 → 或跳跃起跑':r.warning?'加速预警！按住 → 冲刺':r.boost?'塌桥加速！保持冲刺':'快按住 → 冲刺！'
  ui.text(label,545,83,12,r.boost&&danger?white:color)
 }
}
window.rush={speed,safe,draw,hud,reset}
})()
