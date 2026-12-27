// Six original arcade traps. All drawing happens on the game's integer pixel lattice.
;(function(w){
'use strict'
let g,t,p;
const {round:R,floor:F,abs:A,min,max,sin,cos,PI,sqrt}=Math;
const N='#16142f',W='#fffdeb',D='#292345',K='#081532',Y='#ffd832',H='#fff8ae',Ice='#95f6ff',Red='#ff3552'
const metal=['#edf8ff','#9faed4','#4b588d','#2f355c'],steel=['#abbcd7','#556795','#30365e','#1b2041'],gold=['#fffda8','#ffca22','#e88013','#984118'],blue=['#adfaff','#3187ef','#1545b0','#17296a'],red=['#ff9a7a','#ef3151','#b80e3f','#75143b'],frost=[W,'#d5f4ff','#a0c8ff','#6b81b6'],wood=['#ffe5a4','#cb7742','#974633','#592c31'],purple=['#e3b7ff','#ab6af7','#7941bc','#401970'],teal=['#b9fff0','#50d4c8','#2c88a6','#234474']
function r(x,y,a,b,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(a),R(b))}
function box(x,y,a,b,c,d=2){r(x+d,y,a-2*d,b,c);r(x,y+d,a,b-2*d,c)}
function line(x,y,a,b,c,q=1){let n=max(A(a-x),A(b-y),1);for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,q,q,c)}
function egg(x,y,a,b,c){for(let j=-b;j<=b;j++){let l=R(a*sqrt(1-j*j/(b*b)));r(x-l,y+j,2*l+1,1,c)}}
function facet(x,y,a,b,pal,d=3,o=2){
 d=max(1,min(d,F(min(a,b)*.45)));box(x,y,a,b,N,d)
 const u=x+o,v=y+o,h=b-o*2,s=a-o*2,z=max(1,d-o),lo=max(1,F(h*.16))
 box(u,v,s,h,pal[3],z);box(u,v,s-1,h-lo,pal[2],z)
 box(u,v,s-max(1,lo*.45),h-lo*1.75,pal[1],z)
 r(u+z,v,max(1,s-2*z),min(2,F(h/4)),pal[0]);r(u,v+z,1,max(1,h-lo-z*2),pal[0])
}
function led(x,y,c){r(x-1,y-2,3,5,N);r(x-2,y-1,5,3,N);r(x-1,y-1,3,3,c);r(x-1,y-1,1,1,W)}
function shine(x,y,q=2,c=H){r(x-q,y,2*q+1,1,c);r(x,y-q,1,2*q+1,c);r(x-1,y-1,3,3,W)}
function bloom(x,y,m,c,v=.25){g.save();g.globalAlpha*=v;for(let a=0;a<3;a++){egg(x,y,R(m*(1-.23*a)),R(m*(1-.23*a)),c);g.globalAlpha*=1.25}g.restore()}
function logo(x,y,s,c=Y){if(typeof w.binance==='function')w.binance(g,x,y,s,c)}
function ramp(a,b){return max(0,min(1,(p-a)/(b-a)))}
function pulse(a,b,c,d){return min(ramp(a,b),1-ramp(c,d))}
function hit(x,y,a){let v=ramp(a,a+.28);if(v<=0||v>=1)return;g.save();g.globalAlpha*=min(1,3-3*v);for(let i=0;i<10;i++){let b=i*.628+v*.2,rad=(14+v*27)*(1-(i%2)*.26);let X=x+cos(b)*rad,J=y+sin(b)*rad;line(x+cos(b)*rad*.55,y+sin(b)*rad*.55,X,J,i%2?Y:W,3);if(i%2===0)shine(X,J,2)}g.restore()}
function shadow(x,y,a){g.save();g.globalAlpha*=.34;egg(x,y,a,3,N);g.restore()}
function cap(x,y,a){box(x,y,a,6,'#8398d9',2);box(x,y-2,a,6,W,2);for(let i=3;i<a-6;i+=10){let h=2+((i*17)%5);box(x+i,y+1,5,h+1,'#accdef',1);r(x+i+1,y+1,3,h,W)}}
function lock(x,y,s){
 g.save();g.translate(R(x),R(y));if(s)g.scale(s,s)
 box(-8,-13,17,15,N,4);box(-6,-11,13,12,metal[1],3);box(-4,-8,9,9,N,2);r(-3,-11,6,1,W)
 facet(-11,-3,23,17,gold,3,2)
 r(-2,1,5,4,D);r(-1,4,3,6,D);r(-3,2,7,2,N);r(-1,2,3,6,N)
 g.restore()
}
function envelope(x,y){
 facet(x-14,y-9,29,19,frost,2,1)
 line(x-12,y+7,x-2,y-1,'#8799c8');line(x+12,y+7,x+2,y-1,'#8799c8')
 line(x-12,y-7,x,y+1,'#6a5a87',2);line(x+12,y-7,x,y+1,'#6a5a87',2)
 egg(x,y+1,4,4,'#8a1039');egg(x,y,3,3,Red);r(x-1,y-2,2,2,'#ffb36a')
}
function fish(x,y){
 g.save();g.translate(R(x),R(y))
 // Wide fan tail, twitching fins, scalloped scales and an enormous surprised mouth.
 for(let i=0;i<27;i++){
  let a=6+F(i*.59),b=F(i*.41);r(14+i,-a,1,a*2+1,N)
  if(i<25){r(14+i,-a+2,1,2*a-3,'#e44924');r(14+i,-a+4,1,2*a-7,'#ffa119')}
  if(i>13){r(14+i,-b+4,1,max(1,2*b-7),N)}
 }
 for(let i=-1;i<=1;i+=2)line(20,0,37,14*i,'#ffed60',2)
 egg(0,-13,17,10,N);egg(0,-13,15,9,'#ee5d1b')
 for(let i=-9;i<14;i+=5)line(i,-14,i+3,-20,Y,2)
 egg(0,0,27,20,N);egg(0,0,25,18,'#dc391d');egg(-1,-2,24,15,'#ff8c19')
 egg(0,5,22,12,'#fff3a5');egg(0,3,23,11,'#ffd234')
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){let u=i*6+j%2*3+1,v=j*6-10;r(u,v,5,2,'#ed651a');r(u+2,v+2,2,2,'#ed651a');r(u,v-1,3,1,H)}
 egg(6,8,10,5,N);egg(6,7,8,4,'#ff7025');line(1,6,12,8,Y,2)
 egg(-11,-9,11,12,N);egg(-11,-9,9,10,W);egg(-14,-10,5,7,K);r(-16,-15,3,3,W)
 egg(-24,4,11,14,N);egg(-24,4,9,12,'#ffb729');egg(-24,4,7,10,'#631340');egg(-23,10,5,3,'#ff5261')
 r(-30,-5,2,5,H);r(-5,3,6,2,'#ff5928');g.restore()
}
function iceFishing(){
 shadow(4,-1,40);facet(-34,-13,72,13,wood,3);facet(16,-82,12,79,wood)
 facet(-25,-83,61,11,wood);cap(-25,-84,61)
 for(let n=-24;n<=18;n+=9)r(n,-10,3,5,wood[0])
 line(0,-73,18,-56,N,6);line(0,-73,18,-56,wood[1],3)
 const y=-38+R(3*sin(3*t)),x=-15+R(3*cos(2*t))
 line(-15,-75,x,y,N,2);led(-15,-78,Y);led(21,-78,Y)
 facet(7,-53,33,32,steel,4);logo(23,-37,21)
 if(p<.26)envelope(x,y)
 const l=ramp(.10,.74)
 if(l>0&&l<1){
  const a=R(98*4*l*(1-l))
  g.save();g.beginPath();g.rect(-100,-120,185,122);g.clip()
  fish(32-72*l,23-a)
  g.restore()
  for(let i=0;i<15;i++){
   let q=(l+i*.19)%1,X=32-72*l+(i%2===0?-1:1)*q*40,Z=-28*4*q*(1-q)
   r(X,Z,4,7,'#2f90ed');r(X,Z-1,3,5,Ice);r(X,Z-1,2,2,W)
  }
  hit(-45,-38,.61)
 }else if(p<0)shine(x+16,y-11,2+R(cos(t*7)))
}
function shield(x,y){
 for(let j=0;j<60;j++){
  let a=j<10?7+j*2:j<34?27:R(27*(1-((j-34)/26)**1.5))
  r(x-a-1,y+j,a*2+3,1,N)
  if(j>1&&j<58)r(x-a+1,y+j,2*a-1,1,j<31?H:Y)
  if(j>6&&a>6&&j<54){r(x-a+5,y+j,2*a-9,1,'#7d421b');r(x-a+7,y+j,max(1,2*a-13),1,'#1b244b')}
 }
 logo(x,y+27,25);shine(x+19,y+9,5)
}
function mailbox(){
 shadow(0,-1,39)
 facet(-29,-13,58,14,steel,3);facet(-23,-63,46,57,red,6)
 facet(-30,-75,60,20,red,6)
 for(let i=-24;i<=23;i+=11)r(i,-54,2,41,'#b91143')
 facet(-32,-61,64,8,red,2,1);cap(-30,-77,60)
 r(-21,-68,42,7,'#ff856b');r(-21,-69,42,6,N);r(-20,-68,40,2,'#6f0d38')
 facet(-26,-49,52,36,red,4)
 led(-19,-41,W);led(18,-41,W);led(-19,-20,Y);led(18,-20,Y)
 lock(0,-34)
 if(p<0)shine(-8,-35,2+R(cos(6*t)))
 if(p>.12){let u=pulse(.12,.38,.83,1);bloom(-19,-38,43,Y,.12*u);g.save();g.globalAlpha=u;shield(R(-8-u*17),-73+R(12*(1-u)));g.restore();hit(-44,-35,.34)}
}
function piston(){
 shadow(0,-1,43)
 facet(-30,-80,72,81,steel,7)
 for(let j=0;j<2;j++){
  let x=-26+j*32;facet(x,-72,33,71,purple,3);facet(x+3,-69,26,66,steel,3,1)
  for(let i=0;i<6;i++)r(x+5,-62+i*9,21,2,metal[3])
  lock(x+16,-39)
 }
 facet(-35,-86,82,16,steel,3);facet(-33,-7,78,8,metal,2)
 for(let k=0;k<3;k++)led(-3+k*9,-78,p<0?(sin(t*5+k)>0?Ice:blue[1]):Red)
 const q=pulse(.15,.39,.68,.94),v=R(51*q)
 facet(-70,-99,106,15,steel);facet(-70,-99,106,5,metal,1,1)
 for(let i=-64;i<33;i+=10)line(i,-93,i-4,-87,Y,3)
 facet(-59,-86,22,15+v,metal);facet(-64,-76+v,32,25,gold,4)
 r(-58,-72+v,3,14,H);r(-39,-72+v,4,15,'#bd570e')
 facet(-68,-60+v,40,9,steel,2,1)
 led(-48,-66+v,q>0?Red:Ice);hit(-46,-12,.37)
}
function chair(){
 shadow(2,-1,36);facet(21,-88,14,89,steel);facet(15,-13,26,14,red)
 facet(-45,-89,89,10,steel);cap(-44,-89,87)
 for(const x of [-23,0,26]){egg(x,-79,8,8,N);egg(x,-79,6,6,metal[2]);led(x,-79,W)}
 r(-56,-78,104,4,N);r(-56,-77,104,1,metal[1])
 let n=pulse(.14,.44,.65,.98),S=R(-11+sin(t*3)*2-18*n)
 facet(S-4,-78,8,26,metal,2,1);facet(S-10,-77,20,7,blue,2,1)
 g.save();g.translate(S,-54)
 // A pixelated chair swings on a tensioned cable.
 let a=sin(t*3)*.06+n*2.15
 const C=cos(a),L=sin(a)
 function rail(x,y,u,v,c,size){line(x*C-y*L,y*C+x*L,u*C-v*L,v*C+u*L,c,size)}
 function beam(x,y,u,v,c=metal[1]){rail(x,y,u,v,N,6);rail(x+1,y+1,u+1,v+1,c,3);rail(x+1,y+1,u+1,v+1,W,1)}
 beam(-3,-2,16,6);beam(-3,-2,-20,6);beam(16,6,16,39);beam(-20,6,-20,39)
 rail(-10,16,9,16,N,15);rail(-9,17,9,17,blue[2],13);rail(-9,17,10,17,blue[1],10)
 rail(-8,18,16,18,blue[0],2)
 beam(-20,39,16,39);rail(-19,31,12,31,N,9);rail(-18,32,12,32,blue[1],7);rail(-16,32,16,32,blue[0],2)
 rail(-21,28,19,28,N,4);rail(-21,28,19,28,metal[1],2)
 g.restore()
 if(p>=.04&&p<.91){
  const x=-8,y=-58,z=R(14+pulse(.03,.15,.2,.35)*7)
  bloom(x,y,29,Red,.16)
  for(let i of [-1,1])line(x-z-5,y-z*i-5,x+z-5,y+z*i-5,N,12)
  for(let i of [-1,1])line(x-z-3,y-z*i-3,x+z-3,y+z*i-3,Red,8)
  for(let i of [-1,1])line(x-z-3,y-z*i-3,x+z-3,y+z*i-3,'#ffad86',2)
  hit(-48,-22,.38)
 }
}
function fist(x,y){
 facet(x-12,y-11,22,23,steel,5)
 for(let i=0;i<3;i++){facet(x-15,y-11+6*i,12,8,steel,3,1);r(x-13,y-10+6*i,6,1,metal[0])}
 facet(x-10,y+2,16,9,steel,3,1)
}
function robot(){
 const u=pulse(.20,.35,.61,.91),a=pulse(0,.17,.23,.39)
 const shift=R(5*a-4*u)
 shadow(4,-1,37)
 for(let k of [-1,1]){
  facet(5+13*k-7,-26,15,19,steel)
  facet(4+16*k-9,-16,19,15,gold,4)
  facet(3+16*k-13,-9,25,10,steel,4)
 }
 g.save();g.translate(7+shift,R(1.45*sin(3*t)))
 facet(-17,-35,35,17,steel)
 r(-11,-25,23,2,metal[2])
 facet(-23,-56,47,33,gold,7)
 facet(-14,-46,24,21,steel,4)
 logo(-2,-36,15)
 facet(15,-57,21,26,gold,7)
 facet(24,-38,15,14,steel)
 fist(30,-28)
 // Police beacon.
 facet(18,-73,11,16,red,4)
 r(17,-63,14,4,N)
 if(sin(8*t)>0||p>=0){bloom(23,-69,12,'#ff2c30',.23);shine(21,-71,2,'#ffb264')}
 // Helmet and blue visor.
 facet(-21,-79,39,28,gold,8);facet(-22,-69,34,17,steel,5)
 r(-18,-65,26,8,N)
 if(p>=0){line(-16,-64,-10,-61,Red,3);line(-2,-61,3,-64,Red,3)}
 else {r(-16,-64,4,6,Ice);r(-6,-64,4,6,Ice);r(-15,-64,2,4,W);r(-5,-64,2,4,W)}
 facet(8,-70,11,16,gold)
 facet(-24,-79,42,11,steel,5);facet(-30,-74,34,7,steel,3,1);r(-26,-73,24,2,'#7c98cf')
 r(-10,-79,18,2,'#93c6f6')
 // Punch.
 const X=R(-26+13*a-32*u),J=R(-33-6*a+11*u)
 if(u>0){
  const pts=[];for(let j=0;j<=72;j++){
   const phase=j/72,angle=phase*5*PI
   pts.push([-21+(X+7+21)*phase+5*cos(angle),-42+(J+42)*phase+8*sin(angle)])
  }
  for(let d of [4,2])for(let j=1;j<pts.length;j++){
   let c=j%24>12?'#dc7b25':Y
   line(pts[j-1][0]-d*.5,pts[j-1][1]-d*.5,pts[j][0]-d*.5,pts[j][1]-d*.5,d===4?N:c,d)
  }
 }
 facet(-31,-55,19,19,gold,5)
 fist(X,J)
 g.restore();hit(-50,-23,.31)
}
function wallet(){
 const q=pulse(.17,.62,.91,1)
 shadow(0,-1,44)
 const shineTime=sin(t*4)
 bloom(4,-42,50,Y,.095+.027*shineTime)
 // Opening in the scroll shrinks as the approval is withdrawn.
 const left=R(-79+80*q)
 r(left,-8,-left+8,7,'#6f3424')
 r(left,-8,-left+8,5,'#ffedaa')
 for(let j=left+8;j<0;j+=8)r(j,-7,4,1,'#d68c32')
 egg(left,-7,8,8,N);egg(left,-7,7,7,'#f8ad3f');egg(left,-7,5,5,H)
 egg(left,-7,4,4,'#b57336');egg(left,-7,3,3,'#ffecae');r(left-1,-8,3,3,'#b57336')
 g.save();g.translate(3,R(2*sin(3*t))-R(q*8))
 facet(-27,-66,60,54,gold,7)
 facet(-25,-63,56,17,wood,3);facet(-29,-60,61,14,gold,4);r(-25,-56,53,2,H)
 facet(-34,-54,72,51,gold,7);facet(-31,-51,59,45,steel,5)
 box(-28,-48,53,40,K,3)
 for(let i=0;i<8;i++){r(-24+i*6,-48,3,1,'#d09e42');r(-24+i*6,-10,3,1,'#d09e42')}
 logo(-5,-29,32)
 facet(13,-39,31,20,gold,5)
 egg(24,-30,6,6,'#873e14');egg(24,-30,4,4,Y);r(23,-33,3,3,W)
 g.restore()
 for(let j=0;j<7;j++){let a=t*2+j*2.32,m=R(sin(a)*2);if(m>0)shine(R(48*cos(j*2.5)),-34+R(37*sin(j*2.5)),m+1)}
 hit(-51,-16,.4)
}
const gates=[iceFishing,mailbox,piston,chair,robot,wallet]
w.drawGate=function(ctx,level,x,y,time,phase=-1){
 if(!gates[level])return
 g=ctx;t=time||0;p=phase
 g.save();g.translate(R(x),R(y));g.imageSmoothingEnabled=false
 gates[level]()
 g.restore()
}
const paints=[frost,red,purple,blue,gold,teal]
function drone(pal){
 const light=sin(t*26)
 for(let i of [-1,1]){
  r(i*10-1,-9,3,8,N);r(i*10,-7,1,5,metal[1])
  let d=R(2+5*A(light))
  r(i*10-d,-10,2*d+1,3,N);r(i*10-d+1,-10,2*d-1,1,Ice)
  facet(i*11-3,-5,7,10,pal,2,1)
  line(i*11-1,6,i*8-1,10,N,3)
 }
 facet(-11,-7,23,16,pal,5)
 box(-8,-3,17,8,N,2)
 r(-6,-2,5,2,Red);r(2,-2,5,2,Red);r(-5,-1,3,3,'#ff6754');r(3,-1,3,3,'#ff6754')
 r(-4,9,9,2,'#ffe446')
 if(sin(t*30)>0)r(-2,11,5,2,'#ff7039')
}
function mob(i,pal){
 let phase=R(2*sin(t*13))
 for(let k of [-1,1]){
  facet(7*k-5,7+R(k*phase*.5),10,6,steel,2,1)
  facet(12*k-3,0+phase*k,6,7,pal,2,1)
 }
 if(i===0){
  egg(0,0,12,10,N);egg(0,-1,10,9,frost[1]);egg(-1,-3,8,6,W)
  r(-6,-12,13,8,N);r(-5,-11,11,6,W)
  line(-4,-10,0,-8,red[2]);line(4,-10,0,-8,red[2]);r(-1,-9,3,3,Red)
 }else{
  facet(-12,-8,25,18,pal,5)
  if(i===1){cap(-11,-9,23)}
  if(i===2||i===5){r(-1,-13,3,6,N);led(0,-12,i===2?Red:Ice)}
  if(i===3){facet(-12,-11,25,9,red,4,1);r(-7,-4,15,2,W)}
  if(i===4){facet(-9,-12,20,8,steel,3,1);r(-12,-7,20,2,N);r(6,-11,3,2,Red)}
 }
 box(-10,-4,21,10,N,3)
 line(-7,-3,-3,-1,'#ff6a49',2);line(6,-3,2,-1,'#ff6a49',2)
 r(-5,0,3,4,H);r(3,0,3,4,H);r(-3,6,7,1,N)
}
function spikes(i){
 for(let j=-1;j<=1;j++){
  let x=j*12
  for(let h=0;h<16;h++){
   let a=F((h+2)*.35)
   r(x-a,h-9,2*a+1,1,N)
   if(a>=1&&h>=3){r(x-a+1,h-9,2*a-1,1,i===2||i===4?'#f75147':'#617fbb');r(x-a+1,h-9,a,1,W)}
  }
  r(x-1,1,2,4,'#ff5760')
 }
 r(-18,5,36,4,N)
 for(let x=-15;x<17;x+=6)line(x,6,x-2,7,Red,2)
}
w.drawObstacle=function(ctx,level,x,y,time,mode){
 g=ctx;t=time||0;p=-1
 g.save();g.translate(R(x),R(y));g.imageSmoothingEnabled=false
 if(mode==='fish'){g.scale(.44,.53);fish(-2,1)}
 else if(mode==='spike')spikes(level)
 else if(mode==='fly')drone(paints[level]||gold)
 else mob(level,paints[level]||gold)
 g.restore()
}
})(window);
