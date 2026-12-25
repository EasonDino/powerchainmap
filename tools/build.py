import sys,re,pickle,json,gzip,numpy as np
sys.path.insert(0,'/root/w/b')
from meta import *; from chains import C as CH
import fast_simplification as fs, trimesh
from scipy.spatial import cKDTree as KD
from scipy.sparse import coo_matrix,diags
R=pickle.load(open('/root/w/raw.pkl','rb'))
cv=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1).astype(np.float64)  # mm: x=左 y=上 z=前
parts=[]
def base(n):
    s='L' if re.search(r'\bleft\b',n) else 'R' if re.search(r'\bright\b',n) else 'M'
    return re.sub(r'\b(left|right) ','',n),s
SPL=['external intercostal muscle','internal intercostal muscle','innermost intercostal muscle','thoracic rotator']+[k for k in MT if 'intertransvers' in k]
FAC={'external intercostal muscle':.38,'internal intercostal muscle':.3,'innermost intercostal muscle':.22,'external oblique':.42,'internal oblique':.38,'transversus abdominis':.32,'latissimus dorsi':.45,'serratus anterior':.5,'aponeurosis of epicranius':.4,'temporoparietalis':.35,'iliotibial tract':.45,'rectus abdominis':.55,'diaphragm':.6,'serratus posterior inferior':.4,'serratus posterior superior':.5}
for n,k,ar,v,f,_ in R:
    b,s=base(n); v=cv(v)
    t=int(max(110 if b in MT or 'phalanx' in b or 'tooth' in b else 160,len(f)*FAC.get(b,.42 if b in MT else .45)))
    if 'tooth' in b:t=70
    if len(f)>t: v,f=fs.simplify(v.astype(np.float32),f,target_count=t,agg=8); v=v.astype(np.float64)
    if b in SPL and s=='M':
        c=v[f].mean(1)[:,0]
        for sd,q in(('L',c>=0),('R',c<0)):
            g=f[q];u,i=np.unique(g,return_inverse=True);parts.append([b,sd,v[u],i.reshape(-1,3)])
    else: parts.append([b,s,v,np.asarray(f)])
D={(p[0],p[1]):p for p in parts}
def V(b,s): return D[(b,s)][2]
ALL=lambda b:np.concatenate([p[2] for p in parts if p[0]==b])
# ---- 補建韌帶 / 筋膜 ----
def tube(P,W,H,nrm,seg=10):
    P=np.array(P,float);n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    vs=[]
    for i in range(n):
        N=nrm-T[i]*np.dot(nrm,T[i]);N/=np.linalg.norm(N);S=np.cross(T[i],N)
        for j in range(seg):
            a=2*np.pi*j/seg;vs.append(P[i]+S*np.cos(a)*W[i]+N*np.sin(a)*H[i])
    fs_=[]
    for i in range(n-1):
        for j in range(seg):
            a=i*seg+j;b=i*seg+(j+1)%seg;fs_+=[[a,b,a+seg],[b,b+seg,a+seg]]
    vs+= [P[0],P[-1]];o=n*seg
    for j in range(seg): fs_+=[[o,(j+1)%seg,j],[o+1,o-seg+j,o-seg+(j+1)%seg]]
    v,f=np.array(vs),np.array(fs_)
    m=trimesh.Trimesh(v,f,process=False)
    if m.volume<0:f=f[:,::-1]
    return v,f
