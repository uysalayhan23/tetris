"""Real Chromium geometry regression. In-memory HTML/CSS, simulated DOM states.
No Android WebView, engine execution, or physical-device acceptance claim.
Run: python tests/layout-browser.py (requires Python Playwright + Chromium).
"""
import os, re, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'\ssrc="art/[^\"]+"','',html)
failures=[]; total=0

def check(ok,label,details=''):
    global total
    total+=1
    print(('PASS' if ok else 'FAIL')+' '+label+' '+str(details))
    if not ok:failures.append(label)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for width,height in [(320,640),(390,844)]:
        for mode in ['play','words']:
            page=browser.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce')
            page.set_content(html)
            page.evaluate('''mode=>{document.querySelector('#screen-home').classList.remove('active');document.querySelector('#screen-'+mode).classList.add('active')}''',mode)
            page.wait_for_timeout(350)
            sel='.game-controls' if mode=='play' else '.word-controls'
            tag=f'{width}x{height} {mode}'
            def snap(selector=sel):
                return page.evaluate('''sel=>[...document.querySelectorAll(sel+' button')].filter(e=>!e.hidden).map(e=>{let r=e.getBoundingClientRect();return [e.dataset.action,...[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)]})''',selector)
            def board():
                return page.locator('.board-frame' if mode=='play' else '.word-board-frame').bounding_box()
            initial=snap(); first_board=board()
            check(all(0<=x and x+w<=width+.1 and y>=0 and y+h<=height+.1 and w>=47.99 and h>=48 for _,x,y,w,h in initial),tag+' first-view controls >=48px',initial)
            check(first_board['y']+first_board['height']<=min(i[2] for i in initial)+.1,tag+' board does not overlap rail',first_board)
            if mode=='words':
                tray=page.locator('.word-status-tray').bounding_box();rail=page.locator(sel).bounding_box()
                check(tray['y']+tray['height']<=rail['y']+.1,tag+' guidance visible above fixed rail',{'tray':tray,'rail':rail})
            if mode=='play':
                page.evaluate('''()=>{document.querySelector('#play-level-title').textContent='Ay Donuk Fener Rölesi';document.querySelector('#hud-progress').textContent='Prizma 1/1 · Fener 1/1 · Ayna 1/1 · Kuyu 2/2 · Filiz 2/2 · Kilit 1/1';document.querySelector('#hud-score').textContent='999.999.999.999';document.querySelector('#screen-play').dataset.mode='trial';document.querySelector('#screen-play').dataset.seals='6'}''')
            else:
                options={i[0]:i[1:] for i in snap('.word-options')}
                page.evaluate('''()=>{document.querySelector('#word-clue').textContent='Çok uzun açıklama '.repeat(12);document.querySelector('#word-slots').textContent='K E L E B E K';document.querySelector('#word-score').textContent='999.999.999.999';document.querySelector('#word-combo').textContent='Çok uzun açıklama '.repeat(10);for(const e of document.querySelectorAll('.word-status-tray p')){e.hidden=false;e.textContent='Çok uzun açıklama '.repeat(20)};for(const e of document.querySelectorAll('.word-options button'))e.hidden=false;}''')
                new_options={i[0]:i[1:] for i in snap('.word-options')}
                check(all(new_options.get(k)==v for k,v in options.items()),tag+' optional actions reserve cells',new_options)
                check(page.locator('.word-status-tray').evaluate('(e)=>e.scrollHeight>e.clientHeight && getComputedStyle(e).overflowY==="auto"'),tag+' long feedback remains scrollable')
            changed=snap()
            check(first_board==board(),tag+' Turkish and dynamic content zero board drift')
            if mode=='play':
                page.evaluate("""()=>{document.querySelector('#play-level-title').textContent='Frost Lantern Relay';document.querySelector('#hud-progress').textContent='Prism 1/1 · Lantern 1/1 · Mirror 1/1 · Wells 2/2 · Blooms 2/2 · Lock 1/1'}""")
            else:
                page.evaluate("""()=>{document.querySelector('#word-title').textContent='Word Rain';document.querySelector('#word-clue').textContent='A very long clue with several words '.repeat(8);document.querySelector('#word-stagebar>span').textContent='Stage';document.querySelector('#word-board-status').textContent='English · Stage 5';document.querySelector('#word-slots').textContent='G A R D E N';document.querySelector('#word-feedback').textContent='A long translated description '.repeat(8);document.querySelector('#word-hint-button').textContent='✦ Show next hint';document.querySelector('#word-pronounce').textContent='◌ Pronunciation'}""")
            check(snap()==initial,tag+' English and stage change zero control drift',snap())
            check(initial==changed,tag+' content mutation zero control drift',{'before':initial,'after':changed})
            check(first_board==board(),tag+' content mutation zero board drift')
            page.evaluate('window.scrollTo(0,document.body.scrollHeight)')
            check(snap()==initial,tag+' scrolling keeps primary controls fixed',snap())
            if mode=='words':
                page.locator('#word-hint-button').evaluate('(e)=>e.scrollIntoView({block:"center"})')
                check(page.locator('#word-hint-button').evaluate('(e)=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button")===e}'),tag+' optional hint accessible by scrolling')
                check(snap()==initial,tag+' optional hint scroll preserves rail')
            page.evaluate('window.scrollTo(0,0)')
            rect=page.locator(sel+' button').first.bounding_box()
            if rect and rect['y']+rect['height']/2<height:
                page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2);page.mouse.down()
                check(snap()==initial,tag+' pressing does not translate control',snap());page.mouse.up()
            else:check(False,tag+' pressing does not translate control','button outside viewport')
            check(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),tag+' no horizontal page overflow')
            page.close()
    browser.close()
print(f'{total-len(failures)}/{total} passed, {len(failures)} failed')
sys.exit(bool(failures))
