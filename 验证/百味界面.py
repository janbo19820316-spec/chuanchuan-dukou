from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
sys.stdout.reconfigure(encoding='utf8')
root=Path(__file__).resolve().parents[1]
out=root/'实机尺寸预览'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,timeout=20000)
    p=browser.new_page(viewport={'width':390,'height':790},device_scale_factor=2,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:print(e.text[:320]) if e.type=='error' else None)
    p.set_default_timeout(7000)
    def tap(x,y):p.touchscreen.tap(x,y)
    def shot(name):
        p.wait_for_timeout(100)
        p.locator('canvas').screenshot(path=out/(name+'.jpg'),quality=92)
        assert not errors,errors
    def state():return p.evaluate("JSON.parse(localStorage.getItem('chuanchuan.tongguo.v3'))")
    def ready():
        p.wait_for_selector('p',state='detached')
        p.evaluate("""()=>{
          for(const [method,k] of [['kitchen','dish'],['match','duel']]){
            let f=HotpotFlavor[method]
            HotpotFlavor[method]=(...a)=>window[k]=f(...a)
          }
        }""")
    p.goto((root/'直接体验百味坊.html').as_uri())
    p.wait_for_url('**#cook')
    ready()
    shot('26-百味坊')
    tap(301,272);shot('27-猜菜')
    def cook(wrong):
        for k in p.evaluate("""wrong=>(wrong?dish.menu.filter(i=>!dish.r.items.includes(i)).slice(0,2).concat(dish.r.items[0]):dish.r.items.filter(i=>!dish.locked.includes(i))).map(i=>dish.menu.indexOf(i))""",wrong):
            tap(69+126*(k%3),790*(.492+.148*(k//3)))
        tap(262,735)
    cook(True)
    assert p.evaluate('dish.locked.length===1&&dish.wrong.length===2')
    cook(False);shot('28-招牌出锅')
    assert state()['business']['flavor']['stars'][0]==2
    tap(107,709);cook(False)
    assert state()['business']['coins']==295
    tap(280,709);tap(300,151);shot('29-百味图鉴')
    tap(356,39);tap(356,39)
    tap(305,577);tap(256,703);shot('30-招牌夜市')
    tap(355,32);tap(195,544);tap(358,32)
    shot('31-大厅')
    tap(271,727);shot('32-拼桌赛')
    p.evaluate('()=>{window.t=Date.now();Date.now=()=>window.t}')
    def step(n):p.evaluate('n=>{window.t+=n;window.dispatchEvent(new Event("resize"))}',n)
    tap(195,514);step(2500)
    shot('33-同屏')
    def play(side):
        for k in p.evaluate('duel.target.map(i=>duel.board.indexOf(i))'):
            sign=1 if side==0 else -1
            tap(195+sign*((k%3-1)*119),395+sign*(.4+.315*(k//3))*395)
    for n in range(7):
        if n==4:shot('34-三道连点')
        play(n%2)
        assert p.evaluate('duel.win')==n%2
        step(1110);step(1250)
    assert state()['business']['flavor']['pairs']==1
    shot('35-拼桌结果')
    tap(195,546);tap(69,661);step(2450)
    tap(195,395);step(31000);tap(195,448)
    assert p.evaluate('duel.score[1]===0')
    for i in range(4):
        play(0);step(1100);step(1200)
    assert state()['business']['coins']==375
    assert state()['business']['flavor']['wins']==[1,0,0]
    assert state()['level']==1 and state()['actions']==[]
    original=state()
    p.goto((root/'直接体验掌柜悬赏.html').as_uri())
    p.wait_for_url('**#order')
    ready()
    shot('36-掌柜悬赏')
    tap(195,443)
    shot('37-悬赏关')
    assert original==state()
    p.goto((root/'直接体验百味坊.html').as_uri())
    p.wait_for_url('**#cook')
    ready()
    p.evaluate("""()=>{
      const key='chuanchuan.tongguo.v3',s=JSON.parse(localStorage.getItem(key))
      s.business.flavor.seen=Array.from({length:48},(_,i)=>i)
      localStorage.setItem(key,JSON.stringify(s))
    }""")
    p.reload()
    ready()
    tap(300,151);tap(241,638)
    assert state()['business']['coins']==675
    assert state()['business']['flavor']['wrap']==2
    shot('38-集齐')
    tap(356,39);tap(356,39);shot('39-桌布')
    tap(121,577);shot('40-青蓝铜锅')
    p.reload()
    ready()
    for w,h in [(320,568),(430,932)]:
        p.set_viewport_size({'width':w,'height':h})
        p.reload()
        ready()
        tap(w*.77,h*.345)
        shot(str(w)+'-菜谱')
        p.goto((root/'直接体验双人拼桌.html').as_uri())
        p.wait_for_url('**#versus')
        ready()
        tap(w*.5,h*.65)
        p.wait_for_timeout(2450)
        shot(str(w)+'-双人')
        p.goto((root/'直接体验百味坊.html').as_uri())
        p.wait_for_url('**#cook')
    print('菜谱研发、修正、夜市招牌、同屏抢菜、暂停、熊猫首胜与存档隔离通过',errors)
    browser.close()
