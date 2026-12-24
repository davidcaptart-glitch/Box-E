# Qué se puede clasificar de verdad con secuencias de puntos (dataset de DannyRoss123, solo evaluacion local)
import numpy as np,glob,os,sys,warnings; warnings.filterwarnings("ignore")
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score,confusion_matrix,f1_score
R=sys.argv[1]; A=["idle","jab","cross","hook","uppercut","block_high"]
X,y,idx=[],[],[]
for a in A:
    fs=sorted(glob.glob(f"{R}/data/raw/{a}/*.npy"))
    for i,f in enumerate(fs): X.append(np.load(f,allow_pickle=False)); y.append(a); idx.append(i/len(fs))
X=np.array(X).reshape(len(X),60,33,4); y=np.array(y); idx=np.array(idx)
P=X[...,:3]; hip=P[:,:,[23,24]].mean(2); sh=P[:,:,[11,12]].mean(2); L=np.linalg.norm(sh-hip,axis=-1); L[L<.01]=1
N=(P-hip[:,:,None])/L[:,:,None,None]; V=X[...,3:]
def feats(N,V,joints=None,z=True):
    B=np.concatenate([N[...,:3 if z else 2],V],-1)
    if joints is not None: B=B[:,:,joints]
    B=B.reshape(len(B),60,-1); return np.concatenate([B.std(1),B.max(1)-B.min(1),B[:,-1]-B[:,0]],1)
F=feats(N,V); mk=lambda:make_pipeline(StandardScaler(),RandomForestClassifier(200,max_depth=20,min_samples_leaf=2,random_state=42,n_jobs=4))
i=np.arange(len(y)); tr,te=train_test_split(i,test_size=.2,stratify=y,random_state=42)
print("aleatoria 80/20 (como el repo): %.3f"%accuracy_score(y[te],mk().fit(F[tr],y[tr]).predict(F[te])))
def blocks(F):
    ac=[];pr=np.empty(len(y),object)
    for k in range(5):
        t=(idx>=k/5)&(idx<(k+1)/5); p=mk().fit(F[~t],y[~t]).predict(F[t]); pr[t]=p; ac.append(accuracy_score(y[t],p))
    return ac,pr
ac,pr=blocks(F); print("por bloques de grabacion (5): media %.3f  min %.3f"%(np.mean(ac),min(ac)),np.round(ac,3)); print(A); print(confusion_matrix(y,pr,labels=A))
arms=[0,11,12,13,14,15,16,23,24]
for n,f in [("9 puntos tren superior + z",feats(N,V,arms)),("9 puntos SIN z",feats(N,V,arms,False)),("9 puntos sin z ni visibilidad",feats(N,V*0,arms,False))]:
    a,_=blocks(f); print(n,": %.3f min %.3f"%(np.mean(a),min(a)))
# visibilidad: que parte del cuerpo se ve en este dataset
for n,j in [("munecas",[15,16]),("caderas",[23,24]),("rodillas",[25,26]),("tobillos",[27,28]),("pies",[31,32])]: print("visibilidad media",n,"%.2f"%X[:,:,j,3].mean())
# duracion de la extension en fotogramas
def ang(a,b,c):
    u,v=a-b,c-b; return np.degrees(np.arccos(np.clip((u*v).sum(-1)/(np.linalg.norm(u,axis=-1)*np.linalg.norm(v,axis=-1)+1e-9),-1,1)))
for a in ["jab","cross","hook","uppercut"]:
    q=N[y==a]; sp=np.stack([np.linalg.norm(np.diff(q[:,:,w,:2],axis=1),axis=-1) for w in (15,16)],-1); act=sp.max(1).argmax(1); s=sp[np.arange(len(sp)),:,act]
    fw=[(r>r.max()*.25).sum() for r in s]; print(a,"brazo mas rapido (indice 15/16):",np.bincount(act,minlength=2),"fotogramas con movimiento: mediana",np.median(fw),"p10",np.percentile(fw,10))
    e=np.stack([ang(q[:,:,s_],q[:,:,e_],q[:,:,w_]) for s_,e_,w_ in ((11,13,15),(12,14,16))],-1)[np.arange(len(q)),:,act]; print("   codo max mediana %.0f  recorrido mediana %.0f"%(np.median(e.max(1)),np.median(e.max(1)-e.min(1))))
