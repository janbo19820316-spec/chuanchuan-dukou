'use strict'
const assert=require('node:assert/strict'),F=require('../微信小游戏/flavor'),N=require('../微信小游戏/night')
const R=require('../微信小游戏/rules'),business=require('../微信小游戏/profile')
const shop=business(null,0,R),m=shop.m,b=m.flavor
assert.equal(F.kitchen(m,1),null)
assert.equal(F.wrap(m,0),false)
assert.equal(new Set(F.recipes.flatMap(r=>r.items)).size,48)
for(let i=0;i<16;i++){
  const g=F.kitchen(m,i)
  const before=m.coins
  assert.equal(F.taste(m,g),false)
  for(const f of g.menu.filter(k=>!g.r.items.includes(k)).slice(0,2))assert(F.pick(g,f))
  F.pick(g,g.r.items[2]);F.taste(m,g)
  assert.equal(g.locked.length,1);assert.equal(g.wrong.length,2)
  assert(!F.pick(g,g.r.items[2]))
  F.pick(g,g.r.items[0]);F.pick(g,g.r.items[1]);F.taste(m,g)
  assert.equal(m.coins-before,80)
  assert(!F.taste(m,g))
  for(let k=0;k<10;k++){
    const h=F.kitchen(m,i)
    assert.equal(new Set(h.menu).size,9)
    for(const f of h.r.items)assert(F.pick(h,f))
    F.taste(m,h);assert.equal(h.result.stars,3)
    assert.equal(h.result.reward,k?0:15)
  }
  assert.equal(m.coins-before,95)
  m.flavor.sign=i;m.market.records=[9,11,16]
  for(let j=0;j<3;j++)for(let k=0;k<25;k++){
    const g=N.create(m,j)
    assert.equal(new Set(g.menu).size,9)
    assert(g.guests[0].special)
    for(let turn=0;turn<10;turn++){
      for(const v of g.guests){
        assert(v.dishes.every(f=>g.menu.includes(f)))
      }
      for(const f of g.guests[g.selected].dishes)assert.notEqual(N.feed(g,f),'wrong')
    }
    assert(g.chef>=2&&g.points>1000)
  }
}
assert.equal(b.seen.length,48)
for(let i=0;i<4;i++){
 const before=m.coins
 for(let j=0;j<3;j++)assert(F.wrap(m,i))
 assert.equal(m.coins,before+(i+1)*100)
}
assert.deepEqual(b,business(JSON.parse(JSON.stringify(m)),0,R).m.flavor)
for(let level=-1;level<3;level++)for(let trial=0;trial<100;trial++){
 const d=F.match(level)
 for(let i=0;i<4;i++){
   assert.equal(F.hit(d,0,d.target[0]),null)
   F.advance(d,d.wait+3)
   if(!i&&level===-1){
     assert.equal(F.hit(d,0,d.board.find(f=>!d.target.includes(f))),'wrong')
     assert.equal(F.hit(d,0,d.target[0]),null)
     F.advance(d,851)
   }
   for(const f of d.target)assert(F.hit(d,0,f))
   assert.equal(F.hit(d,1,d.target[0]),null)
   F.advance(d,1000)
 }
 assert.equal(d.champ,0)
 const before=m.coins,award=F.award(m,d)
 assert.equal(award,trial?0:(level+1)*80)
 assert.equal(F.award(m,d),0);assert.equal(m.coins,before+award)
}
assert.deepEqual(b.wins,[100,100,100])
const bot=F.match(2)
for(let i=0;i<4;i++){F.advance(bot,5800);F.advance(bot,1000)}
assert.equal(bot.champ,1)
let count=0
for(let n=7;n<=R.count;n+=7){
 for(const deal of R.choices(n)){
  const s=R.replay(n,[],deal)
  const order=F.offer(R,s)
  if(n%3===0||n%5===0){assert(!order);continue}
  assert(order)
  const seq=[]
  while(s.done<s.total||s.firePending){const id=R.suggest(s);assert(R.act(s,id));seq.push(id)}
  for(const key of ['light','run']){
    const one=business(null,n-1,R)
    one.m.flavor.order={...order,key}
    const bonus=key==='light'?60:80
    assert.equal(F.prize(one.m,s),bonus)
    const baseline=business(null,n-1,R).win(s,seq,0,0).reward
    assert.equal(one.win(s,seq,0,0).reward,baseline+bonus)
    assert.equal(one.win(s,seq,0,0).reward,0)
    assert.equal(one.m.flavor.bounties,1)
  }
  count++
 }
}
console.log('两项悬赏均可按五格走法完成，盘面数',count)
console.log('16 道菜、48 种食材、1200 场招牌夜市、400 场同屏及人机对战、奖励去重和存档检查通过')
