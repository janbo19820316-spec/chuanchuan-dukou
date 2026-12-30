const R=require('../微信小游戏/rules'),fs=require('fs')
const seeds={},missing=[]
for(let level=121;level<=R.count;level++){
 for(let salt=0;salt<200;salt++){
  const s=R.create(level,salt)
  for(let i=0;i<245&&s.done<s.total;i++){
   const id=R.suggest(s)
   if(id===null||!R.act(s,id)||s.failed)break
  }
  if(s.done===s.total){if(salt)seeds[level]=salt;break}
  if(salt===199)missing.push(level)
 }
}
console.log('需要重排',Object.keys(seeds).length,'未解',missing)
if(!missing.length){
 const file=require.resolve('../微信小游戏/rules')
 fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/const seeds=\{.*\}/,'const seeds='+JSON.stringify(seeds)))
}
