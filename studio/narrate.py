"""script.txt (paragraphs separated by blank lines) -> <out>.wav + <out>.json word timings.  usage: narrate.py script.txt voice out"""
import sys,re,json,difflib,numpy as np,soundfile as sf,sherpa_onnx
from kokoro_onnx import Kokoro
D='/home/claude/freevoice/';M=D+'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'
SR=24000;_k=_r=None
def speak(text,voice,speed=.97,gap=.38):
    global _k;_k=_k or Kokoro(D+'kokoro-v1.0.onnx',D+'voices-v1.0.bin')
    out=[];closed=0
    for p in [' '.join(p.split()) for p in re.split(r'\n\s*\n',text.strip())]:
        # no trimming and no inserted pauses: both cut into words
        a,_=_k.create(p,voice=voice,speed=speed,lang='en-us',trim=False,sentence_pause=0,clause_pause=0)
        loud=np.where(np.abs(a)>.004)[0];a=a[max(0,loud[0]-int(.05*SR)):loud[-1]+int(.12*SR)].copy()
        n=int(.03*SR);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
        a,c=smooth(a,p);closed+=c
        out+=[a,np.zeros(int(gap*SR),'float32')]
    return np.concatenate(out[:-1]),closed
def listen(a):
    """words heard by a separate speech recogniser, with start times"""
    global _r
    _r=_r or sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',joiner=M+'joiner.int8.onnx',tokens=M+'tokens.txt',model_type='nemo_transducer')
    s=_r.create_stream();x=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype('float32')
    s.accept_waveform(16000,x);_r.decode_stream(s);w=[]
    for tok,t in zip(s.result.tokens,s.result.timestamps):
        if tok.startswith((' ','▁')) or not w: w.append([round(float(t),2),tok.strip(' ▁')])
        else: w[-1][1]+=tok
    return w
NUM=dict(zip('1 2 3 4 5 6 7 8 9 10 16 1000'.split(),'one two three four five six seven eight nine ten sixteen onethousand'.split()))
def norm(s): s=re.sub(r'[^a-z0-9]','',s.lower());return NUM.get(s,s)
def smooth(a,text):
    """close the small gaps the voice leaves between words where the script has no punctuation"""
    words,_=align(text,listen(a),len(a)/SR);h=120
    r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);q=r<.006;i=0;cuts=[]
    while i<len(q):
        j=i
        while j<len(q) and q[j]: j+=1
        if 11<=j-i<=36 and i>20 and j<len(q)-20: # 55-180 ms; longer ones are deliberate pauses
            near=[w for t,w in words if t<=i*.005+.02]
            if near and not re.search(r'[.,?!"]$',near[-1]): cuts.append((i*h,j*h))
        i=max(j,i+1)
    def join(cs):
        keep,x,out,pos=int(.04*SR),int(.008*SR),None,0
        for s0,e0 in cs+[(len(a),len(a))]:
            part=a[pos:s0+keep//2].copy()
            if out is None: out=part
            else: # crossfade the join
                f=np.linspace(0,1,x);out[-x:]=out[-x:]*(1-f)+part[:x]*f;out=np.concatenate([out,part[x:]])
            pos=e0-keep//2-x
        return out
    hear=lambda y:re.sub(r'[^a-z0-9]','',''.join(NUM.get(re.sub(r'[^a-z0-9]','',w.lower()),w.lower()) for _,w in listen(y)))
    want,ok=hear(a),[]
    for c in cuts: # a gap is closed only if every word is still heard the same
        if hear(join(ok+[c]))==want: ok.append(c)
    return join(ok),len(ok)
def align(text,heard,dur):
    """give every script word a start time; returns timings and the words not heard as written"""
    W=text.split();a=[norm(w) for w in W];b=[norm(w) for _,w in heard];t=[None]*len(W)
    for i,j,n in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks():
        for k in range(n): t[i+k]=heard[j+k][0]
    miss=[W[i] for i in range(len(W)) if t[i] is None]
    known=[(i,x) for i,x in enumerate(t) if x is not None]
    xs=[i for i,_ in known]+[len(W)];ys=[x for _,x in known]+[dur]
    return [[round(float(np.interp(i,xs,ys)),2),w] for i,w in enumerate(W)],miss
if __name__=='__main__':
    txt=open(sys.argv[1]).read();v=sys.argv[2];a,closed=speak(txt,v);sf.write(sys.argv[3]+'.wav',a,SR)
    words,miss=align(txt,listen(a),len(a)/SR);json.dump(words,open(sys.argv[3]+'.json','w'))
    assert all(x[0]<=y[0] for x,y in zip(words,words[1:])),'word times out of order'
    print('HEARD:',' '.join(w for _,w in listen(a)));print(sys.argv[2],round(len(a)/SR,1),'s |',len(words),'words |',closed,'gaps closed | not heard as written:',miss)
