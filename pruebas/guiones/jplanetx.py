import sys,cv2,os,time
sys.path.insert(0,sys.argv[1]); from ai_trainer.pose_tracker import PoseTracker; from ai_trainer.punch_classifier import PunchClassifier
for v in sys.argv[2:]:
    p=PoseTracker(.7,.6,model_complexity=1); c=PunchClassifier(); cap=cv2.VideoCapture(v); n=seen=0; ev=[]; err=None
    while True:
        ok,f=cap.read()
        if not ok: break
        n+=1
        try:
            _,lm=p.process_frame(f)
            if lm: seen+=1; r=c.process_frame(lm,p); ev+= [(round(n/30,2),{k:str(x)[:40] for k,x in r.items()})] if r else []
        except Exception as e: err=repr(e)[:150]
    print("JPLANETX",os.path.basename(v),n,seen,"golpes",len(ev),ev[:6],"ERR",err)
