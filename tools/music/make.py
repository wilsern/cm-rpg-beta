import sys,os,subprocess,json,time
from compose import *
from tunes import TR
from multiprocessing import Pool
OUT='out';os.makedirs(OUT,exist_ok=True)
LEAD,TAIL=.3,.5
def one(tr):
    t=time.time();y,s=render(tr);n=y.shape[1]
    # the file carries a little of the end before the start, and of the start after the end, so decoder padding never makes a gap
    f=np.concatenate([y[:,-int(LEAD*SR):],y,y[:,:int(TAIL*SR)]],axis=1).T.astype('<f4');raw=f'{OUT}/{tr["id"]}.f32';f.tofile(raw)
    return tr['id'],n/SR,s,time.time()-t
if __name__=='__main__':
    want=set(sys.argv[1:]);L=[t for t in TR if not want or t['id'] in want]
    with Pool(2) as p:
        for id_,sec,s,dt in p.imap_unordered(one,L,1):print(f'{id_:9s} {sec:5.1f} s  strong notes on chord {s*100:3.0f}%  made in {dt:.0f} s',flush=True)
