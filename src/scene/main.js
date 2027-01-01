import * as T from '../../vendor/three/three.module.min.js'
import {createBook} from './book.js'
import {createHalo} from './halo.js'

export function start(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const world=new T.Scene()
  const camera=new T.PerspectiveCamera(34,1,.1,60)
  camera.position.set(0,7,12)
  camera.lookAt(0,0,0)
  const {book,turn}=createBook()
  const {root,time,scale}=createHalo()
  world.add(book,root)
  world.add(new T.HemisphereLight(0xfff4eb,0x87adff,1.02))
  const sun=new T.DirectionalLight(0xffeed0,1.55)
  sun.position.set(-4,7,3)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.012
  world.add(sun)
  const gleam=new T.PointLight(0xff992d,2,5)
  gleam.position.set(0,1,-.4)
  world.add(gleam)
  const rim=new T.DirectionalLight(0x88baff,2.2)
  rim.position.set(0,2,-5)
  world.add(rim)
  let size=0
  return (t,s,x,y)=>{
    const width=Math.round(848*s)
    if(width!==size){
      size=width
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
      renderer.setSize(width,width,false)
      scale.value=Math.min(1.55,renderer.getPixelRatio()*Math.max(.78,s))
      canvas.style.width=width+"px"
    }
    const phase=Math.min(1,(t+1.12)%6/3.85)
    turn(.5-.5*Math.cos(Math.PI*phase))
    book.rotation.set(.093+.056*y,.29+x*.16,-.07+.024*Math.sin(t))
    book.position.y=.1+.085*Math.sin(t*.92)
    gleam.intensity=1.12+.22*Math.sin(2*t)
    root.rotation.y=x*.09; root.rotation.x=-.15+y*.04
    time.value=t
    renderer.render(world,camera)
  }
}


