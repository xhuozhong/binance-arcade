(function(){'use strict';
const createCanvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el}
const stages=[
 ['#070d21','#122250','#3061a0','#4b91c8','#223e73','#152948','#09182c','#518ccc','#255785','#fdec98'],
 ['#0b102d','#24265a','#69498c','#9065b3','#493475','#291d52','#131530','#8279c0','#634f98','#ffcd66'],
 ['#0c0b1e','#241838','#523255','#955262','#4a284b','#2c1a3b','#180e2c','#935471','#723851','#ffbc56'],
 ['#020f22','#072845','#166383','#45949f','#164761','#0c2847','#031a32','#5196a8','#2b6381','#ffdd89'],
 ['#150f29','#2b193e','#7a364f','#db705c','#6b304b','#351e3e','#180f2b','#b3636e','#834656','#ffd362'],
 ['#060b21','#072441','#0f4670','#398faa','#123961','#0b214d','#061431','#48bfd0','#24608c','#77fbd3']
];
const cache=[];
function landscape(i){
 if(cache[i])return cache[i]
 const C=createCanvas(320,180),g=C.getContext('2d'),[sky,mid,low,haze,far,mtn,ink,snow,light,lamp]=stages[i]
 const f=Math.floor,round=Math.round;let seed=444+i
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(f(x),f(y),f(w),f(h))}
 function lerp(a,b,t){let res='#';for(let k=1;k<7;k+=2)res+=round(parseInt(a.slice(k,k+2),16)*(1-t)+parseInt(b.slice(k,k+2),16)*t).toString(16).padStart(2,'0');return res}
 for(let y=0;y<180;y+=2){
  const v=Math.min(1,y/159),col=v<.64?lerp(sky,mid,v/.64):lerp(mid,low,(v-.64)/.36)
  box(0,y,320,2,col)
 }
 if(i===5)for(let x=0;x<320;x++){
  const height=f(7+8*(1+Math.sin(x/17))+rnd()*4),base=f(36+18*Math.cos(x/23))
  for(let k=0;k<height;k++){g.globalAlpha=.15*(1-k/height);box(x,base+k,1,1,lamp)}g.globalAlpha=1
 }
 for(let n=0;n<85;n++){
  const x=f(318*rnd()),y=f(4+rnd()*115);
  if(x>82&&x<238&&y>25)continue
  g.globalAlpha=rnd()*.45+.25;box(x,y,1,1,n%3? '#a3d6ff':lamp);g.globalAlpha=1
 }
 function peak(x,y,w,fall,A,B,S){
  for(let j=-w;j<=w;j++){
   const t=Math.abs(j/w),a0=y+f(t*fall+Math.sin(j/3)*1.9+Math.sin(j/1.3)*.8)
   const fac=Math.max(0,.32-t)*22
   box(x+j,a0,1,182-a0,j<2+Math.sin(t*9)*3?B:A)
   if(fac>0)box(x+j,a0,1,Math.max(1,f(fac*(.8+.35*Math.cos(j*1.4)))),j>1?light:S)
  }
 }
 peak(46,100,77,55,far,light,snow);peak(290,96,80,61,far,light,snow)
 peak(83,119,73,57,mtn,far,light);peak(247,121,69,54,mtn,far,light)
 peak(0,95,61,61,mtn,far,snow);peak(331,100,73,59,mtn,far,snow)
 function tree(x,y,h,front){
  const a=front?ink:mtn,b=front?mtn:far
  box(x-1,y-h,2,h+2,a)
  for(let k=0;k<4;k++){
   let top=y-h+f(k*h*.18),rows=f(h*(.22+k*.03))
   for(let r=0;r<rows;r++){
    const w=f(r*.58);box(x-w,top+r,2*w+1,2,a);if(r%2===0&&r>1)box(x-w,top+r,2,1,b)
   }
  }
  box(x-1,y-h,2,2,light)
 }
 function tower(x,y,w,h,roof){
  box(x,y,w,h,mtn);box(x+2,y+1,w-4,h-1,ink);box(x-1,y,w+2,2,light)
  if(roof===2)for(let a=0;a<w;a+=5)box(x+a,y-3,3,4,mtn)
  if(roof===1)for(let j=0;j<=w/2+2;j++){box(x+f(w/2)-j,y-f(w/2)-2+j,j*2+1,1,mtn);box(x+f(w/2)-j,y-f(w/2)-2+j,2,1,snow)}
  for(let j=0;j<f(h/8);j++)for(let n=0;n<f(w/6);n++)box(x+3+n*6,y+4+j*8,2,3,rnd()<.54?lamp:far)
 }
 for(let x=-2;x<323;x+=4)tree(x,160+Math.sin(x/14)*4,9+rnd()*18,false)
 for(let side=0;side<2;side++){
  g.save();if(side){g.translate(320,0);g.scale(-1,1)}
  if(i===1 || i===4){
   for(let k=0;k<4;k++){let y=132-13*Math.sin(1.2*k+.75*side);tower(4+k*16,y,14,164-y,i===1?1:(k%2?2:1))}
   if(i===4){box(26,95,1,19,mtn);box(27,95,9,4,lamp);box(27,99,5,1,lamp)}
  }else if(i===2){
   for(let k=0;k<3;k++){let y=116+f(rnd()*12);tower(6+17*k,y,16,160-y,0);box(6+k*17,y-18,6,18,ink);box(5+k*17,y-20,8,3,light)}
  }else if(i===3){
   for(let x=0;x<94;x++)box(x,94+f(x*.3)-side*7,1,1,ink)
   for(let k=0;k<2;k++){const x=23+k*42,y=94+f(x*.3)-side*7;box(x,y,1,8,ink);box(x-4,y+7,10,8,ink);box(x-3,y+8,8,4,light)}
  }
  for(let k=0;k<7;k++)tree(6+f(rnd()*55),164,14+f(rnd()*22),true)
  for(let x=0;x<166;x++){let y=144+f(19*Math.min(1,x/91))+f(Math.cos(x*.15)*1.6);box(x,y,1,50,ink);box(x,y,1,1,mtn)}
  if(i!==2&&i!==4){tree(4,158,51,true);tree(19,160,32,true);tree(54,161,24,true)}
  if(i===5)for(let x=0;x<52;){let w=2+f(8*rnd()),h=f((1.1-x/52)*(42+rnd()*40));for(let j=0;j<w;j++)box(x+j,0,1,f(h*(1-Math.abs(j/w-.5)*.8)),j>w/2?ink:mtn);x+=w}
  g.restore()
 }
 for(let y=0;y<180;y+=2){g.globalAlpha=.085;box(0,y,320,1,'#040516')}g.globalAlpha=1
 cache[i]=C;return C
}

