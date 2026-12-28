/* Movement for the whole site. The pages work the same without this file. People who ask their device for less motion get none,
   and anyone can switch it off with "Stop animations" in the menu or the footer.
   Safety: nothing here may flash. Words on the board change once, never in quick succession, confetti is one small burst at a time,
   and nothing that starts by itself moves for more than five seconds (WCAG 2.3.1 and 2.2.2). */
{
const KEY='animations';let saved='';try{saved=localStorage.getItem(KEY)||''}catch{}
const asked=matchMedia('(prefers-reduced-motion: reduce)').matches;let calm=asked||saved==='off';
if(saved==='off')document.documentElement.classList.add('still');
addEventListener('pagereveal',e=>{if(calm)e.viewTransition?.skipTransition()});
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const all=(q,r=document)=>[...r.querySelectorAll(q)];
const one=(q,r=document)=>r.querySelector(q);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const EASE='cubic-bezier(.2,.8,.2,1)';
const ANSWER={'bar':[.374,.5]};
if(!calm)document.documentElement.classList.add('mo');

/* confetti in the colours of the site, or the Italian flag for a finish */
const SITE=['#cf3427','#e8ab3f','#f4eee0','#3f6fd1'],FLAG=['#1f8a4c','#f0e6d2','#cf3427'];
let bits=[],sky=null;
function burst(x,y,n=16,colours=SITE,power=1){
 if(calm||bits.length)return;n=Math.min(n,18);
 if(!sky){sky=make('canvas','sky');sky.setAttribute('aria-hidden','true');document.body.append(sky)}
 const d=Math.min(devicePixelRatio||1,2);sky.width=innerWidth*d;sky.height=innerHeight*d;
 const idle=!bits.length;
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=(5+Math.random()*8)*power;
  bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6.3,s:(Math.random()-.5)*.06,w:5+Math.random()*6,h:8+Math.random()*7,c:colours[i%colours.length],life:1})}
 if(!idle)return;
 const x2=sky.getContext('2d');let last=performance.now();
 const step=now=>{if(calm)bits=[];const k=Math.min((now-last)/16.7,3);last=now;x2.setTransform(d,0,0,d,0,0);x2.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>b.life>0&&b.y<innerHeight+30);
  for(const b of bits){b.vy+=.34*k;b.vx*=.985;b.x+=b.vx*k;b.y+=b.vy*k;b.r+=b.s*k;b.life-=.011*k;
   x2.save();x2.translate(b.x,b.y);x2.rotate(b.r);x2.globalAlpha=Math.min(1,b.life*2.5);x2.fillStyle=b.c;x2.fillRect(-b.w/2,-b.h/2,b.w,b.h);x2.restore()}
  if(bits.length)requestAnimationFrame(step);else{sky.remove();sky=null}};
 requestAnimationFrame(step)}
const from=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};

/* first screen: the headline rises word by word, and the last word visits a few places before it settles */
const h1=one('.open h1,.top2 h1');
if(h1&&!calm){
 const words=h1.textContent.trim().split(/\s+/),home=!!h1.closest('.open');
 h1.setAttribute('aria-label',words.join(' '));h1.replaceChildren();
 words.forEach((w,i)=>{
  const o=make('span','w'),n=make('span','',w);o.setAttribute('aria-hidden','true');n.style.animationDelay=i*70+'ms';
  if(home&&i===words.length-1){
   o.classList.add('trip');const L=['Roma.','Napoli.','Venezia.',w];n.textContent='';
   [w,...L.slice(0,3)].forEach((t,k)=>n.append(make('i',k?'':'on',t)));
   L.forEach((_,k)=>setTimeout(()=>{if(calm&&k<3)return;const I=[...n.children],now=one('.on',n),nx=I[calm?0:(k+1)%4];if(now===nx)return;now.classList.remove('on');now.classList.add('off');nx.classList.remove('off');nx.classList.add('on');setTimeout(()=>now.classList.remove('off'),500)},1100+k*900))}
  o.append(n);h1.append(o,' ')})}

