"""R83 exact archive gate and real Windows Edge file:// acceptance (no APK)."""
import argparse, hashlib, json, os, platform, re, sys, tempfile, traceback, zipfile
from pathlib import Path, PurePosixPath

SHA = '87836468e4dc346242c0d27eafee9c8ed0f721a5fcdf1ed6e3d23b1d2b4668e2'
MODES = 'start words hunt cross clue arrowword sudoku battle mines tiles2048 nonogram slide15 reversi four mastermind memory match3 bubble blocks marbles sort flow soko bricks'.split()

def digest(b): return hashlib.sha256(b).hexdigest()

def gate(archive, dest):
    raw = archive.read_bytes()
    assert len(raw) == 2880301 and digest(raw) == SHA, 'Wrong product archive'
    with zipfile.ZipFile(archive) as z:
        files = [i for i in z.infolist() if not i.is_dir()]
        names = {i.filename for i in files}
        assert len(files) == len(names) == 292 and z.testzip() is None
        for i in files:
            p = PurePosixPath(i.filename)
            assert not p.is_absolute() and '..' not in p.parts and '\\' not in i.filename and ':' not in i.filename
            assert (i.external_attr >> 16) & 0o170000 != 0o120000, 'Symlink not allowed'
        manifest = {}
        for line in z.read('SHA256SUMS.txt').decode('utf-8').splitlines():
            h, n = line.split('  ',1)
            assert n not in manifest and re.fullmatch('[a-f0-9]{64}',h)
            manifest[n] = h
        assert set(manifest) == names-{'SHA256SUMS.txt'} and len(manifest) == 291
        for n,h in manifest.items(): assert digest(z.read(n)) == h, n
        runtime = {n:h for n,h in manifest.items() if n.startswith('BulmacaPlus/')}
        assert len(runtime) == 257
        z.extractall(dest)
    return runtime

