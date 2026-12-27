// Local coordinates follow cast.js. Facing right, origin at the feet, one unit per pixel.
;(()=>{
'use strict'
const ink='#100d23',white='#fffdf5',aqua='#5af8ff',pale='#b9ffff',gold='#ffce24'
const {round:R,abs,min,max,floor:F,sin,PI}=Math
function rect(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(R(x),R(y),w,h)
}
function cut(c,x,y,w,h,k,color){
 rect(c,x+k,y,w-2*k,h,color)
 rect(c,x,y+k,w,h-2*k,color)
 if(k>=3)rect(c,x+1,y+1,w-2,h-2,color)
}
function stroke(c,x,y,u,v,w,color){
 const n=max(abs(x-u),abs(y-v),1),d=F(w/2)
 for(let i=0;i<=n;i++)rect(c,x-d+(u-x)*i/n,y-d+(v-y)*i/n,w,w,color)
}
function flash(c,x,y,s){
 rect(c,x-s,y,2*s+1,1,white);rect(c,x,y-s,1,2*s+1,white)
 rect(c,x-1,y-1,3,3,white)
}
function head(pose,i){
 if(pose==='run')return [2,[0,1,2,1,0][i%5]]
 if(pose==='panic')return [i%12<6?-2:0,[0,0,1,2,1,0][i%6]]
 return ({jump:[1,0],fall:[-1,1],land:[0,4],skid:[-3,2],hit:[-1,0],sad:[1,1],out:[1,2]})[pose]||[0,F(i/9)%2]
}
function key(c,pose,i,turn){
 const [,bob]=head(pose,i)
 const x=17,y=-43+bob+(pose==='jump'?-2:pose==='fall'?2:0)
 // Fold the right arm up, with a fist visibly wrapped around the shank.
 stroke(c,10,-14+bob,x+2,-21+bob,7,ink)
 stroke(c,x+2,-21+bob,x,y+2,6,ink)
 stroke(c,10,-14+bob,x+2,-21+bob,5,'#aebcde')
 stroke(c,x+2,-21+bob,x,y+2,4,white)
 for(const h of [0,7])rect(c,x-1,-28+bob-h,5,3,'#302d50')
 c.save();c.translate(x,y)
 if(turn>0&&turn<1){
  // Roll around the shaft, as if turning inside a lock.
  const roll=Math.cos(turn*PI*2)
  c.scale(1,(roll<0?-1:1)*(.38+.62*abs(roll)))
 }
 // Barrel, twin teeth, and a hollow octagonal bow with a warm bevel.
 const brass='#b75a09'
 for(const [d,col] of [[2,ink],[1,brass],[0,gold]]){
  rect(c,-23-d,-2-d,42+d*2,5+d*2,col)
  rect(c,8-d,1,4+d*2,7+d,col)
  rect(c,16-d,1,4+d*2,9+d,col)
 }
 rect(c,-24,-2,43,1,'#fffdeb')
 rect(c,8,2,1,6,'#fffeb5');rect(c,16,2,1,8,'#fffeb5')
 cut(c,-18,-5,6,11,1,ink);rect(c,-17,-4,4,9,brass);rect(c,-17,-4,3,8,gold);rect(c,-17,-4,1,7,white)
 for(const [d,col] of [[0,ink],[2,brass],[3,gold],[6,ink]]){
  const w=21-2*d,k=max(2,6-F(d/1.5))
  rect(c,-36+d+k,-10+d,w-2*k,w,col)
  rect(c,-36+d,-10+d+k,w,w-2*k,col)
  for(let j=1;j<k;j++)rect(c,-36+d+j,-10+d+k-j,w-2*j,w-2*k+2*j,col)
 }
 rect(c,-31,-8,10,2,'#fff59a');rect(c,-34,-4,2,8,'#fff59a')
 cut(c,-29,-3,7,7,2,'#c83134')
 cut(c,-28,-3,5,5,1,'#ff6252');rect(c,-28,-2,2,2,white)
 if(i%14<8)flash(c,-31,-7,i%7<3?3:2)
 else flash(c,18,-3,2)
 c.restore()
 cut(c,x-4,y-4,9,10,2,ink);cut(c,x-3,y-3,7,8,1,'#d0644e')
 cut(c,x-3,y-3,7,6,1,'#ffb778');rect(c,x-2,y-3,5,2,'#ffe3ac')
 rect(c,x,y-1,1,3,'#de7450');rect(c,x+2,y-1,1,3,'#de7450')
}
function support(c,pose,i,calling,face){
 const [dx,dy]=head(pose,i)
 c.save();c.translate(dx,dy)
 // Cushioned headband and a hinged boom mic.
 for(const [w,col] of [[5,ink],[3,'#176abe'],[1,aqua]]){
  stroke(c,-6,-27,-5,-34,w,col);stroke(c,-5,-34,-1,-38,w,col)
  stroke(c,-1,-38,8,-38,w,col);stroke(c,8,-38,12,-34,w,col)
  stroke(c,12,-34,13,-30,w,col)
 }
 rect(c,-1,-39,6,1,white)
 cut(c,11,-33,5,7,1,ink);rect(c,12,-32,3,5,'#2ac9ff')
 cut(c,-11,-32,11,13,3,ink);cut(c,-10,-31,9,11,2,'#1164d8')
 cut(c,-10,-31,8,9,2,aqua);cut(c,-9,-29,6,6,1,'#09418c')
 rect(c,-8,-30,4,1,white);rect(c,-7,-28,2,4,calling?gold:pale)
 const my=-20-(calling?i%2:0)
 for(const [s,k] of [[3,ink],[1,aqua]]){
  stroke(c,-6,-24,-3,my,s,k);stroke(c,-3,my,5,my,s,k)
 }
 cut(c,3,my-2,7,5,1,ink);rect(c,4,my-1,5,3,'#3a639a');rect(c,5,my-1,3,1,aqua)
 if(calling){
  for(let j=0;j<3;j++){
   const h=2+(i+3*j)%7,x=19+j*4
   rect(c,x-1,-24-F(h/2),4,h+2,ink)
   rect(c,x,-23-F(h/2),2,h,j===1?gold:aqua)
  }
 }
 c.restore()
 // A suspiciously shiny VIP pass on a turquoise lanyard.
 stroke(c,-3,-16+dy,0,-13+dy,2,aqua)
 stroke(c,5,-16+dy,1,-13+dy,2,aqua)
 c.save();c.translate(1+(i%8>3?1:0),-10+dy)
 if(face<0)c.scale(-1,1)
 cut(c,-8,-4,16,9,2,ink);cut(c,-7,-3,14,7,1,gold)
 rect(c,-5,-2,1,4,ink);rect(c,-4,2,1,1,ink);rect(c,-3,-2,1,4,ink)
 rect(c,-1,-2,1,5,ink);rect(c,1,-2,1,5,ink);rect(c,2,-2,2,1,ink)
 rect(c,4,-1,1,1,ink);rect(c,2,0,2,1,ink)
 c.restore()
}
function phone(c,pose,i,hidden){
 const [dx,dy]=head(pose,i)
 // Reuse the real boots, stride and scarf tails outside the cardboard case.
 const y=hidden?0:-7+dy
 if(!hidden){
  c.save();c.beginPath()
  c.rect(-20,-11,40,11);c.rect(-20,-35,9,24);c.clip()
  drawThief(c,0,0,1,pose,i,1)
  c.restore()
 }
 if(!hidden){
  // The giveaway red scarf sticks out behind the handset.
  for(let j=0;j<15;j++){
   const tx=-13-j,ty=y-14-R(sin((j-i)*.44)*j*.17+j*.2)
   rect(c,tx,ty,1,6,ink)
   if(j<14){rect(c,tx,ty+1,1,3,'#ed2242');rect(c,tx,ty+1,1,1,'#ff5b5d')}
   if(j<10){rect(c,tx,ty+5,1,4,ink);rect(c,tx,ty+6,1,2,'#b01331')}
  }
 }
 c.save();c.translate(0,y)
 if(hidden){
  c.save();c.globalAlpha*=.14+sin(i*.21)*.055
  for(let n=3;n>0;n--)cut(c,-14-2*n,-37-2*n,29+4*n,37+4*n,5,aqua)
  c.restore()
 }
 // Aerial, alert LED, camera notch, blue bezel and tiny side switches.
 rect(c,6,-41,4,6,ink);rect(c,7,-41,2,6,'#c6dcff')
 cut(c,5,-44,6,6,1,ink);cut(c,6,-43,4,4,1,hidden?aqua:'#ff4f4f')
 rect(c,7,-43,1,2,white)
 cut(c,-15,-37,31,37,4,ink);cut(c,-14,-36,29,35,3,'#2063c8')
 cut(c,-13,-36,27,33,3,'#58c1ff');cut(c,-12,-35,25,33,2,'#2872db')
 rect(c,-12,-36,21,1,'#d2f9ff');rect(c,-14,-33,1,19,'#8ed9ff')
 rect(c,-16,-27,2,7,ink);rect(c,15,-26,2,5,ink)
 cut(c,-12,-33,25,28,2,ink);cut(c,-11,-32,23,26,2,'#0751a6')
 cut(c,-10,-32,21,24,2,'#168de6')
 rect(c,-4,-33,10,3,ink);rect(c,-2,-32,5,1,'#6279a8')
 rect(c,-3,-4,7,2,ink);rect(c,-2,-4,5,1,pale)
 if(hidden){
  cut(c,-5,-24,11,12,3,ink);cut(c,-4,-23,9,10,3,pale);cut(c,-2,-21,5,7,1,'#168de6')
  cut(c,-7,-19,15,10,2,ink);cut(c,-6,-18,13,8,1,'#6bffe4')
  rect(c,-1,-17,3,3,ink);rect(c,0,-14,1,3,ink)
  flash(c,-11,-32,i%8<4?3:2)
 }else{
  // Keep all the original facial expressions visible through the cut-out.
  c.save();c.beginPath();c.rect(-10,-29,21,18);c.clip()
  drawThief(c,-2-dx,7-dy,1,pose,i,1);c.restore()
  rect(c,-9,-10,8,1,pale);rect(c,1,-10,6,1,pale)
  const hand=pose==='jump'?-21:pose==='fall'?-12:-15
  cut(c,12,hand-2,6,10,1,ink);cut(c,14,hand,7,7,2,ink)
  cut(c,15,hand+1,5,5,1,'#ffaf72');rect(c,16,hand+1,3,1,'#ffd5a4')
 }
 c.restore()
}
// Cache solid white variants, then reveal the wet paint one row at a time.
// Keep the mask, facial colours, ink edges and shadows legible against the snow.
const coatCache=new Map()
const coatPalette={
 0x201c39:0x92a4be,0x353357:0xd2dff1,0x52577b:0xeefaff,0x838aac:0xffffff,
 0xb3c6e0:0xe3edff,0xfff9e7:0xffffff,0x951c3f:0x8696b8,0xe32749:0xcddef1,
 0xff5048:0xf8ffff,0x703132:0x7f91af,0xa85033:0xa6b4c9,0xdd8941:0xd7e3f7,
 0xf4ae51:0xf3f9ff,0xffe588:0xffffff,0x214271:0xb3c6e0,0x327bbc:0xeaf6ff
}
function coat(pose,i){
 const [,dy]=head(pose,i)
 const k=pose+':'+(pose==='run'?i%10:i%12)+':'+dy+':'+(i%56>=53)
 if(coatCache.has(k))return coatCache.get(k)
 const canvas=document.createElement('canvas')
 canvas.width=40;canvas.height=36
 const ctx=canvas.getContext('2d')
 drawThief(ctx,20,36,1,pose,i,1)
 const pixels=ctx.getImageData(0,0,40,36),a=pixels.data
 for(let j=0;j<a.length;j+=4){
  const col=coatPalette[(a[j]<<16)|(a[j+1]<<8)|a[j+2]]
  if(col!==undefined){a[j]=col>>16;a[j+1]=(col>>8)&255;a[j+2]=col&255}
 }
 ctx.putImageData(pixels,0,0)
 coatCache.set(k,canvas)
 return canvas
}
function paint(c,pose,i,progress){
 const row=min(36,R(progress*39))
 if(row<36)drawThief(c,0,0,1,pose,i,1)
 if(!row)return
 c.drawImage(coat(pose,i),0,0,40,row,-20,-36,40,row)
 const [dx,dy]=head(pose,i)
 if(row>5){
  rect(c,-5+dx,-32+dy,5,2,white);rect(c,-4+dx,-31+dy,2,5,white)
  rect(c,6+dx,-34+dy,2,3,white)
 }
 if(row>19){
  for(let j=0;j<3;j++){
   const h=(i+j*7)%21
   if(h<11)rect(c,(j-1)*13,-14+h,2,3,white)
  }
 }
 if(progress<1){
  c.save();c.translate(R(8*sin(progress*PI*4)),min(-6,row-37))
  if(row>18)c.scale(1,-1)
  // Roller and bent handle.
  stroke(c,13,0,13,6,3,ink);stroke(c,13,6,3,6,3,ink)
  stroke(c,3,6,3,13,3,ink);stroke(c,13,0,13,6,1,'#b1cde7');stroke(c,13,6,3,6,1,'#b1cde7')
  cut(c,0,9,7,10,1,ink);rect(c,1,10,5,8,'#ff841e');rect(c,2,10,1,6,gold)
  cut(c,-13,-5,26,11,2,ink);cut(c,-12,-4,24,9,2,'#a1bcdb')
  cut(c,-11,-4,21,7,1,white)
  for(const x of [-9,-2,6])rect(c,x,2,2,4+abs(R(sin(i+x)*3)),white)
  c.restore()
 }
}
window.drawDressed=function(c,lv,x,y,scale=1,pose='idle',frame=0,face=1,style={}){
 const i=max(0,F(frame)||0)
 if(lv<1||lv>4){drawThief(c,x,y,scale,pose,i,face);return}
 c.save();c.imageSmoothingEnabled=false;c.translate(R(x),R(y));c.scale(face<0?-scale:scale,scale)
 if(lv===3)phone(c,pose,i,style.hidden)
 else if(lv===4)paint(c,pose,i,max(0,min(1,style.paint||0)))
 else{
  drawThief(c,0,0,1,pose,i,1)
  if(lv===1)key(c,pose,i,style.turn)
  else support(c,pose,i,style.call,face)
 }
 c.restore()
}
})()
