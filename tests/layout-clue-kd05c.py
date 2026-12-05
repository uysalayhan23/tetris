"""Real Chromium, touch and keyboard Word Search; not Android device acceptance."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();let failClue=false;Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>{if(failClue&&k.startsWith('crystal-clue-crossword'))throw Error('storage');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="words"]').tap();snap=lambda:page.evaluate("()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})");before=snap();old=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.locator('.top-back').tap();page.locator('#home-clue-title').tap();page.locator('#clue-settings summary').tap();page.locator('#clue-lang-'+lang).tap();page.evaluate("document.getElementById('clue-settings').open=false")
            read=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-clue-crossword-v1-"+lang+"'))")
            initial=read();check(initial['category']=='mixed-phone-v4',tag+' default mixed category');page.locator('#clue-settings summary').tap();page.locator('#clue-category').select_option('geo');page.locator('#clue-new-label').tap();oldgeo=read();check(oldgeo['version']=='clue-geo-v1',tag+' explicitly selected original geography version');page.locator('#clue-settings summary').tap();page.locator('#clue-category').select_option('technology');page.locator('#clue-new-label').tap();cp=read();check(cp['version']=='clue-content-v2' and cp['category']=='technology' and all(x['sourceId'].startswith('linguist:') for x in cp['slots']),tag+' technology selection');check(cp['lang']==lang and page.locator('html').get_attribute('lang')==lang,tag+' language');check(cp['size']==9 and len(cp['slots'])==5,tag+' easy board');check(page.locator('[data-clue-number]').count()>0 and page.locator('[data-clue-slot]').count()==5,tag+' numbered clues')
            s=cp['slots'][0];c=s['cells'][0];page.locator(f'[data-clue-cell="{c}"]').tap();page.keyboard.type(s['word'][0] if s['word'][0].isascii() else 'A');check(str(c) in read()['entries'],tag+' physical keyboard input')
            cell=s['cells'][1];page.locator(f'[data-clue-cell="{cell}"]').tap();page.locator('#clue-hint-label').tap();check(cell in read()['hints'] and read()['entries'][str(cell)]==s['word'][1],tag+' reveal and persist')
            page.locator(f'[data-clue-cell="{cell}"]').tap();check(page.locator(f'[data-clue-cell="{cell}"]').get_attribute('readonly') is not None,tag+' hinted letter locked')
            saved=read();page.locator('.top-back').tap();page.locator('#home-clue-title').tap();check(read()==saved and page.locator('#clue-category').input_value()=='technology',tag+' resume technology category')
            sol={str(c):s['word'][i] for s in cp['slots'] for i,c in enumerate(s['cells'])}
            for c,letter in sol.items():
                if int(c) in saved['hints']:continue
                page.locator(f'[data-clue-cell="{c}"]').tap();page.locator(f'[data-clue-cell="{c}"]').fill(letter)
            check(read()['entries']==sol,tag+' complete via UI');check('Tebrikler' in page.locator('#clue-status').text_content() or 'Congratulations' in page.locator('#clue-status').text_content(),tag+' correct completion')
            page.locator('#clue-settings summary').tap();page.locator('#clue-difficulty').select_option('expert');page.locator('#clue-category').select_option('mixed-v2');page.locator('#clue-new-label').tap();cp=read();check(cp['category']=='mixed-v2',tag+' all categories');check(cp['size']==15 and len(cp['slots'])==11,tag+' expert');check(page.evaluate('document.documentElement.scrollWidth')<=w,tag+' no overflow')
            cell=cp['slots'][0]['cells'][0];page.evaluate('failClue=true');page.locator(f'[data-clue-cell="{cell}"]').tap();page.locator(f'[data-clue-cell="{cell}"]').fill('A');check(read()==cp and ('başarısız' in page.locator('#clue-status').text_content() or 'failed' in page.locator('#clue-status').text_content()),tag+' failed storage preserved')
            page.evaluate('failClue=false');page.locator('.top-back').tap();page.locator('#screen-home [data-action="words"]').tap();check(snap()==before,tag+' old rail stable');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==old,tag+' old record unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
