document.documentElement.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionButtons=[...document.querySelectorAll('.motion-toggle')];
function setMotionPaused(paused){
 document.documentElement.classList.toggle('animations-paused',paused);
 motionButtons.forEach(b=>{b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'Resume animations':'Pause animations';});
}
let motionPaused=reduce;
try{motionPaused=reduce||sessionStorage.getItem('bob-motion-paused')==='true';}catch{}
setMotionPaused(motionPaused);
motionButtons.forEach(b=>b.addEventListener('click',()=>{motionPaused=!motionPaused;setMotionPaused(motionPaused);try{sessionStorage.setItem('bob-motion-paused',String(motionPaused));}catch{}}));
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
 // Auto-play the silent product animation only while it is visible; pause when scrolled away.
 g.querySelectorAll('.video-slide').forEach(slide=>{
   const video=slide.querySelector('video'),toggle=slide.querySelector('.video-toggle');
   let userPaused=reduce,visible=false;video.muted=true;
   function sync(){toggle.setAttribute('aria-label',video.paused?'Play animation':'Pause animation');toggle.textContent=video.paused?'▶':'Ⅱ';}
   function playback(){if(visible&&!userPaused&&!document.hidden)video.play().catch(sync);else video.pause();sync();}
   video.addEventListener('play',sync);video.addEventListener('pause',sync);video.addEventListener('error',sync);
   toggle.addEventListener('click',()=>{userPaused=!video.paused;playback();});
   new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.35;playback();},{threshold:[0,.35]}).observe(slide);
   document.addEventListener('visibilitychange',playback);sync();
 });
 // Full films: lazy loading, default muted, native volume/seek controls.
 const films=[...g.querySelectorAll('.film-slide video')];
 if(films.length){
  const visibility=new Map(),manualPause=new Set();let active=null;
  function ensureSource(v){if(!v.getAttribute('src')&&v.dataset.src)v.src=v.dataset.src;}
  films.forEach(v=>{v.muted=true;v.defaultMuted=true;visibility.set(v,0);
   v.addEventListener('pointerdown',()=>ensureSource(v),{once:true});
   v.addEventListener('focus',()=>ensureSource(v),{once:true});
   v.addEventListener('keydown',()=>ensureSource(v),{once:true});
  });
  function pauseOutside(v){if(!v.paused){v.dataset.autoPausing='true';v.pause();}}
  function autoFilm(){
   const next=films.reduce((best,v)=>visibility.get(v)>(best?visibility.get(best):.55)?v:best,null);
   if(document.hidden){films.forEach(pauseOutside);active=null;return;}
   if(next)ensureSource(next);
   if(next===active)return;
   films.forEach(v=>{if(v!==next)pauseOutside(v)});active=next;
   if(next&&!reduce&&!manualPause.has(next)&&next.paused&&!next.ended)next.play().catch(()=>{});
  }
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{visibility.set(e.target,e.isIntersecting?e.intersectionRatio:0);if(e.isIntersecting&&e.intersectionRatio>=.25)ensureSource(e.target);});autoFilm();},{threshold:[0,.25,.55,.7,.85,1]});
  films.forEach(v=>{
   io.observe(v);
   v.addEventListener('play',()=>{delete v.dataset.autoPausing;manualPause.delete(v);active=v;films.forEach(other=>{if(other!==v)pauseOutside(other);});});
   v.addEventListener('pause',()=>{if(v.dataset.autoPausing){delete v.dataset.autoPausing;}else if(!v.ended)manualPause.add(v);});
   v.addEventListener('volumechange',()=>{if(!v.muted&&v.volume>0)films.forEach(other=>{if(other!==v)other.muted=true;});});
  });
  document.addEventListener('visibilitychange',autoFilm);
 }
 if(!bar||buttons.length<2)return;
 function current(){return slides.reduce((best,s,i)=>Math.abs(s.offsetLeft-slides[0].offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-slides[0].offsetLeft-track.scrollLeft)?i:best,0);}
 function update(){const i=current();bar.style.width=((i+1)/slides.length*100)+'%';buttons[0].disabled=track.scrollLeft<3;buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;track.classList.toggle('can-drag',track.scrollWidth>track.clientWidth+3);}
 buttons.forEach(b=>b.addEventListener('click',()=>{const i=Math.min(slides.length-1,Math.max(0,current()+Number(b.dataset.direction)));track.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:reduce?'instant':'smooth'});}));
 track.addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 track.addEventListener('dragstart',e=>e.preventDefault());
 let drag=null,wheelTimer;
 track.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button,a,video')||track.scrollWidth<=track.clientWidth+3)return;
   drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft};
   track.classList.add('is-dragging');
   track.setPointerCapture(e.pointerId);e.preventDefault();
 });
 track.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){track.scrollLeft=drag.left-(e.clientX-drag.x);}});
 function finish(e){if(drag?.id!==e.pointerId)return;drag=null;track.classList.remove('is-dragging');if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);}
 track.addEventListener('pointerup',finish);track.addEventListener('pointercancel',finish);track.addEventListener('lostpointercapture',finish);
 // Keep normal vertical page scrolling. Mouse drag, trackpad/swipe and navigation arrows remain available.
 track.addEventListener('wheel',e=>{
   if(!e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||!e.deltaY)return;
   const max=track.scrollWidth-track.clientWidth;
   if(max<=2)return;
   e.preventDefault();track.scrollLeft+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?track.clientWidth:1);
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

// Contact email copy, with a readable fallback if clipboard access is unavailable.
document.querySelectorAll("[data-copy-email]").forEach(button=>button.addEventListener("click",async()=>{const status=button.parentElement.querySelector(".copy-status");try{await navigator.clipboard.writeText(button.dataset.copyEmail);status.textContent="Email copied.";}catch{status.textContent="Select the email address above to copy it.";}}));