/* a speech bubble on the portrait: tap for the English, tap again for the next line */
const open=one('.open');
if(open){
 const L=[['Ciao! Come va?','Hi! How’s it going?'],['Quando parti?','When do you leave?'],['Che bello!','How lovely!'],['Andiamo!','Let’s go!']];
 let i=0,en=false;const b=make('button','talk');b.type='button';const t=make('b'),s=make('small');
 const draw=()=>{t.textContent=L[i][en?1:0];t.lang=en?'en':'it';s.textContent=en?'Tap for another':'Tap for the English';
  if(!calm)t.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:EASE})};
 b.append(t,s);draw();b.onclick=()=>{if(en)i=(i+1)%L.length;en=!en;draw();if(!calm)b.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:280})};
 one('.open>img').after(b)}

/* a thin flag under the menu shows how far down the page you are */
const nav=one('nav');
if(nav&&!calm){const p=make('i','way');p.setAttribute('aria-hidden','true');nav.append(p);let due=false;
 const set=()=>{due=false;const h=document.documentElement.scrollHeight-innerHeight;p.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'};
 addEventListener('scroll',()=>{if(!due){due=true;requestAnimationFrame(set)}},{passive:true});set()}

/* sections arrive as you reach them; anything already on screen stays put */
if(!calm&&'IntersectionObserver' in window){
 const pick=all('.band h2,.band>.wrap>.lead,.hd2 .lead,.scene,.qlink,.c,.offer,.one,.how .photo,.steps li,.places li,.tiles a,.goods article,.main>*,.guide>*,.list li,.chat li,.mix>div,.trio a,.lt>*,.letter,.words>div,.strip .wrap>*,.revs figure,.next>*,details,.cal,.ab>*')
  .filter(e=>!e.closest('#quiz,#result,#mail,.top2,.open')&&!(e.matches('.places li')&&e.parentNode.scrollWidth>e.parentNode.clientWidth+4)&&e.getBoundingClientRect().top>innerHeight*.92);
 const show=e=>{e.classList.add('in');const end=()=>{e.classList.remove('rv','in');e.style.removeProperty('--n')};setTimeout(end,1100+parseFloat(e.style.getPropertyValue('--n')||0)*90)};
 const io=new IntersectionObserver(es=>{let n=0;es.forEach(x=>{const past=x.boundingClientRect.top<0;if(!x.isIntersecting&&!past)return;
  io.unobserve(x.target);const slow=x.target.matches('.chat li');x.target.style.setProperty('--n',past?0:slow?n*4:Math.min(n,7));n++;show(x.target)})},{rootMargin:'0px 0px -8% 0px'});
 pick.forEach(e=>{e.classList.add('rv');io.observe(e)});
 addEventListener('beforeprint',()=>pick.forEach(e=>e.classList.remove('rv')))}

/* the departures board: time in Italy, and the place you point at */
const places=one('#places ul');
if(places){
 const P=[...places.children].map(li=>({li,name:one('span',li).textContent,it:one('b',li).textContent,en:one('i',li).textContent}));
 const N=Math.max(...P.map(p=>p.name.length)),AZ='ABCDEFGHILMNOPQRSTUVZ';
 const board=make('div','board'),row=(a,b,n,cls)=>{const d=make('div',cls),l=make('p','lab'),f=make('div','flaps');l.append(make('b','',a),' '+b);f.setAttribute('aria-hidden','true');
  for(let i=0;i<n;i++)f.append(make('span','',' '));d.append(l,f);return [d,[...f.children]]};
 const [r1,T]=row('Ora in Italia','time in Italy',5,'t'),[r2,D]=row('Destinazione','destination',N,'d');
 const said=make('div','said');said.setAttribute('aria-live','polite');
 const go=make('button','btn gold','Pick one for me'),visit=make('a','btn out'),acts=make('div','acts');go.type='button';acts.append(visit,go);board.append(r1,r2,said,acts);places.before(board);
 const flip=(cells,text)=>{let moved=false;[...text.padEnd(cells.length)].forEach((ch,i)=>{if(cells[i].textContent!==ch){cells[i].textContent=ch;moved=true}});
  if(moved&&!calm)cells[0].parentNode.animate([{transform:'translateY(5px)'},{transform:'none'}],{duration:380,easing:EASE})};
 const clock=()=>flip(T,new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Rome'}).format(new Date()));
 let at=-1;const pickOne=i=>{if(i===at)return;at=i;const p=P[i];visit.href=one('a',p.li).href;visit.textContent='Open '+p.name;flip(D,p.name.toUpperCase());const b=make('b','',p.it);b.lang='it';said.replaceChildren(b,make('span','',p.en));P.forEach((q,k)=>q.li.classList.toggle('on',k===i))};
 const start=()=>{clock();setInterval(clock,20000);if(at<0)pickOne(0)};visit.href=one('a',P[0].li).href;visit.textContent='Open '+P[0].name;
 if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();start()}},{threshold:.4});io.observe(board)}else start();
 let rest=0;go.onclick=()=>{const now=Date.now();if(now-rest<1000)return;rest=now;let i;do i=Math.floor(Math.random()*P.length);while(i===at);pickOne(i);const l=P[i].li;if(places.scrollWidth>places.clientWidth+4)places.scrollTo({left:l.offsetLeft-(places.clientWidth-l.clientWidth)/2,behavior:'auto'})};
 P.forEach((p,i)=>{if(fine)p.li.addEventListener('pointerenter',()=>{p.t=setTimeout(()=>pickOne(i),180)}),p.li.addEventListener('pointerleave',()=>clearTimeout(p.t))})}

