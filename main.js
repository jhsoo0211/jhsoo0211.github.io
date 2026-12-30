// 스크롤 위치를 0~1로 바꿔 CSS 변수로 넘긴다. 그리는 일은 CSS가 한다.
const root = document.documentElement, $ = s => [...document.querySelectorAll(s)];
const bar = document.getElementById("bar"), hero = document.getElementById("home"), dusk = document.getElementById("contact");
const nav = $(".bar nav a").map(a => [a, document.querySelector(a.getAttribute("href"))]);
const motion = root.classList.contains("motion");
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => 1 - (1 - x) ** 3;
const phone = matchMedia("(max-width:800px)");
if (motion) $(phone.matches ? ".who h2,.who>div,.name,.txt,.did h3,.duo,.list h2,.list li,.call" : ".who h2,.who>div,.name,.txt,.did,.photo,.proof,.duo,.call").forEach(e => e.classList.add("lit"));
const arts = $(".art"), lits = $(".lit"), layer = s => [...s.querySelectorAll(".sky,.hill,h1")];
const heroL = layer(hero), duskL = layer(dusk);
let mx = 0, my = 0, tx = 0, ty = 0, queued = false;

// 장면: 가까워지면 그림을 받아 두고, 스크롤 위치에 맞는 한 장을 그린다. 멀어지면 메모리를 비운다.
const films = $(".film:not(.still)").map(el => {
  const shot = el.querySelector(".shot"), cv = shot.querySelector("canvas"), pen = cv.getContext("2d"), says = [...el.querySelectorAll(".steps li")];
  const n = +el.dataset.n, cuts = el.dataset.cut.split(",").map(Number), W = cv.width, small = innerWidth <= 800 ? Math.min(1, 620 / W) : 1;
  let got = null, shown = -1;
  if (small < 1) { cv.width = Math.round(W * small); cv.height = Math.round(cv.height * small); }
  async function load() {
    const mine = got = Array(n).fill(null), order = [8, 4, 2, 1].flatMap((s, i) => [...Array(n).keys()].filter(k => k % s === 0 && (!i || k % (s * 2))));
    const next = async () => {
      while (order.length && got === mine) {
        const k = order.shift();
        try {
          const b = await (await fetch(`img/${el.dataset.seq}/${String(k).padStart(3, "0")}.webp?v=12`)).blob();
          const m = await createImageBitmap(b, { resizeWidth: cv.width, resizeHeight: cv.height, resizeQuality: "high" });
          if (got !== mine) return m.close();
          mine[k] = m; ask();
        } catch {}
      }
    };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
  }
  return { tick(H) {
    const r = el.getBoundingClientRect();
    if (r.top > H * 4 || r.bottom < -H * 3) { if (got) { got.forEach(m => m && m.close()); got = null; shown = -1; shot.classList.remove("ready"); } return; }
    if (!got) { if (r.top < H * 2.5 && r.bottom > -H * 1.5) load(); else return; }
    const f = Math.round(clamp(-r.top / (r.height - H)) * (n - 1)), now = cuts.filter(c => f >= c).length;
    says.forEach((e, i) => e.classList.toggle("now", i === now));
    let k = -1; for (let d = 0; d < n && k < 0; d++) k = got[f - d] ? f - d : got[f + d] ? f + d : -1;
    if (k < 0 || k === shown) return;
    pen.clearRect(0, 0, cv.width, cv.height); pen.drawImage(got[k], 0, 0); shown = k; shot.classList.add("ready");
  } };
});

// 휴대폰: 한 일 카드는 겹겹이 쌓이고, 사진은 스크롤에 맞춰 옆으로 훑거나 넓어진다
const decks = $(".did ul").map(u => [...u.children]), passing = $(".photo,.proof figure");
decks.forEach(d => d.forEach((c, i) => c.style.setProperty("--i", i)));
function even() {
  decks.forEach(d => { d.forEach(c => c.style.removeProperty("--h")); if (motion && phone.matches) { const h = Math.max(...d.map(c => c.offsetHeight)); d.forEach(c => c.style.setProperty("--h", h + "px")); } });
}
even(); document.fonts.ready.then(even); phone.addEventListener("change", even);
let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; even(); } });
function small(H) {
  const D = decks.map(d => d.map(c => c.getBoundingClientRect())), P = passing.map(e => e.getBoundingClientRect());
  D.forEach((R, k) => { if (R[0].top < H * 1.5 && R.at(-1).bottom > -H) R.forEach((r, i) => { if (R[i + 1]) decks[k][i].style.setProperty("--q", clamp(1 - (R[i + 1].top - r.top) / r.height).toFixed(3)); }); });
  P.forEach((r, i) => {
    if (r.top > H * 1.2 || r.bottom < -H * .2) return;
    const s = passing[i].style, v = clamp((H - r.top) / (H + r.height));
    s.setProperty("--v", v.toFixed(3)); s.setProperty("--p", clamp((v - .22) / .56).toFixed(3)); s.setProperty("--w", ease(clamp((H * .95 - r.top) / (H * .8))).toFixed(3));
  });
}

