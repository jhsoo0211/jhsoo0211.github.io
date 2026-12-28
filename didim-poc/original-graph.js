const BT19_ET={"s":["매출","#4C7DFF","거래처 → 우리"],"b":["매입","#9B6BF5","우리 → 거래처"],"tag":["태그","#B7A6F2","거래처 — #태그"],"atag":["자동 태그","#CBD1DB","거래처 — 자동 #태그"],"biz":["업태","#72C6CC","거래처 — 업태(세부 업종)"],"rp":["종사업장","#F2994A","같은 사업자 · 종사업장 번호"],"memo":["메모 언급","#E67700","메모 — [[거래처]]"],"big":["대분류","#3E8C95","업태 — 업종 대분류"],"loc":["소재지","#F0A877","거래처 — 소재지"],"note":["메모","#F5B971","거래처 — 그 거래처에 쓴 메모"],"mtag":["메모 #태그","#B7A6F2","메모 — #태그"]};
const BT19_NT={"me":["우리 회사","#1F2430"],"p":["거래처",null],"tag":["#해시태그","#7C5CFA"],"atag":["자동 #태그","#9AA3B2"],"biz":["업태","#0E9AA7"],"exc":["예외 표시","#C2255C"],"hist":["수정 이력","#6C7686"],"big":["업종 대분류","#0A5C66"],"loc":["소재지","#C2410C"],"note":["메모","#E67700"]};
const BT22_BIGC={"제조업":"#3B6FE0","도매 및 소매업":"#8B5CF6","운수 및 창고업":"#0E9AA7","건설업":"#B7791F","정보통신업":"#DB2777","사업지원 서비스업":"#64748B"};
const BT_CELLHEX={"1":"#E5484D","2":"#F2994A","3":"#F2B705","4":"#6CCB8F","5":"#12A150"};
function bt19Draw(){const W=window._g19;if(!W||!W.cv||!W.cv.isConnected)return;const c=W.cv.getContext('2d'),D=W.D,P=W.P,k=W.k,dark=document.body.classList.contains('btbatth'),G=S.g19;
  c.setTransform(W.dpr,0,0,W.dpr,0,0);c.fillStyle=dark?'#15171E':'#F8F9FB';c.fillRect(0,0,W.cw,W.ch);c.setTransform(W.dpr*k,0,0,W.dpr*k,W.dpr*W.tx,W.dpr*W.ty);
  W.bigL=[];
  const hv=W.hov||(G.inG&&!G.focus&&G.pk&&W.V.has(G.pk)?G.pk:null),he=W.hovE,q=(G.q||'').toLowerCase(),nb=new Set();if(hv){nb.add(hv);W.EV.forEach(e=>{if(e.a===hv)nb.add(e.b);if(e.b===hv)nb.add(e.a);});}if(he){nb.add(he.a);nb.add(he.b);}
  const qm=q?new Set([...W.V].filter(id=>(D.ix[id].nm||'').toLowerCase().includes(q))):null,act=hv||he,lit=id=>(!act||nb.has(id))&&(!qm||qm.has(id));
  W.EV.forEach(e=>{const a=P[e.a],b=P[e.b],T=BT19_ET[e.t]||['','#C9CED6'],isH=he===e,on=isH||(hv?(e.a===hv||e.b===hv):!he&&(!qm||qm.has(e.a)||qm.has(e.b)));
    c.globalAlpha=isH?1:on?(act?.95:(e.t==='s'||e.t==='b'?(G.focus?.6:(G.grp?.08:.28)):(G.inG&&!G.focus&&/^(tag|atag|note|biz|loc)$/.test(e.t))?.12:e.t==='loc'?(G.focus?.6:.3):.7)):.06;c.strokeStyle=e.t==='biz'&&G.n.big&&BT22_BIGC[D.ix[e.b].big]?BT22_BIGC[D.ix[e.b].big]+'99':T[1];
    c.lineWidth=(isH?2.6:e.t==='s'||e.t==='b'?.8+Math.min(3.2,Math.sqrt((e.w||0)/400)):e.t==='rp'?1.8:e.t==='big'?1.5:.7)/Math.max(.6,Math.sqrt(k));c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);if(e.t==='memo'||e.t==='mtag')c.setLineDash([5/k,4/k]);c.stroke();c.setLineDash([]);
    if((e.t==='s'||e.t==='b')&&on&&k>.55){const [fx,fy,tx2,ty2]=e.t==='s'?[a.x,a.y,b.x,b.y]:[b.x,b.y,a.x,a.y],tn=D.ix[e.t==='s'?e.b:e.a],ang=Math.atan2(ty2-fy,tx2-fx),ex=tx2-Math.cos(ang)*(tn.r+3),ey=ty2-Math.sin(ang)*(tn.r+3),hs=5/Math.sqrt(k);c.fillStyle=T[1];c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-Math.cos(ang-.45)*hs,ey-Math.sin(ang-.45)*hs);c.lineTo(ex-Math.cos(ang+.45)*hs,ey-Math.sin(ang+.45)*hs);c.fill();}});
  const ord=[...W.V].sort((x,y)=>D.ix[x].r-D.ix[y].r);
  ord.forEach(id=>{const p=P[id],n=D.ix[id],on=lit(id);c.globalAlpha=on?1:.14;c.beginPath();bt19Shape(c,n,p.x,p.y,n.r);c.fillStyle=(n.t==='biz'||n.t==='big')&&G.n.big&&BT22_BIGC[n.big||n.nm]?BT22_BIGC[n.big||n.nm]:bt19Col(n);c.fill();
    if(n.t==='p'&&n.o.st==='gate'){c.setLineDash([2,2]);c.strokeStyle='#8A93A3';c.lineWidth=1/k;c.stroke();c.setLineDash([]);}else{c.strokeStyle=dark?'#15171E':'#fff';c.lineWidth=(n.t==='big'?2.2:1.2)/k;c.stroke();}
    if(n.t==='big'){c.beginPath();bt19Shape(c,n,p.x,p.y,n.r+3.5/k);c.strokeStyle=BT19_NT.big[1];c.globalAlpha=on?.35:.08;c.lineWidth=1.2/k;c.stroke();c.globalAlpha=on?1:.14;}
    if(id===G.focus||id===hv){c.strokeStyle=dark?'#fff':'#1F2430';c.lineWidth=2/k;c.beginPath();bt19Shape(c,n,p.x,p.y,n.r+3/k);c.stroke();}});
  const many=W.V.size>70,box=[];c.textAlign='center';c.textBaseline='top';
  const pri=id=>id===hv||id===G.focus?0:id==='me'?1:D.ix[id].t==='big'?1:(qm&&qm.has(id))?2:D.ix[id].t==='biz'?2:3,LO=ord.slice().reverse().sort((a,b)=>pri(a)-pri(b));
  LO.forEach(id=>{const p=P[id],n=D.ix[id],on=lit(id),show=id==='me'||id===hv||id===G.focus||(act&&nb.has(id))||(qm&&qm.has(id))||(!act&&(n.t==='big'||n.t==='biz'||n.t==='tag'||(G.inG&&!G.focus&&n.t==='atag')||!many||(n.t!=='p'?k>.75:(k>1.5||n.r>9.5))));if(!show)return;
    const t=n.t==='me'?'우리 회사':n.nm,bold=n.t==='big'||n.t==='me';c.font=`${bold?700:500} ${(n.t==='big'?13:12)/k}px "Noto Sans KR","Noto Sans CJK KR",sans-serif`;
    const sx=p.x*k+W.tx,sy=(p.y+n.r)*k+W.ty+3,tw=c.measureText(t).width*k,bx=[sx-tw/2-2,sy-1,sx+tw/2+2,sy+15];
    if(pri(id)>1&&box.some(b=>bx[0]<b[2]&&bx[2]>b[0]&&bx[1]<b[3]&&bx[3]>b[1]))return;box.push(bx);
    c.globalAlpha=on?1:.18;c.lineWidth=3/k;c.strokeStyle=dark?'rgba(21,23,30,.9)':'rgba(248,249,251,.92)';c.fillStyle=n.t==='tag'?'#5B3FD9':n.t==='biz'?(G.n.big&&BT22_BIGC[n.big]?BT22_BIGC[n.big]:'#0B7C86'):n.t==='big'?'#08525A':n.t==='loc'?'#B4410C':n.t==='note'?'#B35C00':n.t==='atag'?'#5A6372':dark?'#E6E8EE':'#2A303B';
    c.strokeText(t,p.x,p.y+n.r+3/k);c.fillText(t,p.x,p.y+n.r+3/k);});
  c.globalAlpha=1;const st=$('bt19st');if(st)st.textContent=`점 ${W.V.size} · 선 ${W.EV.length}${hv?` · ${D.ix[hv].nm}`:''}`;}
