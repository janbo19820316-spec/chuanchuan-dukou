'use strict'
const assert=require('node:assert/strict'),N=require('../微信小游戏/night'),R=require('../微信小游戏/rules'),biz=require('../微信小游戏/profile')
let now=Date.UTC(2026,0,1,15,56)
const shop=biz(null,0,R,()=>now),m=shop.m
const b=m.market
assert.equal(N.create(m,1),null)
let g=N.create(m)
assert.equal(N.tea(g),true);assert.equal(N.tea(g),false)
assert.equal(g.guests[0].time,36000)
N.tick(g,36000)
assert(g.ended&&g.lost===3)
assert.equal(N.settle(g,shop).won,false)
for(let n=0;n<3;n++){
  for(let trial=0;trial<100;trial++){
    const g=N.create(m,n)
    assert.equal(new Set(g.menu).size,9)
    assert(g.guests.every(v=>v.dishes.includes(g.fav[v.id])))
    const goal=[9,13,19][n]
    for(let i=0;i<goal;i++){
      const a=g.guests[g.selected]
      assert.equal(new Set(a.dishes).size,a.dishes.length)
      for(const f of a.dishes){
        assert(g.menu.includes(f))
        N.tick(g,Math.floor(60000/goal/g.stall.size)-20)
        assert.notEqual(N.feed(g,f),'wrong')
      }
    }
    assert.equal(g.served,goal);assert.equal(g.lost,0)
    assert.equal(N.settle(g,shop),null)
    N.tick(g,2000);assert(g.ended)
    const prior=m.coins,r=N.settle(g,shop)
    assert(r.won);assert.equal(r.first,!trial)
    assert.deepEqual(r,N.settle(g,shop));assert.equal(prior+r.reward,m.coins)
    assert.equal(N.feed(g,g.menu[0]),null)
  }
}
assert.equal(m.coins,200+600+300);assert.equal(shop.today().tips,300)
now+=3600000
assert(!shop.today().tips)
assert.equal(N.toggle(m,1),true)
const restore=biz(JSON.parse(JSON.stringify(m)),0,R,()=>now)
assert.equal(restore.m.market.companion,1)
assert.equal(N.toggle(m,1),true);assert.equal(m.market.companion,-1)
g=N.create(m,2);const a=g.guests[0]
assert.equal(a.time,18000);assert.equal(N.feed(g,a.dishes[0]),'ok')
assert.equal(N.feed(g,a.dishes[0]),'wrong');assert.equal(a.time,15000)
m.show=[1,2,3,4];m.shop=3;assert.equal(N.bonus(m),5)
const s=R.create(3),f=N.special(s).food,seq=[]
while(!s.finished){
 const a=s.board.filter(Boolean).flatMap(p=>p.items).find(v=>v.f===f)
 seq.push(a.id);R.act(s,a.id)
}
assert.equal(s.firstServed,f)
while(s.done<s.total){const id=R.suggest(s);seq.push(id);R.act(s,id)}
const fresh=biz(null,0,R)
assert.equal(fresh.win(s,seq,0,0).reward,70)
assert.equal(fresh.m.market.visits[0],1)
assert.equal(fresh.win(s,seq,0,0).reward,0)
assert.equal(fresh.m.market.visits[0],1)
console.log('300 场夜市全档位试走、耐心与错误扣时、熟客升级、首胜去重、小费上限和跨日、主线加单通过')
