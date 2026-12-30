'use strict'
const S=require('../微信小游戏/skewer.js'),fs=require('fs'),path=require('path')
function solve(state,limit=1800){
  const seen=new Set(),trace=[]
  function go(g){
    if(S.win(g))return true
    if(seen.size>=limit||g.steps>g.types*5+3)return false
    const key=g.rows.map((a,i)=>(i===g.frozen?'F':'')+g.veil[i]+':'+a.join(',')).sort().join('/')
    if(seen.has(key))return false
    seen.add(key)
    const moves=[]
    for(let i=0;i<g.rows.length;i++){
      const a=g.rows[i]
      if(!a.length||S.full(a)||S.locked(g,i))continue
      let empty=false
      for(let j=0;j<g.rows.length;j++){
        const b=g.rows[j]
        if(empty&&!b.length)continue
        const n=S.amount(g,i,j)
        if(!n||!b.length&&n===a.length)continue
        if(!b.length)empty=true
        const done=n+b.length===4&&b.every(k=>k===S.top(a))&&!g.veil[j]
        const value=(done?1000:0)+(b.length?70:0)+(a.length===n?60:0)+n*4+(b.length>0&&b.every(k=>k===S.top(a))?30:0)
        moves.push({i,j,value})
      }
    }
    moves.sort((a,b)=>b.value-a.value)
    for(const {i,j} of moves){
      const next={...g,rows:g.rows.map(a=>a.slice()),veil:g.veil.slice()}
      S.move(next,i,j);trace.push([i,j])
      if(go(next))return true
      trace.pop()
    }
    return false
  }
  return go(state)?trace:null
}
if(require.main===module){
 const sets=[]
 let attempts=0
 for(let n=1;n<=S.count;n++){
   const options=[],seen=new Set(),size=n===1?2:6
   for(let seed=0;seed<1500&&options.length<size;seed++){
     const g=S.generate(n,seed)
     if(S.served(g))continue
     const key=g.rows.map(a=>a.join(',')).join('/')
     if(seen.has(key))continue
     seen.add(key);attempts++
     const result=solve(g)
     if(!result||result.length>g.types*4+4)continue
     options.push([seed,result.length])
   }
   if(options.length!==size)throw Error('未排满第 '+n+' 关，已有 '+options.length)
   sets.push(options)
 }
 const file=path.join(__dirname,'../微信小游戏/skewer.js')
 fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/^const sets=.*$/m,'const sets='+JSON.stringify(sets)))
 console.log('共排签',attempts,'次，保留',sets.flat().length,'个可通关布局')
}
module.exports=solve