// 사진 장면: 그림마다 적어 둔 "진행:값"을 따라 나타나고, 커지고, 번진다
const road = s => { const k = s.split(",").map(x => x.split(":").map(Number)); return t => { let i = k.findIndex(p => p[0] >= t); if (i < 0) return k.at(-1)[1]; if (!i) return k[0][1]; const [a, x] = k[i - 1], [b, y] = k[i], u = (t - a) / (b - a); return x + (y - x) * u * u * (3 - 2 * u); }; };
const stills = $(".film.still").map(el => ({ el, says: [...el.querySelectorAll(".steps li")], cuts: el.dataset.cut ? el.dataset.cut.split(",").map(Number) : [], pics: [...el.querySelectorAll(".shot img")].map(m => ({ m, o: road(m.dataset.o), z: road(innerWidth <= 800 && m.dataset.zm || m.dataset.z), r: m.dataset.r && road(m.dataset.r) })) }));
function still(H) {
  for (const f of stills) {
    const r = f.el.getBoundingClientRect();
    if (r.top > H * 2 || r.bottom < -H) continue;
    if (!f.eager) { f.eager = true; f.pics.forEach(p => p.m.loading = "eager"); }
    const t = clamp(-r.top / (r.height - H)), now = f.cuts.filter(c => t >= c).length;
    f.says.forEach((e, i) => e.classList.toggle("now", i === now));
    f.pics.forEach(({ m, o, z, r }) => {
      const a = o(t); m.style.opacity = a.toFixed(3); m.style.visibility = a ? "" : "hidden"; m.style.transform = `scale(${z(t).toFixed(4)})`;
      if (r) m.style.setProperty("--r", (r(t) * 100).toFixed(1) + "%");
    });
    f.el.style.setProperty("--t", t.toFixed(3));
  }
}

// 지나온 길: 책상은 그대로 두고 창밖과 물건만 다음 시기로 바뀐다. 큰 숫자는 연월에 맞춰 굴러간다
const life = (() => {
  const el = document.querySelector(".road"), pics = [...el.querySelectorAll(".shot img")], says = [...el.querySelectorAll(".steps li")], n = pics.length;
  const year = el.querySelector(".year"), dates = says.map(li => li.querySelector("time").textContent);
  year.innerHTML = [...dates[0]].map(c => c === "." ? "<i>.</i>" : `<span><b>${[..."0123456789"].join("<br>")}</b></span>`).join("");
  const cols = [...year.querySelectorAll("b")];
  let was = -1, eager = false;
  return H => {
    const r = el.getBoundingClientRect(); if (r.top > H * 2 || r.bottom < -H) return;
    if (!eager) { eager = true; pics.forEach(m => m.loading = "eager"); }
    const p = clamp(-r.top / (r.height - H)) * (n - .45), i = Math.min(n - 1, Math.floor(p)), k = i < n - 1 ? clamp((p - i - .55) / .45) : 0, now = i + (k > .4);
    pics.forEach((m, j) => {
      const on = j === i || j === i + 1 && k > 0, a = j === i ? 1 : k;
      m.style.visibility = on ? "visible" : "hidden"; if (!on) return;
      m.style.transform = `scale(${(1 + p / n * .22).toFixed(4)})`;
      if (phone.matches) { m.style.opacity = a.toFixed(3); m.classList.remove("open"); }
      else { m.style.opacity = 1; m.classList.toggle("open", a < 1); m.style.setProperty("--r", (a * 100).toFixed(1) + "%"); }
    });
    if (now !== was) { was = now; says.forEach((e, j) => e.classList.toggle("now", j === now)); [...dates[now].replace(".", "")].forEach((c, j) => cols[j].style.setProperty("--d", c)); }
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
  films.forEach(f => f.tick(H)); still(H); life(H);
  if (phone.matches) small(H);
  // 읽고 나서 쓴다
  const A = arts.map(e => e.getBoundingClientRect()), L = lits.map(e => e.parentElement.getBoundingClientRect().top + e.offsetTop - (e.offsetParent === e.parentElement ? 0 : e.parentElement.offsetTop));
  arts.forEach((e, i) => {
    const r = A[i]; if (r.top > H * 1.3 || r.bottom < -H * .3) return;
    const p = (H - r.top) / H;
    e.style.setProperty("--a", ease(clamp((p - .12) / .5)).toFixed(3));
    e.style.setProperty("--b", ease(clamp((p - .3) / .62)).toFixed(3));
    if (e.querySelector(".glow")) e.style.setProperty("--g", clamp((p - .52) / .36).toFixed(3));
    const im = e.querySelector(".panel img"); if (im) im.style.transform = `translateY(${((p - 1) * 4).toFixed(2)}%)`;
  });
  lits.forEach((e, i) => { if (L[i] < H * 1.2) { const c = clamp((H - L[i]) / (H * .3)).toFixed(3); if (e.lit !== c) e.style.setProperty("--c", e.lit = c); } });
  if (Math.abs(tx - mx) + Math.abs(ty - my) > .004 && (y < H || d.top < H)) ask();
}
function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);
if (motion && matchMedia("(hover: hover) and (pointer: fine)").matches)
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (scrollY < innerHeight || dusk.getBoundingClientRect().top < innerHeight) ask(); }, { passive: true });
frame();

