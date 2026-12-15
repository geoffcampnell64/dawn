"""Run python mechanical.py in the source folder. Requires NumPy, SciPy, SoundFile and FFmpeg."""
import csv, subprocess as sp
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal, ndimage

R=48000
rng=np.random.default_rng(27148)
out=Path('Mechanical')
out.mkdir(exist_ok=True)
(out/'stems').mkdir(exist_ok=True)
def rows(file):
    with open(file) as f: return list(csv.DictReader(f))
def read(file):
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(file),'-vn','-ac','2','-ar','48000','-f','f32le','-'])
    return np.frombuffer(raw,'<f4').reshape(-1,2)
def peak(y): return np.max(abs(y))
def db(v): return 20*np.log10(max(v,1e-12))
def fade(x): return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def noise(n,lo,hi):
    y=signal.sosfilt(signal.butter(3,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(size=n+1200))[1200:]
    return y/np.std(y)
def write(file,x): sf.write(out/file,x,R,subtype='PCM_24')
source=read('mech_reel.mp4')
reel=np.zeros((500*2000,2))
cues=rows('mech_cues.csv')
events=[]
# Low body, surface rasp, upper-edge detail, level and screen pan.
materials={
 'glass':(118,355,5400,-26,.24),'eva_front':(205,670,6100,-44,.21),
 'eva_back':(174,480,7500,-46,.23),'cells':(405,865,8300,-34,.21),
 'backsheet':(265,725,4600,-35,.19),'jbox':(168,451,5300,-38,.18),
 'cell':(107,308,5100,-32,-.43),'out':(135,316,5700,-35,-.42),
 'cover':(170,453,6500,-32,.48),'pcb':(332,710,5600,-40,.39),
 'fs':(284,723,7800,-36,-.27),'cs':(204,626,7100,-38,-.19),
 'enc':(364,840,8600,-39,.28),'rotor':(99,282,5300,-32,.16),
 'wg':(192,592,6700,-36,-.14),'stator':(157,413,6000,-34,.12)}
for seg in rows('mech_segments.csv'):
    number=int(seg['segment'])
    name='seg'+str(number)+'_'+seg['name']
    start=round(float(seg['start_reel_s'])*24)*2000
    N=round(float(seg['length_s'])*R)
    speech=source[start:start+N].mean(axis=1)
    power=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(speech.astype(float)**2,2400)))
    talking=np.interp(np.arange(N),np.arange(len(power[::480]))*480,ndimage.gaussian_filter1d(np.clip((power[::480]-.003)/.018,0,1),4))
    layers={k:np.zeros((N,2)) for k in ['slides','ticks','air']}
    local=[]
    def add(layer,part,what,i,y,level,pan,marks,ref):
        y=y[:N-i]
        # Rounded notch in the speech band with short causal response.
        mid=signal.sosfilt(signal.butter(1,[950,4100],fs=R,btype='bandpass',output='sos'),y)
        y=y-.74*talking[i:i+len(y)]*mid
        y*=fade(np.arange(len(y))[::-1]/90)
        stereo=y[:,None]*np.sqrt([1-pan,1+pan])
        stereo*=10**(level/20)/peak(stereo)
        layers[layer][i:i+len(y)]+=stereo
        active=np.flatnonzero(np.max(abs(stereo),axis=1)>2**-23)
        measured=[i+active[0],i+np.argmax(abs(y)),i+active[-1]]
        for label,frame,sample in zip(marks,ref,measured if len(ref)==3 else measured[1:2]):
            local.append([number,part,what,label,frame,frame/24,(start+frame*2000)/R,sample/R,(sample-frame*2000)*1000/R,level,layer])
    def slide(part,frames):
        a,b,c=frames
        lo,hi,bright,level,pan=materials[part]
        n=(c-a)*2000
        k=(b-a)*2000
        x=np.arange(n)
        velocity=fade(x/k)*fade((n-x)/(n-k))
        grain=noise(n,lo,hi)
        edge=noise(n,bright-850,bright+2150)
        fine=.16 if part in ['rotor','cell','glass','stator','out'] else .46
        if part in ['cells','eva_front','eva_back','backsheet']: fine=1.18
        surface=grain+fine*edge+.19*noise(n,580,2100)
        surface*=np.clip(1+.14*noise(n,14,90),.52,1.45)
        # A brief friction crest at maximum travel speed.
        crest=noise(n,lo,hi)+fine*noise(n,bright,bright+2400)
        span=min(k,1250)
        focus=fade(1-abs(x-k)/span)
        y=velocity**.65*(surface*.52+crest*focus*1.7)
        add('slides',part,'travel',a*2000,y,level,pan,['release','fastest','settle'],frames)
    def tick(part,frame,kind,level,pan,freqs,life=.044):
        n=round(life*R)
        t=np.arange(n)/R
        y=np.zeros(n)
        for j,f in enumerate(freqs):
            y+=np.sin(2*np.pi*f*rng.uniform(.99,1.01)*t)*np.exp(-t*rng.uniform(5,9)/life)/(1+j*.26)
        y+=.85*noise(n,4300,11300)*np.exp(-t/.00155)+1.22*noise(n,130,940)*np.exp(-t/.006)
        y*=fade(t/.00013)*fade(1-t/life)
        add('ticks',part,kind,round(frame*2000),y,level,pan,['peak'],[frame])
    parts={}
    for q in cues:
        if int(q['segment'])==number:parts.setdefault(q['part'],[]).append(int(q['segment_frame']))
    if number==1:parts['glass']=[0,1,20]
    for part,frames in parts.items():slide(part,frames)
    if number==1:
        tick('glass',1,'glass clears lip',-24,.23,[5720,9180,12200],.079)
        for frame in [2,4,7]:
            tick('cells',frame,'cell edge',-35-frame*.8,.22,[7410,11300,14670],.019)
        tick('jbox',32,'plastic stop',-23,.18,[419,978,3180,5680],.052)
    else:
        for j,f in enumerate([7,9,12,16,21,27]):
            tick('screws',f,'thread release',-33-rng.uniform(0,5),.49,[854,5040,7600],.018)
        tick('cover',7,'lip unseats',-26,.44,[424,805,5370])
        tick('enc',23,'encoder edge',-28,.33,[5150,7650,10310],.042)
        tick('rotor',25,'magnetic breakaway',-14,.13,[93,187,335,781],.109)
        for j,f in enumerate([9,18,27,30,37,48,64,87,108]):
            tick('out',f,'roller contact',[-34,-32,-26,-32,-34,-36,-39,-42,-38][j],-.44,[2350,5100,8610],.024)
        for j,offset in enumerate([0,.011,.020,.028,.035,.043,.053,.066,.083]):
            tick('fs',31+24*offset,'tooth release',-24-.92*j,-.25,[803,4750,6900],.012)
        tick('wg',45,'wave generator stop',-31,-.17,[481,1250,5290])
        tick('cell',50,'battery seat',-18,-.45,[123,236,593,4650],.086)
        tick('fs',61,'spline settles',-34,-.22,[730,4630,7290])
    t=np.arange(N)/R
    air=(noise(N,86,272)+.11*noise(N,5400,8400))*fade(t/.25)*fade((N/R-t)/.32)
    add('air','assembly','turning air',0,air,-61 if number==1 else -55,.08,[],[])
    local.append([number,'assembly','turning air','start',0,0,start/R,0,0,-61 if number==1 else -55,'air'])
    gain=10**((-22 if number==1 else -14)/20)/peak(sum(layers.values()))
    for k,y in layers.items():
        y[:]=np.rint(y*gain*2**23)/2**23
        write('stems/'+name+'_'+k+'.wav',y)
    mix=sum(layers.values())
    write(name+'.wav',mix)
    reel[start:start+N]=mix
    for row in local:
        row[9]=round(row[9]+db(gain),2)
        events.append(row)
    print(name,N,db(peak(mix)),db(peak(signal.resample_poly(mix,4,1,axis=0))))
with open(out/'cue_sheet.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['segment','part','sound','landmark','frame','cue_s','reel_s','measured_s','offset_ms','event_peak_dBFS','stem'])
    for row in sorted(events,key=lambda q:(q[0],q[4])):
        w.writerow([round(float(v),6) if isinstance(v,(float,np.floating)) else v for v in row])
for file in ['mech_clean.mp4','mech_preview.mp4']:
    if file=='mech_preview.mp4':
        t=np.arange(2000)/R
        for k in [0,314*2000]:
            reel[k:k+2000]=(.1*np.sin(2*np.pi*1000*t)*fade(t/.001)*fade((1/24-t)/.001))[:,None]
    sp.run(['ffmpeg','-v','error','-y','-i','mech_reel.mp4','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart',str(out/file)],input=reel.astype('f').tobytes(),check=True)
