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
        float lane=floor(r*72.);
        float theta=a+time*(.21+hash(lane)*.4)/r*3.;
        float streak=pow(.5+.5*sin(3.*theta+lane*31.),4.);
        float grain=hash(lane+2.)*streak;
        float silk=.5+.5*exp(-55.*fwidth(q))*sin(q*166.+sin(4.*a+time)*1.2);
        float light=.68+.32*cos(a*2.+time*.55);
        float power=light*(band*(.44+silk*.29)+broad*(grain*1.5+.12));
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
  // Separate the thin orbital stream from the diffuse envelope and rising embers.
  const geo=new T.BufferGeometry(), xyz=[]
  for(let i=0;i<3600;i++){
    xyz.push(Math.random(),Math.random(),Math.random())
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const scale={value:1}
  const sparks=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{time,scale},
    vertexShader:`
      uniform float time,scale;
      varying vec3 radiance;
      varying vec2 axis;
      varying float stretch;
      void main(){
        float seed=position.x, size=position.y, phase=position.z;
        float radius=2.48+1.92*seed;
        float a=phase*6.283185+time*(.22+1.1/radius);
        float height=sin(phase*995.)*(seed<.53?.38:.94)+.13*sin(3.*a+seed*72.);
        vec3 p=vec3(cos(a)*radius,height,sin(a)*radius);
        vec3 tangent=vec3(-sin(a),0.,cos(a));
        float intensity=.72+.28*sin(time*2.1+phase*701.);
        float hero=pow(size,8.);
        stretch=1.+hero*2.8;
        vec3 tint=mix(vec3(1.,.49,.12),vec3(1.,.89,.59),size);
        if(seed<.12){
          float u=fract(phase+time*(.09+.06*size));
          p=vec3(sin(seed*878.)*(.38+u*1.72)+.18*sin(time+phase*28.),.55+u*3.35,cos(seed*711.)*.83);
          tangent=vec3(.2,1.,0.);
          intensity*=smoothstep(0.,.14,u)*(1.-smoothstep(.58,1.,u));
          stretch=1.16;
        }else if(seed>.86){
          tint=vec3(.31,.53,.85);
          stretch=1.;
          p.y*=1.76;
        }
        vec4 view=modelViewMatrix*vec4(p,1.);
        vec4 clip=projectionMatrix*view;
        vec4 dir=projectionMatrix*modelViewMatrix*vec4(tangent,0.);
        axis=normalize(dir.xy*clip.w-clip.xy*dir.w);
        gl_Position=clip;
        gl_PointSize=clamp(scale*(4.+size*4.+hero*19.)*14./(-view.z),2.,44.);
        radiance=tint*intensity*(1.-smoothstep(.90,1.,max(abs(clip.x),abs(clip.y))/clip.w))*(.62+size*.83);
      }`,
    fragmentShader:`
      varying vec3 radiance;
      varying vec2 axis;
      varying float stretch;
      void main(){
        vec2 p=(gl_PointCoord-.5)*vec2(2.,-2.);
        float u=dot(axis,p),v=dot(vec2(-axis.y,axis.x),p);
        float r=u*u+v*v*stretch*stretch;
        float core=exp(-r*19.);
        float mist=exp(-r*4.)*.31+exp(-dot(p,p)*5.)*.09;
        gl_FragColor=vec4(radiance*(core+mist),0.);
      }`
  }))
  sparks.frustumCulled=false
  sparks.renderOrder=2
  root.add(sparks)
  return {root,time,scale}
}