const backdrop=landscape
const {round,min,max,abs,sin,cos,PI,floor}=Math
const atlas={},sky=createCanvas(1280,720),p=sky.getContext('2d')
p.imageSmoothingEnabled=false
const digits=['011110/110011/110011/110011/110011/110011/011110','001100/011100/001100/001100/001100/001100/111111','011110/110011/000011/000110/001100/011000/111111','111110/000011/000011/011110/000011/000011/111110','000110/001110/011110/110110/111111/000110/000110','111111/110000/110000/111110/000011/110011/011110','001110/011000/110000/111110/110011/110011/011110']
const fontMap={X:'1100011/1110111/0111110/0011100/0111110/1110111/1100011','-':'0000/0000/0000/1111/0000/0000/0000'}
function fill(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function glyph(c,char,x,y,k,col){
 const pattern=String(digits[char]||fontMap[char]).split('/')
 let l=pattern[0].length
 pattern.forEach((r,j)=>{for(let i=0;i<l;i++)if(r[i]==='1')fill(c,x+(i-l/2)*k,y+(j-3.5)*k,k,k,Array.isArray(col)?col[j]:col)})
}
function mark(c,x,y,k,color){
 fill(c,x-k,y-3*k,2*k,6*k,color);fill(c,x-3*k,y-k,6*k,k*2,color)
 fill(c,x-k,y-k,2*k,2*k,'#fffdeb')
}
const H=['..ooo...ooo..','.ohhho.ohhho.','ohwwhhohhhhho','ohwhhhhhhhhho','ohhhhhhhhhhho','ohhhhhhhhhhho','.ohhhhhhhhho.','..ohhhhhhho..','...ohhhhho...','....ohhho....','.....oho.....','......o......']
function heart(c,cx,cy,k,lit,flash=false){
 H.forEach((r,j)=>[...r].forEach((z,i)=>{
  if(z=='.')return
  let color=z==='o'?(lit?'#450f39':'#7185ad'):!lit?'#112044':flash?'#fff5c4':z==='w'?'#ffe4d8':j<3?'#ff9391':j<6?'#ff4858':j<9?'#da244a':'#a11c3c'
  fill(c,cx+(i-6.5)*k,cy+(j-6)*k,k,k,color)
 }))
}
// The result belongs to the player. Keep the thief's health animation in its own row.
function heading(final){
 if(atlas[final])return atlas[final]
 const c=createCanvas(460,128),g=c.getContext('2d')
 const cn=createCanvas(146,36),gc=cn.getContext('2d')
 gc.fillStyle='white';gc.font='900 29px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
 gc.textBaseline='middle';gc.textAlign='center'
 const words=final?'六关全胜':'防守成功'
 Array.from(words).forEach((l,i)=>gc.fillText(l,19+i*36,17))
 const colors=final?['#ffffe3','#fffac6','#ffed87','#ffdf4f','#ffce2d','#ffb318','#ff941e']:['#f2fff8','#bcfff2','#8effde','#65ffcc','#36eeb4','#24d9aa','#20c99c']
 const data=gc.getImageData(0,0,146,36).data
 for(let layer=0;layer<=2;layer++)for(let j=0;j<36;j++)for(let i=0;i<146;i++){
  if(data[(j*146+i)*4+3]<113)continue
  let f=layer===0?'#070d25':layer===1?(final?'#9a5218':'#076475'):colors[max(0,min(6,floor((j-3)/4.4)))]
  fill(g,11+3*i,6+j*3+5*(2-layer),3,3,f)
 }
 atlas[final]=c;return c
}
function title(i,f,practice){
 const y=95-10*max(0,1-f/5)
 p.drawImage(heading(i===5&&!practice),410,y)
 for(const sign of [-1,1]){
  const cx=640+sign*247
  for(let k=0;k<3;k++){
   const w=[62,43,20][k]
   fill(p,cx-(sign<0?w:0),y+42+12*k,w,5,['#fff5a9','#ffcc3f','#ff941a'][k])
  }
  mark(p,640+sign*337,y+56,3+round(sin(f*.23)), '#ffe378')
 }
}
function effect(i,f,practice){
 p.save();p.imageSmoothingEnabled=false
 p.drawImage(backdrop(i),0,0,1280,720)
 for(let s=0;s<60;s++){
  let x=((s*269+79)%1240)+20,y=(s*117+40+Math.floor(f/3)*(1+(s%2)))%586+29
  if(x>294&&x<986&&y>83&&y<560)continue
  p.globalAlpha=.50+.35*sin((f+s*7)*.184)
  if(s%7===0)mark(p,x,y,2, s%3?'#95bcff':'#ffdb72')
  else fill(p,x,y,4,4,'#e3ecff')
 }
 p.globalAlpha=1
 title(i,f,practice)
 // Confetti lands at the sides so the answer and points stay legible.
 for(let n=0;n<42;n++){
  const t=(f-n%7)/45
  if(t<0||t>1)continue
  let dir=n%2?1:-1, x=640+dir*(210+t*(216+n%9*39)), y=245-(155+n%11*25)*t+606*t*t
  p.globalAlpha=min(1,(1-t)*4)
  fill(p,x,y,4+round(abs(sin(t*18+n))*7),10,['#ffe16a','#60f6d2','#ff858d','#7db7ff'][n%4])
 }
 p.restore()
}
function thiefLives(ctx,i,t){
 // All movement, flashing and lost hearts are confined to the thief panel.
 const f=floor(t*24),d=f-15,lives=6-i-Number(d>=0)
 ctx.save()
 const lift=d>=0&&d<14?round(12*4*(d/14)*(1-d/14)):0
 const pose=d<0?'idle':d<14?'hit':lives?'sad':'out'
 window.drawThief(ctx,193,260-lift,1.32,pose,f)
 glyph(ctx,'X',230,237,2, '#fffbec')
 const k=d>=0&&d<6?[4,5,5,4,4,4][d]:4
 glyph(ctx,lives,257,239,k,'#49223d')
 glyph(ctx,lives,257,236,k,d>=0&&d<2?'#ffffff':lives?'#ffdd71':'#ff717f')
 if(d>=0&&d<22){
  ctx.globalAlpha=min(1,(22-d)/6)
  const y=236-round(min(d,17)*.86)
  glyph(ctx,'-',280,y,2,'#ff8087');glyph(ctx,'1',293,y,2,'#ff8087')
  ctx.globalAlpha=1
 }
 for(let h=0;h<6;h++){
  const cx=337+h*25,cy=247
  if(h===5-i&&d>=-4&&d<0)heart(ctx,cx,cy,2,true,d< -2)
  else heart(ctx,cx,cy,1,h<lives)
  if(h===5-i&&d>=0&&d<15){
   for(let j=0;j<10;j++){
    const a=2*PI*j/10,r=5+d*(1.1+(j%3)*.31)
    const x=cx+round(r*cos(a)),y=cy+round(r*sin(a)+.07*d*d-d)
    if(y>262)continue
    ctx.globalAlpha=min(1,(15-d)/5)
    fill(ctx,x,y,2,2,['#ff9c64','#ff808a','#ffdacc'][j%3])
   }
   ctx.globalAlpha=1
  }
 }
 ctx.restore()
}
window.drawSettlement=function(ctx,level,t,practice){effect(level,floor(t*24),practice);ctx.drawImage(sky,0,0,640,360)}
window.drawThiefLives=thiefLives
})()
