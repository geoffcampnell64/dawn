"""python coin_foley.py INPUT_FOLDER containing both CSVs, reel and two references."""
import csv, sys, subprocess as sp
from pathlib import Path
import numpy as np
from scipy import signal as sig, ndimage as nd
import soundfile as sf
src=Path(sys.argv[1])
R=48000
rng=np.random.default_rng(381327)
def read_csv(name):
    with (src/name).open() as file:
        return list(csv.DictReader(file))
def read(name):
    data=sp.check_output(['ffmpeg','-v','error','-i',str(src/name),'-vn','-ar','48000','-ac','1','-f','f32le','-'])
    return np.frombuffer(data,'<f4').astype(float)
def ix(t):return round(t*R)
def db(v):return 20*np.log10(max(1e-12,v))
def peak(x):return np.max(np.abs(x))
def fade(x):return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def band(x,lo,hi):
    return sig.sosfilt(sig.butter(3,[lo,hi],fs=R,btype='band',output='sos'),x)
def noise(lo,hi):
    y=band(rng.normal(size=N),lo,hi)
    return y/np.std(y)
def shape(t,left,right):
    return fade(1-np.abs(T-t)/np.where(T<t,left,right))
def place(layer,kind,t,y,level):
    # Level is the isolated right/left maximum in the final segment.
    x=y*boundary
    if kind in ('near pass','upward displacement','exit','face reflection','edge flutter','approach flutter','dawn air','planet air'):
        # A short smooth emphasis preserves the arrival even during speech ducking.
        delta=ix(t)-np.argmax(abs(x))
        if abs(delta)>ix(.032):
            x=np.roll(x,delta)*boundary
            if num==1:
                x*=fade((T-.45)/.022)
    x*=10**(level/20)/peak(x)
    layers[layer]+=x
    events.append([num,name,round(t,6),round(start+t,6),kind,level,round(np.argmax(abs(x))/R,6)])
def motion(kind,t,left,right,level,style='flutter'):
    # Turbulence in a low pressure band, a rotating mid band and a fine rim hiss.
    z=(T-t)/np.where(T<t,left,right)
    flow=shape(t,left,right)
    pressure=.28 if style=='flutter' else .78
    mid=.91 if style=='flutter' else .48
    air=pressure*(noise(75,230)+.28*noise(44,121))
    air+=mid*((.71-.27*np.tanh(2*z))*noise(370,1290)+.34*noise(1370,3650))*(1-.87*speech)
    air+=.17*noise(5300,9700)
    air*=np.clip(1+.11*noise(7,32)+.047*noise(40,90),.5,1.6)
    if num==1:
        flow*=fade((T-.45)/.049)
    if style=='air':
        air=band(air,68,730)
    if style=='flutter':
        air=band(air,220,3800)+.065*air
    # Slide the turbulent carrier inside its envelope to centre a strong crest.
    k=ix(t)
    local=np.argmax(abs(air*flow))
    air=np.roll(air,k-local)*flow
    # Bring the strongest pressure fluctuation to the frame of closest approach.
    if style=='pass':
        air+=1.7*shape(t,.094,.122)*noise(85,249)
    place(2 if style=='air' else 1,kind,t,air,level)
def glint(t,duration,level):
    # A quiet, filtered trace of the original ring, with irregular high plate modes.
    z=T-t
    m=np.maximum(z,0)
    y=np.zeros(N)
    for f,w in [(10482,1),(10543,.48),(13766,.11),(17954,.19)]:
        y+=w*np.sin(2*np.pi*f*m+rng.uniform(0,6.28))*rng.uniform(.65,1.1)
    y*=.14+.025*noise(7,38)
    y+=noise(9400,11400)*.36+noise(5600,8400)*.23
    offset=rng.integers(ix(.24),ix(2.45))
    tail=ping[offset:offset+ix(duration)]
    clip=tail[:len(y[ix(t):])]
    y[ix(t):ix(t)+len(clip)]+=(clip/np.std(tail))*.50*fade(np.arange(len(clip))/500)*fade(np.arange(len(clip))[::-1]/750)
    place(0,'face reflection',t,np.roll(y,ix(t)-np.argmax(abs(y)*fade(z/.025)*fade(1-z/duration)))*shape(t,.079,duration),level)
