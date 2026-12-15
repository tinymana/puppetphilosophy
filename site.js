{
const $=s=>document.querySelector(s),board=$('#board'),make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
const slug=q=>q.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const rows=shows.map(([show,question,subject,source,...lines])=>{
  const b=make('button','',question),t=make('div','talk'),id='q-'+slug(question);b.type='button';t.id=id;b.setAttribute('aria-controls',id)
  t.append(make('h3','',question),make('p','about',subject))
  lines.forEach((l,i)=>{const who=i%2?'Bea':'Otis',d=make('div','say'+(i%2?' b':'')),im=make('img'),x=make('div');im.src=`media/${who.toLowerCase()}-head.webp`;im.alt='';im.width=im.height=56;im.loading='lazy';x.append(make('b','',who),make('p','',l));d.append(im,x);t.append(d)})
  t.append(make('p','read','Read it yourself: '+source));board.append(b,t);return{b,t,id}
})
const narrow=matchMedia('(max-width:860px)')
const show=(k,scroll)=>rows.forEach((r,i)=>{const on=i===k;r.t.hidden=!on;r.b.setAttribute('aria-expanded',on);if(on&&scroll&&narrow.matches)r.b.scrollIntoView({block:'start'})})
rows.forEach((r,i)=>r.b.onclick=()=>{const open=!r.t.hidden;if(open&&narrow.matches)return show(-1);show(i,true);history.replaceState(null,'','#'+r.id)})
const from=()=>rows.findIndex(r=>'#'+r.id===location.hash)
show(Math.max(0,from()));if(from()>=0)$('#argue').scrollIntoView()
addEventListener('hashchange',()=>{const k=from();if(k>=0)show(k,true)})

const loop=$('#loop'),hold=$('#hold'),label=()=>hold.textContent=loop.paused?'Play':'Pause'
hold.onclick=()=>loop.paused?loop.play():loop.pause();loop.onplay=loop.onpause=label
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)loop.play().catch(label);else label()
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!loop.paused){loop.pause();loop.dataset.away=1}else if(e.isIntersecting&&loop.dataset.away){delete loop.dataset.away;loop.play().catch(label)}}).observe(loop)
}
