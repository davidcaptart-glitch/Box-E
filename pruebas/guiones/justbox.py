import sys,cv2,os,time
os.chdir(sys.argv[1]); sys.path.insert(0,sys.argv[1]); from game.detector import PoseDetector
for v in sys.argv[2:]:
    d=PoseDetector(); cap=cv2.VideoCapture(v); n=seen=0; ev=[]; T=[]; last=None
    while True:
        ok,f=cap.read()
        if not ok: break
        h,w=f.shape[:2]; t0=time.perf_counter(); lm=d.get_landmarks(cv2.flip(f,1)); T.append(time.perf_counter()-t0); n+=1
        if lm is None: continue
        seen+=1; m=d.detect_move(lm,w,h)
        if m and m!=last: ev.append((round(n/30,2),m))
        last=m
    T.sort(); print("JUSTBOX",os.path.basename(v),n,"con cuerpo",seen,"ms mediana %.1f"%(T[n//2]*1e3),"cambios de golpe",len(ev),ev)
