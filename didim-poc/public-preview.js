'use strict';
const data=window.DIDIM_SOURCE_VIEWS, $=id=>document.getElementById(id), root=$('public-root'), dialog=$('public-dialog'), graph=data.graph;
const S={g19:{...graph.G,focus:null,q:'',pk:null}};
let current='dash',timer,lastFocus;
function tell(msg){$('public-status').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('public-status').textContent='',2500)}
function showView(v){if(!data.views[v])return;current=v;dialog.innerHTML='';root.innerHTML=data.views[v];root.querySelectorAll('[data-action^="view:"]').forEach(e=>e.setAttribute('aria-current',e.dataset.action==='view:'+v?'page':'false'));if(v==='graph')initGraph();window.scrollTo({top:0,behavior:'instant'});}
function openDetail(id){if(!data.detail[id])return;tell('');lastFocus=document.activeElement;dialog.innerHTML=data.detail[id];dialog.querySelector('.bt25da')?.remove();let el=dialog.querySelector('[role=dialog]');if(el){el.setAttribute('aria-label','가상 거래처 상세 판단 근거');el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}
function closeDetail(){dialog.innerHTML='';lastFocus?.focus?.({preventScroll:true});}
function graphSet(focus=null){const W=window._g19;if(!W)return;S.g19.focus=focus;let ids,edges;
 if(!focus){ids=new Set(graph.V);edges=graph.EV}
 else{ids=new Set([focus]);graph.E.forEach(e=>{if(e.a===focus)ids.add(e.b);if(e.b===focus)ids.add(e.a)});let ring=new Set(ids);if(W.D.ix[focus]?.t==='big'){graph.E.forEach(e=>{if(ring.has(e.a)||ring.has(e.b)){ids.add(e.a);ids.add(e.b)}})}edges=graph.E.filter(e=>ids.has(e.a)&&ids.has(e.b));}
 W.V=ids;W.EV=edges;W.hov=null;W.hovE=null;bt19Fit(true);bt19Draw();
}
function initGraph(){const cv=$('bt19c');if(!cv)return;let rc=cv.parentElement.getBoundingClientRect(),W=window._g19={cv,D:{ix:Object.fromEntries(graph.N.map(n=>[n.id,n]))},P:graph.P,cw:Math.max(300,rc.width),ch:Math.max(460,rc.height),dpr:Math.min(2,devicePixelRatio||1),V:new Set,EV:[],k:1,tx:0,ty:0};
 cv.width=W.cw*W.dpr;cv.height=W.ch*W.dpr;let down=null;
 function coords(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W.cw/r.width,(e.clientY-r.top)*W.ch/r.height]}
 function hit(x,y){let best=null,d=Infinity;for(let id of W.V){const p=W.P[id],n=W.D.ix[id];if(!p||!n)continue;let a=Math.hypot(p.x*W.k+W.tx-x,p.y*W.k+W.ty-y);if(a<Math.max(n.r*W.k+5,10)&&a<d){best=id;d=a}}return best}
 cv.addEventListener('pointerdown',e=>{let [x,y]=coords(e);down={x,y,ox:W.tx,oy:W.ty};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{let [x,y]=coords(e);if(down){W.tx=down.ox+x-down.x;W.ty=down.oy+y-down.y}else W.hov=hit(x,y);bt19Draw()});
 cv.addEventListener('pointerup',e=>{if(!down)return;let [x,y]=coords(e),move=Math.hypot(x-down.x,y-down.y),id=hit(x,y);down=null;if(move<6&&id){if(W.D.ix[id].t==='p'){openDetail(id)}else graphSet(id)}});
 cv.addEventListener('pointercancel',()=>{down=null});
 cv.addEventListener('pointerleave',()=>{if(!down){W.hov=null;bt19Draw()}});
 cv.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=coords(e);bt19Zoom(e.deltaY<0?1.15:.87,x,y)},{passive:false});
 graphSet();
}
function perform(a){let [type,...parts]=a.split(':'),value=parts.join(':');if(type==='view')showView(value);if(type==='detail')openDetail(value);if(type==='close')closeDetail();if(type==='focus')graphSet(value);if(type==='zoom')bt19Zoom(value==='+'?1.25:.8);if(type==='reset'){if(current==='graph')graphSet();else showView(current)}if(type==='list')root.querySelector('table.bt22t')?.scrollIntoView({behavior:'smooth',block:'center'});}
document.addEventListener('click',e=>{let el=e.target.closest('[data-action]');if(!el)return;e.preventDefault();e.stopPropagation();perform(el.dataset.action)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.children.length)closeDetail();else if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-action]:not(button)')){e.preventDefault();perform(e.target.dataset.action)}});
showView('dash');
