export const meshVertex = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aColor;
attribute float aMaterial;
attribute vec2 aUv;
uniform mat4 uMatrix;
uniform vec4 uModel;
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vColor;
varying float vMaterial;
varying vec2 vUv;
void main() {
  vec3 p = aPosition;
  if (aMaterial > 5.5 && aMaterial < 6.5) {
    p.x += sin(uTime * 1.5 + p.z * .12 + p.x * .12) * .12;
    p.z += cos(uTime * 1.2 + p.x * .12) * .08;
  }
  float c = cos(uModel.w), s = sin(uModel.w);
  mat3 turn = mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  p = turn * p + uModel.xyz;
  vWorld = p;
  vNormal = turn * aNormal;
  vColor = aColor;
  vMaterial = aMaterial;
  vUv = aUv;
  gl_Position = uMatrix * vec4(p, 1.);
}`

export const meshFragment = `
precision highp float;
uniform vec3 uCamera;
uniform float uTime;
uniform float uNight;
uniform sampler2D uAtlas;
uniform vec3 uTint;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vColor;
varying float vMaterial;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main() {
  vec3 n = normalize(vNormal);
  vec3 sun = normalize(vec3(.4,.6,-.5));
  float light = .39 + max(0.,dot(n,sun)) * .45;
  vec3 color = vColor * light * mix(1.2,.65,uNight);
  color += vec3(.08,.02,.08) * max(0.,n.x);
  if (vMaterial > .5 && vMaterial < 1.5 && abs(n.y) < .5) {
    vec2 facade = vec2(abs(n.z) > .5 ? vWorld.x : vWorld.z, vWorld.y) * vec2(.52,.67);
    vec2 cell = fract(facade);
    float seed = hash(floor(facade));
    vec2 aa = vec2(.025);
    float visibility = 1.;
    #ifdef FILTER_FACADES
    aa = max(vec2(.012), fwidth(facade)*.7);
    visibility = 1.-smoothstep(.5,1.3,max(aa.x,aa.y));
    #endif
    float window = smoothstep(.215-aa.x,.215+aa.x,cell.x)*(1.-smoothstep(.745-aa.x,.745+aa.x,cell.x))*smoothstep(.265-aa.y,.265+aa.y,cell.y)*(1.-smoothstep(.675-aa.y,.675+aa.y,cell.y));
    float on = step(.34, seed) * (1.-step(.989,hash(floor(facade)+floor(uTime*.15))));
    vec3 glow = mix(vec3(.92,.56,.36),vec3(.2,.62,.75),step(.8,seed));
    glow = mix(glow,vec3(.98,.33,.6),step(.93,seed));
    color += glow * mix(.12,window*on,visibility) * mix(.3,.73,uNight);
    float seam = 1.-smoothstep(.015,.015+aa.x,min(cell.x,1.-cell.x));
    color *= 1.-seam*.22*visibility;
    color += vec3(.035,.05,.075)*window*visibility*(.5+.5*sin(vWorld.y*.09+vWorld.x*.015));
  }
  if (vMaterial > 1.5 && vMaterial < 2.5) {
    float grain = hash(floor(vWorld.xz * 29.));
    color = vec3(.055,.058,.09) + grain * .007;
    float dash = step(.51,fract(vWorld.z*.105));
    float lane = (1.-smoothstep(.035,.12,abs(abs(vWorld.x)-5.7))) * dash;
    float middle = 1.-smoothstep(.03,.07,abs(abs(vWorld.x)-.12));
    color += vec3(.61,.49,.43) * (lane*.5 + middle*.6);
    float wet = pow(max(0.,1.-abs(vWorld.x)/12.),2.);
    color += vec3(.16,.035,.12)*wet*(.5+.5*sin(vWorld.z*.27+uTime*.3));
    color += vec3(.02,.07,.095)*(1.-wet);
  }
  if (vMaterial > 2.5 && vMaterial < 3.5) {
    float distanceToWater = length(uCamera-vWorld);
    float detail = 1.-smoothstep(80.,400.,distanceToWater);
    vec2 p = vWorld.xz;
    float a = dot(p,vec2(.13,.21))+uTime*.85;
    float b = dot(p,vec2(-.31,.17))-uTime*1.15;
    float c = dot(p,vec2(.72,.49))+uTime*1.7;
    vec2 slope = vec2(.13,.21)*cos(a)*.55+vec2(-.31,.17)*cos(b)*.23+vec2(.72,.49)*cos(c)*.065*detail;
    vec3 waterNormal = normalize(vec3(-slope.x,1.,-slope.y));
    vec3 view = normalize(uCamera-vWorld);
    vec3 reflected = reflect(-view,waterNormal);
    float fresnel = .035+.965*pow(1.-max(0.,dot(view,waterNormal)),5.);
    vec3 skyReflection = mix(vec3(.63,.28,.36),vec3(.095,.12,.24),smoothstep(0.,.75,reflected.y));
    skyReflection *= mix(1.,.56,uNight);
    color = mix(vec3(.018,.075,.115),skyReflection,fresnel*.87+.13);
    vec3 sunDirection = normalize(vec3(.64,.22,-.82));
    float specular = pow(max(0.,dot(waterNormal,normalize(sunDirection+view))),mix(95.,230.,detail));
    color += vec3(1.,.59,.36)*specular*1.4*(1.-uNight*.5);
    float shore = exp(-abs(p.x-40.)*.15);
    float foam = smoothstep(.75,1.,sin(a+b*.35))*.16;
    color += vec3(.13,.42,.43)*shore*(.3+foam);
    float neon = exp(-abs(p.x-46.)*.055)*(.5+.5*sin(p.y*.045));
    color += vec3(.25,.025,.13)*neon*(.3+.7*pow(.5+.5*sin(b+c*.4),5.));
  }
  if (vMaterial > 3.5 && vMaterial < 4.5) color = vColor * 1.25;
  if (vMaterial > 4.5 && vMaterial < 5.5) color = texture2D(uAtlas,vUv).rgb * 1.1;
  if (vMaterial > 5.5 && vMaterial < 6.5) color *= .7;
  if (vMaterial > 6.5 && vMaterial < 7.5) {
    float fresnel = pow(1.-abs(dot(normalize(uCamera-vWorld),n)),3.);
    color = mix(vec3(.035,.08,.14),vec3(.6,.32,.49),fresnel*.7);
  }
  color *= uTint;
  float distance = length(vWorld-uCamera);
  float fog = 1.-exp(-distance*.0023);
  vec3 fogColor = mix(vec3(.57,.32,.4),vec3(.12,.1,.23),uNight);
  color = mix(color,fogColor,min(.93,fog));
  gl_FragColor = vec4(color,1.);
}`

export const screenVertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}
`

