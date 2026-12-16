const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll("nav.section-nav a");
const progressBar = document.getElementById("scrollProgress");
const revealEls = document.querySelectorAll(".reveal");
const staggerGroups = document.querySelectorAll(".stagger-group");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

if ("IntersectionObserver" in window) {
  const navObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        }
      });
    },
    { rootMargin: "-20% 0px -65% 0px" }
  );
  sections.forEach((sec) => navObs.observe(sec));

  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );
  revealEls.forEach((el) => revealObs.observe(el));

  const staggerObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const items = entry.target.querySelectorAll(".stagger-item");
        items.forEach((item, idx) => {
          item.style.transitionDelay = `${Math.min(idx * 75, 360)}ms`;
        });
        entry.target.classList.add("is-staggered");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );
  staggerGroups.forEach((grp) => staggerObs.observe(grp));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
  staggerGroups.forEach((grp) => grp.classList.add("is-staggered"));
}

/* Tilt 3D Halus saat Hover Kartu */
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = px * 7;
    const rotX = -py * 7;
    card.style.transform = `perspective(700px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

window.addEventListener(
  "scroll",
  () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progressBar) progressBar.style.width = Math.min(100, Math.max(0, ratio)) + "%";
  },
  { passive: true }
);

/* Zoom per Kartu Artefak + Lightbox Fullscreen */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lbLevel = document.getElementById("lbLevel");
let lbZoom = 100;

function setLightboxZoom(val) {
  lbZoom = Math.min(250, Math.max(75, val));
  if (lightboxImg) {
    lightboxImg.style.width = lbZoom === 100 ? "" : lbZoom + "%";
    lightboxImg.style.maxWidth = lbZoom > 100 ? "none" : "100%";
  }
  if (lbLevel) lbLevel.textContent = lbZoom + "%";
}

function openLightbox(src, alt, caption) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt || caption || "Artefak";
  if (lightboxCaption) lightboxCaption.textContent = caption || alt || "";
  setLightboxZoom(100);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".media-card.zoomable").forEach((card) => {
  const img = card.querySelector(".canvas-stage img");
  const label = card.querySelector(".zoom-level");
  const caption = card.getAttribute("data-caption") || (img ? img.alt : "");
  let zoom = 100;

  function updateCardZoom(nextVal) {
    zoom = Math.min(220, Math.max(80, nextVal));
    if (img) {
      img.style.width = zoom + "%";
      if (card.classList.contains("lowfi-card") && zoom > 100) {
        img.style.height = "auto";
        img.style.objectFit = "contain";
      } else if (card.classList.contains("lowfi-card") && zoom === 100) {
        img.style.height = "100%";
      }
    }
    if (label) label.textContent = zoom + "%";
  }

  card.querySelectorAll(".zoom-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const action = btn.getAttribute("data-action");
      if (action === "in") updateCardZoom(zoom + 25);
      else if (action === "out") updateCardZoom(zoom - 25);
      else if (action === "reset") updateCardZoom(100);
      else if (action === "expand" && img) openLightbox(img.currentSrc || img.src, img.alt, caption);
    });
  });
});

document.getElementById("lbIn")?.addEventListener("click", () => setLightboxZoom(lbZoom + 25));
document.getElementById("lbOut")?.addEventListener("click", () => setLightboxZoom(lbZoom - 25));
document.getElementById("lbReset")?.addEventListener("click", () => setLightboxZoom(100));
document.getElementById("lbClose")?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target.id === "lightboxStage") closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
