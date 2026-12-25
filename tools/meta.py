# base | 中文 | 區域 | 可附著剛體 | 活化頻道 | 功能
# rigid tokens: P L T C H cl sc hu ul ra ha F(all fingers) F1 F5 F25 fe pa ti fo to
M='''
adductor brevis|內收短肌|thigh|P fe|addu|髖內收、協助屈髖
adductor longus|內收長肌|thigh|P fe|addu|髖內收、協助屈髖
adductor magnus|內收大肌|thigh|P fe|addu|髖內收、後束伸髖
adductor minimus|內收小肌|thigh|P fe|addu|髖內收
gracilis|股薄肌|thigh|P fe ti|addu|髖內收、屈膝內旋
pectineus|恥骨肌|thigh|P fe|addu|髖內收、屈髖
sartorius|縫匠肌|thigh|P fe ti|hflex|屈髖外展外旋、屈膝
rectus femoris|股直肌|thigh|P fe pa ti|rf|伸膝、屈髖（雙關節）
vastus intermedius|股中間肌|thigh|fe pa|quad|伸膝
vastus lateralis|股外側肌|thigh|fe pa ti|quad|伸膝
vastus medialis|股內側肌|thigh|fe pa ti|quad|伸膝、穩定髕骨內側
long head of biceps femoris|股二頭肌長頭|thigh|P fe ti|ham|伸髖、屈膝外旋
short head of biceps femoris|股二頭肌短頭|thigh|fe ti|ham|屈膝外旋
semimembranosus|半膜肌|thigh|P fe ti|ham|伸髖、屈膝內旋
semitendinosus|半腱肌|thigh|P fe ti|ham|伸髖、屈膝內旋
gluteus maximus|臀大肌|hip|P fe|gmax|伸髖、外旋
gluteus medius|臀中肌|hip|P fe|gmed|髖外展、單腳站時穩定骨盆
gluteus minimus|臀小肌|hip|P fe|gmed|髖外展、內旋
tensor fasciae latae|闊筋膜張肌|hip|P fe|gmed|屈髖外展內旋、拉緊髂脛束
piriformis|梨狀肌|hip|P fe|erot|髖外旋
gemellus inferior|下孖肌|hip|P fe|erot|髖外旋
gemellus superior|上孖肌|hip|P fe|erot|髖外旋
obturator externus|閉孔外肌|hip|P fe|erot|髖外旋
obturator internus|閉孔內肌|hip|P fe|erot|髖外旋
quadratus femoris|股方肌|hip|P fe|erot|髖外旋
iliacus|髂肌|hip|P fe|hflex|屈髖
psoas major|腰大肌|hip|L P fe|hflex|屈髖、穩定腰椎
iliococcygeus|髂尾肌|core|P|tva|骨盆底支撐
pubococcygeus|恥尾肌|core|P|tva|骨盆底支撐
puborectalis|恥骨直腸肌|core|P|tva|骨盆底支撐
coccygeus|尾骨肌|core|P|tva|骨盆底支撐
tendinous arch of levator ani|提肛肌腱弓|core|P|-|骨盆底筋膜附著
lateral head of gastrocnemius|腓腸肌外側頭|shank|fe ti fo|gast|蹠屈、協助屈膝
medial head of gastrocnemius|腓腸肌內側頭|shank|fe ti fo|gast|蹠屈、協助屈膝
soleus|比目魚肌|shank|ti fo|sol|蹠屈、站立時控制脛骨前傾
plantaris|蹠肌|shank|fe ti fo|gast|協助蹠屈
popliteus|膕肌|shank|fe ti|tp|解鎖伸直的膝關節
tibialis anterior|脛前肌|shank|ti fo|ta|足背屈、內翻
tibialis posterior|脛後肌|shank|ti fo|tp|蹠屈內翻、撐起足弓
extensor digitorum longus|伸趾長肌|shank|ti fo to|ta|伸趾、足背屈
extensor hallucis longus|伸拇趾長肌|shank|ti fo to|ta|伸大拇趾、足背屈
fibularis tertius|第三腓骨肌|shank|ti fo|ta|足背屈、外翻
fibularis longus|腓骨長肌|shank|ti fo|per|蹠屈外翻、支撐橫足弓
fibularis brevis|腓骨短肌|shank|ti fo|per|蹠屈外翻
flexor digitorum longus|屈趾長肌|shank|ti fo to|tp|屈趾、蹠屈
flexor hallucis longus|屈拇趾長肌|shank|ti fo to|tp|屈大拇趾、蹬地
abductor digiti minimi of foot|足小趾外展肌|foot|fo to|foot|小趾外展
abductor hallucis|拇趾外展肌|foot|fo to|foot|支撐內側足弓
oblique head of adductor hallucis|拇趾內收肌斜頭|foot|fo to|foot|拇趾內收
transverse head of adductor hallucis|拇趾內收肌橫頭|foot|fo to|foot|支撐橫足弓
extensor digitorum brevis|伸趾短肌|foot|fo to|ta|伸趾
extensor hallucis brevis|伸拇趾短肌|foot|fo to|ta|伸大拇趾
flexor digitorum brevis|屈趾短肌|foot|fo to|foot|屈趾、支撐縱足弓
flexor accessorius|蹠方肌|foot|fo|foot|協助屈趾
flexor digiti minimi brevis of foot|足屈小趾短肌|foot|fo to|foot|屈小趾
lateral head of flexor hallucis brevis|屈拇趾短肌外側頭|foot|fo to|foot|屈大拇趾
medial head of flexor hallucis brevis|屈拇趾短肌內側頭|foot|fo to|foot|屈大拇趾
first lumbrical of foot|足第一蚓狀肌|foot|fo to|foot|屈蹠趾關節
second lumbrical of foot|足第二蚓狀肌|foot|fo to|foot|屈蹠趾關節
third lumbrical of foot|足第三蚓狀肌|foot|fo to|foot|屈蹠趾關節
fourth lumbrical of foot|足第四蚓狀肌|foot|fo to|foot|屈蹠趾關節
first plantar interosseous of foot|足第一蹠側骨間肌|foot|fo to|foot|腳趾內收
second plantar interosseous of foot|足第二蹠側骨間肌|foot|fo to|foot|腳趾內收
third plantar interosseous of foot|足第三蹠側骨間肌|foot|fo to|foot|腳趾內收
set of dorsal interossei of foot|足背側骨間肌|foot|fo to|foot|腳趾外展
opponens digiti minimi of foot|足小趾對掌肌|foot|fo|foot|穩定第五蹠骨
rectus abdominis|腹直肌|core|P T|ab|軀幹屈曲、骨盆後傾
pyramidalis|錐狀肌|core|P|ab|拉緊白線
external oblique|腹外斜肌|core|P L T|obl|軀幹側屈、對側旋轉
internal oblique|腹內斜肌|core|P L T|obl|軀幹側屈、同側旋轉
transversus abdominis|腹橫肌|core|P L T|tva|增加腹內壓、穩定腰椎
diaphragm|橫膈膜|core|L T|tva|吸氣、協助腹內壓
quadratus lumborum|腰方肌|core|P L T|ql|側屈、抬高骨盆
multifidus|多裂肌|core|P L T C|es|節段穩定、伸展脊椎
lumbar rotator|腰迴旋肌|core|P L|es|脊椎節段旋轉與感覺
thoracic rotator|胸迴旋肌|trunk|L T|es|脊椎節段旋轉
cervical rotator|頸迴旋肌|neck|T C|neckx|頸椎節段旋轉
set of interspinales lumborum|腰棘間肌|core|P L|es|腰椎伸展穩定
set of interspinales thoracis|胸棘間肌|trunk|L T|es|胸椎伸展穩定
set of interspinales cervicis|頸棘間肌|neck|T C|neckx|頸椎伸展穩定
set of lateral lumbar intertransversarius muscles|腰外側橫突間肌|core|P L|ql|腰椎側屈
set of medial lumbar intertransversarius muscles|腰內側橫突間肌|core|P L|ql|腰椎側屈
set of anterior cervical intertransversarii|頸前橫突間肌|neck|T C|neckf|頸椎側屈
set of posterior cervical intertransversarii|頸後橫突間肌|neck|T C|neckx|頸椎側屈
set of levatores costarum breves|提肋短肌|trunk|L T C7|-|協助抬高肋骨
set of levatores costarum longi|提肋長肌|trunk|L T C7|-|協助抬高肋骨
external intercostal muscle|肋間外肌|trunk|L T|obl|吸氣、穩定肋籠
internal intercostal muscle|肋間內肌|trunk|L T|obl|呼氣、穩定肋籠
innermost intercostal muscle|肋間最內肌|trunk|L T|-|穩定肋籠
transversus thoracis|胸橫肌|trunk|T|-|用力呼氣
iliocostalis lumborum|腰髂肋肌|trunk|P L T|es|脊椎伸展、側屈
iliocostalis thoracis|胸髂肋肌|trunk|L T|es|脊椎伸展、側屈
iliocostalis cervicis|頸髂肋肌|neck|T C|es|頸椎伸展、側屈
longissimus thoracis|胸最長肌|trunk|P L T|es|脊椎伸展
longissimus cervicis|頸最長肌|neck|T C|neckx|頸椎伸展
longissimus capitis|頭最長肌|neck|T C H|neckx|頭部伸展、同側旋轉
spinalis thoracis|胸棘肌|trunk|L T|es|脊椎伸展
spinalis cervicis|頸棘肌|neck|T C|neckx|頸椎伸展
semispinalis thoracis|胸半棘肌|trunk|L T C|es|脊椎伸展、對側旋轉
semispinalis cervicis|頸半棘肌|neck|T C|neckx|頸椎伸展
semispinalis capitis|頭半棘肌|neck|T C H|neckx|頭部伸展
splenius capitis|頭夾肌|neck|T C H|neckx|頭部伸展、同側旋轉
splenius cervicis|頸夾肌|neck|T C|neckx|頸椎伸展、同側旋轉
serratus posterior inferior|下後鋸肌|trunk|L T|-|下拉下位肋骨
serratus posterior superior|上後鋸肌|trunk|C7 T|-|上提上位肋骨
obliquus capitis inferior|頭下斜肌|neck|C|neckx|寰樞關節旋轉
obliquus capitis superior|頭上斜肌|neck|C1 H|neckx|頭部伸展
rectus capitis posterior major|頭後大直肌|neck|C2 C1 H|neckx|頭部伸展旋轉
rectus capitis posterior minor|頭後小直肌|neck|C1 H|neckx|頭部伸展
rectus capitis anterior|頭前直肌|neck|C1 H|neckf|頭部前屈
rectus capitis lateralis|頭外側直肌|neck|C1 H|neckf|頭部側屈
longus capitis|頭長肌|neck|C H|neckf|頭頸前屈
inferior oblique part of longus colli|頸長肌下斜部|neck|T C|neckf|頸椎前屈穩定
superior oblique part of longus colli|頸長肌上斜部|neck|C|neckf|頸椎前屈穩定
vertical intermediate part of longus colli|頸長肌垂直部|neck|T C|neckf|頸椎前屈穩定
scalenus anterior|前斜角肌|neck|T C|neckf|頸側屈、上提第一肋
scalenus medius|中斜角肌|neck|T C|neckf|頸側屈、上提第一肋
scalenus posterior|後斜角肌|neck|T C|neckf|頸側屈、上提第二肋
sternocleidomastoid|胸鎖乳突肌|neck|T cl H|neckf|頭頸前屈、對側旋轉
platysma|頸闊肌|neck|T C H|-|繃緊頸部皮膚
sternohyoid|胸骨舌骨肌|neck|T C H|neckf|下拉舌骨
sternothyroid|胸骨甲狀肌|neck|T C H|neckf|下拉喉部
thyrohyoid|甲狀舌骨肌|neck|C H|neckf|連結喉與舌骨
omohyoid|肩胛舌骨肌|neck|sc T C H|neckf|下拉舌骨
intermediate tendon|肩胛舌骨肌中間腱|neck|T C|-|連接肩胛舌骨肌兩腹
stylohyoid|莖突舌骨肌|neck|H|-|上提舌骨
mylohyoid|下頜舌骨肌|neck|H|-|構成口腔底
geniohyoid|頦舌骨肌|neck|H|-|前移舌骨
superficial part of masseter|咬肌淺部|face|H|-|閉口咀嚼
deep part of masseter|咬肌深部|face|H|-|閉口咀嚼
temporalis|顳肌|face|H|-|閉口咀嚼
medial pterygoid|翼內肌|face|H|-|閉口咀嚼
upper head of lateral pterygoid|翼外肌上頭|face|H|-|穩定下頜關節
lower head of lateral pterygoid|翼外肌下頭|face|H|-|張口前推下頜
frontalis|額肌|face|H|-|抬眉
occipitalis|枕肌|face|H|-|後拉頭皮
temporoparietalis|顳頂肌|face|H|-|拉緊頭皮
aponeurosis of epicranius|帽狀腱膜|face|H|-|連接額肌與枕肌的筋膜
orbital part of orbicularis oculi|眼輪匝肌眶部|face|H|-|用力閉眼
palpebral part of orbicularis oculi|眼輪匝肌瞼部|face|H|-|眨眼
orbicularis oris|口輪匝肌|face|H|-|閉唇
buccinator|頰肌|face|H|-|壓緊臉頰
corrugator supercilii|皺眉肌|face|H|-|皺眉
procerus|鼻眉肌|face|H|-|下拉眉心
nasalis|鼻肌|face|H|-|控制鼻孔
depressor septi nasi|降鼻中隔肌|face|H|-|下拉鼻中隔
levator anguli oris|提口角肌|face|H|-|上提嘴角
levator labii superioris|提上唇肌|face|H|-|上提上唇
levator labii superioris alaeque nasi|提上唇鼻翼肌|face|H|-|上提上唇與鼻翼
zygomaticus major|顴大肌|face|H|-|微笑
zygomaticus minor|顴小肌|face|H|-|上提上唇
risorius|笑肌|face|H|-|外拉嘴角
depressor anguli oris|降口角肌|face|H|-|下拉嘴角
depressor labii inferioris|降下唇肌|face|H|-|下拉下唇
mentalis|頦肌|face|H|-|上推下唇
ascending part of trapezius|斜方肌下束|shoulder|T L sc|trapl|肩胛下拉、上旋
transverse part of trapezius|斜方肌中束|shoulder|T C7 sc|trapl|肩胛後收
descending part of trapezius|斜方肌上束|shoulder|C H cl sc|trapu|肩胛上提、上旋
latissimus dorsi|背闊肌|shoulder|P L T hu|lat|肩伸展、內收、內旋
rhomboid major|大菱形肌|shoulder|T sc|trapl|肩胛後收、下旋
rhomboid minor|小菱形肌|shoulder|C7 T sc|trapl|肩胛後收、下旋
levator scapulae|提肩胛肌|shoulder|C sc|trapu|肩胛上提
serratus anterior|前鋸肌|shoulder|T sc|serr|肩胛前伸、上旋
pectoralis minor|胸小肌|shoulder|T sc|pec|肩胛前傾、下壓
subclavius|鎖骨下肌|shoulder|T cl|pec|穩定鎖骨
sternocostal part of pectoralis major|胸大肌胸肋部|shoulder|T hu|pec|肩水平內收、內旋
clavicular part of pectoralis major|胸大肌鎖骨部|shoulder|cl hu|pec|肩屈曲、水平內收
abdominal part of pectoralis major|胸大肌腹部|shoulder|T hu|pec|肩內收、下壓
clavicular part of deltoid|三角肌前束|shoulder|cl hu|dlta|肩屈曲
acromial part of deltoid|三角肌中束|shoulder|sc hu|dltm|肩外展
spinal part of deltoid|三角肌後束|shoulder|sc hu|dltp|肩伸展、水平外展
supraspinatus|棘上肌|shoulder|sc hu|cuff|啟動肩外展、穩定肱骨頭
infraspinatus muscle|棘下肌|shoulder|sc hu|cuff|肩外旋
teres minor|小圓肌|shoulder|sc hu|cuff|肩外旋
subscapularis|肩胛下肌|shoulder|sc hu|cuff|肩內旋
teres major|大圓肌|shoulder|sc hu|lat|肩伸展、內旋
coracobrachialis|喙肱肌|arm|sc hu|bic|肩屈曲、內收
long head of biceps brachii|肱二頭肌長頭|arm|sc hu ra ul|bic|屈肘、前臂旋後
short head of biceps brachii|肱二頭肌短頭|arm|sc hu ra ul|bic|屈肘、前臂旋後
brachialis|肱肌|arm|hu ul|bic|屈肘
brachioradialis|肱橈肌|arm|hu ra ul|bic|屈肘
long head of triceps brachii|肱三頭肌長頭|arm|sc hu ul|tri|伸肘、肩伸展
lateral head of triceps brachii|肱三頭肌外側頭|arm|hu ul|tri|伸肘
medial head of triceps brachii|肱三頭肌內側頭|arm|hu ul|tri|伸肘
anconeus|肘肌|arm|hu ul|tri|協助伸肘
supinator|旋後肌|forearm|hu ul ra|bic|前臂旋後
humeral head of pronator teres|旋前圓肌肱頭|forearm|hu ul ra|ffl|前臂旋前
ulnar head of pronator teres|旋前圓肌尺頭|forearm|ul ra|ffl|前臂旋前
pronator quadratus|旋前方肌|forearm|ul ra|ffl|前臂旋前
flexor carpi radialis|橈側屈腕肌|forearm|hu ul ra ha|ffl|屈腕、橈偏
palmaris longus|掌長肌|forearm|hu ul ra ha|ffl|屈腕、拉緊掌腱膜
humeral head of flexor carpi ulnaris|尺側屈腕肌肱頭|forearm|hu ul ha|ffl|屈腕、尺偏
ulnar head of flexor carpi ulnaris|尺側屈腕肌尺頭|forearm|hu ul ha|ffl|屈腕、尺偏
humeroulnar head of flexor digitorum superficialis|屈指淺肌肱尺頭|forearm|hu ul ra ha F25|ffl|屈近端指間關節
radial head of flexor digitorum superficialis|屈指淺肌橈頭|forearm|ra ul ha F25|ffl|屈近端指間關節
flexor digitorum profundus|屈指深肌|forearm|ul ra ha F25|ffl|屈遠端指間關節
flexor pollicis longus|屈拇指長肌|forearm|ul ra ha F1|ffl|屈拇指
extensor carpi radialis brevis|橈側伸腕短肌|forearm|hu ul ra ha|fex|伸腕
extensor carpi radialis longus|橈側伸腕長肌|forearm|hu ul ra ha|fex|伸腕、橈偏
humeral head of extensor carpi ulnaris|尺側伸腕肌肱頭|forearm|hu ul ra ha|fex|伸腕、尺偏
ulnar head of extensor carpi ulnaris|尺側伸腕肌尺頭|forearm|ul ra ha|fex|伸腕、尺偏
extensor digitorum|伸指肌|forearm|hu ul ra ha F25|fex|伸指、伸腕
extensor digiti minimi|伸小指肌|forearm|hu ul ra ha F5|fex|伸小指
extensor indicis|伸食指肌|forearm|ul ra ha F25|fex|伸食指
extensor pollicis brevis|伸拇指短肌|forearm|ul ra ha F1|fex|伸拇指
extensor pollicis longus|伸拇指長肌|forearm|ul ra ha F1|fex|伸拇指
abductor pollicis longus|外展拇指長肌|forearm|ul ra ha|fex|拇指外展
abductor pollicis brevis|外展拇指短肌|hand|ha F1|ffl|拇指外展
opponens pollicis|拇指對掌肌|hand|ha|ffl|拇指對掌
superficial head of flexor pollicis brevis|屈拇指短肌淺頭|hand|ha F1|ffl|屈拇指
deep head of flexor pollicis brevis|屈拇指短肌深頭|hand|ha F1|ffl|屈拇指
oblique head of adductor pollicis|內收拇指肌斜頭|hand|ha F1|ffl|拇指內收
transverse head of adductor pollicis|內收拇指肌橫頭|hand|ha F1|ffl|拇指內收
abductor digiti minimi of hand|外展小指肌|hand|ha F5|ffl|小指外展
flexor digiti minimi brevis of hand|屈小指短肌|hand|ha F5|ffl|屈小指
opponens digiti minimi of hand|小指對掌肌|hand|ha|ffl|小指對掌
set of lumbricals of hand|手蚓狀肌|hand|ha F25|ffl|屈掌指、伸指間關節
set of dorsal interossei of hand|手背側骨間肌|hand|ha F25|ffl|手指外展
set of palmar interossei of hand|手掌側骨間肌|hand|ha F25|ffl|手指內收
'''
# 肌腱、筋膜、韌帶
T='''
calcaneal tendon|阿基里斯腱|shank|ti fo|gast|傳遞小腿三頭肌力量到跟骨
iliotibial tract|髂脛束|thigh|P fe ti|gmed|連接臀大肌、闊筋膜張肌到脛骨外側
inguinal ligament|腹股溝韌帶|core|P|-|腹外斜肌腱膜下緣
linea alba|白線|core|P T|ab|左右腹肌腱膜交會處
long plantar ligament|足底長韌帶|foot|fo|foot|支撐外側縱足弓
flexor retinaculum of wrist|屈肌支持帶|hand|ha|ffl|構成腕隧道頂部
interosseous membrane of forearm|前臂骨間膜|forearm|ul ra|-|連接橈骨與尺骨
interosseous membrane of leg|小腿骨間膜|shank|ti|-|連接脛骨與腓骨
patellar ligament|髕韌帶|thigh|pa ti|quad|把股四頭肌力量傳到脛骨粗隆
plantar fascia|足底筋膜|foot|fo to|foot|支撐足弓、蹬地時絞緊
sacrotuberous ligament|薦結節韌帶|hip|P|ham|連接腿後肌群與薦骨、豎脊肌
thoracolumbar fascia|胸腰筋膜|trunk|P L T|lat|連接背闊肌與對側臀大肌
'''
O=dict(first=1,second=2,third=3,fourth=4,fifth=5,sixth=6,seventh=7,eighth=8,ninth=9,tenth=10,eleventh=11,twelfth=12)
ZN=dict(zip(range(1,13),'一二三四五六七八九十'));ZN[10]='十';ZN[11]='十一';ZN[12]='十二'
B={'atlas':('寰椎（第一頸椎）','C1'),'axis':('樞椎（第二頸椎）','C2'),'body of sternum':('胸骨體','T'),'manubrium':('胸骨柄','T'),'xiphoid process':('劍突','T'),
'costal cartilage':('肋軟骨','T'),'sacrum':('薦骨與尾骨','P'),'hip bone':('髖骨','P'),'femur':('股骨','fe'),'patella':('髕骨','pa'),'tibia':('脛骨','ti'),'fibula':('腓骨','ti'),
'talus':('距骨','fo'),'calcaneus':('跟骨','fo'),'cuboid bone':('骰骨','fo'),'navicular bone of foot':('足舟骨','fo'),'medial cuneiform bone':('內側楔骨','fo'),'intermediate cuneiform bone':('中間楔骨','fo'),'lateral cuneiform bone':('外側楔骨','fo'),'sesamoid bone of foot':('足籽骨','fo'),
'clavicle':('鎖骨','cl'),'scapula':('肩胛骨','sc'),'humerus':('肱骨','hu'),'ulna':('尺骨','ul'),'radius':('橈骨','ra'),
'scaphoid':('手舟骨','ha'),'lunate':('月狀骨','ha'),'triquetral':('三角骨','ha'),'pisiform':('豆狀骨','ha'),'trapezium':('大多角骨','ha'),'trapezoid':('小多角骨','ha'),'capitate':('頭狀骨','ha'),'hamate':('鉤狀骨','ha'),
'frontal bone':('額骨','H'),'parietal bone':('頂骨','H'),'temporal bone':('顳骨','H'),'occipital bone':('枕骨','H'),'sphenoid bone':('蝶骨','H'),'ethmoid':('篩骨','H'),'maxilla':('上頜骨','H'),'mandible':('下頜骨','H'),'zygomatic bone':('顴骨','H'),'nasal bone':('鼻骨','H'),'lacrimal bone':('淚骨','H'),'palatine bone':('腭骨','H'),'vomer':('犁骨','H'),'inferior nasal concha':('下鼻甲','H'),'hyoid bone':('舌骨','C3'),'thyroid cartilage':('甲狀軟骨','C5'),'set of nasal cartilages':('鼻軟骨','H'),'eyeball':('眼球','H')}
FG={'thumb':(1,'拇指'),'index finger':(2,'食指'),'middle finger':(3,'中指'),'ring finger':(4,'無名指'),'little finger':(5,'小指')}
TG={'big toe':'大拇趾','second toe':'第二趾','third toe':'第三趾','fourth toe':'第四趾','little toe':'小趾'}
import re
def bone(b):
    if b in B: return B[b]
    m=re.match(r'(\w+) (cervical|thoracic|lumbar) vertebra',b)
    if m:
        n=O[m[1]];c=m[2][0].upper(); return (f"第{ZN[n]}{dict(C='頸',T='胸',L='腰')[c]}椎", vb(c,n))
    m=re.match(r'intervertebral disk of (axis|(\w+) (cervical|thoracic|lumbar) vertebra)',b)
    if m:
        c,n=('C',2) if m[1]=='axis' else (m[3][0].upper(),O[m[2]])
        return ('椎間盤 '+c+str(n)+'–'+dict(C7='T1',T12='L1',L5='S1').get(c+str(n),c+str(n+1)),'disk '+c+str(n))
    m=re.match(r'(\w+) rib$',b)
    if m: n=O[m[1]];return (f'第{ZN[n]}肋骨','T12' if n==12 else 'T11' if n==11 else 'T')
    m=re.match(r'(\w+) costal cart',b)
    if m: return (f'第{ZN[O[m[1]]]}肋軟骨','T')
    m=re.match(r'(\w+) metacarpal',b)
    if m: return (f'第{ZN[O[m[1]]]}掌骨','ha')
    m=re.match(r'(\w+) metatarsal',b)
    if m: return (f'第{ZN[O[m[1]]]}蹠骨','fo')
    m=re.match(r'(proximal|middle|distal) phalanx of (.*)',b)
    if m:
        z=dict(proximal='近端',middle='中段',distal='遠端')[m[1]]
        if m[2] in FG: k,nm=FG[m[2]];return (nm+z+'指骨',f'd{k}'+m[1][0])
        return (TG[m[2]]+z+'趾骨','to')
    if 'tooth' in b: return ('牙齒','H')
def vb(c,n): return 'T' if c=='T' and n<11 else c+str(n)
MT={}
for typ,S in ((1,M),(2,T)):
    for l in S.strip().split('\n'):
        p=l.split('|'); assert len(p)==6,l
        MT[p[0]]=(typ,p[1],p[2],p[3].split(),p[4],p[5])
