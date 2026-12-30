'use strict'
const assert=require('node:assert/strict'), R=require('../微信小游戏/rules')
const old=require(process.argv[2]||'../../串串渡口/微信小游戏/rules.js')
let steps=0
for(let n=1;n<=120;n++){
 const a=old.create(n),b=R.create(n)
 while(a.done<a.total){
    for(const key of ['done','total','deck','board','tray','orders','queue','capacity','finished'])assert.deepEqual(a[key],b[key],n+' '+key)
    const id=old.suggest(a)
    assert(old.act(a,id));assert(R.act(b,id))
    steps++
 }
 assert.equal(a.done,b.done)
}
console.log('旧工程前120关逐步对照通过',steps,'步')