function bt19Fit(anim){const W=window._g19;if(!W||!W.V)return;const P=W.P,ids=[...W.V];if(!ids.length)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ids.forEach(id=>{const p=P[id],r=W.D.ix[id].r+30;x0=Math.min(x0,p.x-r);x1=Math.max(x1,p.x+r);y0=Math.min(y0,p.y-r);y1=Math.max(y1,p.y+r);});
  const k=Math.min(S.g19.focus?1.35:1.6,Math.max(.2,Math.min(W.cw/(x1-x0),W.ch/(y1-y0))));W.k=k;W.tx=W.cw/2-k*(x0+x1)/2;W.ty=W.ch/2-k*(y0+y1)/2;if(anim){W.autofit=false;bt19Draw();}}
function bt19Zoom(f,cx,cy){const W=window._g19;if(!W)return;cx=cx==null?W.cw/2:cx;cy=cy==null?W.ch/2:cy;const k2=Math.max(.2,Math.min(5,W.k*f));W.tx=cx-(cx-W.tx)*k2/W.k;W.ty=cy-(cy-W.ty)*k2/W.k;W.k=k2;W.autofit=false;bt19Draw();}
function bt19Shape(c,n,x,y,r){if(n.t==='exc'){const q=r*1.3;c.moveTo(x,y-q);c.lineTo(x+q,y);c.lineTo(x,y+q);c.lineTo(x-q,y);c.closePath();}else if(n.t==='hist')c.rect(x-r,y-r,r*2,r*2);else c.arc(x,y,r,0,Math.PI*2);}
function bt19Col(n){if(n.t==='p'){const o=n.o;return o.st==='gate'?'#C9CED6':o.st==='end'?'#4A5160':BT_CELLHEX[o.cells]||'#999';}return BT19_NT[n.t][1];}
