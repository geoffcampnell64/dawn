"""Run python crescendo.py crescendo_reel.mp4 in an output directory.
Requires numpy, scipy, soundfile, FFmpeg. No external samples or plugins."""
import sys,subprocess as sp,numpy as np,soundfile as sf
from scipy import signal as s,ndimage as nd
from scipy.interpolate import PchipInterpolator
R=48000
N=round(R*42.4)
T=np.arange(N)/R
rng=np.random.default_rng(196503)
u=rng.uniform
tau=2*np.pi
def db(x):return 20*np.log10(np.maximum(1e-12,x))
def amp(x):return 10**(x/20)
def smooth(t,a,b):
 x=np.clip((t-a)/(b-a),0,1)
 return x*x*(3-2*x)
def filt(x,f,kind,n=2):
 return s.sosfilt(s.butter(n,f,btype=kind,fs=R,output='sos'),x,axis=0)
def decode(file):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',file,'-vn','-ac','2','-ar','48000','-f','f32le','-']),'<f4').reshape(-1,2)
reel=sys.argv[1]
ref=decode(reel)[2*R:2*R+N]
# Only the speech envelope controls the score.
speech=db(np.sqrt(np.mean(filt(ref, [190,5200],'bandpass').reshape(-1,480,2)**2,axis=(1,2))))
side=nd.gaussian_filter1d(nd.maximum_filter1d(smooth(speech,-54,-34),13),5)
talk=np.interp(T,np.arange(len(side))*.01+.005,side)
starts=[3,3,5.7,9.5,13.9,15.9,18.6,19.6,20.4,21.1,21.7,22.2,22.7,23.1]
root=440*2**(-44/12)
ratios=[1,2,3,6,4,9,16,8,24,12,32,20,48,1.5]
pans=[-.12,.13,-.32,.56,-.48,-.65,.82,.38,-.78,.66,-.4,.27,.51,-.2]
stems=[np.zeros((N,2)) for j in range(3)]
# Two independent harmonic families from bowed, slightly asymmetric cycles.
def wave(phase,h,offset):
 k=np.arange(1,h+1)
 weights=(1+.23*np.cos(k*1.91+offset))*k**(-1.09)*np.exp(-1.35*(k/h)**2)
 weights[0]=1
 z=np.zeros(8193,complex)
 z[k]=weights*np.exp(1j*(rng.normal(0,.42,len(k))+k*offset))
 table=np.fft.irfft(z)*8192
 return np.interp(phase%1,np.arange(16385)/16384,np.r_[table,table[0]])
for j,(a,r,pan) in enumerate(zip(starts,ratios,pans)):
 i=round(a*R); t=T[i:]; dest=root*r
 first=[81.4,82.2][j] if j<2 else u(143,217)
 print(j+1,a,round(first,2),round(dest,3),flush=True)
 # Slow wandering cluster. Ascent and outward motion then collective focus.
 x=smooth(t,max(17,a),23.6)
 lock=smooth(t,max(a,20.7+u(-.35,1.35)),23.6)
 drift=(.205*np.sin((t-a)*u(.63,1.27))+.11*np.sin((t-a)*u(.29,.65)))*(-1)**j
 if j<2: drift*=.14+.86*smooth(t,5.7,15.9)
 rise=.33*x+.27*np.sin(np.pi*x)*(1 if r>4 else -.55)
 spreading=x**u(.8,1.45)
 pitch=(np.log2(first)+drift+rise)*(1-spreading)+np.log2(dest)*spreading
 pitch+=np.sin(np.pi*x)*u(-.33,.33)
 pitch=pitch*(1-.66*lock)+np.log2(dest)*.66*lock
 # The upper strings reopen from a narrow register as the doublings accelerate.
 if r>3:
  marks=[28.5,29.08,29.62,30.13,30.5,31,31.37,31.75,32,32.25,33.35,34.30,43]
  climb=PchipInterpolator(marks,[0,.075,.17,.29,.42,.47,.53,.59,.65,.71,.84,1,1])(np.clip(t,28.5,42.4))
  pitch-=smooth(t,25,28.45)*(1-climb)*np.log2(dest/(148+5*j))
 vibrato=(1.4+4*(1-lock))*np.sin(tau*u(2.4,4.4)*t+u(0,6)) + (1-lock)*3*np.sin(4.7*t)
 hz=2**(pitch+vibrato/1200)
 phase=np.cumsum(hz)/R+u(0,1)
 h=min(110,int(16900/hz.max()))
 w1=wave(phase,h,.1)
 w2=wave(phase*1.0016+.035*np.sin(t*2.4),h,.22)
 swell=.53+.13*np.sin(t*u(.95,1.7)+j)
 y=w1*swell+w2*(1-swell)
 # Small rosin-like brightness following the upper harmonics of the same string.
 air=filt(y,[4050,13500],'bandpass',3)
 air+=filt(rng.normal(size=len(t)),[4750,10600],'bandpass',2)*(.013+.009*np.cos(phase*tau))
 y=filt(y,3800,'lowpass')
 attack=smooth(t,a,min(a+u(.6,1.55),23.56))
 release=1-smooth(t,38.625+u(0,.10),40.6-min(.4,.012*r))
 env=attack*release*(1+.073*np.sin(t*u(1.1,2.12)+j))
 gain=np.clip((125/hz)**.54,.13,1.15)
 width=pan*(.39+.61*smooth(t,16.8,23.6))+.08*np.sin(t*.92+j)
 lr=np.stack([np.sqrt(.5-.5*width),np.sqrt(.5+.5*width)],1)
 stems[int(r>3)][i:]+=(y*gain*env)[:,None]*lr
 stems[2][i:]+=(air*env*gain*(.24+.79*x))[:,None]*lr[:,::-1]
