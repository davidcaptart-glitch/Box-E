# Lanza boxer en CPU sin tocar el repo: cambia el valor por defecto device=0
import sys,runpy; sys.path.insert(0,sys.argv.pop(1))
from ultralytics import YOLO
_o=YOLO.track
def t(self,*a,**k): k.update(device="cpu",half=False); return _o(self,*a,**k)
YOLO.track=t; _p=YOLO.predict
def p(self,*a,**k): k.update(device="cpu",half=False); return _p(self,*a,**k)
YOLO.predict=p; sys.argv[0]="boxer"; runpy.run_module("boxer",run_name="__main__")
