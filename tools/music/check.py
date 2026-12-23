# Lists notes of a beat or longer that rub against the chord by a half step.
from tunes import TR
from compose import *
bad=0
for t in TR:
    for f in dict.fromkeys(t['form']):
        s=t['parts'][f];h=s.get('harm') or (s['tune'] if s['tune'] in t['harm'] else s['tune'][0]);mel,n=parse(t,t['tunes'][s['tune']]);ch=chords(t,t['harm'][h])
        for b,d,g,a in mel:
            c=next(c for x,y,c in ch if x<=b<x+y);m=deg(t,g,a)%12;pcs={q%12 for q in c}
            if d>=1.5 and m not in pcs and any((m-q)%12 in(1,11) for q in pcs):bad+=1;print(t['id'],f,'bar',int(b//t['meter'])+1,'step',g,'over',h,d)
print('clashes:',bad)
