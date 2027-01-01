import {lessons} from './data/lessons.js'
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

