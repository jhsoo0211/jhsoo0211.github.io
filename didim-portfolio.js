/* Portfolio-sized demo adapted from the user's 2026-12-20 final DJ Bank PoC:
   bt21SvgIn (three-cell battery), bt21Rank (relative percentile scoring),
   bt23Late (over-threshold rule), btAlertsOpen/bt23Ch (changed status ordering).
   Exact source SHA256 ba518cb48b0d55a9a0c6a929e267b189ad947800fed25deeb7ffb7383a58594a.
   This isolated demo consumes preaggregated synthetic sales-partner rows only.
   No original company records, banking calls, transactions, persistence or identifiers. */
(() => {
  const root = document.getElementById("didim-demo");
  if (!root) return;
  const $ = id => root.querySelector("#" + id);
  const BT21_HEX={3:'#12A150',2:'#F2B705',1:'#E5484D'};
  // Original PoC SVG battery drawing, isolated from legacy globals.
  function bt21SvgIn(c,st){const g=st==='gate',e=st==='end'||c===0,col=BT21_HEX[c]||'#C9CED6',ln=g?'#9AA3B2':'#5B6472';
    const seg=[0,1,2].map(i=>`<rect x="${(2.6+i*6.35).toFixed(2)}" y="2.6" width="5.35" height="7.8" rx="1.1" fill="${!g&&!e&&c!=null&&i<c?col:'#E7EAEF'}"/>`).join('');
    return `<rect x=".7" y=".7" width="22.4" height="11.6" rx="2.6" fill="#fff" stroke="${ln}" stroke-width="1.2" ${g?'stroke-dasharray="2.2 1.8"':''}/><rect x="23.6" y="4.2" width="1.9" height="4.6" rx=".8" fill="${ln}"/>${g?'':seg}`;}
  const battery=c=>`<svg width="44" height="22" viewBox="0 0 26 13" aria-hidden="true">${bt21SvgIn(c,'')}</svg>`;
  const labels={1:"주의",2:"보통",3:"우호"};
  const sample=[
    {id:"A",d:18,a:38000,f:32,oldest:18,ar:1850,prevD:20,prevOld:25,prevA:36500,prevF:31},
    {id:"B",d:24,a:30000,f:28,oldest:35,ar:3400,prevD:26,prevOld:31,prevA:29000,prevF:27},
    {id:"C",d:61,a:18100,f:12,oldest:77,ar:2920,prevD:27,prevOld:35,prevA:18800,prevF:14},
    {id:"D",d:38,a:14500,f:18,oldest:45,ar:1200,prevD:36,prevOld:40,prevA:14000,prevF:17},
    {id:"E",d:44,a:9600,f:9,oldest:53,ar:850,prevD:43,prevOld:51,prevA:9200,prevF:8},
    {id:"F",d:72,a:6200,f:7,oldest:82,ar:2100,prevD:42,prevOld:55,prevA:6000,prevF:8},
    {id:"G",d:32,a:12000,f:16,oldest:38,ar:960,prevD:33,prevOld:40,prevA:10800,prevF:15},
    {id:"H",d:29,a:22000,f:20,oldest:41,ar:1670,prevD:31,prevOld:43,prevA:21000,prevF:19}
  ];
  const fmt=n=>new Intl.NumberFormat("ko-KR").format(n);
  const money=n=>fmt(n)+"천원";
  // bt23Late's two conditions on preaggregated inputs with no custom terms.
  const late=(x,th)=>({avg:x.d>th,unpaid:x.oldest>th,on:x.d>th||x.oldest>th});
  // bt21Rank: weights 34/33/33, tie-aware percentiles among non-late peers,
  // top round(30%) are friendly, late overrides are caution.
  function rank(rows,th){
    const all=rows.map(o=>({...o,l:late(o,th)}));
    const A=all.filter(x=>!x.l.on),n=A.length,w={d:34,a:33,f:33};
    const pct=(x,k)=>{let b=0,t=0,c=0;const v=x[k];for(const y of A){if(y===x)continue;c++;const u=y[k];if(k==='d'?u>v:u<v)b++;else if(u===v)t++;}return c?Math.round((b+t/2)/c*100):50;};
    all.forEach(x=>{x.p={d:pct(x,'d'),a:pct(x,'a'),f:pct(x,'f')};x.score=Math.round((x.p.d*w.d+x.p.a*w.a+x.p.f*w.f)/(w.d+w.a+w.f));});
    A.sort((a,b)=>b.score-a.score||b.p.d-a.p.d||b.a-a.a||(a.id<b.id?-1:1));
    const k30=Math.round(n*.3);
    A.forEach((x,i)=>x.c=i<k30?3:2);
    all.filter(x=>x.l.on).forEach(x=>x.c=1);
    return all;
  }
  let filter=0,selected="C",alertsOpen=false;
  const state=()=>{const th=Number($("dj-days").value),now=rank(sample,th),prev=rank(sample.map(x=>({...x,d:x.prevD,a:x.prevA,f:x.prevF,oldest:x.prevOld})),th);return {th,rows:now.map(x=>({...x,old:prev.find(p=>p.id===x.id).c,delta:x.c-prev.find(p=>p.id===x.id).c}))};};
  function draw(){
    const {th,rows}=state();
    const view=filter?rows.filter(x=>x.c===filter):rows;
    if(!view.some(x=>x.id===selected)) selected=view[0]?.id??"";
    const summary=[3,2,1].map(c=>`<button type="button" class="dj-summary-card dj-${c}" data-dj-filter="${c}" aria-pressed="${filter===c}"><span>${battery(c)} ${labels[c]}</span><b>${rows.filter(x=>x.c===c).length}<small>개</small></b></button>`).join('');
    $("dj-summary").innerHTML=summary+`<button type="button" class="dj-summary-card dj-all" data-dj-filter="0" aria-pressed="${filter===0}"><span>전체</span><b>${rows.length}<small>개</small></b></button>`;
    $("dj-rows").innerHTML=view.map(x=>`<tr class="${x.id===selected?'dj-selected':''}"><td><button type="button" data-dj-partner="${x.id}" aria-pressed="${x.id===selected}">거래처 ${x.id}</button></td><td><span class="dj-status dj-${x.c}">${battery(x.c)} ${labels[x.c]}</span></td><td>${x.d}일</td><td>${money(x.ar)}</td></tr>`).join('')||'<tr><td colspan="4">해당 상태의 거래처가 없습니다.</td></tr>';
    // Same changed-status ordering approach as bt23Ch: worsening first, larger outstanding next.
    const alerts=rows.filter(x=>x.delta!==0).sort((a,b)=>a.delta-b.delta||b.ar-a.ar);
    $("dj-alert-count").textContent=alerts.length;
    $("dj-alert-toggle").setAttribute("aria-expanded",String(alertsOpen));
    $("dj-alerts").hidden=!alertsOpen;
    $("dj-alert-rows").innerHTML=alerts.length?alerts.map(x=>`<button class="dj-alert-row" type="button" data-dj-alert="${x.id}"><b>거래처 ${x.id}</b><span>${battery(x.old)} → ${battery(x.c)} <strong>${x.delta>0?'+':''}${x.delta}</strong></span></button>`).join(''):'<p>이전 상태와 달라진 거래처가 없습니다.</p>';
    const x=rows.find(x=>x.id===selected);
    if(!x){$("dj-detail").innerHTML="<h4>거래처 판단 근거</h4><p>목록에서 거래처를 선택하세요.</p>";return;}
    const reasons=[x.l.avg?`최근 회수 일수가 ${th}일 기준을 넘었습니다.`:'',x.l.unpaid?`가장 오래된 미수금이 ${x.oldest}일로 ${th}일 기준을 넘었습니다.`:''].filter(Boolean);
    const trend=[x.old,x.old,x.old,x.c], ys={1:105,2:65,3:25};
    const path=trend.map((v,i)=>i===0?'M35 '+ys[v]:'H'+(35+i*100)+'V'+ys[v]).join(' ');
    $("dj-detail").innerHTML=`<div class="dj-detail-top"><div><p class="dj-kicker">판정 근거</p><h4>거래처 ${x.id}</h4></div><span class="dj-status dj-${x.c}">${battery(x.c)} ${labels[x.c]}</span></div>
      <p class="dj-reason">${reasons.length?reasons.join(" "):x.c===3?"주의 기준에 해당하지 않고 세 지표의 종합 점수가 상위권입니다.":"주의 기준에 해당하지 않는 일반 관리 거래처입니다."}</p>
      <dl class="dj-metrics"><div><dt>회수 일수</dt><dd>${x.d}일</dd></div><div><dt>최근 1년 거래 금액</dt><dd>${money(x.a)}</dd></div><div><dt>거래 빈도</dt><dd>${x.f}건</dd></div></dl>
      <div class="dj-chart"><h5>배터리 변동</h5><svg viewBox="0 0 370 140" role="img" aria-label="이전 ${labels[x.old]}에서 현재 ${labels[x.c]}로 분류"><g stroke="#e6e9f0"><path d="M35 25H345M35 65H345M35 105H345"/></g><g fill="#7a7f8d" font-size="10"><text x="2" y="29">3칸</text><text x="2" y="69">2칸</text><text x="2" y="109">1칸</text><text x="27" y="132">8월</text><text x="127" y="132">9월</text><text x="225" y="132">10월</text><text x="325" y="132">11월</text></g><path d="${path}" fill="none" stroke="#005bff" stroke-width="2.5" stroke-linejoin="round"/>${trend.map((v,i)=>`<circle cx="${35+i*100}" cy="${ys[v]}" r="4" fill="#005bff"/>`).join('')}</svg></div><p class="dj-hint">담당자는 근거를 확인한 뒤 후속 연락이나 결제 조건 검토를 결정합니다.</p><button type="button" class="dj-back" data-dj-back>거래처 목록으로 돌아가기 ↑</button>`;
  }
  const detailOnSmall=()=>{if(matchMedia("(max-width:800px)").matches)$("dj-detail").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});};
  root.addEventListener("click",e=>{
    const f=e.target.closest("[data-dj-filter]"),p=e.target.closest("[data-dj-partner]"),a=e.target.closest("[data-dj-alert]");
    if(f){filter=Number(f.dataset.djFilter);draw();root.querySelector(`[data-dj-filter="${filter}"]`)?.focus();}
    else if(p){selected=p.dataset.djPartner;draw();root.querySelector(`[data-dj-partner="${selected}"]`)?.focus();detailOnSmall();}
    else if(a){filter=0;selected=a.dataset.djAlert;draw();root.querySelector(`[data-dj-partner="${selected}"]`)?.focus();detailOnSmall();}
    else if(e.target.closest("[data-dj-back]")){root.querySelector(".dj-list").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}
    else if(e.target.closest("#dj-alert-toggle")){alertsOpen=!alertsOpen;draw();}
  });
  $("dj-days").addEventListener("change",()=>{filter=0;draw();});
  draw();
})();
