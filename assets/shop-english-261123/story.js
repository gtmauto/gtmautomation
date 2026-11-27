const story = document.querySelector('.story');
const stage = document.querySelector('.stage');
const photo = document.querySelector('.photo');
const panorama = document.querySelector('.panorama');
const markers = document.querySelector('.markers');
const beats = [...document.querySelectorAll('.beat')];
const nav = stage.querySelector('nav');
const labels = ['Team','Social','Ads','Sales','Stock','Finance'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const shallow = matchMedia('(max-height: 460px)');
const anchors = beats.map((beat,index)=>{
  const anchor=document.createElement('i');
  const link=document.createElement('a');
  link.href='#'+beat.dataset.id;
  link.textContent=labels[index];
  nav.append(link);
  markers.append(anchor);
  return anchor;
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
let active=-1;
function render(){
  if(!document.body.classList.contains('motion')) return;
  const travel=story.offsetHeight-stage.offsetHeight;
  if(travel<=0)return;
  const distance=clamp(56-story.getBoundingClientRect().top,0,travel);
  const position=distance/travel*5.55;
  const chapter=theatre.chapterAt(position);
  if(chapter!==active){
    active=chapter;
    beats.forEach((beat,k)=>{
      beat.hidden=k!==chapter;
      if(k===chapter) nav.children[k].setAttribute('aria-current','step');
      else nav.children[k].removeAttribute('aria-current');
    });
  }
  theatre.draw(position);
}
let scheduled=false;
function schedule(){
  if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;render()})}
}
function layout(){
  const motion=typeof theatre!=='undefined'&&!reduced.matches&&!shallow.matches;
  document.body.className=motion?'motion':'still';
  active=-1;
  beats.forEach((beat,i)=>{
    beat.hidden=false;
    beat.removeAttribute('id');
    anchors[i].removeAttribute('id');
    (motion?anchors[i]:beat).id=beat.dataset.id;
    anchors[i].style.top=(story.offsetHeight-stage.offsetHeight)*i/5.55+'px';
    nav.children[i].removeAttribute('aria-current');
  });
  render();
}
layout();
addEventListener('resize',layout);
new ResizeObserver(layout).observe(stage);
new ResizeObserver(layout).observe(story);
addEventListener('load',layout,{once:true});
reduced.addEventListener('change',layout);
addEventListener('scroll',schedule,{passive:true});
nav.addEventListener('click', event => {
  const link=event.target.closest('a');
  if(!link || !document.body.classList.contains('motion') || event.button!==0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  const i=Array.from(nav.children).indexOf(link);
  if(i<0)return;
  event.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  const at=scrollY+story.getBoundingClientRect().top-56+
    (story.offsetHeight-stage.offsetHeight)*(i+.10)/5.55;
  scrollTo({top:at,behavior:'instant'});
  render();
});
if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
function openService(){
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('details'))target.open=true;
}
openService();
addEventListener('hashchange',openService);
document.querySelectorAll('.service-link').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    const detail=document.getElementById(link.hash.slice(1));
    detail.open=true;
    if(location.hash!==link.hash)history.pushState(null,'',link.hash);
    detail.querySelector('summary').focus({preventScroll:true});
    detail.scrollIntoView();
  });
});
