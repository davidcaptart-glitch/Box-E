import sys,cv2,time,os
sys.path.insert(0,sys.argv[1]); from boxing_cv.constants import Config; from boxing_cv.pipeline import Pipeline
for v in sys.argv[2:]:
    c=Config(); c.enable_hook=True; p=Pipeline(c); cap=cv2.VideoCapture(v); fps=cap.get(5) or 30; n=seen=0; ev=[]; T=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        t0=time.perf_counter(); r=p.process(f,n/fps); T.append(time.perf_counter()-t0); n+=1; seen+=r.lm is not None
        ev+=[(round(e.peak_t,2),e.side,e.type_,e.zone) for e in r.finalized]
    T.sort(); print("MOAKUN",os.path.basename(v),"fotogramas",n,"con cuerpo",seen,"ms mediana %.1f p95 %.1f"%(T[n//2]*1e3,T[int(n*.95)]*1e3),"golpes",len(ev),ev); p.close()
