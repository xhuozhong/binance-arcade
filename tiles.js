// All art is drawn on the integer pixel grid. Collision planes start at local y = 0.
;(function(){
'use strict'
const {floor:F,round:R,sin,cos,min,max,PI}=Math,atlas=new Map()
const night='#181839',line='#282042',white='#fffdf4',blue='#779be0',gilt='#ffb734'
let c,W,H,rand
function bake(key,w,h,seed,paint){
 let a=atlas.get(key)
 if(a)return a
 let s=(0x17bfc541^Math.imul(seed,0x94a3291)^w^h*71)>>>0
 rand=n=>F(((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)*n)
 a=document.createElement('canvas');a.width=w;a.height=h
 c=a.getContext('2d');W=w;H=h
 paint()
 if(atlas.size>152)atlas.delete(atlas.keys().next().value)
 atlas.set(key,a)
 return a
}
function b(x,y,w,h,k){if(w<=0||h<=0)return;c.fillStyle=k;c.fillRect(F(x),F(y),F(w),F(h))}
function box(x,y,w,h,z,k){b(x+z,y,w-2*z,h,k);b(x,y+z,w,h-2*z,k)}
function seg(x,y,u,v,t,k){
 const d=max(1,Math.abs(u-x),Math.abs(v-y))
 for(let i=0;i<=d;i++)b(R(x+(u-x)*i/d),R(y+(v-y)*i/d),t,t,k)
}
function ring(x,y,r,k){for(let i=-r;i<=r;i++){let a=R(Math.sqrt(r*r-i*i));b(x-a,y+i,2*a+1,1,k)}}
function snow(x,y,w,thick=6){
 let edge=x+w
 b(x,y+2,w,thick-1,'#363661')
 b(x+1,y+1,w-2,thick-1,blue)
 b(x+2,y,w-4,thick-1,'#f6fdff')
 for(let a=x+1;a<edge-1;){
  let n=min(5+rand(8),edge-1-a),ht=thick-1+rand(4)
  box(a,y+1,n,ht+1,1,'#4e5f9a')
  box(a,y+1,n,ht,1,'#97b7f3')
  b(a,y+1,n,ht-2,'#dceeff')
  b(a,y+1,n,1+rand(3),white)
  if(a>x+2&&a+n<edge-1)b(a,y,n,1,rand(3)?'#fffefa':'#d2ebff')
  if(n>6)b(a+2,y+ht-3,2,1,'#faffff')
  a+=n
 }
}
function beam(x,y,w,h){
 b(x,y,w,h,'#2c1836');b(x+1,y,w-2,h,'#6a3240')
 b(x+2,y,w-4,h,'#b75c37');b(x+2,y,2,h,'#f69e52')
 for(let j=y+4;j<y+h;j+=9)b(x+3+rand(w-6),j,1,2+rand(8),'#813d36')
}
function bolt(x,y){
 box(x-3,y-3,7,7,1,night);box(x-2,y-2,5,5,1,'#9f5626')
 b(x-1,y-1,3,3,gilt);b(x-1,y-1,2,1,'#fff9aa')
}
function pier(ground){
 if(ground){
  let count=max(1,R((W-23)/64)),dx=(W-23)/count
  for(let i=0;i<=count;i++){
   let x=R(6+i*dx)
   if(dx>31){
    for(const d of [-1,1])if((i>0&&d<0)||(i<count&&d>0)){
     let u=x+4+d*min(22,F(dx/2-4))
     seg(x+1,33,u,10,6,night);seg(x+2,33,u+1,11,4,'#985034');seg(x+3,33,u+1,11,1,'#f7ad5a')
    }
   }
   beam(x,10,11,H-10)
   b(x+1,15,9,6,'#703041');b(x,23,11,4,line);b(x+1,24,9,1,'#a38975')
   for(let k=0;k<4;k++)b(x-5+rand(8),H-4-k*2,9+rand(9),1,k%2?'#75eaff':'#bfffff')
  }
 }
 box(0,3,W,13,2,night);b(1,6,W-2,8,'#69263a');b(2,7,W-4,5,'#be623e')
 b(2,8,W-4,2,'#ec9045');b(3,12,W-6,1,'#843235')
 for(let a=13;a<W-7;a+=25){b(a,5,1,9,'#653335');b(a+1,8,1,4,'#ffb967');b(a+6,11,10,1,'#9e4130')}
 let n=max(1,R((W-16)/61))
 for(let i=0;i<=n;i++){let x=8+R((W-16)*i/n)
  box(x-4,7,9,10,2,night);b(x-3,7,7,8,'#82443f');bolt(x,11)}
 snow(0,0,W,6)
}
function masonry(top,fort){
 const palette=fort?['#65568b','#6d6093','#736697','#665889']:['#956487','#895878','#9b6989','#895b80']
 b(2,top,W-4,H-top,'#302347')
 for(let y=top,r=0;y<H;y+=9,r++){
  for(let x=4-(r%2)*10;x<W-4;x+=21){
   let a=max(4,x),ww=min(W-4,x+20)-a
   b(a,y,ww,8,palette[rand(4)])
   b(a,y,ww,1,fort?'#9186b2':'#c78d9d');b(a,y+7,ww,1,'#50385d')
   if(ww>12)b(a+rand(6),y+2+rand(3),3+rand(5),1,rand(2)?'#ddd2eb20':'#21163b25')
  }
 }
 let count=F((W-8)/(fort?61:52));if(W>37)count=max(1,count)
 for(let n=0;n<count;n++){
  let x=R((n+.5)*W/count), y=top+19, h=fort?28:17
  ring(x,y,11,'#413159');b(x-11,y,23,h,'#423156')
  ring(x,y,10,fort?'#897baa':'#c28a9b');b(x-10,y,21,h,fort?'#716097':'#bd7e8f')
  for(let k=-2;k<=2;k++)seg(x+R(7*sin(k*.58)),y-R(7*cos(k*.58)),x+R(10*sin(k*.58)),y-R(10*cos(k*.58)),1,'#463457')
  ring(x,y,7,night);b(x-7,y,15,h,night)
  if(!fort||n%2===1){
   ring(x,y,5,'#ffb134');b(x-5,y,11,h-2,'#fb922b');b(x-4,y,9,h-3,'#ffd454')
   seg(x-4,y+2,x+1,y-3,2,'#fffec2');seg(x-4,y+11,x+4,y+3,1,'#fffab5')
   b(x-1,y-6,2,h+6,'#803a42')
   for(let k=0;k<h-3;k+=7)b(x-6,y+k,13,2,'#843c40')
   for(let i=0;i<3;i++){b(x-13-i*2,y-10-2*i,26+i*4,h+12+2*i,'#ffb74a0e')}
  } else {
   b(x-6,y,12,h,'#282147');for(let k=0;k<3;k++)b(x-5+k*4,y-4,2,h+4,'#594d77')
  }
  b(x-10,y+h,21,3,line);b(x-10,y+h,21,1,'#c496a1')
 }
 b(3,top,W-6,6,'#35204476');b(3,top,W-6,3,'#2d163c72')
}
function roof(ground){
 if(ground)masonry(19,false)
 box(0,5,W,14,2,night);b(2,7,W-4,10,'#721e4a')
 for(let a=2;a<W-3;a+=12){
  let w=min(12,W-2-a)
  for(let j=0;j<(ground?2:1);j++){
   let base=5+j*6
   box(a,base,w,6,1,'#b3294c');b(a+1,base,w-3,4,'#e63a54');b(a+2,base,w-6,2,'#ff7374')
   b(a+1,base+1,1,3,'#ff5967');b(a,base+4,1,2,'#6f2045')
   b(a+2,base+4,w-3,1,'#b2254c')
  }
 }
 if(!ground){b(1,11,W-2,5,'#853447');b(1,12,W-2,2,'#ef9d62');bolt(6,13);bolt(W-7,13)}
 snow(0,0,W,6)
}
function castle(ground){
 if(ground)masonry(16,true)
 box(0,4,W,12,1,night);b(1,6,W-2,7,'#6e5484');b(1,7,W-2,2,'#d3939e')
 for(let x=7;x<W-4;x+=17){b(x,8,1,5,'#553c64');b(x+1,9,1,4,'#a87b9d')}
 b(2,13,W-4,1,'#362447')
 for(let x=8;x<W-4;x+=33){b(x-4,6,8,10,'#382644');b(x-3,8,6,7,'#936251');bolt(x,11)}
 snow(0,0,W,6)
}
function industrial(ground){
 if(ground){
  b(1,10,W-2,H-10,night)
  let n=max(1,R((W-6)/49)),dx=(W-6)/n
  for(let i=0;i<n;i++)for(let y=14;y<H;y+=38){
   let a=3+R(dx*i),w=R(dx)
   b(a,y,w-1,37,'#554079');b(a+3,y+3,w-6,31,'#281c4d');b(a+5,y+7,w-10,24,'#34265d')
   for(let r=0;r<2;r++){
    const q=r?y+3:y+29,u=r?y+29:y+3
    seg(a+3,q,a+w-7,u,5,'#1f193e');seg(a+4,q,a+w-6,u,3,'#6a5895');seg(a+3,q,a+w-7,u,1,'#8d76b8')
   }
   b(a-1,y,7,37,'#513974');b(a,y,1,37,'#8066ab')
   for(let j=0;j<2;j++)b(a+1,y+3+j*28,2,2,'#c5b6ce')
  }
 }
 box(0,0,W,17,2,night)
 b(2,1,W-4,2,'#ffe886');b(2,3,W-4,5,'#3a254c')
 for(let x=0;x<W;x+=12)for(let i=0;i<5;i++)b(x+5-i,3+i,min(6,W-x-7+i),1,'#ffac19')
 b(2,9,W-4,5,'#70608b');b(2,9,W-4,1,'#b6a2ce');b(3,13,W-6,1,'#473555')
 let n=max(1,R((W-16)/34))
 for(let i=0;i<=n;i++)bolt(R(8+i*(W-16)/n),11)
}
function glacier(ground,cave){
 const pal=cave?['#111744','#1c2873','#303e9f','#4361dc','#439bfa','#4deeff','#daffff']:['#343660','#484979','#596398','#798bba','#94b8ed','#bae5ff','#fbffff']
 if(ground){
  b(2,8,W-4,H-8,pal[0])
  for(let y=6;y<H;y+=34)for(let x0=2;x0<W-3;){
   const w=min(14+rand(20),W-3-x0),len=30+rand(33)
   for(let i=0;i<w;i++){
    let u=i/w,hi=R(len*(1-Math.abs(.47-u)*1.1)),a=y+F(.25*i)
    b(x0+i,a,1,hi,pal[1]);b(x0+i,a,1,hi*.79,pal[2])
    if(u<.45)b(x0+i,a,1,hi*.88,pal[u<.13?1:3])
    if(u>.48&&u<.75)b(x0+i,a+hi*.42,1,hi*.21,pal[1])
    if(u>.29&&u<.42)b(x0+i,a+hi*.2,1,hi*.25,pal[4])
   }
   x0+=w
  }
  for(let a=6;a<W-4;a+=11+rand(19)){
   let len=6+rand(cave?25:12),w=4+rand(7)
   for(let j=0;j<w;j++){
    let h=F(len*(1-Math.abs(.5-j/w)*1.9))
    b(a+j,9,1,h+4,pal[0]);b(a+j,8,1,h+2,pal[j<w/2?4:3]);b(a+j,8,1,h*.5,pal[j<w/2?6:5])
   }
  }
 }
 box(0,2,W,12,2,pal[0]);b(2,4,W-4,8,pal[4])
 for(let i=2;i<W-6;i+=7)seg(i,11,i+4,7,1,pal[5])
 b(1,12,W-2,1,pal[2])
 snow(0,0,W,cave?6:8)
 if(!ground)for(let j=6;j<W-4;j+=9+rand(12)){
  let h=3+rand(6)
  for(let u=-2;u<=2;u++){
   b(j+u,12,1,h-Math.abs(u)*2,pal[1]);b(j+u,10,1,h-Math.abs(u)*2,u<0?pal[5]:pal[4])
  }
 }
}
function moving(){
 const x=F(W/2)
 box(0,0,W,17,2,night)
 b(2,1,W-4,2,'#f7ffe8')
 b(2,3,W-4,2,'#52eeec')
 b(1,6,W-2,8,'#2d3260');b(3,14,W-6,1,'#7666a9')
 for(let i=4;i<=W-8;i+=8)b(i,8,4,3,'#694784')
 box(x-15,4,31,12,2,'#182042')
 for(let j=-3;j<=3;j++){b(x+8-Math.abs(j),9+j,3,1,'#ffdb48');b(x-11+Math.abs(j),9+j,3,1,'#ffdb48')}
 b(x-5,9,10,2,'#ffdb48');if(W>50){bolt(6,10);bolt(W-7,10)}
}
window.drawTile=function(ctx,level,x,y,w,h,kind,time=0,seed=0){
 w=max(1,R(w));h=max(1,R(h))
 const ground=kind==='ground'
 if(!ground)h=min(h,22)
 if(x+w<0||y>ctx.canvas.height||y+h<0||x>ctx.canvas.width)return
 const id=[level,w,h,kind,seed|0].join(':')
 const tex=bake(id,w,h,seed,()=>{
  if(kind==='moving')moving()
  else if(level===0)pier(ground)
  else if(level===1)roof(ground)
  else if(level===2)industrial(ground)
  else if(level===4)castle(ground)
  else glacier(ground,level===5)
 })
 x=R(x);y=R(y)
 ctx.drawImage(tex,x,y)
 if(kind==='moving'&&w>16){
  ctx.fillStyle='#fffeca'
  ctx.fillRect(x+2+F((time*40)%max(1,w-12)),y+1,8,2)
 }
}
function pines(x,y,h){
 const t=R(h/8)
 beam(x-4,y-h+6,8,h-6)
 for(let k=0;k<5;k++){
  let a=y-h+R(h*k*.149),w=R(t*(.86+k*.32)),l=R(h*(.19+.027*k))
  for(let i=0;i<=l;i++){
   const span=F(i/l*w),s=i*3/l
   let j=(i%3===0&&i>4)?1:0
   b(x-span-j,a+i,2*span+2*j+1,3,'#172c52')
   b(x-span,a+i,2*span+1,2,'#0c4f72')
   b(x-span,a+i,span+1,1,'#177098')
   if(s>1&&s<2.2)b(x-span,a+i,2*span,1,'#46a7b9')
  }
  for(let j=-w+1;j<w;j++){
   const z=Math.abs(j)/w,top=a+R((l-2)*z),len=R((1-z)*l*.65+sin(j*.69)*1.2+2)
   b(x+j,top,1,len+1,j<0?'#99c6f4':'#648dc8')
   b(x+j,top,1,len*(j<0?.87:.52),j<0?'#f8ffff':'#c1e4ff')
   if(j>=0&&j%5===0)b(x+j,top,1,1,white)
  }
 }
}
function arrow(){
 beam(16,10,8,23)
 box(1,3,38,21,2,line);box(2,4,36,19,1,'#a34225')
 b(3,5,34,16,'#ff8831');b(4,5,32,15,'#d73133')
 for(let j=-6;j<=6;j++)b(19,12+j,12-R(1.75*Math.abs(j)),1,'#fffbd4')
 b(10,10,10,5,'#fffbd4')
 b(6,10,1,3,'#ffb947');b(33,10,1,3,'#ffb947')
 snow(1,0,38,3)
}
function lamp(){
 const x=36,y=27
 const halo=c.createRadialGradient(x,y,3,x,y,32)
 halo.addColorStop(0,'#ffee6ec9');halo.addColorStop(.6,'#ff9f331c');halo.addColorStop(1,'#ff994400')
 b(0,0,72,64,halo)
 b(x-2,33,5,25,line);b(x,37,1,21,'#b78957')
 box(x-4,55,9,5,1,night);b(x-3,56,7,1,gilt)
 box(x-7,y-8,15,17,2,night);b(x-5,y-6,11,11,'#ffac25');b(x-4,y-5,9,8,'#fff87f')
 b(x-3,y-5,6,6,'#ffffe9')
 b(x-6,y+6,13,1,'#d67b37')
 for(let i=0;i<6;i++){b(x-3-i,y-13+i,6+2*i,2,line);b(x-3-i,y-13+i,1,1,white)}
 b(x-9,y-8,19,2,night);b(x-7,y-9,15,1,gilt);b(x-2,y-16,4,4,line);b(x-1,y-15,2,2,gilt)
}
function fence(){
 for(let i=0;i<2;i++){
  for(let j=2;j<34;j++){
   let y=5+R(6*sin(j/34*PI)),x=1+i*31+j
   b(x,y,1,4,'#512e45');b(x,y+1,1,1,'#ffd678')
  }
 }
 for(let x of [0,31,62]){
  beam(x,3,8,15);b(x+1,6,6,2,'#653538');b(x+1,6,6,1,gilt);snow(x,0,8,3)
 }
}
function crate(){
 b(1,2,24,23,line);b(2,3,22,20,'#eb9840');b(4,5,18,17,'#804038')
 for(let x=4;x<=18;x+=5){b(x,6,4,15,'#b15b30');b(x,6,1,15,'#db7634')}
 seg(5,6,19,19,3,'#64293c');seg(4,6,19,19,2,'#f9a442')
 seg(4,19,19,5,3,'#682e32');seg(4,19,19,5,2,'#ffd475')
 for(let x of [3,21])for(let y of [4,21])b(x,y,2,2,line)
 snow(0,0,26,3)
}
const shapes={arrow:[40,33,arrow],fence:[70,18,fence],crate:[26,25,crate],lamp:[72,60,lamp],pines:[85,88,()=>{pines(62,88,53);pines(26,88,86);pines(49,88,38)}]}
window.drawTrim=function(ctx,level,x,y,what,time=0,seed=0){
 const art=shapes[what]; if(!art)return
 const [w,h,draw]=art
 if(x+w<0||x-w>ctx.canvas.width)return
 const tex=bake('trim'+what+((seed|0)&3),w,h,seed,draw)
 x=R(x);y=R(y)
 ctx.drawImage(tex,x-F(w/2),y-h)
 if(what==='lamp'){
  ctx.fillStyle=sin(time*6+seed)>.4?'#fffefc':'#ffe983'
  ctx.fillRect(x-2,y-37,4,6)
 }
}
})()
