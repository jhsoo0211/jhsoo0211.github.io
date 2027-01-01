// 상세 페이지의 장면: 스크롤 위치에 맞춰 그림이 바뀐다
const $ = s => [...document.querySelectorAll(s)], motion = document.documentElement.classList.contains("motion");
const clamp = x => Math.min(1, Math.max(0, x));
let queued = false;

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
          const b = await (await fetch(`../img/${el.dataset.seq}/${String(k).padStart(3, "0")}.webp?v=14`)).blob();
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

function frame() { queued = false; films.forEach(f => f.tick(innerHeight)); still(innerHeight); }
function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
if (motion) { addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); frame(); }

// 공유 편집기의 잠금 규칙: 줄마다 줄 서는 차례를 두고, 앞사람이 끝내면 다음 사람에게 넘긴다
if (document.getElementById("duo")) {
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

