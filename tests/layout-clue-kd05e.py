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
    for w,h in [(320,568),(390,844)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="words"]').tap();snap=lambda:page.evaluate("()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})");before=snap();old=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.locator('.top-back').tap()
            # Full visual coverage is now intentional. Inject one missing result in
            # the test environment only, before opening the saved puzzle, to retain
            # explicit coverage of the legacy missing-alternative fallback.
            cp=page.evaluate("""lang=>{const C=CrystalClueCrossword,p=C.create({lang,category:'nature',seed:0});const real=C.textAlternative;const absent=p.slots[1].sourceId;C.textAlternative=(l,s)=>s.sourceId===absent?null:real(l,s);fixtureStorage.set('crystal-clue-crossword-v1-'+lang,JSON.stringify(p));return p;}""",lang)
            page.locator('#home-clue-title').tap();page.locator('#clue-settings summary').tap();page.locator('#clue-lang-'+lang).tap();page.evaluate("document.getElementById('clue-settings').open=false")
            read=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-clue-crossword-v1-"+lang+"'))")
            check(read()==cp,tag+' old visual checkpoint unchanged');check(page.locator('#clue-text-mode').is_visible(),tag+' text toggle visible')
            alts=page.evaluate("p=>p.slots.map(s=>[s.id,CrystalClueCrossword.textAlternative(p.lang,s)])",cp)
            aid,alt=next(x for x in alts if x[1]);mid=next(x[0] for x in alts if not x[1]);b=page.locator(f'[data-clue-slot="{aid}"]');b.tap();check(alt in b.get_attribute('aria-label'),tag+' screen reader source clue')
            page.locator('#clue-text-mode').tap();check(page.locator('#clue-text-mode').get_attribute('aria-pressed')=='true' and alt in page.locator('#clue-selected').text_content() and alt in b.text_content(),tag+' text alternative displayed')
            page.locator(f'[data-clue-slot="{mid}"]').tap();check(('metin ipucu yok' if lang=='tr' else 'No text clue') in page.locator('#clue-selected').text_content(),tag+' missing alternative explicitly indicated')
            page.locator('#clue-text-mode').tap();check(page.locator('#clue-text-mode').get_attribute('aria-pressed')=='false' and cp['slots'][aid]['clue'] in b.text_content(),tag+' visual mode restored');check(read()==cp,tag+' toggle writes no checkpoint')
            page.locator('#clue-settings summary').tap();page.locator('#clue-category').select_option('associations');page.locator('#clue-new-label').tap();p2=read();check(p2['version']=='clue-content-v4' and all(x['sourceId'].startswith('cldr47:keywords:') for x in p2['slots']),tag+' independent text-only category');check(not page.locator('#clue-text-mode').is_visible(),tag+' no redundant toggle');check(page.evaluate('document.documentElement.scrollWidth')<=w,tag+' no overflow')
            page.locator('.top-back').tap();page.locator('#screen-home [data-action="words"]').tap();check(snap()==before,tag+' original controls stable');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==old,tag+' original record unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
