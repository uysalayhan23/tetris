"""Real file input/DOM, controlled File.text resolution order, real game engines."""
import os,re,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map(),reads=[];
Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});
const realText=File.prototype.text;File.prototype.text=function(){const data=realText.call(this);return new Promise((resolve,reject)=>reads.push({resolve:()=>resolve(data),reject}));};window.requestAnimationFrame=()=>1;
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
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            setup='''<script>const campaign=new ProgressionStore();campaign.setSetting('language','LANG');
const m=CrystalWordMastery.create();m.setEnabled(true);m.study('en','CAT',Date.now()-86400000);
const r=CrystalWordRain.create({language:'en',stage:1,practiceWord:'CAT',seed:7});r.move(-1);
const learning={progress:{version:1,language:'en',unlocked:{en:1,tr:1},sessions:{en:CrystalWordRain.create({language:'en',stage:1,seed:9}).toCheckpoint(),tr:null}},mastery:m.toCheckpoint(),review:{version:1,language:'en',word:'CAT',stage:1,checkpoint:r.toCheckpoint()}};
for(const [k,v] of [['crystal-word-rain-v1',learning.progress],['crystal-word-mastery-v1',learning.mastery],['crystal-word-review-v1',learning.review]])fixtureStorage.set(k,JSON.stringify(v));</script>'''.replace('LANG',lang)
            page.set_content(html.replace(marker,setup+marker,1));tag=f'{w}x{h} {lang}'
            start=page.locator('#screen-home [data-action="start"]').first;start.tap();page.wait_for_timeout(80)
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            initial=snap();before=page.evaluate('Object.fromEntries(fixtureStorage)');data=json.loads(before['crystal-kingdom-save-v1'])
            word=page.evaluate("CrystalWordLearningBackup.create({...learning,progress:{...learning.progress,language:'tr'}})").encode()
            def choose(kind,content):
                id='#save-file-input' if kind=='campaign' else '#word-backup-file-input';n=page.evaluate('reads.length')
                page.locator(id).set_input_files({'name':kind+'.json','mimeType':'application/json','buffer':content});page.wait_for_function(f'reads.length=={n+1}');return n
            def campaign_file(coins):return json.dumps({'format':'crystal-kingdom','state':{**data,'coins':coins}}).encode()
            def release(n,fail=False):
                page.evaluate(f"reads[{n}]."+("reject(Error('fixture stale rejection'))" if fail else 'resolve()'));page.wait_for_timeout(70)
            conf='#modal [data-action="campaign-restore-confirm"]';wc='#modal [data-action="word-backup-confirm"]';cancel='#modal [data-action="campaign-restore-cancel"]'
            a=choose('campaign',campaign_file(1));b=choose('campaign',campaign_file(2))
            check(page.locator(cancel).is_visible() and snap()==initial,tag+' pending read cancel visible and rail fixed')
            release(b);page.locator(conf).wait_for(state='visible');release(a)
            check(page.evaluate('Object.fromEntries(fixtureStorage)')==before and page.locator(conf).is_visible(),tag+' out of order reads remain read-only')
            page.locator(conf).tap();saved=page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-save-v1'))")
            check(saved['coins']==2 and all(page.evaluate('(k)=>fixtureStorage.get(k)',k)==before[k] for k in ['crystal-word-rain-v1','crystal-word-mastery-v1','crystal-word-review-v1']),tag+' latest campaign wins and populated review preserved')
            page.locator('#modal [data-action="home"]').tap();start.tap();page.wait_for_timeout(80);check(snap()==initial,tag+' restored campaign rail fixed')
            current=page.evaluate('Object.fromEntries(fixtureStorage)');a=choose('word',word);page.evaluate('window.gameBack()');release(a)
            check(page.locator('#modal').is_hidden() and page.evaluate('Object.fromEntries(fixtureStorage)')==current,tag+' back invalidates delayed word read')
            a=choose('campaign',campaign_file(3));b=choose('word',word);release(b);page.locator(wc).wait_for(state='visible');release(a,True)
            check(page.locator(wc).is_visible() and page.evaluate('Object.fromEntries(fixtureStorage)')==current,tag+' stale campaign error cannot replace word consent')
            page.locator('#modal [data-action="word-backup-cancel"]').tap();check(page.evaluate('Object.fromEntries(fixtureStorage)')==current and snap()==initial,tag+' cross-flow cancel preserves data and controls')
            check(not errors,tag+' no JavaScript page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
