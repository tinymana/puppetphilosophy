// ---- Save video: plays the scene once and records picture, captions and sound to a file ----
let rec=null,comp,cx,ac
const mime=()=>['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))
function paint(){
  const W=1920,H=1080,u=W/100;cx.drawImage(R.domElement,0,0,W,H);const el=$('cap'),op=e=>e?+getComputedStyle(e).opacity:0
  const sh=(b)=>{cx.shadowColor='#000';cx.shadowBlur=b}
  if(el.classList.contains('on')&&el.textContent){const who=el.firstChild.textContent,txt=el.textContent.slice(who.length).trim(),f=2.8*u;cx.textBaseline='alphabetic';cx.font=`600 ${f}px Cap`;const words=txt.split(' '),lines=[''];for(const w of words){const n=(lines.at(-1)+' '+w).trim();if(cx.measureText(n).width>W*.74)lines.push(w);else lines[lines.length-1]=n}
    sh(18);lines.forEach((l,i)=>{const y=H*.95-(lines.length-1-i)*f*1.25-f*.2;cx.font=`600 ${f*.72}px Cap`;const a=i?0:cx.measureText(who+'  ').width;cx.font=`600 ${f}px Cap`;const b=cx.measureText(l).width;let x=(W-a-b)/2;cx.textAlign='left';for(let k=0;k<2;k++){if(!i){cx.font=`600 ${f*.72}px Cap`;cx.fillStyle='#febc01';cx.fillText(who,x,y)}cx.font=`600 ${f}px Cap`;cx.fillStyle='#fdeecb';cx.fillText(l,x+a,y)}});cx.shadowBlur=0}
  const nm=$('name'),no=op(nm);if(nm&&no>.01&&nm.firstChild){cx.globalAlpha=no;sh(16);cx.textAlign='left';cx.fillStyle='#febc01';cx.font=`${5.2*u}px Slab`;cx.fillText(nm.firstChild.textContent,W*.06,H*.92-3.3*u);cx.fillStyle='#fdeecb';cx.font=`600 ${2.3*u}px Cap`;cx.fillText(nm.lastChild.textContent,W*.06,H*.92-.6*u);cx.shadowBlur=0;cx.globalAlpha=1}
  const ti=$('title'),to=op(ti);if(to>.01){cx.globalAlpha=to;const im=$('logo'),low=ti.classList.contains('low'),w=(low?15:34)*u,h=w*im.naturalHeight/im.naturalWidth;if(!low){cx.fillStyle='#04190ae0';cx.fillRect(0,0,W,H)}cx.drawImage(im,(W-w)/2,low?1.4*u:H*.5-h*.72,w,h);const p=ti.querySelector('p');if(p){cx.textAlign='center';cx.fillStyle='#fdeecb';cx.font=`${4.2*u}px Slab`;cx.fillText(p.textContent,W/2,H*.5+h*.72)}cx.globalAlpha=1}
  const fd=op($('fade'));if(fd>.01){cx.globalAlpha=fd;cx.fillStyle='#000';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
}
function saveVideo(){
  const type=mime();if(!type){$('save').textContent='This browser can’t save video. Try Chrome.';return}
  comp=comp||Object.assign(document.createElement('canvas'),{width:1920,height:1080});cx=comp.getContext('2d')
  if(!ac){ac=new AudioContext();const s=ac.createMediaElementSource(audio);ac.tap=ac.createMediaStreamDestination();s.connect(ac.destination);s.connect(ac.tap)}ac.resume()
  R.setPixelRatio(1);R.setSize(1920,1080,false);const st=comp.captureStream(30);st.addTrack(ac.tap.stream.getAudioTracks()[0]);const parts=[];rec=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:16e6,audioBitsPerSecond:192e3})
  rec.ondataavailable=e=>e.data.size&&parts.push(e.data);rec.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type}));a.download=(document.title.replace(/[^\w ]+/g,'').trim()||'PPN')+(type.includes('mp4')?'.mp4':'.webm');a.click();rec=null;size();$('save').textContent='Saved. Save again'}
  $('save').textContent='Recording… keep this tab in front';seek(0);paint();rec.start(1000);start()
}
audio.addEventListener('ended',()=>rec&&setTimeout(()=>rec&&rec.stop(),250))
if($('save'))$('save').onclick=()=>rec||saveVideo()
