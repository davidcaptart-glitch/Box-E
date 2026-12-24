# Evidencia de investigacion, NO producto. Detector temporal por brazo sobre MediaPipe lite.
# velocidad de la muneca relativa a la cadera, en torsos/s; pico + recorrido hombro-muneca; rearme al recoger.
import numpy as np,sys
def seg(P,fps0,s,thr,alc):
    P=P[::s]; fps=fps0/s; xy=P[...,:2]; hip=(xy[:,23]+xy[:,24])/2; sh=(xy[:,11]+xy[:,12])/2
    torso=np.nanmedian(np.linalg.norm(hip-sh,axis=1)); out=[]
    for n,a,w in (("I",11,15),("D",12,16)):
        r=(xy[:,w]-hip)/torso; r=np.stack([np.convolve(np.pad(r[:,k],1,"edge"),[.25,.5,.25],"valid") for k in (0,1)],1)
        v=np.r_[0,np.linalg.norm(np.diff(r,axis=0),axis=1)*fps]; al=np.linalg.norm(xy[:,w]-xy[:,a],axis=1)/torso
        armado=True; ult=-9
        for i in range(1,len(v)-1):
            t=i/fps
            if not armado and (al[i]<minimo+.6*(maximo-minimo) or t-ult>.6): armado=True
            if armado and v[i]>=thr and v[i]>=v[i-1] and v[i]>v[i+1]:
                a0=al[max(0,i-int(.25*fps)):i+1].min(); a1=al[i:i+int(.25*fps)+1].max()
                if a1-a0>=alc: out.append((round(t,2),n,round(v[i],1))); armado=False; ult=t; minimo,maximo=a0,a1
    return sorted(out)
def f1(det,ref,tol=.3):
    d=[x[0] for x in det]; u=set(); tp=0
    for r in ref:
        c=[(abs(x-r),j) for j,x in enumerate(d) if j not in u and abs(x-r)<=tol]
        if c: u.add(min(c)[1]); tp+=1
    return tp,len(d)-tp,len(ref)-tp
rojo=[.25,.65,.82,2.73,3.12,5.25,5.65,5.95,8.12,8.42,10.7,11.1,11.42]; s1=[.4]
A=np.load("out/p_rojo.npy"); B=np.load("out/p_s1.npy"); C=np.load("out/p_s2.npy")
for s in (1,2):
    for thr in (2.5,3.5,5):
        for alc in (.15,.3):
            print("fps",30//s,"umbral",thr,"recorrido",alc,"| rojo (acierto,falso,perdido)",f1(seg(A,30,s,thr,alc),rojo),"| frontal",f1(seg(B,30,s,thr,alc),s1),"| saco sin anotar:",len(seg(C,30,s,thr,alc)))
print(seg(A,30,1,3.5,.3)); print(seg(B,30,1,3.5,.3))
print("referencias con detectores externos (mismo criterio):")
E={"barteg":([.3,.667,.8,2.733,3.1,5.267,5.7,8.167,10.733,11.067],[]),"PunchTracker":([0.1,0.5,0.67,1.43,1.93,2.3,2.8,3.23,3.57,4.4,4.47,4.97,5.0,5.47,5.63,5.97,6.47,6.57,6.97,7.1,7.47,7.77,8.77,8.97,9.27,9.47,10.23,10.77,10.87,11.37,11.87,12.23,12.8,12.97],[0.1,0.63,0.9,1.17,1.73,1.8,2.3,2.8,3.93])}
for k,(a,b) in E.items(): print(k,f1([(x,) for x in a],rojo),f1([(x,) for x in b],s1))