/* conversations: new picture fades in, right answers celebrate, wrong ones shake (in the stylesheet) */
all('.scene').forEach(sc=>{
 const im=one('.pic img',sc),turn=one('.reply',sc),line=one('.bub b',sc);if(!im||!turn)return;
 if(!calm){
  const st=make('div','steam');st.setAttribute('aria-hidden','true');st.append(make('i'),make('i'),make('i'));im.after(st);
  /* keep the steam over the cup however the picture is cropped */
  const place=()=>{const key=(im.getAttribute('src').match(/(\w+)\.jpg/)||[])[1],a=ANSWER[key];st.hidden=!a||!im.naturalWidth;if(st.hidden)return;
   const W=im.clientWidth,H=im.clientHeight,k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,[ox,oy]=getComputedStyle(im).objectPosition.split(' ').map(v=>parseFloat(v)/100);
   st.style.left=(W-w)*ox+w*a[0]+'px';st.style.top=(H-h)*oy+h*a[1]+'px'};
  im.addEventListener('load',()=>{place();if(!calm)im.animate([{opacity:.2,transform:'scale(1.07)'},{opacity:1,transform:'none'}],{duration:800,easing:EASE})});
  if(im.complete)place();addEventListener('resize',place);
  new MutationObserver(()=>calm||line.parentNode.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:480,easing:EASE})).observe(line,{childList:true})}
 /* how far through the questions */
 const bar=make('i','far');bar.setAttribute('aria-hidden','true');sc.append(bar);
 const far=()=>{const m=(one('small',turn)?.textContent||'').match(/(\d+) of (\d+)/);bar.style.transform='scaleX('+(m?(m[1]-1)/m[2]:1)+')'};far();
 new MutationObserver(far).observe(turn,{childList:true});});
/* the buttons are replaced as soon as they are pressed, so remember where they were */
let spot=null;
addEventListener('click',e=>{const b=e.target.closest?.('.scene .opt');spot=b&&!b.disabled?[b,...from(b)]:null},true);
addEventListener('click',()=>{if(!spot)return;const [b,x,y]=spot;spot=null;const q=one('#quiz'),quiz=q&&q.contains(b);
 if(q&&q.hidden)return;if(b.classList.contains('no')||(quiz||b.isConnected)&&!b.classList.contains('yes'))return;
 const done=!quiz&&!!one('#turn h3');burst(x,y,done?70:22,done?FLAG:SITE,done?1.25:1)});

