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
function runToQuiz(q,i) {
  for (const op of q.routes[i]) {
    q.key('ArrowRight',op!=='s')
    if(op==='j'){q.key('Space',false);q.key('Space')}
    if(op==='r'||op==='s')q.key('Space',false)
    q.step(18)
  }
  assert.equal(q.mode,'quiz')
  q.step(30)
}
const q = boot()
q.key('Enter')
for (let i=0;i<6;i++) {
  assert.equal(q.mode, 'play')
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
restored.key('Enter')
restored.key('ArrowRight')
restored.step(250)
restored.key('ArrowRight',false)
assert.ok(restored.w.dunk)
const missedAt=restored.w.dunk.t
restored.key('Escape')
restored.step(240)
assert.equal(restored.w.dunk.t,missedAt)
restored.key('Escape')
restored.step(340)
assert.equal(restored.w.dunk,null)
assert.equal(restored.w.resets,1)
assert.equal(restored.w.checkpoint,0)
assert.equal(restored.w.hero.x,74)
assert.equal(restored.w.bank,1)
assert.match(restored.screenText(),/×\s*6/)
console.log('OK · all six routes, demo isolation, progression, save/restore, fall recovery')

// A failed answer must never cost the thief a life or count as a completed gate.
store.clear()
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
