function deskFront(){const m=new THREE.Mesh(new THREE.BoxGeometry(6.0,1.6,.06),new THREE.MeshStandardMaterial({color:new THREE.Color(.05,.016,.006),roughness:.5}));m.position.set(.55,.19,1.84);scene.add(m)}
// one performer: t drives the idle life, p holds the acting
function act(P,L,t,seed,p){
  const w=(f,q)=>Math.sin(t*f+q+seed*1.7);let[y,n,r]=p.head;y+=.018*w(.9,1);n+=.012*w(1.3,2);r+=.012*w(.7,4)
  P.root.position.set(p.x,(p.y||0)+.008*w(1.9,0),p.z||0);P.root.rotation.set(0,y*.25,(p.lean||0)+r*.1)
  P.head.rotation.set(n,y*.8,-r);P.jaw.rotation.x=-.252+(p.jaw||0)*.268+.01*w(1.1,0)
  const[gx,gy]=p.gaze;for(const k of['eyeR','eyeL'])P[k].rotation.set(-gy*.42,gx*.55,0)
  let b=0;for(const q of p.blink)b=Math.max(b,1-Math.abs(t-q-.07)/.085);const lid=Math.max(clamp(b*1.6),p.lid||0)
  L.forEach(([g,s],i)=>{s.visible=lid>.02;s.rotation.x=lerp(-.95,1.42,lid);s.rotation.z=(i?-1:1)*.05+(i?1:-1)*(p.wry||0)})
}
const spring=(t,t0,d=.55)=>{const u=(t-t0)/d;return u<=0?0:1-Math.exp(-4.2*u)*Math.cos(u*6.6)*(u<.02?1:1)}
const laugh=(t,a,b)=>t>a&&t<b?ss(a,a+.15,t)*(1-ss(b-.25,b,t))*(.42+.4*Math.sin((t-a)*21)):0
// Otis: turn, nod, tilt / eyes
const oH=[[0,-.30,.30,-.04],[1.5,-.28,.28,-.03],[2.0,.02,.02,.05],[3.3,.06,-.02,.08],[4.4,.02,.02,-.02],[5.9,.0,.02,.0],[6.15,.02,.04,0],[6.75,.62,-.02,.04],[8.8,.60,-.02,.03],[9.4,.52,.04,.06],[9.9,.02,.10,-.06],[10.95,0,.08,-.05],[11.3,-.62,-.02,-.05],[12.9,-.58,0,-.04],[13.6,-.5,0,-.02],[14.1,.55,0,.04],[15.0,.5,.02,.04],[15.5,0,.02,.05],[16.2,.03,-.04,.1],[19,0,.02,.02],[24,0,.02,0]]
const oG=[[0,-.3,-.45],[1.7,-.3,-.45],[1.9,0,0],[5.5,0,0],[5.62,.85,.05],[5.95,.85,.05],[6.1,.2,0],[6.5,.6,.1],[9.2,.5,.1],[9.5,0,0],[9.8,.5,0],[10.2,-.1,0],[10.75,-.1,0],[10.86,-.85,.1],[11.3,-.5,.1],[13.5,-.5,.1],[13.75,.5,.05],[15.1,.5,0],[15.35,0,0],[24,0,0]]
const oN=[[0,1],[2.3,1],[3.0,0],[6.25,0],[6.6,1],[24,1]] // the IOU: 0 is up, 1 is hidden
const oA=[[0,0,0],[2.0,0,0],[2.5,.9,0],[3.5,.6,.3],[4.6,0,0],[6.2,0,0],[6.4,1,0],[7.4,.2,0],[9.6,.1,0],[10.9,.1,0],[11.05,1,.4],[12,.2,0],[15.4,.1,0],[16,1,.5],[17.5,.3,0],[24,0,0]]
const bH=[[0,-.5,.02,0],[5.6,-.62,.05,0],[7.6,-.62,.06,-.05],[8.2,-.10,.05,.02],[8.7,0,.05,.04],[9.6,-.55,.04,0],[11.2,-.6,.02,0],[11.5,-.72,0,.04],[13,-.7,.02,.05],[14.2,-.55,.05,0],[15.3,-.5,.05,0],[15.9,0,.04,.05],[24,0,.03,.03]]
const bG=[[0,-.5,0],[7.5,-.5,0],[7.75,0,0],[8.9,0,0],[9.2,-.6,0],[15.4,-.6,0],[15.65,0,0],[24,0,0]]
const wH=[[0,0,0,0],[10.6,0,-.06,0],[11.25,.02,.04,-.10],[11.8,.04,-.02,.10],[12.4,0,0,-.08],[13.0,.5,-.02,.05],[14.6,.6,0,.06],[15.2,.1,0,0],[15.8,0,-.02,-.10],[17,0,-.03,.08],[24,0,0,-.03]]
const wG=[[0,0,0],[12.6,0,0],[12.8,.6,.1],[14.9,.6,.05],[15.1,0,0],[24,0,0]]
const CSHOTS=[ // start, end, camera from>to, target from>to, lens, backdrop centre, backdrop scale, backdrop lift
 [0,7.0,[.98,2.62,7.1],[.96,2.58,6.7],[.95,2.27,0],[.95,2.27,0],24,1.2,1.1,.1],
 [7.0,9.15,[1.78,2.62,5.0],[1.84,2.6,4.7],[1.93,2.5,0],[1.95,2.5,0],24,2.0,1.16,.12],
 [9.15,13.35,[-.92,2.6,6.8],[-.96,2.56,6.45],[-.93,2.27,0],[-.95,2.27,0],24,-1.0,1.12,.1],
 [13.35,99,[.08,2.78,9.0],[.06,2.76,8.5],[.06,2.42,0],[.05,2.42,0],24.5,.3,1.24,.3]]
