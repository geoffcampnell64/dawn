"""V11 approved motif bank. Use the exact WAV stem as a function name.
Example: LINE_linear_rise(duration=2.5, pitch_curve=[180,300,500])
No arguments reproduces each demo. Duration is the canvas in seconds.
Fixed gestures clip or pad. Line sweeps use the available duration.
density must be positive. It scales repeating events where supported.
Use default seed 11 to reproduce the approved tuning. Use numpy and scipy.
Pitch curves apply to graph lines and electrical contours. For electrical
lines the curve controls spectral emphasis, not the fundamental.
DEMOS lists the 36 requested WAV stems. ZIP() supplies the extra zigzag.
 All public renders return (samples,2) float32.
pitch_curve accepts a sequence of equally spaced Hz values or a callable of normalized time.
Each named demo is also a callable. render(...,mask=True) additionally returns cue occupancy.
"""
import numpy as np
SR=48000
def render(name,duration=None,density=1.,pitch_curve=None,seed=11,mask=False):
    """density scales event rate. Duration trims or extends the canvas. Fixed-count gestures retain count."""
    if density<=0 or (duration is not None and duration<1/SR): raise ValueError("Positive density and duration of at least one sample required")
    k=name.lower()
    family=k.split('_')[0]
    D=dict(block=3.7,node=6.5,grow=5.6,good=5.2,bad=6.4,server=5,elec=4,pluck=1.6,line=3.4,lines=4.5,clock=5,condense=3.7,chord=4,shield=1.5,slowdown=4,zip=.43)
    D.update(grow=4,good=3.2,bad=3.9,chord=.64,zip=.79)
    d=duration or dict(good_military=5.2,bad_deepening=4.95,good_computer=1.5,bad_computer=1.62,bad_military=1.62,pluck_many_balls=4,good_small=1.6,bad_small=1.6,block_small=1,block_big=1,block_biggest=1.3).get(k,D[family])
    n=round(SR*d); x=np.zeros((n,2)); occupied=np.zeros(n,bool)
    rng=np.random.default_rng(seed); u=rng.uniform
    peak=-20
    def add(s,y,p=0):
        i=round(s*SR); m=min(len(y),n-i)
        if m<=0:return
        x[i:i+m]+=y[:m,None]*np.sqrt([1-p,1+p])
        occupied[i:i+m]=True
    def hit(s,f,L,a=1,p=0,modes=((1,1,1),),attack=.003,bend=0):
        t=np.arange(round(SR*L))/SR
        v=t+bend*.012*(1-np.exp(-t/.012))
        if len(modes)==1 and family not in ('good','bad'):
            modes=((1,1,1),(1.997,.34,.51),(2.92,.17,.28),(4.17,.071,.16))
        y=sum(w*np.sin(2*np.pi*f*r*v)*np.exp(-5*t/(L*b)) for r,w,b in modes if r*f<3490)
        y*=np.sin(1.57079632679*np.minimum(1,t/attack))**2*np.sin(np.pi/2*np.clip((L-t)/(.18*L),0,1))**2
        add(s,a*y,p)
    def glide(s,L,start,end,a=1,p=0,power=1,attack=.035):
        t=np.arange(round(L*SR))/SR; z=t/L
        F=start*(end/start)**z if power==4 else start+(end-start)*z**power
        if pitch_curve is not None:
            F=pitch_curve(z) if callable(pitch_curve) else np.interp(z,np.linspace(0,1,len(pitch_curve)),pitch_curve)
        env=np.sin(np.pi/2*np.clip(np.minimum(t,L-t)/min(attack,L*.4),0,1))**2
        phase=2*np.pi*np.cumsum(F)/SR
        # Moving spectral envelope follows the contour. Roll upper harmonics out before 4 kHz.
        y=np.sin(phase)
        if family not in ('good','bad') and (family!='lines' or L>1):
            for r,w in [(2,.31),(3,.146),(4,.055)]:
                y+=w*np.clip((3600-r*F)/550,0,1)*(.67+.33*np.cos(z*np.pi*r))*np.sin(phase*r+.21*np.sin(9*z))
            y+=.14*np.sin(phase*1.002+z*.57)
        add(s,a*env*y,p)
    def block(s,j,a=1,p=0):
        f=[375,212,124][j]*u(.988,1.012)
        hit(s,f,[.103,.165,.26][j],a,p,((1,1,1),(2.72,.56,.52),(5.24,.38,.28),(7.66,.13,.21)),.00086,.018)
        hit(s+.0017,[162,115,81][j],.136+.07*j,a*[.52,.88,1.08][j],p,((1,1,1),(1.63,.44,.65),(2.2,.27,.4)),.002,.16)
        hit(s+.011+j*.003,f*1.04,.049,.27*a,p,((1,1,1),(2.71,.52,.71)),.001)
    def server(s,L):
        i=0
        while s<L-.11:
            f=[370,664,522,337,615,385,779][i%7]
            hit(s,f,u(.084,.168),u(.6,1),u(-.43,.43),attack=.006,bend=-.035)
            if i%5 in (1,4):hit(s+.066,f*.99,.071,.42,-.19,attack=.004)
            s+=u(.17,.37)/density/(.47+2.2*(s/L)**2 if 'fast' in k else 1)
            i+=1
    if family=='block':
        if 'fast' in k:
            times=np.r_[0,np.cumsum(1/np.linspace(2,30,19))]
            for i,s in enumerate(times):block(.09+s,0,.74-.016*i,u(-.15,.15))
            block(times[-1]+.46,1); peak=-17
        elif 'many' in k:
            for s in (.08+2.38*np.log1p(10*np.linspace(0,1,40))/np.log(11)):block(s,1,.24,u(-.35,.35))
            block(2.89,2);peak=-15
        else:block(.06,['small','big','biggest'].index(k.split('_')[1]))
    elif family=='node':
        peak=-24
        for j in range(5):
            start=1.5*j; span=min(1.5,d-start-.18)
            if span<=0:break
            rate=2.4 if 'sparse' in k else 57 if 'dense' in k else 4*2**j
            count=round(rate*span*density)
            for i in range(count):
                s=start+.035+span*(i+u(.1,.9))/count
                f=rng.choice([392,587,784,986,1175],p=[.19,.32,.25,.18,.06])*u(.996,1.004)
                L=rng.choice([.043,.071,.112,.135])
                t=np.arange(round(SR*L))/SR
                env=np.sin(np.pi*t/L)**2
                add(s,env*np.sin(2*np.pi*f*t)*u(.43,1)/np.sqrt(max(1,rate*.062)),u(-.64,.64))
    elif family=='grow':
        for i,f in enumerate([277,323,384,452,537]):
            hit(.05+.67*i,f,.52,1,0,((1,1,1),(2.001,.128,.67),(3,.033,.37)),.016)
            hit(.07+.67*i,1.003*f,.4,.18,.28,((1,1,1),(2,.05,.62)),.019)
        peak=-21
    elif k.endswith('_crystal'):
        # A cluster of tiny glass contacts yields to a clean ring.
        for j,f in enumerate([988,1175,1319] if family=='good' else [1109,988,831]):
            s=.08+j*(.695 if family=='good' else .92)
            for i,dt in enumerate([0,.003,.009,.014,.022,.034,.054,.077,.094]):
                hit(s+dt,f*u(.88,1.38),u(.024,.061),1.18*.89**i,u(-.36,.36),((1,1,1),(1.53,.58,.78),(2.21,.39,.46)),.0009,.04)
            hit(s,f,1.47,1,.12*(-1)**j,((1,1,1),(2.007,.048,.24),(2.47,.065,.105)),.002)
            hit(s+.002,f+1.24,1.14,.135,-.24,attack=.006)
        peak=-21
    elif family in ('good','bad') and k not in ('good_military','good_small'):
        g=family=='good'; v=k.split('_')[-1]
        strikes=[(.07,246.94),(.69,293.665),(1.42,329.63)] if g else [(.08,207.65),(.99,196),(2.07,164.81)]
        L=1.55
        if v=='deepening':strikes=[(.07,220),(.97,196),(2.01,164.81),(3.18,138.59)]
        if v in ('computer','military'):
            strikes=[(.05,293.66),(.59,329.63)] if g else [(.06,196),(.76,164.81)]
            L=.73
        for i,(s,f) in enumerate(strikes):
            sc,br,att={'crystal':(2.55,.37,.002),'bio':(.88,.095,.022),'military':(.81,.24,.004)}.get(v,(1,.19,.011))
            f*=sc
            hit(s,f,L,.84,.06,((1,1,1),(2.002,br,.62),(2.71,.36*br,.37),(4.12,.21*br,.22)),att,.006)
            if v=='crystal':
                hit(s+.005,f+2.15,1.23,.49,-.21,((1,1,1),(2.47,.31,.38),(3.34,.21,.14)),.002)
            else:
                hit(s+.028,f*(1.5 if g else 1.1892),L*.76,.24 if g else .13,-.25,attack=.027)
                hit(s+.009,f*.5,L*.73,.27,.06,attack=.023)
            if v=='computer':
                for j in range(2):hit(s+.085+.076*j,f*(2.24+j*.76),.094,.26,.27*(-1)**j,attack=.006)
            if v=='military':hit(s+.015,1.48*f,.16,.44,.12,((1,1,1),(2.73,.45,.33)),.002)
        peak=-23 if v in ('bio','crystal','deepening') else -22
    elif family in ('good','bad'):
        good=family=='good'; v=k.split('_')[-1]
        # A suspended chord opens into a major sixth. The darker vessel splits into adjacent modes.
        strikes=[(.09,196),(.84,293.665),(1.78,261.626)] if good else [(.085,110),(1.76,103.826),(3.84,82.407)]
        if v=='deepening':strikes=[(.08,130.813),(1.17,110),(2.51,87.307),(4.22,65.406)]
        if v=='small':strikes=[(.06,294),(.426,261.626)] if good else [(.07,123),(.44,98)]
        scale,life,bright,attack={'crystal':(1.49,2.59,1.36,.0023),'bio':(.89,2.35,.55,.013),'military':(.79,1.35,.98,.002),'small':(1,.99,.73,.004)}.get(v,(1,2.96,1,.004))
        for i,(s,f) in enumerate(strikes):
            f*=scale; L=min(life,d-s-.052)
            final=i==len(strikes)-1
            if good:
                # Felt contact, bowl, then a slightly delayed sympathetic ring.
                hit(s,f,L,.85,-.13,((1,1,1),(2.002,.48*bright,.76),(3.006,.245*bright,.52),(4.06,.135*bright,.24),(5.46,.084*bright,.14),(6.78,.042,.08)),attack,.038)
                hit(s+.011,f*2.009,L*.82,.225,.42,attack=.024)
                hit(s+.001,f*.5,L*.8,.88 if final else .51,0,((1,1,1),(3,.32,.67)),.013,.068)
                for j,r in enumerate([1.25,1.5,2.25] if final else [1.5,2.25]):
                    hit(s+.035+.021*j,r*f,L*.85,[.5,.37,.174][j],[-.42,.4,.13][j],((1,1,1),(2.003,.17,.43)),.051,.006)
            else:
                hit(s,f,L,1,0,((1,1,1),(2.013,.75,.96),(2.675,.52*bright,.56),(3.91,.43*bright,.42),(5.23,.34*bright,.27),(7.67,.21,.16),(10.27,.13,.09),(13.7,.08,.07)),attack,.185)
                hit(s+.013,2.013*f+4.3+i*.91,L*.89,.50,.29,((1,1,1),(1.98,.4,.57)),.025)
                hit(s+.048,f*1.1892,L*.86,.57,-.36,((1,1,1),(2.017,.54,.56),(3.48,.29,.32)),.056)
                hit(s+.022,f*.716,L*.8,.68,.06,((1,1,1),(2,.42,.53),(3,.26,.33)),.011,.2)
                glide(s+.006,.37,f*2.86,f*1.91,.17,-.21,.43,.14)
            if v=='military':
                for offset in (0,.038):hit(s+offset,f*1.49,.28,.81,0,((1,1,1),(2.7,.66,.51),(5.35,.37,.21)),.0014,.13)
            if v=='computer':
                for j,r in enumerate([2.24,3,2.24,4]):
                    hit(s+.14+j*.089,r*f,.124,.57,(-1)**j*.32,((1,1,1),(2,.23,.36)),.004,.07)
            if v=='bio':hit(s+.165,f*.75,.46,.63,.21,attack=.03,bend=.16)
            if v=='crystal':hit(s+.043,3.001*f,L*.82,.36,-.26,((1,1,1),(1.998,.29,.36)),.003)
        peak=-17 if good else -16
    elif family=='server':server(.08,d);peak=-24
    elif k.startswith('elec_line'):
        # AC-shaped discharges, restarted every half-cycle. The rising resonance rides above a fixed mains rate.
        L=d-.09;t=np.arange(round(SR*L))/SR;z=t/L
        r=np.expm1(5.4*z)/np.expm1(5.4) if 'expo' in k else z
        f=355+1430*r
        if pitch_curve is not None:f=pitch_curve(z) if callable(pitch_curve) else np.interp(z,np.linspace(0,1,len(pitch_curve)),pitch_curve)
        env=np.sin(np.pi/2*np.clip(np.minimum(t,L-t)/.032,0,1))**2
        phase=2*np.pi*np.cumsum(f)/SR
        ac=2*np.pi*60*t
        ac=120*t
        phase=ac+.021*np.sin(53*t)+.019*np.sin(143*t)+.017*np.sin(87*t)
        y=np.zeros_like(t)
        for j in range(1,24):
            amp=np.exp(-.5*((j*120-f)/420)**2)
            y+=(amp+.52/j)*np.sin(2*np.pi*j*phase+.22*j*np.sin(2*np.pi*60*t))
        y=.59*np.tanh(y*1.45)+.19*np.sin(np.pi*ac)+.13*np.sin(2*np.pi*ac)
        v=np.sin(113*t)+np.sin(65*t)+np.sin(173*t)+.48*np.sin(327*t)
        y*=.79+.16*np.tanh(2*v)
        for i in range(int(120*L)-2):
            s=i/120+.0008*np.sin(i*1.37)
            j=int(s*SR)
            a=.35+max(0,v[j])**2*.22
            fr=800+.68*f[j]+300*np.sin(i*2.31)
            hit(.045+s,fr,.013,a*1.1*env[j],.18*np.sin(i),((1,1,1),(1.44,.73,.68),(1.89,.5,.49)),.00073,.23)
        from scipy.signal import butter,sosfilt
        add(.045,env*sosfilt(butter(8,2900,fs=SR,output='sos'),y))
        peak=-23
    elif family=='elec':
        # Gated 60/120 Hz current with phase-locked harmonics and resonant microcontacts.
        L=d-.09;t=np.arange(round(SR*L))/SR;z=t/L
        rise=np.expm1(5*z)/np.expm1(5) if 'expo' in k else z
        f=120+240*rise if 'line' in k else np.full_like(t,120.)
        if pitch_curve is not None:f=pitch_curve(z) if callable(pitch_curve) else np.interp(z,np.linspace(0,1,len(pitch_curve)),pitch_curve)
        ph=np.cumsum(f)*2*np.pi/SR
        s=.012
        while s<L-.05:
            length=u(.18,.41) if 'line' not in k else u(.115,.24)
            a=round(s*SR);b=min(len(t),a+round(length*SR))
            v=t[a:b]-t[a];p=ph[a:b]
            env=np.sin(np.pi/2*np.clip(np.minimum(v,t[b-1]-t[a:b])/.006,0,1))**2
            flow=.74+.14*np.sin(2*np.pi*27*v)+.12*np.sin(2*np.pi*47*v)
            y=.42*np.sin(.5*p)+sum(w*np.sin(j*p+.18*np.sin(2*np.pi*34*v)) for j,w in [(1,.88),(2,.55),(3,.42),(4,.37),(5,.28),(6,.21),(7,.15),(8,.09)])
            add(s,env*y*flow,.25*np.sin(s*4))
            for dt in [0,.006,.017,.038,length*.75]:
                hit(s+dt,u(690,1220),.014,u(.7,1.5),u(-.41,.41),((1,1,1),(1.71,.74,.69),(2.62,.4,.56)),.00065,.16)
            s+=(length+(u(.09,.22) if 'line' not in k else u(.002,.013)))/density
        peak=-23
    elif family in ('line','lines'):
        # A moving cascade of damped string and wooden body modes, with no sustained oscillator.
        L=max(.01,d-.23)
        def contour(z):
            if pitch_curve is not None:return pitch_curve(z) if callable(pitch_curve) else np.interp(z,np.linspace(0,1,len(pitch_curve)),pitch_curve)
            if 'expo' in k:return 172+642*np.expm1(5.9*z)/np.expm1(5.9)
            return 174+356*(1-z if 'fall' in k else z)
        def tine(s,f,a,p):
            hit(s,f,.193,a,p,((1,1,1),(2.006,.51,.71),(3.023,.32,.46),(4.06,.16,.35),(5.11,.093,.26)),.0025,.048)
            hit(s+.003,f*.751,.093,.54*a,-p*.4,((1,1,1),(2.72,.58,.47),(5.25,.18,.27)),.002,.075)
        s=0;i=0
        while s<L:
            z=s/L;f=contour(z)
            tine(.037+s,f,[1,.49,.73,.58,.86,.52][i%6],.18*np.sin(11*z))
            s+=u(.91,1.09)/(density*(19+('expo' in k)*33*z**4));i+=1
        if family=='lines':
            for j in range(1,12):
                for i in range(2**j):
                    z=.15+.84*(j-1+u(0,1))/11
                    side=(-1)**i
                    f=contour(z)*([.75,1.5][i%2] if j<5 else rng.choice([.75,1,1.25,1.5]))*u(.995,1.005)
                    hit(.04+L*z,f,.137,1.12*2**(-.49*j),side*(.32+.04*j),((1,1,1),(2.006,.51,.71),(3.023,.32,.46)),.0025,.048)
        peak=-21
    elif k=='pluck_many_balls':
        # Distribute 10,000 soft arrivals across overlapping resonances of one glass surface.
        for i in range(10000):
            s=.045+.038*(i//100)+u(0,.013)
            f=rng.choice([349.23,523.25,698.46,880])*u(.998,1.002)
            hit(s,f,.066,(.38+.62*np.sin(np.pi*s/4)**2)*u(.45,1),u(-.46,.46),((1,1,1),(2,.145,.48)),.003)
        peak=-24
    elif family=='pluck':
        f,L,a={'pluck':(493.88,.29,.003),'pluck_medical':(392,.36,.008),'pluck_bad':(246.94,.4,.004)}[k]
        for i in range(3):
            hit(.06+.49*i,f,L,1,0,((1,1,1),(2,.22,.56),(3,.072,.31),(1.5,.116,.72)),a,.145 if k!='pluck_bad' else .047)
        peak=-21
    elif family=='clock':
        s=.065;i=0
        while s<d-.09:
            hit(s,[743,568][i%2],.061,1,0,((1,1,1),(1.73,.56,.52),(.5,.63,.88),(3.17,.37,.41),(4.45,.19,.26)),.0009)
            s+=.69*np.exp(-.63*s)/density;i+=1
    elif family=='condense':
        for j in range(6):
            for i in range(2**(5-j)):
                f=rng.choice([130.81,196,261.63,329.63,392,523.25][:6-j])
                hit(.07+j*.45+u(0,.23)*(5-j)/5,f,.76,.66/2**(.4*(5-j)),u(-.14,.14)*(5-j),attack=.014)
        for f,a in [(130.81,1),(196,.59),(261.63,.64),(329.63,.41)]:hit(2.72,f,.9,a,attack=.018)
    elif family=='chord':
        for j,f in enumerate([164.81,247,329.63,415.3,493.88]):
            hit(.023+.004*j,f,.57,1/(1+.36*j),.12*(-1)**j,((1,1,1),(2,.09,.54)),.009)
        peak=-21
    elif family=='shield':
        # One blunt impact on a curved plate, with short edge chatter and a damped rim.
        hit(.071,97,.42,1.49,0,((1,1,1),(1.67,.84,.63),(2.61,.55,.46),(4.14,.47,.29)),.0018,.26)
        for f,a,L in [(253,.68,.71),(394,.59,.81),(578,.61,.64),(891,.56,.47),(1191,.41,.31),(1673,.35,.25),(2291,.29,.17),(3089,.19,.105)]:
            hit(.072,f,L,a,-.17,((1,1,1),(1.008,.61,.82)),.00087,.028)
            hit(.075,f*1.037,L*.76,a*.67,.29,((1,1,1),(1.011,.41,.69)),.001,.009)
        for t,a in [(.07,1.2),(.087,.62),(.119,.31),(.166,.13)]:
            hit(t,683,.078,a,.08,((1,1,1),(1.83,.83,.64),(2.66,.71,.48),(4.23,.51,.33)),.00072,.074)
        peak=-17
    elif family=='slowdown':
        t=np.arange(round((d-.1)*SR))/SR;z=t/(d-.1)
        ph=2*np.pi*np.cumsum(67+131*(1-z)**1.9)/SR
        env=np.sin(np.pi*z)**.85*(.82+.18*np.cos(2*np.pi*(8*t-3.8*t*z)))
        add(.05,env*(np.sin(ph)+.48*np.sin(2*ph)+.19*np.sin(3*ph)+.09*np.sin(4*ph)),0)
        peak=-24
    elif family=='zip':
        for i in range(40):
            z=i/39; f=(335+565*z)*(1+.046*(-1)**i)
            hit(.022+z*(d-.108),f,.073,.86+.14*(-1)**i,.32*(2*z-1),((1,1,1),(2,.27,.57),(3,.094,.31)),.0018,.14)
        peak=-21
    else:raise KeyError(k)
    m=min(720,n//2);x[-m:]*=np.linspace(1,0,m)[:,None]**2
    x=(x*10**(peak/20)/max(1e-12,np.max(abs(x)))).astype('float32')
    return (x,occupied) if mask else x
DEMOS = ['BLOCK_small_slow_to_fast', 'BLOCK_big_many', 'NODE_sparse', 'NODE_dense', 'NODE_accelerating', 'GROW_steps', 'GOOD_series', 'BAD_series', 'BAD_deepening', 'GOOD_crystal', 'BAD_crystal', 'GOOD_bio', 'BAD_bio', 'GOOD_computer', 'BAD_computer', 'GOOD_military', 'BAD_military', 'GOOD_small', 'SERVER_steady', 'SERVER_slow_to_fast', 'ELEC_pulses', 'ELEC_line_linear_rise', 'ELEC_line_exponential_rise', 'PLUCK', 'PLUCK_medical', 'PLUCK_bad', 'PLUCK_many_balls', 'LINE_linear_rise', 'LINE_exponential_whoop', 'LINE_falling', 'LINES_branching', 'CLOCK_speeding_up', 'CONDENSE', 'CHORD_done', 'SHIELD_chink', 'SLOWDOWN_wah']
def BLOCK_small_slow_to_fast(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BLOCK_small_slow_to_fast",duration,density,pitch_curve,seed)
def BLOCK_big_many(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BLOCK_big_many",duration,density,pitch_curve,seed)
def NODE_sparse(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("NODE_sparse",duration,density,pitch_curve,seed)
def NODE_dense(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("NODE_dense",duration,density,pitch_curve,seed)
def NODE_accelerating(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("NODE_accelerating",duration,density,pitch_curve,seed)
def GROW_steps(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GROW_steps",duration,density,pitch_curve,seed)
def GOOD_series(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_series",duration,density,pitch_curve,seed)
def BAD_series(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_series",duration,density,pitch_curve,seed)
def BAD_deepening(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_deepening",duration,density,pitch_curve,seed)
def GOOD_crystal(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_crystal",duration,density,pitch_curve,seed)
def BAD_crystal(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_crystal",duration,density,pitch_curve,seed)
def GOOD_bio(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_bio",duration,density,pitch_curve,seed)
def BAD_bio(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_bio",duration,density,pitch_curve,seed)
def GOOD_computer(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_computer",duration,density,pitch_curve,seed)
def BAD_computer(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_computer",duration,density,pitch_curve,seed)
def GOOD_military(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_military",duration,density,pitch_curve,seed)
def BAD_military(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_military",duration,density,pitch_curve,seed)
def GOOD_small(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("GOOD_small",duration,density,pitch_curve,seed)
def SERVER_steady(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("SERVER_steady",duration,density,pitch_curve,seed)
def SERVER_slow_to_fast(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("SERVER_slow_to_fast",duration,density,pitch_curve,seed)
def ELEC_pulses(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("ELEC_pulses",duration,density,pitch_curve,seed)
def ELEC_line_linear_rise(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("ELEC_line_linear_rise",duration,density,pitch_curve,seed)
def ELEC_line_exponential_rise(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("ELEC_line_exponential_rise",duration,density,pitch_curve,seed)
def PLUCK(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("PLUCK",duration,density,pitch_curve,seed)
def PLUCK_medical(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("PLUCK_medical",duration,density,pitch_curve,seed)
def PLUCK_bad(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("PLUCK_bad",duration,density,pitch_curve,seed)
def PLUCK_many_balls(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("PLUCK_many_balls",duration,density,pitch_curve,seed)
def LINE_linear_rise(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("LINE_linear_rise",duration,density,pitch_curve,seed)
def LINE_exponential_whoop(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("LINE_exponential_whoop",duration,density,pitch_curve,seed)
def LINE_falling(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("LINE_falling",duration,density,pitch_curve,seed)
def LINES_branching(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("LINES_branching",duration,density,pitch_curve,seed)
def CLOCK_speeding_up(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("CLOCK_speeding_up",duration,density,pitch_curve,seed)
def CONDENSE(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("CONDENSE",duration,density,pitch_curve,seed)
def CHORD_done(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("CHORD_done",duration,density,pitch_curve,seed)
def SHIELD_chink(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("SHIELD_chink",duration,density,pitch_curve,seed)
def SLOWDOWN_wah(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("SLOWDOWN_wah",duration,density,pitch_curve,seed)
def BLOCK_small(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BLOCK_small",duration,density,pitch_curve,seed)
def BLOCK_big(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BLOCK_big",duration,density,pitch_curve,seed)
def BLOCK_biggest(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BLOCK_biggest",duration,density,pitch_curve,seed)
def BAD_small(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("BAD_small",duration,density,pitch_curve,seed)
def ZIP(duration=None,density=1.,pitch_curve=None,seed=11):
    return render("ZIP",duration,density,pitch_curve,seed)
