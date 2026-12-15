import * as THREE from 'three'
const $=id=>document.getElementById(id), V=(...a)=>new THREE.Vector3(...a), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const phone=/iPhone|iPad|Android/i.test(navigator.userAgent)
const A=window.ASSETS||{bin:'otis_set.bin',lib:'library.jpg',logo:'logo.png',mp3:'cold.mp3',timing:'timing.json'}
const LINES={o1a:["OTIS","There's a ukulele in the pawn shop window."],o1b:["OTIS","Twenty dollars."],o1c:["OTIS","It has three strings and, I think, feelings."],o2a:["OTIS","I have four dollars and a button."],o2b:["OTIS","Bea has a twenty."],o2c:["OTIS","So I'll promise to pay her back Friday."],o3a:["OTIS","Small detail."],o3b:["OTIS","I won't."],o3c:["OTIS","I've seen my Friday. There's nothing in it."],b1:["BEA (OFF CAMERA)","Your microphone is on, Otis."],o4:["OTIS","How long has it been on?"],b2:["BEA (OFF CAMERA)","Since the button."]}
const audio=$('audio'); let BEA,WIN,TM,G={},scene,cam,R,backU,ready=false
// AgX with the richer contrast the Blender file uses
const EXPO=.92,cc=THREE.ShaderChunk
{const c=cc.tonemapping_pars_fragment,m='color = agxDefaultContrastApprox( color );';if(!c.includes(m))console.warn('AgX patch point missing')
cc.tonemapping_pars_fragment=c.replace(m,m+'\n#ifdef PPN_LOOK\n#endif\n color=pow(max(color,vec3(0.)),vec3(1.22));float lk=dot(color,vec3(.2126,.7152,.0722));color=max(vec3(0.),lk+1.34*(color-lk));').replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,'vec3 CustomToneMapping( vec3 color ) { return AgXToneMapping( color ); }')}
const NOISE=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return (vn(p)+.5*vn(p*2.03+7.1))/1.5;}`
function fabric(m,d){
  if(!d.ramp)return
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{ca:{value:new THREE.Color(...d.ramp[0].slice(1))},cb:{value:new THREE.Color(...d.ramp.at(-1).slice(1))},ns:{value:d.scale}})
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aObj;varying vec3 vObj;uniform vec3 olo,osz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=olo+aObj*osz;')
    s.uniforms.olo={value:V(...d.lo)};s.uniforms.osz={value:V(...d.sz)}
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;uniform vec3 ca,cb;uniform float ns;'+NOISE+'float gn;float fade;')
    .replace('#include <color_fragment>','vec3 q=vObj*ns;fade=1.-smoothstep(.45,1.6,length(fwidth(q)));gn=fb(q);diffuseColor.rgb=mix(ca,cb,mix(.5,clamp((gn-.5)*1.15+.5,0.,1.),max(fade,.25)));')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(fade>.01){vec3 o=vec3(.35,0,0);vec3 g=vec3(fb(q+o.xyy)-gn,fb(q+o.yxy)-gn,fb(q+o.yyx)-gn)/.35*ns*.0045;vec3 gv=(viewMatrix*vec4(g.x,g.z,-g.y,0.)).xyz;normal=normalize(normal-fade*(gv-dot(gv,normal)*normal));}`)
  }
}
const groupMats={}
function std(d,n){if(n=='Velvet lining')return new THREE.MeshLambertMaterial({color:new THREE.Color(.02,.0014,.005),side:THREE.DoubleSide,envMap:null,reflectivity:0});return new THREE.MeshStandardMaterial({color:d.ramp?0xffffff:new THREE.Color(...d.color),roughness:d.rough,metalness:d.metal,side:/lapel|lining|Silk$|lamp/i.test(n)?THREE.DoubleSide:THREE.FrontSide,emissive:d.emis?new THREE.Color(...(n=='Silk.001'?[1,.612,.2]:[0,.117,.019])):0,emissiveIntensity:n=='Silk.001'?4:d.emis*2})}
const hairU={px:{value:.001}}
function hairMat(col,nap,yarn){
  const m=new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide})
  m.onBeforeCompile=s=>{
    s.uniforms.px=hairU.px
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aTan;attribute vec3 aInf;varying vec2 vH;uniform float px;')
    .replace('#include <project_vertex>',`vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);vec3 tv=normalize((modelViewMatrix*vec4(aTan,0.)).xyz+1e-5);vec3 sd=normalize(cross(tv,normalize(-mvPosition.xyz)));
    float w=max(abs(aInf.x),px*-mvPosition.z*${nap?'.45':'.42'}*step(1e-6,abs(aInf.x)));mvPosition.xyz+=sd*sign(aInf.x)*w;vH=aInf.yz;gl_Position=projectionMatrix*mvPosition;`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vH;')
    .replace('#include <color_fragment>',nap?'diffuseColor.rgb*=mix(.62,1.12,vH.x)*mix(.72,1.2,vH.y);':yarn?'diffuseColor.rgb*=mix(.5,1.2,sin(vH.x*3.1416))*mix(.6,1.35,vH.y);':'diffuseColor.rgb*=mix(.34,1.08,smoothstep(0.,.75,vH.x))*mix(.7,1.16,vH.y);')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(vec3(.10,.085,.075),vec3(.19,.21,.25),normal.y*.5+.5);')
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
  }
  return m
}
async function grab(u){ // inline base64 or a file beside the page; gzipped packs are unpacked here
  const b=u.startsWith('data:')?Uint8Array.from(atob(u.slice(u.indexOf(',')+1)),c=>c.charCodeAt(0)):new Uint8Array(await fetch(u).then(r=>{if(!r.ok)throw Error(u+' is missing');return r.arrayBuffer()}))
  return b[0]!=31||b[1]!=139?b.buffer:new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const YARN={'Mulberry boucle':[.030,.0095,.019],'Ivory yarn':[.86,.74,.52],'Cream fibres':[1,.94,.74],'Tangerine fleece':[.82,.17,.004],'Poppy fibre':[.86,.066,.015]}
function build(buf,tex){ // one packed model in, its jointed groups out
  const n=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)))
  const D=buf.slice(4+n),arr=(T,o,c)=>new T(D,o,c),G={}
  for(const g in H.parent){G[g]=new THREE.Group();const p=H.parent[g],a=H.pivot[g],b=p?H.pivot[p]:[0,0,0];G[g].position.set(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
  for(const g in H.parent)(H.parent[g]?G[H.parent[g]]:scene).add(G[g])
  for(const e of H.meshes){
    const g=new THREE.BufferGeometry(),d={...H.mats[e.m],lo:e.clo,sz:e.cs};let m
    g.setAttribute('position',new THREE.BufferAttribute(unq(arr(Uint16Array,e.p,e.n*3),e.lo,e.s),3))
    g.setAttribute('normal',new THREE.BufferAttribute(arr(Int8Array,e.nr,e.n*3),3,true))
    if(e.c!==undefined)g.setAttribute('aObj',new THREE.BufferAttribute(arr(Uint16Array,e.c,e.n*3),3,true))
    g.setIndex(new THREE.BufferAttribute(arr(e.wide?Uint32Array:Uint16Array,e.ix,e.i),1))
    if(e.g=='backdrop'){g.setAttribute('uv',new THREE.BufferAttribute(arr(Float32Array,e.uv,e.n*2),2));m=plate(tex)}
    else{m=std(d,e.m);fabric(m,d)}
    const o=new THREE.Mesh(g,m);o.name=e.m;if(e.g!='backdrop'){o.castShadow=!(e.m=='Silk.001'||e.m=='Jade lamp');o.receiveShadow=true}G[e.g].add(o)
  }
  for(const h of H.hair){const q=H.mats[h.m].ramp,c=YARN[h.m]||[0,1,2].map(i=>Math.min(1,(q[0][i+1]*.35+q.at(-1)[i+1]*.65)*(h.m=='Mulberry boucle'?.95:h.k>2?1.2:1.05)));const o=strands(h,arr,c);o.name=h.m;G[h.g].add(o)}
  return G
}
function eyelids(G,col){
  const fm=new THREE.MeshStandardMaterial({color:new THREE.Color(...col),roughness:.8,side:THREE.DoubleSide}),L=[]
  for(const k of['eyeR','eyeL']){const p=new THREE.Group();p.position.copy(G[k].position);const s=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),fm);s.scale.set(.204,.208,.163);s.castShadow=true;s.receiveShadow=true;p.add(s);G.head.add(p);L.push([p,s])}
  return L
}
const TALK=window.SCENE=='act1',PLAY=/^act[23]$/.test(window.SCENE||''),CAST=window.CAST||TALK||PLAY
async function load(){
  const [buf,tm,bb,wb]=await Promise.all([grab(A.bin),typeof A.timing=='string'?fetch(A.timing).then(r=>r.json()):A.timing,CAST&&grab(A.bea),CAST&&!TALK&&grab(A.winnie)]);TM=tm
  scene=new THREE.Scene();scene.background=new THREE.Color(0x05080c)
  const tex=await new THREE.TextureLoader().loadAsync(A.lib);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8
  G=build(buf,tex)
  if(CAST){BEA=build(bb);BEA.lids=eyelids(BEA,[.036,.4,.35]);if(wb){WIN=build(wb);WIN.lids=eyelids(WIN,[.28,.25,.74])}G.lamp.position.set(.76,0,0);deskFront()}
  extras();lights()
  R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!window.CAP});R.toneMapping=THREE.CustomToneMapping;R.toneMappingExposure=EXPO
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap
  env(tex);cam=new THREE.PerspectiveCamera(24,16/9,.1,40);size();addEventListener('resize',size);ready=true;$('load').hidden=true;$('play').hidden=false;frame(0)
}
function unq(a,lo,s){const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=lo[i%3]+a[i]/65535*s[i%3];return o}
function strands(h,arr,col){
  const nap=h.k==2,q=unq(arr(Uint16Array,h.p,h.n*h.k*3),h.lo,h.s),r=arr(Uint8Array,h.r,h.n*h.k),step=(nap||h.k==5)&&phone?2:1
  const N=Math.ceil(h.n/step),vp=nap?3:h.k*2,tp=nap?1:(h.k-1)*2,P=new Float32Array(N*vp*3),T=new Float32Array(N*vp*3),Nn=new Float32Array(N*vp*3),I=new Float32Array(N*vp*3),X=new Uint32Array(N*tp*3)
  const yarn=h.k==5||h.k==3&&!nap,c=h.g=='head'&&!nap?(yarn?[0,.8,-.12]:[-.02,.62,-.08]):null;let v=0,x=0
  const put=(j,j2,sgn,t,rd,w,nx,ny,nz)=>{P.set([q[j],q[j+1],q[j+2]],v*3);let a=q[j2]-q[j],b=q[j2+1]-q[j+1],d=q[j2+2]-q[j+2];T.set([a,b,d],v*3);I.set([sgn*w,t,rd],v*3);Nn.set([nx,ny,nz],v*3);return v++}
  for(let s=0;s<h.n;s+=step){const b=s*h.k*3,rd=(Math.sin(s*91.7)*43758.5%1+1)%1
    if(c&&!yarn){let hit=false;for(let k=0;k<h.k&&!hit;k++){const j=b+k*3;hit=q[j+1]>.16&&q[j+1]<.46&&q[j+2]>.2&&Math.abs(q[j])<.7}if(hit)continue} // keep stray hairs out of his mouth
    if(nap){const a=[q[b+3]-q[b],q[b+4]-q[b+1],q[b+5]-q[b+2]],l=Math.hypot(...a)||1,w=h.rmax*(step>1?1.7:1.15),nn=a.map(k=>k/l)
      const i0=put(b,b+3,1,0,rd,w,...nn);put(b,b+3,-1,0,rd,w,...nn);const e=put(b,b+3,1,1,rd,1e-5,...nn);P.set([q[b+3],q[b+4],q[b+5]],e*3);X.set([i0,i0+1,e],x);x+=3}
    else{const b0=v;for(let k=0;k<h.k;k++){const j=b+k*3,j2=k<h.k-1?j+3:j,jj=k<h.k-1?j:j-3,w=h.rmax*r[s*h.k+k]/255*1.1
        let m=c?[q[j]-c[0],q[j+1]-c[1],(q[j+2]-c[2])*1.1]:[0,0,1];const l=Math.hypot(...m)||1;m=m.map(u=>u/l)
        for(const sg of[1,-1]){const i=put(j,j2,sg,k/(h.k-1),rd,w,...m);if(k==h.k-1)T.set([q[j]-q[jj-0],q[j+1]-q[jj+1],q[j+2]-q[jj+2]],i*3)}
        if(k){const a=b0+k*2;X.set([a-2,a-1,a,a-1,a+1,a],x);x+=6}}}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('aTan',new THREE.BufferAttribute(T,3));g.setAttribute('aInf',new THREE.BufferAttribute(I,3));g.setIndex(new THREE.BufferAttribute(X,1))
  const o=new THREE.Mesh(g,hairMat(new THREE.Color(...col),nap,yarn));o.receiveShadow=true;o.frustumCulled=false;return o
}
function plate(tex){ // the library painting, with rain added to the window
  backU={t:{value:0}};const m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});m.color.setScalar(.69)
  m.onBeforeCompile=s=>{s.uniforms.t=backU.t;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float t;float hh(float n){return fract(sin(n)*43758.5453);}')
  .replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 u=vMapUv;float win=(1.-smoothstep(.30,.335,u.x))*smoothstep(.36,.42,u.y);float r=0.;
  for(int k=0;k<3;k++){float fk=float(k),cw=150.+fk*60.,x=(u.x+u.y*.035)*cw,id=floor(x);float sp=1.5+hh(id+fk*17.)*.9;float y=fract(u.y*(1.6+fk*.5)+t*sp+hh(id*3.1+fk));r+=smoothstep(.9,1.,y)*smoothstep(.5,.1,abs(fract(x)-.5))*step(.55,hh(id*7.7+fk*3.))*(.5-fk*.12);}
  float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb+=win*r*vec3(.35,.5,.7)*(.12+lum);
  float warm=smoothstep(.45,.9,diffuseColor.r)*step(.4,u.x);diffuseColor.rgb*=1.+warm*.07*sin(t*7.+sin(t*3.1)*2.);}`)}
  return m
}
let lids=[],coins
function extras(){
  // eyelids: felt shells that rotate down over the eyes
  lids=eyelids(G,[.66,.135,.004])
  coins=new THREE.Group();const brass=new THREE.MeshStandardMaterial({color:new THREE.Color(.74,.36,.07),metalness:.75,roughness:.33}),cg=new THREE.CylinderGeometry(.062,.062,.016,40)
  ;[[-.74,0,1.16],[-.735,1,1.165],[-.745,2,1.155],[-.60,0,1.36]].forEach(([x,y,z])=>{const c=new THREE.Mesh(cg,brass);c.position.set(x,1.137+y*.0165,z);coins.add(c)})
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.052,.046,.02,36),new THREE.MeshStandardMaterial({color:0x7a1512,roughness:.35}));b.position.set(-.80,1.138,1.38);coins.add(b)
  for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.004,12),new THREE.MeshStandardMaterial({color:0x120303}));h.position.set(-.80+a*.014,1.1495,1.38+c*.014);coins.add(h)}
  coins.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});scene.add(coins)
}
function lights(){
  const key=new THREE.SpotLight(new THREE.Color(1,.73,.45),88,0,.62,.8,2);key.position.set(-2,4.6,3);key.target.position.set(.1,1.7,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=2;key.shadow.camera.far=9;key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.02;scene.add(key,key.target)
  const b=new THREE.PointLight(new THREE.Color(1,.66,.52),21);b.position.set(2,2,3);scene.add(b)
  const m=new THREE.SpotLight(new THREE.Color(.39,.57,1),125,0,.9,.6,2);m.position.set(-1.5,4,-1.7);m.target.position.set(0,2.1,0);scene.add(m,m.target)
  const p=new THREE.PointLight(new THREE.Color(1,.61,.2),5);p.position.set(CAST?2.86:2.1,2.0,.85);scene.add(p)
  if(CAST){key.angle=.8;key.target.position.x=.3;key.intensity=96;const f=new THREE.PointLight(new THREE.Color(1,.7,.5),17);f.position.set(1.2,2.9,4.2);scene.add(f);const m2=new THREE.SpotLight(new THREE.Color(.42,.58,1),90,0,.9,.6,2);m2.position.set(3.2,4.2,-1.8);m2.target.position.set(1.9,2.2,0);scene.add(m2,m2.target)}
}
function env(tex){
  const s=new THREE.Scene();s.background=new THREE.Color(.16,.19,.21);const q=(w,h,c,k,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(k),side:THREE.DoubleSide}));o.position.set(...p);o.lookAt(0,0,0);s.add(o)}
  q(2.7,2.7,[1,.73,.45],5,[-2,3,3.4]);q(2,2,[1,.66,.52],3.5,[2.4,.4,3.4]);q(1.4,1.4,[.39,.57,1],8,[-1.3,2,-2.5]);q(.6,.5,[1,.6,.2],8,[2.4,.1,.6])
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(10.9,6.1),new THREE.MeshBasicMaterial({map:tex}));bk.position.set(0,.3,-5);s.add(bk)
  const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(s,.02).texture;scene.environmentIntensity=.6
}
function size(){if(rec)return;const st=$('stage'),w=st.clientWidth,h=st.clientHeight,d=window.CAP?1:Math.min(devicePixelRatio||1,phone?2:1.75);R.setPixelRatio(d);R.setSize(w,h,false);hairU.px.value=0}
// ---- performance: every pose is worked out from the clock, so it can be scrubbed, replayed or filmed ----
const track=(k,t)=>{if(t<=k[0][0])return k[0].slice(1);for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],u=ss(a[0],b[0],t);return a.slice(1).map((x,j)=>lerp(x,b[j+1],u))}return k.at(-1).slice(1)}
//            time, turn, nod, tilt
const HEAD=[[0,-.30,.30,-.04],[1.7,-.28,.28,-.03],[2.2,.02,.03,.05],[4.2,.10,-.02,.09],[5.1,.04,.02,.02],[6.2,.02,.06,-.03],[6.8,.16,-.05,.08],[8.2,.24,-.09,.13],[9.1,.05,.06,-.06],[10.1,.02,.04,0],[10.5,-.26,.26,-.02],[11.7,-.27,.25,.05],[12.3,-.10,.08,.08],[12.9,.30,0,.04],[13.9,.34,-.02,.02],[14.4,.12,.04,-.04],[15.3,.16,-.04,.09],[16.5,.05,-.02,.02],[17.3,-.03,.09,-.05],[18.6,-.03,.11,-.07],[18.95,-.05,.08,-.05],[19.1,.09,.08,-.05],[19.32,-.10,.08,-.05],[19.6,.02,.08,-.04],[20.3,0,.03,0],[21.5,.14,-.05,.07],[22.9,0,.10,-.04],[24.3,0,.06,0],[24.75,0,.02,0],[25.2,.12,-.06,.03],[26.3,.10,-.04,.02],[26.75,-.42,.14,-.06],[27.7,-.44,.15,-.07],[29.4,-.40,.12,-.02],[30.4,-.36,.10,0],[31.4,-.36,.10,0],[31.9,-.02,.03,.02],[33,0,.04,-.03],[35,.04,-.02,.06],[39.5,0,.03,0]]
const GAZE=[[0,-.3,-.45],[1.9,-.3,-.45],[2.1,0,0],[4.5,.15,.1],[5.2,0,0],[6.9,.35,.3],[8.4,.3,.35],[9.0,0,0],[10.2,0,0],[10.4,-.35,-.45],[12.1,-.3,-.4],[12.4,0,0],[12.9,.5,0],[13.9,.5,0],[14.1,0,0],[14.6,.3,-.15],[15.1,.1,0],[16.8,0,0],[17.2,-.1,.05],[17.35,0,0],[21.2,.3,.3],[22.1,.2,.2],[22.4,0,0],[24.6,0,0],[24.7,.55,.12],[26.2,.5,.1],[26.4,-.62,-.1],[29.5,-.6,-.15],[30.1,-.6,-.1],[31.6,-.55,-.1],[31.75,0,0],[39.5,0,0]]
const BLINK=[1.95,3.9,6.35,8.5,10.2,12.45,14.05,16.9,18.75,20.2,22.2,23.5,24.62,26.4,27.5,30.0,31.65,31.95,33.4,35.6,37.4]
const NOTE=[[0,1],[13.7,1],[14.75,0],[19.7,0],[20.4,1],[39.5,1]]
const HAND=[[0,0,0],[2.0,0,0],[2.6,1,0],[4.4,1,.3],[5.1,.35,0],[5.5,.8,.5],[6.6,.15,0],[7.2,1.15,.4],[8.6,1.1,.6],[9.7,.1,0],[10.4,0,0],[12.2,0,0],[13,.5,.4],[14.2,.1,0],[17.3,.1,0],[17.9,.95,.9],[18.7,.9,.9],[19.2,.2,0],[20.6,.3,0],[21.3,1.1,.1],[22.3,1.1,0],[23.3,.1,0],[27.5,0,0],[39.5,0,0]]
const SHOTS=[ // start, end, position from>to, target from>to, lens, framing shift, backdrop slide, backdrop scale
 [0,5.12,[0,2.52,6.75],[0,2.48,6.2],[0,2.07,0],[0,2.09,0],24.3,.146,0,1.04],
 [5.12,10.3,[.42,2.42,5.1],[.34,2.4,4.7],[.03,2.18,0],[.03,2.2,0],24,0,-1.5,1.05],
 [10.3,12.62,[-.2,2.45,3.9],[-.3,2.35,3.6],[-.6,1.42,.95],[-.62,1.38,1.0],24,0,-2.3,1.15],
 [12.62,17.25,[0,2.5,6.1],[.06,2.46,5.5],[.02,2.1,0],[.06,2.12,0],24.3,.125,-.1,1.04],
 [17.25,24.3,[-.22,2.3,4.8],[-.12,2.3,4.2],[-.02,2.26,0],[0,2.28,0],24,0,-1.5,1.05],
 [24.3,27.15,[-2.0,1.96,4.1],[-1.94,1.95,3.9],[-.5,2.04,.2],[-.5,2.04,.2],27,0,1.4,1.34],
 [27.15,31.62,[-.5,2.34,4.9],[-.46,2.34,4.55],[-.12,2.2,0],[-.12,2.22,0],24,0,-1.1,1.05],
 [31.62,99,[0,2.5,5.6],[0,2.56,7.0],[0,2.1,0],[0,2.1,0],24.3,0,-1.6,1.16]]
function mouth(t){const x=t*50,i=Math.floor(x),c=j=>clamp((TM.mouth.charCodeAt(clamp(j,0,TM.mouth.length-1))-48)/60);return lerp(c(i),c(i+1),x-i)}
const _p=V(),_q=V()
/*CASTCODE*/
function pose(t){
  if(PLAY)return playPose(t);if(TALK)return talkPose(t);if(CAST)return castPose(t)
  const real=t;if(TM.warp){const K=TM.warp;let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];t=lerp(a[1],b[1],clamp((t-a[0])/(b[0]-a[0]||1)))} // the acting follows the recording
  const w=(f,p)=>Math.sin(t*f+p),m=mouth(real),prev=mouth(real-.09)
  let[y,n,r]=track(HEAD,t);y+=.018*w(.9,1)+.01*w(2.3,0);n+=.012*w(1.3,2);r+=.014*w(.7,4)
  G.root.position.y=.008*w(1.9,0)+m*.012;G.root.rotation.z=.008*w(.8,0)+r*.12;G.root.rotation.y=y*.22
  G.head.rotation.set(n-prev*.055,y*.85,-r);G.jaw.rotation.x=-.252+m*.268+.012*w(1.1,0)
  G.head.position.y=1.76+m*.01
  const[gx,gy]=track(GAZE,t),dx=.03*Math.sign(w(1.7,0))*w(.37,1)
  for(const k of['eyeR','eyeL'])G[k].rotation.set(-gy*.42,(gx+dx)*.55,0)
  let b=0;for(const q of BLINK)b=Math.max(b,1-Math.abs(t-q-.07)/.085);b=clamp(b*1.6)
  const half=Math.max(t>17.3&&t<19.9?.34:0,t>27&&t<31.6?.12:0),lid=Math.max(b,half)
  lids.forEach(([p,s],i)=>{s.visible=lid>.02;s.rotation.x=lerp(-.95,1.42,lid);s.rotation.z=(i?-1:1)*.05})
  const[nt]=track(NOTE,t);G.shL.rotation.set(nt*.10,0,-nt*.02);G.elL.rotation.set(nt*1.75,0,0);G.haL.rotation.set(nt*.2,-.12*(1-nt)+.05*w(2,1),.05*w(1.7,0)*(1-nt));G.note.visible=nt<.97;G.elL.position.y=-.326-nt*.05
  const[h,f]=track(HAND,t),cnt=(t<1.9||(t>10.6&&t<12.2))?1:0
  G.shR.rotation.set(-h*.20,0,-h*.10-(cnt?.06:0));G.elR.rotation.set(-h*.52+cnt*(.03+.045*w(9,0)),-h*.22-cnt*.12,0);G.haR.rotation.set(-h*.35+m*h*.18,h*.25+f*.35*w(5.5,0),f*.12*w(4.1,1))
  backU.t.value=real
  const s=SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[0],u=ss(0,1,clamp((t-s[0])/(Math.min(s[1],39.5)-s[0])))
  _p.fromArray(s[2]).lerp(_q.fromArray(s[3]),u);cam.position.copy(_p);_p.fromArray(s[4]).lerp(_q.fromArray(s[5]),u)
  cam.position.x+=.008*w(.6,0);cam.position.y+=.006*w(.8,2);cam.lookAt(_p);cam.fov=s[6];const ww=1600,hh=900;cam.setViewOffset(ww,hh,s[7]*ww,0,ww,hh);G.backdrop.position.x=s[8]-(s[9]-1)*1.6;G.backdrop.position.y=-(s[9]-1)*1.58;G.backdrop.scale.set(s[9],s[9],1)
  hairU.px.value=2*Math.tan(cam.fov*Math.PI/360)/R.domElement.height
}
let last=null
function frame(t){
  if(!ready)return;pose(t);R.render(scene,cam)
  if(PLAY)return playOverlay(t);if(TALK)return talkOverlay(t);if(CAST)return castOverlay(t)
  const c=TM.cues.find(c=>t>=c[1]-.05&&t<c[2]+.45),k=c?c[0]:null
  if(k!==last){last=k;$('cap').innerHTML=k?`<b>${LINES[k][0]}</b> ${LINES[k][1]}`:'';$('cap').classList.toggle('on',!!k)}
  const o=ss(TM.title-.1,TM.title+.7,t);$('title').style.opacity=o;$('title').style.transform=`scale(${1.04-.04*o})`
  $('bar').style.width=100*t/TM.dur+'%'
}
let raf,fade0=0
function loop(){frame(audio.currentTime);if(rec)paint();if(!audio.paused)raf=requestAnimationFrame(loop)}
let idle0=performance.now()
function start(){audio.currentTime=0;$('play').hidden=true;audio.play();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
$('play').onclick=start;$('c').onclick=()=>{if(!$('play').hidden)return;if(audio.paused){audio.play();loop()}else audio.pause()}
audio.onended=()=>{if($('next'))$('next').hidden=false;$('play').hidden=false;$('playt').textContent='Play again'}
window.seek=t=>frame(t);window.isReady=()=>ready
/*RECORD*/
load().catch(e=>{$('load').textContent='This scene could not load: '+e.message})
