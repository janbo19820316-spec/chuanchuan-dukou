'use strict'
const assert=require('node:assert/strict'),R=require('../微信小游戏/rules'),biz=require('../微信小游戏/profile')
let now=Date.UTC(2026,11,27,15,59,59)
const b=biz(null,0,R,()=>now)
b.progress('main',3);b.progress('market',6);b.progress('grill',3)
assert(b.claimWeek());assert(!b.claimWeek());assert.equal(b.m.coins,400)
const restored=biz(JSON.parse(JSON.stringify(b.m)),0,R,()=>now)
assert(!restored.claimWeek())
now+=2000
assert.equal(b.week().main,0);assert(!b.claimWeek())
console.log('每周委托领取去重、存档及北京时间周一刷新通过')