# Carve a dynamic speech window. Gentle shading on the high-mid fundamentals.
for j,y in enumerate(stems):
 y-=filt(y, [980,3970],'bandpass',1)*(.51*talk[:,None])
 if j==1:y*=.8
 if j==2:y*=1.08
# Slow gain riding, retaining internal swells, with a crown in the breath.
mix=sum(stems)
level=np.max(abs(mix.reshape(-1,2400,2)),axis=(1,2))
envelope=nd.gaussian_filter1d(nd.maximum_filter1d(level,11),4)
env=np.interp(np.minimum(29,T),np.arange(len(level))*.05+.025,envelope)
target=PchipInterpolator([0,3,4.2,5.7,9.5,13.9,15.9,17,18.6,20.4,21.7,22.7,23.6,24.44,24.98,26,27.8,28.55,29.6,31.5,32.5],
 [-28,-28,-28,-27,-25,-23.8,-22.8,-22,-20,-18.9,-17.6,-16.7,-13.7,-8,-15.8,-16.5,-17.7,-18.5,-23,-38,-45])(T)
gain=amp(target)/np.maximum(env,.18)
gain*=smooth(T,3,3.85)*(1-smooth(T,30.8,31.5))
def calibrate(a,b):
 q=abs((mix*gain[:,None])[round(a*R):round(b*R)])
 return db(q.max())
gain*=amp((-28-calibrate(3,5))*(1-smooth(T,5,8)))
gain*=amp(1.9*np.exp(-((T-24.435)/.108)**2))
gain*=amp((-8-calibrate(24.1,24.75))*smooth(T,22,24.25)*(1-smooth(T,24.66,25.55)))
# Let the paper breathe. The resolved chord blooms on the return to the swarm.
paper=smooth(T,17.80,18.08)
pickup=smooth(T,28.5,30.55)
target=PchipInterpolator([28.5,29.65,30.5,31.75,32.25,33.4,34.3,34.65,35.4,37,38.625,40.6,43],
 [-39,-33,-29,-23,-21,-17,-11,-9,-12,-13,-14,-28,-36])(np.clip(T,28.5,42.4))
for index,stem in enumerate(stems):
 bed=0
 if index==0:
  peaks=abs(stem).max(axis=1).reshape(-1,480).max(axis=1)
  bed=amp(-36)/np.maximum(.1,nd.gaussian_filter1d(nd.maximum_filter1d(peaks,35),12).repeat(480))
 stem*=((1-paper)*gain*amp(-2*talk)+paper*(1-pickup)*bed+pickup)[:,None]
mix=sum(stems)
peak=abs(mix).reshape(-1,480,2).max(axis=(1,2))
smoothed=nd.gaussian_filter1d(nd.maximum_filter1d(peak,28),9)
track=np.interp(T,np.arange(len(smoothed))*.01+.005,smoothed)
speech=nd.gaussian_filter1d(talk[::480],7).repeat(480)
control=amp(target-8*speech)/np.maximum(track,.012)
gain=1+smooth(T,28.5,28.59)*(control-1)
gain*=1-smooth(T,38.625,40.6)
gain*=amp(smooth(T,33.45,34.25)*(-8-db(abs((mix*gain[:,None])[round(34.25*R):]).max())))
N=round(R*42.375)
stems=[y[:N] for y in stems]
gain=gain[:N]
ref=ref[:N]
for name,y in zip(['low_bed','voices','high_shimmer'],stems):
 y[:]=np.rint(y*gain[:,None]*2**23)/2**23
 sf.write(name+'.wav',y,R,subtype='PCM_24')
mix=sum(stems)
sf.write('crescendo.wav',mix,R,subtype='PCM_24')
import tempfile,os
with tempfile.TemporaryDirectory() as tmp:
 picture=os.path.join(tmp,'picture.mp4')
 vf='trim=end_frame=1017,setpts=PTS-STARTPTS'
 sp.run(['ffmpeg','-v','error','-y','-ss','2','-i',reel,'-an','-vf',vf,'-r','24','-frames:v','1017','-c:v','libx264','-threads','6','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',picture],check=True)
 sp.run(['ffmpeg','-v','error','-y','-i',picture,'-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','Graph-Plateau.mp4'],input=(ref+mix).astype('<f4').tobytes(),check=True)
for label,y in [('master',mix),('preview',decode('Graph-Plateau.mp4')[:N])]:
 print(label,'peak',db(abs(y).max()),'time',np.argmax(abs(y))//2/R,'true peak',db(max(abs(s.resample_poly(c,4,1)).max() for c in y.T)))
