/* Tucked items, margin links, napkin map, hostel wheel and slipcase.
   Loaded before the page-turn engine; reads its PAGES and controls at call time. */
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NARROW=matchMedia('(max-width: 640px)');
let insertEl=null,opener=null;

function goId(id){const i=PAGES.findIndex(p=>p.id===id);if(i>=0){closeInsert();goBook(i);}}
function dialog(){
  if(insertEl)return insertEl;
  insertEl=document.createElement('dialog');insertEl.id='insert';document.body.appendChild(insertEl);
  insertEl.addEventListener('click',e=>{
    if(e.target===insertEl||e.target.closest('[data-close]'))return closeInsert();
    const g=e.target.closest('[data-go]');if(g){e.preventDefault();goId(g.dataset.go);}
  });
  insertEl.addEventListener('keydown',e=>{if(/^Arrow/.test(e.key))e.stopPropagation();});
  insertEl.addEventListener('close',()=>{insertEl.querySelectorAll('audio').forEach(a=>a.pause());insertEl.innerHTML='';opener&&opener.isConnected&&opener.focus({preventScroll:true});});
  return insertEl;
}
function closeInsert(){insertEl&&insertEl.open&&insertEl.close();}
function show(html,label,extra){
  const d=dialog();d.setAttribute('aria-label',label);
  d.innerHTML='<div class="wrap">'+html+'<div class="bar">'+(extra||'')+'<button class="btn" data-close autofocus>Put it back</button></div></div>';
  if(!d.open)d.showModal();
  d.querySelector('.wrap').scrollTop=0;
  return d;
}
/* two-sided items share one flip button */
function twoSided(front,back,label){
  const d=show('<div data-f>'+front+'</div><div data-b hidden>'+back+'</div>',label,back?'<button class="btn" data-flip>Turn it over</button>':'');
  const f=d.querySelector('[data-flip]');
  if(f)f.onclick=()=>{d.querySelectorAll('[data-f],[data-b]').forEach(n=>n.hidden=!n.hidden);};
}
const mmss=t=>Math.floor(t/60)+":"+String(Math.round(t%60)).padStart(2,"0");
function players(tracks){return tracks.map(t=>"<div class=\"track\"><div class=\"tname\"><span>"+esc(t.title)+"</span><span>"+mmss(t.dur)+"</span></div><audio controls preload=\"metadata\" src=\""+esc(t.src)+"\"></audio><details><summary>Read the words</summary><p>"+esc(t.text)+"</p><small>Written by computer from the recording; small mistakes are possible.</small></details></div>").join("");}
function openVoice(page){const it=page.items.find(i=>i.type==="cassette");const who=page.read.name;
  const d=show("<div class=\"sheet tape\"><div class=\"deck\" aria-hidden=\"true\"><div class=\"label\">"+esc(who)+"<small>IT-BHU &#8217;81</small></div><div class=\"window\"><i></i><i></i></div></div>"+players(it.tracks)+"</div>","Voice notes from "+who);
  const box=d.querySelector(".deck");const all=[...d.querySelectorAll("audio")];
  all.forEach(a=>{a.onplay=()=>{all.forEach(o=>o!==a&&o.pause());box.classList.add("playing");};a.onpause=a.onended=()=>{if(all.every(o=>o.paused))box.classList.remove("playing");};});}
function openItem(it,page){
  const who=it.who||(page.read&&page.read.name)||'';
  if(it.type==='cassette'){openVoice(page);}
  else if(it.type==='photo'){
    twoSided('<figure class="print" style="margin:0 auto"><img src="'+esc(it.src)+'" alt="'+esc(it.label)+' from '+esc(who)+'"></figure>',
      it.back?'<div class="sheet pback">'+esc(it.back)+'</div>':'',it.label);
  }else if(it.type==='postcard'){
    twoSided('<div class="sheet post"><img src="'+esc(it.front)+'" alt="Postcard"></div>',
      '<div class="sheet postback"><div class="msg">'+esc(it.message)+'</div><div class="addr"><img class="stamp" src="sk/gate.jpg" alt=""><div class="postmark">VARANASI<br>FEB<br>2027</div><p>To: the Batch of ’81</p><p>IT-BHU, Varanasi</p><p>From: '+esc(who)+'</p></div></div>','Postcard from '+who);
  }else if(it.type==='letter'){
    show('<div class="sheet typed"><h3>'+esc(it.title||'Life since IT-BHU')+'</h3>'+esc(it.text)+'<div class="sign">'+esc(who)+'</div></div>',it.label);
  }else if(it.type==='clipping'){
    show('<div class="sheet news"><div class="mast">FROM THE BATCH</div><h3>Kashi Yatra, 1981</h3><div class="by">In the words of '+esc(it.who)+'</div>'+esc(it.text)+'</div>','Clipping','<button class="btn" data-go="'+esc(it.go)+'">Turn to his page</button>');
  }else if(it.type==='map'){openMap();}
  else if(it.type==='wheel'){openWheel();}
}
function openRead(page){
  const r=page.read;
  const sec=(h,t)=>t?'<h4>'+h+'</h4><p>'+esc(t)+'</p>':'';
  show('<div class="sheet reader"><h2>'+esc(r.name)+'</h2><p class="r">'+esc(r.role)+'</p><p class="m">'+esc(r.meta)+'</p>'+sec('A memory',r.memory)+sec('Life and work',r.life)+sec('To the batch',r.message)+(page.items&&page.items[0]&&page.items[0].type==='cassette'?'<h4>Voice notes</h4>'+players(page.items[0].tracks):'')+'</div>','Large text, '+r.name);
}
/* object first: the book arrives in its slipcase, once per visit */
function slipcase(then){
  let seen=false;try{seen=sessionStorage.getItem('slip');}catch(e){}
  if(seen||/[?&](p|nointro)\b/.test(location.search)){then();return;}
  const s=document.createElement('div');s.className='slip';s.setAttribute('role','dialog');s.setAttribute('aria-label','The sketchbook in its slipcase');
  s.innerHTML='<div class="case"><h2>IT-BHU ’81</h2><p>The Golden Reunion Sketchbook<br>Varanasi, February 2027</p><button>Slide out the book</button><div class="label">378.54<br>ITB<br>1981</div></div>';
  document.body.appendChild(s);
  const b=s.querySelector('button');b.focus({preventScroll:true});
  b.onclick=()=>{try{sessionStorage.setItem('slip','1');}catch(e){}s.classList.add('open');setTimeout(()=>{s.remove();then();},REDUCED?50:1000);};
}

