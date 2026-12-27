// The whitelist sentinel. All positions are relative to the final gate, all
// clocks advance in the same fixed steps as the runner and the recorded demo.
;(()=>{
'use strict'
const {max,min,round:R,sin,cos,PI}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const windTimes=[1.65,1.40,1.20],reach=.18,snap=.46
const ink='#0e102a',steel='#4b5d95',white='#fffbed',yellow='#ffcd2c',mint='#6fffea',red='#ff495a'
const cartX=-260,canX=-420,handX=-53,stopX=-338
function phase(b,name){b.phase=name;b.t=0}
function lock(p,x,ground){
 p.vx=0;p.vy=0;p.x=x;p.y=ground.y;p.platform=ground
 p.air=1;p.grace=.096;p.face=1
}
function prepare(b){
 b.blocked=false;b.contact=false;b.wind=windTimes[b.hits]+min(2,b.retries)*.16
 b.tip=handX
 phase(b,'windup')
}
function step(w,p,dt,fx){
 const x=w.end,y=w.goalY,floor=w.platforms[w.platforms.length-1]
 if(!w.boss){
  // Approaching underneath the ledge must still count as a genuine fall.
  if(p.x<x-394||p.y>y+.5)return
  w.boss={phase:'enter',t:0,paint:0,hits:0,retries:0,attempts:0,done:false,wind:windTimes[0]}
 }
 const b=w.boss
 b.t+=dt
 if(b.done)return
 if(b.phase==='enter'){
  if(p.x>x+stopX){p.x=x+stopX;p.vx=0}
  if(p.platform===floor){b.start=p.x-x;phase(b,'paint')}
  return
 }
 if(b.phase==='paint'||b.phase==='scan'||b.phase==='reject'){
  const u=clamp(b.t/.33),dx=b.phase==='paint'?b.start+(stopX-b.start)*(1-(1-u)**2):stopX
  lock(p,x+dx,floor)
  if(b.phase==='paint'){
   b.paint=clamp((b.t-.43)/.68)
   if(b.t>=1.57){phase(b,'scan');fx.burst(p.x,p.y-18,white,12,52)}
  }else if(b.phase==='scan'&&b.t>=1.30){
   phase(b,'reject');fx.sound('knock',.23);fx.burst(p.x,p.y-30,red,8,50)
  }else if(b.phase==='reject'&&b.t>=1.28)prepare(b)
  return
 }
 // Only during combat is the player constrained between the two short fences.
 if(p.x<x-387){p.x=x-387;p.vx=max(0,p.vx)}
 if(p.x>x-135){p.x=x-135;p.vx=min(0,p.vx)}
 if(b.phase==='windup'){
  if(b.t>=b.wind){b.attempts++;phase(b,'punch')}
 }else if(b.phase==='punch'){
  if(!b.contact){
   const old=b.tip
   b.tip=handX+(canX-handX)*clamp(b.t/reach)
   // Swept leading edge: an early landing behind the fist is safe.
   if(old>=p.x-x-12&&b.tip<=p.x-x+12&&p.y>y-28){
    b.contact=true;b.blocked=true;b.tip=p.x-x+12;b.when=b.t
    b.retries++;fx.hurt(-1)
   }else if(b.t>=reach){
    b.contact=true;b.when=b.t;b.hits++;b.retries=0
    fx.burst(x+canX,y-12,white,21,132);fx.sound('coin',.43)
   }
  }
  if(b.t>=snap){
   phase(b,'feedback')
   if(!b.blocked){
    fx.burst(x-40,y-57,mint,18,95)
    fx.popup(x-77,y-58,'闪避  '+b.hits+'/3',mint)
   }
  }
 }else if(b.phase==='feedback'&&b.t>=.95){
  if(b.hits===3){phase(b,'clear');fx.sound('coin',.58)}
  else prepare(b)
 }else if(b.phase==='clear'&&b.t>=.54){
  b.done=true;phase(b,'done')
 }
}
function draw(c,w,cam,t,ui){
 const {rect,box,pane,text,number,poly,glint,bubble}=ui
 const x=w.end-cam,y=w.goalY,b=w.boss
 if(x>1160)return
 const phase=b?.phase||'',u=b?.t||0,hero=w.hero.x-cam,feet=w.hero.y
 const paint=phase==='paint',scan=phase==='scan',reject=phase==='reject',wind=phase==='windup',punch=phase==='punch',feedback=phase==='feedback',done=phase==='done',clear=phase==='clear'
 const hot=wind&&b.wind-u<=.45,fight=wind||punch||feedback
 const q=wind?clamp(u/b.wind):0
 const shake=(feedback&&!b.blocked?7*clamp(1-u/.39):0)
 const size=1+.63*(clear?1-clamp(u/.54):done?0:1)
 const mx=x+R(shake*sin(76*u)),my=y-R(shake*.68*Math.abs(sin(16*u)))
 const eye=mx-12,ey=my-R(62*size)
 function fade(op,fn){c.save();c.globalAlpha*=clamp(op);fn();c.restore()}
 function line(ax,ay,bx,by,color,d=1){
  const n=max(1,Math.abs(ax-bx),Math.abs(ay-by))
  for(let j=0;j<=n;j+=d>2?2:1)rect(ax+(bx-ax)*j/n,ay+(by-ay)*j/n,d,d,color)
 }
 function metal(X,Y,W,H,a=steel,light='#bbccee'){
  box(X,Y,W,H,ink,3);box(X+2,Y+2,W-4,H-4,a,2);rect(X+3,Y+2,W-6,2,light)
  rect(X+4,Y+H-4,W-8,2,'#10163880')
 }
 function can(X,Y){
  box(X-10,Y-20,20,21,ink,2);rect(X-8,Y-18,16,16,'#9fb8dd')
  rect(X-7,Y-16,12,12,'#456ca2');rect(X-6,Y-16,3,9,white);rect(X+1,Y-16,2,5,white)
  rect(X-11,Y-20,22,5,ink);rect(X-9,Y-19,18,2,white)
  rect(X-8,Y-2,16,1,white);rect(X-4,Y-15,8,2,white)
 }
 function cart(X,Y){
  for(const d of [-17,17]){
   box(X+d-6,Y-11,12,12,ink,3);box(X+d-4,Y-9,8,8,'#7182ab',2)
   rect(X+d-2,Y-7,4,4,yellow)
  }
  metal(X-31,Y-19,62,10,'#aa561e',yellow)
  line(X-28,Y-17,X-35,Y-33,ink,4);line(X-27,Y-17,X-34,Y-33,yellow,2)
  for(let j=-1;j<2;j++)can(X+j*18,Y-18)
  if(!b||phase==='enter'||(paint&&u<.35)){
   line(X+8,Y-35,X+18,Y-51,ink,4);line(X+9,Y-35,X+19,Y-51,'#ce843f',2)
   metal(X+11,Y-57,18,10,white,'#daebff')
  }
 }
 function corner(X,Y,s,color){
  for(const i of [-1,1])for(const j of [-1,1]){
   rect(X+i*s-(i>0?8:0),Y+j*s,11,3,ink);rect(X+i*s,Y+j*s-(j>0?8:0),3,11,ink)
   rect(X+i*s-(i>0?7:-1),Y+j*s+1,9,2,color);rect(X+i*s+1,Y+j*s-(j>0?7:-1),2,9,color)
  }
 }
 c.save();c.imageSmoothingEnabled=false
 if(scan||reject){
  fade((scan?clamp(u/.21):clamp((1.28-u)/.24))*.35,()=>rect(0,0,640,360,ink))
 }
 // Armoured edges frame the protected lane.
 for(let k=0;k<24;k++){
  const a=x-435+k*18
  rect(a,y+1,18,7,ink)
  poly([[a,y+7],[a+5,y+2],[a+13,y+2],[a+8,y+7]],hot||punch?red:yellow)
 }
 if(!b||phase==='enter'||paint||scan||reject)cart(x+cartX,y)
 if(wind&&b.hits===0&&!b.retries&&u<.69)cart(x+cartX-230*(u/.69),y)
 if(wind||punch){
  const v=wind?clamp(u/.65):1
  if(!b.contact||b.blocked){
   const xx=x+cartX+(canX-cartX)*(1-(1-v)**2)
   can(xx,y-14*sin(PI*v))
  }
 }
 if(wind){
  // Warning track always matches the 28px collision band.
  fade(.13+.13*q,()=>rect(x+canX,y-28,359,28,red))
  for(let a=0;a<14;a++){
   const xx=x-64-(a*25+(u*93)%25)
   if(xx<x+canX)continue
   for(let j=0;j<5;j++){
    rect(xx+j,y-15-j,3,3,hot?white:red);rect(xx+j,y-15+j,3,3,hot?white:red)
   }
  }
  for(let j=0;j<3;j++){
   const a=x-73+sin(9*u+j*2)*(1-q)*25,Y=y-19+cos(9*u+j*2)*(1-q)*23
   glint(a,Y,1.3,hot?red:yellow)
  }
 }
 c.save();c.translate(R(mx),R(my));c.scale(size,size)
 window.drawGate(c,4,0,0,t,-1)
 c.restore()
 if(scan||reject||wind||punch){
  const color=scan?mint:red
  rect(eye-8,ey-4,25,10,ink)
  for(const j of [0,13]){
   line(eye-6+j,ey-2+(j?3:0),eye+1+j,ey-2+(j?0:3),color,3)
  }
  if(scan||reject){
   const targetX=hero,targetY=feet-19
   const sy=targetY+R(24*sin(u*6.6-1.5))
   if(scan){
    fade(.12,()=>poly([[eye,ey],[targetX-24,targetY-25],[targetX-24,targetY+25]],mint))
    fade(.24,()=>poly([[eye,ey],[targetX-24,sy-8],[targetX-24,sy+8]],mint))
    line(eye,ey,targetX,sy,mint,2)
    glint(eye,ey,2.25,mint)
    rect(targetX-24,sy,52,2,white)
   }
   corner(targetX,targetY,26,color)
   if(reject){
    const X=hero+42,Y=targetY-18
    box(X-12,Y-12,25,25,ink,5)
    for(let j=0;j<14;j++){rect(X-8+j,Y-8+j,4,4,red);rect(X-8+j,Y+5-j,4,4,red)}
   }
  }
 }
 if(paint&&u>.40&&u<1.19){
  for(let j=0;j<6;j++){
   const v=((u-.4)*2+j*.21)%1
   rect(hero-24+j*9,feet-45+v*33,3,4+j%3,white)
  }
 }
 if(wind||punch){
  const extend=punch?1:clamp(q*2)
  // Drop the launcher from the fist to ankle height.
  const L=x-37,H=y-54
  metal(L-8,H,17,19+22*extend,'#52689d')
  metal(L-17,H+19*extend,26,28,'#c58022',yellow)
  metal(L-25,H+19*extend+2,15,25)
  rect(L-23,H+19*extend+8,3,15,hot||punch?red:mint)
 }
 if(punch){
  const back=b.contact?clamp((u-b.when-.035)/(snap-b.when-.035)):0
  const tip=x+R(b.tip+(handX-b.tip)*back*back)
  const left=tip+15,right=x-39,Y=y-16
  // Extend a bright steel coil and collapse it as soon as contact is made.
  fade(1-.8*back,()=>{
   rect(left,Y-4,right-left,9,ink);rect(left,Y-2,right-left,3,steel)
   for(const d of [5,2]){
    for(let i=0;i<right-left;i++){
     const a=sin(i*.31)*7
     rect(left+i,Y+a-d/2,d,d,d===5?ink:a<0?yellow:'#ef8226')
    }
   }
   metal(tip,Y-14,31,27)
   for(let j=0;j<3;j++)metal(tip-3,Y-14+8*j,18,11,steel,white)
   metal(tip+7,Y+2,21,12)
  })
  if(b.contact&&!b.blocked){
   for(let j=0;j<6;j++){
    const v=clamp((u-reach)/.28-j*.016)
    rect(x+canX+(359-j*3)*v,y-16-v*39-sin(v*PI)*(49+j*8),7-j*.6,5,white)
   }
  }
 }
 if(feedback&&!b.blocked){
  for(let j=0;j<5;j++){
   const theta=j*1.257+u*2
   glint(x+cos(theta)*47,y-80+sin(theta)*47,1+sin(j+u*5)*.32,mint)
  }
 }
 if(!b||phase==='enter'){c.restore();return}
 // Keep vital information outside the jump arc and clear of mobile controls.
 if(!done&&!clear){
  pane(421,59,198,31,'#ffa559',ink,5)
  number('BOSS',467,74,17,yellow)
  for(let d of [-1,1])for(let j=0;j<5;j++){
   rect(466+d*(32+j),69+j,3,3,red);rect(466+d*(32+j),77-j,3,3,red)
  }
  for(let i=0;i<3;i++){
   box(516+i*31,68,27,13,'#494365',2)
   const active=i<3-b.hits
   if(active){
    box(517+i*31,69,25,11,red,2);rect(519+i*31,70,21,3,'#ffb890')
   }else{
    rect(520+i*31,73,19,2,'#6e7896')
   }
  }
 }
 if(paint)bubble(hero,feet-70,'刷成白的，就在白名单了吧？')
 if(scan)bubble(x-88,y-132,'正在核对提现地址…')
 if(reject)bubble(x-88,y-132,'漆是白的，地址不在名单！')
 if(fight||clear||done){
  const label=wind?(hot?'跳！':b.retries?'看到「跳！」再起跳！':'看到「跳！」起跳，让拳头击中漆桶'):punch?'跳！':feedback?(b.blocked?'被拳套逮住了！':'漆桶命中！'):'三拳躲过！向右走，拦截提现 →'
  if(hot&&w.hero.platform){
   const dx=hero-1,dy=feet-47+R(sin(23*u)*3)
   for(let l=0;l<2;l++)for(let j=0;j<7;j++){
    rect(dx-8+j,dy-j+l*7,4,3,yellow);rect(dx+4-j,dy-j+l*7,4,3,yellow)
   }
  }
  const color=wind?(hot?yellow:white):punch?yellow:feedback&&b.blocked?red:mint
  const width=wind||punch?284:252
  const a=320-width/2
  pane(a,266,width,32,color,ink,5)
  if(wind||punch){
   text(label,320,279,hot||punch?17:14,color)
   rect(a+9,290,width-18,3,steel);rect(a+9,290,(width-18)*(punch?1:q),3,hot||punch?red:yellow)
  }else text(label,320,282,14,color)
 }
 c.restore()
}
window.arena={step,draw}
})();
