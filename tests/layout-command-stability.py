"""Viewport-space geometry of gameplay actions in real Chromium, no Android claim."""
import os,re,sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
checks=[]
def check(ok,label,info=''):
    checks.append(bool(ok));print(('PASS' if ok else 'FAIL')+' '+label+' '+str(info),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
        page.set_content(html)
        page.evaluate('''()=>{document.querySelector('#screen-home').classList.remove('active');document.querySelector('#screen-words').classList.add('active')}''')
        page.wait_for_timeout(350)
        tag=f'{w}x{h}'
        def snap(sel):return page.evaluate('''sel=>Object.fromEntries([...document.querySelectorAll(sel)].filter(e=>!e.hidden).map(e=>[e.id||e.dataset.action+'-'+(e.dataset.id||''),[...['x','y','width','height'].map(k=>Math.round(e.getBoundingClientRect()[k]*100)/100)]]))''',sel)
        words='.word-controls button,.word-options button,.word-language-group button,.word-stagebar button,.top-back'
        # Conditional controls must occupy reserved slots; initially unhide to get their coordinates.
        page.evaluate('''()=>{for(const e of document.querySelectorAll('.word-options button'))e.hidden=false}''')
        initial=snap(words)
        page.evaluate('''()=>{document.querySelector('#word-clue').textContent='KELEBEK';document.querySelector('#word-slots').textContent='K E L E B E K';document.querySelector('#word-score').textContent='999.999.999';document.querySelector('#word-active').textContent='💣 ✣';document.querySelector('#word-next').textContent='✦';document.querySelector('#word-combo').textContent='Seri 999 · en iyi 999';document.querySelector('#word-review').textContent='Tekrar 999 bekliyor';document.querySelector('#wallet-coins').textContent='9999999999';for(const e of document.querySelectorAll('.word-status-tray p')){e.hidden=false;e.textContent='Uzun oyun açıklaması ve kelime rotası '.repeat(12)};document.querySelector('#word-game-region').dataset.wordCross='true';document.querySelector('#word-game-region').dataset.tier='5';document.querySelector('#word-hint-button').textContent='✦ İpucu 3/3';document.querySelector('#word-bomb-switch').textContent='✣ Bomba yönünü değiştir';document.querySelector('#word-next-stage').hidden=true;document.querySelector('#word-review-return').hidden=true}''')
        page.wait_for_timeout(150)
        now=snap(words);diff={k:(v,now[k]) for k,v in initial.items() if k in now and v!=now[k]}
        check(not diff,tag+' all common gameplay buttons unchanged by state',diff)
        # Reveal different actions again, geometry must be identical to their original cells.
        page.evaluate('''()=>{for(const e of document.querySelectorAll('.word-options button'))e.hidden=false}''')
        now=snap(words);diff={k:(v,now[k]) for k,v in initial.items() if v!=now[k]}
        check(not diff,tag+' optional buttons keep reserved coordinates',diff)
        rail=snap('.word-controls button')
        board=page.locator('.word-board-frame').bounding_box();tray=page.locator('.word-status-tray').bounding_box()
        check(board['y']+board['height']<=min(v[1] for v in rail.values())+.01,tag+' playfield above rail',board)
        check(tray['y']+tray['height']<=min(v[1] for v in rail.values())+.01,tag+' feedback above rail',tray)
        # Long content can be scrolled inside feedback without moving any game button.
        before=snap(words);page.locator('#word-status-tray').evaluate('(e)=>e.scrollTop=e.scrollHeight');after=snap(words)
        check(before==after,tag+' internal feedback scroll has zero button motion')
        # Switch the fixture to the other game. Check its pause/back geometry as well.
        page.evaluate("""()=>{document.querySelector('#screen-words').classList.remove('active');document.querySelector('#screen-play').classList.add('active');window.scrollTo(0,0)}""")
        page.wait_for_timeout(100)
        play='.game-controls button,#screen-play .play-heading button,.top-back'
        initial=snap(play)
        page.evaluate("""()=>{document.querySelector('#play-level-title').textContent='Ay Donuk Fener Rölesi';document.querySelector('#hud-progress').textContent='Prizma 1/1 · Fener 1/1 · Ayna 1/1 · Kuyu 2/2 · Filiz 2/2 · Kilit 1/1';document.querySelector('#hud-score').textContent='999.999.999.999';document.querySelector('#screen-play').dataset.mode='trial';document.querySelector('#screen-play').dataset.seals='6'}""")
        now=snap(play);diff={k:(v,now[k]) for k,v in initial.items() if v!=now[k]}
        check(not diff,tag+' Tetris pause/back and five game actions retain coordinates',diff)
        rail=snap('.game-controls button');board=page.locator('.board-frame').bounding_box()
        check(board['y']+board['height']<=min(v[1] for v in rail.values())+.01,tag+' Tetris playfield above rail',board)
        page.close()
    b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
