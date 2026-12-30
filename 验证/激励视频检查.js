const assert=require('node:assert/strict')
const create=require('../微信小游戏/reward')
const mode=k=>create({getAccountInfoSync:()=>({miniProgram:{envVersion:k}})}).mode
assert.equal(mode('release'),'off')
assert.equal(mode('develop'),'demo')
assert.equal(mode('trial'),'demo')
assert.equal(create({}).mode,'off')
let close,error,shown=0,fail=false,load=false
const stub={createRewardedVideoAd:()=>({
  show(){shown++;return fail?Promise.reject(new Error('模拟异常')):Promise.resolve()},
  load(){return load?Promise.resolve():Promise.reject(new Error('模拟加载失败'))},
  onClose(fn){close=fn},onError(fn){error=fn}
})}
const a=create(stub,'仅供本地测试')
const results=[]
function watch(){a.show(v=>results.push(v))}
const wait=()=>new Promise(r=>setImmediate(r))
async function test(){
  watch();watch()
  assert.equal(shown,1)
  close({isEnded:false});close({isEnded:true})
  watch();close({isEnded:true});close({isEnded:true})
  watch();close()
  watch();error({errCode:1})
  fail=true;watch();await wait()
  load=true;watch();await wait()
  assert.deepEqual(results,['cancel','complete','cancel','error','error','error'])
  console.log('视频完整播放、关闭、重复点击、加载异常和发布环境检查通过')
}
test().catch(e=>{console.error(e);process.exitCode=1})
