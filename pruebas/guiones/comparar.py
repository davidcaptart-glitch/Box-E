# Mismo criterio para todos: acierto = golpe a +-0,3 s de la referencia visual (una sola asignacion)
import re,ast,importlib.util,io,contextlib,sys
with contextlib.redirect_stdout(io.StringIO()):
    sp=importlib.util.spec_from_file_location("p",sys.path[0]+"/prototipo.py"); p=importlib.util.module_from_spec(sp); sp.loader.exec_module(p)
def lista(f,clip):
    for l in open(f,encoding="utf8",errors="replace"):
        if clip in l and "golpe" in l: return [(x[0] if isinstance(x,tuple) else x,) for x in ast.literal_eval(re.search(r"\[.*?\](?= \{| ERR|$)",l.strip()).group(0))]
def fila(n,a,b):
    t,f,m=p.f1(a,p.rojo); P=t/(t+f) if t+f else 0; R=t/(t+m); print(f"{n:28s} lateral: golpes {len(a):2d} aciertos {t:2d} falsos {f:2d} perdidos {m:2d} precision {P:.2f} cobertura {R:.2f} F1 {2*P*R/(P+R) if P+R else 0:.2f} | frontal (1 golpe): {p.f1(b,p.s1)}")
for n,f in (("moakun","moakun"),("JamesHandler28","james"),("just-box","justbox"),("jplanetx","jplanetx")): fila(n,lista(f"out/{f}.txt","rojo"),lista(f"out/{f}.txt","session001"))
fila("PunchTracker (arreglado)",[(x,) for x in p.E["PunchTracker"][0]],[(x,) for x in p.E["PunchTracker"][1]]); fila("barteg",[(x,) for x in p.E["barteg"][0]],[])
for s,t,a in ((1,5,.15),(2,3.5,.15),(2,3.5,.3)): fila(f"prototipo {30//s}fps u{t} r{a}",p.seg(p.A,30,s,t,a),p.seg(p.B,30,s,t,a))