/* ---------------------------------------------------------------- helpers */
const PHONE=matchMedia("(max-width: 640px) and (orientation: portrait)");
const LESS=matchMedia("(prefers-reduced-motion: reduce)");
function mk(tag,cls,html){const n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n;}
function seeded(s){return ()=>{s=(s*16807)%2147483647;return s/2147483647;};}
/* where a plate rectangle lands: the whole plate, or one half of it on phones */
const HALF={y:272,w:788,h:696,x:{top:92,bot:888}};
function placeRect(node,r,half){
  const f=half?{x:HALF.x[half],y:HALF.y,w:HALF.w,h:HALF.h}:{x:0,y:0,w:1760,h:1240};
  Object.assign(node.style,{left:(r.x-f.x)/f.w*100+'%',top:(r.y-f.y)/f.h*100+'%',width:r.w/f.w*100+'%',height:r.h/f.h*100+'%'});
}
/* which items fold out of the page edge, and which stay tucked */
const isFold=it=>it.type==='letter'||(it.type==='photo'&&it.label!=='Old photo');
const isTuck=it=>!isFold(it)&&it.type!=='flip'&&it.type!=='photo';
function hotspots(page,host,half){
  const inHalf=r=>!half||((r.x+r.w/2<881)===(half==='top'));
  (page.hots||[]).filter(inHalf).forEach(h=>{const b=mk('button','hot');b.type='button';b.setAttribute('aria-label',h.label);b.title=h.label;placeRect(b,h,half);
    b.onclick=e=>{e.stopPropagation();if(h.go==='voice'){opener=b;openVoice(page);}else goId(h.go);};host.appendChild(b);});
  (page.items||[]).filter(i=>i.type==='flip'&&i.back&&i.rect&&inHalf(i.rect)).forEach(it=>{
    const b=mk('button','fliphot','<i aria-hidden="true"></i>');b.type='button';b.setAttribute('aria-label','Turn over the photo'+(it.label?': '+it.label:''));b.title='Turn over';
    placeRect(b,it.rect,half);b.style.transform='rotate('+(it.rot||0)+'deg)';
    b.onclick=e=>{e.stopPropagation();liftPhoto(b,it,page,half);};host.appendChild(b);});
}

/* ------------------------------------------ a printed photo, turned over */
let lifted=null;
function liftPhoto(btn,it,page,half){
  if(lifted){const same=lifted.btn===btn;lifted.drop();if(same)return;}
  if(!half&&typeof setView==='function')setView(0,0,view.tz);
  const plate=btn.parentElement.getBoundingClientRect(),k=plate.width/(half?HALF.w:1760),r=it.rect,b=btn.getBoundingClientRect();
  const w=r.w*k,h=r.h*k,cx=b.left+b.width/2,cy=b.top+b.height/2;
  /* the print's own face, cut out of the plate, so it leaves the page exactly where it was */
  const card=mk('div','lift');Object.assign(card.style,{left:cx-w/2+scrollX+'px',top:cy-h/2+scrollY+'px',width:w+'px',height:h+'px'});
  const rot=it.rot||0,px=(r.x+r.w/2)*k,py=(r.y+r.h/2)*k;
  card.innerHTML='<div class="lift-in"><div class="lift-f"><div style="left:'+(w/2-px)+'px;top:'+(h/2-py)+'px;width:'+1760*k+'px;height:'+1240*k+'px;transform-origin:'+px+'px '+py+'px;transform:rotate('+-rot+'deg);background-image:url('+esc(page.url)+')"></div></div><button type="button" class="lift-b" aria-label="Turn the photo back"><span>'+esc(it.back)+'</span></button></div>';
  const inn=card.firstChild,back=card.querySelector('.lift-b');
  inn.style.transform='rotate('+rot+'deg)';
  document.body.appendChild(card);btn.classList.add('gone');
  /* the back is written at reading size, then the whole card is scaled */
  const goal=Math.min(330,innerWidth*.8),S=Math.max(1.05,Math.min(goal/w,(innerHeight-150)/h));
  const span=back.firstChild;let fs=27;do{span.style.fontSize=fs/S+'px';fs-=1;}while(fs>13&&span.offsetHeight>h*.86);
  const hw=w*S/2,hh=h*S/2;
  const tx=Math.max(hw+16,Math.min(innerWidth-hw-16,cx))-cx,ty=Math.max(hh+100,Math.min(innerHeight-hh-24,cy))-cy;
  void inn.offsetWidth;card.classList.add('up');
  inn.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+S+') rotate('+rot*.4+'deg) rotateY(180deg)';
  back.focus({preventScroll:true});
  const me=lifted={btn,drop(refocus){if(lifted===me)lifted=null;card.classList.remove('up');inn.style.transform='rotate('+rot+'deg)';
    setTimeout(()=>{card.remove();btn.classList.remove('gone');if(refocus&&btn.isConnected)btn.focus({preventScroll:true});},LESS.matches?0:620);}};
  card.onclick=()=>me.drop(true);
}
addEventListener('pointerdown',e=>{if(lifted&&!e.target.closest('.lift,.fliphot'))lifted.drop();},true);

