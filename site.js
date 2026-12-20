document.documentElement.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-project-list]').forEach(section=>{
  const controls=[...section.querySelectorAll('[data-filter]')],cards=[...section.querySelectorAll('.work-card')],count=section.querySelector('.project-count');
  function apply(filter){let n=0;cards.forEach(card=>{card.hidden=filter!=='all'&&!card.dataset.category.split(/\s+/).includes(filter);if(!card.hidden){n++;card.classList.remove('reveal');requestAnimationFrame(()=>card.classList.add('reveal'));}});controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));count.textContent=n+' project'+(n===1?'':'s');}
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
 // Play the original animation silently. Offer a pause control and respect reduced motion.
 g.querySelectorAll('.video-slide').forEach(slide=>{
   const video=slide.querySelector('video'),toggle=slide.querySelector('.video-toggle');
   video.muted=true;
   function sync(){toggle.setAttribute('aria-label',video.paused?'Play animation':'Pause animation');toggle.textContent=video.paused?'▶':'Ⅱ';}
   video.addEventListener('play',sync);video.addEventListener('pause',sync);video.addEventListener('error',sync);
   if(reduce)video.pause();else video.play().catch(sync);
   toggle.addEventListener('click',()=>{if(video.paused)video.play().catch(sync);else video.pause();});
   sync();
 });
 if(!bar||buttons.length<2)return;
 function current(){return slides.reduce((best,s,i)=>Math.abs(s.offsetLeft-slides[0].offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-slides[0].offsetLeft-track.scrollLeft)?i:best,0);}
 function update(){const i=current();bar.style.width=((i+1)/slides.length*100)+'%';buttons[0].disabled=track.scrollLeft<3;buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;track.classList.toggle('can-drag',track.scrollWidth>track.clientWidth+3);}
 buttons.forEach(b=>b.addEventListener('click',()=>{const i=Math.min(slides.length-1,Math.max(0,current()+Number(b.dataset.direction)));track.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:reduce?'instant':'smooth'});}));
 track.addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 track.addEventListener('dragstart',e=>e.preventDefault());
 let drag=null,wheelTimer;
 track.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button,a')||track.scrollWidth<=track.clientWidth+3)return;
   drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft};
   track.classList.add('is-dragging');
   track.setPointerCapture(e.pointerId);e.preventDefault();
 });
 track.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){track.scrollLeft=drag.left-(e.clientX-drag.x);}});
 function finish(e){if(drag?.id!==e.pointerId)return;drag=null;track.classList.remove('is-dragging');if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);}
 track.addEventListener('pointerup',finish);track.addEventListener('pointercancel',finish);track.addEventListener('lostpointercapture',finish);
 // Vertical mouse-wheel movement advances the gallery until its edge, then releases the page.
 // Trackpads retain their native horizontal scrolling.
 track.addEventListener('wheel',e=>{
   if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||!e.deltaY)return;
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?track.clientWidth:1);
   const max=track.scrollWidth-track.clientWidth;
   if((delta>0&&track.scrollLeft>=max-2)||(delta<0&&track.scrollLeft<=2)||max<=2)return;
   e.preventDefault();track.classList.add('is-wheeling');track.scrollLeft+=delta;
   clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>track.classList.remove('is-wheeling'),160);
 },{passive:false});
});

// Independent autoplaying Story players; load only the current video of each series.
document.querySelectorAll('.story-player').forEach(player=>{
 const clips=JSON.parse(player.dataset.stories),video=player.querySelector('video'),bars=[...player.querySelectorAll('.story-bar')],title=player.querySelector('.story-title'),play=player.querySelector('.story-play'),sound=player.querySelector('.story-sound');
 let index=0,visible=false,userPaused=reduce,held=false,pressedAt=0,pressedX=0;
 video.muted=true;
 function sync(){play.textContent=video.paused?'▶':'Ⅱ';play.setAttribute('aria-label',video.paused?'Play story':'Pause story');sound.textContent=video.muted?'Sound off':'Sound on';sound.setAttribute('aria-label',video.muted?'Unmute story':'Mute story');}
 function progress(){bars.forEach((b,i)=>b.style.setProperty('--progress',i<index?'100%':i===index?((video.duration?video.currentTime/video.duration:0)*100)+'%':'0%'));}
 function playback(){if(visible&&!userPaused&&!held&&!document.hidden)video.play().catch(sync);else video.pause();}
 function load(i){index=(i+clips.length)%clips.length;const c=clips[index];title.textContent=c.title;video.poster=c.poster;video.src=c.src;video.setAttribute('aria-label',c.title);video.load();progress();playback();}
 video.addEventListener('timeupdate',progress);video.addEventListener('ended',()=>load(index+1));video.addEventListener('play',sync);video.addEventListener('pause',sync);video.addEventListener('volumechange',sync);video.addEventListener('loadeddata',playback);
 bars.forEach((b,i)=>b.addEventListener('click',()=>load(i)));
 play.addEventListener('click',()=>{userPaused=!video.paused;held=false;playback();sync()});
 sound.addEventListener('click',()=>{video.muted=!video.muted;if(!video.muted)document.querySelectorAll('.story-player video').forEach(v=>{if(v!==video)v.muted=true;});sync();});
 player.querySelectorAll('.story-zone').forEach(zone=>{
  zone.addEventListener('pointerdown',e=>{if(e.button!==0)return;pressedAt=performance.now();pressedX=e.clientX;held=true;playback();});
  zone.addEventListener('pointerup',e=>{let tap=performance.now()-pressedAt<200&&Math.abs(e.clientX-pressedX)<12;held=false;if(tap)load(index+Number(zone.dataset.storyStep));else playback();});
  for(const type of ['pointercancel','pointerleave'])zone.addEventListener(type,()=>{if(held){held=false;playback()}});
  zone.addEventListener('click',e=>{if(e.detail===0)load(index+Number(zone.dataset.storyStep))});
 });
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!video.getAttribute('src'))load(0);else playback()}, {threshold:.25});
 observer.observe(player);document.addEventListener('visibilitychange',playback);sync();
});
