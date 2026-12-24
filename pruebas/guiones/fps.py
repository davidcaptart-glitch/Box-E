# Efecto de los fotogramas por segundo en la clasificacion (mismo dataset y validacion por bloques)
src=open(__import__("sys").path[0]+"/dataset.py",encoding="utf8").read().split("i=np.arange(len(y));")[0]; exec(src)
def bl(F):
    ac=[]
    for k in range(5):
        t=(idx>=k/5)&(idx<(k+1)/5); ac.append(accuracy_score(y[t],mk().fit(F[~t],y[~t]).predict(F[t])))
    return np.mean(ac),min(ac)
arms=[0,11,12,13,14,15,16,23,24]
def f(N,V,s):
    B=np.concatenate([N[...,:2],V],-1)[:,::s][:,:,arms]; B=B.reshape(len(B),B.shape[1],-1); D=np.diff(B,axis=1)*(30/s); return np.concatenate([B.std(1),B.max(1)-B.min(1),B[:,-1]-B[:,0],np.abs(D).max(1)],1)
for s in (1,2,3): print("fps %d: media %.3f min %.3f"%((30//s,)+bl(f(N,V,s))))
# pico de velocidad de la muneca que se pierde al bajar fps
for a in ["jab","cross","hook","uppercut"]:
    q=N[y==a][...,:2]; pk=[max(np.linalg.norm(np.diff(q[:,::s,w],axis=1),axis=-1).max(1)*(30/s) for w in (15,16)) if 0 else np.maximum(*[np.linalg.norm(np.diff(q[:,::s,w],axis=1),axis=-1).max(1)*(30/s) for w in (15,16)]) for s in (1,2,3)]
    print(a,"pico relativo a 30 fps: 15 fps %.2f  10 fps %.2f"%(np.median(pk[1]/pk[0]),np.median(pk[2]/pk[0])))
