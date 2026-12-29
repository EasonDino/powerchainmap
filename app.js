{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],D2=Math.PI/180;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fail=m=>{$('#load').hidden=false;$('#lt').textContent=m;$('#lb').parentNode.hidden=true};
const REG={face:'臉部',neck:'頸部',trunk:'背部與肋間',core:'腹部與骨盆底',shoulder:'肩胸',arm:'上臂',forearm:'前臂',hand:'手',hip:'髖臀',thigh:'大腿',shank:'小腿',foot:'足'};
const CAT={fascia:'筋膜線',arm:'手臂線',sling:'功能線與斜向鏈',kinetic:'動力鏈分群'};
// ---------- 狀態 ----------
const S={sel:[],side:'R',motion:'walk',t:.42,play:!matchMedia('(prefers-reduced-motion:reduce)').matches,speed:.5,color:'chain',ghost:'ghost',lay:{bone:1,l1:1,l2:1,l3:1,ten:1,line:1},reg:{},hid:new Set(),pick:-1,cu:{side:'R'},tab:'train',ex:'t_pistol',sore:'',ty:'sport',ok:{},fl:new Set(),rx:-1};
for(const k in REG)S.reg[k]=1;
const CU=[['hip','髖屈曲',-25,120],['hab','髖外展',-15,45],['hrot','髖外旋',-35,45],['knee','膝屈曲',0,140],['ank','踝背屈',-45,30],['sh','肩屈曲',-50,175],['shab','肩外展',-5,170],['shrot','肩外旋',-70,85],['el','肘屈曲',0,145],['wr','腕屈曲',-65,70],['tf','軀幹前彎',-30,75],['tl','軀幹左側彎',-35,35],['tr','軀幹左轉',-45,45],['pf','骨盆前傾',-20,60],['nk','頸前屈',-45,45],['nr','頭左轉',-70,70]];
const MID=new Set(['tf','tl','tr','pf','pl','pr','nk','nr','fly','fitw','ct','nl']);
async function load(){
 const r=await fetch('anatomy.json');if(!r.ok)throw Error('HTTP '+r.status);
 let txt;
 if(r.body){const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('#lt').textContent='載入骨骼與肌肉網格 '+(n/1048576).toFixed(1)+' MB';$('#lb').style.width=Math.min(100,n/28500)+'%'}txt=await new Blob(ch).text()}else txt=await r.text();
 $('#lt').textContent='組裝模型';
 const b=atob(JSON.parse(txt).data),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);
 return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
