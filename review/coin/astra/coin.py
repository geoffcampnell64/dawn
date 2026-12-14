"""Run python coin.py input.mp4 in an output directory. Needs numpy scipy soundfile ffmpeg ffprobe."""
import numpy as np, scipy.signal as s, soundfile as sf, subprocess as sp, sys,csv
R=48000
video=sys.argv[1]
N=round(R*float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',video])))
ix=lambda t:round(t*R)
T=np.arange(N)/R
g=np.random.default_rng(7631)
u=g.uniform
def amp(d):return 10**(d/20)
def db(x):return 20*np.log10(np.maximum(1e-12,x))
def pk(x):return np.max(abs(x))
def rms(x):return np.sqrt(np.mean(x*x))
def band(x,l,h):return s.sosfilt(s.butter(3,[l,h],fs=R,btype='bandpass',output='sos'),x)
def noise(n,l,h):
 x=band(g.normal(size=n),l,h)
 return x/rms(x)
def curve(points):return np.interp(T,*zip(*points))
def gate(a,b):return .5-.5*np.cos(np.pi*np.clip((T-a)/(b-a),0,1))
fade=1-gate(12.395,12.4)
pan=np.array([np.tan(3*np.pi/16),1])
A=np.zeros(N)
B=np.zeros(N)
events=[]
def place(track,t,kind,x,level):
 k=ix(t)
 x=x[:N-k]*(amp(level)/pk(x))
 track[k:k+len(x)]+=x
 events.append((k/R,kind,db(pk(x*fade[k:k+len(x)])),'isolated peak'))
def hit(v,damp=1):
 # Asymmetric force with a steep initial microcontact, plus wood grain crushing.
 hard=(v/.65)**.36
 t=np.arange(ix(.77 if v>.2 else .32 if v>.05 else .115))/R
 w=u(.84,1.15)*(.00091-.00069*hard)
 q=np.minimum(1,t[:ix(.0013)]/w)
 p=np.sin(np.pi*q)**1.55*(1.5-q)
 p/=sum(p)
 p[1]+=.33+.36*hard
 p[2]+=.13
 p[3:9]+=g.normal(0,.018,6)
 x=np.zeros(len(t))
 for f,a,rt in [(174,.32,.077),(289,.48,.056),(441,.41,.051),(578,.28,.044),(834,.25,.033),(1227,.27,.027),(1773,.22,.038),(2311,.18,.035),(3198,.21,.032),(4420,.17,.021),(5886,.14,.018),(7260,.10,.014),(8937,.07,.012),(10486,.17,.53),(10549,.096,.40),(13721,.039,.29),(17921,.067,.35),(18115,.038,.31)]:
  metal=f>9000
  duration=rt*u(.82,1.15)*(damp if metal else 1)
  a*=(2.15 if metal else 1.65 if f>1700 else 1)*u(.57,1.25)*(hard**.85 if f<620 else 1)
  freq=f*(1+g.normal(0,.00036 if metal else .005))
  m=t[:ix(duration*1.25)]
  x[:len(m)]+=a*np.exp(-6.91*m/duration)*np.sin(2*np.pi*freq*m)
 x=s.lfilter(p,[1],x)
 m=t[:ix(.04)]
 x[:len(m)]+=(.48*noise(len(m),1200,8200)*np.exp(-m/u(.0006,.0018))+.16*noise(len(m),480,3900)*np.exp(-m/.004))*np.minimum(1,m/.00008)
 x[-240:]*=np.linspace(1,0,240)
 return s.sosfilt(s.butter(8,19200,fs=R,output='sos'),x)
for t,v,d in [(.888,.65,-6),(1.310,.3,-14),(1.529,.24,-20)]:
 place(A,t,'strike' if t<1 else 'hop',hit(v),d)
ticks=[(1575,2),(1689,11),(1837,12),(1974,15),(2099,16),(2226,16),(2401,13),(2491,9),(2577,10),(2679,12),(2814,11),(2949,11),(3073,16),(3223,15),(3361,15),(3467,16),(3533,12),(3624,15),(3711,16),(3760,6),(3808,10),(3853,7),(3894,8),(3932,4),(3984,13)]
for ms,v in ticks:place(A,ms/1000,'rim tick',hit(v/100,u(.41,.65)),-18+db(v/16))
swings=[(7.43,16),(7.81,18),(8.02,17),(8.26,21),(8.53,20),(8.86,26),(9.31,25),(9.98,35),(10.85,38),(11.83,50)]
rock=np.zeros(N)
for j,(t,deg) in enumerate(swings):
 prev=swings[j-1][0] if j else 7.
 nxt=swings[j+1][0] if j<9 else 12.97
 phase=(T-t)/np.where(T<t,t-prev,nxt-t)
 rock+=np.cos(np.pi*np.clip(phase,-.5,.5))**2*(.34+.66*deg/50)
# Estimated successive edge-on views, in source frames. Smooth projection jitter.
from scipy.interpolate import PchipInterpolator
frames=np.array([96.8,98.9,101,103,105.3,107.4,109.5,111.7,114,116.2,118.3,120.4,122.5,124.6,126.8,129,131.1,133.3,135.6,138,140.3,142.8,145.3,148,150.8,154,157,160,163,166,169.3,172.8,176.4,180.1,184,188.1,192.5,197.1,202,207,212.6,219.6,228,237,249.4,258.8,273,280,295,308])
phase=PchipInterpolator(frames/24,np.arange(len(frames)))(np.clip(T,4.04,12.6))
speed=np.clip(np.gradient(phase)*R/2,.75,6)
speed=s.savgol_filter(speed[::480],43,2)
speed=np.interp(T,T[::480],speed)
# The axis sweeps faster than the rim actually rolls. Allow for pivot and slip.
fast=np.clip((speed-.75)/5,0,1)
pulse=(.5+.5*np.cos(2*np.pi*(phase-.05)))**2
pulse2=(.5+.5*np.cos(np.pi*(phase+.23)))**2
pulse*=1-gate(7.15,8.3)
load=.18+.66*pulse+.18*pulse2*(1-gate(7,9))+.98*rock**1.3
level=curve([(3.78,-49),(4,-44),(4.22,-34),(4.83,-33),(5.35,-35),(6,-38),(6.65,-39),(7.15,-43),(8,-44),(9.1,-45),(10,-46),(11.8,-47),(12.4,-48)])
def micro(t,kind,lev):
 i=ix(t)
 # Very short, independently excited contact. Wood dominates the sustained motion.
 m=np.arange(ix(.046))/R
 y=np.zeros_like(m)
 for f,w,rt in [(374,.46,.034),(443,.53,.043),(663,.36,.029),(799,.83,.042),(1006,.56,.031),(1151,.39,.039),(1619,.54,.028),(2320,.21,.019),(3220,.17,.015),(10480,.027,.036)]:
  y+=u(.46,1.38)*w*np.sin(2*np.pi*f*u(.994,1.006)*m)*np.exp(-6.91*m/(rt*u(.82,1.24)))
 y+=noise(len(m),750,6200)*np.exp(-m/.0012)*.44
 y*=np.clip(m/u(.00009,.00038),0,1)
 y[-180:]*=np.linspace(1,0,180)
 place(B if kind=='chatter' else A,t,kind,y,lev)
t=4.004
while t<7:
 i=ix(t)
 micro(t,'chatter',level[i]+6+db(load[i]+.15)+u(-4,3))
 t+=u(.53,1.47)/(101+26*fast[i])
t=7.001
while t<12.39:
 i=ix(t)
 micro(t,'rolling tick',level[i]+1+db(.42+load[i])+u(-5,3))
 t+=u(.36,1.64)/(15+17*fast[i])

# Continuous friction from pressure on wood. Both textures use one load curve.
friction=noise(N,230,980)*.62+noise(N,900,3100)*.19+noise(N,140,435)*.48
for f,q,a in [(295,6,.36),(443,9,.45),(799,9,.39),(1160,12,.21)]:
 z=s.lfilter(*s.iirpeak(f,q,R),g.normal(size=N))
 friction+=a*z/rms(z)
friction*=np.clip(1+.15*noise(N,8,33)+.12*noise(N,52,104),.38,1.7)
# Estimated relief movement and earlier slip-adjusted ridge rate.
frames=[181,191,199,204,210,216,223,228,233,237,244,249,255,258,266,273,277,280,287,295,298]
travel=[0,43,87,109,131,160,185,204,254,309,347,378,433,472,546,561,582,610,663,689,695]
reeds=112
passes=PchipInterpolator(np.array(frames)/24,np.array(travel)*reeds/360)(np.clip(T,181/24,298/24))

start=ix(181/24)
early=curve([(0,215),(1.5,213),(3,175),(4,181),(4.6,162),(5.5,138),(6.5,91),(7,65),(181/24,33)])
early*=1+.09*np.sin(phase*np.pi)
passes[:start]=-np.cumsum(early[:start][::-1])[::-1]/R
# Brief floor contact at each hop. Let the wood ring out naturally.
touch=np.zeros(N)
for t,k,d,_ in events.copy():
 i=ix(t)
 width=.008 if t<1.55 else .006+.008*gate(2,4)[i]
 m=np.arange(ix(width))/R
 touch[i:i+len(m)]=amp(d-18)*np.sin(np.pi*m/width)**1.4
touch+=gate(3.985,4.13)
pressure=(.34+.70*pulse+.14*pulse2*(1-gate(7,9))+.94*rock**1.25)
friction*=touch*pressure
ridge=np.zeros(N)
wear=g.uniform(.57,1.19,reeds)
spacing=g.uniform(-.155,.155,reeds)
for j in range(int(passes[ix(.88)]),int(passes[-1])+1):
 i=np.searchsorted(passes,j+spacing[j%reeds])
 if i>=ix(12.40) or touch[i]==0:continue
 rate=(passes[i+24]-passes[i-24])*1000
 load=pressure[i]
 w=u(.00027,.00067)*(1.18-.28*min(rate/90,1))
 m=np.arange(ix(.046))/R
 force=np.sin(np.pi*np.clip(m[:70]/w,0,1))**2
 force/=sum(force)
 force[2]+=u(.074,.154)
 y=np.zeros_like(m)
 for f,a,rt in [(184,.17,.048),(286,.35,.040),(437,.49,.032),(584,.32,.028),(796,.58,.024),(1009,.41,.018),(1155,.34,.019),(1623,.39,.015),(2350,.26,.012),(3320,.22,.009),(10486,.12,.015)]:
  y+=a*u(.38,1.40)*np.sin(2*np.pi*f*u(.994,1.006)*m)*np.exp(-6.91*m/(rt*u(.85,1.16)))
 y=s.lfilter(force,[1],y)
 # A quieter second pressure peak as a ridge unloads.
 lag=ix(u(.0009,.0038))
 y[lag:]+=u(.14,.54)*y[:-lag].copy()
 y[-96:]*=np.linspace(1,0,96)
 strength=wear[j%reeds]*u(.58,1.31)*(.32+.68*load**1.19)*min(1.15,(rate/55)**.22)
 place(ridge,i/R,'reed',y,db(strength*touch[i]))

# Match both layer energies in consecutive 200 ms blocks. Smooth gain
# interpolation avoids steps while preserving fine variations within each block.
# Concentrate soft rubbing around the pressure impulse of each tooth.
from scipy.ndimage import uniform_filter1d
env=np.sqrt(np.maximum(0,uniform_filter1d(ridge**2,ix(.004))))
avg=np.sqrt(np.maximum(0,uniform_filter1d(ridge**2,ix(.080))))
friction*=.26+.74*np.minimum(env/(avg+1e-8),2.5)
friction=s.sosfilt(s.butter(2,980,fs=R,output='sos'),friction)
edges=np.arange(ix(4),ix(12.4)+1,ix(.2))
centers=(edges[1:]+edges[:-1])//2
target=curve([(4,-42),(4.24,-36.3),(4.9,-36),(5.8,-39),(6.7,-43),(7.2,-46.5),(8,-47),(9,-48),(11,-49),(12.4,-51)])
desired=amp(target)*(1+9.1*rock**1.6)
def powers(x):
 return np.sqrt(np.mean(x[edges[0]:edges[-1]].reshape(-1,ix(.2))**2,axis=1))
goal=powers(desired)/np.sqrt(2)
def balance(x):
 gain=np.ones(N)
 for j in range(12):
  delta=np.log(goal/np.maximum(1e-10,powers(x*gain)))
  gain*=np.exp(np.interp(np.arange(N),centers,delta))
 # Match each early touch separately, including its own decay.
 for t,k,d,_ in events:
  if k not in ('strike','hop','rim tick'):continue
  a=ix(t); b=min(a+ix(.016),ix(4))
  gain[a:b]=amp(d-25)/max(1e-10,rms(x[a:b]))
  if b==ix(4): continue
  gain[b:b+ix(.011)]=gain[b-1]*np.cos(np.linspace(0,np.pi/2,ix(.011)))**2+gain[b:b+ix(.011)]*np.sin(np.linspace(0,np.pi/2,ix(.011)))**2
 return gain
rg=balance(ridge)*np.sqrt(.6)
fg=balance(friction)*np.sqrt(1.4)
ridge*=rg
friction*=fg
print('balance max error dB',max(abs(db(powers(ridge)/powers(friction)*np.sqrt(7/3)))))
events[:]=[(t,k,d+db(rg[ix(t)]) if k=='reed' else d,'peak estimate' if k=='reed' else m) for t,k,d,m in events]

roll=ridge+friction
# A final light surface contact
m=np.arange(125)/R
tip=(noise(len(m),4600,14200)+np.sin(2*np.pi*10486*m))*np.exp(-m/.00042)
tip*=np.sin(np.pi*np.minimum(m/.00015,1)/2)*np.linspace(1,0,len(m))
place(A,12.394,'rim grain',tip,-46)
B+=roll
# Short wall and surface reflections only.
room=np.zeros((N,2))
for delay,d,side in [(.0032,-25,1),(.0085,-29,-1),(.0143,-33,1),(.018,-36,-1)]:
 for c in range(2):
  k=ix(delay+.00017*side*c)
  path=side*amp(d)*band((A+B)[:-k],125,6900)*(1+.08*side*(2*c-1))
  room[k:,c]+=path
 events.append((k/R+.888,'early reflection path',db(pk(path)),'continuous send peak right'))
master=amp(-6)/pk(((A+B)[:,None]*pan+room)[:ix(1.25)])
events[:]=[(t,k,d+db(master),m) for t,k,d,m in events]
for name,x in [('ridges',ridge),('friction',friction)]:
 sf.write(name+'.wav',np.rint(master*x[:,None]*pan*fade[:,None]*2**23)/2**23,R,subtype='PCM_24')
stems=[]
for name,x in [('impacts',A[:,None]*pan),('rolling',B[:,None]*pan),('room',room)]:
 x=np.rint(master*x*fade[:,None]*2**23)/2**23
 stems.append(x)
 sf.write('stem_'+name+'.wav',x,R,subtype='PCM_24')
mix=sum(stems)
sf.write('coin_track.wav',mix,R,subtype='PCM_24')
for t,label in [(.888,'surface textures begin')]+[(a,'swing %d deg'%b) for a,b in swings]+[(12.395,'cut fade')]:
 i=ix(t)
 events.append((t,label,db(rms((master*roll*fade)[i-2400:i+2400])),'rolling 100 ms RMS right'))
with open('cue_sheet.csv','w',newline='') as f:
 w=csv.writer(f)
 w.writerow(['time_s','type','level_dBFS','measure'])
 for t,k,d,m in sorted(events):w.writerow([f'{t:.6f}',k,round(d,2),m])
sp.run(['ffmpeg','-loglevel','error','-y','-i',video,'-i','coin_track.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','Coin-70-30.mp4'],check=True)
aac=np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-i','Coin-70-30.mp4','-f','f32le','-']),'<f4').reshape(-1,2)
for x in (mix,aac):
 print('peak, 4x TP, tail peak, last nonzero',db(pk(x)),db(pk(s.resample_poly(x,4,1,axis=0))),pk(x[ix(12.405):]),np.nonzero(x[:,1])[0][-1]/R)
 for a,b in [(4,7),(7,12.4)]:
  print(a,'RMS',db(rms(x[ix(a):ix(b)])),np.round([db(rms(x[ix(t):ix(t+.2)])) for t in np.arange(a,b-.19,.2)],1))
 print('peaks',[(t,round(t+np.argmax(abs(x[ix(t):ix(t+.01),1]))/R,5)) for t in [.888,1.31,1.529]+[a/1000 for a,b in ticks[-9:]]])
