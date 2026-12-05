"""Real Chromium OfflineAudioContext render of the actual game's 8 complete 4-bar motifs."""
import base64, hashlib, json, math, os, sys, wave
from pathlib import Path
from playwright.sync_api import sync_playwright
source=Path(__file__).resolve().parents[1]/'app/src/main/assets/js/audio.js'
out=Path(sys.argv[1] if len(sys.argv)>1 else 'music-render-r3');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page();page.add_script_tag(content=source.read_text())
    results=page.evaluate('''async()=>{
      const results=[];
      for(let i=1;i<=8;i++){
        const t=CrystalAudio.themeForLevel(i), rate=24000, period=240/t.bpm;
        const frames=Math.ceil(period*4*rate),ctx=new OfflineAudioContext(1,frames,rate);
        let at=0,callback=null,interval=null;
        class RenderContext{constructor(){this.state='running';this.destination=ctx.destination;}get currentTime(){return at;}createOscillator(){return ctx.createOscillator()}createGain(){return ctx.createGain()}}
        const a=CrystalAudio.create({AudioContext:RenderContext,setInterval:(f,ms)=>{callback=f;interval=ms;return 1},clearInterval:()=>{}});
        a.activate();a.music(true,'play',i);for(let bar=1;bar<4;bar++){at=bar*interval/1000;callback();}
        const buf=await ctx.startRendering(),data=buf.getChannelData(0),pcm=new Int16Array(data.length);
        let peak=0,squares=0,nonzero=0;for(let j=0;j<data.length;j++){const v=data[j];peak=Math.max(peak,Math.abs(v));squares+=v*v;if(Math.abs(v)>1e-5)nonzero++;pcm[j]=Math.round(Math.max(-1,Math.min(1,v))*32767);}
        const bytes=new Uint8Array(pcm.buffer);let raw='';for(let k=0;k<bytes.length;k+=16384)raw+=String.fromCharCode(...bytes.subarray(k,k+16384));
        results.push({id:t.id,bpm:t.bpm,rate,frames,seconds:frames/rate,peak,rms:Math.sqrt(squares/data.length),nonzero,pcm:btoa(raw)});
      }return results;
    }''')
    browser.close()
seen=set();audit=[]
for r in results:
    data=base64.b64decode(r.pop('pcm'));digest=hashlib.sha256(data).hexdigest();assert digest not in seen;seen.add(digest)
    assert 0.0005<r['rms']<0.05 and 0.001<r['peak']<0.1 and r['nonzero']>r['frames']*.5, r
    assert len(data)==r['frames']*2
    name=r['id']+'.wav'
    with wave.open(str(out/name),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(r['rate']);w.writeframes(data)
    r['pcm_sha256']=digest;r['wav_sha256']=hashlib.sha256((out/name).read_bytes()).hexdigest();audit.append(r)
    print('PASS',r['id'],round(r['seconds'],2),'s RMS',round(r['rms'],6),'peak',round(r['peak'],6))
(out/'render-audit.json').write_text(json.dumps(audit,indent=2)+'\n');print(f'{len(audit)}/8 PASS: distinct non-silent real Web Audio renders')
