// ---- three-hander director: cues and events from the sound mix become acting, props and cuts ----
const PX={winnie:-1.98,otis:0,bea:1.95},PP={};let PD=null,PR=null,EXP0=EXPO
const PSHOTS={...DSHOTS,
 twoW:[[-.98,2.6,6.8],[-.98,2.56,6.4],[-.98,2.27,0],[-.98,2.27,0],24,-1,1.14,.12],
 win:[[-2.2,2.5,5.0],[-2.17,2.48,4.65],[-2.08,2.36,0],[-2.08,2.37,0],24,-2.1,1.16,.08],
 three:[[.08,2.78,8.9],[.06,2.76,8.5],[.06,2.42,0],[.05,2.42,0],24.5,.3,1.24,.3],
 otisCU:[[-.16,2.4,4.5],[-.1,2.38,3.9],[-.05,2.27,0],[-.03,2.28,0],24,-.1,1.08,.05],
 tape:[[-1.80,2.0,3.5],[-1.84,1.95,3.3],[-1.93,1.50,1.2],[-1.94,1.47,1.2],19,-1.9,1.3,-.75],
 otisP:[[-.5,2.35,5.6],[-.48,2.33,5.35],[-.42,1.99,0],[-.42,2.0,0],24,-.6,1.14,.05],
 clock:[[.9,1.62,2.7],[.87,1.58,2.45],[.8,1.30,.62],[.8,1.30,.62],17,.6,1.2,-.1]}
