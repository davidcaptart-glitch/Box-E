import sys,cv2,os,time as _t
sys.path.insert(0,sys.argv[1]); import utils.punch_counter as pc; from utils.pose_detector import PoseDetector
class Clock:                       # reloj del video, no el de pared
    now=100.0
    def time(self): return Clock.now
import tensorflow as tf
pc.time=Clock(); d=PoseDetector()
_pre=d._preprocess_image
d._preprocess_image=lambda im: tf.cast(_pre(im),tf.int32)  # arreglo externo: el modelo exige int32
it=tf.lite.Interpreter(model_path='out/movenet.tflite',num_threads=4); it.allocate_tensors(); I=it.get_input_details()[0]; O=it.get_output_details()[0]
class _T:
    def __init__(s,a): s.a=a
    def numpy(s): return s.a
def _m(x): it.set_tensor(I['index'],x.numpy().astype(I['dtype'])); it.invoke(); return {'output_0':_T(it.get_tensor(O['index']))}
d.model=_m  # mismos pesos en TFLite
import inspect; print([m for m in dir(pc.PunchCounter) if not m.startswith("__")])
for v in sys.argv[2:]:
    c=pc.PunchCounter(d); cap=cv2.VideoCapture(v); n=0; T=[]; err=None; ev=[]
    while True:
        ok,f=cap.read()
        if not ok or (T and sum(T)>45): break
        Clock.now=100+n/30; n+=1; t0=_t.perf_counter(); k=d.detect_pose(cv2.cvtColor(cv2.flip(f,1),cv2.COLOR_BGR2RGB)); T.append(_t.perf_counter()-t0)
        try:
            b=c.total_count; c.detect_punches(k)
            if c.total_count>b: ev.append((round(n/30,2),dict(c.punch_counts)))
        except Exception as e: err=repr(e)[:200]
    T.sort(); print("TBLAKE",os.path.basename(v),n,"ms mediana %.1f"%(T[n//2]*1e3),"golpes",c.total_count,c.punch_counts,[e[0] for e in ev],c.get_speed_metrics(),"ERR",err)
