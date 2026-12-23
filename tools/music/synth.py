# Small orchestra in numpy: every sound is made from sine waves and noise, nothing is sampled or copied.
import numpy as np
from scipy.signal import butter,sosfilt
SR=48000
rng=np.random.default_rng(7)
def T(d):return np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,min(hi,SR/2-500),'low',fs=SR,output='sos'),x)
    return x
def partials(f,dur,parts):
    t=T(dur);y=np.zeros_like(t)
    for r,a,d in parts:
        if f*r<SR*.42:y+=a*np.sin(2*np.pi*f*r*t+rng.uniform(0,6.28)*0)*np.exp(-t*d)
    return y
def fade(y,a=.002,r=.03):
    n=max(1,int(a*SR));m=max(1,int(r*SR));y=y.copy();y[:n]*=np.linspace(0,1,n);y[-m:]*=np.linspace(1,0,m);return y
def string_pluck(f,d,pos=.2,bright=1.,ring=1.):
    dur=min(3.6,.5+d+1.6*ring);k=np.arange(1,15);dec=(.9+f/700)/ring
    return fade(partials(f,dur,[(n*np.sqrt(1+.00012*n*n),np.sin(np.pi*n*pos)/n**(1.05+.35/bright),dec*(1+.42*n/bright)) for n in k]),.0015,.2)
def harp(f,d):return string_pluck(f,d,.3,.9,1.5)*1.1
def uke(f,d):return string_pluck(f,d*.6,.17,1.25,.55)
def guitar(f,d):return string_pluck(f,d,.22,1.1,.9)
def pizz(f,d):return string_pluck(f,.1,.36,.7,.22)*1.5
def koto(f,d):
    y=string_pluck(f,d,.1,1.7,.9);return y
def marimba(f,d):return fade(partials(f,1.3,[(1,1,4.5+f/300),(3.93,.33,14),(9.4,.10,32)])+0,.0015,.2)
def kalimba(f,d):return fade(partials(f,1.9,[(1,1,2.6),(2.01,.10,6),(5.6,.16,14),(6.3,.05,20)]),.0015,.3)
def bell(f,d):return fade(partials(f,2.8,[(1,1,1.6),(2.0,.38,2.4),(3.01,.20,3.6),(4.18,.16,5),(5.43,.09,8),(8.1,.04,14)]),.001,.5)*.8
def celesta(f,d):return fade(partials(f,2.0,[(1,1,2.6),(2.0,.12,4),(4.0,.28,7),(6.9,.07,14)]),.0012,.4)
def glass(f,d):
    dur=min(4,d+2);t=T(dur);y=sum(a*np.sin(2*np.pi*f*r*t+.4*np.sin(2*np.pi*4.3*t)*r*.15)*np.exp(-t*k) for r,a,k in [(1,1,1.1),(2.003,.3,1.8),(3.0,.12,2.6),(5.02,.08,4)]);return fade(y,.02,.5)*.8
def pan(f,d):
    t=T(min(1.7,d+.9));env=np.exp(-t*3.1);w=1+.004*np.sin(2*np.pi*6*t)*np.minimum(t*3,1)
    y=np.sin(2*np.pi*f*t)*env+.62*np.sin(2*np.pi*2*f*t+.3)*np.exp(-t*3.8)*w+.26*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*7)+.18*np.sin(2*np.pi*4.12*f*t)*np.exp(-t*12)
    return fade(y,.004,.2)*.8
def wind(f,d,harm,att=.05,vib=.006,breath=.03,rel=.09):
    dur=d+rel;t=T(dur);v=1+vib*np.sin(2*np.pi*5.1*t+1)*np.clip((t-.18)*4,0,1);ph=2*np.pi*np.cumsum(f*v)/SR
    y=sum(a*np.sin(n*ph) for n,a in harm if n*f<SR*.42);env=np.clip(t/att,0,1)**.7*np.clip((dur-t)/rel,0,1)*(.86+.14*np.exp(-t*5))
    if breath:y=y+filt(rng.standard_normal(len(t)),f*.9,f*3.2)*breath*(1+1.8*np.exp(-t*22))
    return y*env
