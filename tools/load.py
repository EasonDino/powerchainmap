import os,re,sys,numpy as np,pickle
from concurrent.futures import ProcessPoolExecutor
import fast_simplification as fs
D=sys.argv[1]; m={}
for l in open(D+'/parts_list_e.txt',encoding='latin1'):
    p=l.rstrip('\n').split('\t')
    if len(p)>1:m[p[0]]=p[-1]
bad=re.compile(r'arter|vein|ganglion|gyrus|nucleus|lobe|ventric|bronch|segment|nerve|valve|trunk|(?<!ocer)sinus|intest|gastric|kidney|lung|skin|cerebr|colon|ducts?\b|deferens|plexus|commissure|cortex|hypothal|thalam|capsule|aorta|appendix|brachium of|canal of|cerebell|callosum|corpus|duoden|esoph|\bear\b|anal sph|taenia|gallbl|gingiva|glans|habenula|ileum$|vena cava|fossa|jejunum|labial|lamina term|adrenal|amygd|epidid|fornix|pallidus|hippoc|insula|geniculate|collicul|optic|putamen|seminal|stria term|parietal lobule|testis|ureter|liver|mammill|medulla|midbrain|pancreas|pineal|pituitary|pons$|prostate|rectum$|septum pell|eyebrow|hairs|spleen|stomach|trachea|tuber cin|urethra|bladder|wall of heart|mesocolic|matter|tract$(?<!iliotibial tract)',re.I)
def go(f):
    k=f[:-4]; n=m.get(k,k)
    a=np.fromfile(D+'/stl/'+f,dtype=np.uint8)
    c=int(a[80:84].view('<u4')[0]); t=a[84:84+50*c].reshape(c,50)[:,12:48].copy().view('<f4').reshape(-1,3)
    u,i=np.unique(np.round(t,3),axis=0,return_inverse=True); i=i.reshape(-1,3).astype(np.int32)
    i=i[(i[:,0]!=i[:,1])&(i[:,1]!=i[:,2])&(i[:,0]!=i[:,2])]
    ar=np.linalg.norm(np.cross(u[i[:,1]]-u[i[:,0]],u[i[:,2]]-u[i[:,0]]),axis=1).sum()/2
    tgt=int(np.clip(ar/22,140,9000)); 
    if len(i)>tgt*1.05: v,g=fs.simplify(u.astype(np.float32),i,target_count=tgt,agg=5)
    else: v,g=u,i
    return n,k,ar,np.asarray(v,np.float32),np.asarray(g,np.int32),len(i)
if __name__=='__main__':
    F=[f for f in os.listdir(D+'/stl') if not bad.search(m.get(f[:-4],f)) or 'iliotibial' in m.get(f[:-4],f)]
    with ProcessPoolExecutor(2) as ex: R=list(ex.map(go,F,chunksize=4))
    pickle.dump(R,open(sys.argv[2],'wb'))
    print(len(R),'tris',sum(len(r[4]) for r in R),'area',sum(r[2] for r in R))
    P=np.concatenate([r[3] for r in R]);print(P.min(0),P.max(0))
    d={r[0]:r for r in R}
    for n in ['left femur','right femur','left patella','left humerus','left radius','left ulna','distal phalanx of left middle finger','distal phalanx of left big toe','sacrum','left calcaneus','proximal phalanx of left thumb','left fifth metacarpal bone','left second metacarpal bone']: print(n,d[n][3].min(0),d[n][3].max(0))
    base={}
    for r in R:
        b=re.sub(r'\b(left|right) ','',r[0]);base[b]=base.get(b,0)+len(r[4])
    open('/tmp/base.txt','w').write('\n'.join(f'{k}:{v}' for k,v in sorted(base.items())))
