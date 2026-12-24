import sys,cv2,numpy as np,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
m,v,o=sys.argv[1:4]
L=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_buffer=open(m,"rb").read()),running_mode=vision.RunningMode.VIDEO))
c=cv2.VideoCapture(v); R=[];i=0
while True:
    ok,f=c.read()
    if not ok: break
    r=L.detect_for_video(mp.Image(mp.ImageFormat.SRGB,cv2.cvtColor(f,cv2.COLOR_BGR2RGB)),int(i*1000/30)); i+=1
    h,w=f.shape[:2]
    if r.pose_landmarks: R.append([[a.x*w,a.y*h,a.visibility,b.x,b.y,b.z] for a,b in zip(r.pose_landmarks[0],r.pose_world_landmarks[0])])
    else: R.append([[np.nan]*6]*33)
np.save(o,np.array(R)); print(o,len(R))
