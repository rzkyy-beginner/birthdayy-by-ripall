/* =========================================================
   EXTRA JS  (butuh script.js dimuat dulu -> pakai showPage)
   Ganti PASSWORD / WRONG / GOMBAL di bagian atas ini.
   ========================================================= */
const PASSWORD = "erinngemasc";
const WRONG = ["hihu 🤭", "apa hayoo? 👀", "ngapain tuh 😏", "salah wlee 😜"];

(function () {
  // ---------- emoji berjatuhan ----------
  const EMOJIS = ["💞", "💐", "🩷"];
  const layer = document.createElement("div");
  layer.className = "fall-layer";
  document.body.appendChild(layer);

  function drop() {
    if (document.hidden || layer.childElementCount > 20) return;
    const el = document.createElement("span");
    el.className = "fall-item";
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    el.style.left = Math.random() * 96 + "vw";
    el.style.fontSize = 16 + Math.random() * 18 + "px";
    el.style.animationDuration = 7 + Math.random() * 6 + "s";
    el.style.setProperty("--dx", Math.random() * 80 - 40 + "px");
    el.style.setProperty("--rot", Math.random() * 360 - 180 + "deg");
    el.addEventListener("animationend", () => el.remove());
    layer.appendChild(el);
  }
  setInterval(drop, 800);
  for (let i = 0; i < 8; i++) setTimeout(drop, i * 150);

  // ---------- password ----------
  const input = document.getElementById("pwInput");
  const msg = document.getElementById("pwMsg");
  let last = -1;

  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function unlock() {
    document.body.classList.remove("locked");
    msg.textContent = "";
    msg.classList.remove("show");
    input.value = "";
    showPage("home");
    for (let i = 0; i < 18; i++) setTimeout(drop, i * 80);
  }

  function check() {
    const v = input.value.trim().toLowerCase();
    if (v === PASSWORD) return unlock();
    if (!v) {
      msg.textContent = "isi dulu dongg 🥺";
    } else {
      let i;
      do { i = Math.floor(Math.random() * WRONG.length); } while (i === last && WRONG.length > 1);
      last = i;
      msg.textContent = WRONG[i];
    }
    retrigger(msg, "show");
    retrigger(input, "shake");
  }

  document.getElementById("pwBtn").addEventListener("click", check);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
  document.getElementById("pwEye").addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
  });

  // ---------- slider foto ----------
  const track = document.getElementById("track");
  const total = track.children.length;
  const dots = document.querySelectorAll(".dot");
  const prev = document.getElementById("cPrev");
  const next = document.getElementById("cNext");
  const letterBtn = document.getElementById("toLetterBtn");
  let cur = 0;

  function go(i) {
    cur = Math.max(0, Math.min(total - 1, i));
    track.style.transform = "translateX(-" + cur * 100 + "%)";
    dots.forEach((d, k) => d.classList.toggle("on", k === cur));
    prev.disabled = cur === 0;
    next.disabled = cur === total - 1;
    if (cur === total - 1) letterBtn.classList.add("show");
  }
  prev.addEventListener("click", () => go(cur - 1));
  next.addEventListener("click", () => go(cur + 1));
  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("cute").classList.contains("active")) return;
    if (e.key === "ArrowLeft") go(cur - 1);
    if (e.key === "ArrowRight") go(cur + 1);
  });

  // geser pakai jari
  const vp = document.getElementById("carousel");
  let sx = 0;
  vp.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  vp.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
  });

  go(0);
})();
