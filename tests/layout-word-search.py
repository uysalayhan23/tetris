"""Real Chromium, touch and keyboard Word Search; not Android device acceptance."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();let failHunt=false;Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>{if(failHunt&&k.startsWith('crystal-word-search'))throw Error('storage');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
            tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="words"]').tap()
            snap=lambda:page.evaluate('''()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            before=snap();old=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.locator('.top-back').tap();page.locator('#home-hunt-title').tap();page.locator('#hunt-settings summary').tap();page.locator('#hunt-lang-'+lang).tap();page.evaluate("document.getElementById('hunt-settings').open=false")
            check(page.locator('#screen-hunt').evaluate("e=>e.classList.contains('active')") and page.locator('html').get_attribute('lang')==lang,tag+' localized screen')
            read=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-search-v1-"+lang+"'))")
            board=lambda:page.locator('#hunt-grid').bounding_box()
            cp=read();grid=board();check(page.locator('#hunt-words').bounding_box()['y']<grid['y'] and not page.locator('#hunt-settings').evaluate('e=>e.open'),tag+' words above board and setup collapsed');check(len(cp['grid'])==64 and page.locator('#hunt-grid button').count()==64,tag+' easy 8x8 grid')
            target=cp['targets'][0];a=page.locator(f'[data-cell="{target["start"]}"]');b=page.locator(f'[data-cell="{target["end"]}"]');a.scroll_into_view_if_needed();b.scroll_into_view_if_needed();grid=board()
            ab=a.bounding_box();bb=b.bounding_box();x,y=ab['x']+ab['width']/2,ab['y']+ab['height']/2;xx,yy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
            cdp=page.context.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':xx,'y':yy}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            check(target['word'] in read()['found'],tag+' real touch drag');check(board()==grid,tag+' board geometry stable after selection')
            target=cp['targets'][1];page.locator(f'[data-cell="{target["start"]}"]').focus();page.keyboard.press('Enter');page.locator(f'[data-cell="{target["end"]}"]').focus();page.keyboard.press('Enter')
            check(target['word'] in read()['found'],tag+' keyboard two endpoints')
            check(page.locator('.hunt-word-found').count()==2,tag+' two marked words')
            saved=read();page.locator('.top-back').tap();page.locator('#home-hunt-title').tap();check(read()==saved and page.locator('.hunt-word-found').count()==2,tag+' resume')
            page.locator('#hunt-settings summary').tap();page.locator('#hunt-difficulty').select_option('expert');page.locator('#hunt-category').select_option('long');page.locator('#hunt-new').tap();cp=read();check(cp['size']==12 and len(cp['targets'])==12 and all(len(x['word'])>=6 for x in cp['targets']),tag+' new expert long puzzle')
            check(board()['width']<=w and page.evaluate('document.documentElement.scrollWidth')<=w,tag+' no horizontal overflow')
            target=cp['targets'][0];page.evaluate('failHunt=true');page.locator(f'[data-cell="{target["start"]}"]').tap();page.locator(f'[data-cell="{target["end"]}"]').tap();check(read()==cp and page.locator('.hunt-word-found').count()==1 and page.locator('#hunt-status').text_content() in ['İlerleme kaydedilemedi.','Progress could not be saved.'],tag+' storage error visible, old persisted puzzle preserved')
            page.evaluate('failHunt=false');page.locator('.top-back').tap();page.locator('#screen-home [data-action="words"]').tap();check(snap()==before,tag+' original Word Rain rail unchanged');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==old,tag+' original Word Rain save unchanged');check(not errors,tag+' no script errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
