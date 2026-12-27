// Each miss is driven by the same clock as the sound. Nothing advances while paused.
;(()=>{
'use strict'
const {round:R,floor:F,min,max,sin,cos,PI,sqrt,abs}=Math,TAU=2*PI
const {duration,surface,iris}=window.lakeMiss
const captions=['说好的水上漂呢？','怎么把我退回了？！','喂？客服被压扁了！','手机进雪，保修吗？','城堡还包送我上天？','撤的是授权，怎么掉的是我？！']
const ink='#121430',white='#fffbed',yellow='#ffd139',cyan='#78eaff',navy='#315397',red='#f64146'
const unit=x=>max(0,min(1,x))
const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))}
function line(c,x,y,X,Y,s,col){
 const n=max(1,R(max(abs(x-X),abs(y-Y))))
 for(let j=0;j<=n;j++)px(c,x+(X-x)*j/n-s/2,y+(Y-y)*j/n-s/2,s,s,col)
}
function dot(c,x,y,r,col){
 r=R(r)
 for(let j=-r;j<=r;j++){const w=R(sqrt(r*r-j*j));px(c,x-w,y+j,2*w+1,1,col)}
}
function gem(c,x,y,w,h,col){
 for(let j=-h;j<=h;j+=2){const a=R(w*(1-abs(j)/h));px(c,x-a,y+j,2*a+2,2,col)}
}
function sparkle(c,x,y,r,col){
 px(c,x-r,y-1,2*r+1,3,col);px(c,x-1,y-r,3,2*r+1,col);px(c,x-1,y-1,3,3,white)
}
function stun(c,x,y,time){
 for(let j=0;j<3;j++){
  const a=TAU*j/3+time*9
  sparkle(c,x+cos(a)*19,y-45+sin(a)*5,4,j===0?white:yellow)
 }
}
function bang(c,x,y,t,col){
 if(t<0||t>.29)return
 const k=unit(t/.29)
 for(let i=0;i<13;i++){
  let a=i*TAU/13,r=10+k*52,s=r+(1-k)*(i%2?22:14)
  line(c,x+r*cos(a),y+r*sin(a),x+s*cos(a),y+s*sin(a),3,i%2?white:col)
 }
}
function envelope(c,x,y,s,live=false){
 c.save();c.translate(R(x),R(y));c.scale(s,s)
 px(c,-27,-15,54,32,ink);px(c,-25,-13,50,28,'#fce2ad')
 for(let side of [-1,1]){
  line(c,side*25,14,0,-3,2,'#bf7356')
  line(c,side*25,-12,0,4,3,ink)
  line(c,side*24,-12,0,2,2,white)
 }
 for(let i=-24;i<24;i+=8)for(let k of [-1,1])px(c,i,k*12,5,2,i%16?red:'#237bd9')
 if(live){
  px(c,-17,-9,34,19,red);px(c,-15,-7,30,15,white)
  c.fillStyle='#c31f39';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 12px "Noto Sans CJK SC","PingFang SC",sans-serif';c.fillText('退回',0,0,27)
 }else dot(c,0,3,3,red)
 c.restore()
}
function gear(c,x,y,a,s){
 for(let j=0;j<8;j++){
  let b=a+PI*j/4,X=x+cos(b)*s,Y=y+sin(b)*s
  px(c,X-.25*s,Y-.25*s,s*.55,s*.55,ink)
  px(c,X-.17*s,Y-.17*s,s*.36,s*.36,'#c5d8ff')
 }
 dot(c,x,y,.91*s,ink);dot(c,x,y,.79*s,'#93aacb');dot(c,x,y,.64*s,navy);dot(c,x,y,.43*s,'#ffb441');dot(c,x,y,.24*s,ink)
}
function flakes(c,x,y,t,stage){
 if(t<0||t>1.22)return
 const tone=[cyan,white,'#ffb447',white,'#ff5b35',cyan][stage]
 c.save();c.globalAlpha=unit((1.22-t)*3.5)
 for(let j=0;j<23;j++){
  const k=j%2?-1:1,v=37+j*31%148,h=90+j*73%190
  const X=R(x+k*(v*t+7)),Y=R(y+t*(318*t-h)),s=2+j%4
  if(Y>369)continue
  if(stage===1&&j%4===2)envelope(c,X,Y,.36)
  else if(stage===2&&j%6===2)gear(c,X,Y,t*9+j,7)
  else if(stage===3){dot(c,X,Y,s+1,'#779feb');dot(c,X-1,Y-1,s,white)}
  else if(stage===5){
   gem(c,X,Y,s,s*2,navy);gem(c,X,Y-2,s-1,s*2-1,j%2?cyan:'#bbf7ff')
   px(c,X-1,Y-s,2,s,white)
  }else if(j%3===0)sparkle(c,X,Y,s,tone)
  else{px(c,X-1,Y-1,s+2,s+2,ink);px(c,X,Y,s,s,j%2?tone:yellow)}
 }
 c.restore()
}
function mail(c,x,t,f,face){
 // A stamped envelope catches him. Its wings carry it back to the sender.
 const u=unit(t/.54),s=unit((t-.31)/.91),d=x>430?1:-1
 const X=R(x+s*s*d*277),Y=R(257-29*sin(u*PI)-143*s*s)
 for(let k of [-1,1])for(let j=0;j<3;j++){
  const end=Y-10+j*8+sin(f*.93)*12
  line(c,X+k*31,Y+j*5-7,X+k*(61-6*j),end,8,navy)
  line(c,X+k*31,Y+j*5-8,X+k*(60-6*j),end-1,5,white)
 }
 window.drawThief(c,X,Y-4+s*28,1.19,'panic',f,face)
 envelope(c,X,Y+8,1.35,t>.13)
}
function press(c,x,t,f,face){
 const u=unit((t+.25)/.28),open=unit((t-.24)/.27)
 // Interlocking horizontal presses meet on a single tick. The thief springs out edge-on.
 if(t>=0&&t<.18){
  c.save();c.translate(x,258);c.scale(1-.68*unit(u*u),1+.5*u)
  window.drawThief(c,0,0,1.25,'hit',f,face);c.restore()
 }
 if(t<.6)for(let k of [-1,1]){
  let X=R(x+k*(108-87*u+open*132))
  gear(c,X+k*20,235,k*f*.18,22)
  px(c,X-15,205,30,59,ink);px(c,X-12,208,24,53,'#afc0db')
  px(c,X-10,211,20,46,'#60446c');px(c,X-8,215,16,38,yellow)
  for(let j=0;j<3;j++)line(c,X-6,225+j*11,X+6,217+j*11,4,ink)
 }
 if(t>.18&&t<1.15){
  const z=(t-.18)/.97
  c.save();c.translate(x+44*z,228-77*4*z*(1-z)+160*z*z)
  c.scale(1.5,.26+z*.21);window.drawThief(c,0,0,1,'out',f,face);c.restore()
 }
}
function snow(c,x,t,f,face){
 const z=unit(t/.92),X=x+106*z*z,Y=242-49*4*z*(1-z)+165*z*z,r=29+12*z
 dot(c,X,Y,r+3,navy);dot(c,X,Y,r+1,'#8bc9fc');dot(c,X-1,Y-3,r-2,white)
 c.save();c.translate(R(X),R(Y));c.rotate(R(z*24)*PI/8)
 window.drawThief(c,0,22,1.09,'panic',f,face)
 for(let j=0;j<9;j++){
  const a=j*TAU/9
  dot(c,cos(a)*(r-2),sin(a)*(r-2),7,'#cbebff');dot(c,cos(a)*(r-2)-1,sin(a)*(r-2)-2,5,white)
 }
 c.restore()
}
function castle(c,x,t,f,face){
 // The portcullis kicks him over the battlements.
 const lift=unit(t/.29),k=unit((t-.08)/1.04),d=x>400?-1:1
 const X=x+d*203*k,Y=246-139*4*k*(1-k)+150*k*k
 if(t<.74){
  const base=R(291-42*sin(PI*lift)-13*lift+unit((t-.29)/.43)*126)
  for(let j=-2;j<=2;j++){
   px(c,x+13*j-6,base,12,90,ink);px(c,x+13*j-4,base,8,90,'#a65a40');px(c,x+13*j-3,base,2,90,'#ffbe65')
  }
  for(let j of [0,28]){px(c,x-36,base+j,72,11,ink);px(c,x-34,base+j+2,68,6,'#8da7d6')}
  dot(c,x,base+20,15,ink);window.binance(c,x,base+20,21,yellow)
 }
 if(k<1){
  for(let j=1;j<=6;j++)sparkle(c,X-d*j*6,Y-16+sin(j+f*.31)*5,5-j*.5,j%2?red:yellow)
  c.save();c.translate(R(X),R(Y-17));c.rotate(R(k*32)*PI/8)
  window.drawThief(c,0,19,1.13,'hit',f,face);c.restore()
 }
}
function cave(c,x,t,f,face){
 const u=unit(t/.14)
 if(t<.39){
  const h=R(44*u),w=R(33*u)
  gem(c,x,228,w+4,h+4,navy);gem(c,x,228,w,h,'#72cdfe')
  window.drawThief(c,x,251,1.18,'hit',f,face)
  c.save();c.globalAlpha=.44;gem(c,x,228,w,h,cyan);c.restore()
  for(let side of [-1,1]){
   line(c,x,228-h,x+w*side,228,3,white)
   line(c,x+w*side,228,x,228+h,3,'#cefaff')
   line(c,x+side*3,228-h+6,x+side*w*.6,228,2,cyan)
  }
  if(t>.09)for(let j=0;j<4;j++){
   const a=j*PI/2+.28
   line(c,x,228,x+cos(a)*11,228+sin(a)*12,2,white)
   line(c,x+cos(a)*11,228+sin(a)*12,x+cos(a+.28)*29,228+sin(a+.28)*30,2,white)
  }
 }else{
  const d=t-.39
  window.drawThief(c,x,252-173*d+647*d*d,1.17,'out',f,face)
 }
}
function draw(c,e,cam,face,lost,coin){
 if(e.stage===0){window.lakeMiss.draw(c,e,cam,face,lost,coin);return}
 const n=e.stage,t=e.t,f=F(t*24),x=R(e.landing-cam),z=unit((t-.16)/.915)
 const X=R(e.x-cam+(e.landing-e.x)*(1-(1-unit(z*2.3))**2)),Y=surface-R(148*4*z*(1-z))
 const dt=t-.965,impact=dt-(n===5?.39:0),col=[cyan,white,yellow,white,'#ffc839',cyan][n]
 c.save()
 bang(c,R(e.x-cam),surface-18,t,col)
 if(dt<0){
  if(t>.16){
   for(let j=0;j<5;j++)px(c,X+(j%2?1:-1)*(24+j%3*4),Y-11-j*5,2,5+abs(2*z-1)*7,white)
   if(z>.26&&z<.74)stun(c,X,Y,t)
  }
  window.drawThief(c,X,Y,1+.22*sin(PI*z),t<.16?'hit':'panic',f,face)
 }
 if(n===2&&dt>-.25)press(c,x,dt,f,face)
 else if(n===5&&dt>=0)cave(c,x,dt,f,face)
 else if(dt>=0){
  if(n===1)mail(c,x,dt,f,face)
  if(n===3)snow(c,x,dt,f,face)
  if(n===4)castle(c,x,dt,f,face)
 }
 const y=n===5?228:249
 bang(c,x,y,impact,col);flakes(c,x,y,impact,n)
 if(impact>0&&impact<.92){
  let u=impact/.92
  for(let j=0;j<lost;j++)coin(x+(j?-1:1)*(20+64*u),y-91*4*u*(1-u)+142*u*u,1.22,u*10+j)
 }
 c.restore()
}
window.fallFx={duration,surface,iris,captions,draw,stun}
})()
