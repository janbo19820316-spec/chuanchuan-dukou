'use strict'
const R=require('../微信小游戏/rules.js'),assert=require('node:assert/strict')
const seen=new Set()
let peak=0,combo=0,refill=0,covered=0,stuck=0,swap=0,failed=0
function validate(s){
  const stock=Array(48).fill(0),needs=Array(48).fill(0),ids=new Set()
  assert.equal(s.board.length,9)
  for(const p of s.board.concat(s.queue)){
    if(!p)continue
    assert(p.items.length>0&&p.items.length<=p.n&&p.n<=4)
    for(const a of p.items){
      assert(!ids.has(a.id));ids.add(a.id)
      seen.add(a.f);stock[a.f]++
    }
  }
  for(const f of s.tray){stock[f]++;assert.equal(R.indexOf(s,f),-1)}
  const active=new Set()
  for(const a of s.orders)if(a){
    assert(!active.has(a.f));active.add(a.f)
    needs[a.f]+=a.left
    if(a.side!==undefined)needs[a.side]++
  }
  s.deck.forEach(f=>{
    if(s.sides[f]===undefined)needs[f]+=3
    else{needs[f]+=2;needs[s.sides[f]]++}
  })
  assert.deepEqual(stock,needs)
  assert.equal(s.total-s.done,stock.reduce((a,b)=>a+b))
  assert(s.tray.length<=s.capacity&&s.capacity<=7)
}
let prevKinds=0,prevTotal=0
for(let n=1;n<=R.count;n++){
  let s=R.create(n)
  const kinds=new Set(s.board.concat(s.queue).filter(Boolean).flatMap(p=>p.items.map(a=>a.f))).size
  if(n<=120){
    assert.equal(s.rule.kind,n<=30?'copper':n<=70?'pair':'four')
    assert(kinds>=prevKinds&&s.total>=prevTotal,'难度回落 '+n)
  }else assert.equal(s.rule.z,Math.floor((n-121)/75))
  if(n<=6){assert.equal(kinds,n+1);assert.equal(s.total,3*(n+1))}
  prevKinds=kinds;prevTotal=s.total
  const history=[]
  validate(s)
  for(let i=0;i<245&&s.done<s.total;i++){
    const id=R.suggest(s)
    assert.equal(typeof id,'number','纯点菜路线阻塞，第'+n+'关')
    const before=s.queue.length,events=R.act(s,id)
    assert(events);history.push(id)
    if(events.some(e=>e.type==='auto'))combo++
    if(events.some(e=>e.type==='lift'))covered++
    if(events.some(e=>e.type==='mix'))swap++
    if(s.queue.length<before)refill++
    peak=Math.max(peak,s.tray.length)
    validate(s)
    if(i%23===4)assert.deepEqual(R.replay(n,history),s)
  }
  assert.equal(s.done,s.total);assert.deepEqual(R.replay(n,history),s)
  for(let j=0;j<15;j++){
    const a=R.create(n),seq=[]
    for(let t=0;t<35&&a.done<a.total;t++){
      const options=a.board.filter(Boolean).flatMap(p=>p.items.map(i=>i.id))
      let id=options[(j*11+t*9+n)%options.length]
      if(j<3&&t===4)id='extra'
      if(j>=3&&t===8)id='scoop'
      if(j>=3&&t===10&&a.tray.length)id='clear'
      if(t===5||t===12)id='add'
      if(!R.act(a,id)){
        id=R.suggest(a)
        if(id===null){stuck++;break}
        assert(R.act(a,id))
      }
      seq.push(id);validate(a)
      if(a.failed){failed++;break}
    }
    assert.deepEqual(a,R.replay(n,seq))
  }
}
assert.equal(seen.size,48);assert(covered&&combo&&refill)
for(const n of [1,14,21,78,106,120]){
  const s=R.create(n),seq=[]
  for(const id of ['extra','extra','extra']){
    assert(R.act(s,id))
    seq.push(id)
    assert.equal(s.mixes,seq.length)
    validate(s)
    assert.deepEqual(R.replay(n,seq),s)
  }
  assert.equal(R.act(s,'mix'),null)
  while(s.done<s.total&&seq.length<180){
    const id=R.suggest(s)
    assert.notEqual(id,null)
    assert(R.act(s,id));seq.push(id)
  }
  assert.equal(s.done,s.total)
  assert.deepEqual(R.replay(n,seq),s)
}
const four=R.replay(78,[5,16,18])
assert.deepEqual(four.orders[1],{f:13,main:7,left:1,start:1})
validate(four)
assert(R.act(four,'extra'))
const side=four.board.filter(Boolean).flatMap(p=>p.items).find(a=>a.f===13)
assert(R.act(four,side.id).some(e=>e.type==='direct'&&e.portion===2))
assert.equal(four.finished,1)
validate(four)
console.log('难度递增、顺序换锅、无视频通关、奖励换盘和小锅主配菜检查通过')
for(const level of [6,31,78]){
  for(const capacity of [5,6,7]){
    const seq=Array(capacity-5).fill('add')
    const s=R.replay(level,seq)
    const pick=matching=>s.board.filter(p=>p&&!p.ice&&!p.lid).flatMap(p=>p.items)
      .find(a=>(R.indexOf(s,a.f)>=0)===matching).id
    while(s.tray.length<capacity){
      const id=pick(false)
      assert(R.act(s,id).some(e=>e.type==='store'))
      seq.push(id)
      assert.equal(s.failed,false)
    }
    const next=pick(true)
    assert(R.act(s,next).some(e=>e.type==='direct'))
    seq.push(next)
    assert(!s.failed&&s.done===1&&s.tray.length===capacity)
    if(level>6){
      const ice=s.board.find(p=>p&&p.ice)
      assert.equal(R.act(s,ice.items[0].id),null)
      const lid=s.board.find(p=>p&&p.lid&&!p.ice)
      const id=lid.items[0].id
      assert.equal(R.act(s,id)[0].type,'lift');seq.push(id)
      assert(!s.failed)
    }
    const bad=pick(false)
    assert.equal(R.act(s,bad)[0].type,'fail')
    seq.push(bad);validate(s)
    assert(s.failed&&s.done===1&&s.tray.length===capacity)
    assert.equal(R.suggest(s),null)
    for(const action of [pick(true),bad,'add','clear','extra','scoop'])assert.equal(R.act(s,action),null)
    assert.deepEqual(R.replay(level,seq),s)
  }
}
console.log('三类锅型、5 至 7 格的满格点对、误点失败、禁止续玩与存档恢复通过')
console.log('通关和存档重放通过，另检查',R.count*15,'局混合操作',{levels:R.count,foods:seen.size,peak,combo,refill,covered,swap,stuck,failed})
