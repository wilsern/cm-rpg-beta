# The tunes of Twin Adventures. Original melodies, written as scale steps: 1 = home note, ^ = higher, _ = lower, :n = beats.
import re,sys,json,zlib
import numpy as np
from synth import *
SCALES={'major':[0,2,4,5,7,9,11],'minor':[0,2,3,5,7,8,10],'dorian':[0,2,3,5,7,9,10],'mixo':[0,2,4,5,7,9,10],'lydian':[0,2,4,6,7,9,11],'harm':[0,2,3,5,7,8,11]}
def deg(tr,n,alt=0):sc=SCALES[tr['mode']];return tr['key']+12*((n-1)//7)+sc[(n-1)%7]+alt
def parse(tr,text):
    out=[];bars=[b.strip() for b in text.strip().strip('|').split('|')]
    for i,b in enumerate(bars):
        pos=0
        for tok in b.split():
            m=re.fullmatch(r'(-|[#b]?\d[\^_]*)(?::([\d.]+))?',tok);assert m,(tr['id'],b,tok);d=float(m[2] or 1)
            if m[1]!='-':
                a=m[1];alt={'#':1,'b':-1}.get(a[0],0);a=a.lstrip('#b');n=int(a[0])+7*(a.count('^')-a.count('_'));out.append((i*tr['meter']+pos,d,n,alt))
            pos+=d
        assert abs(pos-tr['meter'])<1e-6,(tr['id'],'bar',i+1,b,pos)
    return out,len(bars)
def chord(tr,c):
    c=c.strip();n=int(re.match(r'\d',c)[0]);tones=[deg(tr,n+k) for k in (0,2,4)]
    if 'M' in c:tones[1]=tones[0]+4;tones[2]=tones[0]+7
    if 'm' in c:tones[1]=tones[0]+3;tones[2]=tones[0]+7
    if '7' in c[1:]:tones.append(deg(tr,n+6))
    return tones
def chords(tr,text):
    res=[]
    for i,b in enumerate(text.split('|')):
        cs=b.split(',')
        for j,c in enumerate(cs):res.append((i*tr['meter']+j*tr['meter']/len(cs),tr['meter']/len(cs),chord(tr,c)))
    return res
def near(p,lo,hi):
    while p<lo:p+=12
    while p>hi:p-=12
    return p
def voicing(ch,lo,hi):return sorted({near(x,lo,hi) for x in ch})
def render(tr):
    R=np.random.default_rng(zlib.crc32(tr['id'].encode()));spb=60/tr['bpm'];M=tr['meter'];secs=[];bar=0
    for name in tr['form']:
        s=tr['parts'][name];mel,n=parse(tr,tr['tunes'][s['tune']]);ch=chords(tr,tr['harm'][s.get('harm') or (s['tune'] if s['tune'] in tr['harm'] else s['tune'][0])]);assert abs(ch[-1][0]+ch[-1][1]-n*M)<1e-6,(tr['id'],name,'harmony length');secs.append((bar,n,s,mel,ch));bar+=n
    mix=Mix(bar*M*spb);sw=tr.get('swing',0);strong=[0,0]
    def when(b):   # beats to seconds, with swing on the off eighths
        w=int(b//1);f=b-w;f=f+(sw if abs(f-.5)<.01 else 0);return (w+f)*spb
    def hum(x=.006):return R.uniform(-x,x)
    for b0,n,s,mel,ch in secs:
        base=b0*M
        def at(b):return max(0,when(base+b)+hum())
        def tones(b):return next(c for a,d,c in ch if a<=b<a+d)
        for lead in s['lead']:
            inst,g,p,octv,*x=lead;opt=x[0] if x else {}
            for b,d,k,alt in mel:
                if opt.get('third'):   # a second voice a third below, moved to a chord note on strong beats
                    k2=k-2;pc={t%12 for t in tones(b)}
                    if b%1==0 and deg(tr,k2)%12 not in pc:k2=next((q for q in (k-3,k-1,k-4) if deg(tr,q)%12 in pc),k2)
                    m=deg(tr,k2)
                else:m=deg(tr,k,alt)
                if b%2==0 and not opt.get('third'):strong[1]+=1;strong[0]+=m%12 in {t%12 for t in tones(b)}
                acc=1.0 if b%M==0 else .9 if b%1==0 else .8;t0=at(b);ln=d*spb*opt.get('leg',.94)
                mix.note(inst,m+12*octv,t0,ln,g*acc*R.uniform(.94,1.04),p,opt.get('send',.34))
                if opt.get('echo'):
                    for q in (1,2):mix.note(inst,m+12*octv,t0+q*.75*spb,ln,g*acc*opt['echo']**q,-p+(.3 if q==1 else -.3),.5)
        for a in s['acc']:
            kind,inst,g,p,*x=a;o=x[0] if x else {}
            for cb,cd,c in ch:
                if kind=='pad':
                    for v in voicing(c,o.get('lo',55),o.get('lo',55)+11):mix.note(inst,v,at(cb),cd*spb,g,p+R.uniform(-.25,.25),.5)
                elif kind=='bass':
                    r=near(c[0],33,44);f=near(c[2],33,46)
                    for b,d,w in {'long':[(0,cd,0)],'two':[(0,1.4,0),(2,1.4,1)] if cd>=4 else [(0,cd*.8,0)],'walk':[(k,.9,k%2) for k in range(int(cd))],'caly':[(0,1.3,0),(1.5,.45,1),(2,.9,0),(3,.8,1)] if cd>=4 else [(0,cd*.8,0)],'drive':[(k*.5,.4,0 if k%4<3 else 1) for k in range(int(cd*2))]}[o.get('pat','two')]:mix.note(inst,(r,f)[w],at(cb+b),d*spb,g*(1 if b==0 else .82),p,.08)
                elif kind=='arp':
                    v=voicing(c,o.get('lo',55),o.get('lo',55)+11);v=v+[x+12 for x in v];pt=o.get('pat',[0,1,2,3,2,1,2,1]);st=o.get('step',.5)
                    for k in range(int(round(cd/st))):mix.note(inst,v[pt[int(round((cb%M)/st+k))%len(pt)]%len(v)],at(cb+k*st),st*spb*1.5,g*(1 if k%2==0 else .78)*R.uniform(.9,1.05),p,o.get('send',.35))
                elif kind=='chop':
                    v=voicing(c,o.get('lo',57),o.get('lo',57)+11)
                    for b in o.get('on',[1,3]):
                        if cb%M<=b<cb%M+cd:
                            for j,m in enumerate(v):mix.note(inst,m,at(cb-cb%M+b)+j*o.get('roll',.012),o.get('len',.3)*spb,g*(1 if b%1==0 else .7),p,.22)
        for k,g,p,pat in s.get('drums',[]):
            L=len(pat.replace(' ',''));pat=pat.replace(' ','')
            for br in range(n):
                for j,cx in enumerate(pat):
                    if cx!='.':mix.hit(k,at(br*M+j*M/L),g*{'x':1,'o':.6,'-':.35}[cx]*R.uniform(.9,1.06),p)
    y=mix.out(tr.get('room',2.0),tr.get('air',5200));y=y/np.max(np.abs(y))
    return y,strong[0]/max(1,strong[1])