/* ------------------------------------------ fold-outs hinged on the page */
let openFold=null;
const lead=(it,who)=>it.type==='letter'?(it.title||'Life since IT-BHU'):(it.label==='Photo'?'From the album':it.label);
function foldInner(it,who){
  return it.type==='letter'
    ?'<div class="fl-text"><h3>'+esc(lead(it))+'</h3><p>'+esc(it.text)+'</p><div class="fl-sign">'+esc(who)+'</div></div>'
    :'<figure class="fl-photo"><div><img src="'+esc(it.src)+'" alt="'+esc(it.label)+' photo from '+esc(who)+'"></div><figcaption>'+esc(it.back||lead(it))+'</figcaption></figure>';
}
function fitText(box,h,max){
  const t=box.querySelector('.fl-text');if(!t)return;
  let f=max||21;do{t.style.fontSize=f+'px';f-=.5;}while(f>11.5&&t.scrollHeight>h);
}
/* each fold-out gets a coloured index tab that says what it does, with a preview peeking out */
const ICON={letter:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5h18v11H3z M3 7l9 7 9-7"/></svg>',
  photo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.6"/></svg>'};
function foldKind(it){
  if(it.type==='photo')return{k:'photo',verb:it.label==='Photo'?'See photo':'See milestone',icon:ICON.photo,peek:'<img src="'+esc(it.src)+'" alt="">'};
  const note=it.label==='Note';return{k:note?'note':'letter',verb:note?'Read note':'Read letter',icon:ICON.letter,peek:''};
}
const learned=()=>{try{return localStorage.getItem('foldSeen')==='1';}catch(e){return false;}};
function learn(){try{localStorage.setItem('foldSeen','1');}catch(e){}document.documentElement.classList.add('knows-folds');}
if(learned())document.documentElement.classList.add('knows-folds');
function buildFold(it,page,side,order){
  const who=it.who||(page.read&&page.read.name)||page.title,two=it.type==='letter',id='fold'+side+order;
  const f=mk('div','fold '+side+(two?' two':' one'));f.style.setProperty('--at',(24.5+order*25)+'%');
  const kd=foldKind(it);
  const tab=mk('button','fold-tab k-'+kd.k,'<i class="pk" aria-hidden="true">'+kd.peek+'</i><b class="face">'+kd.icon+'<span>'+kd.verb+'</span></b>');tab.type='button';tab.dataset.verb=kd.verb;tab.title=kd.verb;tab.setAttribute('aria-expanded','false');tab.setAttribute('aria-controls',id);
  const inner=foldInner(it,who);
  /* a letter folds in two, so each half shows its part of the same sheet */
  const near=side==='right'?'':' far',far=side==='right'?' far':'';
  const sheet=mk('div','fold-sheet',two
    ?'<div class="pane a"><div class="ff"><div class="ink'+near+'">'+inner+'</div></div><div class="fb"></div><div class="pane b"><div class="ff"><div class="ink'+far+'" aria-hidden="true">'+inner+'</div></div><div class="fb"><span>'+esc(it.label)+'<br>'+esc(who)+'</span></div></div><i class="tape t1"></i><i class="tape t2"></i></div>'
    :'<div class="pane a"><div class="ff"><div class="ink">'+inner+'</div></div><div class="fb"></div><i class="tape t1"></i><i class="tape t2"></i></div>');
  sheet.id=id;f.append(tab,sheet);
  const toggle=()=>openFold&&openFold.el===f?foldBack():unfold(f,side,tab);
  tab.onclick=e=>{e.stopPropagation();hideHint();toggle();};
  sheet.onclick=e=>{e.stopPropagation();if(openFold&&openFold.el===f)foldBack();};
  return f;
}
function unfold(f,side,tab){
  if(openFold)foldBack();
  const bw=book.clientWidth,ph=book.clientHeight*.555;
  let w=Math.round(Math.max(ph<330?400:300,Math.min(430,bw*.36)));
  /* nudge the book along the desk without losing its far edge; if the sheet still does not fit, let it lie over the page.
     The extra 50px is the tab, which rides on the sheet's outer edge as the close handle. */
  const r=sb3d.getBoundingClientRect(),cur=parseFloat(sb3d.style.getPropertyValue('--shift'))||0,base=r.left-cur;
  const z=view.tz,mid=base+bw/2,half=bw*.447*z,W=document.documentElement.clientWidth,keep=52;
  const slack=Math.max(0,side==='right'?mid-half-keep:W-keep-(mid+half));
  const space=(side==='right'?W-12-(mid+half):mid-half-12)+slack;
  w=Math.round(Math.min(w,Math.max(Math.min(w,320),space/z-50)));
  f.style.setProperty('--fw',w+'px');
  f.querySelectorAll('.ink').forEach(n=>fitText(n,ph-4));
  const want=side==='right'?W-12-(mid+half+(w+50)*z):12-(mid-half-(w+50)*z);
  const s=side==='right'?Math.max(-slack,Math.min(0,want)):Math.min(slack,Math.max(0,want));
  const over=Math.round(Math.max(0,side==='right'?s-want:want-s)/z);
  f.style.marginLeft=over?(side==='right'?-over:over)+'px':'';
  sb3d.style.setProperty('--shift',Math.round(s)+'px');
  document.getElementById('sbWrap').classList.add('unfolded');
  void f.offsetWidth;f.classList.add('open');tab.setAttribute('aria-expanded','true');tab.querySelector('span').textContent='Close';tab.title='Close';learn();
  openFold={el:f,tab};
}
function foldBack(fast){
  const o=openFold;if(!o)return;openFold=null;
  o.el.classList.toggle('fast',!!fast);o.el.classList.remove('open');o.el.style.marginLeft='';
  o.tab.setAttribute('aria-expanded','false');o.tab.querySelector('span').textContent=o.tab.dataset.verb;o.tab.title=o.tab.dataset.verb;
  sb3d.style.setProperty('--shift','0px');document.getElementById('sbWrap').classList.remove('unfolded');
}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(lifted)lifted.drop(true);else if(openFold){const t=openFold.tab;foldBack();t.focus({preventScroll:true});}});
addEventListener('resize',()=>foldBack(true));

