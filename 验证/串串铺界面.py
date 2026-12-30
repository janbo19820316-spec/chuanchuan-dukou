from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf8')
root=Path(__file__).resolve().parents[1]
out=root/'实机尺寸预览'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,timeout=20000)
    p=browser.new_page(viewport={'width':390,'height':790},device_scale_factor=2,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:print(e.text[:400]) if e.type=='error' else None)
    p.set_default_timeout(7000)
    def tap(x,y):p.touchscreen.tap(x,y)
    def ready():
        p.wait_for_selector('p',state='detached')
        assert not errors,errors
    def shot(name):
        p.wait_for_timeout(180)
        p.locator('canvas').screenshot(path=out/(name+'.jpg'),quality=92)
        assert not errors,errors
    def state():return p.evaluate("JSON.parse(localStorage.getItem('chuanchuan.tongguo.v3'))")
    def game():return state()['business']['grill']['current']
    def reload():
        p.reload()
        ready()
    p.goto((root/'直接体验串串铺.html').as_uri())
    p.wait_for_url('**#grill')
    ready()
    shot('41-初摆小摊')
    tap(73,420);shot('42-选签')
    tap(317,420);p.wait_for_timeout(360)
    assert game()['steps']==1,game()
    first=game()
    reload()
    assert game()==first
    p.mouse.move(195,420);p.mouse.down();p.mouse.move(73,420,steps=6);p.mouse.up();p.wait_for_timeout(355)
    assert game()['steps']==2
    tap(317,420);tap(195,420);p.wait_for_timeout(810)
    shot('43-出餐')
    assert game()['result']['stars']==3,game()
    assert state()['business']['coins']==255
    tap(195,518)
    assert game()['level']==2
    tap(58,755);shot('44-串串路线')
    tap(71,331)
    assert game()['level']==1
    tap(58,755);tap(133,331)
    assert game()['level']==2
    tap(248,751);tap(266,460)
    assert game()['steps']==0
    tap(357,35);tap(195,728);tap(195,664)
    tap(154,751);shot('45-玩法')
    tap(195,553);tap(358,36);tap(356,39)
    tap(305,577);shot('46-夜市入口');tap(168,703)
    tap(340,751);shot('47-蘸料')
    def testlevel(n):
        p.evaluate("""n=>{
          const S=HotpotSkewer,key='chuanchuan.tongguo.v3',s=JSON.parse(localStorage.getItem(key)),b=s.business.grill
          b.marks=Array(n-1).fill(3);b.current=b.pending=null
          S.start(b,n,()=>.25)
          localStorage.setItem(key,JSON.stringify(s))
        }""",n)
        reload()
    testlevel(23);shot('48-雾里寻鲜')
    testlevel(80);shot('49-百味盛宴')
    tap(340,751);tap(304,515)
    assert state()['business']['grill']['dip']==3
    shot('50-蘸料选用')
    tap(195,603);tap(302,703)
    shot('51-金汤蒜蓉')
    assert state()['level']==1 and state()['actions']==[]
    for w,h in [(320,568),(430,932)]:
        p.set_viewport_size({'width':w,'height':h})
        testlevel(80);shot(str(w)+'-串串铺')
    print('串串铺触控、三星、重载、重摆、关卡路线、双入口、蘸料与主线隔离通过',errors)
    browser.close()
