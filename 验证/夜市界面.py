from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf8')
root=Path(__file__).resolve().parents[1]
out=root/'实机尺寸预览'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,timeout=20000)
    page=browser.new_page(viewport={'width':390,'height':790},device_scale_factor=2)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:print(e.text[:450]) if e.type=='error' else None)
    page.set_default_timeout(7000)
    page.goto((root/'直接体验渡口夜市.html').as_uri())
    page.wait_for_url('**#night')
    page.wait_for_selector('p',state='detached')
    def tap(x,y):page.mouse.click(x,y)
    def shot(title):
        page.wait_for_timeout(140)
        page.locator('canvas').screenshot(path=out/(title+'.jpg'),quality=92)
        assert not errors,errors
    def state():return page.evaluate("JSON.parse(localStorage.getItem('chuanchuan.tongguo.v3'))")
    shot('17-渡口夜市')
    tap(86,703);tap(150,643);shot('18-熟客簿')
    tap(195,741)
    page.evaluate("""()=>{
       const create=HotpotMarket.create
       HotpotMarket.create=(...args)=>window.currentGame=create(...args)
       window.t=Date.now();Date.now=()=>window.t
    }""")
    tap(255,701);shot('19-接单')
    tap(320,151);tap(286,742)
    assert page.evaluate('currentGame.selected===2&&currentGame.tea===0&&currentGame.guests[0].time===36000')
    tap(355,32);shot('20-暂停')
    page.evaluate('window.t+=100000')
    tap(195,477)
    assert page.evaluate('currentGame.left===60000')
    for n in range(10):
        x=page.evaluate("currentGame.guests[currentGame.selected].dishes.map(f=>currentGame.menu.indexOf(f))")
        for i in x:
            page.evaluate('window.t+=600')
            tap(68+127*(i%3),790*(.516+.152*(i//3)))
    assert page.evaluate('currentGame.served===10')
    page.evaluate('window.t+=48000')
    page.wait_for_timeout(150)
    shot('21-收摊')
    assert state()['business']['market']['records'][0]==10,state()
    assert state()['business']['coins']==350
    tap(195,511)
    for n in range(6):
        for i in page.evaluate("currentGame.guests[currentGame.selected].dishes.map(f=>currentGame.menu.indexOf(f))"):
            tap(68+127*(i%3),790*(.516+.152*(i//3)))
    tap(355,32);tap(195,544)
    assert state()['business']['coins']==380
    assert state()['business']['market']['records'][0]==10
    tap(117,563);tap(358,32);shot('22-新版大厅')
    page.evaluate("""()=>{
       let m=JSON.parse(localStorage.getItem('chuanchuan.tongguo.v3'))
       m.business.market.visits=[8,17,45,10]
       m.business.market.records=[10,12,0]
       m.business.shop=4;m.level=6;m.cleared=5
       localStorage.setItem('chuanchuan.tongguo.v3',JSON.stringify(m))
    }""")
    page.reload()
    page.wait_for_selector('p',state='detached')
    tap(325,185);tap(195,536);tap(195,742);tap(358,32)
    assert state()['business']['market']['companion']==3
    shot('23-熟客迎宾')
    tap(125,577);shot('24-优先加单')
    tap(363,28);tap(195,566);tap(305,578)
    tap(250,700);shot('25-龙舟大宴')
    for width,height in [(320,568),(430,932)]:
        page.set_viewport_size({'width':width,'height':height})
        page.reload()
        page.wait_for_selector('p',state='detached')
        shot(str(width)+'-夜市')
        tap(width*.65,height*.89);shot(str(width)+'-接单')
    print('夜市换桌、点菜、请茶、暂停、达标结算、熟客迎宾及屏幕尺寸检查通过',errors)
    browser.close()