def lerp(a,b,n): t=np.linspace(0,1,n)[:,None];return a*(1-t)+b*t
for s in 'LR':
    sg=1 if s=='L' else -1
    pa=V('patella',s);ti=V('tibia',s)
    a=pa[pa[:,1]<pa[:,1].min()+6].mean(0);a[2]=pa[:,2].max()-5
    q=ti[(ti[:,1]>ti[:,1].max()-62)&(ti[:,1]<ti[:,1].max()-40)];b=q[q[:,2].argmax()]+[0,0,1.5]
    P=lerp(a+[0,6,0],b,9);v,f=tube(P,[13,13,12,12,12,12,12,12,10],[2.5]*9,np.array([0,0,1.]));parts.append(['patellar ligament',s,v,f])
    ca=V('calcaneus',s);a=ca[ca[:,1]<ca[:,1].min()+8].mean(0);a[2]=ca[:,2].min()+14;a[1]=ca[:,1].min()+3
    vs=[];ff=[];o=0
    for k,nm in enumerate(['big toe','second toe','third toe','fourth toe','little toe']):
        ph=V('proximal phalanx of '+nm,s);e=ph[ph[:,2]<ph[:,2].min()+4].mean(0);e[1]=ph[:,1].min()+1
        P=lerp(a+[ -sg*(2-k)*3.5,0,0],e,12);P[:,1]+=9*np.sin(np.linspace(0,np.pi,12));
        v,f=tube(P,np.linspace(4,5.2,12),np.linspace(2,1.1,12),np.array([0,1.,0]),8);vs.append(v);ff.append(f+o);o+=len(v)
    parts.append(['plantar fascia',s,np.concatenate(vs),np.concatenate(ff)])
    hb=V('hip bone',s);is_=hb[hb[:,1]<hb[:,1].min()+45];is_=is_[is_[:,2].argsort()[:12]].mean(0)
    sa=V('sacrum','M');q=sa[(sa[:,1]<sa[:,1].max()-75)&(sa[:,1]>sa[:,1].max()-115)];e=q[(sg*q[:,0]).argsort()[-14:]].mean(0)
    P=lerp(is_,e,10);v,f=tube(P,[9,7,6,6,7,9,12,15,18,20],[3,3,2.5,2.5,2.5,2.5,2.2,2,2,1.6],np.array([0,0,-1.]));parts.append(['sacrotuberous ligament',s,v,f])
# 胸腰筋膜：貼在背面
mus=[p for p in parts if p[0] in MT and p[0] not in('gluteus maximus',) or p[0] in('sacrum',)]
def merge(ps):
    vs,fs_,o=[],[],0
    for p in ps: vs.append(p[2]);fs_.append(p[3]+o);o+=len(p[2])
    return trimesh.Trimesh(np.concatenate(vs),np.concatenate(fs_),process=False)
bk=merge([p for p in mus if p[0] in('latissimus dorsi','longissimus thoracis','iliocostalis lumborum','multifidus','sacrum','spinalis thoracis')])
sy=V('sacrum','M')[:,1];y0=sy.max()-95;y1=ALL('twelfth thoracic vertebra')[:,1].mean()+10
nu,nv=25,31;G=np.zeros((nv,nu,3))
for j in range(nv):
    t=j/(nv-1);w=18+50*np.sin(np.pi*min(1,.12+t*.78))**.8
    for i in range(nu): G[j,i]=[(i/(nu-1)*2-1)*w,y0+(y1-y0)*t,-400]
loc,ri,_=bk.ray.intersects_location(G.reshape(-1,3),np.tile([0,0,1.],(nu*nv,1)),multiple_hits=False)
Z=np.full(nu*nv,np.nan);Z[ri]=loc[:,2];Z=Z.reshape(nv,nu)
for j in range(nv):
    r=Z[j];g=~np.isnan(r);Z[j]=np.interp(np.arange(nu),np.arange(nu)[g],r[g]) if g.any() else np.nan
from scipy.ndimage import gaussian_filter,minimum_filter
Z=np.minimum(gaussian_filter(minimum_filter(Z,3),1.2),Z)-1.5;G[:,:,2]=Z
v=np.concatenate([G.reshape(-1,3),G.reshape(-1,3)+[0,0,1.2]]);f=[];o=nu*nv
for j in range(nv-1):
    for i in range(nu-1):
        a=j*nu+i;b,c,d=a+1,a+nu,a+nu+1;f+=[[a,c,b],[b,c,d],[a+o,b+o,c+o],[b+o,d+o,c+o]]
parts.append(['thoracolumbar fascia','M',v,np.array(f)])
D={(p[0],p[1]):p for p in parts}
# ---- 關節 ----
def sph(p):
    A=np.c_[2*p,np.ones(len(p))];x=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];return x[:3],np.sqrt(x[3]+x[:3]@x[:3])
N=['P'];J={'P':(None,None,None)}
def add(n,par,c,ax=None): N.append(n);J[n]=(par,np.array(c,float),ax)
hips={};X=np.array([1.,0,0])
for s in 'LR':
    sg=1 if s=='L' else -1
    p=V('femur',s);q=p[p[:,1]>p[:,1].max()-60];q=q[(sg*q[:,0])<(sg*q[:,0]).min()+38]
    hips[s],r=sph(q);print('hip',s,hips[s],r)
