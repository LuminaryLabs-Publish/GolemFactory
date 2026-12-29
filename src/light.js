import * as T from 'three'
import {chapters} from './chronicle.js'

// The map is static between camera changes. Project its reflection and
// integrate the sun shafts once per view, including the offline Lite views.
export function sunlight(renderer,sun,fill,rim,c=0){
 const cold=[2,3,5,7].includes(c),lava=c===4||c===9
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.05
 sun.color.set(cold?0xfff9ea:0xffe6bf);sun.intensity=cold?2.45:2.74
 sun.position.set(-10,17,-7)
 fill.color.set(cold?0xd5edff:0xfff6e6)
 fill.groundColor.set(lava?0xb44b38:0x637291);fill.intensity=1.34
 rim.position.set(3,6,7);rim.color.set(cold?0xc3eaff:0xb6ece9);rim.intensity=.85
 sun.shadow.radius=3.8
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{near:.5,far:52,left:-14,right:14,top:14,bottom:-14})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00042;sun.shadow.normalBias=.033
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
}
const vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
const riverVS=`varying vec3 world;varying vec4 projected;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 projected=projectionMatrix*viewMatrix*vec4(world,1.);
 gl_Position=projected;
}`
const riverFS=`varying vec3 world;varying vec4 projected;
uniform sampler2D mirrorMap;
uniform vec3 water;
uniform float lava;
void main(){
 vec2 p=world.xz;
 vec2 co=projected.xy/projected.w*.5+.5;
 float a=sin(p.x*4.+p.y*21.+sin(p.x*3.7)*2.);
 float b=sin(37.*p.y-1.7*p.x+sin(12.*p.y-2.*p.x));
 vec3 r=texture2D(mirrorMap,co+vec2(.0016*b,.0047*a+.002*b)).rgb;
 float wave=pow(max(0.,.55*a+.45*b),8.);
 vec3 c=mix(water*(.77+.13*a+.09*b+lava*.74),r,.44-.2*lava);
 c+=vec3(.1,.23,.21)*.27+mix(vec3(.68,.91,.91),vec3(2.,.75,.17),lava)*wave;
 gl_FragColor=vec4(c,1.);
}`
const blurFS=`varying vec2 v;
uniform sampler2D source;
uniform vec2 strideUV;
uniform float threshold;
vec3 highlight(vec2 uv) {
 vec3 c=texture2D(source,uv).rgb;
 return c*mix(1.,smoothstep(.64,1.53,max(c.r,max(c.g,c.b))),threshold);
}
void main(){
 vec3 t=highlight(v)*.227027;
 t+=(highlight(v+strideUV*1.3846)+highlight(v-strideUV*1.3846))*.316216;
 t+=(highlight(v+strideUV*3.2307)+highlight(v-strideUV*3.2307))*.07027;
 gl_FragColor=vec4(t,1.);
}`
const gradeFS=`varying vec2 v;
uniform sampler2D source;
uniform sampler2D glow;
uniform sampler2D depthMap;
uniform mat4 inverseVP;
uniform mat4 vp;
uniform vec3 haze;
uniform float phase;
uniform vec2 texel;
// A bounded, ground-level volume. Limit the view ray at the first surface.
// Test samples toward the sun against the depth buffer for terrain occlusion.
float air(vec2 uv){
 float depth=texture2D(depthMap,uv).r;
 vec3 surface=(inverseVP*vec4(uv*2.-1.,depth*2.-1.,1.)).xyz;
 float lengthY=clamp(5.6-surface.y,0.,6.);
 float energy=0.;
 vec3 sun=normalize(vec3(-10.,17.,-7.));
 for(int i=0;i<12;i++){
   float y=(float(i)+.47)*lengthY/12.;
   vec3 p=surface+vec3(0.,y,.852*y);
   vec2 cut=p.xz+vec2(.588,.412)*p.y;
   float slit=sin(1.06*cut.x+.51*cut.y+phase+.34*sin(1.48*cut.y));
   float shafts=smoothstep(.18,.98,slit)*(.45+.55*pow(abs(sin(cut.x*3.61+cut.y*1.4)),3.));
   vec3 q=(vp*vec4(p+sun*1.75,1.)).xyz*.5+.5;
   float light=smoothstep(-.002,.002,texture2D(depthMap,q.xy).r-q.z);
   energy+=light*(.08+shafts)*exp(-.29*max(0.,p.y));
 }
 return lengthY*energy/12.;
}
void main(){
 vec3 c=texture2D(source,v).rgb;
 // Soft edge resolve keeps the road studs readable on small screens.
 vec3 crossColor=texture2D(source,v+vec2(texel.x,0.)).rgb+texture2D(source,v-vec2(texel.x,0.)).rgb
  +texture2D(source,v+vec2(0.,texel.y)).rgb+texture2D(source,v-vec2(0.,texel.y)).rgb;
 c=mix(c,crossColor*.25,.18);
 c+=texture2D(glow,v).rgb*.52;
 c+=haze*(air(v)*.077);
 c*=1.02-.45*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const uniform=value=>({value})
export function paintLand(renderer,scene,group,camera,sun,f){
 const {width:w,height:h}=renderer.domElement
 const {slope,span,river}=f.road,chapter=chapters[f.c]
 const width=Math.ceil(w/3),height=Math.ceil(h/3)
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const target=(a,b,depthBuffer=false)=>new T.WebGLRenderTarget(a,b,{type,depthBuffer})
 const map=target(w,h,true),mirror=target(Math.ceil(w/2),Math.ceil(h/2),true),x=target(width,height),y=target(width,height)
 map.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 const sheet=new T.Mesh(new T.PlaneGeometry(20,2*span/Math.hypot(1,slope)).rotateX(-Math.PI/2),new T.ShaderMaterial({
   vertexShader:riverVS,fragmentShader:riverFS,uniforms:{mirrorMap:uniform(mirror.texture),water:uniform(new T.Color(chapter.water)),lava:uniform(Number(f.c===4||f.c===9))}}))
 sheet.position.set(0,.036,river);sheet.rotation.y=-Math.atan(slope)
 const old=scene.background,planes=renderer.clippingPlanes
 const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader:blurFS,uniforms:{
   source:uniform(map.texture),threshold:uniform(1),strideUV:uniform(new T.Vector2(1.45/width,0))}})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);quad.frustumCulled=false;screen.add(quad)
 camera.updateMatrixWorld()
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const grade=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader:gradeFS,uniforms:{
    source:uniform(map.texture),glow:uniform(y.texture),depthMap:uniform(map.depthTexture),inverseVP:uniform(vp.clone().invert()),vp:uniform(vp),
    haze:uniform(new T.Color(chapter.sky).lerp(new T.Color(0xffe7b7),.55)),phase:uniform(f.c*.84),texel:uniform(new T.Vector2(1/w,1/h))}})
 try{
   // Reflect above-water geometry about the horizontal river plane. Its
   // orthographic projection is identical to the mirrored camera projection.
   group.position.y=.072;group.scale.y=-1
   scene.background=new T.Color(chapter.sky).multiplyScalar(.52)
   renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),.035)]
   renderer.shadowMap.enabled=false
   renderer.setRenderTarget(mirror);renderer.render(scene,camera)
   group.position.y=0;group.scale.y=1
   scene.background=old;renderer.clippingPlanes=planes
   renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true
   scene.add(sheet)
   renderer.setRenderTarget(map);renderer.render(scene,camera)
   renderer.setRenderTarget(x);renderer.render(screen,eye)
   blur.uniforms.strideUV.value.set(0,1.45/height)
   blur.uniforms.source.value=x.texture;blur.uniforms.threshold.value=0
   renderer.setRenderTarget(y);renderer.render(screen,eye)
   quad.material=grade;renderer.setRenderTarget(null);renderer.render(screen,eye)
 }finally{
   renderer.setRenderTarget(null);scene.remove(sheet);group.position.y=0;group.scale.y=1
   scene.background=old;renderer.clippingPlanes=planes;renderer.shadowMap.enabled=true
   for(const obj of [map,mirror,x,y,sheet.geometry,sheet.material,blur,grade,quad.geometry])obj.dispose()
 }
}
