// 訓練動作:12 式。長度單位 mm,地面 y=0,身體正面 +z。單側動作以右側為工作側,選左側時鏡像。
// hold:[關節,y,z] 固定支撐點;ik:{側:關節} 讓另一腳的關節落在 (fy,fz)。
const TRAIN=[],TRAIN_G=['單腳肌力與平衡','推進與腳踝穩定','骨盆穩定與後側強化'];
{
const p=(a,b)=>[[0,a],[.35,b],[.65,b],[.97,a]],c=v=>[[0,v]];
const CODE={'gluteus maximus':'gmax','gluteus medius':'gmed','gluteus minimus':'gmed','tensor fasciae latae':'gmed','vastus lateralis':'quad','vastus medialis':'quad','vastus intermedius':'quad','rectus femoris':'rf','long head of biceps femoris':'ham','short head of biceps femoris':'ham','semimembranosus':'ham','semitendinosus':'ham','adductor magnus':'addu','adductor longus':'addu','medial head of gastrocnemius':'gast','lateral head of gastrocnemius':'gast','soleus':'sol','fibularis longus':'per','fibularis brevis':'per','tibialis posterior':'tp','tibialis anterior':'ta','abductor hallucis':'foot','flexor digitorum brevis':'foot','multifidus':'es','iliocostalis lumborum':'es','longissimus thoracis':'es','rectus abdominis':'ab','external oblique':'obl','internal oblique':'obl','transversus abdominis':'tva','quadratus lumborum':'ql','piriformis':'erot','obturator internus':'erot','quadratus femoris':'erot','iliacus':'hflex','psoas major':'hflex'};
const GMAX=['gluteus maximus'],GMED=['gluteus medius','gluteus minimus'],QUAD=['vastus lateralis','vastus medialis','vastus intermedius','rectus femoris'],HAM=['long head of biceps femoris','short head of biceps femoris','semimembranosus','semitendinosus'],ADD=['adductor magnus','adductor longus'],CALF=['medial head of gastrocnemius','lateral head of gastrocnemius','soleus'],ANK=['tibialis posterior','fibularis longus','fibularis brevis'],FOOT=['abductor hallucis','flexor digitorum brevis'],BACK=['multifidus','iliocostalis lumborum','longissimus thoracis'],ABS=['transversus abdominis'],ROT=['piriformis','obturator internus','quadratus femoris'];
const add=(o)=>{const{id,g,n,z,dose,m,tips,bad,force,ch,pk=.5,sym,arrow,props,chains,note}=o;
 if(m){const act={};const put=(l,h)=>{for(const b of l){const k=CODE[b];if(!k)continue;const key=sym||['es','tva','obl','ab'].includes(k)?k:k+'R';act[key]=act[key]||[[pk,.2,h]]}};put(m.p,.95);put(m.s,.6);put(m.st,.38);
  MOTIONS.push({id,z,dur:o.dur||4.5,rehab:1,train:1,...(sym?{sym:'bi'}:{}),...o.mo,ch,act,ph:o.ph})}
 const src=TRAIN.find(t=>t.id===o.like);
 TRAIN.push({id,g,n,z,dose,p:o.p||m.p,s:o.s||m.s,st:o.st||m.st,sym,tips,bad,force,arrow,props:props||[],chains,note,yaw:o.yaw,pit:o.pit})};
const ARMS={pro:c(75),fin:c(15),wr:c(0)};

add({id:'t_pistol',g:0,n:1,z:'輔助單腳蹲(坐箱)',dose:'每側 5–8 下',yaw:-80,
 mo:{hold:['foR',61,61],vh:1800,vw:1500,cz:40},
 ch:{...ARMS,flatR:c(1),hipR:p(5,120),kneeR:p(5,116),pf:p(2,34),tf:p(0,10),nk:p(0,-24),hipL:p(22,126),kneeL:p(4,8),ankL:c(5),sh:p(30,92),el:p(8,6),shab:c(-4)},
 m:{p:[...QUAD,...GMAX],s:[...ADD,'soleus',...HAM],st:[...GMED,...ANK,...FOOT,...ABS,...BACK]},pk:.68,
 ph:[[0,'站穩','重心在支撐腳全腳掌,另一腳向前伸'],[.12,'下降','臀部向後找箱子,2–3 秒慢慢放'],[.37,'輕觸箱面','不要整個坐下去卸力'],[.66,'站起','支撐腳推地,膝蓋朝腳尖方向']],
 tips:['起始:箱子放在身後,單腳站,雙手前伸配重。','下降:髖先向後,膝蓋對準第二趾,腳跟不離地。','底部輕觸箱面後站起;熟練後降低箱高,再進階手槍蹲。'],bad:'膝蓋往內倒、腳弓塌下、靠身體甩上來。',
 force:'支撐腳的大腿前側與臀部是主要出力;臀中肌與足踝負責不搖晃。',arrow:[[-330,760,-60],[-330,500,-60]],props:[['box',-83,300,-265,360,300,300]],chains:['ext3','ll']});

add({id:'t_bss',g:0,n:2,z:'保加利亞分腿蹲',dose:'每側 8 下',yaw:-90,
 mo:{hold:['foR',61,61],ik:{L:'fo'},vh:1800,vw:1650,cz:-170},
 ch:{...ARMS,flatR:c(1),hipR:p(16,96),kneeR:p(12,96),pf:p(4,18),tf:p(0,4),nk:p(0,-10),fyL:c(362),fzL:c(-560),ankL:c(-42),kneeL:c(50),hipL:c(-10),sh:c(-12),shab:c(26),el:c(92)},
 m:{p:[...QUAD,...GMAX],s:[...ADD,...HAM,'soleus'],st:[...GMED,...ABS,...BACK,...ANK]},pk:.68,
 ph:[[0,'預備','後腳背輕放凳面,重心在前腳'],[.12,'下降','身體直直往下,略微前傾'],[.37,'最低點','後膝接近地面,前腳跟踩實'],[.66,'推起','前腳出力,後腳只維持平衡']],
 tips:['前後腳距離:蹲到底時前腳腳跟仍能踩實。','軀幹可略前傾,骨盆保持正向不旋轉。','約八成以上重量放在前腳。'],bad:'後腳用力蹬、前膝內夾、下背過度拱起。',
 force:'前腳臀大肌與股四頭肌主要出力;後腳髖前側主要是被伸展。',arrow:[[-330,800,40],[-330,520,40]],props:[['bench',0,310,-590,460,310,260]],chains:['ext3','ll']});

add({id:'t_rdl',g:0,n:3,z:'單腳羅馬尼亞硬舉',dose:'每側 8 下',yaw:-90,dur:5,
 mo:{hold:['foR',61,61],vh:1800,vw:2350,cz:200},
 ch:{...ARMS,flatR:c(1),pf:p(0,80),hipR:p(2,76),kneeR:p(5,18),hipL:p(0,0),kneeL:p(3,6),ankL:c(-10),tf:p(0,4),nk:p(0,-28),sh:p(6,168),el:p(8,4),shab:c(-4)},
 m:{p:[...HAM,...GMAX],s:['adductor magnus',...BACK],st:[...GMED,...ANK,...FOOT,...ABS,...ROT]},pk:.3,
 ph:[[0,'站直','支撐腳膝蓋微彎'],[.12,'髖向後折','後腳與軀幹像翹翹板一起動'],[.37,'最低點','支撐腳後側有明顯張力'],[.66,'回正','臀部往前推,回到站直']],
 tips:['支撐腳膝蓋微彎並固定角度。','背部打直,後腳與頭成一直線。','骨盆朝向地面,不要翻開。'],bad:'彎腰駝背去摸地、骨盆打開、膝蓋鎖死。',
 force:'支撐腳的腿後肌群與臀大肌(後側鏈)主要出力。',arrow:[[-330,620,480],[-330,360,480]],chains:['sbl','bfl']});

add({id:'t_stepup',g:0,n:4,z:'登階上台',dose:'每側 10 下',yaw:-90,dur:5,
 mo:{hold:['foR',361,300],ik:{L:'fo'},vh:2250,vw:1600,cz:120},
 ch:{...ARMS,flatR:c(1),flatL:c(1),hipR:p(88,2),kneeR:p(92,2),pf:p(16,2),tf:p(4,0),kneeL:c(20),hipL:c(0),
  fyL:[[0,61],[.08,61],[.22,470],[.35,361],[.65,361],[.78,470],[.95,61]],fzL:[[0,-40],[.08,-40],[.22,90],[.35,300],[.65,300],[.78,90],[.95,-40]],sh:c(4),el:c(10),shab:c(-4)},
 m:{p:[...QUAD,...GMAX],s:[...HAM,...ADD],st:[...GMED,...CALF,...ANK,...ABS]},pk:.25,
 ph:[[0,'預備','工作腳整個腳掌踩上箱面'],[.1,'上台','箱上那隻腳出力,把身體推高'],[.36,'站直','髖膝完全伸直'],[.7,'下台','用箱上腳控制,慢慢放下']],
 tips:['箱高約讓膝蓋呈 90 度,新手從矮箱開始。','全腳掌踩上箱面,膝蓋對準腳尖。','下放時一樣慢,不要掉下來。'],bad:'後腳蹬地借力、身體大幅前撲、膝內夾。',
 force:'箱上腳的股四頭肌與臀大肌主要出力。',arrow:[[-360,620,-200],[-360,1000,-200]],props:[['box',0,300,330,460,300,330]],chains:['ext3','ll']});

add({id:'t_stepcalf',g:1,n:5,z:'登階+單腳提踵',dose:'每側 8 下',yaw:-90,dur:5,
 mo:{hold:['toR',254,408],vh:2300,vw:1500,cz:130},
 ch:{...ARMS,flatR:[[0,1],[.38,1],[.48,0],[.68,0],[.78,1]],ankR:[[0,0],[.38,0],[.48,-30],[.68,-30],[.78,0]],toeR:[[0,0],[.38,0],[.48,30],[.68,30],[.78,0]],
  hipR:[[0,82],[.34,1],[.78,1],[.97,82]],kneeR:[[0,88],[.34,1],[.78,1],[.97,88]],pf:[[0,12],[.34,1],[.78,1],[.97,12]],
  hipL:[[0,-4],[.12,0],[.34,86],[.72,86],[.9,0],[.97,-4]],kneeL:[[0,48],[.14,80],[.34,94],[.72,94],[.9,60],[.97,48]],flatL:c(0),sh:p(10,-8),el:c(14),shab:c(-2)},
 m:{p:[...CALF,...GMAX,...QUAD],s:[...HAM,'tibialis posterior'],st:[...GMED,'fibularis longus','fibularis brevis',...FOOT,...ABS]},pk:.52,
 ph:[[0,'預備','工作腳踩上箱面'],[.1,'上台抬膝','箱上腳伸直,另一腳抬膝'],[.42,'踮起','站穩後腳跟離地'],[.72,'放下','先落腳跟,再慢慢下台']],
 tips:['先站穩,再踮起腳跟,分兩段做。','踮起時重心壓在大拇趾與第二趾球。','支撐腳骨盆保持水平。'],bad:'腳踝往外翻、用衝力彈上去、站不穩就抬腳跟。',
 force:'上台靠臀與大腿,踮起靠小腿三頭肌,足踝外側與足弓維持穩定。',arrow:[[-360,700,-160],[-360,1150,-160]],props:[['box',0,250,390,440,250,320]],chains:['sbl','ext3']});

const SUPINE={pf:p(-90,-117),nk:p(4,24),sh:p(0,-24),el:c(6),shab:c(8),pro:c(75),fin:c(18)};
add({id:'t_slbridge',g:1,n:6,z:'單腳臀橋',dose:'每側 10 下',yaw:-90,
 mo:{hold:['T',105,0],ik:{R:'fo'},vh:1100,vw:2100,cz:80},
 ch:{...SUPINE,flatR:c(1),fyR:c(61),fzR:c(660),hipR:c(50),kneeR:c(100),hipL:p(48,22),kneeL:c(2),ankL:c(-8)},
 m:{p:[...GMAX],s:[...HAM,'adductor magnus'],st:[...GMED,...ABS,...BACK]},pk:.5,
 ph:[[0,'仰躺','支撐腳屈膝踩地,另一腳伸直'],[.12,'推起','腳跟推地,臀部抬高'],[.37,'頂點','肩、髖、膝成一直線'],[.66,'放下','骨盆保持水平慢慢降']],
 tips:['支撐腳腳跟靠近臀部約一個手掌以上。','腳跟推地、夾臀抬起,不用腰頂。','兩側髖骨維持同高。'],bad:'骨盆向懸空側掉、腰過度反拱、大腿後側抽筋時硬撐(把腳放遠近些調整)。',
 force:'支撐腳臀大肌主要出力,腿後肌協助。',arrow:[[-300,280,330],[-300,560,330]],props:[['mat',0,0,120,700,0,2000]],chains:['sbl','bfl']});

add({id:'t_wallcalf',g:1,n:7,z:'扶牆單腳提踵',dose:'每側 12 下',yaw:-90,dur:4,
 mo:{hold:['toR',4,169],vh:2000,vw:1500,cz:170},
 ch:{...ARMS,flatR:c(0),ankR:p(0,-32),toeR:p(0,32),hipR:c(0),kneeR:c(2),hipL:c(40),kneeL:c(92),ankL:c(-10),sh:c(82),el:c(14),wr:c(-55),shab:c(0),pro:c(150),fin:c(5),pf:c(2)},
 m:{p:[...CALF],s:['tibialis posterior'],st:['fibularis longus','fibularis brevis',...FOOT,...GMED]},pk:.5,
 ph:[[0,'扶牆站穩','單腳站,手只做平衡'],[.12,'踮起','腳跟垂直向上'],[.37,'頂點','停 1 秒'],[.66,'放下','下降比上升慢']],
 tips:['膝蓋打直:偏向練腓腸肌。','膝蓋微彎再做一組:偏向練比目魚肌。','踮到最高、重心在大拇趾球。'],bad:'手撐牆借力、身體前後晃、腳外側著力。',
 force:'小腿三頭肌經跟腱出力,足底與足踝穩定。',arrow:[[-300,200,-200],[-300,520,-200]],props:[['wall',0,1750,'hand',520,1750,50]],chains:['sbl','dfl']});

const SIDE={pl:c(-90),shL:c(95),elL:c(100),shR:c(30),elR:c(60),nl:c(18),shab:c(4),pro:c(75),fin:c(20)};
add({id:'t_abd',g:1,n:8,z:'側躺髖外展',dose:'每側 12 下',yaw:180,pit:.42,dur:4,
 mo:{gnd:1,vh:1000,vw:2150,cx:80},
 ch:{...SIDE,hipL:c(18),kneeL:c(28),hipR:c(-4),kneeR:c(3),habR:p(0,36),ankR:c(0)},
 m:{p:[...GMED],s:['tensor fasciae latae','gluteus maximus'],st:[...ABS,'quadratus lumborum']},pk:.5,
 ph:[[0,'側躺','身體成一直線,下腿微彎支撐'],[.12,'抬腿','腳跟帶頭往上、略往後'],[.37,'頂點','約 30–45 度即可'],[.66,'放下','控制著放,不要完全休息']],
 tips:['骨盆上下疊正,不往後倒。','腳尖朝前或微朝下,腳跟略在身體後方。','抬高以骨盆不動為限。'],bad:'腳抬到腳尖朝天(變成屈髖肌代償)、身體往後翻。',
 force:'上方腿的臀中肌、臀小肌主要出力。',arrow:[[-650,330,0],[-650,700,0]],mat:1,props:[['mat',80,0,0,2100,0,700]],chains:['ll']});

TRAIN.push({id:'clam',g:2,n:9,z:'蚌殼式',dose:'每側 12 下',yaw:28,pit:.55,p:GMED,s:[...ROT,'gluteus maximus'],st:ABS,
 tips:['側躺,髖約 45 度、膝約 90 度,雙腳併攏。','腳跟貼著,把上方膝蓋打開。','骨盆不動,打開到不後倒的角度就停。'],bad:'骨盆跟著往後翻、用甩的、腳跟分開。',
 force:'上方臀部外側與深層外旋肌出力。',arrow:[[-120,520,330],[-120,720,200]],props:[['mat',150,0,0,1900,0,700]],chains:['ll','dfl']});

add({id:'t_thrust',g:2,n:10,z:'靠凳臀推',dose:'10–12 下',yaw:-90,sym:1,
 mo:{hold:['T',470,0],ik:{R:'fo',L:'fo'},vh:1300,vw:1700,cz:60},
 ch:{pf:p(-54,-90),nk:p(14,34),flat:c(1),fy:c(61),fz:c(722),hip:c(40),knee:c(90),sh:p(8,6),el:c(22),shab:c(20),pro:c(40),fin:c(10)},
 m:{p:[...GMAX],s:[...HAM,'adductor magnus',...QUAD],st:[...GMED,...ABS,...BACK]},pk:.5,
 ph:[[0,'預備','肩胛下緣靠凳緣,雙腳踩地'],[.12,'推起','腳跟推地,臀部向上'],[.37,'頂點','大腿與軀幹成一直線,夾臀 1 秒'],[.66,'放下','髖向下,背部支點不滑動']],
 tips:['凳子要靠牆或固定,不會滑動。','頂點時小腿約垂直地面。','下巴微收、肋骨下壓。'],bad:'用腰反拱代替伸髖、脖子後仰、腳放太近或太遠。',
 force:'臀大肌主要出力,腿後肌與大腿前側協助。',arrow:[[-380,120,330],[-380,420,330]],props:[['bench',0,400,-150,620,400,240]],chains:['sbl','bfl']});

add({id:'t_rlunge',g:2,n:11,z:'後跨弓箭步',dose:'每側 10 下',yaw:-90,
 mo:{hold:['foR',61,61],ik:{L:'to'},vh:1800,vw:1750,cz:-90},
 ch:{...ARMS,flatR:c(1),hipR:p(2,90),kneeR:p(2,94),pf:p(2,10),fyL:[[0,4],[.14,90],[.34,6],[.66,6],[.82,90],[.97,4]],fzL:p(169,-580),ankL:p(0,4),toeL:p(0,56),kneeL:c(30),hipL:c(0),sh:c(-12),shab:c(26),el:c(92)},
 m:{p:[...QUAD,...GMAX],s:[...ADD,...HAM],st:[...GMED,...CALF,...ANK,...ABS]},pk:.68,
 ph:[[0,'站立','雙腳與髖同寬'],[.1,'後跨','一腳向後,前腳不動'],[.36,'下降','兩膝約 90 度'],[.68,'收回','前腳推地站起']],
 tips:['向後跨,前腳全腳掌踩穩。','前膝對齊腳尖方向。','左右腳保持約一個拳頭以上的寬度。'],bad:'前後腳踩成一直線而搖晃、後膝撞地、前腳跟離地。',
 force:'前腳的股四頭肌與臀大肌主要出力。',arrow:[[-330,900,-200],[-330,620,-520]],chains:['ext3','ll']});

add({id:'t_nordic',g:2,n:12,z:'北歐腿後肌離心彎舉',dose:'慢速 4–6 下',yaw:-90,sym:1,dur:6,
 mo:{hold:['tiR',62,0],vh:1500,vw:1800,cz:120},
 ch:{pf:[[0,0],[.5,48],[.62,48],[.95,0]],knee:[[0,90],[.5,42],[.62,42],[.95,90]],hip:c(0),ank:c(-58),sh:c(34),el:c(122),shab:c(-6),shrot:c(-24),pro:c(90),fin:c(5),nk:p(0,-14)},
 m:{p:[...HAM],s:[...GMAX,'medial head of gastrocnemius','lateral head of gastrocnemius'],st:[...ABS,...BACK]},pk:.45,
 ph:[[0,'高跪姿','腳踝固定,膝下墊軟墊'],[.12,'緩慢前傾','肩、髖、膝一直線,用腿後煞車'],[.5,'撐不住前停住','新手角度小即可'],[.66,'回正','手撐地輔助推回']],
 tips:['腳踝要固定牢(器材或夥伴壓住)。','3–5 秒慢慢往前,臀部不要往後翹。','撐不住時手先落地緩衝。'],bad:'折髖讓難度變假、直接摔下去、第一次就做太多下。',
 force:'腿後肌群離心出力(一邊被拉長一邊煞車)。抽筋或舊傷者先不要做。',arrow:[[-330,1000,0],[-330,940,420]],props:[['mat',0,0,50,700,0,1500],['pad',0,135,-360,420]],chains:['sbl']});
}
