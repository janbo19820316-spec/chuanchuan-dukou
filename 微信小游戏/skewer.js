'use strict'
;(()=>{
// 每根竹签的第一个元素靠近手柄。种子和规则版本一起保存，重开轮换已验算的盘面。
const stages=['初摆小摊','满街飘香','雾里寻鲜','冰河码头','山城叠味','雪夜灯市','迷雾长街','百味盛宴']
const sets=[[[0,3],[1,3]],[[0,4],[1,4],[2,4],[3,4],[4,4],[5,4]],[[0,8],[1,4],[2,8],[3,8],[4,8],[5,8]],[[0,4],[1,4],[2,4],[3,8],[4,4],[5,4]],[[0,6],[1,7],[2,11],[3,11],[4,10],[5,11]],[[0,12],[1,15],[2,12],[3,12],[4,13],[5,14]],[[0,17],[1,13],[2,15],[3,15],[4,15],[5,11]],[[0,13],[1,11],[2,14],[3,13],[5,15],[6,15]],[[0,9],[1,11],[2,10],[3,12],[4,15],[5,11]],[[0,11],[1,11],[2,11],[3,18],[4,8],[5,13]],[[0,14],[2,16],[3,12],[4,8],[5,12],[6,13]],[[0,17],[1,11],[2,19],[3,17],[4,16],[5,19]],[[0,17],[1,16],[2,11],[3,8],[4,11],[5,12]],[[0,13],[1,15],[2,13],[3,14],[4,12],[5,12]],[[0,11],[7,11],[8,11],[9,13],[10,9],[12,13]],[[0,19],[1,20],[2,19],[3,20],[4,15],[5,17]],[[0,16],[1,18],[2,17],[3,20],[4,19],[5,17]],[[0,18],[1,20],[2,16],[3,16],[4,19],[5,16]],[[0,15],[1,18],[2,14],[3,19],[4,17],[5,16]],[[0,13],[3,16],[6,15],[11,18],[12,14],[17,16]],[[0,11],[1,11],[2,12],[3,14],[4,14],[5,15]],[[1,17],[2,13],[3,14],[4,8],[5,12],[6,15]],[[0,14],[1,16],[2,12],[3,15],[4,14],[5,11]],[[0,14],[1,17],[2,11],[3,12],[4,13],[5,16]],[[0,9],[1,9],[3,14],[5,11],[7,13],[8,9]],[[0,15],[1,17],[2,19],[3,23],[4,15],[5,16]],[[0,20],[1,12],[2,14],[3,16],[4,24],[5,24]],[[0,21],[2,20],[3,18],[4,20],[5,13],[6,21]],[[0,19],[1,22],[2,19],[3,21],[4,20],[5,19]],[[4,15],[5,17],[8,15],[9,18],[11,15],[12,17]],[[0,16],[1,21],[2,14],[3,17],[4,19],[5,20]],[[0,17],[1,20],[2,18],[3,19],[4,20],[5,18]],[[0,18],[1,18],[2,17],[3,14],[4,16],[5,16]],[[0,18],[1,21],[2,20],[3,14],[4,18],[5,18]],[[0,14],[1,18],[2,14],[3,13],[4,22],[5,18]],[[0,25],[1,20],[2,25],[3,16],[4,21],[5,18]],[[0,22],[1,22],[2,22],[3,17],[4,19],[5,27]],[[0,19],[1,20],[2,18],[3,20],[4,24],[5,20]],[[0,26],[1,23],[2,19],[3,25],[5,21],[6,24]],[[0,20],[1,22],[2,23],[3,19],[4,25],[5,27]],[[0,20],[1,17],[2,20],[3,24],[4,22],[5,25]],[[0,17],[1,26],[2,19],[3,23],[4,20],[5,24]],[[1,28],[2,26],[3,26],[4,20],[5,27],[6,22]],[[0,19],[1,19],[2,21],[3,22],[4,23],[5,19]],[[0,19],[2,22],[5,19],[13,17],[14,21],[18,19]],[[0,23],[1,32],[2,24],[3,25],[4,26],[5,25]],[[0,29],[1,24],[2,28],[3,25],[4,28],[5,23]],[[0,26],[2,31],[3,30],[4,30],[5,26],[6,31]],[[0,24],[1,24],[2,27],[3,28],[4,25],[5,29]],[[3,22],[8,23],[52,23],[55,23],[102,26],[129,21]],[[0,23],[1,21],[2,22],[3,23],[4,24],[5,22]],[[0,21],[1,24],[2,24],[3,21],[4,23],[5,19]],[[0,22],[1,19],[2,24],[3,21],[4,24],[5,16]],[[0,19],[1,16],[2,23],[3,22],[4,24],[5,19]],[[0,21],[1,22],[2,20],[3,21],[4,23],[5,27]],[[0,27],[2,28],[3,25],[4,26],[5,25],[6,30]],[[0,27],[1,26],[2,29],[3,27],[5,25],[6,25]],[[0,27],[1,29],[2,28],[3,23],[4,28],[5,30]],[[0,26],[1,27],[2,25],[3,30],[4,27],[5,26]],[[0,26],[1,29],[2,26],[3,25],[4,24],[5,22]],[[0,27],[1,31],[2,26],[3,30],[4,27],[5,28]],[[0,27],[1,26],[2,29],[4,32],[5,25],[6,26]],[[0,22],[1,23],[2,30],[3,25],[4,20],[5,26]],[[0,28],[1,26],[3,31],[4,27],[5,30],[6,26]],[[24,23],[32,21],[36,25],[84,27],[91,26],[118,24]],[[0,28],[1,30],[2,30],[3,35],[4,33],[5,32]],[[0,32],[1,29],[2,31],[3,35],[5,32],[7,34]],[[0,32],[1,29],[2,33],[3,31],[4,29],[5,31]],[[0,34],[1,29],[3,34],[4,29],[6,24],[7,34]],[[7,31],[84,27],[87,31],[111,27],[121,26],[222,27]],[[0,25],[1,24],[2,22],[3,22],[4,28],[5,28]],[[0,28],[1,31],[2,31],[3,31],[4,23],[5,25]],[[0,29],[1,30],[2,26],[3,28],[4,29],[5,28]],[[0,26],[2,24],[3,27],[4,23],[5,26],[7,26]],[[0,25],[1,27],[2,28],[3,27],[4,26],[5,22]],[[0,30],[1,36],[2,33],[3,35],[4,29],[5,29]],[[0,29],[1,30],[2,34],[3,30],[4,35],[5,31]],[[0,32],[1,28],[2,30],[3,28],[5,29],[6,27]],[[0,31],[1,27],[2,29],[3,32],[4,26],[5,34]],[[0,30],[1,31],[3,26],[4,30],[5,29],[6,26]]]
const count=80
const capacity=4
const top=a=>a[a.length-1]
const full=a=>a.length===capacity&&a.every(f=>f===a[0])
const served=g=>g.rows.filter(full).length
const win=g=>served(g)===g.types
const locked=(g,k)=>k===g.frozen&&served(g)<g.unlock
const hidden=(g,k,i)=>i<g.veil[k]
function rng(seed){
  return n=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    seed^=seed>>>16
    return Math.floor((seed>>>0)*n/4294967296)
  }
}
function mix(list,r){
  for(let j=list.length-1;j>0;j--){
    const k=r(j+1)
    ;[list[j],list[k]]=[list[k],list[j]]
  }
  return list
}
function spec(n){
  const chapter=Math.floor((n-1)/10),step=(n-1)%10
  const types=chapter===0?[2,3,3,3,3,4,4,4,4,4][step]:
    [0,4,4,5,6,6,7,7][chapter]+(step>=5?1:0)
  const ice=[3,5,7].includes(chapter)
  const hidden=[0,0,1,0,2,1,3,2][chapter]
  return {types,chapter,step,ice,hidden,unlock:ice?(chapter===7?3:chapter===5?2:1):0,
    spare:n===1||n===2?1:chapter>=1&&(step===4||step===9)&&!ice?1:2}
}
function generate(n,seed){
  const cfg=spec(n),r=rng((n*781973)^Math.imul(seed+91,174653))
  const pool=n===1?[0,1]:mix([0,1,2,3,4,5,6,8,10,13,15,16,17,18,19,21,22,23,24,26,27,28,29,30,31,32,33,34,35,37,39,41,42,45,47],r).slice(0,cfg.types)
  const rows=pool.map(k=>Array(4).fill(k))
  if(n===1){
    const t=seed%2
    rows[t].pop();rows[t].push(pool[1-t]);rows[1-t].pop();rows[1-t].push(pool[t])
    if(t)rows.reverse()
  }else if(n<=4){
    const layers=n===2?1:2
    for(let i=0;i<layers;i++){
      const offset=1+r(cfg.types-1)
      for(let k=0;k<pool.length;k++)rows[k][3-i]=pool[(k+offset)%pool.length]
    }
  }else{
    const batch=mix(rows.flat(),r)
    for(let k=0;k<rows.length;k++)rows[k]=batch.splice(0,4)
  }
  for(let j=0;j<cfg.spare;j++)rows.push([])
  const frozen=cfg.ice?r(cfg.types):-1
  const veil=rows.map((a,i)=>a.length&&cfg.hidden&&((cfg.step>=3)||(i%2===0))?cfg.hidden:0)
  return {level:n,seed,types:cfg.types,rows,veil,frozen,unlock:cfg.unlock,steps:0}
}
function amount(g,from,to){
  const a=g.rows[from],b=g.rows[to]
  if(!a||!b||from===to||!a.length||b.length===4||full(a)||locked(g,from)||locked(g,to))return 0
  if(b.length&&top(a)!==top(b))return 0
  let n=1
  while(n<4-b.length&&n<a.length-g.veil[from]&&a[a.length-n-1]===top(a))n++
  return n
}
function move(g,from,to){
  const n=amount(g,from,to)
  if(!n)return null
  const a=g.rows[from],b=g.rows[to],before=served(g),was=g.veil[from]
  const f=top(a)
  b.push(...a.splice(-n))
  g.veil[from]=Math.max(0,Math.min(was,a.length-1))
  g.steps++
  return {f,n,from,to,reveal:g.veil[from]!==was,done:full(b),thaw:before<g.unlock&&served(g)>=g.unlock}
}
function stuck(g){
  if(win(g))return false
  return !g.rows.some((a,i)=>g.rows.some((b,j)=>{
    const n=amount(g,i,j)
    return n&&(b.length||n<a.length)
  }))
}
function init(m){
  if(!m.grill)m.grill={marks:[],best:[],last:[],current:null,dip:-1}
  return m.grill
}
const unlocked=b=>Math.min(count,b.marks.length+1)
function start(b,n,rand=Math.random){
  if(!Number.isInteger(n)||n<1||n>unlocked(b))return null
  const choices=sets[n-1].filter(([seed])=>seed!==b.last[n-1])
  const [seed,par]=choices[Math.floor(rand()*choices.length)]
  const g=generate(n,seed)
  g.par=par;g.result=null
  b.last[n-1]=seed
  b.current=g
  return g
}
function finish(m,g){
  const b=init(m)
  if(b.current!==g||!win(g)||g.result)return null
  const i=g.level-1,old=b.marks[i]||0
  const stars=g.steps<=g.par?3:g.steps<=g.par+Math.max(2,Math.ceil(g.par*.25))?2:1
  const best=Math.max(stars,old)
  const reward=(old?0:25)+(best-old)*10+(!old&&g.level%10===0?100:0)
  m.coins+=reward
  b.marks[i]=best;b.best[i]=Math.min(b.best[i]||Infinity,g.steps)
  g.result={stars,reward,first:!old}
  return g.result
}
const stars=b=>b.marks.reduce((n,x)=>n+x,0)
const dips=[
  {name:'芝麻香酱',need:6,info:'每位客人多等 2 秒',tint:'#d59140',item:4},
  {name:'酸甜番茄',need:30,info:'点错菜只扣 1 秒耐心',tint:'#d84c27',item:13},
  {name:'鲜椒红油',need:75,info:'从第二单起，连单多得 30 分',tint:'#a42f19',item:47},
  {name:'金汤蒜蓉',need:150,info:'每局多一次全场请茶',tint:'#ebaa2a',item:3}
]
function equip(b,i){
  if(!dips[i]||stars(b)<dips[i].need)return false
  b.dip=b.dip===i?-1:i
  return true
}
function selected(m){
  const b=m.grill
  return b&&dips[b.dip]&&stars(b)>=dips[b.dip].need?b.dip:-1
}
const api={stages,count,sets,top,full,served,win,locked,hidden,spec,generate,amount,move,stuck,init,unlocked,start,finish,stars,dips,equip,selected}
if(typeof module!=='undefined')module.exports=api
else window.HotpotSkewer=api
})()