J['P']=(None,(hips['L']+hips['R'])/2,None)
OR={v:k for k,v in O.items()}
def vc(c,n): 
    nm={('C',2):'axis'}.get((c,n),OR[n]+' '+dict(C='cervical',T='thoracic',L='lumbar')[c]+' vertebra')
    return V('intervertebral disk of '+nm,'M').mean(0)
prev='P'
for c,n in [('L',5),('L',4),('L',3),('L',2),('L',1),('T',12),('T',11),('T',10),('C',7),('C',6),('C',5),('C',4),('C',3),('C',2)]:
    nm=vb(c,n);add(nm,prev,vc(c,n));prev=nm
at=V('atlas','M');add('C1','C2',at.mean(0)-[0,6,0]);add('H','C1',at.mean(0)+[0,8,0])
def ends(p):
    c=p.mean(0);w=np.linalg.svd(p-c,full_matrices=False)[2][0];t=(p-c)@w;L=np.ptp(t)
    return p[t<t.min()+L*.1].mean(0),p[t>t.max()-L*.1].mean(0)
for s in 'LR':
    sg=1 if s=='L' else -1
    a,b=ends(V('clavicle',s)); 
    if abs(a[0])>abs(b[0]):a,b=b,a
    add('cl'+s,'T',a);add('sc'+s,'cl'+s,b)
    h=V('humerus',s);q=h[h[:,1]>h[:,1].max()-42];q=q[(sg*q[:,0])<np.median(sg*q[:,0])+2];c,r=sph(q);print('sh',s,c,r,h[:,1].max())
    add('hu'+s,'sc'+s,c)
    q=h[h[:,1]<h[:,1].min()+28];cc=q.mean(0);w=np.linalg.svd(q-cc,full_matrices=False)[2][0];w*=np.sign(w[0]);print('elbow axis',s,w)
    lo=h[h[:,1]<h[:,1].min()+16].mean(0);add('ul'+s,'hu'+s,lo,w)
    ra=V('radius',s);ul=V('ulna',s);hd=ra[ra[:,1]>ra[:,1].max()-10].mean(0);ud=ul[ul[:,1]<ul[:,1].min()+14].mean(0)
    ax=(hd-ud);ax/=np.linalg.norm(ax);add('ra'+s,'ul'+s,hd,ax)
    cp=V('capitate',s);wr=(V('lunate',s).mean(0)+V('scaphoid',s).mean(0))/2
    mc={k:V(OR[k]+' metacarpal bone',s) for k in range(1,6)}
    pal=np.cross(mc[2].mean(0)-wr,mc[5].mean(0)-wr);pal/=np.linalg.norm(pal)
    if s=='R':pal=-pal
    fd=mc[3].mean(0)-wr;fd/=np.linalg.norm(fd);wx=np.cross(fd,pal);wx/=np.linalg.norm(wx);print('palm n',s,pal,'hinge',wx)
    add('ha'+s,'ra'+s,wr,wx)
    HP=(pal,wx)
    for nm,(k,_) in FG.items():
        pv=mc[k].mean(0);pr='ha'+s
        for seg in(['proximal','distal'] if k==1 else ['proximal','middle','distal']):
            p=V(f'{seg} phalanx of {nm}',s);a,b=ends(p)
            if np.linalg.norm(a-pv)>np.linalg.norm(b-pv):a,b=b,a
            if k==1: dr=b-a;axx=np.cross(dr,wx);axx=np.cross(axx,dr);ax=pal if False else np.cross(dr/np.linalg.norm(dr),np.cross(wx,dr/np.linalg.norm(dr)));ax=pal*.8+wx*.6
            else: ax=wx
            jn=f'd{k}{seg[0]}'+s;add(jn,pr,a,ax/np.linalg.norm(ax));pr=jn;pv=p.mean(0)
    add('fe'+s,'P',hips[s])
    fe=V('femur',s);q=fe[fe[:,1]<fe[:,1].min()+42];kc=q.mean(0);kc[1]=fe[:,1].min()+24;kc[2]=(q[:,2].min()*.62+q[:,2].max()*.38)
    add('pa'+s,'fe'+s,kc);add('ti'+s,'fe'+s,kc)
    ta=V('talus',s);tc=ta.mean(0);tc[1]=ta[:,1].max()-9;tc[2]=ta[ta[:,1]>ta[:,1].max()-7].mean(0)[2];add('fo'+s,'ti'+s,tc)
    q=np.array([V('proximal phalanx of '+t,s)[V('proximal phalanx of '+t,s)[:,2].argsort()[:8]].mean(0) for t in TG]);add('to'+s,'fo'+s,q.mean(0))
