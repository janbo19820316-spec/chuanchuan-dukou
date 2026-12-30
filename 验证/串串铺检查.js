'use strict'
const assert=require('node:assert/strict'),S=require('../微信小游戏/skewer'),solve=require('./排签')
const market=require('../微信小游戏/night'),R=require('../微信小游戏/rules'),biz=require('../微信小游戏/profile')
const shop=biz(null,0,R),m=shop.m,b=S.init(m)
let layouts=0,moves=0,thaws=0,flips=0,groups=0
assert(!S.equip(b,0))
assert.equal(S.start(b,2),null)
for(let n=1;n<=S.count;n++){
  const seen=new Set()
  let expected=0
  for(const [seed,par] of S.sets[n-1]){
    const g=S.generate(n,seed)
    const ids=JSON.stringify(g.rows)
    assert(!seen.has(ids));seen.add(ids)
    const plan=solve(g)
    assert(plan&&plan.length===par)
    const inventory=g.rows.flat().sort()
    assert(!S.stuck(g)&&S.served(g)===0)
    for(const [from,to] of plan){
      assert(!S.stuck(g),'误判死局 '+n)
      assert(!S.locked(g,from)&&!S.locked(g,to))
      assert(!S.move(g,from,from))
      const z=S.move(g,from,to)
      assert(z)
      if(z.thaw)thaws++
      if(z.reveal)flips++
      if(z.n>1)groups++
      moves++
      assert(g.rows.every((a,k)=>a.length<=4&&(!a.length||g.veil[k]<a.length)))
      assert.deepEqual(g.rows.flat().sort(),inventory)
    }
    assert(S.win(g))
    const before=m.coins
    b.current=g;g.par=par
    const result=S.finish(m,g)
    assert.equal(result.stars,3)
    assert.equal(result.reward,expected?0:n%10===0?155:55)
    assert.equal(S.finish(m,g),null)
    assert.equal(m.coins,before+result.reward)
    layouts++;expected++
  }
  assert.equal(S.unlocked(b),Math.min(n+1,80))
  const a=S.start(b,n)
  assert.notEqual(S.start(b,n).seed,a.seed)
}
assert.equal(S.stars(b),240)
assert.equal(m.coins,200+80*55+800)
for(let i=0;i<4;i++){
  assert(S.equip(b,i))
  const g=market.create(m)
  assert.equal(g.dip,i)
  assert.equal(g.guests[0].time,i===0?33000:31000)
  const a=g.guests[0],wrong=g.menu.find(f=>!a.dishes.includes(f)),before=a.time
  market.feed(g,wrong);assert.equal(a.time,before-(i===1?1000:3000))
  assert.equal(g.tea,i===3?2:1)
  let goal=0
  for(let j=0;j<2;j++){
    const customer=g.guests[g.selected]
    goal+=100+j*10+Math.floor(customer.time/1000)+(i===2?j*30:0)
    customer.dishes.forEach(f=>market.feed(g,f))
  }
  assert.equal(g.points,goal)
  assert(S.equip(b,i)&&S.selected(m)===-1)
}
assert(thaws&&flips&&groups)
console.log('串串铺全布局三星验证、数量守恒、奖励去重和四种夜市蘸料通过',{layouts,moves,thaws,flips,groups})