// 공유 편집기의 잠금 규칙: 줄마다 줄 서는 차례를 두고, 앞사람이 끝내면 다음 사람에게 넘긴다
{
  const box = document.getElementById("duo"), wins = box.querySelector(".wins"), who = [["가람", "#7ee0c0"], ["나래", "#ff9db0"]];
  const text = ["여름 여행 계획", "1. 강릉, 2박 3일", "2. 숙소는 바다 앞으로", "3. 저녁은 시장에서"], line = text.map(() => []);
  let clock = 0, byHand = false;
  wins.innerHTML = who.map(([n, c], w) => `<div class="win" style="--me:${c}"><header><span>${n}의 화면</span><button data-w="${w}" data-done disabled>다 고쳤어요</button></header><ul>${text.map((t, i) => `<li><button data-w="${w}" data-i="${i}"><i>${i + 1}</i><span>${t}</span><b></b></button></li>`).join("")}</ul></div>`).join("");
  const views = [...wins.children];
  const draw = () => views.forEach((v, w) => {
    v.querySelector("[data-done]").disabled = !line.some(q => q[0]?.w === w);
    v.querySelectorAll("li").forEach((li, i) => {
      const q = line[i], head = q[0], mine = q.findIndex(x => x.w === w);
      li.className = head ? "held" + (mine > 0 ? " wait" : "") : "";
      if (head) li.style.setProperty("--who", who[head.w][1]);
      li.querySelector("b").textContent = !head ? "" : mine === 0 ? "고치는 중" : mine > 0 ? `기다리는 중, ${q[mine].t}번째 요청` : `${who[head.w][0]}이 고치는 중`.replace("나래이", "나래가");
    });
  });
  const done = w => line.forEach(q => { if (q[0]?.w === w) q.shift(); });
  const press = (w, i) => { if (line[i].some(x => x.w === w)) return; line.forEach(q => { const k = q.findIndex(x => x.w === w); if (k >= 0) q.splice(k, 1); }); line[i].push({ w, t: ++clock }); };
  wins.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (!byHand) { byHand = true; line.forEach(q => q.length = 0); clock = 0; }
    "done" in b.dataset ? done(+b.dataset.w) : press(+b.dataset.w, +b.dataset.i); draw();
  });
  // 누르기 전에는 혼자 한 바퀴씩 보여 준다
  const show = [() => press(0, 2), () => press(1, 2), () => done(0), () => press(0, 1), () => done(1), () => { done(0); clock = 0; }];
  let step = 0, seen = false;
  new IntersectionObserver(([e]) => seen = e.isIntersecting, { threshold: .3 }).observe(box);
  if (motion) setInterval(() => { if (!byHand && seen) { show[step++ % show.length](); draw(); } }, 1700); else press(0, 2), press(1, 2);
  draw();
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