def flute(f,d):return wind(f,d,[(1,1),(2,.34),(3,.13),(4,.05)],.055,.006,.05)
def whistle(f,d):return wind(f,d,[(1,1),(2,.09),(3,.05)],.03,.007,.035,.06)
def ocarina(f,d):return wind(f,d,[(1,1),(2,.05),(3,.10),(5,.02)],.05,.005,.03,.08)
def clarinet(f,d):return wind(f,d,[(1,1),(2,.06),(3,.42),(4,.05),(5,.2),(7,.09)],.04,.003,.012,.07)*.8
def horn(f,d):
    dur=d+.12;t=T(dur);ph=2*np.pi*f*t;b=np.clip(t/.09,0,1);y=sum(np.sin(n*ph)*(.95**n)/n**1.0*b**(n*.35) for n in range(1,10) if n*f<9000);return y*np.clip(t/.06,0,1)*np.clip((dur-t)/.12,0,1)*.62
def strings(f,d,att=.28,rel=.4):
    dur=d+rel;t=T(dur);y=0
    for c,p in ((-5,0),(4,1.3),(0,2.6)):
        g=f*2**(c/1200);ph=2*np.pi*g*t+p+.03*np.sin(2*np.pi*5.2*t+p);y=y+sum(np.sin(n*ph)/n**1.35 for n in range(1,11) if n*g<8000)
    return y/3*np.clip(t/att,0,1)*np.clip((dur-t)/rel,0,1)
def stacc(f,d):return strings(f,.09,.012,.10)*1.5
def choir(f,d):
    dur=d+.6;t=T(dur);y=0
    for c,p in ((-7,0),(6,2.),(0,4.)):
        g=f*2**(c/1200);ph=2*np.pi*g*t+p+.05*np.sin(2*np.pi*4.7*t+p);y=y+sum(np.sin(n*ph)*(np.exp(-((n*g-620)/260)**2)+.55*np.exp(-((n*g-1080)/260)**2)+.10*np.exp(-((n*g-2700)/500)**2)+.12/n) for n in range(1,18) if n*g<6000)
    return y/3*np.clip(t/.45,0,1)*np.clip((dur-t)/.6,0,1)*1.1
def bass(f,d):
    dur=min(d,1.6)+.12;t=T(dur);y=np.sin(2*np.pi*f*t)+.42*np.sin(4*np.pi*f*t)*np.exp(-t*3)+.16*np.sin(6*np.pi*f*t)*np.exp(-t*6);return y*np.exp(-t*1.1)*np.clip(t/.008,0,1)*np.clip((dur-t)/.1,0,1)