def run(archive, evidence, preflight=False):
    evidence.mkdir(parents=True,exist_ok=True)
    result = {'archive_sha256':SHA,'platform':platform.platform(),'preflight_only':preflight,'checks':[], 'page_errors':[], 'failed_requests':[], 'http_requests':[]}
    def record(name, **details): result['checks'].append({'name':name,'pass':True,**details})
    try:
        with tempfile.TemporaryDirectory(prefix='bulmaca-r83-') as temp:
            dest=Path(temp)/'archive'; dest.mkdir()
            runtime=gate(archive,dest); record('exact_archive',crc=292,manifest=291,runtime=257)
            index=(dest/'BulmacaPlus/index.html').resolve()
            h=index.read_text(encoding='utf-8')
            assert all(f'data-action="{mode}"' in h for mode in MODES)
            assert all(f'id="screen-{("play" if mode=="start" else mode)}"' in h for mode in MODES)
            record('static_menu_contract',count=len(MODES))
            if preflight: return
            assert platform.system()=='Windows','Windows runner required, no substitute'
            from playwright.sync_api import sync_playwright, expect
            url=index.as_uri(); profile=Path(temp)/'edge-profile'
            with sync_playwright() as pw:
                def launch():
                    ctx=pw.chromium.launch_persistent_context(str(profile),channel='msedge',headless=True,viewport={'width':1366,'height':900},offline=True)
                    page=ctx.pages[0] if ctx.pages else ctx.new_page()
                    page.set_default_timeout(12000)
                    page.on('pageerror',lambda e:result['page_errors'].append(str(e)))
                    page.on('requestfailed',lambda r:result['failed_requests'].append({'url':r.url,'failure':r.failure}))
                    page.on('request',lambda r:result['http_requests'].append(r.url) if r.url.startswith(('http://','https://')) else None)
                    page.goto(url,wait_until='load',timeout=60000)
                    assert page.url==url and page.evaluate('location.protocol')=='file:'
                    assert page.evaluate('navigator.onLine') is False
                    expect(page.locator('#screen-home.active')).to_be_visible()
                    result['browser_user_agent']=page.evaluate('navigator.userAgent')
                    assert 'Edg/' in result['browser_user_agent'], 'Not native Edge channel'
                    return ctx,page
                def home(page):
                    if page.locator('#modal').is_visible():
                        ready=page.locator('#modal [data-action="begin"]')
                        if ready.count() and ready.is_visible(): ready.click()
                    if not page.locator('#screen-home.active').count(): page.locator('.top-back[data-action="home"]').click()
                    expect(page.locator('#screen-home.active')).to_be_visible()
                def game(page,mode):
                    home(page); page.locator(f'#screen-home button.mode-choice[data-action="{mode}"]').click()
                    screen='play' if mode=='start' else mode
                    expect(page.locator(f'#screen-{screen}.active')).to_be_visible()
                    assert page.locator('.screen.active').count()==1
                def language(page,lang):
                    home(page); page.locator('#screen-home [data-action="settings"]').click()
                    expect(page.locator('#screen-settings.active')).to_be_visible()
                    page.locator('#setting-language').select_option(lang); home(page)
                    expected='Arrowword' if lang=='en' else 'Sorulu Çengel Bulmaca'
                    expect(page.locator('#home-arrowword-title')).to_have_text(expected)
                ctx,page=launch()
                try:
                    record('real_edge_file_offline',url=url)
                    for lang in ('tr','en'):
                        language(page,lang)
                        for mode in MODES:
                            game(page,mode)
                            page.screenshot(path=str(evidence/f'{lang}-{mode}.png'))
                            record('menu_open',language=lang,game=mode)
                            home(page)
                    language(page,'tr')
                    game(page,'arrowword')
                    cell=page.locator('#screen-arrowword input.r83-arrow-letter').first
                    index_cell=cell.get_attribute('data-cell'); cell.fill('A')
                    arrow_key=page.evaluate("BulmacaArrowRecovery.key('tr',0)")
                    arrow_raw=page.evaluate('(k)=>localStorage.getItem(k)',arrow_key)
                    assert isinstance(arrow_raw,str) and json.loads(arrow_raw)['puzzle']['entries'][index_cell]=='A'
                    record('real_arrowword_write',cell=index_cell)
                    game(page,'sort')
                    cat=page.locator('#screen-sort .a25-catalog')
                    if cat.get_attribute('open') is None: cat.locator('summary').click()
                    item=page.evaluate("BulmacaRecoveryArcade.catalog('sort').findIndex(e=>e.starter===0)")
                    assert item>=0
                    cat.locator('select').select_option(str(item));cat.locator('button.a25-start').click();cat.locator('button.a25-start').click()
                    page.locator('#screen-sort [data-cell="0"]').click();page.locator('#screen-sort [data-cell="2"]').click()
                    sort_key='bulmaca-plus-r15-sort-v1-tr';sort_raw=page.evaluate('(k)=>localStorage.getItem(k)',sort_key)
                    assert isinstance(sort_raw,str) and len(json.loads(sort_raw)['actions'])==1 and json.loads(sort_raw)['starter']==0
                    record('real_arcade_write'); home(page)
                finally: ctx.close()
                ctx,page=launch()
                try:
                    assert page.evaluate('(k)=>localStorage.getItem(k)',arrow_key)==arrow_raw
                    assert page.evaluate('(k)=>localStorage.getItem(k)',sort_key)==sort_raw
                    game(page,'arrowword');expect(page.locator(f'#screen-arrowword input[data-cell="{index_cell}"]')).to_have_value('A')
                    record('real_arrowword_restart_restore')
                    game(page,'sort');assert page.evaluate('(k)=>localStorage.getItem(k)',sort_key)==sort_raw
                    record('real_arcade_restart_restore')
                    home(page);page.screenshot(path=str(evidence/'restart-home.png'))
                finally: ctx.close()
            assert not result['page_errors'],result['page_errors']
            assert not result['failed_requests'],result['failed_requests']
            assert not result['http_requests'],result['http_requests']
            for n,h in runtime.items(): assert digest((dest/n).read_bytes())==h,n
            record('offline_no_external_requests_and_source_unchanged',runtime=257)
    except Exception as exc:
        result['error']=str(exc);result['traceback']=traceback.format_exc();raise
    finally:
        result['pass']=not bool(result.get('error'))
        (evidence/'acceptance.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('archive',type=Path);parser.add_argument('evidence',type=Path);parser.add_argument('--preflight',action='store_true');a=parser.parse_args();run(a.archive,a.evidence,a.preflight)
