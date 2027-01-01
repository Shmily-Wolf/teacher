import * as T from '../../vendor/three/three.module.min.js'

const cards = document.querySelector('#cards')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const pause = document.querySelector('#pause')
const dialog = document.querySelector('dialog')
const palettes = [
  [0x479aff,0xb0edff,-.43], [0xff9938,0xffe3ad,.32], [0x9363ff,0xf4bcff,-.53],
  [0x25bbd8,0xafffff,.42], [0xeb673c,0xffdd88,-.34], [0x706aff,0xe2dfff,.56]
]

function setup(){
  // Render small tiles serially, sharing geometry, shaders and one WebGL context.
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(224,224,false)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-2.18,2.18,2.18,-2.18,.1,20)
  camera.position.z = 6
  const system = new T.Group()
  scene.add(system)
  const uniforms = {
    tone:{value:new T.Color()}, ice:{value:new T.Color()},
    phase:{value:0}, light:{value:new T.Vector3()}, focus:{value:0}
  }
  const body = new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 n, sphere;
      void main(){
        n=normalMatrix*normal;
        sphere=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 n, sphere;
      uniform vec3 tone, ice, light;
      uniform float phase, focus;
      float hash(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec3 p){
        vec3 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 a=vec2(0.,1.);
        return mix(
          mix(mix(hash(i),hash(i+a.yxx),f.x),mix(hash(i+a.xyx),hash(i+a.yyx),f.x),f.y),
          mix(mix(hash(i+a.xxy),hash(i+a.yxy),f.x),mix(hash(i+a.xyy),hash(i+1.),f.x),f.y),f.z);
      }
      void main(){
        vec3 p=normalize(sphere);
        vec3 v=normalize(n);
        float cloud=noise(p*3.6+tone*4.)+.45*noise(p*8.)+.21*noise(p*19.);
        float lat=p.y*28.+cloud*4.;
        float bands=.5+.25*sin(lat)+.14*sin(2.6*lat)+.11*sin(5.*lat);
        vec3 gas=mix(tone*.48,ice,clamp(.46*bands+.48*cloud-.18,0.,1.));
        float sun=smoothstep(-.28,.95,dot(v,normalize(light)));
        float edge=pow(1.-max(0.,v.z),2.4);
        vec3 col=gas*(.038+1.45*sun)+ice*edge*(.38+.7*sun+.22*focus);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  system.add(body)
  const ring = new T.Mesh(new T.RingGeometry(1.15,1.85,128),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform vec3 ice,tone;
      uniform float phase,focus;
      void main(){
        float r=length(p);
        float streak=.5+.5*cos(atan(p.y,p.x)*3.-phase*3.+r*12.);
        float belt=exp(-abs(r-1.42)*10.)*(.65+.26*cos(102.*r));
        float line=exp(-abs(r-1.68)*98.)+exp(-abs(r-1.21)*88.);
        float a=(belt+line)*(.78+.44*streak+.3*focus);
        gl_FragColor=vec4(mix(tone,ice,.67+.33*streak),a);
        #include <colorspace_fragment>
      }`
  }))
  system.add(ring)
  const moon = new T.Mesh(new T.SphereGeometry(.077,16,12),new T.MeshBasicMaterial())
  ring.add(moon)

  const tiles = new Map()
  let frame=0, previous=0, lost=false
  function refresh(){
    if(!frame && !lost && !document.hidden && !dialog.open)
      frame=requestAnimationFrame(draw)
  }
  const visible = new IntersectionObserver(entries=>{
    for(const entry of entries){
      const tile=tiles.get(entry.target)
      if(tile) tile.visible=entry.isIntersecting
    }
    refresh()
  })
  function sync(){
    visible.disconnect()
    tiles.clear()
    cards.querySelectorAll('button').forEach((button,i)=>{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=224
      canvas.setAttribute('aria-hidden','true')
      button.append(canvas)
      const tile={button,ctx:canvas.getContext('2d'),i,x:0,y:0,dx:0,dy:0,hover:0,angle:i*1.86}
      tiles.set(button,tile)
      button.onpointermove=e=>{
        if(e.pointerType==='touch') return
        const rect=button.getBoundingClientRect()
        tile.dx=2*(e.clientX-rect.left)/rect.width-1
        tile.dy=2*(e.clientY-rect.top)/rect.height-1
      }
      button.onpointerleave=()=>{tile.dx=tile.dy=0}
      visible.observe(button)
    })
  }
  function draw(now){
    frame=0
    if(lost || document.hidden || dialog.open) return
    const dt=Math.min(.05,(now-previous)*.001)
    previous=now
    const frozen=motion.matches || pause.textContent==='▶'
    let active=false
    for(const tile of tiles.values()){
      if(!tile.visible) continue
      active=true
      const {button,i,ctx}=tile
      const k=1-Math.exp(-8*dt)
      const target=!frozen && button.matches(':hover,:focus-visible') ? 1 : 0
      tile.hover=frozen?0:T.MathUtils.lerp(tile.hover,target,k)
      tile.x=T.MathUtils.lerp(tile.x,tile.dx*target,k)
      tile.y=T.MathUtils.lerp(tile.y,tile.dy*target,k)
      const h=tile.hover
      if(!frozen) tile.angle+=dt*(.28+.023*i+.54*h)
      const a=tile.angle
      const [tone,ice,tilt]=palettes[i%palettes.length]
      uniforms.tone.value.setHex(tone)
      uniforms.ice.value.setHex(ice)
      uniforms.light.value.set(-.75+.42*tile.x,.78-.44*tile.y,.32+.22*h)
      uniforms.phase.value=a
      uniforms.focus.value=h
      system.rotation.z=tilt+.18*tile.x+.045*Math.sin(a)
      system.scale.setScalar(1+.13*h)
      system.position.y=.065*Math.sin(a*2)-.05*tile.y
      body.rotation.y=a
      ring.rotation.x=-1.24+.13*tile.y+.09*h
      moon.position.set(1.71*Math.cos(a*2.5),1.71*Math.sin(a*2.5),0)
      moon.material.color.setHex(ice)
      renderer.render(scene,camera)
      ctx.clearRect(0,0,224,224)
      ctx.drawImage(renderer.domElement,0,0)
      if(!button.classList.contains('has-planet')) button.classList.add('has-planet')
    }
    if(active && !frozen) refresh()
  }
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    lost=true
    for(const button of tiles.keys()) button.classList.remove('has-planet')
  })
  renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;refresh()})
  new MutationObserver(sync).observe(cards,{childList:true})
  pause.addEventListener('click',refresh)
  dialog.addEventListener('close',refresh)
  motion.addEventListener('change',refresh)
  document.addEventListener('visibilitychange',refresh)
  sync()
}

if(window.WebGL2RenderingContext) {
  try{setup()}catch(error){console.warn('Static planet fallback',error)}
}
