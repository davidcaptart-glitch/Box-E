import sys,cv2,os
sys.path.insert(0,sys.argv[1]); import mediapipe as mp; from wiiboxing import config; from wiiboxing.classifier import classify_from_summary_left as cl,classify_from_summary_right as cr; from wiiboxing.landmarks import extract; from wiiboxing.tracker import ArmMotionTracker as T
for v in sys.argv[2:]:
    cap=cv2.VideoCapture(v); fps=cap.get(5) or 30; l,r=T(cl),T(cr); n=seen=0; ev=[]
    with mp.solutions.pose.Pose(min_detection_confidence=config.POSE_MIN_DETECTION_CONFIDENCE,min_tracking_confidence=config.POSE_MIN_TRACKING_CONFIDENCE) as pose:
        while True:
            ok,f=cap.read()
            if not ok: break
            now=100+n/fps; n+=1; res=pose.process(cv2.cvtColor(cv2.flip(f,1),cv2.COLOR_BGR2RGB))
            if not res.pose_landmarks: continue
            seen+=1; q=extract(res.pose_landmarks)
            for s,t,vis in (("left",l,q.left_visible),("right",r,q.right_visible)):
                if vis:
                    x=t.update(getattr(q,s+"_frame_data"),getattr(q,s+"_angle"),getattr(q,s+"_elbow_dx_norm"),getattr(q,s+"_dy_norm"),now)
                    if x: ev.append((round(now-100,2),s,x[0]))
    print("JAMES",os.path.basename(v),"fotogramas",n,"con cuerpo",seen,"golpes",len(ev),ev)