/* quiz result */
const res=one('#result');
if(res&&!calm)new MutationObserver(()=>{if(res.hidden)return;const n=parseInt(one('#rs').textContent);setTimeout(()=>burst(innerWidth/2,innerHeight*.45,n>=7?110:n>=4?50:24,FLAG,1.35),350)}).observe(res,{attributes:true,attributeFilter:['hidden']});

/* a sliding pill behind the chosen option */
all('.paths,.seg').forEach(g=>{
 const pill=make('i','pill');pill.setAttribute('aria-hidden','true');g.prepend(pill);g.classList.add('slide');
 const move=()=>{const b=one('[aria-pressed=true]',g);if(!b||!b.offsetWidth)return;pill.style.width=b.offsetWidth+'px';pill.style.height=b.offsetHeight+'px';pill.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`};
 move();new MutationObserver(move).observe(g,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
 if('ResizeObserver' in window)new ResizeObserver(move).observe(g)});

/* cards and book covers lean towards the pointer */
if(fine&&!calm)all('.c,.offer:not(.rplan),.places img,.tiles img,.trio img,.cv,.top2>img,.gc').forEach(e=>{
 const k=e.matches('.c,.offer,.gc')?4:7;
 e.classList.add('lean');
 e.addEventListener('pointermove',v=>{if(calm||e.closest('.rv'))return;const r=e.getBoundingClientRect(),x=(v.clientX-r.left)/r.width-.5,y=(v.clientY-r.top)/r.height-.5;e.style.transform=`perspective(900px) rotateX(${(-y*k).toFixed(2)}deg) rotateY(${(x*k).toFixed(2)}deg) translateY(-4px)`});
 e.addEventListener('pointerleave',()=>{e.style.transform=''})});

/* a picture you press grows into the top of the next page, in browsers that can do it */
const top2=one('.top2>img');
document.addEventListener('click',e=>{const im=e.target.closest?.('.tiles a,.trio a,.places li a')?.querySelector('img');if(!im||calm)return;if(top2)top2.style.viewTransitionName='none';im.style.viewTransitionName='picture'});
addEventListener('pageshow',e=>{if(e.persisted)all('[style*=view-transition-name]').forEach(x=>x.style.removeProperty('view-transition-name'))});

/* the menu closes when you choose a section on the same page; browsers without popovers get a simple version */
const menu=one('#menu');
if(menu){
 if(menu.hidePopover)menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.hidePopover()});
 else{all('[popovertarget=menu]').forEach(b=>b.addEventListener('click',()=>menu.classList.toggle('open')));menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.classList.remove('open')});addEventListener('keydown',e=>{if(e.key==='Escape')menu.classList.remove('open')})}}

/* anyone can stop the movement, and the choice is kept on this device */
const stops=all('.stopm'),label=()=>stops.forEach(b=>{b.textContent=calm?'Play animations':'Stop animations'});
stops.forEach(b=>{b.hidden=asked;b.addEventListener('click',()=>{calm=!calm;try{calm?localStorage.setItem(KEY,'off'):localStorage.removeItem(KEY)}catch{}
 document.documentElement.classList.toggle('still',calm);label();
 if(calm){document.documentElement.classList.remove('mo');all('.rv').forEach(e=>e.classList.remove('rv','in'));all('.lean').forEach(e=>{e.style.transform=''});document.getAnimations().forEach(a=>a.cancel())}else document.documentElement.classList.add('mo')})});label();
all('.yr').forEach(e=>{e.textContent=new Date().getFullYear()});

/* thank you for the gift */
if(location.pathname.includes('/gift/thanks'))setTimeout(()=>burst(innerWidth/2,innerHeight*.4,110,FLAG,1.35),500);
}
