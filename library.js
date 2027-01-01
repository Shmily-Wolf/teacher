const lessons=[
['小学','语文','一年级','静夜思','古诗 · 朗读','读准“疑、霜”，用自己的话说出诗人的思乡之情。','出示月光洒进房间的图片。问谁能描述地面像什么。','先圈出“疑”，讨论诗人是否真的看见霜。再做举头、低头的动作，两人互说每个动作对应的心情。','背诵并画出最喜欢的一句，写下画中人的想法。'],
['小学','数学','三年级','分数的初步认识','分数 · 平均分','用折纸解释二分之一的含义，辨别平均分与随意分。','两个人分一张纸，怎样分才能一样多？请学生演示。','分别横折、斜折同样大的正方形，涂一半。用重叠法验证两部分一样大。再展示不等分的反例，请学生说明原因。','把新纸折成四等份，标出四分之一，说清分母表示什么。'],
['小学','英语','四年级','My classroom','英语 · 方位词','用 in、on、under 描述文具的位置。','教师移动铅笔，请学生猜 Where is my pencil?','用书包、书桌示范三个位置。两人背靠背，一人描述，一人摆放，再对照并交换角色。','画出书桌，用三句英文描述三件物品的位置。'],
['高中','数学','高一','函数的单调性','函数 · 必修','用定义判断函数在给定区间上的单调性。','展示一天的气温曲线，请学生指出连续升温的区间。','对 f(x)=x²，在非负区间任取 x₁<x₂，将差写成 (x₂−x₁)(x₂+x₁)，讨论两因子的符号。追问跨过原点时结论是否成立。','用同样的方法证明负半轴上的单调性，并解释取两个特例为何不够。'],
['高中','物理','高一','牛顿第二定律','力与运动 · 必修','根据实验数据描述合力、质量与加速度的关系。','同一辆小车先后装上不同砝码，比较相同牵引力下的运动。','提供两组理想数据。质量为 1 kg 时，合力 1、2、3 N 对应加速度 1、2、3 m/s²。合力为 2 N 时，质量 1、2、4 kg 对应加速度 2、1、0.5 m/s²。分组绘制 a-F 和 a-1/m 图，归纳 F合=ma。','解释合力为零时小车能否继续运动，并写出理由。'],
['高中','语文','高一','登高','古诗 · 杜甫','通过意象及对仗分析诗中景与情的关系。','朗读前两联，记录听到的声音和看到的色彩。','一组分析“无边”和“不尽”的空间感，另一组比较“常作客”和“独登台”。互换证据，说明壮阔景象怎样衬托个人境遇。','选一组对仗，写一段有文本依据的赏析。']
]
const $=q=>document.querySelector(q),box=$('dialog'),field=$('input')
let level='全部',query='',current,stars=new Set()
try{stars=new Set(JSON.parse(localStorage.getItem('starLessons')||'[]'))}catch{}
function show(next='全部',key='',jump=true){
 level=next;query=key;field.value=key
 $('#filters').replaceChildren();$('#cards').replaceChildren()
 for(const name of ['全部','小学','高中','我的收藏']){
 const b=document.createElement('button');b.textContent=name;b.className=name===level?'active':'';b.onclick=()=>show(name,query);$('#filters').append(b)
 }
 if(key){const clear=document.createElement('button');clear.textContent='清除搜索 ×';clear.onclick=()=>show(level);$('#filters').append(clear)}
 lessons.forEach((row,i)=>{
 if(level!=='全部'&&(level==='我的收藏'?!stars.has(i):level!==row[0]))return
 if(!key.split(/\s+/).every(q=>row.join('').toLowerCase().includes(q.toLowerCase())))return
 const b=document.createElement('button');b.innerHTML=row.slice(0,3).join(' · ')+'<b>'+row[3]+'</b>'+row[4]+(stars.has(i)?'　♥':'　→');b.onclick=()=>openLesson(i);$('#cards').append(b)
 })
 const n=$('#cards').childElementCount
 $('#status').textContent=(key?'“'+key+'” · ':'')+(n?n+' 份原创示例教案，点击预览或下载':level==='我的收藏'&&!key?'还没有收藏，打开教案即可收藏。':'未找到匹配教案，试试其他关键词或学段。')
 if(jump)$('#library').scrollIntoView()
}
function openLesson(i){
 current=i;const row=lessons[i]
 $('article').textContent=row.slice(0,3).join(' · ')+'　原创示例'
 const title=document.createElement('h2');title.textContent=row[3];$('article').append(title)
 $('article').append(['教学目标','课堂导入（5 分钟）','探究活动（25 分钟）','巩固与评价（10 分钟）'].map((a,j)=>a+'\n'+row[j+5]).join('\n\n'))
 $('#fav').textContent=stars.has(i)?'取消收藏':'♡ 收藏';if(!box.open)box.showModal()
}
$('#fav').onclick=()=>{
 if(stars.has(current))stars.delete(current);else stars.add(current)
 try{localStorage.setItem('starLessons',JSON.stringify([...stars]))}catch{}
 openLesson(current);show(level,query,false)
}
$('#download').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',$('article').innerText],{type:'text/plain;charset=utf-8'}));a.download=lessons[current][3]+'-示例教案.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#close').onclick=()=>box.close()
$('#saved').onclick=()=>show('我的收藏')
$('form').onsubmit=e=>{e.preventDefault();show('全部',field.value.trim())}
document.querySelectorAll('.hot button').forEach(b=>b.onclick=()=>show('全部',b.textContent))
document.querySelectorAll('a[href="#library"]').forEach(a=>a.onclick=()=>show(a.dataset.level))
show('全部','',false)
