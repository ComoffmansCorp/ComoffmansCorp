import * as T from './lib/three.module.min.js'

export function createScene(canvas) {
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 const stage=new T.Scene()
 const camera=new T.PerspectiveCamera(29,1,.1,80)
 camera.position.set(0,0,9.3)
 const vertexShader=`
 varying vec3 vN; varying vec3 vP; varying vec2 uv0;
 void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 vN=normalMatrix*normal;vP=mv.xyz;uv0=uv;
 gl_Position=projectionMatrix*mv;
 }`
 const fragmentShader=`
 varying vec3 vN; varying vec3 vP;varying vec2 uv0;
 uniform float t;
 uniform mat3 palette;
 float box(float x,float s,float w){return 1.-smoothstep(s,s+w,abs(x));}
 vec3 env(vec3 d,vec3 p){
 float y=d.y+.12*d.x-.1*sin(d.z*5.+t);
 vec3 a=mix(vec3(.035,.065,.17),vec3(.195,.08,.42),d.x*.5+.5);
 a+=vec3(.1,.45,.53)*smoothstep(.0,.85,d.y-.52*d.x);
 a+=vec3(.22,.31,.52)*pow(max(0.,dot(d,normalize(vec3(.0,-.8,.56)))),6.);
 a+=vec3(.98,1.,1.)*box(y-.57,.115,.11)*smoothstep(-.4,.85,-d.x+d.z);
 a+=vec3(.34,.95,1.)*box(y-.82,.035,.07);
 a+=vec3(.2,.48,1.)*box(y+.7,.11,.07)*smoothstep(-.7,.1,d.x);
 a+=vec3(.62,.42,1.)*box(y+.91,.05,.09);
 a+=vec3(.6,.9,1.)*box(d.x+.85+.06*sin(d.z*7.),.08,.07);
 a+=vec3(1.,.75,1.)*box(d.x-.84-.13*d.y,.042,.083)*smoothstep(-.5,.4,d.z);
 a+=vec3(.75,.95,1.)*box(y-.07,.014,.026)*smoothstep(.15,.55,-d.z);
 a+=vec3(.8,.96,1.)*pow(max(0.,dot(d,normalize(vec3(.42,.1,.7)))),22.);
 return a;
 }
 void main(){
 vec3 n=normalize(vN),v=normalize(-vP),r=reflect(-v,n);
 float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
 float p=.5+.5*sin(n.x*3.1+n.y*2.+vP.y*.6+vP.x*1.25+.8*sin(t));
 vec3 base=mix(vec3(.21,.08,.8),vec3(.06,.91,.97),p);
 vec3 col=env(r,vP)*.87;
 col+=base*(.16+.2*sin(n.x*5.-vP.x+vP.y*.7));
 col+=vec3(.07,.55,.79)*pow(max(0.,-n.x*.68+n.y*.65),4.);
 col+=edge*mix(vec3(.29,.54,1.),vec3(.36,1.,.98),p)*1.75;
 float rim=box(edge-.5,.015,.075);
 col+=rim*vec3(.22,.27,.39);
 col+=vec3(.74,.67,1.)*box(.5+.5*sin((uv0.x*3.-t/6.2831853)*6.2831853)-.999,.001,.004)*.54;
 col*=smoothstep(-10.68,-8.,vP.z)*.65+.43;
 col=col/(.91+col*.25);
 gl_FragColor=vec4(clamp(palette*col,0.,1.),1.);
 }`

 const uniforms={t:{value:0},palette:{value:new T.Matrix3()}}
 const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader})
 const geometries=[
  new T.TorusKnotGeometry(1.075,.405,330,48,2,3),
  new T.TorusKnotGeometry(1.155,.245,500,40,3,5),
  new T.TorusKnotGeometry(1.14,.28,450,40,2,7)
 ]
 const knot=new T.Mesh(geometries[0],material)
 stage.add(knot)
 const colors=[
  [1,0,0,0,1,0,0,0,1],
  [0,0,1.08,-.13,.77,.23,.7,.08,.08],
  [.48,.6,.01,0,.4,.73,.11,.44,.03]
 ]
 return {
  size(width) {
   const size=Math.max(2,Math.min(1320,Math.round(width*Math.min(devicePixelRatio,2))))
   renderer.setSize(size,size,false)
  },
  draw({time,angleX,angleY,index,palette,scale}) {
   knot.geometry=geometries[index]
   knot.rotation.set(.36+.51*Math.sin(time)+angleX,.27+.44*Math.cos(time)+angleY,-.26+time/3)
   knot.scale.setScalar(scale)
   uniforms.t.value=time
   uniforms.palette.value.set(...colors[palette])
   renderer.render(stage,camera)
  }
 }
}