const NAMES=[[1.7,4.3,'Otis','has a plan'],[7.15,9.05,'Bea','heard the plan'],[11.35,13.25,'Winnie Tally','did the math']]
function castPose(t){
  const w=(f,p)=>Math.sin(t*f+p),hop=Math.sin(clamp((t-6.2)/.32)*Math.PI)*.10+Math.sin(clamp((t-10.9)/.3)*Math.PI)*.07
  act(G,lids,t,0,{x:0,y:hop,head:track(oH,t),gaze:track(oG,t),blink:[1.62,3.6,6.0,7.9,9.35,10.1,12.3,13.7,15.25,17.4,19.6,21.3],jaw:(t>2.2&&t<4?.25:0)+(t>6.15&&t<6.9?.95*(1-ss(6.5,6.9,t)):0)+(t>10.9&&t<11.7?.8*(1-ss(11.3,11.7,t)):0)+laugh(t,16,18.2)*.9,lid:t>2.6&&t<4.3?.3:0})
  const[nt]=track(oN,t),[h,f]=track(oA,t),cnt=t<1.5?1:0
  G.shL.rotation.set(nt*.10,0,-nt*.02);G.elL.rotation.set(nt*1.75,0,0);G.haL.rotation.set(nt*.2,-.12*(1-nt)+.05*w(2,1),0);G.note.visible=nt<.97;G.elL.position.y=-.326-nt*.05
  G.shR.rotation.set(-h*.20,0,-h*.10-cnt*.06);G.elR.rotation.set(-h*.52+cnt*(.03+.045*w(9,0)),-h*.22-cnt*.12,0);G.haR.rotation.set(-h*.35,h*.25+f*.35*w(5.5,0),f*.12*w(4.1,1))
  // Bea rises like a stage lift, already unimpressed
  const by=-2.75*(1-ss(4.15,5.55,t));act(BEA,BEA.lids,t,2,{x:1.95,y:by,z:-.02,head:track(bH,t),gaze:track(bG,t),blink:[6.4,7.65,8.75,11.3,13.1,15.55,18.1,20.4],jaw:laugh(t,17.3,18.1)*.3,lid:t>6.6&&t<9.1?.36:t>=9.1&&t<15.6?.2:.1,wry:.0});BEA.root.visible=by>-2.7
  const tap=t>6.7&&t<9.2?.16*Math.max(0,Math.sin(t*11)):0;BEA.haR.rotation.set(-.05+tap,.04*w(1.4,0),0);BEA.elR.rotation.x=.04*w(1.1,2);BEA.elL.rotation.x=.03*w(.9,0)
  // Winnie arrives like toast
  const wy=-2.85*(1-spring(t,10.62));act(WIN,WIN.lids,t,4,{x:-1.98,y:wy-.08,z:-.02,head:track(wH,t),gaze:track(wG,t),blink:[11.2,12.7,14.3,15.05,16.9,19.1,21],jaw:(t>10.6&&t<12.3?.75*(1-ss(11.9,12.3,t)):.22)+laugh(t,15.9,18.5)*.8});WIN.root.visible=t>10.6
  const wave=ss(11.1,11.4,t)*(1-ss(12.5,12.9,t))+ss(15.9,16.2,t)*(1-ss(18,18.4,t));WIN.shR.rotation.set(-wave*.35,0,-wave*.25);WIN.elR.rotation.set(-wave*1.75,0,wave*(-.62+.2*Math.sin(t*13+.6)));WIN.haR.rotation.set(wave*.2,0,wave*.45*Math.sin(t*13));WIN.haL.rotation.z=.06*w(2,0)
  backU.t.value=t
  const s=CSHOTS.find(s=>t>=s[0]&&t<s[1]),u=ss(0,1,clamp((t-s[0])/(Math.min(s[1],TM.dur)-s[0])))
  _p.fromArray(s[2]).lerp(_q.fromArray(s[3]),u);cam.position.copy(_p);_p.fromArray(s[4]).lerp(_q.fromArray(s[5]),u);cam.position.x+=.008*w(.6,0);cam.position.y+=.006*w(.8,2);cam.lookAt(_p);cam.fov=s[6];cam.updateProjectionMatrix()
  const k=s[8];G.backdrop.scale.set(k,k,1);G.backdrop.position.set(s[7]-1.6*k,s[9]+1.585*(1-k),0)
  hairU.px.value=2*Math.tan(cam.fov*Math.PI/360)/R.domElement.height
}
function castOverlay(t){
  const n=NAMES.find(n=>t>=n[0]&&t<n[1]);if(n!==last){last=n;if(n)$('name').innerHTML=`<b>${n[2]}</b><span>${n[3]}</span>`}
  const q=n?ss(n[0],n[0]+.25,t)*(1-ss(n[1]-.2,n[1],t)):0;$('name').style.opacity=q;$('name').style.transform=`translateY(${(1-q)*1.2}cqw)`
  const o=ss(TM.title,TM.title+.5,t);$('title').style.opacity=o;$('title').style.transform=`translateY(${(1-o)*-2}cqw)`
  $('bar').style.width=100*t/TM.dur+'%'
}
