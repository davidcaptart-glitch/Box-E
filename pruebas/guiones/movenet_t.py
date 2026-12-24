import sys,time,cv2; sys.path.insert(0,sys.argv[1]); import tensorflow as tf
from utils.pose_detector import PoseDetector
d=PoseDetector(); f=cv2.imread(sys.argv[2]); f=cv2.resize(f,(640,480)); print(tf.__version__)
for i in range(4):
    a=time.perf_counter(); x=tf.cast(d._preprocess_image(f),tf.int32); b=time.perf_counter(); d.model(x)["output_0"].numpy(); c=time.perf_counter(); print("prep ms %.0f modelo ms %.0f"%((b-a)*1e3,(c-b)*1e3))
