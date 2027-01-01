import * as T from '../../vendor/three/three.module.min.js'

// Polar coordinates keep all flowing layers continuous at the angle seam.
export function createHalo(){
  const time = {value:0}
  const disk=new T.Mesh(new T.PlaneGeometry(11,11),new T.ShaderMaterial({
    uniforms:{time}, transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time;
      float hash(float a){return fract(sin(a*41.37)*1834.22);}
      void main(){
        float r=length(p);
        if(r<1.85||r>5.35)discard;
        float a=atan(p.y,p.x);
        float q=r+.025*sin(3.*a+time*.45)+.009*sin(a*8.-time);
        float delta=abs(q-3.32);
        float band=exp(-delta*6.);
        float broad=exp(-delta*2.7);
        float lane=floor(q*112.);
        float theta=a+time*(.21+hash(lane)*.4)/r*3.;
        float streak=pow(.5+.5*sin(3.*theta+lane*31.),4.);
        float grain=hash(lane+2.)*streak;
        float silk=.5+.5*sin(q*205.+sin(4.*a+time)*1.2);
        float light=.68+.32*cos(a*2.+time*.55);
        float power=light*(band*(.56+silk*.42)+broad*(grain*3.+.12));
        power+=exp(-delta*72.)*(1.1+.6*sin(3.*a+time));
        power+=exp(-abs(delta-.36)*165.)*.49;
        power+=exp(-abs(delta-.66)*205.)*.24;
        vec3 color=vec3(1.,.39,.105)*power+vec3(.55,.62,.41)*power*power*.35;
        color+=vec3(.45,.145,.03)*exp(-delta*2.1); gl_FragColor=vec4(color,0.);
      }`
  }))
  disk.rotation.x=-Math.PI/2
  const root=new T.Group()
  root.add(disk)
  root.rotation.x=-.15; root.rotation.z=.24
  root.position.y=-.29
  const geo=new T.BufferGeometry(), xyz=[]
  for(let i=0;i<4300;i++){
    const a=Math.random()*6.283,r=3.32+(Math.random()+Math.random()-1)*1.47
    xyz.push(Math.cos(a)*r,(Math.random()-.5)**3*2,Math.sin(a)*r)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const sparks=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{time},
    vertexShader:`uniform float time;
    varying float shine;
    void main(){
      float a=time*.94/length(position);
      vec3 p=position;
      p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
      shine=.5+.5*sin(2.*time+position.x*214.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=1.+3.*shine*shine;
    }`,
    fragmentShader:`varying float shine;
    void main(){gl_FragColor=vec4(vec3(1.,.68,.28)*shine*pow(max(0.,1.-length(gl_PointCoord-.5)*2.),2.),0.);}`
  }))
  root.add(sparks)
  return {root,time}
}


