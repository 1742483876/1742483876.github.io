'use strict';
const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];
const cats = ['qiqi','xuegao'];
const plate = $('canvas'), ctx = plate.getContext('2d');
ctx.scale(2,2);
ctx.imageSmoothingQuality='high';
const atlases = {};
for (const cat of cats) {
  const sheet = new Image();
  atlases[cat]=sheet;
  sheet.onload=paint;
  sheet.src='media/'+cat+'.webp';
}
const sequence = {
 blink:[[0,1,2,3,4,5],[90,82,65,138,102,116]],
 pat:[[6,9,7,8,7,8,7,9,6],[115,85,108,175,115,174,102,112,235]],
 eat:[[10,11,12,13,14,15,16,17,10,11,12,13,14,15,16,17,10],[290,195,185,320,180,295,165,175,190,205,185,315,180,295,165,175,220]],
 nap:[[18,19,20,21,22,23,24,25],[220,163,165,158,160,192,260,200]],
 wake:[[24,23,22,21,20,19,18,0],[180,208,182,152,143,167,300,70]]
};
let timer, restTimer, action='idle', frame=0, asleep=false, lastLook=-10000;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function paint(){
  const s=1.22;
  ctx.clearRect(0,0,600,448);
  cats.forEach((key,i)=>{
    const img=atlases[key];
    if(!img.naturalWidth)return;
    const x=193+i*214;
    ctx.save();
    ctx.translate(x,400);
    ctx.scale(s,s);
    ctx.save();
    ctx.scale(1,.14);
    const shadow=ctx.createRadialGradient(0,0,4,0,0,86);
    shadow.addColorStop(0,'#6c392a69');shadow.addColorStop(1,'#7e573100');
    ctx.fillStyle=shadow;ctx.fillRect(-86,-86,172,172);
    ctx.restore();
    ctx.drawImage(img,frame%7*192,Math.floor(frame/7)*208,192,208,-96,-199,192,208);
    ctx.restore();
  });
}
function display(which){
  frame=which;
  paint();
}
function idle(){
  action='idle';
  display(0);
  if(!reduce.matches && !document.hidden) restTimer=setTimeout(()=>act('blink'),5200+Math.random()*5600);
}
function act(next){
  clearTimeout(timer);
  clearTimeout(restTimer);
  if(asleep && next!=='eat')next='wake';
  action=next;
  asleep=next==='nap';
  $('[data-action="nap"] span').textContent=asleep?'叫醒':'睡觉';
  const heart=$('.hearts');
  heart.classList.remove('pop');
  if(next==='pat'){
    void heart.offsetWidth;
    heart.classList.add('pop');
  }
  $$('.actions button').forEach(el=>el.classList.toggle('active',el.dataset.action===next));
  let i=0;
  const [frames,times]=sequence[next];
  function tick(){
    if (i<frames.length) {
      display(frames[i]);
      timer=setTimeout(tick,times[i++]);
    } else if(!asleep){
      $$('.actions button').forEach(el=>el.classList.remove('active'));
      idle();
    }
  }
  tick();
}
$('.canvas').onclick=()=>act('pat');
$$('[data-action]').forEach(el=>el.onclick=()=>act(el.dataset.action));
plate.onpointermove=e=>{
  if(e.pointerType!=='mouse'||reduce.matches||action!=='idle'||performance.now()-lastLook<8000)return;
  const r=plate.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*448;

  const dx=x-(x>300?407:193),dy=y-246;
  const distance=Math.hypot(dx,dy);
  if(distance<102&&distance>20){
    clearTimeout(restTimer);
    action='look';lastLook=performance.now();
    display(26+(Math.round(Math.atan2(dx,-dy)*8/Math.PI)+16)%16);
    timer=setTimeout(idle,1120);
  }
};
document.addEventListener('visibilitychange',()=>{
  if(action==='idle'){clearTimeout(restTimer);if(!document.hidden)idle()}
});
idle();
let toast;
$('#copy').onclick=async()=>{
  const url=location.origin+location.pathname;
  try {
    await navigator.clipboard.writeText(url);
    clearTimeout(toast);
    $('#message').textContent='已复制七七和雪糕的下载页链接';
    toast=setTimeout(()=>$('#message').textContent='',2300);
  }catch{window.prompt('复制下载页链接',url)}
};
$('nav a').onclick=e=>{
  e.preventDefault();
  $('#guide').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
  $('#guide summary').focus({preventScroll:true});
};
const dialog=$('#movie'), video=$('#movie video');
$$('.films button').forEach(el=>el.onclick=()=>{
  video.src=el.dataset.src;
  dialog.showModal();
  video.play().catch(()=>{});
});
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
