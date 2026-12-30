'use strict'
const fs=require('fs'),path=require('path'),file=path.join(__dirname,'../微信小游戏/rules.js')
const R=require(file)
const layouts=[]
const key=s=>s.board.map(p=>p?p.ice?'冰':p.lid?'盖':p.items.map(a=>a.f).join(','):'').join('/')
for(let n=1;n<=R.count;n++){
  const legacy=key(R.create(n)),seen=new Set([legacy]),select=[]
  for(const mod of [1,2,3,0]){
    let options=[]
    for(let j=0;j<1500;j++){
      const deal=(mod||4)+4*j,s=R.create(n,undefined,deal),view=key(s)
      if(seen.has(view))continue
      let cost=0
      for(let step=0;step<240;step++){
        const id=R.suggest(s)
        if(id===null)break
        const res=R.act(s,id)
        if(res.some(v=>v.type==='store'))cost+=s.tray.length+1
      }
      if(s.done!==s.total||s.firePending||s.failed)continue
      seen.add(view);options.push({deal,cost})
      if(options.length>=(n<7?2:5))break
    }
    if(options.length<2)throw Error([n,mod,options.length].join('/'))
    options.sort((a,b)=>mod===1?a.cost-b.cost:b.cost-a.cost)
    select.push(...options.slice(0,2).map(v=>v.deal))
  }
  layouts.push(select)
  if(n%100===0)console.log(n)
}
fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/^const layouts=.*$/m,'const layouts='+JSON.stringify(layouts)))
console.log('已写入 '+layouts.length+' 关，每关 8 种盘面')