/* ------------------------------------------------------- the code wheel */
function wheelOrder(){
  const last=n=>/scholar|ascott/i.test(n)?1:0;
  return Object.entries(WHEEL).map(([n,l])=>[n,[...l].sort((a,b)=>a.name.localeCompare(b.name))]).sort((a,b)=>last(a[0])-last(b[0])||a[0].localeCompare(b[0]));
}
function openWheel(){
  const H=wheelOrder(),n=H.length,S=360/n,rad=Math.PI/180;
  const at=(deg,r)=>(200+r*Math.sin(deg*rad)).toFixed(2)+' '+(200-r*Math.cos(deg*rad)).toFixed(2);
  const arc=(2*Math.PI*171*S/360)-14;
  const ring=H.map(([h,l],i)=>{const m=i*S,a=m-S/2,b=m+S/2,size=Math.min(17,arc/(h.length*.47));
    return '<path d="M'+at(a,192)+'A192 192 0 0 1 '+at(b,192)+'L'+at(b,152)+'A152 152 0 0 0 '+at(a,152)+'Z" fill="'+(i%2?'#dcc394':'#ead9b3')+'"/><path d="M'+at(a,192)+'L'+at(a,60)+'" stroke="#8d6a3c" stroke-width=".9"/>'+
      '<path id="wa'+i+'" d="M'+at(a,166)+'A166 166 0 0 1 '+at(b,166)+'" fill="none"/><text font-size="'+size.toFixed(1)+'" text-anchor="middle"><textPath href="#wa'+i+'" startOffset="50%">'+esc(h)+'</textPath></text>'+
      '<text class="cnt" x="200" y="108" text-anchor="middle" transform="rotate('+m+' 200 200)">'+l.length+'</text>'+
      '<circle cx="200" cy="13" r="1.6" fill="#6b4a26" transform="rotate('+(m+S/2)+' 200 200)"/>';}).join('');
  /* the cover card has a real hole in it: the numbers live on the disc below */
  const win='M176 82Q200 78 224 82L219 116Q200 113 181 116Z';
  const d=show('<div class="wheelbox"><h3>Which hostel was yours?</h3><div class="cw" role="slider" tabindex="0" aria-label="Hostel wheel. Use the arrow keys to turn it" aria-valuemin="1" aria-valuemax="'+n+'" aria-valuenow="1"><div class="cw-back"></div>'+
    '<svg class="cw-disc" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="196" fill="#c9a86f"/>'+ring+'<circle cx="200" cy="200" r="194" fill="none" stroke="#8d6a3c" stroke-width="1.5"/></svg>'+
    '<svg class="cw-cover" viewBox="0 0 400 400" aria-hidden="true"><path fill-rule="evenodd" fill="#f3ead5" d="M200 53A147 147 0 1 1 199.9 53Z'+win+'"/><g fill="none" stroke="#9c7a4a"><circle cx="200" cy="200" r="141" stroke-width="1"/><circle cx="200" cy="200" r="137" stroke-width=".5"/><path d="'+win+'" stroke="#5d4222" stroke-width="1.4"/></g>'+
    '<path class="pawl" d="M200 38L209 58H191Z" fill="#9b2f22"/><text x="200" y="138" text-anchor="middle" class="cv1" id="cwWord">friends</text><text x="200" y="262" text-anchor="middle" class="cv2">IT-BHU HOSTELS</text><text x="200" y="284" text-anchor="middle" class="cv3">1976 to 1981</text></svg><div class="cw-rivet"></div></div>'+
    '<p class="cw-name" id="cwName" aria-live="polite"></p><div class="faces" id="wheelF"></div></div>','Hostel wheel');
  const w=d.querySelector('.cw'),disc=d.querySelector('.cw-disc'),pawl=d.querySelector('.pawl');
  let raw=0,sel=-1,vel=0,raf=0,grab=null,notch=0;
  const draw=()=>{ /* the pull of each notch is felt as a slight drag around it */
    const shown=raw-S*.11*Math.sin(2*Math.PI*raw/S);disc.style.transform='rotate('+shown.toFixed(3)+'deg)';
    const k=Math.round(raw/S);if(k!==notch){notch=k;if(!LESS.matches&&pawl.animate)pawl.animate([{transform:'rotate(0)'},{transform:'rotate('+(vel<0?-9:9)+'deg)'},{transform:'rotate(0)'}],{duration:130});}
  };
  const pick=()=>{const i=((-Math.round(raw/S))%n+n)%n;if(i===sel)return;sel=i;const [h,l]=H[i],c=l.length+(l.length===1?' friend':' friends');
    d.querySelector('#cwWord').textContent=l.length===1?'friend':'friends';d.querySelector('#cwName').innerHTML='<b>'+esc(h)+'</b> '+c;
    w.setAttribute('aria-valuenow',i+1);w.setAttribute('aria-valuetext',h+', '+c);
    d.querySelector('#wheelF').innerHTML=l.map(p=>'<button type="button" data-go="'+esc(p.id)+'">'+(p.photo?'<img src="'+esc(p.photo)+'" alt="" loading="lazy">':'<i aria-hidden="true">'+esc(p.name[0])+'</i>')+esc(p.name)+'</button>').join('');};
  const settle=to=>{cancelAnimationFrame(raf);if(LESS.matches){raw=to;draw();pick();return;}let t0=performance.now();
    const go=t=>{const dt=Math.min(.032,(t-t0)/1000);t0=t;vel+=((to-raw)*90-vel*15)*dt;raw+=vel*dt;
      if(Math.abs(to-raw)<.04&&Math.abs(vel)<1){raw=to;vel=0;draw();pick();return;}draw();raf=requestAnimationFrame(go);};raf=requestAnimationFrame(go);};
  const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)/rad;};
  const wrapA=a=>((a+540)%360)-180;
  w.onpointerdown=e=>{cancelAnimationFrame(raf);w.setPointerCapture(e.pointerId);grab={a:ang(e),t:performance.now(),sum:0,start:ang(e)};vel=0;w.classList.add('held');};
  w.onpointermove=e=>{if(!grab)return;const a=ang(e),da=wrapA(a-grab.a),t=performance.now(),dt=Math.max(.004,(t-grab.t)/1000);
    raw+=da;grab.sum+=Math.abs(da);vel=vel*.7+(da/dt)*.3;grab.a=a;grab.t=t;draw();};
  const let_go=e=>{if(!grab)return;const g=grab;grab=null;w.classList.remove('held');
    if(g.sum<3&&e.type==='pointerup'){vel=0;settle(Math.round((raw-wrapA(g.start+90))/S)*S);return;}
    if(performance.now()-g.t>90)vel=0;vel=Math.max(-900,Math.min(900,vel));settle(Math.round((raw+vel*.28)/S)*S);};
  w.onpointerup=let_go;w.onpointercancel=let_go;
  w.onkeydown=e=>{const s={ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,ArrowUp:1}[e.key];if(!s)return;e.preventDefault();settle((Math.round(raw/S)+s)*S);};
  draw();pick();w.focus({preventScroll:true});
}

/* ------------------------------------------------------- the napkin map */
if(!window.MAPDATA){const s=document.createElement('script');s.src='mapdata.js';s.onload=()=>{if(typeof PAGES!=='undefined'&&typeof idx!=='undefined')decorate();};document.head.appendChild(s);}
function mapFrame(M,W,pad){
  const b=M.bounds,c=Math.cos((b.minLat+b.maxLat)/2*Math.PI/180),k=(W-2*pad)/((b.maxLon-b.minLon)*c);
  return {k,H:(b.maxLat-b.minLat)*k+2*pad,xy:(la,lo)=>[pad+(lo-b.minLon)*c*k,pad+(b.maxLat-la)*k]};
}
/* a pen line: resampled, with a small steady wobble that never changes */
function penLine(pts,seed,amp,close){
  const R=seeded(seed),q=[];if(close)pts=pts.concat([pts[0]]);
  pts.forEach((p,i)=>{if(!i){q.push(p);return;}const a=pts[i-1],L=Math.hypot(p[0]-a[0],p[1]-a[1]),m=Math.max(1,Math.round(L/16));for(let j=1;j<=m;j++)q.push([a[0]+(p[0]-a[0])*j/m+(R()-.5)*amp*2,a[1]+(p[1]-a[1])*j/m+(R()-.5)*amp*2]);});
  let s='M'+q[0].map(v=>v.toFixed(1));for(let i=1;i<q.length-1;i++)s+='Q'+q[i].map(v=>v.toFixed(1))+' '+((q[i][0]+q[i+1][0])/2).toFixed(1)+','+((q[i][1]+q[i+1][1])/2).toFixed(1);
  return s+'L'+q[q.length-1].map(v=>v.toFixed(1));
}
function tornEdge(){const R=seeded(81),p=[],n=46,j=()=>(R()*3).toFixed(1)+'px',f=i=>(i/n*100).toFixed(2)+'%',g=()=>'calc(100% - '+j()+')';
  for(let i=0;i<=n;i++)p.push(f(i)+' '+j());for(let i=1;i<=n;i++)p.push(g()+' '+f(i));for(let i=n-1;i>=0;i--)p.push(f(i)+' '+g());for(let i=n-1;i>0;i--)p.push(j()+' '+f(i));return 'polygon('+p.join(',')+')';}
