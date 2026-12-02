"""Real Chromium file input/DOM and Tetris engine; fault-injected Web Storage."""
import os,re,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map(),failWrites=new Set();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>{if(failWrites.has(k))throw Error('fixture write failure');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=()=>1;
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
assert marker in html
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            setup='''<script>const campaign=new ProgressionStore();campaign.setSetting('language','LANG');</script>'''.replace('LANG',lang)
            page.set_content(html.replace(marker,setup+marker,1));tag=f'{w}x{h} {lang}'
            start=page.locator('#screen-home [data-action="start"]').first;start.tap();page.wait_for_timeout(80)
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            initial=snap();before=page.evaluate('Object.fromEntries(fixtureStorage)')
            data=json.loads(before['crystal-kingdom-save-v1']);data['coins']=123
            content=json.dumps({'format':'crystal-kingdom','state':data}).encode()
            def choose():
                page.locator('#save-file-input').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':content})
                page.locator('#modal [data-action="campaign-restore-confirm"]').wait_for(state='visible')
            def visible(sel):
                r=page.locator(sel).bounding_box();return r and r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w+.1 and r['y']+r['height']<=h+.1
            confirm='#modal [data-action="campaign-restore-confirm"]';cancel='#modal [data-action="campaign-restore-cancel"]'
            choose();check(page.evaluate('Object.fromEntries(fixtureStorage)')==before,tag+' file selection no writes')
            check(visible(confirm) and visible(cancel),tag+' confirmation and cancel visible')
            check(snap()==initial,tag+' confirmation modal zero rail motion')
            page.locator(cancel).tap();check(page.evaluate('Object.fromEntries(fixtureStorage)')==before and snap()==initial,tag+' cancel preserves state and controls')
            choose();page.evaluate("failWrites.add('crystal-kingdom-save-v1')");page.locator(confirm).tap();check(page.evaluate('Object.fromEntries(fixtureStorage)')==before,tag+' failed confirmed write preserves bytes')
            page.locator('#modal [data-action="settings"]').tap();page.evaluate("failWrites.clear()");choose();page.locator(confirm).tap()
            saved=page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-save-v1'))")
            check(saved['coins']==123 and bool(saved.get('activeGeneration')) and not page.evaluate("fixtureStorage.has('crystal-kingdom-active-v1')"),tag+' confirmed restore saved new generation')
            page.locator('#modal [data-action="home"]').tap();start.tap();page.wait_for_timeout(80)
            check(snap()==initial,tag+' new game zero rail motion');check(not errors,tag+' no JavaScript page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
