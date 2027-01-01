let render3D
const sky=document.querySelector('#sky'),scene=document.querySelector('#scene'),pauseBtn=document.querySelector('#pause')
let c=sky.getContext('2d'),w,h,x,y,s,d,seed=73,t=0,mx=0,my=0,px=0,py=0
const rand=()=> (seed=seed*16807%2147483647)/2147483647, {sin,cos,PI}=Math
function glow(a,b,r,color,k=1){
 c.save();c.translate(a,b);c.scale(1,k)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function star(a,b,r){
 glow(a,b,5*r,'#ff8b3699');glow(a,b,6*r,'#ffd18a',.022)
 c.fillStyle='#fff9db';c.beginPath();c.moveTo(a-r,b)
 for(let i=1;i<=4;i++)c.quadraticCurveTo(a,b,a-r*cos(i*PI/2),b-r*sin(i*PI/2))
 c.fill()
}
function resize(){
 w=scene.clientWidth;h=scene.clientHeight;d=Math.min(devicePixelRatio,1.6)
 x=w*(w<=800?.5:.735);y=h*(w<=800?.72:.515);s=w<=800?Math.min(w/750,h/1250):Math.min(w/1470,h/810)
 for(const canvas of [sky,scene]){canvas.width=w*d;canvas.height=h*d}
 c=sky.getContext('2d');seed=31;c.scale(d,d);c.globalCompositeOperation='lighter'
 glow(x,y,w*.7,'#0c214c');glow(w*.13,h*.86,w*.42,'#081737')
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.6)
 for(let i=0;i<1900;i++){
 let a=rand()*1600-800,b=sin(a*.007)*130+(rand()+rand()+rand()-1.5)*180
 glow(a,b,rand()*94+5,i%3?'#1746ad0a':'#854de00a',.6)
 }
 c.restore()
 for(let i=0;i<w*h/300;i++){
 let a=rand()*w,b=rand()*h,r=rand()**7*1.3+.28
 c.globalAlpha=.16+rand()*.8;c.fillStyle='#cce2ff';c.fillRect(a,b,r,r)
 if(r>1.25)glow(a,b,5,'#7dafff80')
 }
 c=scene.getContext('2d');draw()
}
// Project a curved sheet from the spine towards its outer edge.
function page(side,z,angle,ink,cover=false){
 function point(u,v){
 const bend=sin(PI*u),lift=sin(angle)*u
 return [side*u*(180+v*51)*cos(angle)+12*v, -69+v*158-36*u-25*bend-z*(1-.55*u)-165*lift+14*lift*v]
 }
 function line(a,b,v,move){
 for(let j=0;j<=28;j++){
 const q=point(a+(b-a)*j/28,v)
 if(!j&&move)c.moveTo(...q);else c.lineTo(...q)
 }}
 c.beginPath();line(0,1,0,true);line(1,0,1,false);c.closePath()
 const g=c.createLinearGradient(0,0,side*220*cos(angle),0)
 ;(cover?['#11254d','#3056a2','#193d7e','#102455']:ink?['#eda04d','#fff6c9','#fffdf2','#ffd48a']:['#b05d22','#edac5a','#fff1bb','#eaa855']).forEach((v,i)=>g.addColorStop([0,.19,.65,1][i],v))
 c.fillStyle=g;c.fill();c.lineWidth=cover?3:.8;c.strokeStyle=cover?'#ffcb68':ink?'#fffad3':'#9a531990';c.stroke()
 if(!ink)return
 c.strokeStyle='#75401773';c.lineWidth=1
 for(let i=0;i<17;i++){
 if(i===6)continue
 c.beginPath();line(.13,i%6===5?.65:.87,.12+i*.046,true);c.stroke()
 }
}
function draw(){
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 c.translate(x+px*10,y+py*9);c.scale(s,s);seed=95
 c.globalCompositeOperation='lighter'
 glow(0,-30,370,'#ff8a3488');glow(0,-70,190,'#ff9f49aa')
 function orbit(front){
 c.save();c.rotate(-.225);c.translate(0,30)
 for(let i=0;i<158;i++){
 const r=330+(rand()+rand()-1)*69, start=rand()*6+t*(.12+rand()*.28)
 c.beginPath();c.ellipse(0,0,r,r*.34+rand()*7,0,front?0:PI,front?PI:2*PI)
 c.strokeStyle=i<9?'#ff862709':'#ffad501e';c.lineWidth=i<9?24:rand()*1.3;c.stroke()
 c.beginPath();let a=start%(2*PI);if((a<PI)===front){
 c.ellipse(0,0,r,r*.35,0,a,Math.min(a+.36,front?PI:2*PI));c.lineWidth=rand()*1.4+.2;c.strokeStyle='#ffe79375';c.stroke()}
 }
 for(let i=0;i<1650;i++){
 const a=rand()*6.28+t*.19,r=335+(rand()+rand()-1)*130,b=sin(a)*r*.35+(rand()-.5)*32,k=rand()**4*2.4+.5
 if((sin(a)>0)===front){c.fillStyle='#ffbd62bb';c.fillRect(cos(a)*r,b,k,k);if(k>2.6)glow(cos(a)*r,b,8,'#ff8325aa')}
 }
 c.restore()
 }
 if(render3D){render3D(t,s,px,py)}else{
 orbit(false)
 c.save();c.translate(0,7*sin(t*.85));c.rotate(.055+px*.045)
 c.globalCompositeOperation='source-over'
 for(const side of [-1,1]){
 c.save();c.scale(1.045,1.06);page(side,-27,0,false,true);c.restore()
 for(let i=-23;i<=10;i+=3)page(side,i,0,false)
 page(side,14,0,true)
 }
 const u=Math.min(1,(t%6)/4)
 page(1,15,PI*(.5-.5*cos(u*PI)),true)
 c.globalCompositeOperation='lighter'
 glow(0,-50,115,'#ffba4ad9');glow(0,-60,180,'#ffaf4066',.28)
 for(let i=0;i<440;i++){
 let v=(rand()+t*.1)%1,a=(rand()-.5)*450*(v+.2),b=-55-v*260
 c.globalAlpha=1-v;c.fillStyle='#ffe299';c.fillRect(a,b,2,2)
 if(i%7===0)glow(a,b,10,'#ffaa44')
 }
 c.restore();orbit(true)}
 star(-269,145,24);star(306,-76,13);star(-196,-221,21)
 ;[['π',-252,-128,46],['E = mc²',104,-263,32],['∑',-111,-229,39],['A',240,-159,32],['诗',-299,4,29],['∞',195,226,44],['∫',-141,282,37],['⚛',274,108,46]].forEach(([str,a,b,r],i)=>{
 c.save();c.translate(a+6*cos(t*.6+i),b+9*sin(t*.72+i));c.rotate(.18*sin(i*5+t*.3));c.fillStyle=i%2?'#ffcf82':'#aecfff';c.shadowColor=c.fillStyle;c.shadowBlur=15;c.font='italic '+r+'px Georgia,serif';c.fillText(str,0,0);c.restore()
 })
}
let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches,last=0
function label(){pauseBtn.textContent=stopped?'▶':'Ⅱ';pauseBtn.setAttribute('aria-label',stopped?'播放动画':'暂停动画')}
pauseBtn.onclick=()=>{stopped=!stopped;label()}
addEventListener('pointermove',e=>{mx=e.clientX/w-.5;my=e.clientY/h-.5})
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)
 last=now
 if(!stopped&&scrollY<h&&!document.hidden){
   const follow=1-Math.exp(-4.4*dt)
   t+=dt
   px+=(mx-px)*follow
   py+=(my-py)*follow
   draw()
 }
 requestAnimationFrame(frame)
}
addEventListener('resize',resize);resize();label();requestAnimationFrame(frame)


const target=document.querySelector('#webgl')
target.addEventListener('webglcontextlost',()=>{render3D=null;target.hidden=true;draw()})
import('./main.js').then(({start})=>{
 const render=start(target)
 render(t,s,px,py)
 render3D=render
 draw()
}).catch(error=>{target.hidden=true;console.warn('Canvas fallback',error)})


