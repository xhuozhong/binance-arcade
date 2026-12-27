// Original ice-lake miss animation. Time is driven by simulation ticks, including the iris.
;(()=>{
'use strict'
const {round:r,sin,cos,floor,PI,sqrt,abs,max,min}=Math
const unit=n=>max(0,min(1,n))
const surface=330,secondImpact=1.06,duration=2.57
function draw(c,event,cam,face,lost,coin){
 const t=event.t,dt=t-secondImpact
 const x=r(event.x-cam),dir=face||1
 const navy='#102044',ice='#c5fdff',foam='#fffefa',water='#36d7fa',deep='#007dc8'
 const px=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(r(x),r(y),r(w),r(h))}
 function cross(x,y,s,col){
  px(x-3*s,y-s,6*s,2*s,col);px(x-s,y-3*s,2*s,6*s,col);px(x-s,y-s,2*s,2*s,foam)
 }
 // An elliptical wake made of separated pixel segments.
 function rings(X,age){
  for(let j=0;j<3;j++){
   const u=(age-.15*j)/.82
   if(u<0||u>1)continue
   c.globalAlpha=(1-u*u)*.96
   const w=13+u*(j===0?77:60)
   for(let k=0;k<38;k++){
    if((k+j)%7===3)continue
    let a=k*PI/19,xx=X+cos(a)*w,y=surface+2+sin(a)*w*.135
    const ww=3+abs(sin(a))*w*.14
    px(xx-ww/2,y+2,ww,2,deep);px(xx-ww/2,y,ww,2,k%5?foam:water)
   }
  }
  c.globalAlpha=1
 }
 function splash(X,age,scale){
  if(age<0||age>.94)return
  const u=unit(age/.53),peak=sin(PI*sqrt(u))
  // Three layers of foam on each lobe of the splash.
  if(u<1)for(const d of [-1,1]){
   for(let j=0;j<18;j++){
    const dist=scale*(j*2+u*28),a=j/17
    const h=scale*peak*(12+34*(1-abs(2*a-1))**1.5+12*sin(a*PI*3.4)**4)*(1-a*.4)
    const x=X+d*(2+dist),w=max(2,2.6*scale)
    px(x,surface-h,w,h+2,deep)
    px(x,surface-h,w,max(2,h*.73),water)
    px(x,surface-h,w,max(2,h*.31),ice)
    px(x,surface-h-2,w,4,foam)
   }
  }
  // Fixed launch vectors and constant downward acceleration keep every droplet on an arc.
  for(let k=0;k<32;k++){
   const d=k%2?1:-1,tt=age-.019*(k%5)
   if(tt<0)continue
   const speed=120+k*73%238,vx=24+k*37%122
   const yy=surface+scale*(tt*tt*425-speed*tt),xx=X+d*scale*(vx*tt+4+k%9)
   if(yy>surface)continue
   const size=k%3===1?4:2
   px(xx-1,yy,size+2,size+3,deep);px(xx,yy-1,size,size+2,water);px(xx,yy-2,size,2,foam)
   if(k%6===0&&abs(850*tt-speed)<65)cross(xx,yy,1,foam)
  }
 }
 c.save()
 // Brief hold, then pop above the dock. The second impact lines up with the supplied cue.
 const u=max(0,(t-.18)/(secondImpact-.18)),height=125*4*u*(1-u)
 const X=r(x+(event.landing-event.x)*unit(u*2.3)*(2-unit(u*2.3)))
 const Y=surface-r(height)
 rings(x,t)
 if(t<.21){
  for(let j=0;j<9;j++){
   const a=-PI*(j+.5)/9
   for(let i=0;i<4;i++)px(x+(26+50*t+i*3)*cos(a),surface-17+(26+50*t+i*3)*sin(a),3,3,i>1?'#ffbd34':foam)
  }
 }
 if(dt<.09){
  c.save();c.beginPath();c.rect(0,0,640,surface+1);c.clip()
  if(t>.18&&dt<0){
   for(let j=0;j<5;j++){
    let y=Y-18+sin(j*2.3+t*6)*14
    px(X+(j%2?1:-1)*(23+j%3*3),y,2,4+abs(2*u-1)*7,foam)
   }
  }
  const pose=t<.18?'hit':dt<-.07?'panic':'out'
  window.drawThief(c,X,Y,1+.19*sin(PI*unit(u)),pose,floor(t*24),dir)
  c.restore()
  if(u>.30&&u<.72){
   for(let j=0;j<3;j++){
    let a=j*2*PI/3+u*8
    cross(X+cos(a)*21,Y-49+sin(a)*5,1.35,'#ffcb23')
   }
  }
 }
 splash(x,t,.53)
 if(dt>=0){
  rings(X,dt);splash(X,dt,1.24)
  for(let j=0;j<10;j++){
   let b=(dt-j*.076)/.54
   if(b<0||b>1)continue
   let xx=X+sin(7*b+4*j)*6+((j*13)%28-14),yy=surface+25-30*b,h=j%3+2
   px(xx-h,yy-h+1,h*2,h*2,deep);px(xx-h,yy-h,h*2,h*2,ice)
   px(xx-h+1,yy-h+1,h*2-2,h*2-2,water);px(xx-1,yy-h,2,2,foam)
  }
  if(lost&&dt<.77){
   for(let j=0;j<lost;j++){
    const z=dt/.77
    coin(X+(j?-1:1)*(9+z*53),surface-6-4*z*(1-z)*(76-j*18),1.13,dt*14+j)
   }
  }
 }
 c.restore()
}
// Close on the water, then open on the respawn flag. Quantized eight-pixel rows.
function iris(c,x,y,fraction){
 if(fraction>=1)return
 const rad=760*unit(fraction)
 c.fillStyle='#080f23'
 for(let i=0;i<360;i+=6){
  const h=abs(i+3-y),w=rad<=h?0:r(sqrt(rad*rad-h*h)/6)*6
  const left=max(0,r(x)-w),right=min(640,r(x)+w)
  c.fillRect(0,i,left,6);c.fillRect(right,i,640-right,6)
 }
}
window.lakeMiss={duration,surface,draw,iris}
})()