function openMap(){
  const M=window.MAPDATA;
  if(!M||!M.bounds||!(M.places||[]).length){
    const l=PAGES.filter(p=>p.group==='plates'&&p.id!=='endpaper');
    show('<div class="napwrap"><div class="napkin" style="clip-path:'+tornEdge()+'"><h3 class="nap-h">Places in this book</h3><ol class="nap-list">'+l.map((p,i)=>'<li><button type="button" data-go="'+esc(p.id)+'"><b>'+(i+1)+'</b><span>'+esc(p.title)+'</span></button></li>').join('')+'</ol></div></div>','Napkin map');return;}
  const near=p=>p.lat<=CB.maxLat&&p.lat>=CB.minLat&&p.lon<=CB.maxLon&&p.lon>=CB.minLon;
  /* two sketches on one napkin: the campus is too crowded at city scale */
  const CB={minLat:25.2552,maxLat:25.2836,minLon:82.9797,maxLon:83.0072};
  const nums=M.places.map((p,i)=>({p,i})),inC=nums.filter(q=>near(q.p)&&q.p.kind!=='far'),inT=nums.filter(q=>!inC.includes(q)||q.p.kind==='gate');
  const split=inC.length>3&&inT.length>1;
  const legend=(list,skip)=>'<ol class="nap-list">'+list.filter(q=>!skip||!inC.includes(q)).map(({p,i})=>{const g=p.id&&PAGES.some(q=>q.id===p.id),note=[p.note,p.approx?'about here':''].filter(Boolean).join(', ');
    const s='<b class="k-'+esc(p.kind)+'">'+(i+1)+'</b><span>'+esc(p.name)+(note?'<small>'+esc(note)+'</small>':'')+'</span>';return '<li>'+(g?'<button type="button" data-go="'+esc(p.id)+'">'+s+'</button>':'<div>'+s+'</div>')+'</li>';}).join('')+'</ol>';
  const fig=(t,b,list,box,skip)=>'<section class="nap-fig" style="--ar:'+(600/mapFrame({bounds:b},600,10).H).toFixed(4)+'"><h3 class="nap-h">'+t+'</h3>'+mapPanel(M,b,list,box,t)+legend(list,skip)+'</section>';
  show('<div class="napwrap"><div class="napkin" style="clip-path:'+tornEdge()+'"><div class="nap-figs">'+(split?fig('The campus and Lanka',CB,inC,null)+fig('Lanka to the ghats',M.bounds,inT,CB,true):fig('The campus and the river',M.bounds,nums,null))+'</div><p class="nap-foot">North is up and the scale is true. Tap an underlined place to turn to its page.<br>Map data © OpenStreetMap contributors</p></div></div>','Napkin map');
}
const insidePoly=(x,y,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
function mapPanel(M,b,list,box,title){
  const W=600,F=mapFrame({bounds:b},W,10),H=F.H,xy=p=>F.xy(p[0],p[1]);
  const seen=innerWidth<800?Math.min(640,innerWidth-60):Math.min(460,innerHeight*.62*W/H),k=Math.max(1,Math.min(1.7,W/seen)),PR=11.5*Math.min(k,1.5);
  const inB=p=>p.lat>=b.minLat&&p.lat<=b.maxLat&&p.lon>=b.minLon&&p.lon<=b.maxLon;
  const pins=list.map(({p,i})=>{let [x,y]=F.xy(p.lat,p.lon);const off=!inB(p);
    if(off){const cx=W/2,cy=H/2,m=34,t=Math.min(1,...[(x-cx)&&((x>cx?W-m:m)-cx)/(x-cx),(y-cy)&&((y>cy?H-m:m)-cy)/(y-cy)].filter(v=>v>0)),dir=Math.atan2(y-cy,x-cx);x=cx+(x-cx)*t;y=cy+(y-cy)*t;return {p,i,off,dir,x0:x,y0:y,x,y};}
    return {p,i,off,x0:x,y0:y,x,y};});
  /* north arrow and scale take whichever corner is emptiest */
  const all=[].concat(M.river||[],...(M.roads||[]).map(r=>r.pts)).map(xy).concat(pins.flatMap(p=>[[p.x,p.y],[p.x,p.y]]));
  const free=(x,y)=>Math.min(...all.map(p=>Math.hypot(p[0]-x,p[1]-y)).concat([999]));
  const nx=free(34,46)>=free(W-34,46)?34:W-34,left=free(90,H-30)>=free(W-90,H-30);
  /* pins that crowd each other are pushed apart and keep a line to the true spot */
  const need=PR*2+4,R=seeded(7),keep=[[nx,44,28*k],[left?84:W-84,H-24,30*k]];
  for(let it=0;it<700;it++){let hit=false;
    for(let i=0;i<pins.length;i++){const p=pins[i];
      for(let j=i+1;j<pins.length;j++){const q=pins[j];let dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<need-.1){if(L<.5){dx=R()-.5;dy=R()-.5;L=Math.hypot(dx,dy);}const m=(need-L)/2+.1;p.x-=dx/L*m;p.y-=dy/L*m;q.x+=dx/L*m;q.y+=dy/L*m;hit=true;}}
      for(const [kx,ky,kr] of keep){const dx=p.x-kx,dy=p.y-ky,L=Math.hypot(dx,dy)||1,n=kr+PR;if(L<n-.1){p.x+=dx/L*(n-L);p.y+=dy/L*(n-L);hit=true;}}
      p.x=Math.max(PR+6,Math.min(W-PR-6,p.x));p.y=Math.max(PR+6,Math.min(H-PR-6,p.y));}
    if(!hit)break;}
  const sz=15*k,boxes=pins.map(p=>[p.x-PR,p.y-PR,p.x+PR,p.y+PR]).concat([[nx-30*k,0,nx+30*k,62+30*k],left?[8,H-62*k,200,H]:[W-200,H-62*k,W,H]]);
  const word=(text,size,cls,cands)=>{const w=text.length*size*.43;let best=null;
    for(const [x,y,an,score] of cands){const r=an*Math.PI/180,hw=(Math.abs(Math.cos(r))*w+Math.abs(Math.sin(r))*size)/2,hh=(Math.abs(Math.sin(r))*w+Math.abs(Math.cos(r))*size)/2,bx=[x-hw,y-hh,x+hw,y+hh];
      if(bx[0]<6||bx[1]<6||bx[2]>W-6||bx[3]>H-6||boxes.some(o=>o[0]<bx[2]&&o[2]>bx[0]&&o[1]<bx[3]&&o[3]>bx[1]))continue;if(!best||score>best.score)best={x,y,an,score,bx};}
    if(!best)return '';boxes.push(best.bx);return '<text class="'+cls+'" font-size="'+size.toFixed(1)+'" text-anchor="middle" transform="translate('+best.x.toFixed(1)+' '+best.y.toFixed(1)+') rotate('+best.an.toFixed(1)+')" dy="'+(size*.3).toFixed(1)+'">'+esc(text)+'</text>';};
  const onLine=segs=>segs.flatMap(p=>p.slice(1).flatMap((c,i)=>{const a=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]);let an=Math.atan2(c[1]-a[1],c[0]-a[0])*180/Math.PI;if(an>90)an-=180;if(an<-90)an+=180;return [.5,.25,.75].map(t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,an,L]);}));
  let ink='',words='';
  const riv=(M.river||[]).map(xy);
  if((M.campus||[]).length>2)ink+='<path d="'+penLine(M.campus.map(xy),5,.8,true)+'" fill="rgba(140,150,95,.15)" stroke="#5d6338" stroke-width="1.7" stroke-dasharray="7 6"/>';
  if(riv.length>2){ink+=M.riverIsPolygon?'<path d="'+penLine(riv,3,1,true)+'Z" fill="#dfe6e3" stroke="#2f4a63" stroke-width="1.8"/>':'<path d="'+penLine(riv,3,1)+'" fill="none" stroke="#dfe6e3" stroke-width="34"/>';
    if(M.riverIsPolygon){const g=[];let s='';for(let y=20;y<H;y+=26)for(let x=14;x<W;x+=30){const X=x+(R()-.5)*14,Y=y+(R()-.5)*8;if([[0,0],[-14,0],[16,0],[0,-10],[0,10]].every(o=>insidePoly(X+o[0],Y+o[1],riv))){if(R()<.45)s+='M'+(X-7).toFixed(1)+' '+Y.toFixed(1)+'q4-3 7 0t7 0';
        const d=Math.min(...riv.map((a,i)=>{const c=riv[(i+1)%riv.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,t=Math.max(0,Math.min(1,((X-a[0])*(c[0]-a[0])+(Y-a[1])*(c[1]-a[1]))/(l*l)));return Math.hypot(X-a[0]-t*(c[0]-a[0]),Y-a[1]-t*(c[1]-a[1]));}));[0,-78,78].forEach(an=>g.push([X,Y,an,d+(an?0:6)]));}}
      ink+='<path d="'+s+'" fill="none" stroke="#7f9db0" stroke-width="1"/>';words+=word('Ganga',25*Math.min(k,1.3),'rv',g.filter(q=>q[3]>16));}}
  (M.roads||[]).forEach((r,i)=>{const p=r.pts.map(xy);if(p.length<2)return;ink+='<path d="'+penLine(p,31+i,.7)+'" fill="none" stroke="#3d332a" stroke-linecap="round" stroke-width="'+(r.major?2.6:box?.8:1.3)+'"'+(r.major?'':' opacity=".72"')+'/>';});
  if(box){const a=F.xy(box.maxLat,box.minLon),z=F.xy(box.minLat,box.maxLon),q=[[a[0],a[1]],[z[0],a[1]],[z[0],z[1]],[a[0],z[1]]];ink+='<path d="'+penLine(q,11,.9,true)+'" fill="none" stroke="#9b2f22" stroke-width="1.6"/>';
    words+=word('see the campus sketch',17*k,'bx',[[(a[0]+z[0])/2,(a[1]+z[1])/2,0,2],[(a[0]+z[0])/2,a[1]+(z[1]-a[1])*.3,0,1],[(a[0]+z[0])/2,a[1]+(z[1]-a[1])*.75,0,1]]);}
  else if((M.campus||[]).length){const q=[],cp=M.campus.map(xy),hw=21*k*2.4;for(let y=40;y<H;y+=16)for(let x=90;x<W-60;x+=20)if([[-hw,-14],[hw,-14],[-hw,14],[hw,14]].every(o=>insidePoly(x+o[0],y+o[1],cp)))q.push([x,y,0,Math.min(...pins.map(p=>Math.hypot(p.x-x,p.y-y)))]);words+=word('BHU campus',21*k,'cp',q);}
  const named={};(M.roads||[]).forEach(r=>{const n=(r.name||'').trim();if(!n||/,|^(semi|radial|iit|panch|karaundi|lanka gate)/i.test(n))return;(named[n]=named[n]||[]).push(r.pts.map(xy));});
  Object.entries(named).slice(0,9).forEach(([n,s])=>{words+=word(n.replace('Pandit Manmohan ','').replace('Road','Rd'),sz,'rd',onLine(s));});
  const dots=pins.map(p=>{const moved=Math.hypot(p.x-p.x0,p.y-p.y0)>PR*.5&&!p.off,g=p.p.id&&PAGES.some(q=>q.id===p.p.id);let s='';
    if(moved)s+='<path d="M'+p.x0.toFixed(1)+' '+p.y0.toFixed(1)+'L'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'" stroke="#9b2f22" stroke-width="1.3"/><circle class="spot" cx="'+p.x0.toFixed(1)+'" cy="'+p.y0.toFixed(1)+'" r="2.8"/>';
    if(p.off)s+='<path transform="translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+(p.dir*180/Math.PI).toFixed(1)+')" d="M'+(PR+2)+' -6L'+(PR+12)+' 0L'+(PR+2)+' 6" fill="none" stroke="#3d332a" stroke-width="2"/>';
    return [s,'<g class="pin k-'+esc(p.p.kind)+'"'+(g?' data-go="'+esc(p.p.id)+'" style="cursor:pointer"':'')+'><circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+PR+'"'+(p.p.approx?' stroke-dasharray="4 3"':'')+'/><text x="'+p.x.toFixed(1)+'" y="'+(p.y+PR*.4).toFixed(1)+'" text-anchor="middle" font-size="'+(PR*1.2).toFixed(1)+'">'+(p.i+1)+'</text><title>'+esc(p.p.name)+'</title></g>'];});
  /* scale bar measured from the same projection */
  const perKm=F.k*180/Math.PI/6371,step=[.1,.25,.5,1,2,5].filter(v=>v*perKm<=170).pop()||.1,sw=step*perKm,sy=H-14,sx=left?14:W-14-sw;
  const scale='<path d="M'+sx.toFixed(1)+' '+(sy-7)+'v7h'+sw.toFixed(1)+'v-7M'+(sx+sw/2).toFixed(1)+' '+(sy-4)+'v4" fill="none" stroke="#3d332a" stroke-width="1.7"/><text class="rd" x="'+(sx+sw/2).toFixed(1)+'" y="'+(sy-12)+'" text-anchor="middle" font-size="'+sz+'">'+(step<1?step*1000+' m':step+' km')+'</text>';
  const north='<g transform="translate('+nx+' 50)" fill="none" stroke="#3d332a" stroke-width="1.8" stroke-linecap="round"><path d="M0 30C1 12-1-6 0-22M-8-10C-5-14-2-18 0-24C2-18 5-14 8-10"/><text class="rd" x="0" y="-28" text-anchor="middle" font-size="19">N</text></g>';
  return '<svg viewBox="0 0 '+W+' '+H.toFixed(0)+'" role="img" aria-label="'+title+', hand drawn map. North is up. The numbered places are listed below.">'+ink+words+dots.map(d=>d[0]).join('')+scale+north+dots.map(d=>d[1]).join('')+'</svg>';
}
function mapThumb(){
  const M=window.MAPDATA;if(!M||!M.bounds)return '';
  const F=mapFrame(M,100,6),l=(p,i)=>penLine(p.map(q=>F.xy(q[0],q[1])),i+3,.6);
  return '<svg viewBox="0 0 100 '+F.H.toFixed(0)+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none">'+((M.river||[]).length>1?'<path d="'+l(M.river,1)+'" '+(M.riverIsPolygon?'fill="#a9bfca"':'stroke="#8ba5b4" stroke-width="6"')+'/>':'')+(M.roads||[]).filter(r=>r.pts.length>1).map((r,i)=>'<path d="'+l(r.pts,i)+'" stroke="#3d332a" stroke-width="'+(r.major?1.1:.5)+'"/>').join('')+(M.places||[]).filter(p=>p.kind==='ghat'||p.kind==='gate').map(p=>{const q=F.xy(p.lat,p.lon);return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="2.4" fill="#9b2f22"/>';}).join('')+'</svg>';
}

/* ------------------------------------- called by the engine on repaint */
let drawnIdx=-1;
function decorate(){
  if(lifted)lifted.drop();
  const phone=PHONE.matches;document.getElementById('sbWrap').classList.toggle('vertical',phone);
  const busy=typeof turn==='undefined'||turn||introOn;
  /* a sheet that is still out folds itself away as the page lifts */
  const leaving=openFold&&!phone?openFold.el.parentElement:null;foldBack(true);
  document.querySelectorAll('.tray').forEach(n=>{if(n!==leaving)n.remove();});
  if(leaving){leaving.querySelectorAll('.tuck,.ribbon,.fold:not(.fast)').forEach(n=>n.remove());leaving.inert=true;setTimeout(()=>leaving.remove(),330);}
  if(phone){vRender();if(typeof turn!=='undefined'&&turn)return;}
  if(busy)return;
  if(typeof layout==='function'&&!phone)layout();
  const page=PAGES[idx],full=document.querySelector('.sb-full');
  if(!phone&&full)hotspots(page,full,'');
  const items=page.items||[];
  const tray=mk('div','tray'+(phone?' row':NARROW.matches?' row':''));
  if(drawnIdx!==idx)tray.classList.add('fresh');drawnIdx=idx;
  const slots=['up p1','up p2','down p3','down p4','up p5'];
  items.filter(isTuck).slice(0,5).forEach((it,k)=>{const b=mk('button','tuck '+slots[k]);b.type='button';b.setAttribute('aria-label','Pull out: '+it.label);
    const bg=it.src||it.front;
    b.innerHTML='<span class="tface '+it.type+'"'+(bg?' style="background-image:url(\''+esc(bg)+'\')"':'')+'>'+(it.type==='cassette'?'<b></b><i></i><i></i>':it.type==='map'?mapThumb():it.type==='wheel'?'<b></b>':it.type==='clipping'?'KASHI YATRA<br>1981':'')+'</span><span class="tag">'+esc(it.label)+'</span>';
    b.onclick=()=>{opener=b;hideHint();openItem(it,page);};tray.appendChild(b);});
  if(page.read){const r=mk('button','ribbon','Read large');r.type='button';r.onclick=()=>{opener=r;openRead(page);};tray.appendChild(r);}
  if(!phone){const n={left:0,right:0};items.filter(isFold).forEach(it=>{const s=it.type==='photo'&&!n.left?'left':'right';tray.appendChild(buildFold(it,page,s,n[s]++));});}
  if(!tray.children.length)return;
  if(phone)document.getElementById('sbCaptions').after(tray);else if(NARROW.matches){document.getElementById('sbTilt').appendChild(tray);tray.classList.remove('row');}else document.getElementById('sbTilt').appendChild(tray);
}
NARROW.addEventListener('change',()=>decorate());

/* ---------------------- phones held upright: a book bound along the top */
let vb=null,vShown=-1,vTurn=null;
/* food spreads have one shop per page, so they split like the batchmate pages */
const SPLIT=['assi','mess','lassi','paan-chat','chachi-ram'];
const vArt=i=>PAGES[i].group==='plates'&&PAGES[i].id!=='endpaper'&&!SPLIT.includes(PAGES[i].id);
/* one page of the book. Paintings run across both pages of the plate, so
   the painting is kept whole on the upper page with its words below. */
function vPage(i,half,live){
  const p=PAGES[i],n=mk('div','vp h-'+half);
  if(vArt(i)){n.classList.add('art');
    if(half==='top')n.innerHTML='<div class="vart" style="background-image:url('+esc(p.url)+')"></div>';
    else{n.innerHTML='<h3>'+esc(p.title)+'</h3><p>'+esc(p.place)+'</p><div class="vquote" style="background-image:url('+esc(p.url)+')"></div>';
      if(live)(p.hots||[]).forEach(h=>{const b=mk('button','hot');b.type='button';b.setAttribute('aria-label',h.label);b.onclick=()=>goId(h.go);n.querySelector('.vquote').appendChild(b);});}
  }else{const g=mk('div','vplate');g.style.backgroundImage='url('+p.url+')';n.appendChild(g);if(live)hotspots(p,g,half);}
  return n;
}
function vBuild(){
  vb=mk('div','vb','<div class="vb-book" role="group" aria-roledescription="book" tabindex="0"><div class="vb-half h-top"></div><div class="vb-half h-bot"></div><div class="vb-leaf" hidden></div><div class="vb-spine" aria-hidden="true"></div><p class="vb-alt" aria-live="polite"></p></div><div class="vb-folds"></div><div class="vb-nav"><button type="button" data-d="prev">Back</button><span></span><button type="button" data-d="next">Next</button></div>');
  document.getElementById('sbCaptions').before(vb);
  vb.querySelector('.vb-nav').onclick=e=>{const b=e.target.closest('[data-d]');if(b)vStep(b.dataset.d);};
  const bk=vb.querySelector('.vb-book');let g=null;
  bk.addEventListener('pointerdown',e=>{if(vTurn||e.button)return;g={y:e.clientY,x:e.clientX,id:e.pointerId,ly:e.clientY,lt:performance.now(),v:0};});
  bk.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dy=e.clientY-g.y,now=performance.now();
    if(!g.on){if(Math.abs(dy)<9)return;g.on=true;g.dir=dy<0?'next':'prev';bk.setPointerCapture(e.pointerId);vStart(g.dir);}
    g.v=(e.clientY-g.ly)/Math.max(4,now-g.lt);g.ly=e.clientY;g.lt=now;
    vTurn&&vApply(Math.max(0,Math.min(1,(g.dir==='next'?-dy:dy)/(bk.clientHeight*.62))));});
  const up=e=>{if(!g)return;const s=g;g=null;if(!s.on||!vTurn)return;const sp=s.dir==='next'?-s.v:s.v;vRun(e.type!=='pointercancel'&&(vTurn.t>.3||sp>.35));};
  bk.addEventListener('pointerup',up);bk.addEventListener('pointercancel',up);
  /* a swipe that began on a tappable spot must not also tap it */
  bk.addEventListener('click',e=>{if(vTurn){e.stopPropagation();e.preventDefault();}},true);
  const back=goBook;goBook=i=>{if(!PHONE.matches)return back(i);goTo(i);vb.scrollIntoView({behavior:LESS.matches?'auto':'smooth',block:'start'});};
}
function vRender(){
  if(!vb)vBuild();
  if(vTurn||(typeof turn!=='undefined'&&turn))return;
  const [a,b]=[vb.querySelector('.vb-half.h-top'),vb.querySelector('.vb-half.h-bot')];
  a.replaceChildren(vPage(idx,'top',true));b.replaceChildren(vPage(idx,'bot',true));
  vb.querySelector('.vb-alt').textContent=PAGES[idx].alt||PAGES[idx].title;
  vb.querySelector('.vb-nav span').textContent=PAGES[idx].title;
  if(vShown!==idx){vShown=idx;}
  const box=vb.querySelector('.vb-folds');box.replaceChildren();
  const page=PAGES[idx],who=(page.read&&page.read.name)||page.title,list=(page.items||[]).filter(isFold);
  if(!list.length)return;
  const tabs=mk('div','vf-tabs');box.appendChild(tabs);
  const hold=mk('div','vf-hold');box.appendChild(hold);let on=null;
  const close=()=>{if(!on)return;on.b.setAttribute('aria-expanded','false');on.b.querySelector('span').textContent=on.b.dataset.verb;on.s.classList.remove('open');hold.style.height='0px';const s=on.s;on=null;setTimeout(()=>{if(!on||on.s!==s)s.remove();},LESS.matches?0:480);};
  box.onkeydown=e=>{if(e.key==='Escape'&&on){const b=on.b;close();b.focus();}};
  list.forEach(it=>{const kd=foldKind(it),t=mk('button','vf-tab k-'+kd.k,(kd.peek?'<i class="pk" aria-hidden="true">'+kd.peek+'</i>':kd.icon)+'<span>'+kd.verb+'</span>');t.type='button';t.dataset.verb=kd.verb;t.setAttribute('aria-expanded','false');tabs.appendChild(t);
    t.onclick=()=>{const same=on&&on.b===t;close();if(same)return;
      const s=mk('div','vf-sheet','<div class="ink">'+foldInner(it,who)+'</div>');hold.appendChild(s);const tx=s.querySelector('.fl-text');if(tx)tx.style.fontSize='19px';
      on={b:t,s};t.setAttribute('aria-expanded','true');t.querySelector('span').textContent='Close';learn();
      const size=()=>{if(on&&on.s===s)hold.style.height=s.offsetHeight+14+'px';};size();const im=s.querySelector('img');if(im)im.onload=size;
      void s.offsetWidth;s.classList.add('open');s.onclick=close;
      setTimeout(()=>on&&on.s===s&&t.scrollIntoView({behavior:LESS.matches?'auto':'smooth',block:'start'}),180);};});
}
/* the lower page swings up over the spine; it is a chain of strips so it bends */
const VN=12;
function vStart(dir){
  if(introOn)endIntro();
  if(turn){idx=turn.to;turn=null;}
  const to=(idx+(dir==='next'?1:-1)+M)%M,lo=dir==='next'?idx:to,hi=dir==='next'?to:idx;
  const bk=vb.querySelector('.vb-book'),leaf=vb.querySelector('.vb-leaf'),hb=vb.querySelector('.vb-half.h-bot').clientHeight,sh=hb/VN;
  vTurn={dir,to,t:0,strips:[]};
  vb.querySelector('.vb-half.h-top').replaceChildren(vPage(lo,'top'));vb.querySelector('.vb-half.h-bot').replaceChildren(vPage(hi,'bot'));
  leaf.replaceChildren();leaf.hidden=false;let host=leaf;
  for(let i=0;i<VN;i++){const s=mk('div','vs');s.style.height=sh+'px';s.style.top=i?sh+'px':'0';
    const f=mk('div','vf front'),b=mk('div','vf back');
    const p=vPage(lo,'bot'),q=vPage(hi,'top');p.style.cssText='height:'+hb+'px;top:'+-i*sh+'px';q.style.cssText='height:'+hb+'px;top:'+-(hb-(i+1)*sh)+'px';
    f.append(p,mk('i'));b.append(q,mk('i'));s.append(f,b);host.appendChild(s);host=s;vTurn.strips.push(s);}
  bk.classList.add('turning');vb.querySelector('.vb-folds').classList.add('away');
  vApply(0);
}
function vApply(t){
  vTurn.t=t;const a=vTurn.dir==='next'?t:1-t,th=Math.PI*a,be=.42*Math.sin(th)*(vTurn.dir==='next'?1:-1),tt=th-be,td=2*be/VN;
  vTurn.strips.forEach((s,i)=>{s.style.transform='rotateX('+((i?td:tt)*180/Math.PI).toFixed(2)+'deg)';const l=1-Math.abs(Math.cos(tt+i*td));s.style.setProperty('--d',(l*.42).toFixed(3));});
  vb.style.setProperty('--sh',Math.sin(th).toFixed(3));
}
function vRun(go){
  const from=vTurn.t,to=go?1:0,D=LESS.matches?1:Math.max(180,560*Math.abs(to-from)),t0=performance.now();
  const end=()=>{const v=vTurn;vTurn=null;vb.querySelector('.vb-book').classList.remove('turning');vb.querySelector('.vb-folds').classList.remove('away');if(go)idx=v.to;
    const ready=new Image();ready.src=PAGES[idx].url;(ready.decode?ready.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(vTurn)return;paint();const l=vb.querySelector('.vb-leaf');l.hidden=true;l.replaceChildren();});};
  const f=now=>{if(!vTurn)return;const k=Math.min(1,Math.max(0,(now-t0)/D)),e=k<.5&&from<.05?2*k*k:1-Math.pow(1-k,2)*(from<.05?2:1);vApply(from+(to-from)*e);k<1?requestAnimationFrame(f):end();};
  requestAnimationFrame(f);
}
function vStep(dir){if(vTurn)return;vStart(dir);vRun(true);}
PHONE.addEventListener('change',()=>{vTurn=null;decorate();});
addEventListener('keydown',e=>{if(!PHONE.matches||(insertEl&&insertEl.open))return;const d={ArrowLeft:'prev',ArrowRight:'next'}[e.key];if(!d||e.metaKey||e.ctrlKey||e.altKey)return;e.stopImmediatePropagation();e.preventDefault();vStep(d);},true);
