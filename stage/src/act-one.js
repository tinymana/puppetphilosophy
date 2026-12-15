// ---- dialogue director: turns a timed line list (who, look, gesture, shot) into two puppets talking ----
const DSHOTS={ // camera from>to, target from>to, lens, backdrop centre, scale, lift
 two:[[.98,2.62,7.0],[.96,2.58,6.6],[.95,2.27,0],[.95,2.27,0],24,1.2,1.1,.1],
 otis:[[-.5,2.5,5.1],[-.44,2.48,4.75],[-.28,2.27,0],[-.26,2.28,0],24,-.35,1.1,.06],
 bea:[[2.12,2.62,5.0],[2.12,2.6,4.65],[2.12,2.5,0],[2.12,2.51,0],24,2.1,1.16,.12],
 bill:[[1.2,2.12,3.75],[1.17,2.1,3.55],[1.04,1.95,.62],[1.02,1.95,.62],13.5,.6,1.2,0]}
let DIR=null,BILL=null
function direct(){
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647-.5,C=TM.cues,S={otis:[],bea:[]},K={otis:{h:[[0,-.28,.28,-.03],[.9,-.26,.26,0]],z:[[0,-.3,-.45],[.9,-.3,-.45]],g:[[0,0,0]],l:[[0,0]],b:[1.3]},bea:{h:[[0,-.5,.04,0]],z:[[0,-.45,0]],g:[[0,0,0]],l:[[0,.25]],b:[1.0]}}
  const away={otis:.52,bea:-.54},eye={otis:.45,bea:-.48},cuts=[]
  const face=(w,t,to,n=.02,r=0,d=.34)=>{const k=K[w],p=k.h.at(-1),q=k.z.at(-1),c=to=='c';if(t>p[0])k.h.push([t,...p.slice(1)]);k.h.push([Math.max(t,p[0])+d,c?.02*rnd():away[w]+rnd()*.06,n,r]);if(t-.1>q[0])k.z.push([t-.1,...q.slice(1)]);k.z.push([Math.max(t-.1,q[0])+.07,c?0:eye[w],c?0:.02]);k.z.push([Math.max(t-.1,q[0])+.5,c?0:eye[w]*.45,0])}
  C.forEach((c,i)=>{
    const s=c.who,l=s=='otis'?'bea':'otis',d=c.e-c.s,nx=C[i+1]
    face(s,c.s-.2,c.look,.03+rnd()*.06,rnd()*.12);for(let t=c.s+1.05;t<c.e-.5;t+=1.05+rnd()*.3){const p=K[s].h.at(-1);K[s].h.push([t,(c.look=='c'?0:away[s])+rnd()*.16,.02+rnd()*.13,rnd()*.17])}
    const p=K[l].h.at(-1);if(Math.abs(p[1]-away[l])>.2||i==0)face(l,c.s+.22,'o',.03,rnd()*.1,.42);if(d>2.4)K[l].h.push([c.s+d*.55,away[l]+rnd()*.08,.05+rnd()*.06,rnd()*.16]);if(l=='bea'&&d>3)K.bea.h.push([c.s+d*.55+.3,away.bea,.1,0],[c.s+d*.55+.6,away.bea,.03,.02])
    const g=K[s].g,q=g.at(-1);if(c.g){g.push([Math.max(q[0],c.s-.1),...q.slice(1)]);g.push([c.s+.35,c.g,c.g*.4]);for(let t=c.s+1.3;t<c.e-.6;t+=1.1)g.push([t,c.g*(.45+.55*Math.abs(rnd()*2)),c.g*.6]);g.push([c.e+.25,0,0])}
    K[s].l.push([c.s-.12,K[s].l.at(-1)[1]],[c.s+.1,c.lid]);const rest=s=='bea'?.2:0;K[s].l.push([c.e+.1,c.lid],[c.e+.45,Math.max(rest,c.lid*.5)])
    K[l].b.push(c.s+.5+rnd()*.3);K[s].b.push(c.s-.06,c.e+.12);if(d>3.5)K[s].b.push(c.s+d*.5+rnd()*.6);if(d>4.5)K[l].b.push(c.s+d*.75)
    cuts.push([i?c.s-.13:0,c.shot]);if(c.cut)cuts.push([c.s+d*c.cut[0],c.cut[1]])
  })
  const E=TM.end;K.otis.l.push([E,0]);cuts.push([E+.25,'two'])
  // the exit: Bea sinks away, Otis checks the camera, the telephone rings
  face('bea',E+.35,'c',.06,0);face('otis',E+.1,'o',.02,.04);face('otis',E+1.9,'c',.03,-.05);K.otis.h.push([E+2.55,0,.03,-.05],[E+2.8,-.5,.06,.03]);K.otis.z.push([E+2.5,0,0],[E+2.58,-.75,-.15],[E+3.4,-.45,-.15]);cuts.push([E+2.42,'otis'])
  const fix=a=>a.sort((x,y)=>x[0]-y[0]);for(const w in K)for(const k of['h','z','g','l'])fix(K[w][k]);cuts.sort((a,b)=>a[0]-b[0]);return{K,cuts,E,bill:C[30]}
}
function makeBill(stache=true){
  const c=document.createElement('canvas');c.width=640;c.height=290;const x=c.getContext('2d');x.fillStyle='#dfe6c4';x.fillRect(0,0,640,290);x.strokeStyle='#2c5a34';x.lineWidth=9;x.strokeRect(14,14,612,262);x.lineWidth=2;x.strokeRect(26,26,588,238)
  x.fillStyle='#2c5a34';x.font='62px Slab,Georgia,serif';x.textAlign='center';for(const[a,b]of[[84,92],[556,92],[84,242],[556,242]])x.fillText('20',a,b)
  x.beginPath();x.ellipse(320,146,104,112,0,0,7);x.fillStyle='#c6d2a6';x.fill();x.lineWidth=5;x.stroke()
  x.fillStyle='#5d8560';x.beginPath();x.ellipse(320,246,74,40,0,Math.PI,0);x.fill();x.fillStyle='#7fa37c';x.beginPath();x.ellipse(320,146,62,66,0,0,7);x.fill();x.fillStyle='#e6ecd2';for(const a of[296,344]){x.beginPath();x.ellipse(a,118,17,21,0,0,7);x.fill()}x.fillStyle='#16361d';for(const a of[300,348]){x.beginPath();x.arc(a,121,7,0,7);x.fill()}x.fillStyle='#4f7a55';x.beginPath();x.arc(320,146,17,0,7);x.fill()
  x.strokeStyle='#141414';x.lineCap='round';x.lineWidth=19;if(stache)for(const s of[-1,1]){x.beginPath();x.moveTo(320+s*4,176);x.bezierCurveTo(320+s*30,156,320+s*58,196,320+s*88,160);x.stroke();x.lineWidth=9;x.beginPath();x.moveTo(320+s*84,164);x.quadraticCurveTo(320+s*112,146,320+s*98,122);x.stroke();x.lineWidth=19}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.PlaneGeometry(.64,.29,24,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.02*Math.sin(p.getX(i)*7)+.015*Math.cos(p.getY(i)*9));g.computeVertexNormals()
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.85,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.position.set(-.10,.29,.26);m.visible=false;BEA.haR.add(m);return m
}
const mth=(w,t)=>{const s=TM.mouths[w],x=t*50,i=Math.floor(x),c=j=>clamp((s.charCodeAt(clamp(j,0,s.length-1))-48)/60);return lerp(c(i),c(i+1),x-i)}
function talkPose(t){
  if(!DIR){DIR=direct();BILL=makeBill()}const{K,cuts,E,bill}=DIR,w=(f,p)=>Math.sin(t*f+p)
  const one=k=>{const m=mth(k,t),p=mth(k,t-.09),h=track(K[k].h,t);h[1]-=p*.06;return{m,head:h,gaze:track(K[k].z,t),lid:track(K[k].l,t)[0],blink:K[k].b,g:track(K[k].g,t)}},o=one('otis'),b=one('bea')
  // Otis
  const hopT=TM.cues[21].s,hop=Math.sin(clamp((t-hopT)/.3)*Math.PI)*.07;act(G,lids,t,0,{x:0,y:o.m*.012+hop,head:o.head,gaze:o.gaze,blink:o.blink,lid:o.lid,jaw:o.m})
  const[h,f]=o.g,cnt=t<.9?1:0;G.shL.rotation.set(.10,0,-.02);G.elL.rotation.set(1.75,0,0);G.haL.rotation.set(.2,0,0);G.elL.position.y=-.376;G.note.visible=false
  G.shR.rotation.set(-h*.20,0,-h*.10-cnt*.06);G.elR.rotation.set(-h*.52+cnt*(.03+.045*w(9,0)),-h*.22-cnt*.12,0);G.haR.rotation.set(-h*.35+o.m*h*.2,h*.25+f*.35*w(5.5,0),f*.12*w(4.1,1))
  // Bea: up at the top, gone at the end
  const by=-2.75*(1-ss(.25,1.35,t)+ss(E+.7,E+1.95,t)),up=ss(bill.s-.55,bill.s-.1,t)*(1-ss(bill.e+.05,bill.e+.4,t)),q=b.g[0]
  act(BEA,BEA.lids,t,2,{x:1.95,y:by+b.m*.012,z:-.02,head:b.head,gaze:b.gaze,blink:b.blink,lid:b.lid,jaw:b.m*.95});BEA.root.visible=by>-2.7
  const dn=ss(bill.e+.05,bill.e+.3,t)*(1-ss(bill.e+.6,bill.e+.95,t)),rest=.34*(1-q)*(1-up);BEA.shR.rotation.set(-q*.14-up*.16,0,0);BEA.elR.rotation.set(rest-q*.16-up*.12+dn*1.1,q*.1*w(3.1,0),0);BEA.haR.rotation.set(-.05-up*.12+b.m*q*.22,q*.3*w(4.3,1)+up*.12*w(2.2,0),up*.07*w(3,0));BEA.elL.rotation.x=.03*w(.9,0)
  BILL.visible=t>bill.s-.6&&t<bill.e+.27;BILL.rotation.y=.18+.1*w(2.2,1)
  backU.t.value=t
  let i=cuts.length-1;while(i>0&&t<cuts[i][0])i--;const c=cuts[i],e=i<cuts.length-1?cuts[i+1][0]:TM.dur,s=DSHOTS[c[1]],u=ss(0,1,clamp((t-c[0])/Math.max(e-c[0],3)))
  _p.fromArray(s[0]).lerp(_q.fromArray(s[1]),u);cam.position.copy(_p);_p.fromArray(s[2]).lerp(_q.fromArray(s[3]),u);cam.position.x+=.008*w(.6,0);cam.position.y+=.006*w(.8,2);cam.lookAt(_p);cam.fov=s[4];cam.updateProjectionMatrix()
  const k=s[6];G.backdrop.scale.set(k,k,1);G.backdrop.position.set(s[5]-1.6*k,s[7]+1.585*(1-k),0);hairU.px.value=2*Math.tan(cam.fov*Math.PI/360)/R.domElement.height
}
function talkOverlay(t){
  const c=TM.cues.find(c=>t>=c.s-.05&&t<c.e+.22),k=c?c.id:null;if(k!==last){last=k;$('cap').innerHTML=c?`<b>${c.who.toUpperCase()}</b> `:'';if(c)$('cap').append(c.text);$('cap').classList.toggle('on',!!c)}
  if(!$('name').firstChild)$('name').innerHTML=`<b>Act one</b><span>The ukulele</span>`;const q=ss(.15,.5,t)*(1-ss(1.45,1.7,t));$('name').style.opacity=q
  $('title').style.opacity=0;$('fade').style.opacity=ss(TM.dur-.9,TM.dur-.1,t);$('bar').style.width=100*t/TM.dur+'%'
}
