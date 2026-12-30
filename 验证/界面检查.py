from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf8')
root=Path(__file__).resolve().parents[1]
out=root/'实机尺寸预览'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,timeout=20000)
    page=browser.new_page(viewport={'width':390,'height':790},device_scale_factor=2)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto((root/'串串渡口-单文件试玩.html').as_uri())
    def ready():
        page.wait_for_timeout(450)
        assert not errors,errors
        page.wait_for_selector('p',state='detached')
    def tap(x,y):page.mouse.click(x,y)
    def shot(title):
        page.wait_for_timeout(220)
        page.locator('canvas').screenshot(path=out/(title+'.jpg'),quality=92)
        assert not errors,errors
    def state():return page.evaluate("JSON.parse(localStorage.getItem('chuanchuan.tongguo.v3'))")
    def load(level,actions=[],m=None):
        page.evaluate("obj=>localStorage.setItem('chuanchuan.tongguo.v3',JSON.stringify(obj))",dict(schema=4,level=level,cleared=level-1,actions=actions,business=m))
        page.reload()
        ready()
    ready()
    shot('01-大厅')
    tap(51,727);shot('02-升级店铺')
    tap(195,604);tap(118,297)
    assert state()['business']['coins']==100,state()
    tap(343,164);shot('03-灯笼')
    tap(147,727);shot('04-锅具')
    tap(78,353);shot('05-九龙金鼎')
    tap(343,188);tap(343,151)
    tap(47,250);tap(195,294);shot('06-每日')
    assert state()['business']['coins']==150
    tap(343,183);tap(360,30);shot('07-设置')
    tap(343,163);tap(195,577);shot('08-铜锅')
    tap(287,433)
    assert state()['actions']==[4],state()
    tap(363,28);tap(195,566);tap(343,253);tap(195,493);shot('09-每日挑战')
    tap(363,28);tap(195,566)
    assert state()['actions']==[4],state()
    load(5,[8,12,21,24,25,0,26]);shot('10-本关失败')
    tap(195,495)
    assert state()['actions']==[]
    assert state()['deal']>0
    origin=state()
    page.goto((root/'直接体验第10关.html').as_uri())
    page.wait_for_url('**#fire')
    ready()
    shot('14-猛火开锅')
    tap(195,519)
    assert state()==origin
    page.goto((root/'串串渡口-单文件试玩.html').as_uri())
    page.reload()
    ready()
    challenge=page.evaluate("""()=>{
      const r=HotpotRules,deal=r.choices(10)[0],s=r.replay(10,[],deal),actions=[]
      while(!s.firePending){const a=r.suggest(s);r.act(s,a);actions.push(a)}
      return {schema:4,level:10,cleared:9,deal,actions}
    }""")
    page.evaluate("obj=>localStorage.setItem('chuanchuan.tongguo.v3',JSON.stringify(obj))",challenge)
    page.reload()
    ready()
    page.evaluate("()=>{window.t=Date.now();Date.now=()=>window.t}")
    tap(195,577)
    for _ in range(3):
        page.evaluate("()=>{window.t+=350;window.dispatchEvent(new Event('resize'))}")
        tap(195,519)
    assert state()['actions'][-3:]==['miss']*3,state()
    shot('15-点火失败')
    page.reload()
    ready()
    tap(195,495)
    assert state()['level']==10 and state()['deal']!=challenge['deal'] and not state()['actions']
    shot('16-换盘重开')
    for n in [48,78,121,423,652,856,1020]:
        load(n);tap(195,577);shot(str(n)+'-关卡')
    load(496,[],dict(shop=5,show=[0,1,2,3,4,5,6,7],owned=[0,1,2,3,4],skin=4,coins=23000))
    shot('11-龙宫百味楼')
    tap(195,577);shot('12-龙锅闯关')
    tap(365,27);tap(195,382);shot('13-路线')
    for w,h in [(320,568),(430,932)]:
        page.set_viewport_size({'width':w,'height':h})
        load(1);shot(str(w)+'-大厅')
    import base64
    src=(root/'微信小游戏/game.js').read_text(encoding='utf8')
    src=src.replace("'assets/'+key+(key==='table'||key==='shop'?'.jpg':'.png')","url(key)")
    for width,height,top,bottom,dpr,level in [(390,844,91,34,3,1),(320,568,63,8,2,8),(430,932,94,34,3,106)]:
        shots=page.evaluate((root/'验证/微信入口检查.js').read_text(encoding='utf8'),
            dict(width=width,height=height,top=top,bottom=bottom,dpr=dpr,level=level,source=src))
        for key,data in shots.items():
            (out/f'微信模拟-{width}-{key}.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    print('界面及存档检查通过',errors)
    browser.close()