IDX={n:i for i,n in enumerate(N)};print(len(N),'bodies')
# ---- 骨表面點 ----
FT={'L':['L5','L4','L3','L2','L1','T12','T11'],'C':['C7','C6','C5','C4','C3','C2','C1']}
CEN=set('P T H L C C7 C1 C2 T11 T12'.split())
def bodies(tok,s):
    o=[]
    for t in tok:
        if t in FT:o+=FT[t]
        elif t in IDX:o.append(t)
        elif t=='F':o+=[n for n in N if n[0]=='d' and n[-1]==s]
        elif t=='F1':o+=['d1p'+s,'d1d'+s]
        elif t=='F5':o+=[f'd5{x}{s}' for x in 'pmd']
        elif t=='F25':o+=[f'd{k}{x}{s}' for k in(2,3,4,5) for x in 'pmd']
        else:o.append(t+s)
    return o
def bbody(b,s):
    t=bone(b)[1]
    if t.startswith('disk'):return t
    return t if t in IDX else t+s
pts={}
np.random.seed(1)
for b,s,v,f in parts:
    if b in MT:continue
    t=bbody(b,s)
    if t.startswith('disk'):continue
    m=trimesh.Trimesh(v,f,process=False);sp,_=trimesh.sample.sample_surface(m,int(max(300,m.area/18)),seed=1)
    pts.setdefault(t,[]).append(np.r_[v,sp])
for s in'LR': pts['T'].append(V('second rib',s))
kd={k:KD(np.concatenate(v)) for k,v in pts.items()}
def adj(f,n):
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];e=np.r_[e,e[:,::-1]]
    A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A.data[:]=1
    d=np.maximum(np.asarray(A.sum(1)).ravel(),1);return diags(1/d)@A
def weights(b,s,v,f):
    n=len(v)
    if b not in MT:
        t=bbody(b,s)
        W=np.zeros((n,len(N)))
        if t.startswith('disk'):
            u=t[5:];c,k=u[0],int(u[1:]);up=vb(c,k);dn={'C7':'T','T12':'L1','L5':'P'}.get(u) or vb(c,k+1);W[:,IDX[up]]+=.5;W[:,IDX[dn]]+=.5
        else:W[:,IDX[t]]=1
        return W
    bs=bodies(MT[b][3],s) if s!='M' else sorted(set(sum([bodies(MT[b][3],x) for x in'LR'],[])))
    if len(bs)==1:
        W=np.zeros((n,len(N)));W[:,IDX[bs[0]]]=1;return W
    d=np.stack([kd[k].query(v)[0] for k in bs],1)
    w=1/(d+1.5)**4;w/=w.sum(1)[:,None]
    A=adj(f,n)
    for _ in range(8):w=.5*w+.5*(A@w)
    W=np.zeros((n,len(N)));W[:,[IDX[k] for k in bs]]=w;return W
# ---- 肌腱厚度 / 深度層 ----
mm=[p for p in parts if p[0] in MT];M_=merge(mm);own=np.concatenate([np.full(len(p[3]),i) for i,p in enumerate(mm)])
LIMB={'thigh','shank','foot','arm','forearm','hand','hip'}
def tendon(b,v,f):
    typ,_,reg,*_r=MT[b]
    if typ==2:return np.ones(len(v))
    if reg not in LIMB:return np.zeros(len(v))
    m=trimesh.Trimesh(v,f,process=False);n=m.vertex_normals
    h=np.full(len(v),2.);loc,ri,_=m.ray.intersects_location(v-n*.15,-n,multiple_hits=False)
    h[ri]=np.linalg.norm(loc-v[ri],axis=1);h=np.minimum(h,40)
    if np.percentile(h,90)<6:return np.zeros(len(v))
    k=KD(v);nb=k.query_ball_point(v,11);a=np.array([h[i].mean() for i in nb])
    hi=min(8,np.percentile(a,75)*.62);lo=hi*.55
    t=1-np.clip((a-lo)/(hi-lo),0,1);t=t*t*(3-2*t);A=adj(f,len(v))
    for _ in range(3):t=.5*t+.5*(A@t)
    return t
