document.documentElement.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-project-list]').forEach(section=>{
  const controls=[...section.querySelectorAll('[data-filter]')],cards=[...section.querySelectorAll('.work-card')],count=section.querySelector('.project-count');
  function apply(filter){let n=0;cards.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.category!==filter;if(!card.hidden){n++;card.classList.remove('reveal');requestAnimationFrame(()=>card.classList.add('reveal'));}});controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));count.textContent=n+' project'+(n===1?'':'s');}
  controls.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.filter)));apply('all');
});
const folders=[...document.querySelectorAll('.folder')];
const hoverable=matchMedia('(hover:hover) and (pointer:fine)');
function expandFolder(b,open){if(open)folders.forEach(f=>{if(f!==b)f.setAttribute('aria-expanded','false')});b.setAttribute('aria-expanded',String(open));}
folders.forEach(b=>{
 if(!hoverable.matches){b.querySelector('.closed-hint').textContent='Tap to preview';b.querySelector('.open-hint').textContent='Tap to close';}
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')expandFolder(b,true)});
 b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')expandFolder(b,false)});
 b.addEventListener('click',e=>{if(hoverable.matches&&e.detail>0)expandFolder(b,true);else expandFolder(b,b.getAttribute('aria-expanded')!=='true')});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))expandFolder(b,true)});
 b.addEventListener('blur',()=>expandFolder(b,false));
 b.addEventListener('keydown',e=>{if(e.key==='Escape')expandFolder(b,false)});
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.folder'))folders.forEach(b=>expandFolder(b,false))});
document.querySelectorAll('.wave,.profile-row').forEach(b=>b.addEventListener('click',()=>{b.classList.toggle('active');b.closest('.hero')?.classList.toggle('waving')}));
const reveals=[...document.querySelectorAll('.scroll-text')].map(p=>{
  const words=p.textContent.trim().split(/\s+/);p.replaceChildren(...words.flatMap((word,i)=>{const s=document.createElement('span');s.textContent=word;return i?[document.createTextNode(' '),s]:[s]}));return {p,words:[...p.children]};
});
let scheduled=false;
function scrollReveal(){scheduled=false;reveals.forEach(({p,words})=>{const r=p.getBoundingClientRect();const progress=reduce?1:Math.min(1,Math.max(0,(innerHeight*.82-r.top)/(r.height+innerHeight*.34)));words.forEach((w,i)=>w.classList.toggle('read',progress>i/words.length));});}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollReveal);}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);scrollReveal();
document.querySelectorAll('.gallery').forEach(g=>{
 const track=g.querySelector('.gallery-track'),slides=[...track.children],bar=g.querySelector('.progress span'),buttons=[...g.querySelectorAll('[data-direction]')];
 if(!bar||buttons.length<2)return;
 function current(){return slides.reduce((best,s,i)=>Math.abs(s.offsetLeft-slides[0].offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-slides[0].offsetLeft-track.scrollLeft)?i:best,0);}
 function update(){const i=current();bar.style.width=((i+1)/slides.length*100)+'%';buttons[0].disabled=track.scrollLeft<3;buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;}
 buttons.forEach(b=>b.addEventListener('click',()=>{const i=Math.min(slides.length-1,Math.max(0,current()+Number(b.dataset.direction)));track.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:reduce?'instant':'smooth'});}));
 track.addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(e.shiftKey){e.preventDefault();track.scrollLeft+=e.deltaY;}},{passive:false});
});