export const skyFragment = `
precision highp float;
varying vec2 vUv;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uForward;
uniform float uAspect;
uniform float uFov;
uniform float uTime;
uniform float uNight;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 p=(vUv*2.-1.)*vec2(uAspect,1.)*tan(uFov*.5);
 vec3 ray=normalize(uForward+uRight*p.x+uUp*p.y);
 float elevation=max(0.,ray.y);
 vec3 horizon=mix(vec3(1.,.39,.38),vec3(.44,.12,.34),uNight);
 vec3 zenith=mix(vec3(.14,.08,.28),vec3(.025,.035,.1),uNight);
 vec3 color=mix(horizon,zenith,pow(min(1.,elevation*1.6),.5));
 vec3 sunDirection=normalize(vec3(.64,.22,-.82));
 float sunDistance=length(ray-sunDirection);
 float sun=1.-smoothstep(.082,.085,sunDistance);
 float stripes=step(.23,fract(ray.y*95.));
 color+=vec3(.63,.3,.2)*exp(-sunDistance*5.)*(1.-uNight*.5);
 color=mix(color,vec3(1.,.82,.52),sun*stripes);
 if(ray.y>0.02){
   vec2 cloudUv=ray.xz/(ray.y+.16)*1.3+vec2(uTime*.009,0.);
   float cloud=noise(cloudUv*1.2)*.6+noise(cloudUv*3.2)*.3;
   color=mix(color,vec3(.78,.4,.48),smoothstep(.59,.85,cloud)*.22);
   float star=step(.9996,hash(floor(ray.xz/(ray.y+.2)*520.)));
   color+=star*smoothstep(.25,.65,ray.y)*uNight*.4;
 }
 if(ray.y<0.)color=mix(horizon,vec3(.1,.08,.16),min(1.,-ray.y*3.));
 gl_FragColor=vec4(color,1.);
}`

export const postFragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform vec2 uResolution;
uniform float uVelocity;
uniform float uTime;
void main(){
 vec2 p=vUv-.5;
 float speed=clamp(uVelocity,0.,1.);
 vec2 warp=p*dot(p,p)*speed*.075;
 vec2 uv=vUv+warp;
 vec2 aberration=p*speed*.006;
 vec3 color=vec3(texture2D(uScene,uv+aberration).r,texture2D(uScene,uv).g,texture2D(uScene,uv-aberration).b);
 vec3 glow=vec3(0.);
 vec2 texel=1./uResolution;
 vec3 north=texture2D(uScene,uv+vec2(0.,texel.y)).rgb;
 vec3 south=texture2D(uScene,uv-vec2(0.,texel.y)).rgb;
 vec3 east=texture2D(uScene,uv+vec2(texel.x,0.)).rgb;
 vec3 west=texture2D(uScene,uv-vec2(texel.x,0.)).rgb;
 vec3 luma=vec3(.299,.587,.114);
 float center=dot(color,luma);
 float lo=min(center,min(min(dot(north,luma),dot(south,luma)),min(dot(east,luma),dot(west,luma))));
 float hi=max(center,max(max(dot(north,luma),dot(south,luma)),max(dot(east,luma),dot(west,luma))));
 float edge=smoothstep(.08,.27,hi-lo);
 vec3 edgeFilter=abs(dot(north-south,luma))>abs(dot(east-west,luma))?(east+west)*.5:(north+south)*.5;
 color=mix(color,edgeFilter,edge*.18*(1.-speed));
 for(int i=0;i<8;i++){
   float angle=float(i)*.785398;
   vec3 sampleColor=texture2D(uScene,uv+vec2(cos(angle),sin(angle))*texel*4.).rgb;
   glow+=max(vec3(0.),sampleColor-.78);
 }
 color+=glow*.045;
 for(int i=1;i<4;i++){
   vec3 blur=texture2D(uScene,uv-p*float(i)*.018*speed).rgb;
   color=mix(color,blur,.09*speed);
 }
 float vignette=1.-dot(p,p)*.68;
 color*=vignette;
 color=pow(max(color,vec3(0.)),vec3(.94,1.,.96));
 float grain=fract(sin(dot(vUv*uResolution+uTime,vec2(12.9898,78.233)))*43758.5453)-.5;
 color+=grain*.003;
 gl_FragColor=vec4(color,1.);
}`
