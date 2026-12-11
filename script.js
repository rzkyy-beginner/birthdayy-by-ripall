// ---------- Typewriter (loop) ----------
function typewriter(el, text, delay = 100, deleteSpeed = 50, pause = 1500) {
  const chars = Array.from(text); // aman untuk emoji
  let i = 0;
  let deleting = false;

  function tick() {
    el.textContent = chars.slice(0, i).join("");

    if (!deleting) {
      if (i < chars.length) {
        i++;
        setTimeout(tick, delay);
      } else {
        deleting = true;
        setTimeout(tick, pause);
      }
    } else {
      if (i > 0) {
        i--;
        setTimeout(tick, deleteSpeed);
      } else {
        deleting = false;
        setTimeout(tick, 500);
      }
    }
  }
  tick();
}

typewriter(document.getElementById("typeHome"), "HAPPY BIRTHDAY Seina Amira Mauryn 🥳🤍🎂");
typewriter(document.getElementById("typeLetter"), "Letter for You💌");

// ---------- Navigasi antar halaman ----------
const pages = document.querySelectorAll(".page");

function showPage(id) {
  pages.forEach((p) => p.classList.toggle("active", p.id === id));
  window.scrollTo(0, 0);
}

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => showPage(btn.dataset.go));
});

// ---------- Popup gambar ----------
const popup = document.getElementById("popup");
const popupImg = document.getElementById("popupImg");

function openPopup(src) {
  popupImg.src = src;
  popup.style.display = "flex";
}

function closePopup() {
  popup.style.display = "none";
  popupImg.src = "";
}

document.querySelectorAll("[data-popup]").forEach((btn) => {
  btn.addEventListener("click", () => openPopup(btn.dataset.popup));
});

document.getElementById("closeBtn").addEventListener("click", closePopup);
popup.addEventListener("click", closePopup);
document.querySelector(".popup-content").addEventListener("click", (e) => e.stopPropagation());