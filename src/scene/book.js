import * as T from '../../vendor/three/three.module.min.js'

function paper(left) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  const shade = ctx.createLinearGradient(0, 0, 768, 0)
  for (const [at, color] of [[0,'#ab693e'],[.09,'#ffcf76'],[.29,'#fff3ce'],[.85,'#ffecc3'],[1,'#ffda91']])
    shade.addColorStop(left ? 1-at : at, color)
  ctx.fillStyle = shade
  ctx.fillRect(0,0,768,1024)
  ctx.strokeStyle = '#aa783c'
  ctx.lineWidth = 2
  ctx.strokeRect(47,48,674,928)
  ctx.fillStyle = '#764829'
  ctx.textAlign = 'center'
  ctx.font = '28px Georgia'
  ctx.fillText(left ? 'C E L E S T I A' : 'A S T R O N O M I A',384,114)
  ctx.save()
  ctx.translate(384,340)
  for(let i=0;i<6;i++){
    ctx.beginPath()
    ctx.ellipse(0,0,180,left ? 62 : 30+i*28,i*Math.PI/6,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(0,0,18,0,7)
  ctx.fill()
  ctx.restore()
  ctx.font='italic 29px Georgia'
  ctx.fillText(left?'E = mc²':'F = G m₁ m₂ / r²',384,585)
  for(let i=0;i<13;i++)
    for(let x=100;x<640;x+=45)ctx.fillRect(x,633+i*22,25+15*Math.sin(i+x),4)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.84})
}

export function createBook(){
  const book = new T.Group()
  const gold = new T.MeshStandardMaterial({color:0xffb44a,metalness:.46,roughness:.3})
  const leather = new T.MeshStandardMaterial({color:0x12254d})
  function box(width,height,depth,x,y,z,material){
    const obj = new T.Mesh(new T.BoxGeometry(width,height,depth),material)
    obj.position.set(x,y,z)
    book.add(obj)
  }
  box(.24,.18,3.32,0,-.31,0,leather)
  for(const z of [-1.55,-1.35,1.35,1.55])box(.25,.19,.05,0,-.31,z,gold)

  // Integrate the tangent along each row to preserve paper length through a turn.
  function sheet(side,layer,material,animated=false){
    const nx=48, ny=animated?20:1
    const geo=new T.PlaneGeometry(1,1,nx,ny)
    const pos=geo.attributes.position
    const mesh=new T.Mesh(geo,material)
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.castShadow=animated
    book.add(mesh)
    function bend(progress){
      const wave=Math.sin(progress*Math.PI)
      for(let j=0;j<=ny;j++){
        const v=j/ny
        let x=0,y=layer*.018
        for(let i=0;i<=nx;i++){
          const u=i/nx
          const rest=.15+(.38+layer*.012)*Math.cos(u*3.9)
          const angle=rest+(Math.PI-2*rest)*progress+wave*(.98*(.5-u)+.32*(v-.5))
          if(i){
            x+=side*Math.cos(angle)*2.1/nx
            y+=Math.sin(angle)*2.1/nx
          }
          pos.setXYZ(j*(nx+1)+i,x,y,(v-.5)*3.15)
          geo.attributes.uv.setX(j*(nx+1)+i,side<0?1-u:u)
        }
      }
      pos.needsUpdate=true
      geo.computeVertexNormals()
      if(animated)material.map.repeat.x=progress>.5?-1:1
      if(animated)material.map.offset.x=progress>.5?1:0
    }
    bend(0)
    return bend
  }
  for(const side of [-1,1]){
    const pivot=new T.Group()
    const panel=new T.Mesh(new T.BoxGeometry(2.22,.115,3.36),leather)
    panel.position.x=side*1.11
    pivot.add(panel)
    const trim=new T.Mesh(new T.BoxGeometry(2.23,.024,3.37),gold)
    trim.position.set(side*1.11,.052,0)
    pivot.add(trim)
    pivot.position.y=-.30
    pivot.rotation.z=side*.097
    book.add(pivot)
    for(let i=-12;i<0;i++)sheet(side,i,new T.MeshStandardMaterial({
      color:i%3?0xffdc95:0xd69855,side:T.DoubleSide
    }))
    sheet(side,0,paper(side<0))
  }
  const turn=sheet(1,.22,paper(false),true)
  return {book,turn}
}