function start(raw){
 const T=THREE,hl=new DataView(raw.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+hl)));
 let o=4+hl;const nv=H.nv,nf=H.nf,take=n=>{const a=raw.subarray(o,o+n);o+=n;return a};
 // ---------- 解碼網格 ----------
 const pos=new Float32Array(nv*3);
 for(let k=0;k<3;k++){const a=take(nv),b=take(nv);let c=0;for(let i=0;i<nv;i++){const z=a[i]|b[i]<<8;c+=(z>>1)^-(z&1);pos[i*3+k]=H.lo[k]+c*H.sc[k]}}
 const dl=[];for(let k=0;k<3;k++)dl.push([take(nf),take(nf)]);
 const J=[0,1,2,3].map(()=>take(nv)),W=[0,1,2,3].map(()=>take(nv)),ten=take(nv).slice();
 const idx=new Uint32Array(nf*3),PT=H.parts,np=PT.length,pid=new Float32Array(nv),ji=new Uint8Array(nv*4),jw=new Uint8Array(nv*4);
 for(let k=0;k<4;k++)for(let i=0;i<nv;i++){ji[i*4+k]=J[k][i];jw[i*4+k]=W[k][i]}
 PT.forEach((p,n)=>{let hw=0;const a=p.i[0],b=a+p.i[1];for(let i=a;i<b;i++){const f=i/3|0,c=i%3,v=hw-(dl[c][0][f]|dl[c][1][f]<<8);idx[i]=v+p.v[0];if(v>=hw)hw=v+1}for(let i=0;i<p.v[1];i++)pid[p.v[0]+i]=n});
 const nm=new Float32Array(nv*3);
 for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){nm[q]+=x;nm[q+1]+=y;nm[q+2]+=z}}
 const n8=new Int8Array(nv*4);for(let i=0;i<nv;i++){const x=nm[i*3],y=nm[i*3+1],z=nm[i*3+2],l=Math.hypot(x,y,z)||1;n8[i*4]=x/l*127;n8[i*4+1]=y/l*127;n8[i*4+2]=z/l*127}
 // ---------- 場景 ----------
 const cv=$('#cv'),gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
 gl.setClearColor(0,0);let dpr=Math.min(devicePixelRatio||1,2);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,50,20000);
 const nb=H.joints.length,mt=new Float32Array(nb*12),mtex=new T.DataTexture(mt,3,nb,T.RGBAFormat,T.FloatType);mtex.needsUpdate=true;
 // 每塊結構: 列0 顏色+發光, 列1 纖維方向+類型
 const pd=new Float32Array(np*8),ptex=new T.DataTexture(pd,np,2,T.RGBAFormat,T.FloatType);
 const at={position:new T.BufferAttribute(pos,3),normal:new T.BufferAttribute(n8,4,true),ji:new T.BufferAttribute(ji,4),jw:new T.BufferAttribute(jw,4,true),pid:new T.BufferAttribute(pid,1),ten:new T.BufferAttribute(ten,1,true)};
 const VS=`precision highp sampler2D;uniform sampler2D mtex,ptex;in vec4 ji,jw;in float pid,ten;out vec3 vN,vP,vR;out vec4 vC;flat out vec4 vF;out float vT;flat out float vI;
 void main(){mat4 m=mat4(0.);for(int k=0;k<4;k++){int j=int(ji[k]+.5);m+=jw[k]*mat4(texelFetch(mtex,ivec2(0,j),0),texelFetch(mtex,ivec2(1,j),0),texelFetch(mtex,ivec2(2,j),0),vec4(0,0,0,1));}
 vec4 p=vec4(position,1.)*m;vec3 n=normal.xyz*mat3(m);vN=normalize(normalMatrix*n);vec4 v=modelViewMatrix*vec4(p.xyz,1.);vP=v.xyz;vR=position;int q=int(pid+.5);vC=texelFetch(ptex,ivec2(q,0),0);vF=texelFetch(ptex,ivec2(q,1),0);vT=ten;vI=pid;gl_Position=projectionMatrix*v;}`;
 const FS=`uniform float ghost;in vec3 vN,vP,vR;in vec4 vC;flat in vec4 vF;in float vT;flat in float vI;out vec4 O;
 float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 n=normalize(vN),e=normalize(-vP);if(!gl_FrontFacing)n=-n;vec3 c=vC.rgb;float ty=vF.w;
 if(ghost>.5){float f=1.-abs(dot(n,e));f=f*f;O=vec4(mix(vec3(.62,.42,.42),vec3(1.,.85,.8),f),0.075+.4*f);return;}
 float sp=.18;
 if(ty>.5){float s=dot(vR,vF.xyz);vec3 q=(vR-s*vF.xyz)*.62+vF.xyz*s*.035;float fd=clamp(1.6-length(fwidth(q))*1.6,0.,1.);float st=ns(q)*.65+ns(q*2.1)*.35;c*=1.+(st-.5)*.62*fd;
  float t=ty>1.5?1.:vT;vec3 tc=mix(vec3(.93,.87,.77),vC.rgb,ty>1.5?.42:.3);tc*=1.+(st-.5)*.22*fd;c=mix(c,tc,t);sp=mix(.22,.42,t);}
 vec3 L=normalize(vec3(.45,.75,.7)),L2=normalize(vec3(-.8,.1,.35));float d=max(dot(n,L),0.),d2=max(dot(n,L2),0.),up=n.y*.5+.5;
 vec3 r=c*(vec3(.34,.29,.32)+vec3(.13,.1,.09)*up+d*vec3(.86,.82,.78)+d2*vec3(.2,.2,.27));
 r+=sp*pow(max(dot(n,normalize(L+e)),0.),38.)*vec3(1.,.95,.9);r+=pow(1.-max(dot(n,e),0.),3.5)*vec3(.3,.2,.19);
 r+=c*vC.a*.75;O=vec4(pow(clamp(r,0.,1.),vec3(.88)),1.);}`;
 const uni={mtex:{value:mtex},ptex:{value:ptex}},mk=(g,x)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{...uni,ghost:{value:g}},...x});
 // normal 為 vec4，覆寫 three 預設宣告
 const mkMesh=(mat,ro)=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const ix=new T.BufferAttribute(new Uint32Array(idx.length),1);ix.setUsage(T.DynamicDrawUsage);g.setIndex(ix);g.setDrawRange(0,0);const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=ro;sc.add(m);return m};
 const mO=mkMesh(mk(0,{}),0),mD=mkMesh(mk(1,{colorWrite:false}),1),mG=new T.Mesh(mD.geometry,mk(1,{transparent:true,depthWrite:false,depthFunc:T.LessEqualDepth}));mG.frustumCulled=false;mG.renderOrder=2;sc.add(mG);
 const pkM=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:`in vec3 vN,vP,vR;in vec4 vC;flat in vec4 vF;in float vT;flat in float vI;out vec4 O;void main(){float i=vI+1.;O=vec4(mod(i,256.)/255.,floor(i/256.)/255.,0.,1.);}`,side:T.DoubleSide,uniforms:uni});
 // 地面
 const gm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{off:{value:new T.Vector2()},foot:{value:new T.Vector4()},bl:{value:1}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'varying vec3 w;uniform vec2 off;uniform vec4 foot;uniform float bl;void main(){vec2 p=(w.xz+off)/250.;vec2 g=abs(fract(p-.5)-.5)/fwidth(p);float l=1.-min(min(g.x,g.y)/1.3,1.);float r=length(w.xz-foot.zw)/1500.;float a=l*.3*smoothstep(1.,.15,r);float s=exp(-dot(w.xz-foot.xy,w.xz-foot.xy)/52000.)*.5*bl;gl_FragColor=vec4(mix(vec3(1.,.82,.76),vec3(.05,.02,.03),s/(s+a+.001)),max(a,s));}'});
 const gr=new T.Mesh(new T.CircleGeometry(2600,48),gm);gr.rotation.x=-Math.PI/2;gr.position.y=-1;gr.renderOrder=-1;sc.add(gr);
 // 槓鈴
 const bar=new T.Group();{const m=new T.MeshBasicMaterial({color:0xb9aeb0}),d=new T.MeshBasicMaterial({color:0x3f3338}),e=new T.MeshBasicMaterial({color:0x6a565d});const cy=(r,l,x,mm)=>{const c=new T.Mesh(new T.CylinderGeometry(r,r,l,28),mm);c.rotation.z=Math.PI/2;c.position.x=x;bar.add(c)};cy(13,1500,0,m);for(const s of[-1,1]){cy(150,40,s*640,d);cy(96,46,s*640,e);cy(24,90,s*690,m)}}sc.add(bar);
 const gear=new T.Group();sc.add(gear);
 // 走線
 const NT=56,RS=5,tracks=[];
 const tubeIdx=[];for(let i=0;i<NT-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;tubeIdx.push(a,b,a+RS,b,b+RS,a+RS)}
 function newTrack(c,s){const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(NT*RS*3),3),u=new Float32Array(NT*RS);for(let i=0;i<u.length;i++)u[i]=(i/RS|0)/(NT-1);g.setAttribute('position',p);g.setAttribute('u',new T.BufferAttribute(u,1));g.setIndex(tubeIdx);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{c:{value:new T.Color(c.col)},t:{value:0},k:{value:0}},vertexShader:'attribute float u;varying float v;void main(){v=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;uniform vec3 c;uniform float t,k;void main(){float f=fract(v*5.-t);float s=smoothstep(.55,.95,f)*smoothstep(1.,.95,f);gl_FragColor=vec4(mix(mix(c,vec3(1.),.25),vec3(1.),s),.62+.38*s);}'}));
  m.frustumCulled=false;m.renderOrder=9;sc.add(m);return{m,c,s,pts:c.tr[s]}}
 const marks=[0,1,2,3].map(()=>{const g=new T.Group(),mk=(r,o,c)=>{const m=new T.Mesh(new T.SphereGeometry(r,20,14),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false}));m.renderOrder=c===0xffffff?12:11;g.add(m)};mk(15,1,0xffffff);mk(36,.55,0x1fe0c8);g.visible=false;sc.add(g);return g});
 // ---------- 骨架 ----------
 const BI={};H.joints.forEach((j,i)=>BI[j[0]]=i);
 const wq=H.joints.map(()=>new T.Quaternion()),wt=H.joints.map(()=>new T.Vector3()),lq=H.joints.map(()=>new T.Quaternion()),pv=H.joints.map(j=>new T.Vector3(...j[2])),ax=H.joints.map(j=>j[3]?new T.Vector3(...j[3]):new T.Vector3(1,0,0));
 const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3();
 const R=(q,a,d)=>q.multiply(q1.setFromAxisAngle(a,d*D2));
 const LS=['L5','L4','L3','L2','L1','T12','T11','T'],LF=[.13,.13,.13,.12,.11,.09,.07,.22],LR=[.03,.04,.04,.04,.05,.12,.16,.52],NS=['C7','C6','C5','C4','C3','C2','C1','H'],NF=[.13,.14,.14,.13,.1,.08,.06,.22],NR=[.07,.08,.08,.08,.08,.08,.48,.05];
 function chain(i){const p=H.joints[i][1];if(p<0){wq[i].copy(lq[i]);wt[i].copy(pv[i]).applyQuaternion(wq[i]).negate().add(pv[i]);return}wq[i].copy(wq[p]).multiply(lq[i]);v1.copy(pv[i]).applyQuaternion(wq[p]).add(wt[p]);wt[i].copy(pv[i]).applyQuaternion(wq[i]).negate().add(v1)}
 const yaw=new T.Quaternion();
 function leg(p,s){const g=s==='L'?1:-1,q=k=>p[k+s]||0;let i=BI['fe'+s];lq[i].identity();R(lq[i],X,-q('hip'));R(lq[i],Z,g*q('hab'));R(lq[i],Y,g*q('hrot'));chain(i);
  i=BI['pa'+s];lq[i].identity();R(lq[i],X,q('knee')*.6);chain(i);i=BI['ti'+s];lq[i].identity();R(lq[i],X,q('knee'));chain(i);const ti=i;
  i=BI['fo'+s];lq[i].identity();R(lq[i],X,-q('ank'));const w=q('flat');if(w>0){v1.set(0,0,1).applyQuaternion(wq[BI['fe'+s]]);v2.set(1,0,0).applyQuaternion(wq[ti]);const h=Math.atan2(-v2.z,v2.x);yaw.setFromAxisAngle(Y,h);q2.copy(wq[ti]).invert().multiply(yaw);lq[i].slerp(q2,Math.min(w,1))}chain(i);
  i=BI['to'+s];lq[i].identity();R(lq[i],X,-q('toe'));chain(i)}
 const sole=(s,k,out)=>{const b=BI[(k===4?'to':'fo')+s];return out.set(...H.sole[s][k]).applyQuaternion(wq[b]).add(wt[b])};
 const low=s=>{let m=1e9;for(let k=0;k<5;k++)m=Math.min(m,sole(s,k,v2).y);return m};
 const restLow={L:Math.min(...H.sole.L.map(a=>a[1])),R:Math.min(...H.sole.R.map(a=>a[1]))};
 // 躺臥、跪姿：以骨骼極值點加上軟組織厚度求地面高度
 const CP=[];{const by={},dirs=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(a||b||c)dirs.push([a,b,c]);PT.forEach(p=>{if(p.t||p.z.startsWith('椎間盤'))return;const b=ji[p.v[0]*4],n=H.joints[b][0];if(n[0]==='d'||n.startsWith('pa'))return;const e=by[b]=by[b]||dirs.map(()=>[-1e9,0]);for(let i=p.v[0];i<p.v[0]+p.v[1];i++)dirs.forEach((d,k)=>{const v=pos[i*3]*d[0]+pos[i*3+1]*d[1]+pos[i*3+2]*d[2];if(v>e[k][0])e[k]=[v,i]})});for(const b in by){const n=H.joints[b][0],pad=n==='P'?28:n==='T'?14:/^fe/.test(n)?8:4;for(const i of new Set(by[b].map(e=>e[1])))CP.push([+b,new T.Vector3(pos[i*3],pos[i*3+1],pos[i*3+2]),pad])}}
 let lastBelt=null,belt=0;const root=new T.Vector3();
 function fk(p,mo){
  const m=k=>p[k]||0;let i=0;lq[0].identity();R(lq[0],Y,m('pr'));R(lq[0],X,m('pf'));R(lq[0],Z,m('pl'));chain(0);
  LS.forEach((n,k)=>{const i=BI[n]??BI.T;lq[i].identity();R(lq[i],Y,m('tr')*LR[k]);R(lq[i],X,m('tf')*LF[k]);R(lq[i],Z,-m('tl')*LF[k]);chain(i)});
  NS.forEach((n,k)=>{const i=BI[n];lq[i].identity();R(lq[i],Y,m('nr')*NR[k]);R(lq[i],X,m('nk')*NF[k]+m('ct')*[4,4,3,1,-1,-3,-4,-7][k]);R(lq[i],Z,-m('nl')*NF[k]);chain(i)});
  for(const s of'LR'){const g=s==='L'?1:-1,q=k=>p[k+s]||0;
   q3.identity();R(q3,Y,-g*q('shhz'));R(q3,X,-q('sh'));R(q3,Z,g*q('shab'));v1.set(0,-1,0).applyQuaternion(q3);const el=Math.acos(Math.max(-1,Math.min(1,-v1.y)))/D2,up=Math.max(0,el-28)*.34;R(q3,Y,g*q('shrot'));
   i=BI['cl'+s];lq[i].identity();R(lq[i],Y,-g*(q('sp')*.8+Math.max(0,q('sh'))*.03));R(lq[i],Z,g*up*.38);chain(i);q2.copy(lq[i]);
   i=BI['sc'+s];lq[i].identity();R(lq[i],Y,-g*q('sp')*.3);R(lq[i],Z,g*up*.62);chain(i);q2.multiply(lq[i]).invert();
   i=BI['hu'+s];lq[i].copy(q2).multiply(q3);chain(i);
   i=BI['ul'+s];lq[i].identity();R(lq[i],ax[i],-q('el'));chain(i);i=BI['ra'+s];lq[i].identity();R(lq[i],ax[i],-g*q('pro'));chain(i);
   i=BI['ha'+s];lq[i].identity();R(lq[i],ax[i],-q('wr'));chain(i);
   for(let f=1;f<6;f++)for(const c of f===1?'pd':'pmd'){i=BI['d'+f+c+s];lq[i].identity();R(lq[i],ax[i],-q('fin')*(f===1?.35:c==='p'?.8:c==='m'?1:.6));chain(i)}
   leg(p,s)}
  if(mo.fit&&m('fitw')>0){const s=mir(mo)?(mo.fit==='L'?'R':'L'):mo.fit,o=s==='L'?'R':'L',k='knee'+s,k0=p[k]||0,q0=low(o)-restLow[o];let a=k0;for(let n=0;n<7;n++){p[k]=a;leg(p,s);const e=low(s)-restLow[s]-q0;if(Math.abs(e)<1)break;p[k]=a+3;leg(p,s);const d=(low(s)-restLow[s]-q0-e)/3;a=Math.max(0,Math.min(140,a-Math.max(-22,Math.min(22,e/(Math.abs(d)<.4?(d<0?-.4:.4):d)))))}p[k]=k0+(a-k0)*Math.min(1,m('fitw'));leg(p,s)}
  const lL=low('L')-restLow.L,lR=low('R')-restLow.R;root.set(0,-Math.min(lL,lR)+m('fly'),0);if(!mo.gnd){v2.set(0,745,45).applyQuaternion(wq[0]).add(wt[0]);if(v2.y+root.y<25)root.y=25-v2.y}
  if(mo.gnd){let y=1e9;for(const[b,c,pad]of CP)y=Math.min(y,v2.copy(c).applyQuaternion(wq[b]).y+wt[b].y-pad);root.y=-y}
  if(mo.pin){const w0=mo._pin(p._t),w=mir(mo)?{L:w0.R,R:w0.L}:w0;let sx=0,sz=0;for(const s of'LR'){const a=w[s];if(!a)continue;sole(s,2,v2);sx+=a*(v2.x-H.sole[s][2][0]);sz+=a*(v2.z-H.sole[s][2][2])}root.x=-sx;root.z=-sz}
  // 跑步機地面：以最低的腳決定位移
  if(mo.hold){const sw=mir(mo),other=s=>s==='L'?'R':'L';let j=mo.hold[0];if(sw)j=j.slice(0,-1)+(/[LR]$/.test(j)?other(j.slice(-1)):j.slice(-1));const b=BI[j];v2.copy(pv[b]).applyQuaternion(wq[b]).add(wt[b]);root.set(pv[b].x-v2.x,mo.hold[1]-v2.y,mo.hold[2]-v2.z);
   for(const k in mo.ik||{}){const s=sw?other(k):k,n=BI[mo.ik[k]+s];let y=m('fy'+s)-root.y,z=m('fz'+s)-root.z;if(mo.ik[k]==='fo'){const f=BI['fe'+s];v2.copy(pv[f]).applyQuaternion(wq[f]).add(wt[f]);const dy=y-v2.y,dz=z-v2.z,r=748/Math.hypot(dy,dz);if(r<1){y=v2.y+dy*r;z=v2.z+dz*r}}
    const h0=m('hip'+s),k0=m('knee'+s);let h=h0,kn=Math.max(8,k0);const at=(a,c)=>{p['hip'+s]=a;p['knee'+s]=c;leg(p,s);return v2.copy(pv[n]).applyQuaternion(wq[n]).add(wt[n])};
    for(let it=0;it<16;it++){let v=at(h,kn);const ey=v.y-y,ez=v.z-z;if(Math.abs(ey)+Math.abs(ez)<1)break;v=at(h+1,kn);const a=v.y-y-ey,c=v.z-z-ez;v=at(h,kn+1);const bb=v.y-y-ey,d=v.z-z-ez,det=a*d-bb*c;if(Math.abs(det)<1e-3){kn+=4;continue}h=Math.max(-45,Math.min(135,h-Math.max(-20,Math.min(20,(ey*d-bb*ez)/det))));kn=Math.max(2,Math.min(152,kn-Math.max(-20,Math.min(20,(a*ez-ey*c)/det))))}
    const w=mo.ch['ikw'+k]?m('ikw'+s):1;at(h0+(h-h0)*w,k0+(kn-k0)*w)}}
  if(mo.belt){const s=lL<lR?'L':'R',k=[0,2,3,4].reduce((a,b)=>sole(s,a,v1).y<sole(s,b,v2).y?a:b);sole(s,k,v2);const key=s+k;if(lastBelt&&lastBelt.key===key&&m('fly')<2){const d=v2.z-lastBelt.z;if(Math.abs(d)<150)lastBelt.v=d;}belt-=lastBelt?.v&&S.play?lastBelt.v:0;lastBelt={key,z:v2.z,v:lastBelt?.v||0}}
  for(let i=0;i<nb;i++){wt[i].add(root);const q=wq[i],x=q.x,y=q.y,z=q.z,w=q.w,t=wt[i],b=i*12;mt[b]=1-2*(y*y+z*z);mt[b+1]=2*(x*y-z*w);mt[b+2]=2*(x*z+y*w);mt[b+3]=t.x;mt[b+4]=2*(x*y+z*w);mt[b+5]=1-2*(x*x+z*z);mt[b+6]=2*(y*z-x*w);mt[b+7]=t.y;mt[b+8]=2*(x*z-y*w);mt[b+9]=2*(y*z+x*w);mt[b+10]=1-2*(x*x+y*y);mt[b+11]=t.z}
  mtex.needsUpdate=true}
 const sk=(a,out)=>{let x=0,y=0,z=0;for(let k=0;k<4;k++){const w=a[7+k]/255;if(!w)continue;const b=a[3+k]*12;x+=w*(mt[b]*a[0]+mt[b+1]*a[1]+mt[b+2]*a[2]+mt[b+3]);y+=w*(mt[b+4]*a[0]+mt[b+5]*a[1]+mt[b+6]*a[2]+mt[b+7]);z+=w*(mt[b+8]*a[0]+mt[b+9]*a[1]+mt[b+10]*a[2]+mt[b+11])}out[0]=x;out[1]=y;out[2]=z;return out};
 // ---------- 動作取樣 ----------
 function curve(k){k=k.filter((a,i)=>!(i===k.length-1&&a[0]===1&&k[0][0]===0));const n=k.length;if(n===1)return()=>k[0][1];
  const x=k.map(a=>a[0]),y=k.map(a=>a[1]),dx=[],sl=[],m=[];for(let i=0;i<n;i++){const j=(i+1)%n;dx[i]=(x[j]-x[i]+1)%1||1;sl[i]=(y[j]-y[i])/dx[i]}
  for(let i=0;i<n;i++){const p=(i+n-1)%n,a=sl[p],b=sl[i];m[i]=a*b<=0?0:3*(dx[p]+dx[i])/((2*dx[i]+dx[p])/a+(dx[i]+2*dx[p])/b)}
  return t=>{t=((t%1)+1)%1;let i=n-1;for(let j=0;j<n;j++)if(x[j]<=t)i=j;if(t<x[0])i=n-1;const j=(i+1)%n,h=dx[i],u=((t-x[i]+1)%1)/h,a=u*u,b=a*u;return(2*b-3*a+1)*y[i]+(b-2*a+u)*h*m[i]+(-2*b+3*a)*y[j]+(b-a)*h*m[j]}}
 const bump=a=>typeof a==='number'?()=>a:t=>{let s=.04;for(const[c,w,h]of a){let d=Math.abs(t-c)%1;d=Math.min(d,1-d);s+=h*Math.exp(-d*d/(1.3*w*w))}return Math.min(1,s)};
 for(const m of MOTIONS){m._c=[];const alt=m.sym==='alt'?.5:0;for(const k in m.ch){const f=curve(m.ch[k]);if(MID.has(k)||/[RL]$/.test(k))m._c.push([k,f,0]);else m._c.push([k+'R',f,0],[k+'L',f,alt])}
  m._a={R:{},L:{}};for(const k in m.act){const s=k.slice(-1),f=bump(m.act[k]);if(s==='R'||s==='L')m._a[s][k.slice(0,-1)]=f;else{m._a.R[k]=m._a.R[k]||f;m._a.L[k]=m._a.L[k]||(alt?t=>f(t+.5):f)}}
  if(m.pin){const a=curve(m.pin.map(p=>[p[0],p[1]])),b=curve(m.pin.map(p=>[p[0],p[2]]));m._pin=t=>{const L=a(t),R=b(t),s=L+R||1;return{L:L/s,R:R/s}}}}
 const custom={};const mo=()=>MOTIONS.find(m=>m.id===S.motion);
 const mir=m=>!!m.rehab&&!m.sym&&S.side==='L';
 function pose(t){const m=mo(),p={_t:t};if(m.custom){Object.assign(p,{proR:70,proL:70,finR:20,finL:20,shabR:-4,shabL:-4,elR:8,elL:8});for(const k in custom)p[k]=custom[k];for(const s of'LR'){const near=Math.abs((p['hip'+s]||0)-(p['knee'+s]||0)*.55)<45&&!p['ank'+s];p['flat'+s]=near?1:0}}else for(const[k,f,d]of m._c)p[k]=f(t+d);if(mir(m)){const q={_t:t};for(const k in p){const s=k.slice(-1);if(k==='_t')continue;q[MID.has(k)?k:s==='R'?k.slice(0,-1)+'L':s==='L'?k.slice(0,-1)+'R':k]=/^(tl|tr|pl|pr|nr|nl)$/.test(k)?-p[k]:p[k]}return q}return p}
 // ---------- 每塊肌肉的活化與長度 ----------
 const act=new Float32Array(np),str=new Float32Array(np),rest=new Float32Array(np),A=[0,0,0],B=[0,0,0];
 const clen=l=>{let s=0;sk(l[0],A);for(let i=1;i<l.length;i++){sk(l[i],B);s+=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);A[0]=B[0];A[1]=B[1];A[2]=B[2]}return s};
 const mus=[];PT.forEach((p,i)=>{if(p.t)mus.push(i)});
 function dyn(t){const a0=mo()._a,a=mir(mo())?{R:a0.L,L:a0.R}:a0;for(const i of mus){const p=PT[i];let v=0;if(p.s==='M'){const f=a.R[p.a],g=a.L[p.a];v=((f?f(t):0)+(g?g(t):0))/2}else{const f=a[p.s][p.a];v=f?f(t):0}act[i]=v;str[i]=clen(p.L)/rest[i]-1}}
 fk({},{});for(const i of mus)rest[i]=clen(PT[i].L);
 for(const c of H.chains)for(const s in c.tr)c.tr[s].len=clen(c.tr[s]);
 // ---------- 顏色與可見度 ----------
 const col=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},mix=(a,b,t)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);
 const BASE={1:col('#a63a34'),2:col('#943236'),3:col('#7f2c35')},TEN=col('#efe3cf'),BONE=col('#eadcc4'),DISK=col('#a9c0c4');
 const jit=PT.map((_,i)=>.9+((i*7919)%97)/97*.2);
 const sides=()=>S.side==='B'?['R','L']:[S.side],CH=Object.fromEntries(H.chains.map(c=>[c.id,c]));
 let own=new Map();
 const care=()=>CARE.find(c=>c.id===S.sore);
 const ex=()=>TRAIN.find(e=>e.id===S.ex),ROLE=[['p','主要發力','#ff5a2e'],['s','協同出力','#ffc53d'],['st','穩定控制','#3fd0c0']];
 function owners(){own=new Map();if(S.tab==='train'){const e=ex(),ss=e.sym||S.side==='B'?['R','L']:[S.side];for(const[k,,c]of ROLE)for(const b of e[k]){const mid=/abdom|oblique|multifidus|iliocostalis|longissimus|quadratus lumborum/.test(b)&&!(e.id==='t_abd'&&b==='quadratus lumborum');PT.forEach((p,i)=>{if(p.b===b&&(mid||ss.includes(p.s)||p.s==='M')&&!own.has(i))own.set(i,c)})}}const cr=S.tab==='sore'&&care();if(cr){for(const s of sides())for(const b of cr.m)for(const x of[s,'M']){const i=PT.findIndex(p=>p.b===b&&p.s===x);if(i>=0)own.set(i,'#ff6a4d')}if(S.rx>=0&&cr.rx[S.rx])for(const[b]of cr.rx[S.rx][1])for(const s of sides()){const i=PT.findIndex(p=>p.b===b&&p.s===s);if(i>=0)own.set(i,'#4fd6c4')}}for(const id of S.sel)for(const s of sides())for(const i of CH[id].m[s])if(!cr||!own.has(i))own.set(i,CH[id].col)}
 function vis(i){const p=PT[i];if(!p.t)return S.lay.bone&&(p.b!=='eyeball'||S.lay.l1&&S.reg.face&&!own.size)?2:0;if(S.hid.has(i))return 0;if(i===S.pick)return 2;const on=own.has(i);if(on)return p.t===2&&!S.lay.ten?0:2;if(!S.reg[p.r]||!S.lay['l'+p.l]||p.t===2&&!S.lay.ten)return 0;if(own.size)return S.ghost==='full'?2:S.ghost==='hide'?0:1;return 2}
 let vv=[];
 function buildGear(){for(const c of gear.children){c.geometry.dispose()}gear.clear();const e=S.tab==='train'&&ex();if(!e||S.motion!==e.id)return;const mx=!e.sym&&S.side==='L'?-1:1;
  const face=(col)=>[.82,.82,1.12,.55,1,.68].map(k=>new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k)}));
  const box=(w,h,d,x,y,z,col,o)=>{const g=new T.BoxGeometry(w,h,d),m=new T.Mesh(g,face(col));m.position.set(x,y,z);if(o){m.material.forEach(t=>{t.transparent=true;t.opacity=o;t.depthWrite=false});m.renderOrder=3}gear.add(m)};
  for(const[t,x0,top,z0,w,h,d]of e.props){const x=x0*mx;let z=z0;
   if(t==='box')box(w,h,d,x,top/2,z,0xa9825a);
   else if(t==='bench'){box(w,50,d,x,top-25,z,0xa9825a);for(const i of[-1,1])for(const j of[-1,1])box(55,top-50,55,x+i*(w/2-50),(top-50)/2,z+j*(d/2-45),0x7d5c3d)}
   else if(t==='mat')box(w,14,d,x,-8,z,0x5f7a62);
   else if(t==='wall'){if(z==='hand'){const m=mo();fk(pose(0),m);const b=BI.d3dR??BI.d3mR;z=v2.copy(pv[b]).applyQuaternion(wq[b]).add(wt[b]).z+d/2+8}box(w,h,d,x,h/2,z,0xb9a58c,.55)}
   else if(t==='pad'){const g=new T.CylinderGeometry(55,55,w,24),m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x4f7d5a}));m.rotation.z=Math.PI/2;m.position.set(x,top,z);gear.add(m);box(w*.8,30,120,x,12,z,0x2c2427)}}
  if(e.arrow){const[a,b]=e.arrow.map(v=>new T.Vector3(v[0]*mx,v[1],v[2])),dir=b.clone().sub(a),len=dir.length();dir.normalize();const am=new T.MeshBasicMaterial({color:0xff7a45,depthTest:false,transparent:true}),q=new T.Quaternion().setFromUnitVectors(Y,dir);
   for(const[g,at]of[[new T.CylinderGeometry(9,9,len-70,12),(len-70)/2],[new T.ConeGeometry(32,70,18),len-35]]){const m=new T.Mesh(g,am);m.quaternion.copy(q);m.position.copy(a).addScaledVector(dir,at);m.renderOrder=10;gear.add(m)}}}
 function rebuild(){owners();buildGear();const fill=(m,k)=>{const a=m.geometry.index.array;let n=0;PT.forEach((p,i)=>{if(vv[i]===k){a.set(idx.subarray(p.i[0],p.i[0]+p.i[1]),n);n+=p.i[1]}});m.geometry.setDrawRange(0,n);m.geometry.index.needsUpdate=true;m.visible=n>0};vv=PT.map((_,i)=>vis(i));fill(mO,2);fill(mD,1);mG.visible=mD.visible;
  for(const t of tracks){sc.remove(t.m);t.m.geometry.dispose();t.m.material.dispose()}tracks.length=0;if(S.lay.line)for(const id of S.sel)for(const s of sides())if(CH[id].tr[s])tracks.push(newTrack(CH[id],s));paint()}
 const HOT=[[.0,col('#5e4346')],[.35,col('#c2443a')],[.7,col('#ff7a2e')],[1,col('#ffe27a')]];
 const ramp=v=>{for(let i=1;i<4;i++)if(v<=HOT[i][0])return mix(HOT[i-1][1],HOT[i][1],(v-HOT[i-1][0])/(HOT[i][0]-HOT[i-1][0]));return HOT[3][1]};
 const NEU=col('#8d7476'),SHO=col('#ff5a3c'),LON=col('#3fa7ff');
 function paint(){PT.forEach((p,i)=>{let c,e=0;if(!p.t)c=p.z.startsWith('椎間盤')||p.z.includes('軟骨')?DISK:p.z==='眼球'?[.95,.95,.95]:BONE;else{const b=p.t===2?TEN:BASE[p.l],k=own.get(i);c=b;
    if(S.color==='act'&&p.t<2){c=ramp(act[i]);e=Math.max(0,act[i]-.45)*.5}
    else if(S.color==='len'){const s=Math.max(-1,Math.min(1,str[i]/.22));c=mix(NEU,s<0?SHO:LON,Math.pow(Math.abs(s),.8))}
    else if(S.color==='chain'&&k){c=mix(b,col(k),p.t===2?.9:.82);e=act[i]*.55}
    c=c.map(x=>x*jit[i]);if(i===S.pick){c=mix(c,[1,1,1],.25);e+=.35}}
   pd[i*4]=c[0];pd[i*4+1]=c[1];pd[i*4+2]=c[2];pd[i*4+3]=e});ptex.needsUpdate=true}
 PT.forEach((p,i)=>{const b=(np+i)*4;if(p.t){const a=p.L[0],z=p.L[6],d=[z[0]-a[0],z[1]-a[1],z[2]-a[2]],l=Math.hypot(...d)||1;pd[b]=d[0]/l;pd[b+1]=d[1]/l;pd[b+2]=d[2]/l}pd[b+3]=p.t});
 // ---------- 相機 ----------
 const mob=matchMedia('(max-width:819px),(orientation:landscape) and (max-height:500px)');
 const V={yaw:0,pit:.04,dist:4300,tx:0,ty:0,tz:0,gy:null,fol:new T.Vector3(0,850,0)};
 const home=()=>{V.dist=0;V.tx=V.ty=V.tz=0;V.pit=.05;V.fit=1};home();V.yaw=150*D2;
 function camera(k){const h=cv.clientHeight,w=cv.clientWidth;if(V.fit||V.auto){const ph=mob.matches,top=ph?(h<300?26:72):62,m=mo(),bt=S.pick>=0&&w<700?$('#card').offsetHeight+16:ph&&S.tab==='train'?32:14,vh=(m.vh||1760)*h/(h-top-bt),k=V.auto&&!V.fit&&!V.snap?.08:1,d=Math.max(vh/2,(m.vw||1150)/2/(w/h))/Math.tan(14*D2),y=(m.vh||1760)/2-45+(top-bt)/2*(2*d*Math.tan(14*D2)/h);if(Math.abs(d-V.dist)>6)need=1;V.dist+=(d-V.dist)*k;V.cy=V.cy===undefined?y:V.cy+(y-V.cy)*k;V.fit=0;V.auto=1}
  if(V.gy!==null){let d=V.gy-V.yaw;V.yaw+=d*.16;if(Math.abs(d)<.004)V.gy=null}
  const P=BI.P;v1.copy(pv[P]).applyQuaternion(wq[P]).add(wt[P]);{const m=mo(),g=mir(m)?-1:1;V.fol.x+=(v1.x+(m.cx||0)*g-V.fol.x)*k;V.fol.z+=(v1.z+(m.cz||0)-V.fol.z)*k};const ty=(V.cy||870)+V.ty;
  const cp=Math.cos(V.pit),x=V.fol.x+V.tx,z=V.fol.z+V.tz;cam.position.set(x+Math.sin(V.yaw)*cp*V.dist,ty+Math.sin(V.pit)*V.dist,z+Math.cos(V.yaw)*cp*V.dist);cam.lookAt(x,ty,z);
  for(const b of $$('#views button')){const a=+b.dataset.v;if(isNaN(a))continue;let d=Math.abs(((V.yaw/D2-a)%360+540)%360-180);b.setAttribute('aria-pressed',d<20)}}
 const size=()=>{const w=cv.clientWidth||1,h=cv.clientHeight||1;gl.setPixelRatio(dpr);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(V.auto)V.fit=1;need=1};let need=1;
 const ro=new ResizeObserver(size);ro.observe(cv);
 const ptr=new Map();let moved=0,pd0=0,pm=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;pd0=0;pm=null});
 const pan=(dx,dy)=>{const k=V.dist*2*Math.tan(14*D2)/cv.clientHeight;V.ty+=dy*k;V.tx-=dx*k*Math.cos(V.yaw);V.tz+=dx*k*Math.sin(V.yaw);V.ty=Math.max(-800,Math.min(1100,V.ty))};
 cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(ptr.size===1&&moved+Math.abs(dx)+Math.abs(dy)<5&&!moved)return;p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);need=1;
  if(ptr.size===1){if(e.shiftKey||e.buttons===2){pan(dx,dy);V.auto=0}else{V.gy=null;V.yaw-=dx*.009;V.pit=Math.max(-1.2,Math.min(1.45,V.pit+dy*.007))}}
  else if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd0){V.dist=Math.max(500,Math.min(9000,V.dist*pd0/d));V.auto=0}if(pm)pan(m[0]-pm[0],m[1]-pm[1]);pd0=d;pm=m}});
 const up=e=>{if(!ptr.delete(e.pointerId))return;pd0=0;pm=null;if(e.type==='pointerup'&&!ptr.size&&moved<6)pickAt(e);if(ptr.size)moved=99};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();V.dist=Math.max(500,Math.min(9000,V.dist*Math.exp(e.deltaY*.0011)));V.auto=0;need=1},{passive:false});
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(k){V.yaw+=k;need=1}else if(e.key==='+'||e.key==='='){V.dist*=.9;V.auto=0;need=1}else if(e.key==='-'){V.dist*=1.1;V.auto=0;need=1}else if(e.key===' '){e.preventDefault();$('#pp').click()}});
 const rt=new T.WebGLRenderTarget(1,1),px=new Uint8Array(4);
 function pickAt(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;cam.setViewOffset(r.width,r.height,x|0,y|0,1,1);
  const vs=sc.children.map(c=>c.visible);gear.visible=false;sc.children.forEach(c=>c.visible=c===mO||c===mD&&vs[sc.children.indexOf(mD)]);const m0=mO.material,m1=mD.material;mO.material=pkM;gl.setRenderTarget(rt);gl.setClearColor(0,0);
  let id=-1;const rd=()=>{gl.readRenderTargetPixels(rt,0,0,1,1,px);return px[0]+px[1]*256-1};
  mD.visible=false;gl.clear();gl.render(sc,cam);id=rd();if(id<0||!PT[id].t){mD.visible=vs[sc.children.indexOf(mD)];if(mD.visible){mO.visible=false;mD.material=pkM;gl.clear();gl.render(sc,cam);const g=rd();if(g>=0)id=g}}
  mO.material=m0;mD.material=m1;sc.children.forEach((c,i)=>c.visible=vs[i]);gear.visible=true;gl.setRenderTarget(null);cam.clearViewOffset();choose(id)}
 function choose(i){need=1;if(S.tab==='sore'){if(i>=0)hit(i);return}S.pick=i;card();rebuild();need=1}
 const SN={L:'左',R:'右',M:''};
 const inCh=i=>{const r=[];for(const c of H.chains)for(const s of'RL')if(c.m[s].includes(i))r.push([c,s]);return r};
 function card(){const c=$('#card'),i=S.pick;c.hidden=i<0;if(i<0)return;const p=PT[i];const l=inCh(i),u=[...new Map(l.map(x=>[x[0].id,x])).values()];
  c.innerHTML=`<button class="x" aria-label="關閉">×</button><h2>${SN[p.s]}${esc(p.z)} <small>${esc(p.b)}</small></h2>${p.t?`<p>${esc(p.f)}<br><span id="cs"></span></p>`:''}<div class="row">${u.map(([x,s])=>`<button data-ch="${x.id}" data-s="${s}" style="color:${x.col}">${x.z}</button>`).join('')}${p.t?'<button data-h="1">隱藏</button>':''}</div>`;live(1)}
 $('#card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ch){S.sel=[b.dataset.ch];if(S.side!=='B')S.side=b.dataset.s;chainUI()}else{if(b.dataset.h)S.hid.add(S.pick);S.pick=-1}card();rebuild();need=1});
 // ---------- 介面 ----------
 const press=(sel,k,v)=>$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===v));
 const EV={'強':'實證：強','中等':'實證：中等','未證實':'實證：未找到支持','此回顧未評估':'實證：該回顧未評估','功能模型':'功能性模型','功能分群':'依動作功能分群'};
 $('#cl').innerHTML=Object.entries(CAT).map(([k,z])=>`<h3>${z}</h3><div class="chips">${H.chains.filter(c=>c.cat===k).map(c=>`<button data-ch="${c.id}" style="--c:${c.col}"><i></i>${c.z}</button>`).join('')}</div>`).join('')+'<div class="chips" style="margin-top:12px"><button data-ch="">清除選取，顯示完整肌肉</button></div>';
 function chainUI(){press('#side','s',S.side);$$('#cl [data-ch]').forEach(b=>b.setAttribute('aria-pressed',S.sel.includes(b.dataset.ch)));
  $('#ci').innerHTML=S.sel.slice().reverse().map(id=>{const c=CH[id];return`<section class="info" style="--c:${c.col}"><h4>${c.z}<small>${c.en}</small></h4><p>${c.ds}</p>${c.seq.length?`<p class="sq">走線：${c.seq.map(esc).join(' → ')}</p>`:''}<p class="sq">${EV[c.ev]}，共 ${c.m.R.length} 個結構（單側）</p><div class="kv" data-live="${id}"></div></section>`}).join('');live(1)}
 $('#cl').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(!b)return;const id=b.dataset.ch;if(!id)S.sel=[];else S.sel=S.sel.includes(id)?S.sel.filter(x=>x!==id):[...S.sel,id];if(S.sel.length&&S.color==='ana')S.color='chain';chainUI();moveUI();rebuild();need=1});
 $('#side').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){S.side=s;chainUI();rebuild();need=1}});
 // ---------- 痠痛 ----------
 const turn=d=>{const a=d*D2;V.gy=a+Math.round((V.yaw-a)/(2*Math.PI))*2*Math.PI;V.auto=1};
 const go=id=>{S.motion=id;S.t=0;lastBelt=null;if(S.color==='len')S.color='chain'};
 const care0=()=>{S.rx=-1;if(S.motion!=='stand')go('stand')};
 const TY={sport:['運動後痠痛','通常在 24–72 小時內最明顯，幾天內會緩解。這段時間以輕量活動為主，動作做 1 組，強度減半；痠到影響跑姿就先別做高強度訓練。'],daily:['久坐或一般痠痛','每 30–60 分鐘起身活動 1–2 分鐘。動作做 2–3 組，每週 3–4 天，連續做幾週再看變化。']};
 let hitZ='';
 function soreUI(){const c=care(),el=$('#so');$$('#sr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===S.sore));press('#ss','s',S.side);press('#sy','y',S.ty);$('#ht').textContent=hitZ;if(!c){el.innerHTML='<p class="note">先選部位，或直接點模型上痠痛的位置。</p>';return}
  if(!S.ok[c.id]){const F=[...c.fl,...CARE_FLAG],bad=S.fl.size;el.innerHTML=`<h3>先確認有沒有這些狀況</h3>${F.map((f,i)=>`<label class="ck"><input type="checkbox" id="f${i}" data-f="${i}" ${S.fl.has(i)?'checked':''}><span>${f}</span></label>`).join('')}${bad?'<div class="stop"><b>先不要自行放鬆或運動，請就醫檢查。</b><br>若有胸痛、喘、突然無力、說話或視力異常、大小便困難或會陰麻木，請立刻打 119 或到急診。其他狀況請盡快看醫師。</div>':`<button class="go" id="fk">以上都沒有，看${c.z}建議</button>`}`;return}
  const T0=TY[S.ty],on=S.motion;
  el.innerHTML=`<p>${T0[1]}</p><h3>放鬆位置（模型上的白點）</h3>${c.rx.map((x,i)=>`<div class="it"><button data-rx="${i}" aria-pressed="${S.rx===i}">${S.rx===i?'標示中':'標出位置'}</button><b>${x[0]}</b><p>${x[2]}</p></div>`).join('')}<p class="sq">每處 30–60 秒，1–2 回，力道不超過 4 分（10 分為最痛）。白點是大約位置，請以手感調整。</p>
  <h3>動作</h3>${c.mv.map(([id,d,t])=>{const m=MOTIONS.find(m=>m.id===id);return`<div class="it"><button data-mv="${id}" aria-pressed="${on===id}">${on===id?'示範中':'看示範'}</button><b>${m.z}</b><p>${S.ty==='sport'?'1 組':'2–3 組'}，${d}。${t}。</p></div>`}).join('')}
  <h3>同一條肌鏈，可一起檢查</h3><div class="chips">${c.ch.map(k=>`<button data-kc="${k}" style="--c:${CH[k].col}" aria-pressed="${S.sel.includes(k)}"><i></i>${CH[k].z}</button>`).join('')}</div><p class="sq">肌鏈連動屬可嘗試的觀察方向，遠處放鬆能否減輕痠痛，證據仍有限。</p>
  <div class="stop"><b>什麼時候停下來</b><br>動作中痛超過 4 分、出現麻或刺痛，或隔天比原本更痛，就停止並減量。兩週沒改善、反覆發作或越來越痛，請找醫師或物理治療師。</div>
  <p class="sq">依據：${c.ev}</p><p class="note">${c.src.map(k=>`<a href="${CARE_SRC[k][1]}">${CARE_SRC[k][0]}</a>`).join('<br>')}<br>組數與秒數為一般保守建議，這裡無法判斷痛因，不能取代醫師診斷。</p><div class="chips" style="margin-top:12px"><button id="fr">重新檢查警訊</button></div>`}
 $('#sr').innerHTML=CARE.map(c=>`<button data-k="${c.id}">${c.z}</button>`).join('');
 function region(k,keep){if(S.sore!==k){S.sore=k;S.fl.clear();S.sel=[];if(!keep)hitZ=''}care0();if(!keep)turn(care().yaw*(S.side==='L'?-1:1));S.pick=-1;card();S.color='chain';chainUI();moveUI();soreUI();rebuild();need=1;$('#t-sore').scrollTop=0}
 $('#sr').addEventListener('click',e=>{const k=e.target.dataset.k;if(k)region(k)});
 $('#ss').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){S.side=s;chainUI();soreUI();rebuild();need=1}});
 $('#sy').addEventListener('click',e=>{const y=e.target.dataset.y;if(y){S.ty=y;soreUI()}});
 $('#so').addEventListener('change',e=>{const f=e.target.dataset.f;if(f===undefined)return;e.target.checked?S.fl.add(+f):S.fl.delete(+f);soreUI();$('#f'+f).focus({preventScroll:true})});
 $('#so').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='fk'){S.ok[S.sore]=1;S.rx=0;soreUI();rebuild();$('#t-sore').scrollTop=$('#so').offsetTop-$('#t-sore').offsetTop-10}else if(b.id==='fr'){delete S.ok[S.sore];S.fl.clear();care0();soreUI();rebuild()}
  else if(d.rx){const i=+d.rx;if(S.motion!=='stand')go('stand');S.rx=S.rx===i?-1:i;if(S.rx>=0){let z=0,x=0;const c=care();for(const[b,k]of c.rx[i][1]){const s=S.side==='L'?'L':'R',l=PT.find(p=>p.b===b&&p.s===s).L[k],q=PT.find(p=>p.b===b&&p.s===s);x+=l[0]*(S.side==='B'?0:1);z+=l[2]-(/thigh|shank|foot/.test(q.r)?55:85)}turn(Math.atan2(x*.8,z)/D2)}soreUI();moveUI();rebuild()}
  else if(d.mv){S.rx=-1;if(S.motion===d.mv)go('stand');else{go(d.mv);S.play=true;ppUI();turn(mo().yaw*(mo().sym||S.side!=='L'?1:-1))}soreUI();moveUI();rebuild()}
  else if(d.kc){S.sel=S.sel.includes(d.kc)?S.sel.filter(x=>x!==d.kc):[...S.sel,d.kc];chainUI();soreUI();rebuild()}need=1});
 const HITR={neck:'neck',shoulder:'shoulder',hip:'glute',thigh:'thigh',shank:'calf',foot:'foot'},HITB={'transverse part of trapezius':'upback','ascending part of trapezius':'upback','rhomboid major':'upback','rhomboid minor':'upback','descending part of trapezius':'neck','levator scapulae':'neck','latissimus dorsi':'lowback','quadratus lumborum':'lowback','multifidus':'lowback','thoracolumbar fascia':'lowback','iliocostalis lumborum':'lowback','longissimus thoracis':'lowback','patellar ligament':'knee','popliteus':'knee','plantar fascia':'foot'};
 const HITBONE=p=>/femur|patella|tibia/.test(p.b)?'knee':/rib|thoracic/.test(p.b)&&p.c[2]<60?'upback':/lumbar|sacrum/.test(p.b)?'lowback':/cervical|atlas|axis/.test(p.b)?'neck':/scapula|clavicle|humerus/.test(p.b)?'shoulder':/hip bone/.test(p.b)?'glute':/fibula/.test(p.b)?'calf':/calcan|talus|tars|toe|cun|cuboid|navic/.test(p.b)?'foot':'';
 function hit(i){const p=PT[i],k=p.t?HITB[p.b]||HITR[p.r]||(p.r==='trunk'&&p.c[2]<60?'upback':''):HITBONE(p);if(p.s!=='M'&&S.side!=='B')S.side=p.s;hitZ=k?`你點的是：${SN[p.s]}${p.z}`:`${SN[p.s]}${p.z}：這個部位還沒有收錄建議`;if(k)region(k,1);else{soreUI();chainUI();rebuild();need=1}}

 // ---------- 訓練 ----------
 $('#tl').innerHTML=TRAIN_G.map((g,i)=>`<h3>${g}</h3><div class="chips">${TRAIN.filter(e=>e.g===i).map(e=>`<button data-ex="${e.id}">${e.n}. ${e.z}</button>`).join('')}</div>`).join('');
 const zh=b=>PT.find(p=>p.b===b)?.z||b;
 function trainUI(){const e=ex();$$('#tl [data-ex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ex===S.ex));press('#ts','s',S.side);$('#ts').hidden=!!e.sym;$('#nx span').textContent=`${e.n}. ${e.z}`;$('#ns').hidden=!!e.sym;$('#ns').textContent=S.side==='L'?'左側':'右側';
  const mv=MOTIONS.find(m=>m.id===e.id),fx=x=>!e.sym&&S.side==='L'?x.replace(/[左右]/g,c=>c==='左'?'右':'左'):x;
  $('#ti').innerHTML=`<h2>${e.n}. ${e.z}<span>${e.dose}</span></h2><div class="st" aria-label="動作分解">${mv.ph.map((p,i)=>`<button data-st="${i}">${i+1} ${fx(p[1])}</button>`).join('')}</div><h3>姿勢準則</h3><ol>${e.tips.map(t=>`<li>${t}</li>`).join('')}</ol><p class="sq"><b>常見錯誤:</b>${e.bad}</p><h3>發力區塊</h3><p>${e.force}</p>${ROLE.map(([k,z,c])=>`<p class="ro"><i style="background:${c}"></i><b>${z}</b><br><span>${[...new Set(e[k].map(zh))].join('、')}</span></p>`).join('')}<h3>相關肌鏈</h3><div class="chips">${e.chains.map(k=>`<button data-tc="${k}" style="--c:${CH[k].col}"><i></i>${CH[k].z}</button>`).join('')}</div><p class="note">發力分級與時序依一般解剖功能整理,為示意,非肌電量測值。姿勢因個人身材而異,疼痛時停止。</p>`}
 const exView=()=>{const e=ex();turn(e.yaw*(!e.sym&&S.side==='L'?-1:1));V.pit=e.pit||.05;V.tx=V.ty=V.tz=0;V.fit=1};
 const lst=o=>{$('#t-train').classList.toggle('list',o);$('#nx').setAttribute('aria-expanded',o);$('#t-train').scrollTop=0};
 function pickEx(id){S.ex=id;const e=ex();go(id);S.sel=[];S.pick=-1;S.color='chain';S.play=true;ppUI();card();exView();trainUI();moveUI();chainUI();rebuild();need=1;live(1)}
 $('#tl').addEventListener('click',e=>{const id=e.target.dataset.ex;if(id){pickEx(id);if(mob.matches){lst(false);sheet(1)}else $('#t-train').scrollTop=$('#ti').offsetTop-$('#t-train').offsetTop-8}});
 $('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b.dataset.n){const i=TRAIN.findIndex(x=>x.id===S.ex);pickEx(TRAIN[(i+ +b.dataset.n+TRAIN.length)%TRAIN.length].id);lst(false);if($('#app').classList.contains('max'))sheet(1)}else if(b.id==='ns'){S.side=S.side==='L'?'R':'L';pickEx(S.ex)}else{const o=!$('#t-train').classList.contains('list')||$('#app').classList.contains('min');lst(o);sheet(o?2:1)}});
 $('#ts').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){S.side=s;pickEx(S.ex)}});
 $('#ti').addEventListener('click',e=>{const q=e.target.closest('[data-st]');if(q){const P=mo().ph,i=+q.dataset.st;S.t=i?(P[i][0]+(P[i+1]?.[0]??1))/2:0;S.play=false;ppUI();$('#ph').value=S.t*1000;if($('#app').classList.contains('max'))sheet(1);need=1;live(1);return}
  const b=e.target.closest('[data-tc]');if(b){S.sel=[b.dataset.tc];chainUI();$('#tabs [data-t=chain]').click()}});
 $('#ml').innerHTML=MOTIONS.filter(m=>!m.rehab).map(m=>`<button data-m="${m.id}">${m.z}</button>`).join('');
 const CN={chain:'選取的肌鏈以各自顏色顯示，越亮代表出力越大。',act:'暗紅為放鬆，橘到黃為出力增加。',len:'紅色為比站立時縮短，藍色為被拉長。',ana:'紅色為肌肉，米白為肌腱與筋膜。'};
 function moveUI(){press('#ml','m',S.motion);press('#cm','c',S.color);$('#cn').textContent=CN[S.color];const c=mo().custom;$('#cu').innerHTML=c?`<h3>關節角度</h3><div class="seg" id="cs2"><button data-s="R">右側</button><button data-s="L">左側</button><button data-s="B">雙側</button></div>`+CU.map(([k,z,a,b])=>{const v=MID.has(k)?custom[k]||0:custom[k+(S.cu.side==='L'?'L':'R')]||0;return`<label class="sl"><span>${z}</span><input id="c-${k}" data-k="${k}" type="range" min="${a}" max="${b}" value="${v}"><output>${v}°</output></label>`}).join('')+'<div class="chips"><button id="c0">歸零</button></div>':'';if(c)press('#cs2','s',S.cu.side);$('#rh').textContent=c?'被拉長最多的肌鏈':'此刻出力最多的肌鏈';$('#play').style.display=c?'none':''}
 $('#ml').addEventListener('click',e=>{const m=e.target.dataset.m;if(!m)return;S.motion=m;S.t=0;lastBelt=null;V.auto=1;if(mo().custom)S.color='len';else if(S.color==='len')S.color='chain';moveUI();rebuild();need=1;live(1)});
 $('#cm').addEventListener('click',e=>{const c=e.target.dataset.c;if(c){S.color=c;moveUI();need=1}});
 $('#cu').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){S.cu.side=s;moveUI()}else if(e.target.id==='c0'){for(const k in custom)delete custom[k];moveUI();need=1}});
 $('#cu').addEventListener('input',e=>{const k=e.target.dataset.k,v=+e.target.value;if(!k)return;e.target.nextElementSibling.textContent=v+'°';if(MID.has(k))custom[k]=v;else for(const s of S.cu.side==='B'?['R','L']:[S.cu.side])custom[k+s]=v;need=1});
 $('#gm').addEventListener('click',e=>{const g=e.target.dataset.g;if(g){S.ghost=g;layUI()}});
 const LN={bone:'骨骼',l1:'淺層肌肉',l2:'中層肌肉',l3:'深層肌肉',ten:'肌腱與筋膜',line:'肌鏈走線'};
 $('#ly').innerHTML=Object.entries(LN).map(([k,z])=>`<button data-l="${k}">${z}</button>`).join('');$('#rg').innerHTML=Object.entries(REG).map(([k,z])=>`<button data-r="${k}">${z}</button>`).join('');
 function layUI(){press('#gm','g',S.ghost);$$('#ly button').forEach(b=>b.setAttribute('aria-pressed',!!S.lay[b.dataset.l]));$$('#rg button').forEach(b=>b.setAttribute('aria-pressed',!!S.reg[b.dataset.r]));rebuild();need=1}
 $('#ly').addEventListener('click',e=>{const k=e.target.dataset.l;if(k){S.lay[k]^=1;layUI()}});$('#rg').addEventListener('click',e=>{const k=e.target.dataset.r;if(k){S.reg[k]^=1;layUI()}});$('#un').addEventListener('click',()=>{S.hid.clear();layUI()});
 const uniq=[...new Map(mus.map(i=>[PT[i].b,i])).values()].sort((a,b)=>Object.keys(REG).indexOf(PT[b].r)-Object.keys(REG).indexOf(PT[a].r)||PT[a].l-PT[b].l);
 function list(){const q=$('#q').value.trim().toLowerCase();const r=uniq.filter(i=>!q||(PT[i].z+PT[i].b+PT[i].f+REG[PT[i].r]).toLowerCase().includes(q));$('#ls').innerHTML=r.map(i=>`<button data-i="${i}"><span>${esc(PT[i].z)}</span><small>${REG[PT[i].r]}</small></button>`).join('')||'<p class="note">找不到符合的肌肉，試試部位名稱或英文名。</p>'}
 $('#q').addEventListener('input',list);$('#ls').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i,p=PT[i];S.hid.delete(i);const a=Math.atan2(p.c[0],p.c[2]-70);V.gy=a+Math.round((V.yaw-a)/(2*Math.PI))*2*Math.PI;choose(i)});
 function sheet(n){const c=$('#app').classList;c.toggle('min',n===0);c.toggle('max',n===2);$('#mn').textContent=n?'收合':'展開'}
 let sy0=null,swiped=0;{const tb=$('#tabs'),lv=()=>{const c=$('#app').classList;return c.contains('min')?0:c.contains('max')?2:1};
  tb.addEventListener('pointerdown',e=>{sy0=e.clientY;swiped=0});addEventListener('pointercancel',()=>sy0=null);
  addEventListener('pointerup',e=>{if(sy0===null)return;const d=e.clientY-sy0;sy0=null;if(mob.matches&&Math.abs(d)>28){sheet(Math.max(0,Math.min(2,lv()+(d<0?1:-1))));swiped=1;setTimeout(()=>swiped=0,80)}})}
 $('#tabs').addEventListener('click',e=>{const b=e.target;if(swiped){swiped=0;return}if(b.id==='mn'){sheet($('#app').classList.contains('min')?1:0);return}if(b.dataset.t){S.tab=b.dataset.t;sheet(1);const w=S.tab;tabUI();if(w==='train'){pickEx(S.ex);return}if(w==='sore'){S.pick=-1;card();if(mo().train)go('stand')}else if(mo().rehab&&w!=='find'){go('walk');V.auto=1}moveUI();soreUI();rebuild();need=1}});
 function tabUI(){$('#app').classList.toggle('tr',S.tab==='train');lst(false);$$('#tabs [data-t]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===S.tab));$$('.tab').forEach(t=>t.hidden=t.id!=='t-'+S.tab);live(1)}
 const vo=o=>{$('#views').classList.toggle('open',o);$('#vt').setAttribute('aria-expanded',o);$('#vt').textContent=o?'關閉':'視角'};$('#vt').onclick=()=>vo(!$('#views').classList.contains('open'));cv.addEventListener('pointerdown',()=>vo(false));
 $('#views').addEventListener('click',e=>{const v=e.target.dataset.v;if(v&&mob.matches)vo(false);if(!v)return;if(v==='r'){home();V.auto=1;if(S.tab==='train')exView()}else{const a=v*D2;V.gy=a+Math.round((V.yaw-a)/(2*Math.PI))*2*Math.PI}need=1});
 const ppUI=()=>$('#pp').textContent=S.play?'暫停':'播放';$('#pp').onclick=()=>{S.play=!S.play;ppUI();need=1};
 const SP=[.1,.25,.5,1];$('#sp').onclick=()=>{S.speed=SP[(SP.indexOf(S.speed)+1)%4];$('#sp').textContent=S.speed+' 倍'};
 $('#ph').addEventListener('input',e=>{S.play=false;ppUI();S.t=e.target.value/1000*.9999;need=1});
 $('#rk').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(b){S.sel=[b.dataset.ch];if(S.side!=='B')S.side=b.dataset.s;chainUI();rebuild();need=1}});
 const pc=v=>(v>0?'+':v<0?'−':'')+Math.abs(v*100).toFixed(0)+'%';
 const load_=(c,s)=>{let a=0,n=0;for(const i of c.m[s])if(PT[i].t===1&&PT[i].a!=='-'){a+=act[i];n++}return n?a/n:0};
 const cstr=(c,s)=>{if(c.tr[s])return clen(c.tr[s])/c.tr[s].len-1;let a=0;for(const i of c.m[s])a+=str[i];return a/c.m[s].length};
 let lt=0;
 function live(f){const n=performance.now();if(!f&&n-lt<140)return;lt=n;const m=mo(),t=S.t;
  let k=m.ph[0];for(const p of m.ph)if(p[0]<=t)k=p;$('#phase').innerHTML=`<b><span class="pz">${m.z}${m.custom?'':'｜'}</span>${m.custom?'':(mir(m)?k[1].replace(/[左右]/g,c=>c==='左'?'右':'左'):k[1])}</b><br>${mir(m)?k[2].replace(/[左右]/g,c=>c==='左'?'右':'左'):k[2]}`;
  if(S.tab==='train'){const i=m.ph.indexOf(k);for(const b of $$('#ti [data-st]'))b.setAttribute('aria-pressed',+b.dataset.st===i)}
  if(S.tab==='sore'&&m.id==='stand'&&care())$('#phase').innerHTML=`<b>痠痛｜${care().z}</b><br>${S.rx>=0&&S.ok[S.sore]?'白點為放鬆位置，紅色為相關肌群':'紅色為這一區的相關肌群'}`;
  $('#lg').hidden=S.tab!=='train';
  if(S.pick>=0&&$('#cs'))$('#cs').textContent=(m.custom||PT[S.pick].a==='-'?'':`出力 ${Math.round(act[S.pick]*100)}%，`)+`長度 ${pc(str[S.pick])}`;
  if(S.tab==='chain')$$('[data-live]').forEach(d=>{const c=CH[d.dataset.live];d.innerHTML=sides().map(s=>`<span>${SN[s]}　${m.custom?'':`出力 <b>${Math.round(load_(c,s)*100)}%</b>　`}長度 <b>${pc(cstr(c,s))}</b></span>`).join('')});
  if(S.tab==='move'){const r=[];for(const c of H.chains)for(const s of'RL')r.push([c,s,m.custom?cstr(c,s):load_(c,s)]);r.sort((a,b)=>b[2]-a[2]);$('#rk').innerHTML=r.slice(0,7).map(([c,s,v])=>`<button class="bar" data-ch="${c.id}" data-s="${s}" style="--c:${c.col}"><span>${SN[s]}${c.z}</span><u><b style="width:${Math.max(0,Math.min(100,v*(m.custom?300:130)))}%"></b></u><em>${m.custom?pc(v):Math.round(v*100)+'%'}</em></button>`).join('')}}
 // ---------- 迴圈 ----------
 const ctr=new Float32Array(NT*3),tv=[0,0,0],T1=new T.Vector3(),N1=new T.Vector3(),B1=new T.Vector3();
 function drawTracks(now){const r=V.dist*.0011+2.2;for(const k of tracks){for(let i=0;i<NT;i++){sk(k.pts[i],tv);ctr[i*3]=tv[0];ctr[i*3+1]=tv[1];ctr[i*3+2]=tv[2]}
   for(let n=0;n<2;n++)for(let i=1;i<NT-1;i++)for(let c=0;c<3;c++)ctr[i*3+c]=(ctr[i*3-3+c]+ctr[i*3+c]*2+ctr[i*3+3+c])/4;
   const a=k.m.geometry.attributes.position;for(let i=0;i<NT;i++){const p=Math.max(0,i-1)*3,q=Math.min(NT-1,i+1)*3;T1.set(ctr[q]-ctr[p],ctr[q+1]-ctr[p+1],ctr[q+2]-ctr[p+2]).normalize();N1.set(0,0,1);if(Math.abs(T1.z)>.9)N1.set(1,0,0);B1.crossVectors(T1,N1).normalize();N1.crossVectors(B1,T1);for(let j=0;j<RS;j++){const w=j/RS*Math.PI*2,c=Math.cos(w)*r,s=Math.sin(w)*r;a.setXYZ(i*RS+j,ctr[i*3]+N1.x*c+B1.x*s,ctr[i*3+1]+N1.y*c+B1.y*s,ctr[i*3+2]+N1.z*c+B1.z*s)}}a.needsUpdate=true;k.m.material.uniforms.t.value=now*.0006%1}}
 const hA=new T.Vector3(),hB=new T.Vector3();
 function drawMarks(now){let n=0;const c=S.tab==='sore'&&S.ok[S.sore]&&care();if(c&&S.rx>=0)for(const[b,k]of c.rx[S.rx][1])for(const s of sides()){const p=PT.find(p=>p.b===b&&p.s===s);if(!p||n>3)continue;sk(p.L[k],tv);const g=marks[n++];g.visible=true;g.position.set(...tv);g.children[1].scale.setScalar(1+.35*Math.sin(now*.004))}for(;n<4;n++)marks[n].visible=false}
 function frame(now,cut){const m=mo();fk(pose(S.t),m);dyn(S.t);paint();drawTracks(now);drawMarks(now);bar.visible=!!m.bar;
  if(m.bar){const g=(s,o)=>o.copy(pv[BI['d3m'+s]]).applyQuaternion(wq[BI['d3m'+s]]).add(wt[BI['d3m'+s]]);g('L',hA);g('R',hB);bar.position.copy(hA).add(hB).multiplyScalar(.5);bar.position.x=0}
  camera(cut?1:.12);v1.copy(pv[0]).applyQuaternion(wq[0]).add(wt[0]);gm.uniforms.off.value.set(0,m.belt?belt:0);gm.uniforms.foot.value.set(v1.x,v1.z,v1.x,v1.z);gr.position.x=v1.x;gr.position.z=v1.z;gm.uniforms.bl.value=Math.max(.25,1-(pose(S.t).fly||0)/420);
  gl.render(sc,cam);live()}
 let last=0,slow=0;
 function loop(now){requestAnimationFrame(loop);const dt=Math.min(80,now-last);last=now;if(document.hidden)return;const m=mo(),run=S.play&&!m.custom;
  if(run){S.t=(S.t+dt/1000*S.speed/m.dur)%1;$('#ph').value=S.t*1000;slow=slow*.95+dt*.05;if(slow>42&&dpr>1.1){dpr=Math.max(1,dpr*.8);slow=20;size()}}
  if(run||need||V.gy!==null||(tracks.length||S.rx>=0&&S.tab==='sore')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){need=0;frame(now)}}
 size();chainUI();moveUI();layUI();soreUI();tabUI();list();ppUI();if(S.side==='B')S.side='R';{const keep=S.play;pickEx(S.ex);S.play=keep;ppUI();V.yaw=V.gy??V.yaw;V.gy=null}frame(0,1);$('#load').hidden=true;
 window.__v={TRAIN,pickEx,soreUI,region,marks,CARE,MOTIONS,S,V,frame,rebuild,moveUI,chainUI,low,pose,fk,mo,str,act,PT,H,gl,stop(){loop=()=>{}}};
 if(!window.__still)requestAnimationFrame(loop);
}
load().then(start).catch(e=>{console.error(e);fail(/WebGL/i.test(e.message)?'此裝置無法啟用 3D 繪圖，請換用較新的瀏覽器。':'模型載入失敗，請重新整理頁面再試一次。')});
}
