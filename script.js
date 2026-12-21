const menuButton=document.querySelector('#menu');
const nav=document.querySelector('#site-nav');
const root=document.documentElement;
const header=document.querySelector('.site-header');
const progress=document.querySelector('#scroll-progress');
const backTop=document.querySelector('#back-top');
const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile=window.matchMedia('(max-width: 840px)');

function closeMenu(returnFocus=false){
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Open navigation');
  if(returnFocus)menuButton.focus();
}
menuButton.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
navLinks.forEach(link=>link.addEventListener('click',()=>closeMenu()));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('open'))closeMenu(true);
});
document.addEventListener('pointerdown',event=>{
  if(nav.classList.contains('open')&&!header.contains(event.target))closeMenu();
});
mobile.addEventListener('change',()=>closeMenu());

const sections=navLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
let frame=0;
function updateScrollState(){
  frame=0;
  const y=window.scrollY;
  const room=Math.max(0,root.scrollHeight-window.innerHeight);
  progress.style.transform='scaleX('+(room?Math.min(1,y/room):0)+')';
  header.classList.toggle('scrolled',y>15);
  backTop.hidden=y<800;
  let active='';
  const threshold=header.offsetHeight+Math.min(window.innerHeight*.2,125);
  for(const section of sections){
    if(section.getBoundingClientRect().top<=threshold)active=section.id;
  }
  if(room>0&&y>=room-12)active='connect';
  for(const link of navLinks){
    const isActive=link.hash==='#'+active;
    if(isActive)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function queueScrollUpdate(){if(!frame)frame=requestAnimationFrame(updateScrollState);}
window.addEventListener('scroll',queueScrollUpdate,{passive:true});
window.addEventListener('resize',queueScrollUpdate,{passive:true});
window.addEventListener('load',queueScrollUpdate);
updateScrollState();
if('IntersectionObserver' in window && !reduceMotion.matches){
  root.classList.add('motion-ready');
  const groups=['.facts-grid>div','.about-grid>div','.section-heading','.experience-row','.project-card','.skills-grid>article','.education-grid>div','.education-card','.contact-grid>div'];
  const nodes=groups.flatMap(selector=>[...document.querySelectorAll(selector)]);
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }
  },{rootMargin:'0px 0px -32px 0px',threshold:.06});
  nodes.forEach((element,index)=>{
    if(element.getBoundingClientRect().top>window.innerHeight-22){
      element.style.setProperty('--reveal-delay',(index%2)*65+'ms');
      element.classList.add('reveal-pending');
      observer.observe(element);
    }
    element.addEventListener('focusin',()=>element.classList.add('revealed'));
  });
  reduceMotion.addEventListener('change',event=>{
    if(event.matches){
      observer.disconnect();
      root.classList.remove('motion-ready');
      nodes.forEach(element=>element.classList.remove('reveal-pending'));
    }
  },{once:true});
}
document.querySelector('#copy-email').addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try{
    await navigator.clipboard.writeText('hemanthhemu3399@gmail.com');
    status.textContent='Email copied.';
  }catch{
    status.textContent='Select and copy the email address above.';
  }
});
