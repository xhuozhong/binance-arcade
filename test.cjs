'use strict'
// Headless logic regression test. No network, npm dependencies or saved user progress.
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
const noop = () => {}
const store = new Map()
function boot() {
  const labels = []
  const ctx = new Proxy({
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
    fillText: label => labels.push(String(label)),
    getImageData: (_x,_y,w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
    measureText: s => ({ width: String(s).length * 14, actualBoundingBoxAscent: 10, actualBoundingBoxDescent: 2 })
  }, {get: (v, k) => v[k] ?? noop})
  const element = () => ({style: {}, getContext: () => ctx, addEventListener: noop, append: noop})
  const events = {}
  const env = {
    addEventListener(name, fn) {events[name] = fn},
    localStorage: {getItem: k => store.get(k), setItem: (k, v) => store.set(k, v)},
    document: {getElementById: element, createElement: element, addEventListener: noop},
    matchMedia: () => ({matches: false}), navigator: {}, requestAnimationFrame: noop,
    Image: class {}, innerWidth: 1280, innerHeight: 720
  }
  env.window = env
  vm.createContext(env)
  for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    // An observer inside the local test copy only. Leave the event handlers, simulation and scoring intact.
    const marker = 'img.onload=()=>{render()}'
    const probe = 'window.observe={render,tick,get mode(){return mode},get w(){return world},get progress(){return save},get targets(){return controls},get stageIndex(){return lv}};'
    vm.runInContext(js.replace(marker, probe + marker), env)
  }
  const o = env.observe
  o.screenText = () => {labels.length=0; o.render(); return labels.join('\n')}
  const drawThief = env.drawThief
  o.rebounds = []
  env.drawThief = (ctx, x, y, scale, pose, ...args) => {
    if (pose==='panic' && scale>=1) o.rebounds.push(y)
    drawThief(ctx, x, y, scale, pose, ...args)
  }
  o.settlements = []
  const drawSettlement = env.drawSettlement
  env.drawSettlement = (ctx, stage, age) => {
    o.settlements.push(stage)
    drawSettlement(ctx, stage, age)
  }
  o.key = (code, down=true) => events[down ? 'keydown':'keyup']({code, preventDefault: noop})
  o.step = n => {for(let i=0;i<n;i++) o.tick(1/120)}
  o.click = id => {o.render(); o.targets.find(t => t.id === id).fn()}
  o.routes = env.starRoutes
  o.levels = env.stages
  return o
}
function followRoute(q,i,until) {
  let surges=0
  for (const op of q.routes[i]) {
    const surging=q.w.rush?.surge
    q.key('ArrowRight',op!=='s')
    if(op==='j'){q.key('Space',false);q.key('Space')}
    if(op==='r'||op==='s')q.key('Space',false)
    q.step(18)
    if(!surging && q.w.rush?.surge)surges++
    if(until?.(q.w))return
  }
  assert.ok(!until,q.levels[i].title+' never reached the expected challenge')
  return surges
}
function runToQuiz(q,i) {
  const surges=followRoute(q,i)
  assert.equal(q.mode,'quiz')
  if(i>0 && i<4){
    const {lv,n,misses}=q.w.mission
    assert.deepEqual([lv,n,misses],[i,3,0])
  }else if(i===4){
    const {hits,attempts,done}=q.w.boss
    assert.deepEqual([hits,attempts,done],[3,3,true])
  }else if(i===5){
    assert.deepEqual([q.w.rush.boost,surges,q.w.rush.clear],[true,2,true])
  }
  q.step(30)
}
const q = boot()
q.key('Enter')
for (let i=0;i<6;i++) {
  assert.equal(q.mode, 'play')
  assert.equal(q.w.practice,false)
  const original = q.w
  q.key('Escape')
  q.click('demo')
  const ghost = q.w
  q.step(q.routes[i].length * 18 + 240)
  assert.equal(q.mode,'pause')
  assert.equal(ghost.stars,3)
  assert.equal(ghost.resets,0)
  assert.equal(q.w,original)
  assert.equal(q.progress.best.length,i)
  q.key('Escape')
  runToQuiz(q,i)
  q.key(q.levels[i].ok===0?'Digit1':'Digit2')
  assert.equal(q.mode,'act')
  q.step(480)
  assert.equal(q.mode,'result')
  assert.equal(q.progress.best[i].grade,3)
  console.log(q.levels[i].title,q.w.elapsed.toFixed(2)+'s',q.w.bank+' coins','3/3')
  assert.match(q.screenText(),/回答正确/)
  q.key('Enter')
}
assert.equal(q.mode,'end')
const restored=boot()
assert.equal(restored.progress.best.reduce((sum,entry)=>sum+entry.grade,0),18)
console.log('OK · all six routes, demo isolation, progression and save/restore')

