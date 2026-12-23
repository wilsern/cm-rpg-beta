import subprocess,re,os,sys,numpy as np
from tunes import TR
# tuned for a tablet's small speaker: less deep bass, a little more sparkle
EQ='bass=g=-6:f=110,treble=g=5:f=2600'
O='out';D=sys.argv[1] if len(sys.argv)>1 else 'opus';os.makedirs(D,exist_ok=True);tot=0
FF=['ffmpeg','-hide_banner','-y','-f','f32le','-ar','48000','-ac','2']
only=set(sys.argv[2:])
for t in TR:
    i=t['id']
    if only and i not in only:continue
    i=t['id'];raw=f'{O}/{i}.f32'
    e=subprocess.run(FF+['-i',raw,'-af',EQ+',ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1]
    I=float(re.search(r'I:\s+(-?[\d.]+)',e)[1]);lra=float(re.search(r'LRA:\s+(-?[\d.]+)',e)[1]);pk=float(re.search(r'Peak:\s+(-?[\d.]+)',e)[1])
    g=(-19 if i!='think' else -22)-I;lim=pk+g>-1.5
    subprocess.run(FF+['-i',raw,'-af',EQ+f',volume={g}dB'+(',alimiter=limit=0.8:level=0:attack=4:release=60:latency=1' if lim else ''),'-c:a','libopus','-b:a','28k','-vbr','on','-application','audio','-map_metadata','-1','-fflags','+bitexact',f'{D}/{i}.opus'],capture_output=True,check=True)
    y=np.fromfile(raw,'<f4').reshape(-1,2);L=y[14400:-24000];j=np.abs(np.diff(np.r_[L[-200:],L[:200]],axis=0)).max()/np.abs(np.diff(L,axis=0)).max()
    F=np.abs(np.fft.rfft(L.mean(1)))**2;f=np.fft.rfftfreq(len(L),1/48000);b=[F[(f>=a)&(f<c)].sum()/F.sum()*100 for a,c in((0,120),(120,500),(500,2000),(2000,6000),(6000,24000))]
    s=os.path.getsize(f'{D}/{i}.opus');tot+=s
    print(f'{i:9s} loud {I:6.1f} range {lra:4.1f} gain {g:5.1f} peak {pk+g:5.1f} {"LIMIT" if lim else "     "} seam {j:.2f} low..high '+' '.join(f'{q:4.1f}' for q in b)+f'  {s//1024} KB')
print('total',tot//1024,'KB')