def drum(k):
    if k=='boom':t=T(.55);return np.sin(2*np.pi*(58*t+26*(1-np.exp(-t*24))/24*3))*np.exp(-t*7.5)*np.clip(t/.002,0,1)
    if k=='tom':t=T(.4);return np.sin(2*np.pi*(118*t+60*(1-np.exp(-t*20))/20))*np.exp(-t*10)+filt(rng.standard_normal(len(t)),200,1800)*np.exp(-t*60)*.25
    if k=='hand':t=T(.28);return np.sin(2*np.pi*(205*t+70*(1-np.exp(-t*30))/30))*np.exp(-t*17)*.8+filt(rng.standard_normal(len(t)),700,3500)*np.exp(-t*70)*.35
    if k=='shake':t=T(.09);return filt(rng.standard_normal(len(t)),5200,12000)*np.clip(t/.018,0,1)*np.exp(-t*52)*.6
    if k=='hat':t=T(.06);return filt(rng.standard_normal(len(t)),7500)*np.exp(-t*75)*.4
    if k=='tamb':t=T(.22);return (filt(rng.standard_normal(len(t)),6500)*.35+sum(np.sin(2*np.pi*q*t) for q in (6120,7350,8210,9480))*.07)*np.exp(-t*22)
    if k=='sleigh':t=T(.26);return (sum(np.sin(2*np.pi*q*t+q) for q in (5230,6410,7180,8630))*.10+filt(rng.standard_normal(len(t)),7000)*.12)*np.exp(-t*15)*(.7+.3*np.sin(2*np.pi*31*t))
    if k=='wood':t=T(.12);return (np.sin(2*np.pi*930*t)+.5*np.sin(2*np.pi*1480*t))*np.exp(-t*48)*.6
    if k=='brush':t=T(.2);return filt(rng.standard_normal(len(t)),900,6500)*np.exp(-t*24)*np.clip(t/.004,0,1)*.5+np.sin(2*np.pi*185*t)*np.exp(-t*30)*.35
    if k=='clap':
        t=T(.18);e=sum(np.where(t>=q,np.exp(-(t-q)*90),0) for q in (0,.011,.022))+.4*np.exp(-t*22);return filt(rng.standard_normal(len(t)),900,4200)*e*.35
    if k=='drop':t=T(.25);return np.sin(2*np.pi*(700*t+900*t*t*2.2))*np.exp(-t*20)*.4
def reverb_ir(sec=2.2,bright=5200):
    n=int(sec*SR*1.25);t=np.arange(n)/SR;out=[]
    for c in range(2):
        x=np.random.default_rng(90+c).standard_normal(n);lo=filt(x,180,1500)*np.exp(-t*6.9/sec);hi=filt(x,1500,bright)*np.exp(-t*6.9/(sec*.55));y=lo+hi*.8;y[:int(.018*SR)]=0;out.append(y/np.sqrt((y*y).sum()))
    return np.array(out)
INST={k:v for k,v in list(globals().items()) if k in('harp uke guitar pizz koto marimba kalimba bell celesta glass pan flute whistle ocarina clarinet horn strings stacc choir bass'.split())}
class Mix:
    def __init__(s,sec):s.n=int(round(sec*SR));s.dry=np.zeros((2,s.n));s.wet=np.zeros((2,s.n));s.cache={}
    def add(s,y,at,g=1,p=0,send=.25):
        i=int(at*SR)%s.n;l=np.cos((p+1)*np.pi/4)*g;r=np.sin((p+1)*np.pi/4)*g;k=0
        while k<len(y):   # tails wrap round to the start: the loop has no seam
            m=min(len(y)-k,s.n-i);seg=y[k:k+m];s.dry[0,i:i+m]+=seg*l;s.dry[1,i:i+m]+=seg*r;s.wet[0,i:i+m]+=seg*l*send;s.wet[1,i:i+m]+=seg*r*send;k+=m;i=0
    def note(s,inst,midi,at,d,g=1,p=0,send=.25):
        key=(inst,round(midi,2),round(d,3))
        if key not in s.cache:s.cache[key]=INST[inst](440*2**((midi-69)/12),d).astype(np.float64)
        s.add(s.cache[key],at,g,p,send)
    def hit(s,k,at,g=1,p=0,send=.12):
        if k not in s.cache:s.cache[k]=drum(k)
        s.add(s.cache[k],at,g,p,send)
    def out(s,sec=2.2,bright=5200):
        ir=reverb_ir(sec,bright);F=np.fft.rfft(s.wet,axis=1);pad=np.zeros((2,s.n))
        for c in range(2):
            for k in range(0,ir.shape[1],s.n):seg=ir[c,k:k+s.n];pad[c,:len(seg)]+=seg
        w=np.fft.irfft(F*np.fft.rfft(pad,axis=1),s.n,axis=1);y=s.dry+w
        Y=np.fft.rfft(y,axis=1);f=np.fft.rfftfreq(s.n,1/SR);Y*=1/(1+(35/np.maximum(f,1))**4);return np.fft.irfft(Y,s.n,axis=1)