// Run off each first ledge twice. The second fall exercises a wallet with only
// one coin left. Use normal input so an instant, invisible reset fails this test.
const savedProgress=JSON.stringify(restored.progress)
const savedRecords=[...store]
for(let i=0;i<6;i++){
  const game=boot()
  game.click('map')
  game.click('map-'+i)
  const w=game.w, stage=game.levels[i].title
  const lives=new RegExp('×\\s*'+(6-i))
  const startX=w.hero.x, startY=w.hero.y
  for(let attempt=0;attempt<2;attempt++){
    game.key('ArrowRight')
    for(let n=0;n<300&&!w.miss;n++)game.step(1)
    game.key('ArrowRight',false)
    assert.ok(w.miss,stage+' should animate a fall at the first gap')
    assert.equal(game.mode,'play')
    const coins=w.bank
    assert.equal(coins,attempt===0?3:1)
    game.step(68)
    const atPause=w.miss.t
    assert.ok(atPause>0)
    game.rebounds.length=0
    assert.match(game.screenText(),lives)
    assert.ok(game.rebounds.some(y=>y>0 && y<310),stage+' must visibly bounce above the gap')
    game.key('Escape')
    assert.equal(game.mode,'pause')
    game.step(240)
    assert.equal(w.miss.t,atPause)
    game.key('Escape')
    assert.equal(game.mode,'play')
    game.step(100)
    assert.ok(w.miss.t>atPause)
    game.render()
    assert.equal(w.resets,attempt)
    game.step(210)
    assert.ok(!w.miss)
    assert.equal(w.resets,attempt+1)
    assert.equal(w.checkpoint,0)
    assert.equal(w.hero.x,startX)
    assert.equal(w.hero.y,startY)
    assert.equal(w.bank,Math.max(0,coins-2))
    assert.equal(game.stageIndex,i)
    assert.match(game.screenText(),lives)
    assert.deepEqual(game.settlements,[])
    assert.equal(JSON.stringify(game.progress),savedProgress)
    assert.deepEqual([...store],savedRecords)
  }
  console.log('OK ·',stage,'fall, pause/resume, checkpoint, coins, lives and records')
}

// Choose locked stages on an empty save. Follow the actual route up to each
// challenge, then deliberately make a mistake with ordinary keyboard input.
store.clear()
function practice(i){
  const game=boot()
  game.click('map')
  game.click('map-'+i)
  assert.equal(game.stageIndex,i)
  assert.equal(game.w.practice,true)
  return game
}
const trial=practice(1)
runToQuiz(trial,1)
trial.key('Digit'+(1+trial.levels[1].ok))
trial.step(480)
assert.equal(trial.mode,'result')
trial.click('next')
assert.equal(trial.mode,'map')
assert.equal(trial.progress.best.length,0)
assert.equal(store.size,0)

for(const i of [2,3]){
  const game=practice(i)
  followRoute(game,i,w=>w.mission.phase===(i===2?'call':'warn'))
  if(i===2){
    game.step(30) // Connected, but the needle has yet to reach green.
    game.key('Space')
  }else game.key('ArrowRight') // Stay visible during the scan.
  game.step(i===2?18:204)
  const {phase,n,misses}=game.w.mission
  assert.deepEqual([phase,n,misses],['retry',0,1])
  assert.equal(game.mode,'play')
}
const fight=practice(4)
followRoute(fight,4,w=>w.boss?.phase==='windup')
fight.step(480) // Keep running without jumping through the first punch.
const {attempts,hits,retries,done}=fight.w.boss
assert.deepEqual([attempts,hits,retries,done],[1,0,1,false])
assert.equal(fight.mode,'play')

for(const atFlag of [false,true]){
  const game=practice(5),w=game.w
  if(atFlag)followRoute(game,5,w=>w.checkpoint>0)
  else {game.key('ArrowRight');game.step(18)}
  const flag=w.platforms[w.checkpoint]
  assert.ok(w.rush.boost)
  const front=w.rush.front
  game.key('Escape')
  game.step(240)
  assert.equal(w.rush.front,front)
  game.key('Escape')
  game.key('ArrowRight',false)
  game.key('ArrowLeft')
  for(let n=0;n<360&&!w.miss;n++)game.step(1)
  assert.ok(w.rush.front>front)
  assert.equal(w.rush.boost,false)
  assert.ok(w.miss && w.miss.x<flag.x+flag.w,'braking must break the bridge before the gap')
  game.key('ArrowLeft',false)
  game.step(600)
  assert.equal(w.resets,1)
  assert.equal(w.hero.platform,flag)
  assert.equal(w.rush.running,false)
  assert.ok(w.rush.front<w.hero.x)
  game.key('ArrowRight')
  game.step(18)
  assert.ok(w.rush.running && w.rush.boost && w.hero.vx>0)
}
assert.equal(store.size,0)
console.log('OK · practice isolation, mistimed calls, visible scans, missed dodge, bridge braking and restart')

// A failed answer must never cost the thief a life or count as a completed gate.
const retry=boot()
retry.key('Enter')
runToQuiz(retry,0)
const answer=retry.levels[0].ok
assert.equal(retry.stageIndex,0)
retry.key('Digit'+(2-answer))
assert.equal(retry.mode,'quiz')
assert.match(retry.screenText(),/×\s*6/)
assert.equal(retry.w.mistakes,1)
retry.step(480)
assert.equal(retry.mode,'quiz')
assert.match(retry.screenText(),/×\s*6/)
assert.equal(retry.stageIndex,0)
assert.deepEqual(retry.settlements,[])
assert.equal(retry.progress.best.length,0)
assert.equal(boot().progress.best.length,0)
retry.key('Digit'+(1+answer))
assert.equal(retry.mode,'act')
retry.step(480)
assert.equal(retry.mode,'result')
assert.equal(retry.w.resets,0)
const entry=boot().progress.best[0]
assert.equal(entry.stars,3)
assert.equal(entry.flawless,false)
assert.equal(entry.grade,2)
assert.match(retry.screenText(),/回答正确/)
assert.deepEqual(retry.settlements,[0])
retry.key('Enter')
assert.equal(retry.mode,'play')
assert.equal(retry.stageIndex,1)
assert.match(retry.screenText(),/×\s*5/)
console.log('OK · wrong answer stays in quiz without settlement, correct retry awards two stars and advances one stage')
