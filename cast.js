;(()=>{
'use strict'
// 40 x 36 pixel sprite. Shapes are back-to-front. All poses share the same anchor.
const C={
  '#':'#100d23','X':'#201c39','D':'#353357','M':'#52577b','L':'#838aac','l':'#b3c6e0','w':'#fff9e7','W':'#ffffff',
  'r':'#951c3f','R':'#e32749','P':'#ff5048','p':'#ffa296',
  's':'#9e4851','S':'#e78067','F':'#ffb684','f':'#ffdda0',
  'j':'#703132','J':'#a85033','B':'#dd8941','b':'#f4ae51','y':'#ffe588',
  'a':'#214271','A':'#327bbc','T':'#72def9','t':'#b2fcff',
  'o':'#828fbd','h':'#cadffb'
}
const cache = new Map();
const moods = new Set(['idle','hit','sad','out','run','jump','fall','skid','land','cheer','panic'])
// A foot-locked gait with five distinct poses per stride. Each row gives
// a knee, boot and elbow/wrist in local pixel coordinates for one limb.
const legs = [
 [29,25,33,29,1],[28,28,30,31,0],[25,30,24,31,0],[21,30,18,31,0],[18,29,12,31,-1],
 [16,28,9,27,-1],[17,28,10,25,-1],[20,29,14,27,-1],[26,28,23,28,0],[29,25,30,28,1]
]
const arms = [
 [14,24,10,21],[14,25,12,24],[16,25,18,26],[19,26,25,25],[23,25,29,23],
 [25,24,32,20],[26,24,33,20],[24,26,29,23],[19,26,24,27],[15,24,16,25]
]
function sprite(pose,tick){
 const hit=pose==='hit',out=pose==='out',sad=pose==='sad',down=sad||out
 const blink=(tick%56+56)%56>=53
 const run=pose==='run', jump=pose==='jump', fall=pose==='fall', skid=pose==='skid', land=pose==='land', cheer=pose==='cheer'
 const panic=pose==='panic'
 const moving=run||jump||fall||skid||land||cheer||panic, beat=tick%10, wave=Math.floor(tick/4)%3
 const phase=tick%12
 const dy=panic?[0,0,1,2,1,0][phase%6]:run?[0,1,2,1,0][beat%5]:land?4:skid?2:jump?0:fall?1:hit?0:out?2:sad?1:Math.floor(tick/9)%2
 const dx=panic?(phase<6?-2:0):run?2:skid?-3:jump?1:fall?-1:down?1:hit?-1:0
 const key=pose+':'+(run?beat:moving?phase:wave)+':'+dy+':'+(down?Math.floor(tick/2)%5:0)+':'+(blink&&!moving?1:0)
 if(cache.has(key))return cache.get(key)
 const pix=Array.from({length:36},()=>Array(40).fill(' '))
 const put=(x,y,p)=>{if(y>=0&&y<=35&&x>=0&&x<=39&&p!==' '&&p!=='.')pix[y][x]=p}
 function draw(x,y,...rows){for(let a=0;a<rows.length;a++)for(let b=0;b<rows[a].length;b++)put(x+b,y+a,rows[a][b])}
 const point=(x,y,k,c)=>{for(let u=-k;u<=k;u++)for(let v=-k;v<=k;v++)if(Math.abs(u)+Math.abs(v)<k*2)put(x+u,y+v,c)}
 function line(x,y,x2,y2,k,c){const n=Math.max(1,Math.abs(x-x2),Math.abs(y-y2));for(let a=0;a<=n;a++)point(Math.round(x+(x2-x)*a/n),Math.round(y+(y2-y)*a/n),k,c)}
 function leg(info,near){
  const [u,v,bx,by,tilt]=info,hx=(near?21:25)+(skid?-4:0),hy=26+(land?3:run?dy:0)
  const a=near?'A':'a',b=near?'a':'D'
  const ax=bx-(tilt===-1?0:1),ay=by+(tilt===-1?0:1)
  for(const [k,q] of [[3,'#'],[2,b]]){
   line(hx,hy,u,v,k,q);line(u,v,ax,ay,k,q)
  }
  line(hx,hy-1,u,v-1,1,a)
  line(u,v,ax,ay,1,b)
  if(tilt<0)draw(bx-3,by-2,'   ####','  #jBJ#',' #jbBb#','#jJBBJ#','#jJBBJ#',' #jJJ#','  ###')
  else if(tilt>0)draw(bx-4,by-2,'     ###',' #####b#','#JBbbBb#','#jJBBBJ#','#jjJJJj#',' ######')
  else draw(bx-4,by,' ######','#JBbbBJ##','#jJBBBJJj#','#jjjjjjjj#',' ########')
 }
 function arm(info,near){
  const [u,v,wx,wy]=info,hx=near?19:28,hy=20+dy,coat=near?'w':'l'
  for(const [k,q] of [[3,'#'],[2,coat]]){
   line(hx,hy,u,v,k,q);line(u,v,wx,wy,k,q)
  }
  const sx=Math.round((u+hx)/2), sy=Math.round((v+hy)/2)
  if(Math.abs(hx-u)>Math.abs(hy-v))line(sx,sy-1,sx,sy+1,1,'D')
  else line(sx-1,sy,sx+1,sy,1,'D')
  point(u,v,1,coat)
  if(Math.abs(wx-u)>=5){
   const x=Math.round((u+wx)/2), y=Math.round((v+wy)/2)
   line(x,y-1,x,y+1,1,'X')
   put(x,y-2,'D')
  }
  draw(wx-3,wy-2,' #####','#FffFS#','#FFFFS#','#SFFSS#',' #####')
 }
 const leftArm=run?arms[beat]:jump?[15,23,11,22]:fall?[15,18,11,14]:skid?[14,21,10,17]:land?[15,27,17,30]:[13,18,9,6+dy]
 const rightArm=run?[[31,23,36,18],[32,23,36,19],[31,24,35,23],[30,25,32,26],[28,25,29,27],[28,24,30,25],[28,24,30,25],[29,24,32,25],[31,23,35,22],[32,21,36,19]][beat]:jump?[33,19,36,14]:fall?[33,18,36,15]:skid?[29,23,34,20]:land?[32,26,34,30]:[33,17,36,8+dy]
 const nearLeg=run?legs[beat]:jump?[17,28,11,28,-1]:fall?[18,28,15,31,0]:skid?[17,28,13,31,0]:land?[15,29,14,31,0]:legs[3]
 const farLeg=run?legs[(beat+5)%10]:jump?[30,25,32,29,1]:fall?[29,28,32,30,1]:skid?[25,31,31,32,1]:land?[31,29,30,31,0]:legs[1]
 // Opposite hands reach their peaks half a cycle apart. Knees trail by two frames.
 const waveY=[0,1,3,7,11,13,14,13,11,7,3,1]
 const kick=waveY[(phase+10)%12],flail=waveY[phase]
 const bagShift=panic?Math.round(kick/5)-2:run?[0,-1,0,1,1][beat%5]:jump?1:skid?-3:0
 draw(moving?1:2,15+dy+bagShift,
 '       #####',
 '     ##bybbb##',
 '    #bbyybbbBJ#',
 '   #bbyybbBBBBJ#',
 '  #bbybbbbBJJBBJ#',
 ' #bbybbbBBJBBJBB#',
 ' #bybbbbBBBBBBJB#',
 '#bbbbbBBBBBBBBBJ#',
 '#bbbbBBBBBBBBJJJ#',
 '#bbbBBBBBBBBJJJJ#',
 '#BbBBBBBBBJJJJJ#',
 ' #BBBBBBJJJJJJ#',
 ' #JBBBBJJJJJjj#',
 '  ##JJJJJjjj##',
 '    ########')
 if(panic){
  leg([31,24+Math.round(kick/3),35-Math.round(kick/3),24+Math.round(kick/2),1],false)
  leg([18-Math.round(kick/4),30-Math.round(kick/3),18-Math.round(kick/2),31-Math.round(kick/2),-1],true)
  arm([33,20-Math.round(flail/3),36,20-flail],false)
 }else if(moving){
  leg(farLeg,false);leg(nearLeg,true)
  arm(rightArm,false)
 }else{
 draw(13,26,
 '     #############',
 '    #DAAAaaaaaaAXX#',
 '    #DAaaaXXaaaaaX#',
 '   #DAaaa####XaaaX#',
 '   #DaaX#    #XaAaX#',
 '   #XXaX#    #XXXaX#',
 '  #JJJJj#     #jJJJJ##',
 ' #jBbBBJ#     #JBbbbBJ#',
 ' #jJJjjj#     #jJJjjjj#',
 '  ######       #######')
 }
 draw(15+(skid?-2:0),17+dy,
 '    ###########',
 '   #DllllllwwwW#',
 '  #XXXDDDDDDXXXX#',
 ' #DLlllllwwwwwwl#',
 ' #Lllllwwwwwwwwwl#',
 ' #XDDDDXXXXXXXDDX#',
 ' #XXXXXDDDDDDDXXX#',
 ' #Llwwwwwwwwwwwwl#',
 ' #Llllllwwwwwwwwl#',
 '  #XDDDDXXXXDDDX#',
 '  #XXXXXXDDDDXXX#',
 '   #############')
 if(moving){
  // In the splash pose the near hand goes in front of the scarf instead.
  if(!panic)arm(leftArm,true)
 }
 else if(hit){
 draw(7,14,
 '  ####',
 ' #ffFS#',
 ' #FSSF##',
 '  #SFSlL##',
 '   ##LwlXD##',
 '    ##DXwwl##',
 '      ##lLDX#',
 '        ##XX#',
 '          ##')
 draw(30,14,
 '     ###',
 '    #fFS#',
 '   ##FSS#',
 '  #lwXS#',
 ' #DlwX#',
 '#wlXD#',
 'XwDX#',
 '###')
 } else if(down){
 for(let x of [14,29])draw(x,19+dy,
 '  ####',
 ' #Lwwl#',
 ' #XDDX#',
 ' #DXXD#',
 '#Lwwww#',
 '#llwwl#',
 '#XDDDX#',
 ' #XXX#',
 ' #FFFS#',
 ' #FSSF#',
 '  #SS#',
 '   ##')
 }else{
 draw(11,18+dy,
 '    ######',
 '   #LlwwlD#',
 '  #Xllwwl#',
 ' #DXDLLL#',
 '#LwXXDDX#',
 '#LwwLXX#',
 ' #LL#SFF#',
 '  ##FFSF#',
 '   #SSS#',
 '    ###')
 draw(29,18+dy,
 '  ####',
 ' #llwL#',
 '  #LlXD#',
 '   #XDXL#',
 '   #DXww#',
 '   #Xwll#',
 '  #SF##',
 '  #FFS#',
 '   #S#',
 '    #')
 }
 // Two tails of his little red scarf.
 if(moving){
  for(let n=0;n<20;n++){
   const u=n/19, tail=Math.round(16+dy+u*(panic?-10:jump?4:fall?-9:skid?-9:-5)+Math.sin((run?beat/10:phase/12)*Math.PI*2-u*5)*(panic?4:2)*u)
   const x=20-n, flutter=run?beat:phase
   if(n>4&&n<17){
    const ribbon=tail+2+Math.round((u-.29)*(5+Math.sin(flutter/2)))
    if(n===16)draw(x,ribbon+1,'#','#','#')
    else if(n===15)draw(x,ribbon,'#','R','r','#')
    else draw(x,ribbon,'#','R','R','r','#')
   }
   if(n===19)draw(x,tail,'#','#')
   else if(n===18)draw(x,tail-1,'#','P','R','#')
   else if(n===17)draw(x,tail-1,'#','P','R','r','#')
   else draw(x,tail-1,'#','P','R','R','r','#')
  }
 }else{
 draw(1,10+dy+(wave===0?-1:0),
 '   #######',
 ' ##PRPPPPPR##',
 '#PPPPPPPRRPRP##',
 ' ####RRRRRRRRRR##',
 '    ##rrRRRrrRRRr##',
 '   #PPRRrrrRRRrrRr##',
 '  #PRRRRRrrr###rrRr#',
 ' #PRRrr#####   ####',
 ' #####')
 }
 if(panic)arm([12,15+Math.round(flail/2),8-Math.round(flail/4),5+flail],true)
 draw(14+(skid?-2:0),15+dy,
 '  ###########',
 ' #PRRRRRRPPPPRR##',
 ' #RRRRRPPPPPPPRRR#',
 '  #rRRRRRRRRRRrrr#',
 '   #rrrrrrrrrrr##',
 '     ##########')
 const x=12+dx,y=dy
 draw(x,y,
 '       ########',
 '     ##LMDDDMMD##',
 '    #MLMMDMDMDDDX#',
 '   #DMLMDMDMMDDDDX#',
 '  #DMLMDMDDMDD####X#',
 '  #MMDDMD#####DDDD##',
 ' #DMD####MMDDDXDXXX#',
 ' #DD#LMDDDXDXXXX####',
 ' #DX#DMDXXXX#######',
 ' #XX#XXX###########',
 '  ##X###############',
 '   ##SS##########S##',
 '   #SFFS#######SFS#',
 '   #SFSSSFFFFFfFFF#',
 '    ##SSSFFFFFFfff#',
 '      #SSFFFFFFFS#',
 '       ##SSSSSSS#',
 '         #######')
 if(panic){
  draw(x+7,y+7,'.WWW..WWW.','WWWW#WWWWW','WW#W#WW#WW','WWWW#WWWWW','.WWW..WWW.')
  draw(x+4,y+8+phase%6,'T','tT','TA')
 }else if(hit||out){
  draw(x+8,y+8,
   'W..W..W..W',
   '.WW....WW',
   '.WW....WW',
   'W..W..W..W')
 }else if(fall||skid){
  draw(x+8,y+8,'www..www','w#w..w#w','www..www')
 }else if(cheer||land){
  draw(x+8,y+9,' ww..ww','w..ww..w')
 }else if(blink&&!moving){
  draw(x+8,y+10,'lwww..lww')
 }else if(sad){
  draw(x+8,y+8,
   '...w..w',
   '.www..ww.',
   'ww#l..w#w',
   'lw#...l#w')
 }else{
  draw(x+8,y+8,
   '.ww...ww',
   'ww#w.ww#w',
   'ww#w.ww#w',
   '.ll...ll')
 }
 if(panic)draw(x+9,y+12,' #####','#wwwww#','#XXXXX#','#XPPPX#',' #RRR#','  ###')
 else if(hit)draw(x+10,y+13,' .####',' ######',' #XPPX#','  ####')
 else if(out)draw(x+10,y+13,' ######','##wwww##','#######',' #PRP#','  #R#','   #')
 else if(sad)draw(x+10,y+14,'  ####',' #SSS#')
 else if(fall||skid)draw(x+10,y+13,' ######','#wrRrww#',' ######')
 else draw(x+9,y+13,'#########','#wwwwwww#',' #wwwww#','  #####')
 draw(x+16,y+10,
 '  ####',
 ' #pFFS#',
 '#SFFPPS#',
 ' #SPPS#',
 '  ####')
 if(sad||out){
 const drop=Math.floor(tick/2)%5
 draw(x+8,y+12,'tT','TA','T','A')
 draw(x+8,y+15+drop,'T','tT','A')
 if(out)draw(x+13,y+12,'T','A','T')
 }
 const pic=document.createElement('canvas')
 pic.width=40;pic.height=36
 const ctx=pic.getContext('2d')
 // One-pixel light edge on navy. Fill each horizontal run as a single rectangle.
 for(let i=0;i<36;i++){
  let line=pix[i].map((p,u)=>p!==' '?p:[pix[i][u-1],pix[i][u+1],pix[i+1]?.[u],pix[i-1]?.[u]].some(v=>v&&v!==' ')?(i<12?'h':'o'):' ')
  for(let u=0;u<40;){let v=u+1;while(v<40&&line[v]===line[u])v++;if(line[u]!==' '){ctx.fillStyle=C[line[u]];ctx.fillRect(u,i,v-u,1)}u=v}
 }
 cache.set(key,pic)
 return pic
}
window.drawThief=function drawThief(ctx,cx,feetY,scale=1,pose='idle',tick=0,facing=1){
 const pic=sprite(moods.has(pose)?pose:'idle',Math.max(0,Math.floor(tick)||0))
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.translate(Math.round(cx),Math.round(feetY))
 if(facing<0)ctx.scale(-1,1)
 const w=2*Math.round(20*scale),h=Math.round(36*scale)
 ctx.drawImage(pic,-w/2,-h,w,h)
 ctx.restore()
}
})();