segments=read_csv('coin_segments.csv')
cues=read_csv('coin_cues.csv')
ref=read('coin_reel.mp4')
ping=read('coin_ping_v1.mp3')
ending=read('coin_end_astra_v1.wav')
reel=np.zeros((ix(60.725),2))
events=[]
Path('stems').mkdir(exist_ok=True)
for row in segments:
    num=int(row['segment'])
    name=row['name']
    start=float(row['start_reel_s'])
    length=float(row['length_s'])
    N=ix(length)
    T=np.arange(N)/R
    boundary=fade(T/.028)*fade((length-T)/.095)
    layers=np.zeros((3,N))
    voice=ref[ix(start):ix(start)+N]
    energy=np.sqrt(nd.uniform_filter1d(voice**2,ix(.058)).clip(0))
    speech=nd.gaussian_filter1d(np.clip((energy[::480]-.003)/.014,0,1),6)
    speech=np.interp(T,np.arange(len(speech))*.01,speech)
    edges=[int(q['segment_frame'])/24 for q in cues if int(q['segment'])==num]
    levels={1:[-34,-32,-34,-36,-37,-39,-42,-49,-55],2:[-36,-34,-38,-42,-46],3:[-33,-39],4:[-34,-29],5:[]}
    for j,t in enumerate(edges):
        a=t-edges[j-1] if j else t
        b=edges[j+1]-t if j+1<len(edges) else length-t
        motion('edge flutter',t,min(.59,.67*a),min(.7,.72*b),levels[num][j])
    if num==1:
        t=.45
        z=T-t
        nail=shape(.438,.026,.014)*(.32*noise(750,2500)+.11*noise(4600,9000))
        nail+=shape(.449,.0019,.003)*noise(1150,7200)
        place(0,'nail scrape and release',t,nail,-21)
        y=np.zeros(N)
        def strike(sample,at,amount):
            v=sample[ix(at):ix(at+.37)]
            v=band(v,850,19000)
            y[ix(t):ix(t)+len(v)]+=amount*v/peak(v)
        strike(ping,.1135,1)
        strike(ending,.888,.49)
        y*=fade(z/.00015)*fade(1-z/.37)
        place(0,'steel release',t,y,-10)
        glint(.531,1.36,-37)
        motion('upward displacement',.62,.165,.72,-26,'pass')
        motion('tumble air',1.56,1.04,3.05,-42,'air')
        motion('suspended air',5.4,2.3,5.35,-57,'air')
    elif num==2:
        motion('rotation',2.13,2.25,4.2,-41,'air')
        glint(2.99,1.1,-49)
        glint(4.04,.91,-49)
        motion('dawn air',7.83,1.11,.57,-23.5,'air')
    elif num==3:
        motion('rotation',2.44,2.49,2.76,-39,'air')
        glint(2.33,1.1,-45)
        for t,d,w in [(4.46,-37,.46),(4.89,-34,.29),(5.16,-31,.18),(5.34,-30,.13)]:
            motion('approach flutter',t,w,w,d)
        motion('near pass',5.192,.86,.72,-20,'pass')
        motion('planet air',6.98,1.42,.77,-24,'air')
    elif num==4:
        motion('rotation',3.41,3.55,4.98,-42,'air')
        glint(4.09,1.21,-49)
        glint(7.98,.54,-48)
    else:
        motion('limb rotation',1.02,1.1,2.84,-39,'air')
        glint(.27,1.24,-45)
        motion('rim turning',2.61,1.27,1.28,-36)
        motion('exit',4.317,.82,.37,-23.5,'pass')
    # Small early reflections, different path lengths to each ear.
    base=f'seg{num}_{name}'
    mix=np.zeros((N,2))
    for label,y in zip(['impacts_ring','flutter_whoosh','air'],layers):
        stereo=np.column_stack((y,y))
        for ear,ms in enumerate([4.8,5.1]):
            for delay,g in [(ms,.055),(11.4+.59*ear,-.031)]:
                k=ix(delay*.001)
                stereo[k:,ear]+=g*band(y[:-k],135,8100)
        stereo*=fade((length-T)/.023)[:,None]
        stereo=np.rint(stereo*2**23)/2**23
        sf.write('stems/'+base+'_'+label+'.wav',stereo,R,subtype='PCM_24')
        mix+=stereo
    sf.write(base+'.wav',mix,R,subtype='PCM_24')
    reel[ix(start):ix(start)+N]=mix
    pop=ix(float(row['pop_at_reel_s']))
    p=np.arange(2000)/R
    reel[pop:pop+2000]=(.1*np.sin(2*np.pi*1000*p)*fade(p/.001)*fade((1/24-p)/.001))[:,None]
    active=np.flatnonzero(np.max(abs(mix),1))
    print(base,N,'first last',active[[0,-1]]/R,'peak',db(peak(mix)),'TP',db(peak(sig.resample_poly(mix,4,1,axis=0))))
with open('cue_sheet.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['segment','name','segment_s','reel_s','type','isolated_peak_dBFS','sample_peak_segment_s'])
    w.writerows(sorted(events))
sp.run(['ffmpeg','-v','error','-y','-i',str(src/'coin_reel.mp4'),'-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','coin_preview.mp4'],input=reel.astype('<f4').tobytes(),check=True)