LY={}
for i,(b,s,v,f) in enumerate(mm):
    m=trimesh.Trimesh(v,f,process=False);k=np.linspace(0,len(f)-1,min(len(f),240)).astype(int)
    c=m.triangles_center[k]+m.face_normals[k]*.4;d=m.face_normals[k]
    loc,ri,ti=M_.ray.intersects_location(c,d,multiple_hits=False)
    hit=np.zeros(len(k),bool);ok=np.linalg.norm(loc-c[ri],axis=1)<70;hit[ri[ok]]=True
    LY.setdefault(b,[]).append(1-hit.mean())
LY={b:np.mean(x) for b,x in LY.items()}
L2='''gluteus medius|semimembranosus|short head of biceps femoris|vastus intermedius|adductor longus|adductor brevis|pectineus|soleus|plantaris|extensor hallucis longus|fibularis brevis|flexor accessorius|internal oblique|rectus abdominis|pyramidalis|rhomboid major|rhomboid minor|levator scapulae|splenius capitis|splenius cervicis|serratus posterior inferior|serratus posterior superior|pectoralis minor|subclavius|supraspinatus|teres minor|coracobrachialis|brachialis|medial head of triceps brachii|humeroulnar head of flexor digitorum superficialis|radial head of flexor digitorum superficialis|extensor carpi radialis brevis|scalenus anterior|scalenus medius|scalenus posterior|sternohyoid|omohyoid|iliocostalis lumborum|iliocostalis thoracis|iliocostalis cervicis|longissimus thoracis|longissimus cervicis|longissimus capitis|spinalis thoracis|spinalis cervicis|semispinalis capitis|external intercostal muscle|abductor pollicis longus|extensor pollicis brevis|extensor pollicis longus|flexor digitorum longus|sacrotuberous ligament|temporalis|extensor digitorum brevis|extensor hallucis brevis|sternothyroid|thyrohyoid|mylohyoid|buccinator|teres major|serratus anterior'''.split('|')
L3='''gluteus minimus|piriformis|gemellus inferior|gemellus superior|obturator externus|obturator internus|quadratus femoris|iliacus|psoas major|iliococcygeus|pubococcygeus|puborectalis|coccygeus|tendinous arch of levator ani|adductor magnus|adductor minimus|popliteus|tibialis posterior|flexor hallucis longus|transversus abdominis|diaphragm|quadratus lumborum|multifidus|semispinalis thoracis|semispinalis cervicis|internal intercostal muscle|innermost intercostal muscle|transversus thoracis|obliquus capitis inferior|obliquus capitis superior|rectus capitis posterior major|rectus capitis posterior minor|rectus capitis anterior|rectus capitis lateralis|longus capitis|subscapularis|supinator|pronator quadratus|flexor digitorum profundus|flexor pollicis longus|extensor indicis|ulnar head of pronator teres|geniohyoid|medial pterygoid|upper head of lateral pterygoid|lower head of lateral pterygoid|interosseous membrane of forearm|interosseous membrane of leg|long plantar ligament|oblique head of adductor hallucis|transverse head of adductor hallucis|corrugator supercilii'''.split('|')
for q in L2+L3:assert q in MT,q
lay=lambda b:3 if b in L3 or 'rotator' in b or 'inters' in b or 'intertrans' in b or 'levatores' in b or 'longus colli' in b or 'lumbrical' in b or 'plantar inteross' in b else 2 if b in L2 else 1
# ---- 中心線 ----
def cline(v,k):
    c=v.mean(0);w=np.linalg.svd(v-c,full_matrices=False)[2][0];t=(v-c)@w;q=np.linspace(np.percentile(t,1.5),np.percentile(t,98.5),k)
    h=(q[1]-q[0])*.6;return np.array([v[np.abs(t-x)<=max(h,np.abs(t-x).min()+1e-6)].mean(0) for x in q])
def top4(W):
    i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1)[:,None];q=np.floor(w*255+.5).astype(int);q[:,0]+=255-q.sum(1);i[q==0]=0;return i.astype(np.uint8),q.astype(np.uint8)