// two-bone reach: puts a hand at a point in the puppet's own space
const _a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_qs=new THREE.Quaternion(),_qe=new THREE.Quaternion(),_qw=new THREE.Quaternion(),_eu=new THREE.Euler()
function reach(P,side,target,w,turn=[0,0,0]){
  if(w<=.001)return;const sh=P['sh'+side],el=P['el'+side],ha=P['ha'+side],s=side=='R'?-1:1,U=_a.copy(el.position),F=_b.copy(ha.position),a=U.length(),b=F.length()
  _c.fromArray(target).sub(sh.position);const d=Math.min(_c.length(),a+b-.004);_c.normalize();_d.set(s*.75,-1,.1).addScaledVector(_c,-_d.dot(_c)).normalize();const k=clamp((a*a+d*d-b*b)/(2*a*d),-1,1)
  _e.copy(_c).multiplyScalar(a*k).addScaledVector(_d,a*Math.sqrt(1-k*k));_f.copy(_c).multiplyScalar(d).sub(_e).normalize()
  _qs.setFromUnitVectors(U.normalize(),_g.copy(_e).normalize());_f.applyQuaternion(_qw.copy(_qs).invert());_qe.setFromUnitVectors(F.normalize(),_f)
  sh.quaternion.slerp(_qs,w);el.quaternion.slerp(_qe,w);_qw.copy(_qs).multiply(_qe).invert().multiply(new THREE.Quaternion().setFromEuler(_eu.set(...turn)));ha.quaternion.slerp(_qw,w)
}
const box=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const cyl=(a,b,h,m,x,y,z,p,n=40)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const M=(c,r=.5,m=0)=>new THREE.MeshStandardMaterial({color:new THREE.Color(...c),roughness:r,metalness:m})
function soft(w,h,d,r,mat,x,y,z,p){const s=new THREE.Shape(),a=w/2-r,b=d/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(s,{depth:h-.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);g.translate(0,.015,0);const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function makeProps(){
  const brass=M([.74,.36,.07],.33,.75),jet=M([.004,.004,.005],.25),cream=M([.82,.72,.5],.55),red=M([.42,.02,.012],.45),must=M([.75,.3,.015],.45),A2=TM.act=='act2'
  // telephone
  const ph=new THREE.Group();ph.position.set(-.72,1.12,.94);ph.rotation.y=.28;scene.add(ph);soft(.30,.07,.26,.06,jet,0,0,0,ph);cyl(.075,.12,.09,jet,0,.11,-.02,ph);const dl=cyl(.072,.072,.018,brass,0,.10,.115,ph);dl.rotation.x=1.05;const dc=cyl(.034,.034,.022,cream,0,.104,.122,ph);dc.rotation.x=1.05
  for(let i=0;i<10;i++){const a=i/10*5.2-.6,h=cyl(.0105,.0105,.02,jet,0,0,0,dl,12);h.position.set(Math.cos(a)*.053,.002,Math.sin(a)*.053)}for(const s of[-1,1])box(.03,.06,.06,jet,s*.075,.17,-.02,ph)
  const hs=new THREE.Group(),bar=new THREE.Mesh(new THREE.TorusGeometry(.17,.024,14,30,2.1),jet);bar.rotation.z=Math.PI/2-1.05;bar.position.y=-.085;bar.castShadow=true;hs.add(bar);for(const s of[-1,1]){const e=cyl(.056,.044,.05,jet,s*.142,-.022,0,hs);e.rotation.z=s*.35;const r=cyl(.05,.05,.012,brass,s*.150,-.048,0,hs);r.rotation.z=s*.35}hs.scale.setScalar(1.28);scene.add(hs)
  // desk clock
  const ck=new THREE.Group();ck.position.set(.80,1.12,.62);ck.rotation.set(-.1,.05,0);scene.add(ck);const rim=new THREE.Mesh(new THREE.TorusGeometry(.15,.022,18,60),brass);rim.position.y=.185;rim.castShadow=true;ck.add(rim);const bk=cyl(.15,.15,.05,brass,0,.185,-.03,ck);bk.rotation.x=Math.PI/2;soft(.22,.035,.12,.03,brass,0,0,-.01,ck)
  const cc=document.createElement('canvas');cc.width=cc.height=512;const ct=new THREE.CanvasTexture(cc);ct.colorSpace=THREE.SRGBColorSpace;const fc=new THREE.Mesh(new THREE.CircleGeometry(.148,60),new THREE.MeshStandardMaterial({map:ct,roughness:.5}));fc.position.set(0,.185,.002);ck.add(fc)
  // adding machine and its ever longer tape
  const am=new THREE.Group();scene.add(am);soft(.50,.15,.44,.07,must,0,0,0,am);const top=soft(.46,.07,.17,.05,must,0,.15,-.11,am);for(let r=0;r<3;r++)for(let c=0;c<5;c++)cyl(.026,.029,.03,c==4?red:cream,-.16+c*.08,.165,.0+r*.075+.02,am,20);const sl=box(.26,.012,.03,jet,0,.226,-.10,am),cr=new THREE.Group();cr.position.set(.265,.12,-.02);am.add(cr);const ar=cyl(.012,.012,.17,brass,.02,.08,0,cr,12);const kn=new THREE.Mesh(new THREE.SphereGeometry(.033,20,14),red);kn.position.set(.02,.175,0);cr.add(kn)
  const tc=document.createElement('canvas');tc.width=256;tc.height=2048;const x=tc.getContext('2d'),LM=3.9;x.fillStyle='#f6edd3';x.fillRect(0,0,256,2048);x.fillStyle='#2a1c14';x.textAlign='right'
  const rows=[['MRS PELL',.36],['+ LARGE',.48],['+ LARGER',.74],['BEA  − 20',1.02],['TRUST  − ?',1.30],['EVERYONE − ??',1.58],...(A2?[]:[['FIB  × 1',1.80],['VOID',2.02],['DOLLARS  = 0',2.22],['CHOOSING  ?',2.80]])]
  for(const[s,l]of rows){x.font='600 36px Cap,monospace';x.fillText(s,240,2048-l/LM*2048)}x.strokeStyle='#b9a98855';for(let i=0;i<2048;i+=64){x.beginPath();x.moveTo(0,i);x.lineTo(256,i);x.stroke()}
  const tt=new THREE.CanvasTexture(tc);tt.colorSpace=THREE.SRGBColorSpace;tt.anisotropy=8;const NS=90,tg=new THREE.PlaneGeometry(.23,1,1,NS),tp=new THREE.Mesh(tg,new THREE.MeshStandardMaterial({map:tt,roughness:.9,side:THREE.DoubleSide}));tp.castShadow=tp.receiveShadow=true;tp.frustumCulled=false;am.add(tp)
  const path=s=>{const h=.30,R=.185;if(s<h)return[.23+s,-.10];s-=h;const c=Math.PI*R;if(s<c){const a=s/R;return[.23+h+Math.sin(a)*R,-.10+R-Math.cos(a)*R]}s-=c;const d=.23+h-.012;if(s<d)return[.23+h-s,-.10+2*R+s*.12];s-=d;const z0=-.10+2*R+d*.12,run=1.89-1.05-z0;if(s<run)return[.012+.004*Math.sin(s*20),z0+s];s-=run;return[.012-s,1.89-1.05]}
  const tape=L=>{const p=tg.attributes.position,u=tg.attributes.uv;for(let i=0;i<=NS;i++){const s=L*i/NS,[y,z]=path(s);for(let k=0;k<2;k++){const j=i*2+k;p.setXYZ(j,(k-.5)*.23,y,z);u.setXY(j,k,(L-s)/LM)}}p.needsUpdate=u.needsUpdate=true;tg.computeVertexNormals()}
  // pie
  const pie=new THREE.Group();pie.position.set(0,1.185,1.02);scene.add(pie);const tin=M([.5,.5,.52],.3,.8),crust=M([.62,.27,.06],.75),fill=M([.30,.012,.012],.35);cyl(.30,.235,.085,tin,0,.043,0,pie,60);cyl(.265,.265,.03,fill,0,.082,0,pie,60);const cr2=new THREE.Mesh(new THREE.TorusGeometry(.285,.034,14,70),crust);cr2.rotation.x=Math.PI/2;cr2.position.y=.092;cr2.castShadow=true;pie.add(cr2)
  for(let i=-2;i<=2;i++){const l=2*Math.sqrt(.275**2-(i*.1)**2);box(l,.018,.048,crust,0,.106,i*.1,pie);box(.048,.018,l,crust,i*.1,.116,0,pie)}pie.visible=!A2
  const bill=makeBill(A2);bill.removeFromParent();scene.add(bill)
  // grease from the van
const sm={value:0},soot=(o,hand)=>{const m=o.material,old=m.onBeforeCompile;m.onBeforeCompile=q=>{old&&old.call(m,q);q.uniforms.grime=sm;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;')
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;uniform float grime;float wob(vec3 p){return sin(p.x*31.+sin(p.y*43.)*1.3)*.5+sin(p.y*57.+p.z*38.+p.x*11.)*.5;}float streak(vec3 p,float x0,float x1,float y0,float s,float w){float a=(p.x-x0)/(x1-x0),d=abs(p.y-y0-s*(p.x-x0))+wob(p)*.007;return smoothstep(w,w*.45,d)*smoothstep(-.08,.12,a)*smoothstep(1.1,.6,a);}').replace('#include <lights_physical_fragment>','GRIME\n#include <lights_physical_fragment>').replace('#include <lights_lambert_fragment>','GRIME\n#include <lights_lambert_fragment>')
    .replace('GRIME',hand?'{float k=smoothstep(.0,.9,wob(vG*.55)+.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.017,.016),grime*k*.8);}':'if(vG.z>.0){float k=max(max(streak(vG,.36,.62,.50,.30,.040),streak(vG,.42,.66,.42,.34,.034)),max(streak(vG,-.62,-.44,.50,-.25,.034),streak(vG,.50,.68,.60,.26,.026)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.017,.016),grime*k*.82);}')};m.needsUpdate=true}
  for(const g of['head','haR','haL'])for(const o of BEA[g].children)if(o.name=='Bea fleece')soot(o,g!='head')
  const tick=m=>{const q=cc.getContext('2d');q.fillStyle='#f3e6c6';q.fillRect(0,0,512,512);q.save();q.translate(256,256);for(let i=0;i<60;i++){q.save();q.rotate(i*Math.PI/30);q.fillStyle='#2a1c14';q.fillRect(i%5?-2:-6,-236,i%5?4:12,i%5?14:30);q.restore()}q.fillStyle='#2a1c14';q.font='600 60px Cap,sans-serif';q.textAlign='center';q.textBaseline='middle';for(const[n,a]of[[12,0],[3,90],[6,180],[9,270]]){const r=a*Math.PI/180;q.fillText(n,Math.sin(r)*172,-Math.cos(r)*172+4)}
    const hand=(a,l,w,c)=>{q.save();q.rotate(a);q.fillStyle=c;q.beginPath();q.moveTo(-w,26);q.lineTo(w,26);q.lineTo(w*.4,-l);q.lineTo(-w*.4,-l);q.fill();q.restore()};hand((m/60+Math.floor(m/60)*0)/12*2*Math.PI,118,13,'#2a1c14');hand(m%60/60*2*Math.PI,196,9,'#2a1c14');hand(Math.floor(m*60)%60/60*2*Math.PI,206,3,'#b3231c');q.beginPath();q.arc(0,0,14,0,7);q.fillStyle='#b3231c';q.fill();q.restore();ct.needsUpdate=true}
  return{ph,hs,ck,am,cr,tape,pie,bill,sm,tick,last:-1}
}
const cue=id=>TM.cues.find(c=>c.id==id)
function playDirect(){
  let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647-.5,C=TM.cues,E=TM.ev,A2=TM.act=='act2',W=['winnie','otis','bea'],K={},cuts=[]
  const here=A2?{winnie:t=>t>E.pop,otis:t=>t<E.drop,bea:t=>t>E.bea}:{winnie:()=>1,otis:()=>1,bea:t=>(t>E.bea&&t<E.mid)||(t>E.bea2&&t<E.out2)}
  for(const w of W)K[w]={h:[[0,0,.03,0]],z:[[0,0,0]],g:[[0,0,0]],l:[[0,0]],b:[],at:null}
  const aim=(w,to)=>{if(to=='c')return[.02*rnd(),.03,0,0];if(to=='down')return[(w=='bea'?-.12:.05),.24,0,-.5];if(to=='mach')return[.05,.34,0,-.55];if(to=='phone')return[-.14,.04,-.25,.2];if(to=='pie')return[0,.34,0,-.6];const d=PX[to]-PX[w],s=Math.sign(d),far=Math.abs(d)>3;return[s*(far?.62:.52)+rnd()*.05,.02,s*.48,.02]}
  const face=(w,t,to,r=0,d=.34)=>{const k=K[w],[y,n,gx,gy]=aim(w,to),p=k.h.at(-1),q=k.z.at(-1),a=Math.max(t,p[0]+.01),b=Math.max(t-.1,q[0]+.01);k.h.push([a,...p.slice(1)],[a+d,y,n+rnd()*.04,r]);k.z.push([b,...q.slice(1)],[b+.07,gx,gy]);const rest=to in PX?gx*.45:gx;k.z.push([b+.5,rest,gy]);k.at=to;k.y=y;k.n=n}
  if(A2)face('otis',.75,'phone');else{face('otis',.1,'pie');face('winnie',.2,'otis')}
  C.forEach((c,i)=>{
    const s=c.who,d=c.e-c.s;if(c.id!='a4_11'){
    face(s,c.s-.2,c.look,rnd()*.12);const k=K[s];if(c.look!='mach')for(let t=c.s+1.05;t<c.e-.5;t+=1.05+rnd()*.3)k.h.push([t,k.y+rnd()*.14,k.n+rnd()*.12,rnd()*.17])
    W.forEach((l,j)=>{if(l==s||!here[l](c.s+.3))return;if(K[l].at!=s)face(l,c.s+.2+j*.09,s,rnd()*.1,.42);if(d>2.4)K[l].h.push([c.s+d*.55+j*.15,K[l].y+rnd()*.08,.05+rnd()*.06,rnd()*.15]);K[l].b.push(c.s+.5+rnd()*.4);if(d>4.5)K[l].b.push(c.s+d*.75+j*.2)})
    const g=k.g,q=g.at(-1);if(c.g){g.push([Math.max(q[0]+.01,c.s-.1),...q.slice(1)],[c.s+.35,c.g,c.g*.4]);for(let t=c.s+1.3;t<c.e-.6;t+=1.1)g.push([t,c.g*(.45+.55*Math.abs(rnd()*2)),c.g*.6]);g.push([c.e+.25,0,0])}
    k.l.push([c.s-.12,k.l.at(-1)[1]],[c.s+.1,c.lid],[c.e+.1,c.lid],[c.e+.45,Math.max(s=='bea'?.2:0,c.lid*.5)]);k.b.push(c.s-.06,c.e+.12);if(d>3.5)k.b.push(c.s+d*.5+rnd()*.6)}
    cuts.push([i?c.s-.13:0,(A2&&i<2)||c.id=='a3_01'||c.id=='a4_06'?'otisP':c.shot]);if(c.cut&&c.id!='a3_04')cuts.push([c.s+d*c.cut[0],c.cut[1]])
  })
  if(A2){const L=cue('a2_29'),Y=cue('a2_31');face('otis',E.hang+.05,'c');face('otis',E.pop+.18,'winnie',.05,.2);face('winnie',E.pop+.5,'otis');face('winnie',E.land+.05,'mach',0,.2);face('winnie',E.land+.55,'otis')
    face('otis',E.bea+1.0,'bea',0,.2);face('winnie',E.bea+.9,'bea');K.bea.h.push([0,-.5,.04,0]);K.bea.z.push([0,-.45,0])
    K.bea.h.push([E.clockA-.5,-.5,.05,0],[E.clockA-.15,-.34,.24,.02],[E.clockB-.1,-.34,.24,.02],[E.clockB+.35,-.54,.05,0]);K.bea.z.push([E.clockA-.55,-.22,0],[E.clockA-.45,-.45,-.5],[E.clockB-.1,-.45,-.5],[E.clockB,-.48,.02]);cuts.push([E.clockA-.62,'bea'],[E.clockA,'clock'],[E.clockB,'bea'],[Y.e+.3,'two'],[E.drop+.95,'three']);face('winnie',E.drop+.1,'otis');K.otis.h.push([E.give+.4,.5,.06,0]);face('bea',E.drop+.3,'otis');K.bea.l.push([E.clockB,.2],[E.clockB+.3,.36],[E.give,.36],[E.give+.3,.16],[E.drop+.8,.1]);cuts.push([E.pop-.35,'twoW'])}
  else{face('otis',E.bea+.95,'bea',0,.25);face('winnie',E.bea+1.0,'bea');K.bea.h.push([0,-.5,.04,0]);K.bea.z.push([0,-.45,0]);cuts.push([E.bea+.2,'two'],[E.mid+.5,'three'],[E.bea2-.1,'three']);face('otis',E.mid+.6,'pie',0,.1);face('winnie',E.mid+.6,'otis',0,.1);face('otis',E.bea2+.9,'bea');face('winnie',E.bea2+1.0,'bea')
    cuts.push([E.out2-.25,'three'],[E.pie-.2,'otisP']);face('otis',E.out2+.3,'bea');face('otis',E.pie,'pie',.06,.4);face('winnie',E.out2+.9,'otis');cuts.push([cue('a3_32').e+.5,'three']);face('winnie',cue('a3_32').e+.4,'otis');face('bea',cue('a3_32').e+.5,'otis');face('winnie',E.dark-1.2,'c')}
  const fix=a=>a.sort((x,y)=>x[0]-y[0]);for(const w of W)for(const k of['h','z','g','l'])fix(K[w][k]);fix(cuts);return{K,cuts,here}
}
function playPose(t){
  const A2=TM.act=='act2',E=TM.ev;if(!PD){PD=playDirect();PR=makeProps();EXP0=R.toneMappingExposure}const{K,cuts}=PD,w=(f,p)=>Math.sin(t*f+p)
  const one=k=>{const m=mth(k,t),p=mth(k,t-.09),h=track(K[k].h,t);h[1]-=p*.06;return{m,head:h,gaze:track(K[k].z,t),lid:track(K[k].l,t)[0],blink:K[k].b,g:track(K[k].g,t)}},o=one('otis'),b=one('bea'),n=one('winnie')
  const bump=(t0,h=.08)=>Math.sin(clamp((t-t0)/.3)*Math.PI)*h,later=A2?0:t>E.mid+.5?1:0
  // where everybody is
  let oy=0,by,wy=0;if(A2){oy=bump(E.pop+.12,.09)+bump(E.bea+.95,.05)+bump(E.drop-.22,.10)-2.9*ss(E.drop,E.drop+.42,t);by=-2.75*(1-ss(E.bea,E.bea+1.15,t));wy=Math.min(.11,-2.85*(1-spring(t,E.pop)))}else{oy=bump(E.bea+.9,.03);by=later?-2.75*(1-ss(E.bea2,E.bea2+1.2,t)+ss(E.out2,E.out2+1.2,t)):-2.75*(1-ss(E.bea,E.bea+1.15,t))}
  act(G,lids,t,0,{x:0,y:oy+o.m*.012,head:o.head,gaze:o.gaze,blink:o.blink,lid:o.lid,jaw:Math.max(o.m,A2&&t>E.pop+.1&&t<E.pop+.8?.8*(1-ss(E.pop+.45,E.pop+.8,t)):0)})
  act(BEA,BEA.lids,t,2,{x:1.95,y:by+b.m*.012,z:-.02,head:b.head,gaze:b.gaze,blink:b.blink,lid:b.lid,jaw:b.m*.95});BEA.root.visible=by>-2.7
  act(WIN,WIN.lids,t,4,{x:-1.98,y:wy-.08+n.m*.012,z:-.02,head:n.head,gaze:n.gaze,blink:n.blink,lid:n.lid,jaw:Math.max(n.m,A2&&t>E.pop&&t<E.pop+1.2?.6*(1-ss(E.pop+.8,E.pop+1.2,t)):.1)});WIN.root.visible=wy>-2.8
  // arms at rest and talking
  const[h,f]=o.g;G.shL.rotation.set(.10,0,-.02);G.elL.rotation.set(1.75,0,0);G.haL.rotation.set(.2,0,0);G.elL.position.y=-.376;G.note.visible=false
  G.shR.rotation.set(-h*.20,0,-h*.10);G.elR.rotation.set(-h*.52,-h*.22,0);G.haR.rotation.set(-h*.35+o.m*h*.2,h*.25+f*.35*w(5.5,0),f*.12*w(4.1,1))
  const q=b.g[0];BEA.shR.rotation.set(-q*.14,0,0);BEA.elR.rotation.set(.34*(1-q)-q*.16,q*.1*w(3.1,0),0);BEA.haR.rotation.set(-.05+b.m*q*.22,q*.3*w(4.3,1),0);BEA.elL.rotation.set(.03*w(.9,0),0,0);BEA.shL.rotation.set(0,0,0);BEA.haL.rotation.set(0,0,0)
  const r=n.g[0];WIN.shR.rotation.set(-r*.3,0,-r*.18);WIN.elR.rotation.set(-r*1.45,0,-r*.35+r*.14*w(4.7,0));WIN.haR.rotation.set(r*.15,0,r*.22*w(5.9,1)+.06*w(2,0));WIN.shL.rotation.set(0,0,0);WIN.elL.rotation.set(.35-r*.35+n.m*r*.1,0,0);WIN.haL.rotation.set(0,0,.06*w(1.7,0)+r*.2*w(5.1,0))
  // telephone
  const hold=A2?ss(E.pick-.1,E.pick+.45,t)*(1-ss(E.hang-.45,E.hang-.02,t)):0,grab=A2?ss(E.pick-.5,E.pick-.1,t)*(1-ss(E.hang+.15,E.hang+.5,t)):0,ringing=A2&&E.ring.some(x=>t>x&&t<x+1)
  const ear=[-.84,1.93,.74],desk=[-.62,1.40,.80],ht=ear.map((v,i)=>lerp(desk[i],v,hold));if(A2)reach(G,'R',ht,grab,[0,0,hold*.15])
  PR.ph.position.y=1.12+(ringing?.006*Math.abs(w(60,0)):0);PR.ph.rotation.z=ringing?.02*w(47,0):0
  if(A2&&t>E.pick-.1&&t<E.hang-.02){G.root.updateWorldMatrix(true,true);G.haR.getWorldPosition(_p);PR.hs.position.set(lerp(-.72,_p.x+.0,hold),lerp(1.355,_p.y+.17,hold),lerp(.92,_p.z+.15,hold));PR.hs.rotation.set(-.1*hold,lerp(.28,-.35,hold),1.32*hold)}else{PR.hs.position.set(-.72,PR.ph.position.y+.235,.92);PR.hs.rotation.set(0,.28,PR.ph.rotation.z)}
  // adding machine
  const am=PR.am,up=A2?spring(t,E.pop):1,ld=A2?ss(E.pop+.35,E.land,t):1;am.visible=up>.01;am.position.set(-2.0,lerp(lerp(-1.4,1.66,Math.min(up,1.03)),1.115,ld*ld)+(1-ld)*ld*.6,lerp(.62,1.05,ld));am.rotation.x=(1-ld)*.25
  let L=A2?1.15:2.55,pull=0;for(const s of E.sums||[]){L+=(A2?.28:.22)*ss(s,s+.42,t);pull=Math.max(pull,Math.sin(clamp((t-s)/.5)*Math.PI))}if(A2)pull=Math.max(pull,Math.sin(clamp((t-E.land-.1)/.5)*Math.PI));PR.tape(L);PR.cr.rotation.x=pull*1.1
  const typ=TM.cues.reduce((a,c)=>c.look=='mach'?Math.max(a,ss(c.s-.3,c.s+.1,t)*(1-ss(c.e-.1,c.e+.35,t))):a,A2?ss(E.pop+.1,E.pop+.3,t)*(1-ss(E.land+.5,E.land+.85,t)):0),key=k=>.07*Math.max(0,w(13,k))
  if(typ>0){const my=lerp(am.position.y+.36,1.47,ld)-WIN.root.position.y,mz=lerp(.6,.92,ld);reach(WIN,'R',[-.16,my+key(0),mz],typ,[.5,0,0]);reach(WIN,'L',[.16,my+key(2.6),mz],typ,[.5,0,0])}
  // the twenty
  const B=PR.bill,gv=A2?ss(E.give-.45,E.give+.2,t)*(1-ss(E.take+.15,E.take+.6,t)):ss(E.give-.2,E.give+.35,t)*(1-ss(E.take+.2,E.take+.6,t)),tk=A2?ss(E.give+.15,E.take-.05,t)*(1-ss(E.take+.75,E.take+1.05,t)*0):ss(E.take-.75,E.take-.05,t),by2=by,meet=[1.02,1.74,.78]
  if(A2){reach(BEA,'R',[meet[0]-1.95-.02,meet[1]-by2,meet[2]],gv,[-.1,.2,0]);const a=ss(E.take,E.take+.45,t);reach(G,'L',[lerp(1.0,.72,a),lerp(1.60,1.72,a),lerp(.72,.7,a)],tk,[-.1,-.1,0]);const mine=t>=E.take,g=mine?G.haL:BEA.haR;B.visible=t>E.give-.35&&t<E.drop+.5;if(B.parent!=g)g.add(B);B.position.set(...(mine?[.04,.30,.22]:[-.06,.29,.24]));B.rotation.y=.15+.08*w(2.2,1)}
  else{const a=ss(E.take,E.take+.4,t);reach(G,'L',[.92,1.64,.74],gv,[-.1,-.15,0]);const kp=1-ss(E.keep,E.keep+.5,t);reach(BEA,'R',[lerp(-.93,-.72,a),lerp(1.70,1.62,a)-by2,.74],tk*kp,[-.1,.15,0]);const mine=t<E.take,g=mine?G.haL:BEA.haR;B.visible=t>E.give-.1&&t<E.keep+.4;if(B.parent!=g)g.add(B);B.position.set(...(mine?[.05,.30,.22]:[-.06,.29,.24]));B.rotation.y=.12+.08*w(2.2,1)}
  PR.sm.value=later;coins.position.x=1.45;coins.visible=A2
  // the clock keeps story time
  const mn=A2?(()=>{const c=cue('a2_21');return t<c.s?340+8*t/c.s:348+2*(t-c.s)/(E.clockB-c.s)})():later?385+t/60:610+t/60,mk=Math.floor(mn*60);if(mk!=PR.last){PR.last=mk;PR.tick(mn)}
  backU.t.value=t;R.toneMappingExposure=EXP0*(later?.84:1)*(A2?1:1-.955*ss(E.dark,E.dark+.5,t))
  let i=cuts.length-1;while(i>0&&t<cuts[i][0])i--;const c=cuts[i],e=i<cuts.length-1?cuts[i+1][0]:TM.dur,s=PSHOTS[c[1]],u=ss(0,1,clamp((t-c[0])/Math.max(e-c[0],3)))
  _p.fromArray(s[0]).lerp(_q.fromArray(s[1]),u);cam.position.copy(_p);_p.fromArray(s[2]).lerp(_q.fromArray(s[3]),u);cam.position.x+=.008*w(.6,0);cam.position.y+=.006*w(.8,2);cam.lookAt(_p);cam.fov=s[4];cam.updateProjectionMatrix()
  const k=s[6];G.backdrop.scale.set(k,k,1);G.backdrop.position.set(s[5]-1.6*k,s[7]+1.585*(1-k),0);hairU.px.value=2*Math.tan(cam.fov*Math.PI/360)/R.domElement.height
}
let nm=null
function playOverlay(t){
  const c=TM.cues.find(c=>t>=c.s-.05&&t<c.e+.22),k=c?c.id:null;if(k!==last){last=k;$('cap').innerHTML=c?`<b>${c.who.toUpperCase()}${k=='a4_11'?' (WHISPERING)':''}</b> `:'';if(c)$('cap').append(c.text);$('cap').classList.toggle('on',!!c)}
  const A2=TM.act=='act2',E=TM.ev,two=!A2&&t>E.mid+.4,key=A2?'2':two?'e':'3';if(nm!=key){nm=key;$('name').innerHTML=A2?'<b>Act two</b><span>The medicine</span>':two?'<b>That evening</b><span>One last case</span>':'<b>Act three</b><span>The gift</span>'}
  const a=two?E.mid+1.1:.2,z=two?E.bea2+.9:A2?2.3:1.5;$('name').style.opacity=ss(a,a+.35,t)*(1-ss(z-.3,z,t))
  const L=A2?0:ss(E.logo,E.logo+.5,t);$('title').style.opacity=L;let fd=A2?ss(TM.dur-.8,TM.dur-.1,t):Math.max(ss(E.mid-.1,E.mid+.45,t)*(1-ss(E.mid+.6,E.mid+1.2,t)),ss(TM.dur-.8,TM.dur-.1,t));$('fade').style.opacity=fd;$('bar').style.width=100*t/TM.dur+'%'
}
