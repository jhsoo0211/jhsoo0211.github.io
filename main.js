// 스크롤 위치를 0~1로 바꿔 CSS 변수로 넘긴다. 그리는 일은 CSS가 한다.
const root = document.documentElement, $ = s => [...document.querySelectorAll(s)];
const bar = document.getElementById("bar"), hero = document.getElementById("home"), dusk = document.getElementById("contact");
const nav = $(".bar nav a").map(a => [a, document.querySelector(a.getAttribute("href"))]);
const motion = root.classList.contains("motion");
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => 1 - (1 - x) ** 3;
const phone = matchMedia("(max-width:800px)");
if (motion) $(".who h2,.who>div,.works header,.works li:not(.tags li,.doing li),.works .lead,.call").forEach(e => e.classList.add("lit"));
const lits = $(".lit"), layer = s => [...s.querySelectorAll(".sky,.hill,h1")];
const heroL = layer(hero), duskL = layer(dusk);
let mx = 0, my = 0, tx = 0, ty = 0, queued = false;

// 연대기: 줄을 따라 불빛이 내려가고, 불빛이 닿은 항목이 켜진다. 큰 숫자는 연월에 맞춰 굴러간다
const life = (() => {
  const el = document.getElementById("life"), line = el.querySelector(".line"), year = el.querySelector(".year"), rows = [...el.querySelectorAll("li")];
  const dates = rows.map(li => li.querySelector("time").textContent);
  year.innerHTML = [...dates[0]].map(c => c === "." ? "<i>.</i>" : `<span><b>${[..."0123456789"].join("<br>")}</b></span>`).join("");
  const cols = [...year.querySelectorAll("b")];
  let was = -1;
  return H => {
    const b = line.getBoundingClientRect(); if (b.top > H * 1.3 || b.bottom < -H * .3) return;
    const R = rows.map(e => e.getBoundingClientRect()), at = H * (phone.matches ? .62 : .56), now = Math.max(0, R.findLastIndex(r => r.top < at));
    line.style.setProperty("--y", Math.min(b.height, Math.max(0, at - b.top)).toFixed(1) + "px");
    R.forEach((r, i) => { if (r.top < H * 1.2 && r.bottom > -H * .2) rows[i].style.setProperty("--k", ease(clamp((H - r.top) / (H * .5))).toFixed(3)); });
    if (now === was) return; was = now;
    rows.forEach((e, i) => { e.classList.toggle("now", i === now); e.classList.toggle("past", i < now); });
    [...dates[now].replace(".", "")].forEach((c, i) => cols[i].style.setProperty("--d", c));
  };
})();

function frame() {
  queued = false;
  const H = innerHeight, y = scrollY;
  bar.classList.toggle("on", y > hero.offsetHeight * .82);
  for (const [a, s] of nav) {
    const r = s.getBoundingClientRect();
    r.top < H * .5 && r.bottom > H * .5 ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  }
  if (!motion) return;
  mx += (tx - mx) * .08; my += (ty - my) * .08;
  if (y < H * 1.1) {
    const [sky, name, hill] = heroL;
    sky.style.transform = `translate(${mx * -8}px,${y * .42 + my * -5}px)`;
    name.style.transform = `translate(${mx * -15}px,${y * .3 + my * -9}px)`;
    hill.style.transform = `translate(${mx * -30}px,${y * .06 + my * -14}px)${phone.matches ? ` scale(${1 + y / H * .22})` : ""}`;
  }
  const d = dusk.getBoundingClientRect();
  if (d.top < H) {
    const p = d.top / H;
    duskL[0].style.transform = `translate(${mx * -8}px,${p * -12}vh)`;
  }
  life(H);
  // 읽고 나서 쓴다
  const L = lits.map(e => e.parentElement.getBoundingClientRect().top + e.offsetTop - (e.offsetParent === e.parentElement ? 0 : e.parentElement.offsetTop));
  lits.forEach((e, i) => { if (L[i] < H * 1.2) { const c = clamp((H - L[i]) / (H * .3)).toFixed(3); if (e.lit !== c) e.style.setProperty("--c", e.lit = c); } });
  if (Math.abs(tx - mx) + Math.abs(ty - my) > .004 && (y < H || d.top < H)) ask();
}
function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);
if (motion && matchMedia("(hover: hover) and (pointer: fine)").matches)
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (scrollY < innerHeight || dusk.getBoundingClientRect().top < innerHeight) ask(); }, { passive: true });
frame();

// 프로젝트 더 보기: 누르면 나머지 카드가 펼쳐지고, 다시 누르면 접힌다
{
  const b = document.getElementById("works-btn"), more = document.getElementById("works-more");
  b.addEventListener("click", () => {
    const open = more.hidden; more.hidden = !open; b.setAttribute("aria-expanded", open); b.textContent = open ? "접기" : "프로젝트 더 보기";
    if (!open) b.scrollIntoView({ block: "center", behavior: "instant" });
    try { open ? sessionStorage.works = "1" : sessionStorage.removeItem("works"); } catch {}
    ask();
  });
  // 상세 페이지를 보고 돌아왔을 때 펼쳐 둔 채로 있게 한다
  try { if (sessionStorage.works) b.click(); } catch {}
}

// 목차와 전체 이력: 링크를 누르면 닫고 그 자리로 간다. Esc로도 닫힌다.
for (const k of ["toc", "cv"]) {
  const d = document.getElementById(k);
  $(`[data-${k}]`).forEach(b => b.addEventListener("click", () => { $("dialog[open]").forEach(o => o.close()); d.showModal(); d.scrollTop = 0; }));
  d.addEventListener("click", e => { if (e.target.closest("a[href^='#'],[data-close]")) d.close(); });
}

// 기기 설정이 움직임을 줄여 두었으면 여기서만 켜고 끌 수 있다
{
  const b = document.getElementById("sway"); if (motion) b.textContent = "모션 끄기";
  b.addEventListener("click", () => { try { localStorage.motion = motion ? "off" : "on"; } catch {} location.reload(); });
}