order={0:0,1:1,2:2}
info=[];Wd={}
for p in parts: p.append(MT[p[0]][0] if p[0] in MT else 0)
parts.sort(key=lambda p:(p[4],p[0],p[1]))
lo=np.array([-340,-12,-60.]);sc=np.array([680,1700,300.])/16383
allv=np.concatenate([p[2] for p in parts]);print('bbox',allv.min(0),allv.max(0));lo=allv.min(0)-1;sc=(allv.max(0)+1-lo)/16383
bp,bi,bj,bw,bt=[],[],[],[],[];vo=io=0
import collections
for b,s,v,f,typ in parts:
    # 依三角形順序重排頂點
    c=v[f].mean(1);key=np.lexsort((c[:,0]//25,c[:,2]//25,c[:,1]//12));f=f[key]
    u,first=np.unique(f.ravel(),return_index=True);od=u[np.argsort(first)];mp=np.empty(len(v),int);mp[od]=np.arange(len(od));v=v[od];f=mp[f]
    W=weights(b,s,v,f);ix,wq=top4(W);Wd[(b,s)]=(v,ix,wq)
    tn=tendon(b,v,f) if typ else np.zeros(len(v))
    bp.append(np.round((v-lo)/sc).astype(np.int32));bi.append(f.astype(np.int32));bj.append(ix);bw.append(wq);bt.append(np.round(tn*255).astype(np.uint8))
    d=dict(b=b,s=s,t=typ,v=[vo,len(v)],i=[io,f.size],c=[round(x) for x in v.mean(0)])
    if typ:
        _,z,reg,_,act,fn=MT[b];d.update(z=z,r=reg,a=act,f=fn,l=lay(b))
        cl=cline(v,7);k=KD(v);_,q=k.query(cl);d['L']=[[*[round(float(x),1) for x in cl[i]],*[int(x) for x in ix[q[i]]],*[int(x) for x in wq[q[i]]]] for i in range(7)]
    else:d['z']=bone(b)[0]
    info.append(d);vo+=len(v);io+=f.size
print('verts',vo,'tris',io//3,collections.Counter(p[4] for p in parts))
# ---- 鏈 ----
pid={(d['b'],d['s']):i for i,d in enumerate(info)}
chains=[]
from scipy.interpolate import splprep,splev
for cid,z,en,cat,col,ev,ds,mem in CH:
    o=dict(id=cid,z=z,en=en,cat=cat,col=col,ev=ev,ds=ds,m={},tr={},seq=[])
    for s in'LR':
        ids=[];path=[];it=[x.strip() for x in mem.split(';')]
        lines=[]
        for x in it:
            sk=x[0]=='-';x=x.lstrip('-');sd,b=x.split(' ',1);ss={'s':s,'o':'R' if s=='L' else 'L','m':'M'}[sd];ids.append(pid[(b,ss)])
            if s=='R' and not sk:o['seq'].append(MT[b][1]+('（對側）' if sd=='o' else ''))
            if not sk:lines.append((b,ss,cline(Wd[(b,ss)][0],5)))
        o['m'][s]=ids
        if len(lines)>1:
            for i,(b,ss,l) in enumerate(lines):
                if b=='aponeurosis of epicranius':
                    l=l[np.argsort(l[:,2])];sg=1 if s=='L' else -1;v=Wd[(b,ss)][0];l=[]
                    for zq in np.linspace(v[:,2].min()+25,v[:,2].max()-20,5):
                        q=v[(abs(v[:,2]-zq)<14)&(abs(v[:,0]-sg*18)<16)];l.append(q[q[:,1].argmax()] if len(q) else v[abs(v[:,2]-zq).argmin()])
                    l=np.array(l)
                if b=='thoracolumbar fascia': 
                    sg=1 if s=='L' else -1;v=Wd[(b,ss)][0];tg=np.array([[sg*16,1010,0],[-sg*16,960,0]]);l=np.array([v[np.linalg.norm(v[:,:2]-q[:2],axis=1).argmin()] for q in tg])
                if b=='diaphragm':
                    sg=1 if s=='L' else -1;v=Wd[(b,ss)][0];q=v[abs(v[:,0]-sg*25)<14];l=np.array([q[abs(q[:,1]-y).argmin()] for y in(q[:,1].min()+20,q[:,1].max()-25)])
                FX={'latissimus dorsi':[(150,1240),(125,1180),(85,1110),(48,1050)],'gluteus maximus':[(35,925),(70,885),(105,840),(128,800)],'external oblique':[(135,1085),(120,1040),(85,990),(45,945)],'internal oblique':[(25,975),(60,950),(100,930)],'transverse part of trapezius':[(12,1330),(60,1345),(120,1360)],'sternocostal part of pectoralis major':[(30,1230),(80,1250),(130,1280)],'abdominal part of pectoralis major':[(140,1275),(100,1220),(70,1180)]}
                if b in FX and not(cid=='ll' or cid=='ifl' and b!='latissimus dorsi'):
                    v=Wd[(b,ss)][0];sg=1 if ss=='L' else -1;fr=b not in('latissimus dorsi','gluteus maximus','transverse part of trapezius');l=[]
                    for x_,y_ in FX[b]:
                        dd=np.hypot(v[:,0]-sg*x_,v[:,1]-y_);q=v[dd<dd.min()+9];l.append(q[(q[:,2]*(1 if fr else -1)).argmax()])
                    l=np.array(l)
                if not path:
                    nx=lines[1][2].mean(0)
                    if np.linalg.norm(l[0]-nx)<np.linalg.norm(l[-1]-nx):l=l[::-1]
                elif np.linalg.norm(l[-1]-path[-1])<np.linalg.norm(l[0]-path[-1]):l=l[::-1]
                path+=list(l)
            path=np.array(path);keep=[0]+[i for i in range(1,len(path)) if np.linalg.norm(path[i]-path[i-1])>6];path=path[keep]
            tck,_=splprep(path.T,s=len(path)*90,k=3);pp=np.array(splev(np.linspace(0,1,56),tck)).T
            vs=np.concatenate([Wd[(b,ss)][0] for b,ss,_ in lines]);ji=np.concatenate([Wd[(b,ss)][1] for b,ss,_ in lines]);jw=np.concatenate([Wd[(b,ss)][2] for b,ss,_ in lines])
            _,q=KD(vs).query(pp)
            o['tr'][s]=[[*[round(float(x),1) for x in pp[i]],*map(int,ji[q[i]]),*map(int,jw[q[i]])] for i in range(56)]
    chains.append(o)
# ---- 打包 ----
P=np.concatenate(bp);F=np.concatenate(bi);dP=np.diff(P,axis=0,prepend=0).astype(np.int16)
def split(a): u=a.astype(np.int16).view(np.uint16);zz=((a.astype(np.int32)<<1)^(a.astype(np.int32)>>31)).astype(np.uint16);return (zz&255).astype(np.uint8),(zz>>8).astype(np.uint8)
secs=[]
for k in range(3):secs+=list(split(dP[:,k]))
flat=[];
for f in bi:
    a=f.ravel();hw=np.maximum.accumulate(np.r_[0,a[:-1]+1]);flat.append(hw-a)  # >=0 : 高水位差
g=np.concatenate(flat);assert g.min()>=0 and g.max()<65536
g=g.reshape(-1,3)
for k in range(3):secs+=[(g[:,k]&255).astype(np.uint8),(g[:,k]>>8).astype(np.uint8)]
JJ=np.concatenate(bj);WW=np.concatenate(bw)
for k in range(4):secs.append(JJ[:,k])
for k in range(4):secs.append(WW[:,k])
secs.append(np.concatenate(bt))
hdr=dict(nv=vo,nf=io//3,lo=lo.tolist(),sc=sc.tolist(),joints=[[n,IDX[J[n][0]] if J[n][0] else -1,[round(float(x),2) for x in J[n][1]],[round(float(x),4) for x in J[n][2]] if J[n][2] is not None else 0] for n in N],parts=info,chains=chains,
 sole={s:[[round(float(x),1) for x in q] for q in (lambda c,m1,m5,t:[c[c[:,1].argmin()],[c[:,0].mean(),c[:,1].min(),c[:,2].min()+6],m1[m1[:,1].argmin()],m5[m5[:,1].argmin()],t[t[:,2].argmax()]])(V('calcaneus',s),V('sesamoid bone of foot',s),V('fifth metatarsal bone',s),V('distal phalanx of big toe',s))] for s in'LR'})
h=json.dumps(hdr,ensure_ascii=False,separators=(',',':')).encode()
raw=np.array([len(h)],'<u4').tobytes()+h+b''.join(s.tobytes() for s in secs)
z=gzip.compress(raw,9);import base64,os
os.makedirs('/home/claude/site',exist_ok=True)
json.dump({"format":"gzip+base64","data":base64.b64encode(z).decode()},open('/home/claude/site/anatomy.json','w'))
print('hdr',len(h),'raw',len(raw),'gz',len(z))
