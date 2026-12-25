// 스크롤 위치를 0~1로 바꿔 CSS 변수로 넘긴다. 그리는 일은 CSS가 한다.
const root = document.documentElement, $ = s => [...document.querySelectorAll(s)];
const bar = document.getElementById("bar"), hero = document.getElementById("home"), dusk = document.getElementById("contact");
const nav = $(".bar nav a").map(a => [a, document.querySelector(a.getAttribute("href"))]);
const motion = root.classList.contains("motion");
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => 1 - (1 - x) ** 3;
if (motion) $(".intro h2,.intro>p,.nums,.name,.txt,.did,.call").forEach(e => e.classList.add("lit"));
const arts = $(".art"), lits = $(".lit"), layer = s => [...s.querySelectorAll(".sky,.hill,h1")];
const heroL = layer(hero), duskL = layer(dusk);
const turn = document.getElementById("turn"), phone = turn.querySelector(".phone"), cv = phone.querySelector("canvas"), pen = cv.getContext("2d"), says = $(".steps li");
const FRAMES = 60, PER = 20, COLS = 5, sheets = [];
let shown = -1;
let mx = 0, my = 0, tx = 0, ty = 0, queued = false;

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
    hill.style.transform = `translate(${mx * -30}px,${y * .06 + my * -14}px)`;
  }
  const d = dusk.getBoundingClientRect();
  if (d.top < H) {
    const p = d.top / H;
    duskL[0].style.transform = `translate(${mx * -8}px,${p * -12}vh)`;
  }
  spin(H);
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
  lits.forEach((e, i) => { if (L[i] < H * 1.2) e.style.setProperty("--c", clamp((H - L[i]) / (H * .3)).toFixed(3)); });
  if (Math.abs(tx - mx) + Math.abs(ty - my) > .004 && (y < H || d.top < H)) ask();
}
// 휴대폰: 60장을 20장씩 세 묶음으로 받아 스크롤 위치에 맞는 한 장을 그린다
function spin(H) {
  const r = turn.getBoundingClientRect(); if (r.top > H * 2.5 || r.bottom < -H) return;
  if (!sheets.length) for (let i = 0; i < FRAMES / PER; i++) {
    const im = new Image(); im.src = `img/phone-${i}.webp?v=6`; sheets.push(null);
    im.decode().then(() => createImageBitmap(im)).then(b => { sheets[i] = b; shown = -1; ask(); }, () => {});
  }
  const f = Math.round(clamp(-r.top / (r.height - H)) * (FRAMES - 1)), s = sheets[f / PER | 0], k = f % PER;
  const now = f < 18 ? 0 : f < 43 ? 1 : 2;
  says.forEach((e, i) => e.classList.toggle("now", i === now));
  if (f === shown || !s) return;
  pen.clearRect(0, 0, 560, 980); pen.drawImage(s, k % COLS * 560, (k / COLS | 0) * 980, 560, 980, 0, 0, 560, 980);
  shown = f; phone.classList.add("ready");
}
function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);
if (motion && matchMedia("(hover: hover) and (pointer: fine)").matches)
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (scrollY < innerHeight || dusk.getBoundingClientRect().top < innerHeight) ask(); }, { passive: true });
frame();
