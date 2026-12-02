"""Real Chromium, touch and keyboard Word Search; not Android device acceptance."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();let failCross=false;Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>{if(failCross&&k.startsWith('crystal-crossword'))throw Error('storage');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="words"]').tap();snap=lambda:page.evaluate('''()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''');before=snap();old=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.locator('.top-back').tap();page.locator('#home-cross-title').tap();page.locator('#cross-settings summary').tap();page.locator('#cross-lang-'+lang).tap();page.evaluate("document.getElementById('cross-settings').open=false")
            read=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-crossword-v1-"+lang+"'))")
            cp=read();check(cp['lang']==lang and page.locator('html').get_attribute('lang')==lang,tag+' language');check(cp['size']==9 and len(cp['bank'])==5,tag+' easy bank');check(page.locator('[data-cross-number]').count()>0,tag+' numbered starts')
            s=cp['slots'][0];page.locator(f'[data-cross-slot="{s["id"]}"]').tap();page.locator(f'[data-cross-word="{s["word"]}"]').tap();check(read()['assignments'].get(str(s['id']))==s['word'],tag+' touch placement')
            s=cp['slots'][1];page.locator(f'[data-cross-slot="{s["id"]}"]').focus();page.keyboard.press('Enter');page.locator(f'[data-cross-word="{s["word"]}"]').focus();page.keyboard.press('Enter');check(read()['assignments'].get(str(s['id']))==s['word'],tag+' keyboard placement')
            saved=read();page.locator('.top-back').tap();page.locator('#home-cross-title').tap();check(read()==saved,tag+' resume')
            for s in cp['slots'][2:]:page.locator(f'[data-cross-slot="{s["id"]}"]').tap();page.locator(f'[data-cross-word="{s["word"]}"]').tap()
            check(len(read()['assignments'])==5,tag+' complete');check(page.locator('#cross-bank button:disabled').count()==5,tag+' all bank used')
            page.locator('#cross-settings summary').tap();page.locator('#cross-difficulty').select_option('expert');page.locator('#cross-new-label').tap();cp=read();check(cp['size']==15 and len(cp['bank'])==11,tag+' expert');check(page.evaluate('document.documentElement.scrollWidth')<=w,tag+' no overflow')
            s=cp['slots'][0];page.evaluate('failCross=true');page.locator(f'[data-cross-slot="{s["id"]}"]').tap();page.locator(f'[data-cross-word="{s["word"]}"]').tap();check(read()==cp and ('başarısız' in page.locator('#cross-status').text_content() or 'failed' in page.locator('#cross-status').text_content()),tag+' failed storage preserved')
            page.evaluate('failCross=false');page.locator('.top-back').tap();page.locator('#screen-home [data-action="words"]').tap();check(snap()==before,tag+' old rail stable');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==old,tag+' old record unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
