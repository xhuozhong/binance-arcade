'use strict'
const fs=require('fs'),path=require('path'),root=__dirname
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const data=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
const files=['cast.js','tiles.js','gates.js','settle.js','levels.js','routes.js','lake.js','falls.js','costumes.js','missions.js','boss.js','bridge.js','play.js']
const assets={atlas:data('assets/winter.png','image/png')}
for(let [k,v] of Object.entries({bgm:'theme',jump:'jump',fail:'fail',coin:'coin'}))assets[k]=data('assets/'+v+'.mp3','audio/mpeg')
const page=read('index.tpl').replace('__GAME_ICON__',()=>data('assets/thief.png','image/png')).replace('__GAME_ASSETS__',()=>JSON.stringify(assets)).replace('__GAME_LOGIC__',()=>files.map(n=>'<script>\n'+read(n)+'\n</script>').join('\n'))
fs.writeFileSync(process.argv[2]||path.join(root,'index.html'),page)
