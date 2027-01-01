"""usage: make.py <episode> narrate | stills t1 t2 ... | video     (episode = name of .txt and .js)"""
import sys,json,subprocess,base64,re,os,numpy as np,soundfile as sf
n,mode=sys.argv[1:3];V='am_michael';FPS=30;run=lambda *c:subprocess.run(c,check=True)
def page(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920});e=[];g.on('pageerror',lambda x:e.append(str(x)))
    W=open(n+'.json').read();js='\n'.join([open('lib.js').read(),f'const WORDS={W};',open('engine.js').read(),open(n+'.js').read()])
    open(n+'.html','w').write('<!doctype html><meta charset=utf-8><canvas id=c width=1080 height=1920></canvas><script>'+js+'</script>')
    g.goto(f'file://{os.getcwd()}/{n}.html');g.evaluate("document.fonts.load('700 50px Poppins')");assert not e,e
    return g,g.evaluate('setup()')
shot=lambda g,t:base64.b64decode(g.evaluate("t=>{draw(t);return c.toDataURL('image/jpeg',.92)}",t).split(',')[1])
if mode=='narrate': run('python3','narrate.py',n+'.txt',V,n);sys.exit()
from playwright.sync_api import sync_playwright
dur=len(sf.read(n+'.wav')[0])/24000+1.2
if mode=='part':
    a,b,o=int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
    with sync_playwright() as p:
        g,_=page(p);f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-preset','veryfast','tmp_'+o],stdin=subprocess.PIPE)
        for i in range(a,b): f.stdin.write(shot(g,i/FPS))
        f.stdin.close();assert f.wait()==0;os.rename('tmp_'+o,o)
    sys.exit()
with sync_playwright() as p:
    g,info=page(p)
    if mode=='stills':
        ts=[float(x) for x in sys.argv[3:]] or [round((a+b)/2+(b-a)*.35,2) for a,b in zip(info['cuts'],info['cuts'][1:]+[dur])]
        for f in os.listdir('.'):
            if f.startswith(f'st_{n}_'): os.remove(f)
        for t in ts: open(f'st_{n}_{t:06.2f}.jpg','wb').write(shot(g,t))
        sys.exit(print(ts))
N=int(dur*FPS);ps=[subprocess.Popen([sys.executable,sys.argv[0],n,'part',str(x),str(y),f'{n}_{i}.mp4'],stderr=subprocess.DEVNULL) for i,(x,y) in enumerate(((0,N//2),(N//2,N)))]
assert all([p.wait()==0 for p in ps]),'render failed'
open(n+'.lst','w').write(f"file '{n}_0.mp4'\nfile '{n}_1.mp4'\n")
sr=44100;a=np.zeros(int(sr*dur));rng=np.random.default_rng(1)
def add(t,x,v): i=max(0,int(t*sr));x=x[:len(a)-i];a[i:i+len(x)]+=x*v
t=np.arange(int(sr*.09))/sr;pop=np.sin(2*np.pi*(420*t+1680*t*t))*np.exp(-t*45)*np.minimum(1,t*800)
m=int(sr*.35);wh=np.convolve(rng.normal(size=m),np.ones(24)/24,'same')*np.sin(np.pi*np.arange(m)/m)**2*2
for c in info['cuts'][1:]:
    if any(abs(c-x)<.01 for x in info['tags']): add(c-.17,wh,.35)
    else: add(c,pop,.16)
sf.write(n+'_sfx.wav',a,sr)
run('ffmpeg','-y','-v','error','-i',n+'.wav','-i',n+'_sfx.wav','-filter_complex',f"[0:a]aresample=44100,highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=160:makeup=2.2,aecho=0.9:0.5:22|37:0.10|0.06,apad=whole_dur={dur}[v];[1:a]volume=0.6[s];[v][s]amix=inputs=2:normalize=0,atrim=0:{dur}[m]",'-map','[m]','-ar','44100',n+'_mix.wav')
e=subprocess.run(['ffmpeg','-hide_banner','-i',n+'_mix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
G=-14.5-float(re.findall(r'I:\s+(-[\d.]+) LUFS',e)[-1])
run('ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',n+'.lst','-i',n+'_mix.wav','-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={G}dB,alimiter=limit=0.84:level=0,aformat=channel_layouts=stereo','-c:a','aac','-b:a','192k','-movflags','+faststart',n+'.mp4')
import narrate
run('ffmpeg','-y','-v','error','-i',n+'.mp4','-ac','1','-ar','24000',n+'_chk.wav');x,_=sf.read(n+'_chk.wav',dtype='float32')
print(n+'.mp4',round(dur,1),'s; words not heard as written:',narrate.align(open(n+'.txt').read(),narrate.listen(x),dur)[1])
