(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lenis=(!rm&&window.Lenis)?new Lenis({lerp:.085}):null;
/* hero: start once the display font is ready, so it never swaps mid-animation */
const ready=()=>document.documentElement.classList.add('ready');
if(document.fonts)Promise.race([document.fonts.load("800 1em 'Big Shoulders Display'"),new Promise(r=>setTimeout(r,800))]).then(ready,ready);else ready();
/* menu + anchors */
const mn=$('#menu'),mb=$('#mb');
function setMenu(o){mn.classList.toggle('o',o);document.documentElement.classList.toggle('menu-open',o);mb.textContent=o?'Close':'Menu';mb.setAttribute('aria-expanded',o);lenis&&(o?lenis.stop():lenis.start())}
mb.onclick=()=>setMenu(!mn.classList.contains('o'));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();setMenu(false);lenis?lenis.scrollTo(t,{duration:1.4,easing:ease}):t.scrollIntoView({behavior:rm?'auto':'smooth'})}));
addEventListener('keydown',e=>e.key==='Escape'&&setMenu(false));
addEventListener('pageshow',e=>e.persisted&&setMenu(false));
/* close the mobile menu if the screen grows to desktop size */
matchMedia('(min-width:861px)').addEventListener('change',e=>e.matches&&setMenu(false));
/* project reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
$$('.pj').forEach(p=>io.observe(p));
/* form */
const form=$('#f');if(form)form.onsubmit=e=>{e.preventDefault();$('#ok').textContent='Message sent. This is a sample form, so nothing was delivered.';e.target.reset()};
/* WebGL: vermilion thread + architectural wireframes */
let R;try{R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true})}catch(e){R=null}
const imgs=$$('.pj figure img');
let render=()=>{};
if(R){
 R.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,.1,100);C.position.z=10;
 const tube=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xff4a22}));S.add(tube);
 const tip=new THREE.Mesh(new THREE.SphereGeometry(1,20,20),new THREE.MeshBasicMaterial({color:0xfff1e0}));S.add(tip);
 const lm=new THREE.LineBasicMaterial({color:0xf1ebe0,transparent:true,opacity:.22});
 const dims=[[2.4,3.2,2.4],[3,1.6,2],[1.8,2.6,1.8],[2.8,2.2,2.8],[2,3.4,2]];
 const boxes=dims.map(d=>{const b=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...d)),lm);S.add(b);return b});
 let curve,vh,vw,wpp,L,docH,N=1200,RS=6,mx=0,intro=0,sy=scrollY,last=0,key='',t0=performance.now();
 const cv=$('#gl'),touch=matchMedia('(pointer:coarse)').matches;
 function build(){
  const w=cv.clientWidth,h=cv.clientHeight,k=[w,h,document.documentElement.scrollHeight].join();
  if(k===key)return;key=k;
  R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();
  vh=2*Math.tan(C.fov*Math.PI/360)*C.position.z;vw=vh*C.aspect;wpp=vh/h;
  docH=document.documentElement.scrollHeight;L=Math.max((docH-h)*wpp+vh*.3,vh*1.1);
  const n=Math.max(8,Math.round(L/vh*4)),pts=[];
  for(let i=0;i<=n;i++)pts.push(new THREE.Vector3(Math.sin(i*1.35+.6)*vw*.36,-i/n*L,Math.cos(i*1.9)*1.6));
  curve=new THREE.CatmullRomCurve3(pts);
  tube.geometry.dispose();tube.geometry=new THREE.TubeGeometry(curve,N,vh*.0036,RS,false);
  tip.scale.setScalar(vh*.011);
  const cnt=Math.min(boxes.length,Math.max(2,Math.round(L/vh)));
  boxes.forEach((b,i)=>{b.visible=i<cnt;b.position.set((i%2?-1:1)*vw*.3,-(i+.6)/cnt*L,-3);b.scale.setScalar(Math.min(1,vw/9)+.25)});
 }
 build();addEventListener('load',build);
 let rt;const later=()=>{clearTimeout(rt);rt=setTimeout(build,150)};
 new ResizeObserver(later).observe(document.body);addEventListener('resize',later);
 addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mx=(e.clientX/innerWidth-.5)*2},{passive:true});
 render=()=>{
  const now=performance.now(),t=(now-t0)/1000,f=Math.min(3,(now-(last||now))/16.67);last=now;
  /* damping is scaled by frame time, so 60Hz and 120Hz screens move at the same speed */
  const damp=k=>1-Math.pow(1-k,f);
  sy=touch&&!rm?sy+(scrollY-sy)*damp(.22):scrollY;
  const y=sy;
  intro+=(1-intro)*damp(.035);
  const u=Math.min(1,Math.max(.002,(y*wpp+vh*.3*intro)/L));
  tube.geometry.setDrawRange(0,Math.floor(u*N)*RS*6);
  tip.position.copy(curve.getPointAt(u));
  C.position.y=-y*wpp;C.position.x+=(mx*.5-C.position.x)*damp(.05);
  boxes.forEach((b,i)=>{b.rotation.y=t*.12*(i%2?-1:1)+y*.0006;b.rotation.x=.35+Math.sin(t*.2+i)*.1});
  R.render(S,C);
 };
}
/* frame loop + image parallax */
let boxesY=[],seen=-1;
function measure(){boxesY=imgs.filter(im=>im.isConnected).map(im=>{const r=im.parentNode.getBoundingClientRect();return{im,top:r.top+scrollY,h:r.height}});seen=-1}
measure();addEventListener('load',measure);addEventListener('resize',measure);new ResizeObserver(measure).observe(document.body);
function parallax(){
 const y=scrollY;if(y===seen)return;seen=y;
 const vh=innerHeight;
 boxesY.forEach(({im,top,h})=>{const t=top-y;if(t+h<-100||t>vh+100)return;const d=Math.max(-.11*h,Math.min(.11*h,(t+h/2-vh/2)*-.09));im.style.transform=`translate3d(0,${d.toFixed(2)}px,0)`});
}
function frame(t){
 lenis&&lenis.raf(t);
 if(!rm)parallax();
 render();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
