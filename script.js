const blocks = document.querySelectorAll(".story-block");
const navLinks = document.querySelectorAll("nav.section-nav a");

function smoothScrollTo(targetY, duration = 700) {
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;

  let startTime = null;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function step(currentTime) {
    if (!startTime) startTime = currentTime;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + diff * easeInOutCubic(progress));

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const headerOffset = 76;
    const targetY = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    smoothScrollTo(targetY, 750);
  });
});

const brandLink = document.querySelector("a.brand");
if (brandLink) {
  brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    smoothScrollTo(0, 750);
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.12 }
);

blocks.forEach((block) => revealObserver.observe(block));

const navObserver = new IntersectionObserver(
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
  { rootMargin: "-25% 0px -60% 0px" }
);

blocks.forEach((block) => navObserver.observe(block));

const progressBar = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
  if (progressBar) progressBar.style.width = pct + "%";
}, { passive: true });

const dot = document.querySelector(".cursor-dot");
const ring = document.querySelector(".cursor-ring");
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

if (window.matchMedia("(pointer: fine)").matches && dot && ring) {
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.body.classList.add("cursor-active");
    document.documentElement.style.setProperty("--mx", mouseX + "px");
    document.documentElement.style.setProperty("--my", mouseY + "px");
    dot.style.left = mouseX + "px";
    dot.style.top = mouseY + "px";
  }, { passive: true });

  window.addEventListener("mouseleave", () => {
    document.body.classList.remove("cursor-active");
  });

  window.addEventListener("mousedown", () => {
    document.body.classList.add("cursor-down");
  });

  window.addEventListener("mouseup", () => {
    document.body.classList.remove("cursor-down");
  });

  const hoverTargets = document.querySelectorAll("a, button, .persona-item, .flow-step, .hmw-row, .clean-list li, .todo-box, .media-placeholder");
  hoverTargets.forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.left = ringX + "px";
    ring.style.top = ringY + "px";
    requestAnimationFrame(animateRing);
  };
  requestAnimationFrame(animateRing);
}